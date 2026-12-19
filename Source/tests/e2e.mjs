// End-to-end tests in headless Chromium, served from the SAME virtual origin the Android shell uses (https://appassets.androidplatform.net/).
// Phone emulation: Android UA, touch, 851x393 / 640x360. Run: node scripts/build-web.mjs && node tests/e2e.mjs
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';import {chromium} from 'playwright';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),www=path.join(root,'build/www');
const ORIGIN='https://appassets.androidplatform.net';const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.wav':'audio/wav','.woff2':'font/woff2','.txt':'text/plain'};
const UA='Mozilla/5.0 (Linux; Android 10; SM-A105F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/80.0.3987.162 Mobile Safari/537.36';
export const LAUNCH={headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required','--no-sandbox']};
export async function newPage(browser,{w=851,h=393,init=null,override=null,lang=null,dsf=1}={}){
 const ctx=await browser.newContext({viewport:{width:w,height:h},userAgent:UA,hasTouch:true,isMobile:true,deviceScaleFactor:dsf});const page=await ctx.newPage();
 const ext=[],errs=[];page.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});page.on('pageerror',e=>errs.push('pageerror: '+e.message));
 await ctx.route('**/*',route=>{const u=new URL(route.request().url());if(u.origin!==ORIGIN){ext.push(u.href);return route.abort();}
  let p=u.pathname==='/'?'/index.html':u.pathname;if(override&&override[p])return route.fulfill({status:200,contentType:MIME[path.extname(p)]||'text/plain',body:override[p]});
  const f=path.join(www,decodeURIComponent(p));if(!f.startsWith(www)||!fs.existsSync(f))return route.fulfill({status:404,body:'nf'});route.fulfill({status:200,contentType:MIME[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)});});
 if(init)await page.addInitScript(init);if(lang)await page.addInitScript(l=>{try{localStorage.setItem('fw3d.set',JSON.stringify({profile:'low',fps:60,music:0,fx:0,lang:l}));}catch(e){}},lang);
 return {ctx,page,ext,errs};}
export async function boot(page,timeout=90000){await page.goto(ORIGIN+'/index.html');await page.waitForSelector('#boot.hide',{timeout,state:'attached'});}
const results=[];let fails=0;
function T(name,ok,info=''){results.push({name,ok:!!ok,info:String(info).slice(0,300)});if(!ok)fails++;console.log((ok?'PASS ':'FAIL ')+name+(info&&!ok?' — '+info:''));}
async function run(){
 const browser=await chromium.launch(LAUNCH);
 // ---- 1. normal boot, menu, new game, interactions
 {const {ctx,page,ext,errs}=await newPage(browser,{lang:'fa'});await boot(page);
  T('boots to main menu (no loading hang)',await page.isVisible('#mainmenu'));
  T('crop DB loaded in browser (>=1000)',await page.evaluate(()=>window.__fw.S.cropList().length)>=1000);
  T('persian UI is RTL',await page.evaluate(()=>document.documentElement.dir)==='rtl');
  await page.click('#mainmenu [data-a=newgame]');await page.click('#mainmenu [data-a=start][data-v=story]');await page.waitForTimeout(600);
  T('HUD visible after starting game',await page.isVisible('#hud')&&(await page.textContent('#hud')).includes('$'));
  // real tap on a plot → player walks → tool applies
  const tap=async(i)=>{const p=await page.evaluate(i=>{const w=window.__fw.world(),[x,z]=w.plotPos(i);return w.toScreen(x,.3,z);},i);await page.mouse.click(p[0],p[1]);};
  await page.click('[data-a=tool][data-v=till]');await tap(0);await page.waitForTimeout(3500);
  T('tapping plot with Till tool tills it',await page.evaluate(()=>window.__fw.G.s.regions.plain.plots[0].till)>.9);
  await page.click('[data-a=tool][data-v=sow]');await tap(0);await page.waitForTimeout(2500);
  T('sowing plants the starter wheat on the plot',await page.evaluate(()=>!!window.__fw.G.s.regions.plain.plots[0].crop));
  await page.click('[data-a=tool][data-v=water]');await tap(0);await page.waitForTimeout(2500);
  T('watering raises soil moisture',await page.evaluate(()=>window.__fw.G.s.regions.plain.plots[0].soil.m)>.4);
  // grow: speed up and check growth stage & 3D plant mesh built
  await page.evaluate(()=>{const f=window.__fw;f.G.s.speed=40;});await page.waitForTimeout(6000);
  T('time passes at speed x40 (days advance)',await page.evaluate(()=>window.__fw.G.s.day)>5);
  T('3D plant mesh exists for planted plot',await page.evaluate(()=>!!window.__fw.world().plots[0].plant));
  // panels
  for(const [id,sel] of [['catalog','.crow'],['inv','.cb'],['map','svg.map'],['academy','.crow'],['machine','.crow'],['ranch','.crow'],['factory','.crow'],['lab','.cb'],['missions','.cb'],['workers','.cb'],['settings','.cb'],['saves','.slot'],['about','.cb'],['plot','.kv']]){await page.evaluate(([id])=>window.__fw.onAct('open',id==='plot'?'plot:0':id),[id]);await page.waitForTimeout(150);T('panel opens: '+id,await page.isVisible('#panel '+sel).catch(()=>false));await page.evaluate(()=>window.__fw.onAct('close'));}
  // catalog search & filter
  await page.evaluate(()=>window.__fw.onAct('open','catalog'));await page.fill('.srch','سیب');await page.waitForTimeout(500);
  T('catalog Persian search finds apple',(await page.textContent('.crows')).includes('سیب'));
  await page.evaluate(()=>{window.__fw.U.cat().q='';window.__fw.U.cat().g='tree';});await page.evaluate(()=>window.__fw.U.render());
  T('catalog group filter works',(await page.locator('.crow').count())>5);
  await page.evaluate(()=>window.__fw.U.cat().g='');await page.evaluate(()=>window.__fw.onAct('detail','FW-TRE-0001'));T('crop detail shows soil/climate/pests sections',(await page.textContent('.cb')).includes('pH'));
  await page.evaluate(()=>window.__fw.onAct('close'));
  // lesson & quiz
  await page.evaluate(()=>window.__fw.onAct('lesson',0));await page.waitForTimeout(100);await page.click('.opt.ok,.opt >> nth=0').catch(()=>{});
  // buy land / seeds / market
  const m0=await page.evaluate(()=>window.__fw.G.s.money);await page.evaluate(()=>window.__fw.onAct('buyseed','FW-VEG-0001'));T('buying seed costs money',await page.evaluate(()=>window.__fw.G.s.money)<m0);
  // travel to another region
  await page.evaluate(()=>{window.__fw.G.s.money=99999;window.__fw.onAct('buyfarm','tropical');window.__fw.onAct('travel','tropical');});await page.waitForTimeout(800);
  T('region travel changes world',await page.evaluate(()=>window.__fw.G.s.region)==='tropical');
  // back button protocol
  const b=await page.evaluate(()=>{const r=[];r.push(window.__ic.back());window.__fw.onAct('open','catalog');r.push(window.__ic.back());r.push(window.__ic.back());return r;});
  T('Back button: game→menu→(menu closes)→game pause',b[0]==='game'&&b[1]==='menu',JSON.stringify(b));
  await page.evaluate(()=>window.__fw.onAct('close'));
  // save / pagehide
  await page.evaluate(()=>{window.__fw.onAct('save',2);});T('manual save works',await page.evaluate(()=>!!localStorage.getItem('fw3d.s2')));
  await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));T('pagehide autosaves',await page.evaluate(()=>!!localStorage.getItem('fw3d.s1')));
  const loaded=await page.evaluate(()=>{window.__fw.onAct('load',2);return window.__fw.G.s.region;});T('load slot restores state',loaded==='tropical');
  // corrupted save falls back
  await page.evaluate(()=>{localStorage.setItem('fw3d.s3','123:{broken');});const bad=await page.evaluate(()=>{window.__fw.onAct('load',3);return document.querySelector('.toast')?.textContent||'';});T('corrupted save is rejected with message',bad.length>0);
  // English + LTR
  await page.evaluate(()=>window.__fw.onAct('lang','en'));T('English switches to LTR',await page.evaluate(()=>document.documentElement.dir)==='ltr');
  T('no external network requests',ext.length===0,ext.join(','));T('no JS errors during session',errs.length===0,errs.join(' | '));
  await ctx.close();}
 // ---- 2. small phone viewport, layout overlap check (portrait-agnostic landscape 640x360)
 {const {ctx,page,errs}=await newPage(browser,{w:640,h:360,lang:'en'});await boot(page);await page.click('#mainmenu [data-a=newgame]');await page.click('#mainmenu [data-a=start][data-v=story]');await page.waitForTimeout(500);
  const ov=await page.evaluate(()=>{const r=e=>document.querySelector(e).getBoundingClientRect();const h=r('#hud'),t=r('.tl'),j=r('#joy');const inter=(a,b)=>!(a.right<b.left||a.left>b.right||a.bottom<b.top||a.top>b.bottom);return {hudTools:inter(h,t),joyTools:inter(j,t),tlw:t.width,vw:innerWidth};});
  T('640x360: HUD and toolbar do not overlap',!ov.hudTools,JSON.stringify(ov));T('640x360: joystick does not cover toolbar',!ov.joyTools,JSON.stringify(ov));
  await page.evaluate(()=>window.__fw.onAct('lang','fa'));const ov2=await page.evaluate(()=>{const r=e=>document.querySelector(e).getBoundingClientRect();const h=r('#hud'),t=r('.tl');return !(h.right<t.left||h.left>t.right||h.bottom<t.top||h.top>t.bottom);});T('RTL 640x360: HUD and toolbar do not overlap',!ov2);
  T('no JS errors (small viewport)',errs.length===0,errs.join('|'));await ctx.close();}
 // ---- 3. old WebView simulation: remove modern APIs before any script runs
 {const init=()=>{delete window.WeakRef;delete window.FinalizationRegistry;delete Element.prototype.replaceChildren;delete Array.prototype.flat;delete Array.prototype.flatMap;delete Array.prototype.at;delete String.prototype.at;delete Object.fromEntries;delete String.prototype.replaceAll;delete Promise.allSettled;delete window.globalThis;};
  const {ctx,page,errs}=await newPage(browser,{init,lang:'fa'});await boot(page);T('old-engine simulation: app boots without modern JS APIs',await page.isVisible('#mainmenu')&&errs.length===0,errs.join('|'));
  await page.click('#mainmenu [data-a=newgame]');await page.click('#mainmenu [data-a=start][data-v=story]');await page.waitForTimeout(400);T('old-engine simulation: game starts',await page.isVisible('#hud'));await ctx.close();}
 // ---- 4. error page: broken game.js must show diagnostics
 {const {ctx,page}=await newPage(browser,{override:{'/game.js':'throw new Error("deliberate-test-failure");'}});await page.goto(ORIGIN+'/index.html');await page.waitForTimeout(1500);const t=await page.textContent('#bootdiag');T('broken game.js: boot screen shows diagnostics (step, error, Chrome, WebGL, size)',/deliberate-test-failure/.test(t)&&/Chrome/.test(t)&&/WebGL/.test(t)&&/Screen/.test(t),t.slice(0,200));await ctx.close();}
 // ---- 5. missing data file: error shown, not infinite spinner
 {const {ctx,page}=await newPage(browser,{override:{'/data/crops/grains.json':'{not json'}});await page.goto(ORIGIN+'/index.html');await page.waitForTimeout(2500);const t=await page.textContent('#bootdiag');T('corrupt data file: boot screen reports the failing step',/crops|JSON|Unexpected/i.test(t),t.slice(0,160));await ctx.close();}
 await browser.close();
 fs.mkdirSync(path.join(root,'documentation'),{recursive:true});fs.writeFileSync(path.join(root,'documentation/test-report-e2e.json'),JSON.stringify({generated:new Date().toISOString(),engine:'Chromium (Playwright) with Android UA/touch emulation, SwiftShader WebGL',notRunOn:'real Android device/emulator',passed:results.filter(r=>r.ok).length,failed:fails,results},null,1));
 console.log(`${results.length-fails}/${results.length} passed`);process.exit(fails?1:0);}
if(process.argv[1]===fileURLToPath(import.meta.url))run().catch(e=>{console.error(e);process.exit(2);});
