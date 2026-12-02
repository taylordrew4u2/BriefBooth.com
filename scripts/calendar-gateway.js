const project='https://kjjfpacypvdfdktkssst.supabase.co/functions/v1';
export default {
 async fetch(request){
  const url=new URL(request.url);
  const isGoogle=url.pathname==='/api/google/callback'&&request.method==='GET';
  const isCalendar=/^\/api\/calendar\/[0-9a-f-]{36}\.ics$/i.test(url.pathname)&&request.method==='GET';
  if(!isCalendar&&!isGoogle)return new Response('Not found',{status:404});
  const target=isCalendar?`${project}/calendar/${url.pathname.split('/').pop()}`:`${project}/google/callback${url.search}`;
  try{
   const result=await fetch(target,{method:'GET',redirect:'manual',signal:AbortSignal.timeout(15000)});
   const headers=new Headers(result.headers);headers.set('Cache-Control','no-store');headers.set('Referrer-Policy','no-referrer');
   return new Response(result.body,{status:result.status,headers});
  }catch{return new Response('Temporarily unavailable',{status:503,'headers':{'Cache-Control':'no-store'}});}
 }
};
