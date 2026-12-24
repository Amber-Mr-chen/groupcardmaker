import demo from './studio13/demo.mjs';
export default {
 async fetch(request,env,ctx){
  const {hostname,pathname}=new URL(request.url);
  const prod=hostname==='groupcardmaker.online';
  if(['/keepsake','/keepsake/'].includes(pathname))return Response.redirect(new URL('/#book',request.url),302);
  if(pathname==='/keepsake/private/'&&['GET','HEAD'].includes(request.method))return demo.fetch(request);
  if(pathname==='/pricing')return Response.redirect(new URL('/pricing/',request.url),308);
  const home=pathname==='/'||pathname.startsWith('/pricing/')||pathname==='/index.html'||pathname==='/index.txt'||/^\/__next[^/]*\.txt$/.test(pathname);
  const asset=pathname.startsWith('/_next/static/')||pathname.startsWith('/__shipsite/static/')||pathname.startsWith('/ac/');
  const read=request.method==='GET'||request.method==='HEAD';
  if(!read || (!home&&!asset&&prod) || pathname.startsWith('/api/'))return prod?fetch(request):new Response(null,{status:404,headers:{'X-Robots-Tag':'noindex'}});
  const r=await env.ASSETS.fetch(request);
  if(prod&&r.status===404&&asset)return fetch(request);
  const h=new Headers(r.headers);
  h.set('Referrer-Policy','no-referrer');
  h.set('X-Content-Type-Options','nosniff');
  h.set('X-Frame-Options','DENY');
  h.set('X-GCM-Release','studio15');
  if(!prod)h.set('X-Robots-Tag','noindex, nofollow');
  return new Response(r.body,{headers:h,status:r.status});
 }
};
