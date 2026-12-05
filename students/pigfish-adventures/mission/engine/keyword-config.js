// Pigfish supplies semantic vocabulary; the shared matcher is game-independent.
const take=['take','get','grab','collect','pick up','fetch','accept','steal','takes','gets','grabs','collects','picks up'];
const receive=['give me','give us','hand me','pass me','bring me','can i have','may i have','i want','i need','give it to me'];
const give=['give','hand','pass','offer','deliver','return','gives','hands','passes','offers','returns'];
const open=['open','opens','unlock','unlocks'];
const box=['box','boxes','chest','chests'];
const allColors=['red','blue','yellow','gold','golden','green','purple','orange','pink','black','white','brown'];
export const keywordTargets=['letter','letters','map','maps','key','keys','sock','socks','duck','ducks','crown','crowns','door','doors','box','boxes','chest','chests','octopus','octopuses','crab','crabs','pirate','pirates','messenger','king','kings','poop','poo'];
const plurals={letter:['letters'],map:['maps'],key:['keys'],sock:['socks'],duck:['ducks'],crown:['crowns'],door:['doors'],octopus:['octopuses'],crab:['crabs'],pirate:['pirates'],king:['kings']};
const targetWords=ts=>ts.flatMap(t=>[t,...(plurals[t]||[])]);
function spec(id,command,groups,targets=[],extra={}){return {id,command,groups,targets:targetWords(targets),...extra};}
function pickup(item,other=[]){return [
 spec('take-'+item,'take '+item,[take,[item,...(plurals[item]||[])]],[item,...other],{exclude:['get rid of','take away','give away','put down']}),
 spec('take-'+item,'take '+item,[receive,[item,...(plurals[item]||[])]],[item,...other])
];}
function travel(phrases,targets=[]){return spec('travel','lets go',[phrases],targets);}
function eat(item){return spec('eat-'+item,'eat '+item,[['eat','swallow','eats','swallows'],[item,...(plurals[item]||[])]],[item]);}
const wake=['wake up','wakes up','get up','gets up','stop sleeping','open your eyes','wake','awaken'];
const stages={
 home:[
  spec('wake','wake up',[wake],[]),
  spec('door','open door',[['open','opens','answer','answers'],['door','doors']],['door']),
  spec('door','come in',[['come in','come inside','let him in','let crab in','let messenger in','invite him in']],['crab','messenger','door']),
  ...pickup('letter',['crab','messenger']),eat('letter'),
  spec('read','read letter',[['read','reads','open','opens'],['letter','letters']],['letter']),
  travel(['lets go','let us go','go outside','go out','move on','time to go','start adventure','help king','go to kingdom','go to king','go to palace'],['king','crown'])
 ],
 kelp:[
  ...[['red',['red'],['big','large','huge']],['blue',['blue'],['small','little','tiny']],['yellow',['yellow','gold','golden'],['medium','middle']]].flatMap(([color,colors,sizes])=>[
   spec('box-'+color,'open '+color+' box',[open,box,colors],box,{exclude:allColors.filter(c=>!colors.includes(c))}),
   spec('box-'+color,'open '+color+' box',[open,box,sizes],box,{exclude:allColors}),
  ]),
  ...['duck','key','sock'].flatMap(item=>[...pickup(item),eat(item)]),
  travel(['lets go','let us go','move on','time to go','go to ship','go to shipwreck','swim away','go forward'])
 ],
 ship:[
  spec('give-sock','give crab sock',[give,['sock','socks'],['crab','crabs','pirate','pirates','him']],['sock','crab','pirate'],{exclude:receive}),
  spec('give-duck','give crab duck',[give,['duck','ducks'],['crab','crabs','pirate','pirates','him']],['duck','crab','pirate'],{exclude:receive}),
  ...pickup('map',['crab','pirate']),...['key','sock','duck','letter','map'].map(eat),
  spec('back','go back',[['go back','return to forest','go to forest','go to kelp forest']],[]),
  travel(['lets go','let us go','move on','time to go','go to cave','go to magic cave','follow map','go inside','swim away','go forward'],['map'])
 ],
 cave:[
  spec('wake-octopus','wake octopus',[wake],['octopus']),
  spec('wake-octopus','wake octopus',[['wake','wakes','tickle','tickles'],['octopus','octopuses']],['octopus']),
  spec('unlock','use key',[['use','uses','unlock','unlocks','open','opens','put'],['key','keys']],['key','door'],{supersedes:['door']}),
  spec('door','open door',[open,['door','doors']],['door','key']),
  ...pickup('crown'),...['key','letter','map','crown'].map(eat),
  travel(['lets go','let us go','move on','time to go','go to palace','go to king','return to king','go back to king'],['king','crown'])
 ],
 palace:[
  spec('finish','give crown to king',[give,['crown','crowns'],['king','kings','him']],['king','crown'],{exclude:receive}),
  spec('wear','wear crown',[['wear','wears','put on','puts on','try on'],['crown','crowns']],['crown']),
  ...['key','letter','map','crown'].map(eat)
 ]
};
export const getKeywordSpecs=stage=>stages[stage]||[];
