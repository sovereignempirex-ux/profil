import assert from 'node:assert/strict';
import {handleRequest} from './worker.mjs';
const seen=[];const env={ASSETS:{fetch:async req=>{seen.push(new URL(req.url).pathname);return new Response('asset',{status:200,headers:{'Content-Type':'text/html'}})}}};
const run=(path,method='GET',host='vanitas-profile-v2.workers.dev',fetcher)=>handleRequest(new Request('https://'+host+path,{method}),env,fetcher);
for(const [path,asset] of [['/','/index.html'],['/ar','/ar/index.html'],['/portfolio.css','/portfolio.css'],['/omar-portrait.webp','/omar-portrait.webp']]){const r=await run(path);assert.equal(r.status,200);assert.equal(seen.at(-1),asset);assert.equal(r.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.ok(r.headers.get('Content-Security-Policy'))}
assert.equal((await run('/','GET','vanitasbot.my.id')).headers.has('X-Robots-Tag'),false);
assert.equal((await run('/','GET','vanitasbot.my.id')).headers.get('Strict-Transport-Security'),'max-age=31536000');
assert.equal((await run('/ar/')).headers.get('Location'),'/ar');
const httpRedirect=await handleRequest(new Request('http://vanitasbot.my.id/ar?x=1'),env);assert.equal(httpRedirect.status,308);assert.equal(httpRedirect.headers.get('Location'),'https://vanitasbot.my.id/ar?x=1');assert.equal(httpRedirect.headers.has('Strict-Transport-Security'),false);
assert.equal((await run('/ar','HEAD')).body,null);
assert.equal((await run('/unknown')).status,404);
assert.equal((await run('/docs','POST')).status,405);
assert.equal((await run('/ja/docs?tag=one&tag=two')).headers.get('Location'),'https://vanitasx.com/docs?tag=one&tag=two&lang=ja');
assert.equal((await run('/api/migrate?__vanitas_path=docs&lang=en')).headers.get('Location'),'https://vanitasx.com/docs?lang=en');
assert.equal((await run('/wiki/fake','GET',undefined,async()=>new Response(null,{status:404}))).status,404);
assert.equal((await run('/wiki/fake','GET',undefined,async()=>{throw Error('unavailable')})).status,503);
assert.equal((await run('/wiki/real?lang=en&x=1','GET',undefined,async()=>new Response(null,{status:200}))).headers.get('Location'),'https://vanitasx.com/wiki/real?x=1&lg=en');
console.log('Worker route, method, redirect, preview and security fixtures passed.');
