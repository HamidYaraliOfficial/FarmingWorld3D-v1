// Bundles src/main.js (esbuild, IIFE, ES2018 / chrome61) → build/www ; copies web/ + data/. Verifies ES level with es-check.
import {build} from 'esbuild';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';import {execSync} from 'child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),out=path.join(root,'build/www');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
const cp=(a,b)=>fs.cpSync(a,b,{recursive:true});
for(const f of fs.readdirSync(path.join(root,'web')))cp(path.join(root,'web',f),path.join(out,f));
cp(path.join(root,'data/crops'),path.join(out,'data/crops'));
for(const f of ['crop_schema.json','crop_validation_report.json'])fs.rmSync(path.join(out,'data/crops',f),{force:true});
await build({entryPoints:[path.join(root,'src/main.js')],bundle:true,minify:true,format:'iife',target:['chrome61'],outfile:path.join(out,'game.js'),legalComments:'none',logLevel:'warning',define:{'process.env.NODE_ENV':'"production"'}});
const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));fs.writeFileSync(path.join(out,'version.txt'),pkg.version+'\n');
try{execSync(`npx es-check es9 "${path.join(out,'game.js')}" "${path.join(out,'boot.js')}"`,{stdio:'inherit',cwd:root});}catch(e){console.error('es-check FAILED: bundle contains syntax newer than ES2018');process.exit(1);}
const size=d=>{let t=0;const w=p=>{for(const f of fs.readdirSync(p,{withFileTypes:true})){const q=path.join(p,f.name);f.isDirectory()?w(q):t+=fs.statSync(q).size;}};w(d);return t;};
console.log('web bundle ok:',(fs.statSync(path.join(out,'game.js')).size/1024).toFixed(0),'KB game.js; www total',(size(out)/1048576).toFixed(2),'MB');
