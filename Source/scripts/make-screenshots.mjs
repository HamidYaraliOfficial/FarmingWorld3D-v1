// Renders REAL frames of the game (Chromium + SwiftShader WebGL, 1600x900) for README / store listings.
// They are simulated phone-landscape captures from the running game — not photos of a physical phone.
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';import {chromium} from 'playwright';import {newPage,boot,LAUNCH} from '../tests/e2e.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');const out=path.join(root,'screenshots');fs.mkdirSync(out,{recursive:true});
const SCENES=[
 ['01-menu',async p=>{await p.evaluate(()=>{const {G}=window.__fw;G.s.hour=10;G.world.hour=10;});}],
 ['02-farm',async p=>{await start(p);await farm(p);await time(p,11,'clear');}],
 ['03-rain-greenhouse',async p=>{await start(p);await farm(p);await time(p,15,'rain');}],
 ['04-sunset-orchard',async p=>{await start(p);await orchard(p);await time(p,18.2,'clear');}],
 ['05-map',async p=>{await start(p);await farm(p);await p.evaluate(()=>{window.__fw.G.regSel='tropical';window.__fw.onAct('open','map');});}],
 ['06-catalog',async p=>{await start(p);await p.evaluate(()=>{window.__fw.U.cat().g='tree';window.__fw.onAct('open','catalog');});}],
 ['07-crop-detail',async p=>{await start(p);await p.evaluate(()=>{window.__fw.onAct('open','catalog');window.__fw.onAct('detail',window.__fw.S.cropList().find(r=>r.names.en==='Tomato').id);});}],
 ['08-academy-quiz',async p=>{await start(p);await p.evaluate(()=>{window.__fw.onAct('open','academy');window.__fw.onAct('lesson',6);});}],
 ['09-soil-lab',async p=>{await start(p);await farm(p);await p.evaluate(()=>{const {S,G}=window.__fw;S.labTest(G.s,'plain',1,'lab');window.__fw.onAct('open','plot:1');});}],
 ['10-market',async p=>{await start(p);await farm(p);await p.evaluate(()=>{const {S,G}=window.__fw;for(const n of ['Bread wheat','Tomato','Apple','Potato']){const r=S.cropList().find(x=>x.names.en===n);S.invAdd(G.s,'c:'+r.id,300+Math.random()*900,.55+Math.random()*.4);}G.s.speed=0;window.__fw.onAct('open','inv');});}],
 ['11-tropical',async p=>{await start(p);await region(p,'tropical','Banana');await time(p,10,'rain');}],
 ['12-desert-oasis',async p=>{await start(p);await region(p,'desert','Date palm');await time(p,12,'clear');}],
 ['13-mountain-snow',async p=>{await start(p);await region(p,'mountain','Potato');await time(p,11,'snow');}]
];
async function start(p){await p.click('#mainmenu [data-a=newgame]');await p.click('#mainmenu [data-a=start][data-v=pro]');await p.waitForTimeout(500);}
async function time(p,h,kind){await p.evaluate(([h,k])=>{const {G}=window.__fw;G.s.hour=h;G.s.speed=0;G.world.hour=h;G.world.weather={kind:k};G.s.wx[G.s.region]=Object.assign({},G.s.wx[G.s.region],{kind:k});window.__fw.U.hud();},[h,kind]);}
const PLACE=`(S,G,rid,i,en,f,ready)=>{const r=S.cropList().find(x=>x.names.en===en);const g=G.s.regions[rid];const p=g.plots[i];p.owned=true;p.till=1;p.soil.m=.62;p.stones=0;p.slope=0;p.crop={id:r.id,prog:Math.min(r.cycle.totalDays*f,r.cycle.totalDays-1),age:Math.round(r.cycle.totalDays*f),acc:.9,n:1,health:1,dens:1,sowDay:0,chill:0,ready:!!ready,over:0,cycle:0,hcount:0,hyear:-1,pruned:0,floweredLoss:0,graft:0,loss:0};}`;
async function farm(p){await p.evaluate(`(()=>{const {S,G}=window.__fw;const P=${PLACE};S.buyMachine(G.s,'pump');const list=[['Bread wheat',.55],['Tomato',.8],['Garden pea',.5],['Potato',.4],['Dent corn',.7],['Carrot',.6],['Cucumber',.5],['Lettuce',.9],['Sunflower'.replace('Sunflower','Oilseed sunflower'),.65],['Alfalfa',.5],['Strawberry'.replace('Strawberry','Garden strawberry'),.6],['Bell pepper',.75]];list.forEach(([n,f],k)=>P(S,G,'plain',k+ (k>5?0:0),n,f,k===4));
 const g=G.s.regions.plain;g.plots[1].gh=2;g.plots[7].gh=4;g.plots[0].irr='drip';g.plots[6].irr='sprinkler';for(let i=12;i<24;i++){g.plots[i].owned=i<20;g.plots[i].till=i<17?1:0;}G.s.speed=0;window.__fw.refreshPlots();G.world.setCamMode(0);})()`);}
async function orchard(p){await p.evaluate(`(()=>{const {S,G}=window.__fw;const P=${PLACE};const g=G.s.regions.plain;const T=['Apple','Sweet cherry','Common fig','Pomegranate','Olive','European pear'];for(let i=0;i<24;i++){const n=T[i%6];const r=S.cropList().find(x=>x.names.en===n);P(S,G,'plain',i,n,.9,i%3!==0);g.plots[i].crop.age=360*(r.cycle.juvenileYears+4);}G.s.buildBld&&0;S.buildBld(G.s,'plain','barn');S.buildBld(G.s,'plain','mill');G.s.speed=0;window.__fw.refreshPlots();G.world.setCamMode(3);})()`);}
async function region(p,rid,crop){await p.evaluate(`(()=>{const {S,G}=window.__fw;const P=${PLACE};G.s.money=99999;S.buyFarm(G.s,'${rid}');window.__fw.onAct('travel','${rid}');const T=['${crop}','Bread wheat','Tomato','Alfalfa'];for(let i=0;i<12;i++)P(S,G,'${rid}',i,T[i%4]==='Tomato'&&'${rid}'==='mountain'?'Potato':T[i%4],.3+.05*i,i%5===0);G.s.speed=0;window.__fw.refreshPlots();})()`);}
const browser=await chromium.launch(LAUNCH);
for(const lang of (process.argv[2]||'fa,en').split(',')){fs.mkdirSync(path.join(out,lang),{recursive:true});
 for(const [name,fn] of SCENES){const {ctx,page,errs}=await newPage(browser,{w:800,h:450,dsf:2,lang});await boot(page);await fn(page);await page.waitForTimeout(1600);await page.screenshot({path:path.join(out,lang,name+'-'+lang+'.png')});if(errs.length)console.log('ERR',name,lang,errs[0]);await ctx.close();console.log('shot',lang,name);}}
await browser.close();
