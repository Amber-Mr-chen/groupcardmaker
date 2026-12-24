import site from './worker.mjs';
import book from './studio13/demo.mjs';
export default {
 async fetch(request, env, ctx) {
  if (env.SHIPSITE_ENVIRONMENT !== 'preview' || env.SHIPSITE_PROJECT_ID !== 'prj_909f54a5-de7') return new Response('Wrong preview target',{status:503});
  const path=new URL(request.url).pathname;
  if(['/keepsake','/keepsake/'].includes(path))return Response.redirect(new URL('/#book',request.url),302);
  const isBook=path==='/keepsake/private/';
  const res=isBook?book.fetch(request):await site.fetch(request,env,ctx);
  const h=new Headers(res.headers);
  if(isBook) h.set('Content-Security-Policy',h.get('Content-Security-Policy').replace(/frame-ancestors [^;]+/,"frame-ancestors 'self' https://shipsite.ai https://www.shipsite.ai"));
  h.set('X-GCM-Release','studio15-preview');
  h.set('X-Robots-Tag','noindex, nofollow');
  if(h.get('content-type')?.includes('text/html'))h.set('Cache-Control','private, no-store');
  return new Response(res.body,{status:res.status,statusText:res.statusText,headers:h});
 }
};
