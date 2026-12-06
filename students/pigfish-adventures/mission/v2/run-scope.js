// Per-adventure persistence. The tab's active run survives reload; a new adventure always rotates.
const pointer='pigfish-v2-active-run-v1',ownerKey='pigfish-v2-run-tab-v1',prefix='run-v1:';
export function createRunScope({storage,tab,keys,uuid=()=>crypto.randomUUID()}){
 const valid=v=>typeof v==='string'&&/^[0-9a-f-]{36}$/i.test(v);
 let id='',owner='';try{id=tab.getItem(pointer)||'';owner=tab.getItem(ownerKey)||'';}catch{}
 if(!valid(owner)){owner=uuid();try{tab.setItem(ownerKey,owner);}catch{}}
 const choose=()=>{id=uuid();try{tab.setItem(pointer,id);}catch{}return id;};
 const at=run=>({getItem:key=>storage.getItem(prefix+run+':'+key),setItem:(key,value)=>storage.setItem(prefix+run+':'+key,value),removeItem:key=>storage.removeItem(prefix+run+':'+key)});
 function ensure(){const store=at(id);if(!store.getItem('created'))store.setItem('created',new Date().toISOString());if(!store.getItem('owner'))store.setItem('owner',owner);}
 if(!valid(id)){choose();try{if(!storage.getItem('run-v1:migrated')){const legacy=storage.getItem('pigfish-mission-01');if(legacy)at(id).setItem('pigfish-mission-01',legacy);storage.setItem('run-v1:migrated','yes');}}catch{}}
 try{ensure();}catch{}
 return {get id(){return id;},at,current:()=>at(id),newRun(){try{at(id).setItem('retired','yes');}catch{}choose();try{ensure();}catch{}return id;},canRetry(run){const st=at(run);return st.getItem('retired')==='yes'&&st.getItem('owner')===owner;},list(){const found=new Set([id]);for(const key of keys()){const m=key.match(/^run-v1:([0-9a-f-]{36}):created$/i);if(m)found.add(m[1]);}return [...found].map(run=>({id:run,created:at(run).getItem('created')||''})).sort((a,b)=>b.created.localeCompare(a.created));}};
}
export function readRun(store,id,gameId){const read=key=>{try{return JSON.parse(store.getItem(key)||'null');}catch{return null;}};const entries=read('pigfish-playtest-transcript-v1')||[],pending=read(gameId+'-cloud-outbox-v1')||[];return {format:'pigfish-playtest-run-v1',runId:id,createdAt:store.getItem('created'),exportedAt:new Date().toISOString(),entries:Array.isArray(entries)?entries:[],pending:Array.isArray(pending)?pending:[],progress:read('pigfish-mission-01')};}
