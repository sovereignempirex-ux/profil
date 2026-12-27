import {cp,rm,readFile,readdir} from 'node:fs/promises';
const target='.cloudflare/output/v1/workers/default/assets';
// The portfolio generator produces both localized HTML files and SVGs. Vite's
// build output also sees raw root index.html; replace only the assets directory
// with the exact generated dist, keeping Cloudflare's built Worker bundle.
await readFile('.cloudflare/output/v1/workers/default/bundle/index.js');
await rm(target,{recursive:true,force:true});
await cp('dist',target,{recursive:true});
console.log('Cloudflare Build Output now uses exact generated portfolio assets:',(await readdir(target)).length);
