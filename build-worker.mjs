import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
const root='dist',out='worker-artifact';
const mimetypes={'.html':'text/html;charset=utf-8','.css':'text/css;charset=utf-8','.js':'text/javascript;charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.txt':'text/plain;charset=utf-8','.xml':'application/xml;charset=utf-8'};
async function walk(dir){const files=[];for(const e of await readdir(dir,{withFileTypes:true})){const target=path.join(dir,e.name);if(e.isDirectory())files.push(...await walk(target));else files.push(target)}return files}
await mkdir(out,{recursive:true});
const assets={},manifest={};
for(const filename of await walk(root)){const key='/'+filename.slice(root.length+1),bytes=await readFile(filename);manifest[key]={size:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};assets[key]={type:mimetypes[path.extname(filename)]||'application/octet-stream',base64:bytes.toString('base64')}}
await writeFile(out+'/asset-manifest.json',JSON.stringify(manifest,null,2)+'\n');
const legacy=(await readFile('legacyRoutes.mjs','utf8')).replace(/export /g,'');
const worker=(await readFile('worker.mjs','utf8')).replace(/^import[^\n]+\n/,'');
await writeFile(out+'/worker-static-assets.mjs',legacy+'\n'+worker);
const fallback='const embeddedAssets='+JSON.stringify(assets)+';\n'+
'const localAssets={fetch:async request=>{const key=new URL(request.url).pathname;const asset=embeddedAssets[key];if(!asset)return new Response(null,{status:404});const bytes=Uint8Array.from(atob(asset.base64),c=>c.charCodeAt(0));return new Response(request.method==="HEAD"?null:bytes,{status:200,headers:{"Content-Type":asset.type,"Cache-Control":key.endsWith(".html")?"no-cache":"public,max-age=3600"}})}};\n';
const fallbackWorker=worker.replace('export default {fetch:handleRequest};','export default {fetch(request,env){return handleRequest(request,{...env,ASSETS:localAssets})}};');
await writeFile(out+'/worker-embedded-fallback.mjs',fallback+'\n'+legacy+'\n'+fallbackWorker);
console.log('Prepared static assets Worker + fallback module and '+Object.keys(manifest).length+' asset hashes.');
