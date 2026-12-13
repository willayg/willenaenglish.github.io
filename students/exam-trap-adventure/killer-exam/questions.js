/* Authored killer-question bank. Only grammar from previous campaign.
   Three distinct questions per topic. Story stage is independent of question ID. */
(function(g){'use strict';
const bank=Object.freeze([
  {
    "prompt": "Choose the only grammatically correct pair.",
    "options": [
      "Who are they? / What does he want?",
      "Who they are? / What does he wants?",
      "Who are they? / What is he want?"
    ],
    "answer": "Who are they? / What does he want?",
    "why": "Be inversion; does + want.",
    "id": "be-01",
    "topic": "be"
  },
  {
    "prompt": "How many sentences are grammatically wrong?\n① Are you ready?\n② I am not know him.\n③ Where is your books?\n④ Is she your sister?\n⑤ They aren't late.",
    "options": [
      "2",
      "1",
      "3"
    ],
    "answer": "2",
    "why": "② I don't know him. ③ Where are your books?",
    "id": "be-02",
    "topic": "be"
  },
  {
    "prompt": "Every student ___ ready, but the two teachers ___ not here.",
    "options": [
      "is / are",
      "are / are",
      "is / is"
    ],
    "answer": "is / are",
    "why": "Every student is singular; two teachers is plural.",
    "id": "be-03",
    "topic": "be"
  },
  {
    "prompt": "Choose the only grammatically correct sentence.",
    "options": [
      "My brother and I are not afraid.",
      "My brother and I am not afraid.",
      "My brother and I don't afraid."
    ],
    "answer": "My brother and I are not afraid.",
    "why": "Compound subject takes are; afraid requires be.",
    "id": "be-04",
    "topic": "be"
  },
  {
    "prompt": "Choose the only grammatically correct pair.",
    "options": [
      "Where are the keys? / Who is your teacher?",
      "Where is the keys? / Who are your teacher?",
      "Where the keys are? / Who your teacher is?"
    ],
    "answer": "Where are the keys? / Who is your teacher?",
    "why": "Use be before the subject.",
    "id": "be-05",
    "topic": "be"
  },
  {
    "prompt": "How many sentences are correct?\n① Is Tom and Amy here?\n② Am I early?\n③ He isn't hungry.\n④ You doesn't tired.\n⑤ Where are we?",
    "options": [
      "3",
      "2",
      "4"
    ],
    "answer": "3",
    "why": "②, ③ and ⑤ are correct.",
    "id": "be-06",
    "topic": "be"
  },
  {
    "prompt": "Choose the only grammatically correct pair.",
    "options": [
      "Are you busy? / Is he at home?",
      "Do you busy? / Does he at home?",
      "Are you busy? / Does he at home?"
    ],
    "answer": "Are you busy? / Is he at home?",
    "why": "Adjectives and locations require be.",
    "id": "be-07",
    "topic": "be"
  },
  {
    "prompt": "Choose the only grammatically correct sentence.",
    "options": [
      "One of my friends is in the library.",
      "One of my friends are in the library.",
      "One of my friends do in the library."
    ],
    "answer": "One of my friends is in the library.",
    "why": "One is singular.",
    "id": "be-08",
    "topic": "be"
  },
  {
    "prompt": "Which sentence is grammatically wrong?",
    "options": [
      "How old are your brother?",
      "What color are those shoes?",
      "Why is the door open?"
    ],
    "answer": "How old are your brother?",
    "why": "How old is your brother?",
    "id": "be-09",
    "topic": "be"
  },
  {
    "prompt": "Choose the correct replies: Is she your aunt? Are they your cousins?",
    "options": [
      "Yes, she is. / No, they aren't.",
      "Yes, she's. / No, they don't.",
      "Yes, she does. / No, they isn't."
    ],
    "answer": "Yes, she is. / No, they aren't.",
    "why": "Match be in short answers; no contraction in affirmative short answers.",
    "id": "be-10",
    "topic": "be"
  },
  {
    "prompt": "The news ___ surprising, but the pictures ___ not new.",
    "options": [
      "is / are",
      "are / is",
      "are / are"
    ],
    "answer": "is / are",
    "why": "News is singular; pictures is plural.",
    "id": "be-11",
    "topic": "be"
  },
  {
    "prompt": "How many sentences are grammatically wrong?\n① My parents are busy.\n② The children is quiet.\n③ Is this your bag?\n④ We aren't know the answer.\n⑤ Why you are sad?",
    "options": [
      "3",
      "2",
      "4"
    ],
    "answer": "3",
    "why": "② are quiet; ④ don't know; ⑤ Why are you sad?",
    "id": "be-12",
    "topic": "be"
  },
  {
    "prompt": "Every student in this room ___ a pencil, but two students ___ erasers.",
    "options": [
      "have / has",
      "has / have",
      "has / has"
    ],
    "answer": "has / have",
    "why": "Every student is singular; two students is plural.",
    "id": "present-01",
    "topic": "present"
  },
  {
    "prompt": "How many sentences are grammatically wrong?\n① He is tired.\n② They doesn't study.\n③ Does she have a pen?\n④ I am not late.\n⑤ Tom go to school at eight.",
    "options": [
      "1",
      "2",
      "3"
    ],
    "answer": "2",
    "why": "② don't; ⑤ goes.",
    "id": "present-02",
    "topic": "present"
  },
  {
    "prompt": "Choose the only grammatically correct pair.",
    "options": [
      "Does your sister walk? / My brother doesn't like math.",
      "Does your sister walks? / My brother doesn't like math.",
      "Does your sister walk? / My brother don't likes math."
    ],
    "answer": "Does your sister walk? / My brother doesn't like math.",
    "why": "Does/doesn't + base verb.",
    "id": "present-03",
    "topic": "present"
  },
  {
    "prompt": "The girl with two brothers ___ near here, but her brothers ___ far away.",
    "options": [
      "lives / live",
      "live / lives",
      "lives / lives"
    ],
    "answer": "lives / live",
    "why": "Girl is singular; brothers is plural.",
    "id": "present-04",
    "topic": "present"
  },
  {
    "prompt": "Choose the only grammatically correct pair.",
    "options": [
      "Who teaches English? / What does she teach?",
      "Who teach English? / What does she teaches?",
      "Who teaches English? / What is she teach?"
    ],
    "answer": "Who teaches English? / What does she teach?",
    "why": "Subject who takes teaches here; does + teach.",
    "id": "present-05",
    "topic": "present"
  },
  {
    "prompt": "How many sentences are correct?\n① My dad watches TV.\n② Does she goes to school?\n③ I don't have a bike.\n④ The boys plays soccer.\n⑤ She studies hard.",
    "options": [
      "3",
      "2",
      "4"
    ],
    "answer": "3",
    "why": "①, ③ and ⑤ are correct.",
    "id": "present-06",
    "topic": "present"
  },
  {
    "prompt": "One of the boys ___ soccer, but both of his sisters ___ tennis.",
    "options": [
      "plays / play",
      "play / plays",
      "plays / plays"
    ],
    "answer": "plays / play",
    "why": "One is singular; both sisters is plural.",
    "id": "present-07",
    "topic": "present"
  },
  {
    "prompt": "Which sentence is grammatically wrong?",
    "options": [
      "How often does Mina visits her aunt?",
      "How often do your parents travel?",
      "Does your uncle work here?"
    ],
    "answer": "How often does Mina visits her aunt?",
    "why": "Does + visit, not visits.",
    "id": "present-08",
    "topic": "present"
  },
  {
    "prompt": "Choose the only grammatically correct pair.",
    "options": [
      "She doesn't have any money. / Do they need help?",
      "She doesn't has any money. / Do they need help?",
      "She don't have any money. / Does they need help?"
    ],
    "answer": "She doesn't have any money. / Do they need help?",
    "why": "Doesn't + have; they take do.",
    "id": "present-09",
    "topic": "present"
  },
  {
    "prompt": "My sister ___ breakfast at seven, but I ___ breakfast until eight.",
    "options": [
      "eats / don't eat",
      "eat / doesn't eat",
      "eats / don't eats"
    ],
    "answer": "eats / don't eat",
    "why": "Sister eats; I don't + eat.",
    "id": "present-10",
    "topic": "present"
  },
  {
    "prompt": "How many sentences are grammatically wrong?\n① Does he know you?\n② I doesn't like it.\n③ She fixes bikes.\n④ The dog have a long tail.\n⑤ Do your friends live here?",
    "options": [
      "2",
      "1",
      "3"
    ],
    "answer": "2",
    "why": "② don't like; ④ has.",
    "id": "present-11",
    "topic": "present"
  },
  {
    "prompt": "Choose the correct replies: Does he live here? Do you know him?",
    "options": [
      "No, he doesn't. / Yes, I do.",
      "No, he isn't. / Yes, I am.",
      "No, he don't. / Yes, I does."
    ],
    "answer": "No, he doesn't. / Yes, I do.",
    "why": "Match do/does to the subject.",
    "id": "present-12",
    "topic": "present"
  },
  {
    "prompt": "Look! The students ___ in the yard, but they usually ___ in the gym.",
    "options": [
      "play / are playing",
      "are playing / play",
      "are playing / plays"
    ],
    "answer": "are playing / play",
    "why": "Now: progressive. Usually: simple present.",
    "id": "progressive-01",
    "topic": "progressive"
  },
  {
    "prompt": "What ___ your brother usually ___ after school? Right now he ___ English.",
    "options": [
      "does / do / is studying",
      "does / does / studies",
      "is / do / is studying"
    ],
    "answer": "does / do / is studying",
    "why": "Does + base verb; right now: is studying.",
    "id": "progressive-02",
    "topic": "progressive"
  },
  {
    "prompt": "Choose the only correct sentence.",
    "options": [
      "My sister usually walk to school.",
      "Does your sister usually walks to school?",
      "My sister usually walks to school, but today she is taking the bus."
    ],
    "answer": "My sister usually walks to school, but today she is taking the bus.",
    "why": "Habit: walks. Temporary action today: is taking.",
    "id": "progressive-03",
    "topic": "progressive"
  },
  {
    "prompt": "How many sentences are grammatically wrong?\n① He is lying on the floor.\n② They are siting here.\n③ She is making lunch.\n④ We are runing fast.\n⑤ I am writing a letter.",
    "options": [
      "2",
      "1",
      "3"
    ],
    "answer": "2",
    "why": "② sitting; ④ running.",
    "id": "progressive-04",
    "topic": "progressive"
  },
  {
    "prompt": "Listen! Someone ___ at the door. Dad usually ___ it.",
    "options": [
      "is knocking / answers",
      "knocks / is answering",
      "are knocking / answer"
    ],
    "answer": "is knocking / answers",
    "why": "Someone is singular; now vs. habit.",
    "id": "progressive-05",
    "topic": "progressive"
  },
  {
    "prompt": "Choose the only grammatically correct pair.",
    "options": [
      "Is she waiting? / Does she usually wait here?",
      "Does she waiting? / Is she usually wait here?",
      "Is she wait? / Does she usually waits here?"
    ],
    "answer": "Is she waiting? / Does she usually wait here?",
    "why": "Be + -ing; does + base verb.",
    "id": "progressive-06",
    "topic": "progressive"
  },
  {
    "prompt": "How many sentences are correct?\n① She is swimming now.\n② They are watch TV.\n③ He usually walks home.\n④ Does she reading now?\n⑤ I am not sleeping.",
    "options": [
      "3",
      "2",
      "4"
    ],
    "answer": "3",
    "why": "①, ③ and ⑤ are correct.",
    "id": "progressive-07",
    "topic": "progressive"
  },
  {
    "prompt": "Choose the only grammatically correct sentence.",
    "options": [
      "He wears glasses every day, but he isn't wearing them now.",
      "He is wear glasses every day, but he doesn't wearing them now.",
      "He wear glasses every day, but he isn't wear them now."
    ],
    "answer": "He wears glasses every day, but he isn't wearing them now.",
    "why": "Wears for habit; isn't wearing for current action.",
    "id": "progressive-08",
    "topic": "progressive"
  },
  {
    "prompt": "Why ___ the children ___ outside now? They usually ___ indoors.",
    "options": [
      "are / running / play",
      "do / running / plays",
      "are / run / are play"
    ],
    "answer": "are / running / play",
    "why": "Are + running; plural simple present play.",
    "id": "progressive-09",
    "topic": "progressive"
  },
  {
    "prompt": "Which pair contains an error?",
    "options": [
      "She is tieing her shoes. / He is lying down.",
      "She is tying her shoes. / He is lying down.",
      "She is taking a break. / He is putting on his coat."
    ],
    "answer": "She is tieing her shoes. / He is lying down.",
    "why": "Tie → tying.",
    "id": "progressive-10",
    "topic": "progressive"
  },
  {
    "prompt": "How many sentences are grammatically wrong?\n① I am doing my homework.\n② Tom doesn't studying now.\n③ Are they coming?\n④ She is not wear a coat.\n⑤ My friends are laughing.",
    "options": [
      "2",
      "1",
      "3"
    ],
    "answer": "2",
    "why": "② isn't studying; ④ isn't wearing.",
    "id": "progressive-11",
    "topic": "progressive"
  },
  {
    "prompt": "Choose the only grammatically correct pair.",
    "options": [
      "What is he doing now? / Where does he work?",
      "What does he doing now? / Where is he work?",
      "What is he do now? / Where does he works?"
    ],
    "answer": "What is he doing now? / Where does he work?",
    "why": "Be + -ing; does + base verb.",
    "id": "progressive-12",
    "topic": "progressive"
  },
  {
    "prompt": "Choose the only grammatically correct pair.",
    "options": [
      "Don't be nervous. / Please sit down.",
      "Don't are nervous. / Please sits down.",
      "Not be nervous. / Please sitting down."
    ],
    "answer": "Don't be nervous. / Please sit down.",
    "why": "Imperatives use the base verb, including be.",
    "id": "commands-01",
    "topic": "commands"
  },
  {
    "prompt": "How many sentences are grammatically wrong?\n① Be careful.\n② Don't touches that.\n③ Please wait here.\n④ Not open the door.\n⑤ Don't be late.",
    "options": [
      "2",
      "1",
      "3"
    ],
    "answer": "2",
    "why": "② Don't touch; ④ Don't open.",
    "id": "commands-02",
    "topic": "commands"
  },
  {
    "prompt": "Choose the correct negative command matching 'You must not be noisy.'",
    "options": [
      "Don't be noisy.",
      "Don't are noisy.",
      "Not be noisy."
    ],
    "answer": "Don't be noisy.",
    "why": "Don't + be.",
    "id": "commands-03",
    "topic": "commands"
  },
  {
    "prompt": "Choose the only grammatically correct pair.",
    "options": [
      "Don't run in the hall. / Be kind to others.",
      "Don't running in the hall. / Are kind to others.",
      "Doesn't run in the hall. / Being kind to others."
    ],
    "answer": "Don't run in the hall. / Be kind to others.",
    "why": "Don't + base form; affirmative be.",
    "id": "commands-04",
    "topic": "commands"
  },
  {
    "prompt": "How many sentences are correct?\n① Don't be afraid.\n② Please opens the window.\n③ Put your books away.\n④ Not to talk.\n⑤ Please don't shout.",
    "options": [
      "3",
      "2",
      "4"
    ],
    "answer": "3",
    "why": "①, ③ and ⑤ are correct commands.",
    "id": "commands-05",
    "topic": "commands"
  },
  {
    "prompt": "Choose the correct way to tell the class to stop talking and listen.",
    "options": [
      "Don't talk. Listen carefully.",
      "Don't talking. Listens carefully.",
      "Not talk. Listening carefully."
    ],
    "answer": "Don't talk. Listen carefully.",
    "why": "Use don't + talk and the base verb listen.",
    "id": "commands-06",
    "topic": "commands"
  },
  {
    "prompt": "Which sentence is grammatically wrong?",
    "options": [
      "Please doesn't move your chair.",
      "Please don't move your chair.",
      "Please move your chair."
    ],
    "answer": "Please doesn't move your chair.",
    "why": "Negative commands use don't.",
    "id": "commands-07",
    "topic": "commands"
  },
  {
    "prompt": "Complete both commands: ___ quiet, and ___ forget your homework.",
    "options": [
      "Be / don't",
      "Are / not",
      "Being / doesn't"
    ],
    "answer": "Be / don't",
    "why": "Be and don't + base verb.",
    "id": "commands-08",
    "topic": "commands"
  },
  {
    "prompt": "Choose the only grammatically correct pair.",
    "options": [
      "Please don't be angry. / Take your time.",
      "Please don't are angry. / Takes your time.",
      "Please not be angry. / Taking your time."
    ],
    "answer": "Please don't be angry. / Take your time.",
    "why": "Commands use be/take; negative don't be.",
    "id": "commands-09",
    "topic": "commands"
  },
  {
    "prompt": "How many sentences are grammatically wrong?\n① Turn off the light.\n② Don't to run.\n③ Please be patient.\n④ Doesn't touch that.\n⑤ Keep your eyes open.",
    "options": [
      "2",
      "1",
      "3"
    ],
    "answer": "2",
    "why": "② Don't run; ④ Don't touch.",
    "id": "commands-10",
    "topic": "commands"
  },
  {
    "prompt": "Choose the correct transformation: You must be careful. You mustn't touch it.",
    "options": [
      "Be careful. Don't touch it.",
      "Are careful. Don't touching it.",
      "Be carefully. Not touch it."
    ],
    "answer": "Be careful. Don't touch it.",
    "why": "Be + adjective; don't + touch.",
    "id": "commands-11",
    "topic": "commands"
  },
  {
    "prompt": "How many sentences are correct?\n① Don't forget your name.\n② Be quietly.\n③ Please close the door.\n④ Don't be noisy.\n⑤ Please to wait.",
    "options": [
      "3",
      "2",
      "4"
    ],
    "answer": "3",
    "why": "①, ③ and ④ are correct. Be quiet; please wait.",
    "id": "commands-12",
    "topic": "commands"
  },
  {
    "prompt": "How many sentences are correct?\n① Does he studies English?\n② She has to leave.\n③ They are running.\n④ He must to go.\n⑤ Don't touch it.",
    "options": [
      "2",
      "3",
      "4"
    ],
    "answer": "3",
    "why": "②, ③ and ⑤ are correct.",
    "id": "modals-01",
    "topic": "modals"
  },
  {
    "prompt": "How many sentences are wrong?\n① She doesn't have to go.\n② Does he must wait?\n③ We are ready.\n④ You must not talking.\n⑤ Do they know her?",
    "options": [
      "1",
      "2",
      "3"
    ],
    "answer": "2",
    "why": "② Must he wait? ④ must not talk.",
    "id": "modals-02",
    "topic": "modals"
  },
  {
    "prompt": "You are allowed to use a pencil, but it is not necessary. You ___ use one.",
    "options": [
      "mustn't",
      "don't have to",
      "doesn't have to"
    ],
    "answer": "don't have to",
    "why": "Don't have to = not necessary.",
    "id": "modals-03",
    "topic": "modals"
  },
  {
    "prompt": "How many sentences are correct?\n① Please don't be late.\n② She don't have to stay.\n③ He is having lunch now.\n④ Does he have to study?\n⑤ You mustn't to run.",
    "options": [
      "2",
      "3",
      "4"
    ],
    "answer": "3",
    "why": "①, ③ and ④ are correct.",
    "id": "modals-04",
    "topic": "modals"
  },
  {
    "prompt": "Choose the pair matching: Running is forbidden. Wearing a jacket is optional.",
    "options": [
      "You mustn't run. / You don't have to wear a jacket.",
      "You don't have to run. / You mustn't wear a jacket.",
      "You mustn't run. / You must wear a jacket."
    ],
    "answer": "You mustn't run. / You don't have to wear a jacket.",
    "why": "Prohibition differs from lack of obligation.",
    "id": "modals-05",
    "topic": "modals"
  },
  {
    "prompt": "Choose the only grammatically correct pair.",
    "options": [
      "Does Mina have to leave? / She must leave.",
      "Does Mina has to leave? / She must leaves.",
      "Must Mina to leave? / She must to leave."
    ],
    "answer": "Does Mina have to leave? / She must leave.",
    "why": "Does + have; must + base verb.",
    "id": "modals-06",
    "topic": "modals"
  },
  {
    "prompt": "The sign says 'No photos.' You ___ take photos, but you ___ buy a ticket to look at the free display.",
    "options": [
      "mustn't / don't have to",
      "don't have to / mustn't",
      "must / don't have to"
    ],
    "answer": "mustn't / don't have to",
    "why": "Forbidden vs. not necessary.",
    "id": "modals-07",
    "topic": "modals"
  },
  {
    "prompt": "Which sentence is grammatically wrong?",
    "options": [
      "My brother doesn't has to work today.",
      "My brother has to work today.",
      "Must your brother work today?"
    ],
    "answer": "My brother doesn't has to work today.",
    "why": "Doesn't + have to.",
    "id": "modals-08",
    "topic": "modals"
  },
  {
    "prompt": "How many sentences are grammatically wrong?\n① Must I wait here?\n② He musts finish now.\n③ They don't have to pay.\n④ Does she have to study?\n⑤ You must not to open it.",
    "options": [
      "2",
      "1",
      "3"
    ],
    "answer": "2",
    "why": "② must finish; ⑤ must not open.",
    "id": "modals-09",
    "topic": "modals"
  },
  {
    "prompt": "Choose the correct replies: Must I leave now? Does he have to go?",
    "options": [
      "Yes, you must. / No, he doesn't.",
      "Yes, you do. / No, he isn't.",
      "Yes, you have. / No, he don't."
    ],
    "answer": "Yes, you must. / No, he doesn't.",
    "why": "Match must and does.",
    "id": "modals-10",
    "topic": "modals"
  },
  {
    "prompt": "Everyone ___ bring an ID, but visitors ___ bring a pen because pens are provided.",
    "options": [
      "has to / don't have to",
      "have to / mustn't",
      "has to / doesn't have to"
    ],
    "answer": "has to / don't have to",
    "why": "Everyone is singular; visitors is plural; pens are optional.",
    "id": "modals-11",
    "topic": "modals"
  },
  {
    "prompt": "Choose the only grammatically correct sentence.",
    "options": [
      "She mustn't leave now, but she doesn't have to stay all night.",
      "She mustn't to leave now, but she doesn't have to stay all night.",
      "She mustn't leave now, but she don't has to stay all night."
    ],
    "answer": "She mustn't leave now, but she doesn't have to stay all night.",
    "why": "Mustn't + base verb; doesn't have to + base verb.",
    "id": "modals-12",
    "topic": "modals"
  }
].map(q=>Object.freeze({...q,options:Object.freeze(q.options)})));
const topics=Object.freeze(["be","present","progressive","commands","modals"]);
const perTopic=3,total=topics.length*perTopic,storageKey='exam-trap-school11-last-questions-v1';
let lastIds=[];
try{const value=JSON.parse(g.sessionStorage.getItem(storageKey)||'[]');if(Array.isArray(value))lastIds=value.filter(id=>typeof id==='string')}catch(_){}
function draw(){
 const shuffle=g.ExamTrapCore.shuffle,previous=new Set(lastIds);
 const selected=topics.flatMap(topic=>{
  const pool=bank.filter(q=>q.topic===topic),fresh=shuffle(pool.filter(q=>!previous.has(q.id))),repeat=shuffle(pool.filter(q=>previous.has(q.id)));
  if(pool.length<perTopic)throw Error('Incomplete killer question pool: '+topic);
  return [...fresh,...repeat].slice(0,perTopic)
 });
 const run=shuffle(selected);lastIds=run.map(q=>q.id);
 try{g.sessionStorage.setItem(storageKey,JSON.stringify(lastIds))}catch(_){}
 return run;
}
g.ExamTrapKillerQuestions=bank;
g.ExamTrapKillerQuestionBank=Object.freeze({bank,topics,total,draw});
})(window);
