// Temporary read-only preview. Student records remain in the protected Edge Function.
const ROOT='https://fiieuiktlsivwfgyivai.supabase.co';
const PUB='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
const headers={'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store, max-age=0','X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"};
const reply=(statusCode,body)=>({statusCode,headers,body});
const message=(status,title,body)=>reply(status,'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><style>body{font:16px system-ui;background:#11151e;color:#eaf0f8;padding:2rem;max-width:42rem;margin:auto}a{color:#69d8eb}</style><h1>'+title+'</h1><p>'+body+'</p><p><a href="https://teachers.willenaenglish.com/Teachers/index.html">Teacher dashboard</a> · <a href="https://api.willenaenglish.com/.netlify/functions/homework_mockup_dec16">Retry preview</a></p>');
exports.handler=async(event)=>{
 if(event.httpMethod!=='GET')return message(405,'Method not allowed','Open the preview using a browser.');
 const h=event.headers||{};
 const raw=String(h.cookie||h.Cookie||'').match(/(?:^|;\s*)sb_access=([^;]+)/);
 let token;try{token=raw?decodeURIComponent(raw[1]):null}catch{}
 if(!token)return message(401,'Teacher sign-in required','Sign in to the teacher dashboard in this browser, then return here.');
 try{
 const res=await fetch(ROOT+'/functions/v1/homework-mockup-dec16',{headers:{apikey:PUB,Authorization:'Bearer '+token}});
 if(res.status===401)return message(401,'Teacher sign-in required','Your session may have expired. Open the dashboard and retry.');
 if(res.status===403)return message(403,'Teacher access required','This prototype is restricted to approved staff.');
 if(!res.ok)return message(503,'Preview unavailable','The protected snapshot could not be loaded.');
 const data=await res.json();if(typeof data.html!=='string')return message(503,'Preview unavailable','The protected snapshot was empty.');
 return reply(200,data.html);
 }catch{return message(503,'Preview unavailable','The protected snapshot could not be loaded.');}
};