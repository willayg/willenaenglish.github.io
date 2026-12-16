import {MAX_WRITING_CHARS,splitWritingSentences,writingPracticeLines,writingReadiness,writingReadinessError,writingGoal} from './writing-readiness.js?v=20261128-word-energy1';
import {playStudentSfx} from '/students/shared/student-sfx.js?v=20260927-startup2';
import {AI_WILLY_HEAD_SVG} from '/students/free-talking-genius/willy-svg.js';
import {QuestionRenderer} from '/shared/questions/question-renderer.js?v=20261023-speaking-ai1';
import {judgeSentenceSpeech,spokenTokens} from '/students/shared/sentence-speech-tolerance.js?v=20261104-determiner2';
const $=id=>document.getElementById(id);
const norm=s=>String(s||'').toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9']/g,' ').replace(/\s+/g,' ').trim();

// Character-level comparison keeps apostrophes and punctuation visible.
// Render differences with textContent only, never student-provided HTML.
const typedComparable=s=>String(s||'').toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
function renderWritingDiff(host,expected,actual){
 const a=[...String(expected||'')],b=[...String(actual||'')];
 const eq=(x,y)=>String(x).toLowerCase().replace(/[’‘]/g,"'")===String(y).toLowerCase().replace(/[’‘]/g,"'");
 const n=a.length,m=b.length;
 if(n>300||m>300){host.replaceChildren();host.append(el('p','','문장의 철자와 문장 부호를 다시 확인하세요.'));return}
 const dp=Array.from({length:n+1},()=>new Uint16Array(m+1));
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)dp[i][j]=eq(a[i],b[j])?1+dp[i+1][j+1]:Math.max(dp[i+1][j],dp[i][j+1]);
 const targetParts=[],answerParts=[];let i=0,j=0;
 while(i<n||j<m){
  if(i<n&&j<m&&eq(a[i],b[j])){targetParts.push([a[i],false]);answerParts.push([b[j],false]);i++;j++}
  else if(i<n&&(j===m||dp[i+1][j]>=dp[i][j+1])){targetParts.push([a[i],true]);i++}
  else{answerParts.push([b[j],true]);j++}
 }
 const makeRow=(heading,parts,empty)=>{
  const row=el('div','df-diff-row');row.append(el('strong','',heading));
  const line=el('div','df-diff-line');let group='',changed=null;
  const flush=()=>{if(!group)return;const span=el('span',changed?'df-diff-mark':'',group);line.append(span);group=''};
  for(const [ch,bad] of parts){if(changed!==bad)flush();changed=bad;group+=ch}flush();
  if(!parts.length)line.append(el('span','',empty));row.append(line);return row;
 };
 host.replaceChildren(el('p','df-diff-title','다른 부분을 확인하고 다시 입력하세요.'));
 host.append(makeRow('정답 · 빠진 부분',targetParts,''));
 host.append(makeRow('내가 쓴 문장 · 다른 부분',answerParts,'입력한 문장이 없어요.'));
 host.hidden=false;
}

const editControllers=new WeakMap();
function correctionRanges(expected,actual){
 const a=String(expected||''),b=String(actual||'');
 const eq=(x,y)=>x.toLowerCase().replace(/[’‘]/g,"'")===y.toLowerCase().replace(/[’‘]/g,"'");
 if(a.length>300||b.length>300)return [{start:0,end:b.length,label:'문장 다시 확인',kind:'wrong'}];
 const dp=Array.from({length:a.length+1},()=>new Uint16Array(b.length+1));
 for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)dp[i][j]=eq(a[i],b[j])?1+dp[i+1][j+1]:Math.max(dp[i+1][j],dp[i][j+1]);
 const ranges=[];let i=0,j=0,group=null;
 const flush=()=>{if(group){ranges.push(group);group=null}};
 while(i<a.length||j<b.length){
  if(i<a.length&&j<b.length&&eq(a[i],b[j])){flush();i++;j++;continue}
  if(!group)group={start:j,end:j,missing:'',extra:''};
  if(i<a.length&&(j===b.length||dp[i+1][j]>=dp[i][j+1]))group.missing+=a[i++];
  else{group.extra+=b[j++];group.end=j}
 }
 flush();
 return ranges.map(r=>({...r,kind:r.extra?'wrong':'missing',label:r.extra&&r.missing?'철자 수정':r.extra?'불필요한 글자':/^[.,!?;:'"’]+$/.test(r.missing)?'문장 부호':'빠진 글자'}));
}
function clearEditableDifferences(input){
 const controller=editControllers.get(input);
 if(controller){controller.dispose();editControllers.delete(input)}
}
function markEditableDifferences(input,expected){
 if(!input||!('value' in input))return;
 const existing=editControllers.get(input);
 if(existing&&existing.expected===expected){existing.refresh(true);return}
 clearEditableDifferences(input);
 const wrap=el('div','df-edit-highlight-wrap is-diff-active');
 const mirror=el('div','df-edit-highlight-mirror');mirror.setAttribute('aria-hidden','true');
 const guide=el('div','df-correction-guide');guide.setAttribute('data-willena-keep-keyboard','');
 input.parentNode.insertBefore(wrap,input);wrap.append(mirror,input);wrap.after(guide);
 const style=getComputedStyle(input);
 for(const prop of ['font','letterSpacing','lineHeight','padding','textAlign','whiteSpace','tabSize','wordSpacing'])mirror.style[prop]=style[prop];
 let frame=0,ranges=[],selected=0,lastValue=null;
 const scroll=()=>{mirror.scrollTop=input.scrollTop;mirror.scrollLeft=input.scrollLeft};
 const select=n=>{
  if(!ranges.length)return;
  selected=(n+ranges.length)%ranges.length;
  const r=ranges[selected],value=input.value;let start=r.start,end=r.end;
  if((r.extra||r.missing)&&/[a-z0-9]/i.test((r.extra||'')+(r.missing||''))){
   while(start>0&&/[a-z0-9'’]/i.test(value[start-1]))start--;
   while(end<value.length&&/[a-z0-9'’]/i.test(value[end]))end++;
  }
  input.focus({preventScroll:true});input.setSelectionRange(start,end);renderGuide();
 };
 const makeButton=(label,fn)=>{
  const b=el('button','df-correction-control',label);b.type='button';
  b.addEventListener('pointerdown',e=>e.preventDefault());b.addEventListener('click',fn);return b;
 };
 function renderGuide(){
  guide.replaceChildren();
  if(!ranges.length){guide.append(el('strong','df-correction-done','모두 수정했어요! 확인을 눌러 주세요.'));return}
  const r=ranges[selected]||ranges[0];
  const heading=el('div','df-correction-heading');
  heading.append(el('strong','', '수정할 부분 '+ranges.length+'개'),el('span','', (selected+1)+' / '+ranges.length+' · '+r.label));
  const controls=el('div','df-correction-controls');
  controls.append(makeButton('이전 오류',()=>select(selected-1)),makeButton('오류 선택',()=>select(selected)),makeButton('다음 오류',()=>select(selected+1)));
  const chips=el('div','df-correction-chips');
  ranges.forEach((x,i)=>{const b=makeButton((i+1)+'. '+(x.extra||x.missing||'문장'),()=>select(i));b.classList.add(x.kind);b.setAttribute('aria-pressed',String(i===selected));chips.append(b)});
  guide.append(heading,chips,controls);
 }
 function paint(force=false){
  if(!input.isConnected){dispose();return}
  const value=input.value;if(!force&&lastValue===value)return;lastValue=value;
  ranges=typedComparable(value)===typedComparable(expected)?[]:correctionRanges(expected,value);
  selected=Math.min(selected,Math.max(0,ranges.length-1));
  const frag=document.createDocumentFragment();let pos=0;
  for(const r of ranges){
   if(r.start>pos)frag.append(document.createTextNode(value.slice(pos,r.start)));
   if(r.end>r.start)frag.append(el('span','df-edit-wrong',value.slice(r.start,r.end)));
   if(r.missing){const marker=el('span','df-edit-missing','');marker.title='빠진 글자: '+r.missing;frag.append(marker)}
   pos=r.end;
  }
  frag.append(document.createTextNode(value.slice(pos)+'\u200b'));
  mirror.replaceChildren(frag);scroll();renderGuide();
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;paint()})}
 function dispose(){
  if(frame)cancelAnimationFrame(frame);
  input.removeEventListener('input',schedule);input.removeEventListener('scroll',scroll);
  if(wrap.parentNode){wrap.before(input);wrap.remove()}guide.remove();
 }
 const controller={expected,dispose,refresh(jump){paint(true);if(jump)select(selected)}};
 editControllers.set(input,controller);
 input.addEventListener('input',schedule);input.addEventListener('scroll',scroll);
 controller.refresh(true);
}
const legacySplit=s=>(String(s||'').match(/[^.!?\n]+[.!?]+(?=\s|$)/g)||[]).map(x=>x.trim()).filter(x=>/[a-z]/i.test(x));
const split=splitWritingSentences;
// Speech transcripts write times differently from lesson text (11am vs 11:00 a.m.).
// Canonicalize common clock readings before word-level edit-distance scoring.
function speechWords(value){
 let s=String(value||'').toLowerCase().replace(/[’‘]/g,"'");
 s=s.replace(/\b(\d{1,2})(?::(00))?\s*(a\s*\.?\s*m\.?|p\s*\.?\s*m\.?)\b/g,(_,hour,_zero,period)=>hour+' '+period.replace(/[^apm]/g,''));
 s=s.replace(/\b(\d{1,2}):00\b/g,'$1');
 s=s.replace(/\b(\d{1,2})\s*o['’]?clock\b/g,'$1');
 const numbers={zero:'0',one:'1',two:'2',three:'3',four:'4',five:'5',six:'6',seven:'7',eight:'8',nine:'9',ten:'10',eleven:'11',twelve:'12'};
 s=s.replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/g,word=>numbers[word]);
 return s.replace(/\b([ap])\s+m\b/g,'$1m').replace(/\b(\d{1,2})(am|pm)\b/g,'$1 $2').replace(/[^a-z0-9']/g,' ').replace(/\s+/g,' ').trim().split(' ').filter(Boolean);
}
// Classroom speaking judge, not a verbatim spelling test.
// Soft costs allow minor grammar/STT differences while preserving word order and meaning.
function spokenAccuracy(expected,heard){
 const a=speechWords(expected),b=speechWords(heard);
 if(!a.length||!b.length)return 0;
 const critical=w=>/^[0-9]+$/.test(w)||/^(am|pm|not|never|no)$/.test(w);
 const soft=w=>/^(a|an|the|to|of|at|in|on|and|is|are|was|were|it|i)$/.test(w);
 const match=(x,y)=>{
  if(x===y)return 0;
  if(critical(x)||critical(y))return 1;
  const stem=w=>w.replace(/(ing|ed|es|s)$/,'');
  if(x.length>=4&&y.length>=4&&stem(x)===stem(y))return .14;
  // A single transcription-letter error should not count like a different word.
  if(x.length>=5&&y.length>=5&&Math.abs(x.length-y.length)<=1){
   let i=0,j=0,d=0;
   while(i<x.length&&j<y.length&&d<2){
    if(x[i]===y[j]){i++;j++;continue}
    d++;
    if(x.length>y.length)i++;else if(y.length>x.length)j++;else{i++;j++}
   }
   if(d+Math.max(x.length-i,y.length-j)<=1)return .22;
  }
  return soft(x)||soft(y)?.38:.65;
 };
 const dp=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));
 for(let i=1;i<=a.length;i++)dp[i][0]=dp[i-1][0]+(critical(a[i-1])?1:soft(a[i-1])?.3:.65);
 for(let j=1;j<=b.length;j++)dp[0][j]=dp[0][j-1]+(critical(b[j-1])?1:soft(b[j-1])?.25:.45);
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
  dp[i][j]=Math.min(
   dp[i-1][j]+(critical(a[i-1])?1:soft(a[i-1])?.3:.65),
   dp[i][j-1]+(critical(b[j-1])?1:soft(b[j-1])?.25:.45),
   dp[i-1][j-1]+match(a[i-1],b[j-1])
  );
 }
 // Short or unrelated responses cannot pass through lenient scoring.
 const coverage=Math.min(1,b.length/a.length);
 if(coverage<.65)return Math.min(.7,coverage);
 return Math.max(0,1-dp[a.length][b.length]/Math.max(a.length,b.length));
}

// Writing Genius speech only: accept >=80% of spoken words, with at most two
// transcription edits. Never relax the typed-copy checks or critical negation.
function writingSpeechAccepted(target,transcript){
 const exact=judgeSentenceSpeech(target,transcript);
 if(exact.correct)return true;
 const a=spokenTokens(target),b=spokenTokens(transcript);
 if(!a.length||!b.length)return false;
 // Short unrelated utterances must not pass, even with an 80% threshold.
 if(b.length<Math.ceil(a.length*.8)||b.length>Math.floor(a.length*1.2))return false;
 const protectedWords=new Set(['not','no','never','cannot',"can't","won't"]);
 for(const word of protectedWords){
  if(a.filter(w=>w===word).length!==b.filter(w=>w===word).length)return false;
 }
 const allowed=Math.min(2,Math.floor(a.length*.2));
 if(!allowed)return false;
 const dp=Array.from({length:a.length+1},()=>new Uint16Array(b.length+1));
 for(let i=0;i<=a.length;i++)dp[i][0]=i;
 for(let j=0;j<=b.length;j++)dp[0][j]=j;
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
  dp[i][j]=Math.min(dp[i-1][j]+1,dp[i][j-1]+1,dp[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
 }
 return dp[a.length][b.length]<=allowed;
}
const diaryTopics=[
 {title:'오늘의 일기',en:'My Day',guide:'What happened today? Who were you with? How did you feel?',example:'Today was a busy day. I went to school in the morning. I studied English with my friends. We ate lunch together. After school I played outside. I felt tired but happy.'},
 {title:'주말 계획',en:'Weekend Plans',guide:'Where will you go? Who will you meet? What do you want to do?',example:'This weekend I want to visit a park. I will go there with my family. We might ride our bikes. I want to have a picnic. I hope the weather is sunny. I think it will be fun.'},
 {title:'학교 생활',en:'School Life',guide:'What classes did you have? What happened at school? What did you enjoy?',example:'I went to school early today. My first class was math. I asked my teacher a question. At lunch I talked with my friends. We played soccer after class. I had a good day at school.'},
 {title:'나의 가족',en:'My Family',guide:'Who is in your family? What do you do together? What makes them special?',example:'I live with my family. We like eating dinner together. My sister makes me laugh. My dad helps me with homework. On Sundays we go for a walk. I love spending time with them.'},
 {title:'내가 좋아하는 음식',en:'My Favorite Food',guide:'What food do you like? What does it taste like? When do you eat it?',example:'My favorite food is pizza. I love cheese and tomatoes. My family orders pizza on Fridays. I usually eat two slices. Sometimes I make pizza at home. I want to try a new topping next time.'},
 {title:'친구와의 하루',en:'A Day With Friends',guide:'Who did you meet? What did you do together? How did you feel?',example:'I met my friend after school. We went to the playground. First we played basketball. Then we bought a snack. We talked about our favorite games. I had a great time with my friend.'},
 {title:'나의 취미',en:'My Hobbies',guide:'What do you enjoy doing? When do you do it? Why do you like it?',example:'I like drawing pictures. I usually draw after dinner. My favorite thing to draw is animals. Sometimes I watch drawing videos. I want to get better at coloring. Drawing helps me relax.'},
 {title:'특별했던 날',en:'A Special Day',guide:'What made the day special? Who was there? What happened first and next?',example:'Yesterday was my birthday. My friends came to my house. We played games together. My mom made a cake. Everyone sang a birthday song. It was a day I will remember.'},
 {title:'가고 싶은 곳',en:'A Place I Want to Visit',guide:'Where do you want to go? Why? What would you do there?',example:'I want to visit Jeju Island. I would like to see the sea. I want to walk on the beach. I hope to try delicious food. I would take lots of pictures. I think the trip would be exciting.'},
 {title:'나의 꿈',en:'My Dream',guide:'What do you want to be or do? Why? How can you work toward it?',example:'I want to become a scientist. I enjoy learning about space. I read books about planets. I want to build a robot one day. I will study hard at school. I hope my dream comes true.'}
];
const topicWritingIdeas=[
 {title:'A Mysterious Door',guide:'Fiction · Who finds the door? What happens next? How does the story end?',example:'I found a tiny door behind our school library. Nobody had noticed it before.\n\nI opened it and stepped into a garden full of glowing trees. A small fox asked me to help find its lost key. We searched under the flowers and beside a pond. Finally, I found the key inside an old wooden box.\n\nThe fox thanked me and showed me the way home. I will never forget that strange afternoon.'},
 {title:'Should Kids Have Pets?',guide:'Opinion · State your opinion, give reasons and examples, then conclude.',example:'I think having a pet can be good for children. Pets can teach us how to be responsible.\n\nFirst, children must remember to give pets food and water. They also learn to care for another living thing. For example, my friend walks her dog every morning. However, pets also need time and money.\n\nIn my opinion, families should think carefully before getting a pet. A pet is a friend, but it is also a responsibility.'},
 {title:'The Best Place in My Town',guide:'Description · Introduce the place, describe it with details, and finish with your thoughts.',example:'My favorite place in my town is the park near my house. I go there whenever I have free time.\n\nThe park has tall trees and a small lake. Children ride their bicycles along the paths. There is a playground beside the lake. I like sitting on a bench and watching the ducks.\n\nThis park helps me relax after a busy day. I hope it stays beautiful for many years.'},
 {title:'The Day Everything Turned Blue',guide:'Fiction · Introduce the strange event, show the problem and solution, and end the story.',example:'When I woke up, everything in my room was blue. Even my breakfast looked like blue paint.\n\nAt school, my friends were surprised too. We discovered that a strange cloud was floating over the town. I climbed the hill with my sister to see it. We found a tiny robot that was making blue smoke. I helped the robot fix its broken machine.\n\nThe cloud disappeared before sunset. The next morning, the world had its normal colors again.'},
 {title:'My Dream Invention',guide:'Nonfiction or imagination · Explain your invention, how it works, and why it matters.',example:'I would like to invent a robot that cleans the ocean. Many sea animals are hurt by plastic waste.\n\nMy robot would swim under the water and collect rubbish. It would use a camera to avoid fish. A small boat could collect the plastic from the robot. People could use these robots near beaches and islands.\n\nI hope my invention could help protect sea animals. Even a small invention can make a big difference.'},
 {title:'A Letter to My Future Self',guide:'Personal writing · Introduce your future self, share your hopes, and finish with a message.',example:'Dear future me, I wonder what your life is like now. I hope you are happy and healthy.\n\nToday I enjoy playing guitar and spending time with my friends. I sometimes worry about difficult schoolwork. I hope you still try new things even when they are hard. Please remember the people who helped you grow.\n\nI want you to stay kind and curious. From your younger self, good luck!'},
 {title:'A Trip to Another Planet',guide:'Fiction · Set the scene, describe the adventure, and give the story an ending.',example:'Our spaceship landed on a purple planet. I looked out of the window and saw three moons.\n\nMy team walked carefully across the strange ground. We discovered a river that shone in the dark. Suddenly, a friendly alien appeared beside us. It showed us a beautiful city inside a mountain. We took pictures and thanked our new friend.\n\nAt last, we flew back toward Earth. I knew I would always remember my first space adventure.'},
 {title:'Why Exercise Is Important',guide:'Explanation · Introduce the subject, give reasons and examples, and summarize.',example:'Exercise is important for our bodies and minds. There are many ways to be active every day.\n\nFirst, exercise helps us stay strong and healthy. Running and cycling can also improve our energy. Playing sports with friends teaches us teamwork. Even a short walk can help us feel calmer.\n\nWe do not need to be great athletes to exercise. Small healthy habits can make a difference.'},
 {title:'The Missing School Lunch',guide:'Mystery · Introduce a problem, follow clues, and reveal what happened.',example:'My lunch disappeared from my bag on Monday morning. I was sure I had packed it before school.\n\nI checked my classroom and asked my friends for help. We found a trail of crumbs near the hallway. The crumbs led us to the music room. Behind a chair, we discovered a hungry kitten beside my lunchbox. I gave the kitten some water and called a teacher.\n\nThe mystery was finally solved. I brought an extra sandwich the next day.'},
 {title:'A Person Who Inspires Me',guide:'Nonfiction · Introduce the person, give specific examples, and end with what you learned.',example:'My grandmother is someone I admire. She is kind and always ready to help.\n\nShe grows vegetables in a small garden. Every weekend, she shares them with our family. She also listens carefully when I have a problem. Last year, she taught me how to plant tomatoes.\n\nMy grandmother shows me that little acts of kindness matter. I hope to help others as she does.'}
];

// Additional random-only topics share the same writing scaffolding, but are not all shown in the dropdown.
const extraTopicIdeas=[{"title":"The Robot in My Backpack","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"The Secret Under the Playground","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"My Teacher Is an Alien","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"A Message from the Moon","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"The Day My Shadow Ran Away","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"The Library That Moved","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"A Dragon at the Bus Stop","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"The Tiny City in My Garden","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"The Last Cookie on Earth","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"A Map That Changes","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"The Invisible Bicycle","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"The Midnight School Bell","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"The Cat Who Could Talk","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"A Door Behind the Fridge","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"The Island of Lost Toys","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"A Cloud in My Bedroom","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"The Great Pillow Escape","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"The Time-Traveling Lunchbox","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"My Shoes Took Me Somewhere","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"The Snowman in Summer","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"The Day Gravity Stopped","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"A Friendly Ghost in Class","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"The Mystery of the Blue Key","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"The Forest That Whispered","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"An Unexpected Superpower","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"The Train to Tomorrow","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"The Monster Who Hated Scary Things","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"The Vanishing Classroom","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"The Secret of the Old Clock","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"When All the Phones Disappeared","guide":"Fiction · Introduce the characters, tell what happened, and finish the story."},{"title":"My Funniest School Day","guide":"Personal · Say what happened, describe details, and explain how you felt."},{"title":"A Time I Was Brave","guide":"Personal · Say what happened, describe details, and explain how you felt."},{"title":"The Best Surprise Ever","guide":"Personal · Say what happened, describe details, and explain how you felt."},{"title":"A Day I Would Repeat","guide":"Personal · Say what happened, describe details, and explain how you felt."},{"title":"A Mistake That Taught Me Something","guide":"Personal · Say what happened, describe details, and explain how you felt."},{"title":"My Perfect Saturday","guide":"Personal · Say what happened, describe details, and explain how you felt."},{"title":"A Time I Helped Someone","guide":"Personal · Say what happened, describe details, and explain how you felt."},{"title":"My Favorite Family Tradition","guide":"Personal · Say what happened, describe details, and explain how you felt."},{"title":"A Food I Will Never Forget","guide":"Personal · Say what happened, describe details, and explain how you felt."},{"title":"My First Big Challenge","guide":"Personal · Say what happened, describe details, and explain how you felt."},{"title":"The Best Gift I Ever Got","guide":"Personal · Say what happened, describe details, and explain how you felt."},{"title":"A Day Without My Phone","guide":"Personal · Say what happened, describe details, and explain how you felt."},{"title":"My Most Embarrassing Moment","guide":"Personal · Say what happened, describe details, and explain how you felt."},{"title":"A Friend Who Helped Me","guide":"Personal · Say what happened, describe details, and explain how you felt."},{"title":"An Adventure with My Family","guide":"Personal · Say what happened, describe details, and explain how you felt."},{"title":"A Time I Felt Proud","guide":"Personal · Say what happened, describe details, and explain how you felt."},{"title":"The Happiest Day This Year","guide":"Personal · Say what happened, describe details, and explain how you felt."},{"title":"Something I Want to Learn","guide":"Personal · Say what happened, describe details, and explain how you felt."},{"title":"My Dream Bedroom","guide":"Personal · Say what happened, describe details, and explain how you felt."},{"title":"A Place I Want to Visit","guide":"Personal · Say what happened, describe details, and explain how you felt."},{"title":"My Favorite Childhood Memory","guide":"Personal · Say what happened, describe details, and explain how you felt."},{"title":"A Difficult Choice I Made","guide":"Personal · Say what happened, describe details, and explain how you felt."},{"title":"An Animal I Will Always Remember","guide":"Personal · Say what happened, describe details, and explain how you felt."},{"title":"One Thing That Makes Me Laugh","guide":"Personal · Say what happened, describe details, and explain how you felt."},{"title":"A Rainy Day Adventure","guide":"Personal · Say what happened, describe details, and explain how you felt."},{"title":"Should Schools Have More Breaks?","guide":"Opinion · Say what you think, explain why, and finish with your opinion."},{"title":"Is Homework Helpful?","guide":"Opinion · Say what you think, explain why, and finish with your opinion."},{"title":"Should Children Choose Their Bedtime?","guide":"Opinion · Say what you think, explain why, and finish with your opinion."},{"title":"Are Video Games Good for Kids?","guide":"Opinion · Say what you think, explain why, and finish with your opinion."},{"title":"Should Every Class Have a Pet?","guide":"Opinion · Say what you think, explain why, and finish with your opinion."},{"title":"Is Summer Better Than Winter?","guide":"Opinion · Say what you think, explain why, and finish with your opinion."},{"title":"Should Lunch Be Longer?","guide":"Opinion · Say what you think, explain why, and finish with your opinion."},{"title":"Are Books Better Than Movies?","guide":"Opinion · Say what you think, explain why, and finish with your opinion."},{"title":"Should Students Wear Uniforms?","guide":"Opinion · Say what you think, explain why, and finish with your opinion."},{"title":"Is It Better to Live by the Sea?","guide":"Opinion · Say what you think, explain why, and finish with your opinion."},{"title":"Should Schools Have Gardens?","guide":"Opinion · Say what you think, explain why, and finish with your opinion."},{"title":"Is Learning Music Important?","guide":"Opinion · Say what you think, explain why, and finish with your opinion."},{"title":"Should Children Do Chores?","guide":"Opinion · Say what you think, explain why, and finish with your opinion."},{"title":"Is Teamwork Better Than Working Alone?","guide":"Opinion · Say what you think, explain why, and finish with your opinion."},{"title":"Should We Have a Four-Day School Week?","guide":"Opinion · Say what you think, explain why, and finish with your opinion."},{"title":"Should Everyone Learn to Cook?","guide":"Opinion · Say what you think, explain why, and finish with your opinion."},{"title":"Are Zoos Good for Animals?","guide":"Opinion · Say what you think, explain why, and finish with your opinion."},{"title":"Should Robots Help Teachers?","guide":"Opinion · Say what you think, explain why, and finish with your opinion."},{"title":"Is Being Kind More Important Than Winning?","guide":"Opinion · Say what you think, explain why, and finish with your opinion."},{"title":"Should Students Get More Art Classes?","guide":"Opinion · Say what you think, explain why, and finish with your opinion."},{"title":"Should Phones Be Allowed at School?","guide":"Opinion · Say what you think, explain why, and finish with your opinion."},{"title":"Do Pets Make People Happier?","guide":"Opinion · Say what you think, explain why, and finish with your opinion."},{"title":"Should We Save More Water?","guide":"Opinion · Say what you think, explain why, and finish with your opinion."},{"title":"Is Traveling Better Than Staying Home?","guide":"Opinion · Say what you think, explain why, and finish with your opinion."},{"title":"Should Everyone Plant a Tree?","guide":"Opinion · Say what you think, explain why, and finish with your opinion."},{"title":"How to Care for a Puppy","guide":"Explanation · Introduce the idea, give details and examples, and finish clearly."},{"title":"Why Bees Matter","guide":"Explanation · Introduce the idea, give details and examples, and finish clearly."},{"title":"How to Make a New Friend","guide":"Explanation · Introduce the idea, give details and examples, and finish clearly."},{"title":"Why We Need Sleep","guide":"Explanation · Introduce the idea, give details and examples, and finish clearly."},{"title":"How to Stay Safe on a Bike","guide":"Explanation · Introduce the idea, give details and examples, and finish clearly."},{"title":"Why the Ocean Is Important","guide":"Explanation · Introduce the idea, give details and examples, and finish clearly."},{"title":"How to Plan a Picnic","guide":"Explanation · Introduce the idea, give details and examples, and finish clearly."},{"title":"What Makes a Good Team","guide":"Explanation · Introduce the idea, give details and examples, and finish clearly."},{"title":"How to Reduce Plastic Waste","guide":"Explanation · Introduce the idea, give details and examples, and finish clearly."},{"title":"Why People Learn Languages","guide":"Explanation · Introduce the idea, give details and examples, and finish clearly."},{"title":"How Plants Grow","guide":"Explanation · Introduce the idea, give details and examples, and finish clearly."},{"title":"How to Prepare for a School Trip","guide":"Explanation · Introduce the idea, give details and examples, and finish clearly."},{"title":"Why Exercise Helps Our Mood","guide":"Explanation · Introduce the idea, give details and examples, and finish clearly."},{"title":"What Makes a Healthy Lunch","guide":"Explanation · Introduce the idea, give details and examples, and finish clearly."},{"title":"How to Make a Paper Airplane","guide":"Explanation · Introduce the idea, give details and examples, and finish clearly."},{"title":"Why We Should Recycle","guide":"Explanation · Introduce the idea, give details and examples, and finish clearly."},{"title":"How to Welcome a New Student","guide":"Explanation · Introduce the idea, give details and examples, and finish clearly."},{"title":"What Makes a Good Leader","guide":"Explanation · Introduce the idea, give details and examples, and finish clearly."},{"title":"How to Save Money for Something Special","guide":"Explanation · Introduce the idea, give details and examples, and finish clearly."},{"title":"Why Kind Words Matter","guide":"Explanation · Introduce the idea, give details and examples, and finish clearly."},{"title":"How to Make a Rainy Day Fun","guide":"Explanation · Introduce the idea, give details and examples, and finish clearly."},{"title":"Why Animals Need Habitats","guide":"Explanation · Introduce the idea, give details and examples, and finish clearly."},{"title":"How to Organize Your Desk","guide":"Explanation · Introduce the idea, give details and examples, and finish clearly."},{"title":"What Makes a Great Story","guide":"Explanation · Introduce the idea, give details and examples, and finish clearly."},{"title":"Why We Should Protect Forests","guide":"Explanation · Introduce the idea, give details and examples, and finish clearly."},{"title":"If I Could Fly for One Day","guide":"Imagination · Set the scene, describe your idea, and end it clearly."},{"title":"If Animals Ran Our School","guide":"Imagination · Set the scene, describe your idea, and end it clearly."},{"title":"If I Had a Magic Pencil","guide":"Imagination · Set the scene, describe your idea, and end it clearly."},{"title":"If I Lived Underwater","guide":"Imagination · Set the scene, describe your idea, and end it clearly."},{"title":"If My House Could Walk","guide":"Imagination · Set the scene, describe your idea, and end it clearly."},{"title":"If I Were Principal for a Day","guide":"Imagination · Set the scene, describe your idea, and end it clearly."},{"title":"If I Found a Dinosaur Egg","guide":"Imagination · Set the scene, describe your idea, and end it clearly."},{"title":"If I Could Shrink to Ant Size","guide":"Imagination · Set the scene, describe your idea, and end it clearly."},{"title":"If I Could Talk to Trees","guide":"Imagination · Set the scene, describe your idea, and end it clearly."},{"title":"If My Toys Came Alive","guide":"Imagination · Set the scene, describe your idea, and end it clearly."},{"title":"If I Could Build a Theme Park","guide":"Imagination · Set the scene, describe your idea, and end it clearly."},{"title":"If I Invented a New Holiday","guide":"Imagination · Set the scene, describe your idea, and end it clearly."},{"title":"If I Could Visit the Future","guide":"Imagination · Set the scene, describe your idea, and end it clearly."},{"title":"If I Found a Treasure Chest","guide":"Imagination · Set the scene, describe your idea, and end it clearly."},{"title":"If I Could Change One School Rule","guide":"Imagination · Set the scene, describe your idea, and end it clearly."},{"title":"If I Had a Robot Friend","guide":"Imagination · Set the scene, describe your idea, and end it clearly."},{"title":"If I Could Make a New Planet","guide":"Imagination · Set the scene, describe your idea, and end it clearly."},{"title":"If I Lived in a Castle","guide":"Imagination · Set the scene, describe your idea, and end it clearly."},{"title":"If I Were Invisible for One Hour","guide":"Imagination · Set the scene, describe your idea, and end it clearly."},{"title":"If I Could Swap Places with a Bird","guide":"Imagination · Set the scene, describe your idea, and end it clearly."},{"title":"If I Opened My Own Restaurant","guide":"Imagination · Set the scene, describe your idea, and end it clearly."},{"title":"If I Could Stop Time","guide":"Imagination · Set the scene, describe your idea, and end it clearly."},{"title":"If I Discovered a New Animal","guide":"Imagination · Set the scene, describe your idea, and end it clearly."},{"title":"If I Could Send a Letter to Space","guide":"Imagination · Set the scene, describe your idea, and end it clearly."},{"title":"If I Woke Up as a Giant","guide":"Imagination · Set the scene, describe your idea, and end it clearly."}];
const allTopicIdeas=[...topicWritingIdeas,...extraTopicIdeas.map(item=>({...item,example:''}))];
const el=(tag,cls='',value='')=>{const n=document.createElement(tag);if(cls)n.className=cls;n.textContent=value;return n};
export function createDiaryFlow({draft,review,clarify,speech,finish,teacherFeedback,claimBonus,onExit,listDrafts,loadDraft,typing,finalizeDraft}){
 const root=$('wgDiaryFlow'),stage=$('dfStage'),actions=$('dfActions'),message=$('dfMessage'),progress=$('dfProgress');
 let current=null,step='topic',feedback=null,practice=[],index=0,mode='write',renderer=null,finalLines=[],spoken=[],typedIndexes=new Set(),typedUsed=false,typedMode=false,reviewSkipped=false,speechSkipped=false,busy=false,autosaveTimer=null,transitionTimer=null,choices={},customLines={},selectedExpressions={},expressionEdits={},finalDraftText='',captureDraft=null;
 function button(label,fn,primary=false){const b=el('button','wg-button '+(primary?'wg-primary':'wg-secondary'),label);b.type='button';b.addEventListener('click',fn);actions.append(b);return b}
 function status(text='',error=false){message.textContent=text;message.classList.toggle('is-error',error)}
 function screen(name,label){clearTimeout(transitionTimer);captureDraft=null;step=name;stage.replaceChildren();actions.replaceChildren();if(name==='topic')button('저장한 글',()=>void openSavedDrafts()).classList.add('df-saved-writings');status();progress.textContent=label;root.hidden=false}
 async function persist(){clearTimeout(autosaveTimer);await draft(current)}
 async function close(destination='home'){if(busy)return;clearTimeout(transitionTimer);clearTimeout(autosaveTimer);if(current?.status!=='submitted'){captureDraft?.();busy=true;status('저장 중…');try{await persist()}catch(e){status('저장 실패: '+(e.message||'다시 시도해 주세요.'),true);busy=false;return}busy=false}root.hidden=true;current=null;await onExit(destination)}
 $('dfExit').addEventListener('click',()=>void close());

 const savedDialog=el('dialog','df-saved-dialog');
 savedDialog.setAttribute('aria-label','저장한 글');
 const savedHeader=el('div','df-saved-header');
 const savedHeading=el('h2','','저장한 글');
 const savedClose=el('button','df-saved-close','닫기 ×');savedClose.type='button';
 savedClose.addEventListener('click',()=>savedDialog.close());
 savedHeader.append(savedHeading,savedClose);
 const savedDescription=el('p','df-saved-description','저장한 글을 선택하면 이어서 쓸 수 있어요.');
 const savedList=el('div','df-saved-list');
 savedDialog.append(savedHeader,savedDescription,savedList);root.append(savedDialog);
 async function openSavedDrafts(){
  if(busy||!current)return;
  savedList.replaceChildren(el('p','df-muted','저장한 글을 불러오는 중…'));
  savedDialog.showModal();
  busy=true;
  try{
   captureDraft?.();
   if(current.status!=='submitted')await persist();
   const drafts=await listDrafts(current.kind);
   if(!savedDialog.open)return;
   savedList.replaceChildren();
   if(!drafts.length){savedList.append(el('p','df-muted','저장한 글이 없어요.'));return}
   for(const entry of drafts){
    const item=el('button','df-saved-item');item.type='button';
    item.append(el('strong','',entry.title||'제목 없는 글'));
    const kind=entry.kind==='diary'?'일기':entry.kind==='topic'?'주제 글쓰기':'문장 쓰기';
    const date=entry.updated_at?new Date(entry.updated_at).toLocaleDateString('ko-KR'):'';
    item.append(el('small','',kind+' · '+date));
    item.append(el('span','df-saved-excerpt',(entry.body||'').trim().replace(/\s+/g,' ').slice(0,110)||'내용을 이어서 써 보세요.'));
    if(entry.id===current.id)item.append(el('span','df-saved-current','현재 작성 중'));
    item.addEventListener('click',()=>{
     savedDialog.close();
     if(entry.id!==current.id){
      clearTimeout(transitionTimer);clearTimeout(autosaveTimer);
      root.hidden=true;current=null;
      loadDraft(entry);
     }
    });
    savedList.append(item);
   }
  }catch(e){savedList.replaceChildren(el('p','df-saved-error','불러오지 못했어요. '+(e.message||'다시 시도해 주세요.')))}
  finally{busy=false}
 }

 function topic(){
  screen('topic','1 · Topic');
  const isTopic=current.kind==='topic';const assigned=/^homework-/.test(current.prompt_key||'');const ideas=isTopic?allTopicIdeas:diaryTopics;
  const heading=el('h2','df-heading',isTopic?'주제 글쓰기':'오늘의 일기');stage.append(heading);
  const selected=assigned?null:ideas.find(t=>t.title===current.title||t.en===current.title);
  const picker=el('div','df-topic-picker');
  const choose=el('button','df-topic-trigger');choose.type='button';choose.setAttribute('aria-expanded','false');
  const menu=el('div','df-topic-menu');menu.hidden=true;
  const titleInput=el('input','df-input');titleInput.type='text';titleInput.maxLength=120;titleInput.placeholder='My own title';titleInput.setAttribute('aria-label','My own diary title');
  const guide=el('p','df-muted df-topic-guide');
  const examplesBtn=el('button','wg-button wg-secondary','예시 일기 보기');examplesBtn.type='button';
  const exampleBox=el('article','df-example df-topic-example');exampleBox.hidden=true;
  const exampleTitle=el('strong',''),exampleText=el('p','');exampleBox.append(exampleTitle,exampleText);
  let active=selected||null;
  function render(){
   choose.textContent=active?(active.title+(active.en?' · '+active.en:'')):'직접 제목 쓰기';
   titleInput.hidden=!!active||assigned;
   if(active)current.title=active.title;
   else titleInput.value=current.title||'';
   guide.textContent=assigned?(current.prompt_text||'선생님의 글쓰기 안내를 확인하세요.'):(active?active.guide:'Write about anything you like. What happened? How did you feel?');
   const example=active||ideas[0];
   exampleTitle.textContent=example.en||example.title;exampleText.textContent=example.example||('Aim for '+writingGoal(current.kind)+' words. Introduce the idea, develop it with details, and finish clearly.');
   [...menu.querySelectorAll('[data-topic-index]')].forEach(btn=>btn.classList.toggle('is-selected',btn.dataset.topicIndex===String(active?ideas.indexOf(active):-1)));
  }
  const closeMenu=()=>{menu.hidden=true;choose.setAttribute('aria-expanded','false')};
  choose.addEventListener('click',()=>{menu.hidden=!menu.hidden;choose.setAttribute('aria-expanded',String(!menu.hidden))});
  (isTopic?[...ideas.slice(0,6),...(selected&&!ideas.slice(0,6).includes(selected)?[selected]:[])]:ideas).forEach((item,i)=>{
   const option=el('button','df-topic-option',item.title+(item.en?' · '+item.en:''));option.type='button';option.dataset.topicIndex=String(ideas.indexOf(item));
   option.addEventListener('click',()=>{active=item;render();closeMenu()});menu.append(option);
  });
  const custom=el('button','df-topic-option','✎ 직접 제목 쓰기 · My Own Topic');custom.type='button';custom.dataset.topicIndex='-1';
  custom.addEventListener('click',()=>{active=null;current.title='';render();closeMenu();titleInput.focus()});menu.append(custom);
  titleInput.addEventListener('input',()=>{current.title=titleInput.value});
  if(isTopic&&!assigned){
   const random=el('button','df-random-topic','Random Topic · 랜덤 주제');random.type='button';random.setAttribute('aria-label','Choose a random writing topic');
   random.onclick=()=>{
    if(random.disabled)return;random.disabled=true;random.classList.add('is-spinning');
    const AudioContext=window.AudioContext||window.webkitAudioContext;
    let audio=null;
    try{if(AudioContext){audio=new AudioContext();void audio.resume().catch(()=>{})}}catch{}
    const tick=(win=false)=>{
      if(!audio||audio.state!=='running')return;
      try{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
        o.type='triangle';o.frequency.setValueAtTime(win?680:450,t);o.frequency.exponentialRampToValueAtTime(win?850:260,t+.035);
        g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(win?.09:.04,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+.065);
        o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.07)}catch{}
    };
    let spins=0,last=-1;
    const step=()=>{
      let next=Math.floor(Math.random()*ideas.length);
      if(ideas.length>1&&next===last)next=(next+1)%ideas.length;
      last=next;active=ideas[next];render();tick(spins===20);spins++;
      if(spins<21)setTimeout(step,Math.round(50+Math.pow(spins/21,2)*240));
      else{random.disabled=false;random.classList.remove('is-spinning');closeMenu();if(audio)setTimeout(()=>void audio.close().catch(()=>{}),320)}
    };
    step();
   };
   stage.append(random);
  }
  picker.append(choose,menu);
  if(assigned){picker.hidden=true;titleInput.hidden=true;stage.append(el('strong','df-assigned-title',current.title||'선생님 지정 주제'));guide.style.cssText='white-space:pre-wrap;padding:14px;border:1px solid #b7e8ed;border-radius:12px;background:#f3fcfd;color:#244a54';}
   stage.append(picker,titleInput,guide,examplesBtn,exampleBox);
  examplesBtn.addEventListener('click',()=>{exampleBox.hidden=!exampleBox.hidden;examplesBtn.setAttribute('aria-expanded',String(!exampleBox.hidden))});
  render();
  button('다음',async()=>{if(!current.title.trim()){status('제목을 써 주세요.',true);return}try{await persist();write()}catch(e){status(e.message,true)}},true);
 }
 function writingEnergy(entry){
  const wrap=el('div','df-word-energy');
  const header=el('div','df-word-energy-header');
  const label=el('span','df-word-energy-title','글쓰기 에너지');
  const count=el('span','df-word-energy-count');
  const meter=el('progress','df-word-energy-meter');
  meter.setAttribute('aria-label','글쓰기 에너지');
  const hint=el('p','df-word-energy-hint');
  hint.setAttribute('aria-live','polite');
  header.append(label,count);wrap.append(header,meter,hint);
  return {wrap,update(value){
   const result=writingReadiness(entry,value);
   const {count:n,goal,ready,legacy,tooLong}=result;
   count.textContent=n+' / '+goal+' 단어';
   meter.max=goal;meter.value=Math.min(n,goal);
   wrap.classList.toggle('is-ready',ready);
   const message=tooLong?'글이 너무 길어요. 내용을 조금 줄여 주세요.'
     :ready?(legacy&&n<goal?'이전에 저장한 글로 계속할 수 있어요.':'AI Willi에게 보여 줄 준비 완료!')
     :('목표: 영어 단어 '+goal+'개');
   if(hint.textContent!==message)hint.textContent=message;
   return result;
  }};
 }
 function write(){
  screen('write','2 · Write');
  const energy=writingEnergy(current);const area=el('textarea','df-textarea');area.value=current.body||'';area.placeholder='Aim for '+writingGoal(current.kind)+' words. Focus on your ideas first.';area.maxLength=MAX_WRITING_CHARS;
  if(current.kind==='topic'){const guide=el('p','df-topic-write-guide','Beginning: introduce your idea or characters. Middle: develop the story or explain with details. Ending: finish clearly. Start a new paragraph for each part.');stage.append(guide)}
  if(/^homework-/.test(current.prompt_key||'')){const note=el('section','df-assigned-instructions');note.style.cssText='white-space:pre-wrap;margin:12px 0;padding:14px;border:1px solid #b7e8ed;border-radius:12px;background:#f3fcfd;color:#244a54';note.append(el('strong','','선생님 안내 · Teacher instructions'),el('p','',current.prompt_text||'선생님이 지정한 주제로 글을 쓰세요.'));stage.prepend(note)}
   function update(){current.body=area.value;energy.update(area.value)}
  captureDraft=()=>{current.body=area.value};
  area.addEventListener('input',()=>{update();clearTimeout(autosaveTimer);autosaveTimer=setTimeout(()=>{void persist().catch(e=>status(e.message,true))},1800)});update();stage.append(area,energy.wrap);
  button('이전',topic);
  button('저장',async()=>{if(busy)return;busy=true;try{await persist();status('임시 저장됨 ✓')}catch(e){status(e.message,true)}finally{busy=false}});
  button('AI Willi 확인',async()=>{
   const readiness=energy.update(current.body);if(!readiness.ready){status(writingReadinessError(readiness),true);return}
   if(busy)return;busy=true;
   reviewLoading();
   try{await persist();feedback=await review(current);finalDraftText='';summary()}
   catch(e){write();status(e.message||'AI Willi 오류가 발생했어요.',true)}
   finally{busy=false}
  },true);
 }
 function reviewLoading(){
  screen('review-loading','AI Willi');
  const splash=el('section','df-ai-loading');
  splash.setAttribute('role','status');splash.setAttribute('aria-live','polite');
  const orbit=el('div','df-ai-orbit');orbit.setAttribute('aria-hidden','true');
  orbit.innerHTML=AI_WILLY_HEAD_SVG;
  splash.append(orbit,el('h2','','AI Willi'),el('p','','글을 읽고 있어요'));
  const dots=el('div','df-ai-loading-dots');dots.setAttribute('aria-hidden','true');
  dots.append(el('i'),el('i'),el('i'));splash.append(dots);
  stage.append(splash);
 }
 function showTeacherFeedback(){
  if(!current?.id||!teacherFeedback)return;
  const entry={...current};
  void teacherFeedback(entry).then(data=>{
   if(entry.id!==current?.id||step!=='finish'||!data)return;
   stage.querySelector('.df-teacher-feedback')?.remove();
   if(!data.feedback&&!(data.bonus_points>0))return;
   const panel=el('section','df-teacher-feedback');
   panel.append(el('h3','','선생님 알림 · Teacher update'));
   if(data.feedback){
    const messageButton=el('button','df-teacher-alert','선생님이 메시지를 보냈어요 · 보기');
    messageButton.type='button';const body=el('p','df-teacher-message',data.feedback);body.hidden=true;
    messageButton.onclick=()=>{body.hidden=!body.hidden;messageButton.setAttribute('aria-expanded',String(!body.hidden))};
    panel.append(messageButton,body);
   }
   const pending=Math.max(0,Number(data.bonus_points||0)-Number(data.claimed_points||0));
   if(pending>0){
    const claim=el('button','df-bonus-claim');claim.type='button';
    const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 64 64');icon.setAttribute('aria-hidden','true');
    icon.innerHTML='<path d="M32 5 38 22 56 23 42 34 47 52 32 42 17 52 22 34 8 23 26 22Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><circle cx="32" cy="32" r="5" fill="currentColor"/>';
    claim.append(icon,el('span','','선생님 보너스 +'+pending+'점 · 받기'));
    const result=el('div','df-bonus-result');panel.append(claim,result);
    claim.onclick=async()=>{
     claim.disabled=true;claim.classList.add('is-claiming');
     try{
      const reward=await claimBonus(entry);
      claim.remove();
      if(reward.awarded>0){
       playStudentSfx('complete');setTimeout(()=>playStudentSfx('star'),250);
       const big=el('strong','df-bonus-reveal','+'+reward.awarded+' POINTS!');
       result.append(big,el('p','','보너스 포인트를 받았어요!'));
       try{window.dispatchEvent(new CustomEvent('stars:refresh',{detail:{earned:0}}));localStorage.setItem('stars:refresh',String(Date.now()))}catch{}
      }else result.textContent='이미 받은 보너스예요.';
     }catch(e){claim.disabled=false;claim.classList.remove('is-claiming');result.textContent=e.message||'다시 시도해 주세요.'}
    };
   }else if(data.bonus_points>0)panel.append(el('p','df-bonus-received','보너스 '+data.bonus_points+'점 받음 ✓'));
   stage.append(panel);
  }).catch(()=>{});
 }

 function choiceKey(){return 'willena-diary-choices:'+current.id+':'+current.body.length+':'+current.body.slice(0,32)}
 function saveChoices(){try{localStorage.setItem(choiceKey(),JSON.stringify({choices,customLines,selectedExpressions,expressionEdits}))}catch{}}
 function loadChoices(){
  try{
   const stored=JSON.parse(localStorage.getItem(choiceKey())||'{}');
   const newer=stored&&stored.choices&&typeof stored.choices==='object';
   choices=newer?stored.choices:(stored&&typeof stored==='object'?stored:{});
   customLines=newer&&stored.customLines||{};
   selectedExpressions=newer&&stored.selectedExpressions||{};
   expressionEdits=newer&&stored.expressionEdits||{};
  }catch{choices={};customLines={};selectedExpressions={};expressionEdits={}}
 }
 function selectedText(change,i){
  const choice=choices[i]||'first';
  if(choice==='custom'&&String(customLines[i]||'').trim())return customLines[i].trim();
  return choice==='original'?change.original:choice==='last'&&change.clarified_better?change.clarified_better:change.better;
 }
 function reviewLines(){return Array.isArray(feedback?.review_lines)?feedback.review_lines:feedback?.review_version===2?legacySplit(current.body):split(current.body)}
 function correctionForLine(corrections,line,i){
  const indexed=corrections.findIndex(x=>Number.isInteger(x.sentence_index)&&x.sentence_index===i);
  return indexed>=0?indexed:corrections.findIndex(x=>!Number.isInteger(x.sentence_index)&&(norm(x.original)===norm(line)||line.toLowerCase().includes(String(x.original).trim().toLowerCase())));
 }
 function construct(){
  const corrections=(feedback?.improvements||[]).filter(x=>x.original&&x.better);
  const original=reviewLines();
  finalLines=original.map((line,i)=>{const ci=correctionForLine(corrections,line,i);return ci>=0?selectedText(corrections[ci],ci):String(customLines['line:'+i]||line)});
  (feedback?.expressions||[]).forEach((x,i)=>{
   if(selectedExpressions[i]&&String(expressionEdits[i]||x.english||'').trim())finalLines.push(String(expressionEdits[i]||x.english).trim());
  });
 }
 function correctionType(change){
  const a=norm(change.original),b=norm(change.better);
  if(a===b)return 'Punctuation';
  const x=a.split(' '),y=b.split(' ');
  if(Math.abs(x.length-y.length)<=1&&x.filter(w=>!y.includes(w)).length<=1)return 'Grammar';
  return 'Better Expression';
 }
 function changedText(original,better,container){
  const a=String(original).split(/(\s+)/),b=String(better).split(/(\s+)/);
  let i=0,j=0;
  while(i<a.length&&j<b.length&&a[i]===b[j]){container.append(document.createTextNode(b[j]));i++;j++}
  let ai=a.length-1,bj=b.length-1;
  while(ai>=i&&bj>=j&&a[ai]===b[bj]){ai--;bj--}
  const changed=b.slice(j,bj+1).join('');
  if(changed)container.append(el('mark','df-diff',changed));
  container.append(document.createTextNode(b.slice(bj+1).join('')));
 }
 function secondDraft(){
  construct();screen('second-draft','Draft 2 · Revision');
  stage.append(el('h2','df-heading','두 번째 초안 · Draft 2'));
  const info=el('p','df-muted','AI가 고친 문장은 분홍색으로 표시돼요. 아래에서 내용을 추가하거나 바꿔 보세요.');
  stage.append(info);
  const changes=feedback?.improvements||[];
  const sourceParagraphs=String(current.body||'').split(/\n\s*\n/).filter(x=>x.trim());
  const correctedLine=(line,lineIndex)=>{
    const i=correctionForLine(changes,line,lineIndex);
    return i>=0?{text:selectedText(changes[i],i),changed:selectedText(changes[i],i)!==line}: {text:line,changed:false};
  };
  const originalLines=reviewLines();
  const corrected=originalLines.map(correctedLine);
  const preview=el('section','df-revision-preview');
  preview.append(el('h3','','AI Corrections · 수정된 문장'));
  const paper=el('div','df-revision-paper');
  for(const line of corrected){
    if(line.changed){const original=originalLines[corrected.indexOf(line)]||'';changedText(original,line.text,paper)}
    else paper.append(document.createTextNode(line.text));
    paper.append(document.createTextNode(' '));
  }
  preview.append(paper);
  const changeCount=corrected.filter(x=>x.changed).length;
  preview.append(el('small','df-muted',changeCount?changeCount+' sentences corrected · 분홍색 부분은 AI 수정':'문장 수정 없이 구조만 고칠 수 있어요.'));
  stage.append(preview);
  const structure=feedback?.structure||{};
  if(!feedback?.structure){
   const note=el('aside','df-revision-legacy-note');
   note.append(el('p','','이전 AI 리뷰에는 글의 구성 진단이 없어요. 아래 버튼으로 시작·가운데·마무리 안내를 새로 확인해 보세요.'));
   const reload=el('button','wg-button wg-secondary','구성 피드백 새로 확인');reload.type='button';
   reload.onclick=async()=>{if(busy)return;busy=true;reload.disabled=true;
    try{const updated=await review(current);feedback=updated;secondDraft()}
    catch(e){reload.disabled=false;status(e.message||'구성 피드백을 불러오지 못했어요.',true)}
    finally{busy=false}
   };note.append(reload);stage.append(note);
  }
  const roles=['beginning','middle','ending'];
  const titles=['Beginning · 시작','Middle · 가운데','Ending · 마무리'];
  const defaults=[
   '글의 주제나 등장인물을 간단히 소개해 보세요.',
   '무슨 일이 있었는지 또는 중요한 내용을 한두 문장 더 써 보세요.',
   '어떻게 끝났는지 또는 마지막 생각을 간단히 써 보세요.'
  ];
  // Prefer existing student paragraph breaks. For a single paragraph, provide editable sections
  // using a suggested split without pretending AI has identified exact boundaries.
  let sections;
  if(sourceParagraphs.length>=3){
    sections=[sourceParagraphs[0],sourceParagraphs.slice(1,-1).join('\n\n'),sourceParagraphs.at(-1)];
  }else if(sourceParagraphs.length===2){
    sections=[sourceParagraphs[0],sourceParagraphs[1],''];
  }else{
    const lines=originalLines;
    const start=Math.min(2,lines.length),end=Math.max(start,lines.length-2);
    sections=[lines.slice(0,start).join(' '),lines.slice(start,end).join(' '),lines.slice(end).join(' ')];
  }
  const correctedSection=text=>split(text).map(line=>correctedLine(line).text).join(' ');
  const fields=[];const energy=writingEnergy(current);
  const initial=sections.map(correctedSection);
  const cacheKey='wg:topic:draft2:'+current.id+':'+String(feedback.review_round||1);
  try{const saved=JSON.parse(localStorage.getItem(cacheKey)||'null');if(Array.isArray(saved)&&saved.length===3&&saved.every(x=>typeof x==='string'))sections=saved;else sections=initial}catch{sections=initial}
  const allText=()=>fields.map(x=>x.value.trim()).filter(Boolean).join('\n\n');
  captureDraft=()=>{current.body=allText()};
  function update(){energy.update(allText());try{localStorage.setItem(cacheKey,JSON.stringify(fields.map(x=>x.value)))}catch{}}
  roles.forEach((role,i)=>{
    const advice=structure[role]||{};
    const box=el('section','df-revision-section'+(advice.needs_work?' needs-work':''));
    const head=el('div','df-revision-section-heading');head.append(el('h3','',titles[i]));
    if(advice.needs_work)head.append(el('span','df-revision-needs','Add or improve · 보완하기'));
    box.append(head);
    if(advice.needs_work){
      box.append(el('p','df-revision-prompt',String(advice.advice_ko||defaults[i]).trim()));
      const example=String(advice.example_en||'').trim();
      if(example)box.append(el('p','df-revision-example','예시 · '+example));
    }
    const field=el('textarea','df-revision-input');field.value=sections[i]||'';field.maxLength=12000;field.placeholder=advice.needs_work?'Write your '+role+' here…':'Write your '+role+' here…';
    field.setAttribute('aria-label',titles[i]);field.addEventListener('input',update);fields.push(field);box.append(field);
    stage.append(box);
  });
  const suggestions=(feedback?.expressions||[]).filter(x=>x.english);
  if(suggestions.length){
   const box=el('section','df-revision-expressions');box.append(el('h3','','New Expressions · 새 표현'));
   box.append(el('p','df-muted','원하는 문장을 골라 알맞은 부분에 추가한 다음, 자신의 글에 맞게 고쳐 보세요.'));
   for(const item of suggestions){
    const card=el('div','df-revision-expression');
    card.append(el('strong','',item.english));
    if(item.meaning_ko)card.append(el('small','',item.meaning_ko));
    const add=el('button','df-revision-starter','글에 추가하기 · Add');
    add.type='button';
    add.onclick=()=>{
     const destination=fields[1]||fields[0];
     if(!destination)return;
     const sentence=String(item.english||'').trim();
     if(!sentence)return;
     destination.value+=(destination.value.trim()?' ':'')+sentence;
     destination.focus();update();add.textContent='추가됨 ✓';add.disabled=true;
    };
    card.append(add);box.append(card);
   }
   stage.append(box);
  }
  stage.append(energy.wrap);update();
  button('이전',summary);
  button('임시 저장',async()=>{if(busy)return;busy=true;try{current.body=allText();await persist();status('임시 저장됨 ✓')}catch(e){status(e.message,true)}finally{busy=false}});
  button('Final AI Review · 마지막 확인',async()=>{
    const body=allText(),readiness=energy.update(body);
    if(!readiness.ready){status(writingReadinessError(readiness),true);return}
    if(busy)return;busy=true;
    try{
      current.body=body;await persist();reviewLoading();
      const checked=await review(current);
      feedback=checked;choices={};customLines={};selectedExpressions={};expressionEdits={};finalDraftText='';saveChoices();
      try{localStorage.removeItem(cacheKey)}catch{}
      summary();
    }catch(e){secondDraft();status(e.message||'AI 리뷰 오류',true)}
    finally{busy=false}
  },true);
 }

 function summary(){reviewSentence(0)}
 function reviewSentence(sentenceIndex){
  construct();
  const originals=reviewLines();
  if(sentenceIndex>=originals.length){expressionPage();return}
  screen('review','3 · Review · '+(sentenceIndex+1)+' / '+originals.length);
  const line=originals[sentenceIndex];
  const corrections=(feedback?.improvements||[]).filter(x=>x.original&&x.better);
  const correctionIndex=correctionForLine(corrections,line,sentenceIndex);
  const change=correctionIndex>=0?corrections[correctionIndex]:null;
  stage.append(el('h2','df-heading','문장 검토'));
  stage.append(el('p','df-muted','내 문장과 수정된 문장을 비교한 다음 선택하세요.'));
  const originalCard=el('section','df-review-item');
  originalCard.append(el('strong','df-review-label','내가 쓴 문장'),el('p','df-review-original',line));
  stage.append(originalCard);
  const revised=el('section','df-review-item');
  const assessment=feedback?.sentence_assessments?.find(x=>x.sentence_index===sentenceIndex);
  revised.append(el('strong','df-review-label',change?'AI Willi 수정 문장':assessment?.status==='correct'?'수정할 부분이 없어요':assessment?.status==='unclear'?'뜻을 다시 확인해 보세요':'추천 수정 없음'));
  const better=el('p','df-review-better');
  if(change)changedText(line,selectedText(change,correctionIndex),better);
  else better.textContent=line;
  revised.append(better);
  if(change?.translation_ko)revised.append(el('p','df-review-korean',change.translation_ko));
  if(change?.why_ko)revised.append(el('p','df-review-explanation',change.why_ko));
  if(!change&&assessment?.status==='unclear')revised.append(el('p','df-review-explanation',assessment.why_ko||'무슨 뜻인지 조금 더 자세히 써 보세요.'));
  stage.append(revised);
  const next=()=>reviewSentence(sentenceIndex+1);
  if(sentenceIndex>0)button('이전 문장',()=>reviewSentence(sentenceIndex-1)).classList.add('df-skip-action');
  else button('이전',write).classList.add('df-skip-action');
  if(!change){
   if(assessment?.status==='unclear'){
    const edit=el('textarea','df-revision-input');edit.dataset.willenaTextEntry='writing';edit.dataset.inputLanguage='en';edit.value=customLines['line:'+sentenceIndex]||line;revised.append(edit);
    button('수정한 문장 사용',()=>{const value=edit.value.trim();if(!/[a-z]/i.test(value)){status('영어 문장을 입력하세요.',true);return}customLines['line:'+sentenceIndex]=value;finalDraftText='';saveChoices();next()},true).classList.add('df-confirm-action');
    button('원래 문장 유지',()=>{delete customLines['line:'+sentenceIndex];finalDraftText='';saveChoices();next()});
   }else button('다음 문장',next,true).classList.add('df-confirm-action');return
  }
  const controls=el('div','df-review-decision-buttons');stage.append(controls);
  const option=(label,fn)=>{
   const b=el('button','wg-button wg-secondary',label);b.type='button';b.addEventListener('click',fn);controls.append(b);return b;
  };
  option('AI 수정 승인',()=>{choices[correctionIndex]='first';finalDraftText='';saveChoices();next()});
  option('원래 문장 유지',()=>{choices[correctionIndex]='original';finalDraftText='';saveChoices();next()});
  const rewrite=option('직접 수정',()=>{
   if(revised.querySelector('.df-review-custom'))return;
   const group=el('div','df-review-custom');
   const input=el('textarea','df-revision-input');
   input.dataset.willenaTextEntry='writing';input.dataset.inputLanguage='en';
   input.value=customLines[correctionIndex]||selectedText(change,correctionIndex);
   const save=el('button','wg-button wg-primary','수정한 문장 사용');
   save.type='button';
   save.addEventListener('click',()=>{
    const value=input.value.trim();
    if(!value||!/[a-z]/i.test(value)){status('영어 문장을 입력하세요.',true);return}
    customLines[correctionIndex]=value;choices[correctionIndex]='custom';finalDraftText='';saveChoices();next();
   });
   group.append(input,save);revised.append(group);input.focus();
  });
  if(change.clarified_better)option('다시 제안받은 문장',()=>{choices[correctionIndex]='last';finalDraftText='';saveChoices();next()});
  else{
   option('뜻 설명하기',()=>{
    if(revised.querySelector('.df-clarify-box'))return;
    const box=el('div','df-clarify-box');
    const input=el('textarea','df-clarify-input');input.placeholder='무슨 뜻인지 영어 또는 한국어로 설명하세요.';
    const send=el('button','wg-button wg-secondary','다시 제안받기');send.type='button';
    send.onclick=async()=>{
     if(input.value.trim().length<2){status('뜻을 설명해 주세요.',true);return}
     send.disabled=true;
     try{
      const result=await clarify(current,correctionIndex,input.value.trim());
      change.clarified_better=result.better;change.clarified_translation_ko=result.translation_ko||'';
      choices[correctionIndex]='last';finalDraftText='';saveChoices();reviewSentence(sentenceIndex);
     }catch(e){send.disabled=false;status(e.message||'다시 확인해 주세요.',true)}
    };
    box.append(input,send);revised.append(box);input.focus();
   });
  }
 }
 function expressionPage(){
  construct();screen('expressions','4 · Expressions');
  stage.append(el('h2','df-heading','유용한 표현'));
  stage.append(el('p','df-muted','글에 쓰고 싶은 표현만 선택하세요. 사용하지 않아도 괜찮아요.'));
  const expressions=(feedback?.expressions||[]).filter(x=>x.english);
  if(!expressions.length)stage.append(el('p','df-muted','추천 표현이 없어요. 바로 최종 글을 확인하세요.'));
  expressions.forEach((item,i)=>{
   const card=el('section','df-review-item df-expression-select');
   card.append(el('strong','',item.english));
   if(item.meaning_ko)card.append(el('p','df-review-korean',item.meaning_ko));
   const toggle=el('button','wg-button wg-secondary',selectedExpressions[i]?'선택됨 · 취소하기':'글에 추가하기');
   toggle.type='button';
   const field=el('textarea','df-revision-input');
   field.dataset.willenaTextEntry='writing';field.dataset.inputLanguage='en';
   field.value=expressionEdits[i]||item.english;
   field.hidden=!selectedExpressions[i];
   toggle.addEventListener('click',()=>{
    selectedExpressions[i]=!selectedExpressions[i];finalDraftText='';
    field.hidden=!selectedExpressions[i];
    toggle.textContent=selectedExpressions[i]?'선택됨 · 취소하기':'글에 추가하기';
    saveChoices();if(!field.hidden)field.focus();
   });
   field.addEventListener('input',()=>{expressionEdits[i]=field.value;finalDraftText='';saveChoices()});
   card.append(toggle,field);stage.append(card);
  });
  button('이전',()=>reviewSentence(Math.max(0,reviewLines().length-1))).classList.add('df-skip-action');
  button('다음',finalDraft,true).classList.add('df-confirm-action');
 }
 function finalDraft(){
  construct();screen('final-draft','5 · Final Draft');
  stage.append(el('h2','df-heading','나의 완성된 글'));
  if(current.kind==='topic'){
   if(feedback?.tip_ko)stage.append(el('p','df-topic-structure-tip',feedback.tip_ko));
   if(feedback?.on_topic===false)stage.append(el('p','df-muted','선택한 주제와 내용이 조금 다를 수 있어요.'));
  }
  stage.append(el('p','df-muted','수정한 글을 전체로 확인하고, 필요한 부분은 직접 고치세요.'));
  const area=el('textarea','df-textarea df-final-passage');
  area.dataset.willenaTextEntry='writing';area.dataset.inputLanguage='en';
  const assembled=finalLines.join('\n');
  area.value=finalDraftText||assembled;
  const energy=writingEnergy(current);
  area.maxLength=MAX_WRITING_CHARS;stage.append(area,energy.wrap);
  energy.update(area.value);
  captureDraft=null;
  const issuePanel=el('section','df-final-issues');issuePanel.hidden=true;issuePanel.setAttribute('aria-live','polite');stage.append(issuePanel);
  let issueRanges=[];
  area.addEventListener('input',()=>{finalDraftText=area.value;energy.update(area.value);issueRanges.forEach(x=>{if(x.apply)x.apply.disabled=true});});
  button('이전',expressionPage).classList.add('df-skip-action');
  if(current.kind==='topic'&&Number(feedback?.review_round||1)<2){
   button('두 번째 AI 검토 (선택)',()=>{finalDraftText=area.value;secondDraft()}).classList.add('df-second-review-button');
  }
  const confirm=button('최종 글 확인',async()=>{
   if(busy)return;
   const polished=area.value.trim();
   const readiness=energy.update(polished);
   if(!readiness.ready){status(writingReadinessError(readiness),true);return}
   busy=true;status('최종 글을 확인하고 있어요…');
   const controls=Array.from(actions.querySelectorAll('button')).filter(b=>!b.disabled);
   controls.forEach(b=>b.disabled=true);area.readOnly=true;
   issuePanel.hidden=true;issuePanel.replaceChildren();issueRanges=[];
   try{
    const saved=await finalizeDraft(current,polished);
    if(saved.needs_revision){
     finalDraftText=area.value;
     issuePanel.hidden=false;
     issuePanel.append(el('h3','','마지막 문장 확인'),el('p','df-muted','아래 문장을 확인하고 필요한 부분을 고쳐 주세요.'));
     // Track exact character ranges, including repeated identical sentences.
     const sentences=splitWritingSentences(area.value);let cursor=0;
     const ranges=sentences.map(line=>{const start=area.value.indexOf(line,cursor);if(start>=0)cursor=start+line.length;return {start,end:start+line.length}});
     issueRanges=saved.issues.map(issue=>({...ranges[issue.sentence_index],issue}));
     for(const row of issueRanges){
      const issue=row.issue,card=el('article','df-review-item');
      card.append(el('strong','','문장 '+(issue.sentence_index+1)),el('p','',issue.original));
      if(issue.why_ko)card.append(el('p','df-review-korean',issue.why_ko));
      if(issue.status==='needs_correction'&&issue.better){
       const suggestion=el('p','');changedText(issue.original,issue.better,suggestion);card.append(suggestion);
       const apply=el('button','wg-button wg-secondary','수정한 문장 사용');apply.type='button';row.apply=apply;
       apply.onclick=()=>{
        if(busy||row.start<0||area.value.slice(row.start,row.end)!==issue.original){apply.disabled=true;return}
        const delta=issue.better.length-(row.end-row.start),end=row.end;
        area.value=area.value.slice(0,row.start)+issue.better+area.value.slice(end);
        for(const other of issueRanges)if(other!==row&&other.start>=end){other.start+=delta;other.end+=delta}
        finalDraftText=area.value;energy.update(area.value);apply.disabled=true;card.hidden=true;
        if(issueRanges.every(x=>x.apply?.disabled&&x.issue.status==='needs_correction'))status('수정한 글을 다시 확인해 주세요.');
       };
       card.append(apply);
      }else card.append(el('p','df-muted','무슨 뜻인지 알 수 있도록 이 문장을 직접 고쳐 주세요.'));
      issuePanel.append(card);
     }
     status('마지막으로 아래 문장을 확인해 주세요.',true);
     issuePanel.scrollIntoView({block:'nearest'});
     return;
    }
    current.body=saved.body||polished;
    finalDraftText=current.body;finalLines=writingPracticeLines(current.body);
    current._speechSaved=false;
    spoken=[];typedUsed=false;speechSkipped=false;
    finalPractice();
   }catch(e){status(e.message||'최종 글을 저장하지 못했어요.',true)}
   finally{busy=false;area.readOnly=false;controls.forEach(b=>b.disabled=false)}
  },true);
  confirm.classList.add('df-confirm-action');
 }
 function rendererHost(q){
  const host=el('div','df-question-host sp-shared-question question-card');stage.append(host);renderer=new QuestionRenderer(host);renderer.render(q);
 }
 async function playTarget(text,control){
  if(control.disabled)return;
  control.disabled=true;control.classList.add('is-loading');control.setAttribute('aria-busy','true');status('음성을 불러오고 있어요.');
  try{
   const headers={'Content-Type':'application/json'};
   const token=window.WillenaAPI?.getLocalAccessToken?.();
   if(token)headers.Authorization='Bearer '+token;
   const response=await fetch('/api/vocab-ai-speech',{method:'POST',headers,credentials:'include',cache:'no-store',body:JSON.stringify({action:'listen',text}),signal:AbortSignal.timeout(35000)});
   if(!response.ok)throw Error('듣기 음성을 불러오지 못했어요.');
   const result=await response.json();
   let url=result.audio_url;
   let objectUrl=null;
   if(!url&&result.audio){const bytes=Uint8Array.from(atob(result.audio),c=>c.charCodeAt(0));url=objectUrl=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}))}
   if(!url)throw Error('듣기 음성이 없어요.');
   const audio=new Audio(url);
   try{await audio.play();await new Promise((resolve,reject)=>{audio.onended=resolve;audio.onerror=()=>reject(Error('재생할 수 없어요.'))})}
   finally{if(objectUrl)URL.revokeObjectURL(objectUrl)}
   status('');
  }catch(e){status(e.message,true)}
  finally{control.disabled=false;control.classList.remove('is-loading');control.removeAttribute('aria-busy')}
 }
 function question(){
  const p=practice[index];if(!p){index=0;speakingTransition();return}
  screen('question',(index+1)+' / '+practice.length);

  const modes=el('div','df-mode-buttons');
  const toggle=el('button','df-mode-toggle');
  toggle.type='button';
  toggle.setAttribute('role','switch');
  toggle.setAttribute('aria-label','말하기 또는 쓰기 선택');
  toggle.setAttribute('aria-checked',String(mode==='speaking'));
  const speak=el('span','df-toggle-speak','말하기');
  const write=el('span','df-toggle-write','쓰기');
  toggle.append(speak,write);
  toggle.classList.toggle('is-speaking',mode==='speaking');
  toggle.classList.toggle('is-writing',mode==='write');
  toggle.addEventListener('click',()=>{mode=mode==='speaking'?'write':'speaking';question()});
  modes.append(toggle);stage.append(modes);
  stage.append(el('p','df-task-instruction',mode==='speaking'?'아래 영어 문장을 보고 마이크를 눌러 소리 내어 읽으세요.':'아래 영어 문장을 보고 바로 밑에 똑같이 입력하세요.'));
  stage.append(el('p','df-target',p.target));
  if(p.meaning)stage.append(el('p','df-target-korean',p.meaning));
  rendererHost({form:mode==='speaking'?'speaking':'write',prompt:'',context:{},input:{language:'en'},answer:[p.target]});
  const feedbackDiff=el('div','df-writing-diff');feedbackDiff.hidden=true;stage.append(feedbackDiff);
  const listen=el('button','wg-button df-listen');
  listen.append(el('img','df-headphones'));listen.querySelector('img').src='/shared/svgs/headphones.svg';listen.querySelector('img').alt='';
  listen.setAttribute('aria-label','듣기');listen.title='듣기';listen.type='button';
  listen.append(el('span','df-listen-label','듣기'));listen.addEventListener('click',()=>void playTarget(p.target,listen));stage.append(listen);
  button('건너뛰기',()=>{reviewSkipped=true;index++;mode='speaking';question()}).classList.add('df-skip-action');
  button('확인',()=>{
   const answer=String(renderer.getResponse()||'');
   const matches=mode==='write'?typedComparable(answer)===typedComparable(p.target):writingSpeechAccepted(p.target,answer);
   if(!matches){
    if(mode==='write'){
     const field=stage.querySelector('.df-question-host textarea.answer[data-write]');
     if(field)markEditableDifferences(field,p.target);
     else renderWritingDiff(feedbackDiff,p.target,answer);
     status('입력한 문장에서 표시된 부분을 고쳐 보세요.',true);
    }
    else status('문장을 다시 말해 보세요.',true);
    return;
   }
   index++;mode='speaking';question();
  },true).classList.add('df-confirm-action');
 }
 async function aiSpeechTranscribe(blob){
  const base64=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=reject;reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.readAsDataURL(blob)});
  const token=window.WillenaAPI?.getLocalAccessToken?.();
  const response=await fetch('/api/vocab-ai-speech',{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},credentials:'include',cache:'no-store',body:JSON.stringify({action:'transcribe',audio_base64:base64,mime_type:blob.type}),signal:AbortSignal.timeout(35000)});
  const data=await response.json().catch(()=>({}));
  if(!response.ok||!data.success)throw Error(data.error||'음성 확인에 실패했어요.');
  return data.transcript||'';
 }
 async function fallbackRecord(target,control,onSuccess){
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){status('이 브라우저는 마이크 녹음을 지원하지 않아요.',true);return}
  const mime=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus','audio/ogg'].find(x=>MediaRecorder.isTypeSupported(x));
  if(!mime){status('오디오 형식을 지원하지 않아요.',true);return}
  let stream,recorder;
  try{
   stream=await navigator.mediaDevices.getUserMedia({audio:true});
   recorder=new MediaRecorder(stream,{mimeType:mime});const chunks=[];
   recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
   const ended=new Promise(resolve=>{recorder.onstop=resolve});
   recorder.start();control.classList.add('is-recording');if(!control.querySelector('.speaking-mic-icon'))control.textContent='녹음 중지';status('말해 주세요.');
   await new Promise(resolve=>{const stop=()=>{control.removeEventListener('click',stop);resolve()};control.addEventListener('click',stop,{once:true});setTimeout(()=>{control.removeEventListener('click',stop);resolve()},12000)});
   if(recorder.state==='recording')recorder.stop();await ended;
   control.classList.remove('is-recording');if(!control.querySelector('.speaking-mic-icon'))control.textContent='다시 말하기';status('음성을 확인하고 있어요.');
   const transcript=await aiSpeechTranscribe(new Blob(chunks,{type:mime}));
   status('');onSuccess(transcript);
  }catch(error){status(error.message||'마이크 오류',true)}
  finally{stream?.getTracks().forEach(t=>t.stop());control.classList.remove('is-recording');if(!control.querySelector('.speaking-mic-icon'))control.textContent='말하기'}
 }

 function speakingTransition(){finalPractice()}
 function finalPractice(){
  screen('final-practice','6 · Final Practice');
  stage.append(el('h2','df-heading','마지막 연습'));
  stage.append(el('p','df-muted','글 전체를 말하거나 입력하세요. 둘 중 하나만 완료하면 됩니다.'));
  const modeBar=el('div','df-tele-mode-switch');
  const speakBtn=el('button','wg-button wg-secondary','말하기');
  const typeBtn=el('button','wg-button wg-secondary','쓰기');
  for(const b of [speakBtn,typeBtn])b.type='button';
  modeBar.append(speakBtn,typeBtn);stage.append(modeBar);
  // Retain the original teleprompter presentation for the final full-passage activity.
  // This is one reading, not a second per-sentence exercise.
  const reference=el('div','df-final-script df-final-teleprompter');
  reference.setAttribute('role','region');
  reference.setAttribute('aria-label','최종 글 텔레프롬프터');
  const scriptLines=writingPracticeLines(current.body);
  const lineWord=scriptLines.length===split(current.body).length?'문장':'줄';
  const lineNodes=scriptLines.map((line,i)=>{
   const p=el('p','df-final-tele-line'+(i===0?' is-current':''),line);
   reference.append(p);return p;
  });
  stage.append(reference);
  // Final speaking is a sequence of independent, single-line recordings.
  // Never send one microphone result through the entire diary or rescan prior lines.
  let speechLineIndex=0;
  let recognizedAnySpeech=false;
  const showSpeechProgress=()=>{
   lineNodes.forEach((node,i)=>{
    node.classList.toggle('is-complete',i<speechLineIndex);
    node.classList.toggle('is-current',i===speechLineIndex);
   });
   reference.setAttribute('aria-label',speechLineIndex>=scriptLines.length?'읽기 연습 완료':'현재 읽을 '+lineWord+' '+(speechLineIndex+1)+' / '+scriptLines.length);
  };
  const lineMatch=(target,candidate)=>{
   const targetWords=speechWords(target),said=speechWords(candidate);
   if(!targetWords.length||!said.length)return false;
   if(writingSpeechAccepted(target,candidate))return true;
   // Allow common speech-to-text mistakes while requiring an attempted line.
   if(said.length<Math.max(1,Math.ceil(targetWords.length*.6)))return false;
   if(said.length>targetWords.length+Math.max(2,Math.ceil(targetWords.length*.4)))return false;
   return spokenAccuracy(target,candidate)>=.7;
  };
  showSpeechProgress();
  const speakArea=el('div','df-final-speak');
  const typeArea=el('div','df-final-type');
  // Writing keeps one target line visible immediately above a slim input.
  // Each accepted line is collected into one final passage for server validation.
  let typingIndex=0;
  const typedLines=Array(scriptLines.length).fill('');
  const typingCacheKey='willena-writing-lines:'+current.id;
  try{const saved=JSON.parse(localStorage.getItem(typingCacheKey)||'null');if(saved?.body===current.body&&Array.isArray(saved.lines)){while(typingIndex<scriptLines.length&&typeof saved.lines[typingIndex]==='string'&&typedComparable(saved.lines[typingIndex])===typedComparable(scriptLines[typingIndex])){typedLines[typingIndex]=saved.lines[typingIndex];typingIndex++}}}catch{}
  const saveTypedLines=()=>{try{localStorage.setItem(typingCacheKey,JSON.stringify({body:current.body,lines:typedLines.slice(0,typingIndex)}))}catch{}};
  const typingStatus=el('p','df-muted df-writing-progress');
  typingStatus.setAttribute('role','status');
  const targetLine=el('p','df-writing-current-line');
  targetLine.id='df-writing-practice-target';
  const input=el('textarea','df-input df-writing-line-input');
  input.setAttribute('aria-label','현재 '+lineWord+' 입력');
  input.setAttribute('aria-describedby',targetLine.id);
  input.dataset.willenaTextEntry='writing';input.dataset.inputLanguage='en';input.dataset.willenaFastTyping='true';
  input.rows=4;input.placeholder='위 문장을 입력하세요.';
  input.autocomplete='off';input.spellcheck=false;
  const lineCheck=el('button','wg-button wg-secondary df-typing-line-confirm','다음 문장');
  lineCheck.type='button';lineCheck.setAttribute('data-willena-keep-keyboard','');
  // A static, tappable correction view occupies the editor itself after checking.
  // While typing, only the real textarea is visible; no diff or overlay repaint per key.
  const editor=el('div','df-final-editor');
  const correctionView=el('div','df-final-inline-errors');correctionView.hidden=true;
  correctionView.setAttribute('data-willena-keep-keyboard','');
  editor.append(input,correctionView);
  const finalGuide=el('div','df-final-correction-strip');finalGuide.hidden=true;
  finalGuide.setAttribute('data-willena-keep-keyboard','');
  let selectedIssue=0;
  const hideErrorView=()=>{correctionView.hidden=true};
  input.addEventListener('input',()=>{if(!correctionView.hidden)hideErrorView()});
  input.addEventListener('pointerdown',hideErrorView);
  const jumpToIssue=issue=>{
   hideErrorView();
   input.focus({preventScroll:true});
   input.setSelectionRange(issue.start,issue.end);
  };
  const showFinalIssues=(jump=false,delta=0)=>{
   const target=scriptLines[typingIndex];if(!target)return;
   const value=input.value;
   const issues=typedComparable(value)===typedComparable(target)?[]:correctionRanges(target,value);
   correctionView.replaceChildren();finalGuide.replaceChildren();finalGuide.hidden=false;
   if(!issues.length){hideErrorView();finalGuide.append(el('span','df-correction-done','모두 수정했어요! 확인을 눌러 주세요.'));return}
   selectedIssue=(Math.min(selectedIssue,issues.length-1)+delta+issues.length)%issues.length;
   const controls=el('div','df-final-correction-nav');
   const control=(label,fn)=>{const b=el('button','df-final-error-nav',label);b.type='button';b.addEventListener('pointerdown',e=>e.preventDefault());b.addEventListener('click',fn);return b};
   controls.append(control('이전 오류',()=>showFinalIssues(true,-1)),control('다음 오류',()=>showFinalIssues(true,1)));
   const label=el('span','df-final-correction-label','수정할 부분 '+issues.length+'개 · '+(selectedIssue+1)+' / '+issues.length);
   finalGuide.append(label,controls);
   if(jump){jumpToIssue(issues[selectedIssue]);return}
   // Expand each letter-level range to a whole-word touch target, then merge overlaps.
   // Clicking a word still selects only its actual erroneous letters (or missing-letter caret).
   const groups=[];
   const wordChar=ch=>/[a-z0-9’']/i.test(ch||'');
   issues.forEach((issue,i)=>{
    let lo=issue.start,hi=issue.end;
    const letters=/[a-z0-9]/i.test((issue.extra||'')+(issue.missing||''));
    if(letters){while(lo>0&&wordChar(value[lo-1]))lo--;while(hi<value.length&&wordChar(value[hi]))hi++}
    const prev=groups[groups.length-1];
    if(prev&&lo<prev.end){prev.end=Math.max(prev.end,hi);prev.ids.push(i)}
    else groups.push({start:lo,end:hi,ids:[i]});
   });
   let pos=0;
   for(const g of groups){
    if(g.start>pos)correctionView.append(document.createTextNode(value.slice(pos,g.start)));
    const members=g.ids.map(i=>issues[i]);
    const missing=members.some(x=>x.missing);
    const visible=value.slice(g.start,g.end)|| (members[0].missing===' '?'␣':members[0].missing||'·');
    const b=el('button','df-inline-error '+(missing?'is-missing':'is-extra'),visible);
    b.type='button';b.setAttribute('aria-label','수정: '+visible);
    b.addEventListener('pointerdown',e=>e.preventDefault());
    b.addEventListener('click',()=>{selectedIssue=g.ids[0];label.textContent='수정할 부분 '+issues.length+'개 · '+(selectedIssue+1)+' / '+issues.length;jumpToIssue(issues[selectedIssue])});
    correctionView.append(b);pos=g.end;
   }
   correctionView.append(document.createTextNode(value.slice(pos)));
   correctionView.hidden=false;
  };
  const renderTypingLine=()=>{
   const done=typingIndex>=scriptLines.length;
   typingStatus.textContent=done?'모두 입력했어요. 제출할 수 있어요.':(typingIndex+1)+' / '+scriptLines.length+' · 현재 '+lineWord+'을 입력하세요.';
   targetLine.textContent=done?'모든 '+lineWord+' 입력 완료':scriptLines[typingIndex];
   reference.setAttribute('aria-label',done?'쓰기 연습 완료':'현재 입력할 '+lineWord+' '+(typingIndex+1)+' / '+scriptLines.length);
   editor.hidden=done;input.hidden=done;lineCheck.hidden=done;
   // The previous line may have installed an editable difference mirror.
   // Restore the native field for each fresh target; do not carry its highlights over.
   finalGuide.hidden=true;finalGuide.replaceChildren();hideErrorView();correctionView.replaceChildren();selectedIssue=0;
   if(!done){input.value=typedLines[typingIndex]||'';lineCheck.textContent=typingIndex===scriptLines.length-1?'마지막 '+lineWord+' 확인':'다음 '+lineWord}
   lineNodes.forEach((node,i)=>{
    node.classList.toggle('is-complete',i<typingIndex);
    node.classList.toggle('is-current',i===typingIndex&&!done);
   });
   if(!done&&typedMode){input.focus({preventScroll:true})}
   if(done)input.blur();
  };
  lineCheck.addEventListener('click',()=>{
   if(typingIndex>=scriptLines.length)return;
   const typed=input.value.trim(),target=scriptLines[typingIndex];
   if(typedComparable(typed)!==typedComparable(target)){
    showFinalIssues();
    status('색깔이 표시된 부분을 눌러 수정하세요.',true);return;
   }
   typedLines[typingIndex]=typed;typingIndex++;saveTypedLines();
   status('');
   renderTypingLine();
   if(typingIndex===scriptLines.length)finishButton.disabled=false;
  });
  input.addEventListener('keydown',event=>{
   if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();lineCheck.click()}
  });
  typeArea.append(typingStatus,targetLine,editor,finalGuide,lineCheck);
  const speakStatus=el('p','df-muted','마이크를 누르고 현재 '+lineWord+'을 읽어 주세요.');
  const nextSpokenLine=el('button','wg-button wg-secondary df-speech-next','다음 '+lineWord);
  nextSpokenLine.type='button';nextSpokenLine.hidden=true;
  speakArea.append(speakStatus,nextSpokenLine);
  stage.append(speakArea,typeArea);
  let spokenParts=[],confirmed=false;
  const finishSpeech=()=>{
   confirmed=true;spoken=[spokenParts.join(' ')];typedUsed=false;
   lineNodes.forEach(node=>{node.classList.add('is-complete');node.classList.remove('is-current')});
   status('말하기 연습을 완료했어요.');
   speakStatus.textContent='모든 문장을 연습했어요. 완료하고 제출을 눌러 주세요.';
   nextSpokenLine.hidden=true;
   if(mic)mic.disabled=true;
   finishButton.disabled=false;
  };
  nextSpokenLine.addEventListener('click',()=>{
   if(!recognizedAnySpeech||confirmed||speechLineIndex>=scriptLines.length)return;
   speechLineIndex++;
   recognizedAnySpeech=false;
   showSpeechProgress();
   nextSpokenLine.hidden=true;
   if(speechLineIndex>=scriptLines.length)finishSpeech();
   else {
    speakStatus.textContent=(speechLineIndex+1)+' / '+scriptLines.length+' 문장 · 다음 문장을 읽어 주세요.';
    // The visible line changes in place; do not scroll the page.
   }
  });
  const setMode=useTyping=>{
   typedMode=useTyping;
   speakArea.hidden=useTyping;typeArea.hidden=!useTyping;
   reference.classList.toggle('is-writing-mode',useTyping);
   speakBtn.classList.toggle('wg-primary',!useTyping);typeBtn.classList.toggle('wg-primary',useTyping);
   if(useTyping)renderTypingLine();
   else showSpeechProgress();
   if(typeof finishButton!=='undefined')finishButton.disabled=useTyping?typingIndex<scriptLines.length:!confirmed;
  };
  speakBtn.onclick=()=>setMode(false);typeBtn.onclick=()=>setMode(true);
  const micHost=el('div','df-question-host sp-shared-question question-card');
  speakArea.append(micHost);
  const audioRenderer=new QuestionRenderer(micHost);
  audioRenderer.render({form:'speaking',prompt:'',context:{},input:{language:'en'},answer:[scriptLines[0]||current.body]});
  const mic=micHost.querySelector('[data-speaking-mic]');
  const heard=text=>{
   if(confirmed)return;
   const segment=String(text||'').trim();
   if(!segment)return;
   const target=scriptLines[speechLineIndex];
   if(!target)return;
   spokenParts.push(segment);
   recognizedAnySpeech=speechWords(segment).length>=Math.min(2,speechWords(target).length);
   if(lineMatch(target,segment)){
    speechLineIndex++;
    recognizedAnySpeech=false;
    nextSpokenLine.hidden=true;
    showSpeechProgress();
    if(speechLineIndex>=scriptLines.length)finishSpeech();
    else speakStatus.textContent=(speechLineIndex+1)+' / '+scriptLines.length+' 문장 · 좋아요! 다음 문장을 읽어 주세요.';
   }else{
    // Let a learner advance after an actual recognized attempt; STT errors
    // should not lock the exercise or erase an already completed sentence.
    nextSpokenLine.hidden=!recognizedAnySpeech;
    speakStatus.textContent=(speechLineIndex+1)+' / '+scriptLines.length+' 문장 · 다시 읽거나 다음 문장을 눌러 주세요.';
   }
  };
  audioRenderer.onSpeechResult=alternatives=>{
   const list=Array.isArray(alternatives)?alternatives:[alternatives];
   const candidate=list.map(x=>String(x||'')).sort((a,b)=>b.length-a.length)[0];
   heard(candidate);
  };
  if(mic&&!window.SpeechRecognition&&!window.webkitSpeechRecognition){
   let recording=false;
   mic.addEventListener('click',()=>{
    if(recording)return;
    recording=true;
    void fallbackRecord(current.body,mic,heard).finally(()=>{recording=false});
   });
  }
  const finishButton=button('완료하고 제출',async()=>{
   if(typedMode){
    if(typingIndex<scriptLines.length){status('모든 문장을 입력한 후 제출하세요.',true);return}
    const text=typedLines.join(' ');
    if(typedComparable(text)!==typedComparable(scriptLines.join(' '))){
     status('입력한 글을 다시 확인하세요.',true);return;
    }
    spoken=[text];typedUsed=true;
   }else if(!confirmed){
    status('글 전체를 읽은 후 제출하세요.',true);return;
   }
   await complete();
  },true);
  finishButton.classList.add('df-confirm-action');
  finishButton.disabled=true;
  setMode(typedMode);
  button('이전',finalDraft).classList.add('df-skip-action');
 }
 function rewardCard(reward){
  stage.replaceChildren();
  const award=document.createElement('student-reward-celebration');
  award.setAttribute('label',current.kind==='topic'?'TOPIC WRITING COMPLETE':'DAILY DIARY COMPLETE');
  award.setAttribute('percent','100');award.setAttribute('star-max',current.kind==='topic'?'8':'5');
  award.setAttribute('stars',String(reward.stars??5));
  award.setAttribute('points',String(reward.points||0));
  stage.append(award);
  if(current.kind==='topic'&&reward.rubric){
   const box=el('section','df-topic-rubric');
   box.append(el('h3','','글쓰기 평가표'));
   const table=el('table','df-topic-rubric-table');
   const head=el('thead','');const header=el('tr','');
   for(const name of ['평가 기준','별','점수'])header.append(el('th','',name));
   head.append(header);table.append(head);
   const body=el('tbody','');
   let earnedStars=0,earnedPoints=0;
   for(const [key,label] of [['topic','주제에 맞게 글을 썼어요'],['structure','시작·가운데·마무리를 사용했어요'],['review','건너뛰지 않고 복습했어요'],['speaking','최종 글 연습을 완료했어요']]){
    const ok=reward.rubric[key]===true;
    const row=el('tr',ok?'is-earned':'is-missed');
    const reason=el('td','',label);
    const stars=el('td','df-rubric-stars',ok?'★★':'—');
    const points=el('td','df-rubric-points',ok?'+5점':'0점');
    row.append(reason,stars,points);body.append(row);
    if(ok){earnedStars+=2;earnedPoints+=5}
   }
   const total=el('tr','df-rubric-total');
   total.append(el('th','','합계'),el('th','',earnedStars+' / 8 ★'),el('th','',earnedPoints+' / 20점'));
   body.append(total);table.append(body);box.append(table);stage.append(box);
  }else stage.append(el('p','df-reward-breakdown',(reward.sentences||split(current.body).length)+' sentences × 5 points'));
 }
 // Keep completion steps independent: a reward retry must never replay saved speech.
 let completionPhase='practice';
 let completionResult=null;
 async function complete(){
  if(busy)return;busy=true;
  screen('finish','Complete');stage.append(el('h2','df-heading',current.kind==='topic'?'글쓰기 완료':'일기 완료'));
  status(completionPhase==='reward'?'보상을 확인하고 있어요…':'완료 내용을 저장하고 있어요…');
  button('메인 메뉴',close,true);
  try{
   if(completionPhase==='practice'){
    try{
     if(!current._speechSaved){
      if(typedUsed)await typing(current,current.body,spoken.join(' '));
      else if(!(current.kind==='topic'&&speechSkipped))await speech(current,spoken.join(' '),finalLines);
      current._speechSaved=true;
     }
     completionPhase='submission';
    }catch(error){error.completionStep='practice';throw error}
   }
   if(completionPhase==='submission'){
    try{
     completionResult=await finish(current,{reviewComplete:!reviewSkipped,speakingComplete:!speechSkipped&&spoken.length>0});
     completionPhase='done';
    }catch(error){
     // The server may have committed the submission before a timeout. On retry
     // finish() rechecks submission state; the award RPC is idempotent.
     if(!error.completionStep)error.completionStep='submission';
     throw error;
    }
   }else if(completionPhase==='reward'){
    // A failed reward confirmation retries only the idempotent award call.
    completionResult=await finish(current,{reviewComplete:!reviewSkipped,speakingComplete:!speechSkipped&&spoken.length>0});
    completionPhase='done';
   }
   // A successful award is already handled by finish; render the stored result below.
   if(completionPhase==='done'){
    // The reward response is held by finish's successful call in the current invocation.
    if(completionResult){try{localStorage.removeItem('willena-writing-lines:'+current.id)}catch{}rewardCard(completionResult)}
    status('완료했습니다!');
    showTeacherFeedback();
   }
  }catch(e){
   console.error('[Writing Genius] completion failed', {entryId:current?.id,phase:e.completionStep||completionPhase,code:e.code||'',message:e.message||''});
   const isReward=e.completionStep==='reward'||completionPhase==='reward'||(completionPhase==='submission'&&current?.status==='submitted');
   if(isReward){completionPhase='reward';current.status='submitted';}
   const prefix=isReward?'글은 제출됐어요. 보상 확인만 다시 시도해 주세요.':completionPhase==='practice'?'말하기 또는 타이핑 기록을 저장하지 못했어요.':'글 제출 또는 보상 확인에 실패했어요.';
   status(prefix+' '+(e.message||''),true);
   button(isReward?'보상 다시 확인':'다시 시도',complete);
   showTeacherFeedback();
  }finally{busy=false}
 }
 async function flushDraft(){
  if(!current||current.status==='submitted'||busy||!captureDraft)return;
  captureDraft();await persist();
 }
 return {flushDraft,open(entry,saved){clearTimeout(autosaveTimer);current={...entry,_speechSaved:entry.status==='submitted'};completionPhase=entry.status==='submitted'?'reward':'practice';completionResult=null;feedback=saved?.original_body===entry.body&&saved?.feedback?.review_version===2&&(entry.kind!=='topic'||saved.feedback.reviewed_title===entry.title)?saved.feedback:null;choices={};captureDraft=null;loadChoices();spoken=[];typedIndexes=new Set();typedUsed=false;typedMode=false;reviewSkipped=false;finalDraftText='';speechSkipped=false;index=0;root.hidden=false;if(entry.status==='submitted'){void complete()}else if(feedback?.final_check?.version===1&&feedback.final_check.body===current.body){finalLines=writingPracticeLines(current.body);finalDraftText=current.body;finalPractice()}else if(feedback?.finalized_from_body){finalDraftText=current.body;finalDraft()}else if(feedback)summary();else topic()},close};
}

