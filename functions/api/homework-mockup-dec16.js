// Temporary teacher-only prototype, Dec 16. No student data is committed here.
const ROOT='https://fiieuiktlsivwfgyivai.supabase.co';
const PUB='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
const headers={'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store, max-age=0','X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"};
function message(status,title,body){return new Response('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><style>body{font:16px system-ui;background:#11151e;color:#eaf0f8;padding:2rem;max-width:42rem;margin:auto}a{color:#69d8eb}</style><h1>'+title+'</h1><p>'+body+'</p><p><a href="https://teachers.willenaenglish.com/Teachers/index.html">Open teacher dashboard</a> · <a href="/api/homework-mockup-dec16">Retry preview</a></p>',{status,headers});}
export async function onRequestGet({request}){
 const raw=(request.headers.get('Cookie')||'').match(/(?:^|;\s*)sb_access=([^;]+)/);
 let token;try{token=raw?decodeURIComponent(raw[1]):null}catch{}
 if(!token)return message(401,'Teacher sign-in required','Sign in to the Willena teacher dashboard in this browser, then return to this preview.');
 try{
  const incoming=new URL(request.url).searchParams;const query=new URLSearchParams();if(incoming.get('access')==='1')query.set('access','1');if(incoming.get('data')==='1')query.set('data','1');const res=await fetch(ROOT+'/functions/v1/homework-mockup-dec16'+(query.size?'?'+query.toString():''),{method:'GET',headers:{apikey:PUB,Authorization:'Bearer '+token},cache:'no-store'});
  if(res.status===401)return message(401,'Teacher sign-in required','Your session may have expired. Open the teacher dashboard, then retry.');
  if(res.status===403)return message(403,'Teacher access required','This homework preview is private.');
  if(!res.ok)return message(503,'Preview unavailable','The live homework tracker could not be loaded.');
  const data=await res.json();if(incoming.get('data')==='1'){if(!data.data||!data.data.roster||!Array.isArray(data.data.assignments))return message(503,'Homework unavailable','The live homework data could not be loaded.');return new Response(JSON.stringify(data.data),{status:200,headers:{...headers,'Content-Type':'application/json; charset=utf-8'}});}if(typeof data.html!=='string')return message(503,'Preview unavailable','The live homework tracker was empty.');
  if(incoming.get('access')==='1')return new Response(data.html==='allowed'?'allowed':'denied',{status:data.html==='allowed'?200:403,headers:{...headers,'Content-Type':'text/plain; charset=utf-8'}});return new Response(data.html,{status:200,headers});
 }catch{return message(503,'Preview unavailable','The protected snapshot could not be loaded.');}
}
