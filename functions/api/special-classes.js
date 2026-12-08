// Same-origin staff bridge. No student information is returned without an approved staff session.
const edge='https://fiieuiktlsivwfgyivai.supabase.co/functions/v1/special-class-registration';
const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const error=(message,status)=>new Response(JSON.stringify({error:message}),{status,headers});
export async function onRequest({request}){
 const url=new URL(request.url);if(request.method!=='GET')return error('지원하지 않는 요청입니다.',405);
 const origin=request.headers.get('Origin');if(origin&&origin!==url.origin)return error('관리자 화면을 이용해 주세요.',403);
 if(request.headers.get('Sec-Fetch-Site')==='cross-site')return error('관리자 화면을 이용해 주세요.',403);
 const cookie=request.headers.get('Cookie')||'',match=cookie.match(/(?:^|;\s*)sb_access=([^;]+)/);if(!match)return error('관리자 로그인이 필요합니다.',401);
 let token;try{token=decodeURIComponent(match[1]);}catch{return error('로그인을 다시 해 주세요.',401);}
 const year=Number(url.searchParams.get('year')),season=url.searchParams.get('season')||'';if(!Number.isInteger(year)||year<2027||year>2100||!['winter','summer'].includes(season))return error('연도와 시즌을 확인해 주세요.',400);
 const upstream=new URL(edge);upstream.search=new URLSearchParams({action:'list',year:String(year),season}).toString();
 try{const response=await fetch(upstream,{headers:{Authorization:'Bearer '+token},cache:'no-store'});return new Response(response.body,{status:response.status,headers});}catch{return error('명단에 연결할 수 없습니다.',503);}
}