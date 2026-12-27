import {legacyDestination,resolveLegacyDestination} from './legacyRoutes.mjs';
const canonicalHost='vanitasbot.my.id';
const staticPath=/^\/(?:[a-z0-9-]+\.(?:js|css|json|png|webp|svg|txt|webmanifest|xml))$/i;
const csp="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' https://vanitasx.com https://api.github.com; font-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'; upgrade-insecure-requests";
function secure(response,request){
 const headers=new Headers(response.headers);headers.set('X-Content-Type-Options','nosniff');headers.set('Referrer-Policy','strict-origin-when-cross-origin');headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');headers.set('X-Frame-Options','DENY');headers.set('Content-Security-Policy',csp);
 const url=new URL(request.url);
 if(url.hostname!==canonicalHost)headers.set('X-Robots-Tag','noindex, nofollow');
 else if(url.protocol==='https:')headers.set('Strict-Transport-Security','max-age=31536000');
 return new Response(request.method==='HEAD'?null:response.body,{status:response.status,statusText:response.statusText,headers});
}
export async function handleRequest(request,env,requestUpstream=fetch){
 const url=new URL(request.url),path=url.pathname;
 const respond=(status,headers={})=>secure(new Response(null,{status,headers}),request);
 if(!['GET','HEAD'].includes(request.method))return respond(405,{'Allow':'GET, HEAD'});
 if(url.hostname===canonicalHost&&url.protocol==='http:')return respond(308,{'Location':'https://'+canonicalHost+url.pathname+url.search});
 let raw=path+url.search;
 if(path==='/api/migrate'){
  const identity=url.searchParams.get('__vanitas_path');
  if(!identity)return respond(404);
  url.searchParams.delete('__vanitas_path');raw='/'+identity+url.search;
 }
 const candidate=legacyDestination(raw);
 if(candidate){
  try{const target=await resolveLegacyDestination(candidate,requestUpstream);return target?respond(301,{'Location':target}):respond(404);}
  catch{return respond(503,{'Cache-Control':'no-store','Retry-After':'60'});}
 }
 if(path==='/ar/')return respond(308,{'Location':'/ar'+url.search});
 const assetPath=path==='/'?'/index.html':path==='/ar'?'/ar/index.html':staticPath.test(path)?path:null;
 if(!assetPath)return respond(404);
 const target=new URL(assetPath,request.url);
 const response=await env.ASSETS.fetch(new Request(target,request));
 return secure(response,request);
}
export default {fetch:handleRequest};
