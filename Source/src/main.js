import {World,TILE,PL,BLD} from './render/world.js';
import {createUI} from './ui/ui.js';
import {createAudio} from './audio.js';
import * as S from './core/sim.js';
import {REGION_BY_ID,REGIONS} from './core/regions.js';
import {MISSIONS,LEVELS,MACHINES,BUILDINGS} from './core/tables.js';
import {answer,claimPractical} from './core/academy.js';
const VERSION='1.0.0',BASE='',FILES=['grains','legumes','vegetables','greenhouse_crops','fruits','fruit_trees','nuts','medicinal_plants','aromatic_plants','oil_crops','industrial_crops','root_crops','tuber_crops','forage_crops','flowers'];
const $=id=>document.getElementById(id);const B=window.__boot||{step(){},done(){},fail(){}};
const G={version:VERSION,lang:'fa',s:null,world:null,tool:'inspect',sowCrop:null,dens:1,fert:'compost',spray:'bioins',paused:false,panel:null,pstack:[],slot:1,menu:true,loading:true,settings:{profile:'high',fps:60,music:60,fx:70,lang:'fa'},sel:0,dest:null,machineUntil:0};
window.__fw={G,S};
function loadSettings(){try{const x=JSON.parse(localStorage.getItem('fw3d.set')||'null');if(x){Object.assign(G.settings,x);G.lang=x.lang||'fa';}}catch(e){}}
function saveSettings(){try{G.settings.lang=G.lang;localStorage.setItem('fw3d.set',JSON.stringify(G.settings));}catch(e){}}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
// ---------------------------------------------------------------- saves
G.slotInfo=i=>{try{const raw=localStorage.getItem('fw3d.s'+i);if(!raw)return null;const j=JSON.parse(raw.slice(raw.indexOf(':')+1));const cal=S.calendar(j);return {year:cal.year,season:cal.season,money:Math.round(j.money),level:j.level};}catch(e){return null;}};
function writeSlot(i){try{const str=S.serialize(G.s),old=localStorage.getItem('fw3d.s'+i);if(old)localStorage.setItem('fw3d.s'+i+'.bak',old);localStorage.setItem('fw3d.s'+i,S.checksum(str)+':'+str);return true;}catch(e){return false;}}
function readSlot(i){for(const k of ['fw3d.s'+i,'fw3d.s'+i+'.bak']){try{const raw=localStorage.getItem(k);if(!raw)continue;const c=raw.indexOf(':'),sum=+raw.slice(0,c),str=raw.slice(c+1);if(S.checksum(str)!==sum)continue;return S.load(str);}catch(e){}}return null;}
G.autosave=()=>{if(G.s&&!G.menu)writeSlot(G.slot);};
// ---------------------------------------------------------------- UI glue
const U=createUI(G);G.U=U;const T=(fa,en)=>G.lang==='fa'?fa:en;
function refreshPlots(){const w=G.world,g=S.reg(G.s);if(!w)return;for(let i=0;i<g.plots.length;i++)w.updatePlot(i,g.plots[i],G.panel&&G.panel.id==='plot'&&G.panel.data===i||G.sel===i&&G.tool!=='inspect'&&false);}
function applyRegion(){const R=REGION_BY_ID[G.s.region];G.world.setRegion(G.s.region,R);G.world.hour=G.s.hour;G.world.season=S.calendar(G.s).season;const w=G.s.wx[G.s.region]||S.genWeather(R,G.s.day);G.s.wx[G.s.region]=w;G.world.weather=w;refreshPlots();}
function plotWorld(i){const [x,z]=G.world.plotPos(i);return {x,z:z+PL/2+1.6};}
function goto(x,z,cb){const P=G.world.player;if(Math.hypot(P.x-x,P.z-z)<2.6){cb();return;}P.target={x,z,cb};}
function afterAct(r,sfx){U.say(r);if(sfx&&r&&r.ok)G.sfx(sfx);refreshPlots();U.hud();if(G.panel)U.render();G.machineUntil=performance.now()+(r&&r.n>1?1800:0);}
const TOOLSFX={till:'dig',clear:'dig',level:'dig',sow:'dig',water:'water',fert:'ok',spray:'water',weed:'dig',harvest:'harvest',prune:'ok'};
function useTool(i){const s=G.s,p=S.reg(s).plots[i];G.sel=i;const t=G.tool;if(!p.owned&&t!=='inspect'){U.open('plot',i);return;}
 if(t==='inspect'){U.open('plot',i);return;}
 const opt={};if(t==='sow'){if(!G.sowCrop){U.toast(T('ابتدا بذر را انتخاب کنید','Pick a seed first'),true);U.open('catalog');return;}opt.crop=G.sowCrop;opt.dens=G.dens;}
 if(t==='fert')opt.fert=G.fert;if(t==='spray')opt.spray=G.spray;if(t==='water')opt.mm=12;
 const pw=plotWorld(i);goto(pw.x,pw.z,()=>{G.world.player.face=0;const r=S.act(s,t,i,opt);afterAct(r,TOOLSFX[t]);});}
function useBld(k){const P=G.world.player,[x,z]=BLD[k];goto(x,z+4.2,()=>{({shop:()=>U.open('catalog'),market:()=>U.open('inv'),machine:()=>U.open('machine'),lab:()=>U.open('lab'),academy:()=>U.open('academy'),barn:()=>U.open('ranch'),factory:()=>U.open('factory'),home:()=>{afterAct(S.sleep(G.s));G.autosave();}}[k])();});}
function onAct(a,v){const s=G.s;const sp=x=>String(x).split(',');
 switch(a){
 case 'close':U.close();break;case 'back':U.back();break;
 case 'open':if(String(v).startsWith('plot:'))U.open('plot',+String(v).slice(5));else U.open(v,v==='plot'?G.sel:undefined);break;
 case 'speed':s.speed=+v;U.hud();break;
 case 'tool':G.tool=v;if(v==='sow'&&!G.sowCrop){const k=Object.keys(s.inv).find(k=>k.startsWith('s:'));if(k)G.sowCrop=k.slice(2);}U.hud();break;
 case 'pickseed':G.sowCrop=v;U.hud();break;case 'pickfert':G.fert=v;U.hud();break;case 'pickspray':G.spray=v;U.hud();break;case 'dens':G.dens=+v;U.hud();break;
 case 'cam':{const w=G.world;w.setCamMode((w.camS.mode+1)%4);break;}
 case 'sleep':afterAct(S.sleep(s));G.autosave();break;
 case 'lang':G.lang=v;document.documentElement.dir=v==='fa'?'rtl':'ltr';document.documentElement.lang=v;saveSettings();buildMainMenu();U.hud();U.render();break;
 case 'gfx':G.settings.profile=v;G.world.setProfile(v);G.settings.fps=G.world.prof.fps;saveSettings();applyRegion();U.render();break;
 case 'fps':G.settings.fps=+v;G.world.minDt=1/+v;saveSettings();U.render();break;
 case 'save':U.toast(writeSlot(+v)?T('ذخیره شد','Saved'):T('ذخیره ناموفق','Save failed'),false);G.slot=+v;U.render();break;
 case 'load':{const l=readSlot(+v);if(!l){U.toast(T('فایل ذخیره خراب است','Save file is corrupted'),true);break;}startGame(l);G.slot=+v;U.close();break;}
 case 'mainmenu':G.autosave();U.close();showMainMenu();break;
 case 'detail':U.open('detail',v);break;
 case 'fav':{const i=s.favs.indexOf(v);if(i>=0)s.favs.splice(i,1);else s.favs.push(v);U.reopen();break;}
 case 'cmp':{const c=U.cat().cmp,i=c.indexOf(v);if(i>=0)c.splice(i,1);else if(c.length<3)c.push(v);U.reopen();break;}
 case 'compare':U.open('compare');break;case 'catclear':U.cat().cmp=[];U.back();break;
 case 'catg':U.cat().g=v;U.cat().page=0;U.reopen();break;case 'catfav':U.cat().fav=!U.cat().fav;U.reopen();break;case 'catp':U.cat().page=Math.max(0,U.cat().page+ +v);U.reopen();break;
 case 'buyseed':{const [id,n]=sp(v);const r=S.buySeed(s,id,+(n||1));if(r.ok)G.sowCrop=id;afterAct(r,'coin');break;}
 case 'selcrop':G.sowCrop=v;G.tool='sow';U.toast(T('محصول انتخاب شد؛ زمین را لمس کنید','Crop selected — tap a plot'));U.close();U.hud();break;
 case 'sowhere':{G.sowCrop=G.sowCrop||v;const i=+v;const r=S.act(s,'sow',i,{crop:G.sowCrop,dens:G.dens});afterAct(r,'dig');break;}
 case 'buyland':afterAct(S.buyLand(s,s.region,+v),'coin');break;case 'rent':afterAct(S.rentLand(s,s.region,+v));break;case 'sellland':afterAct(S.sellLand(s,s.region,+v));break;
 case 'irrig':{const [i,k]=sp(v);afterAct(S.setIrrig(s,s.region,+i,k),'ok');break;}
 case 'buildgh':afterAct(S.buildGh(s,s.region,+v),'ok');break;
 case 'lab':{const [i,k]=sp(v);G.sel=+i;afterAct(S.labTest(s,s.region,+i,k),'ok');break;}
 case 'prune':afterAct(S.act(s,'prune',+v,{}));break;case 'graft':afterAct(S.act(s,'graft',+v,{}));break;case 'harvest':afterAct(S.act(s,'harvest',+v,{}),'harvest');break;
 case 'cull':afterAct(S.act(s,'cull',G.panel&&G.panel.id==='plot'?G.panel.data:(v!==''&&v!==undefined?+v:G.sel),{}));break;
 case 'sell':{const [k,q]=sp(v);const kg=q==='all'?1e9:+q;const r=S.sell(s,k,kg,G.dest||s.region);afterAct(r,'coin');break;}
 case 'buyitem':{const [k,q]=sp(v);afterAct(S.buyItem(s,k,+(q||20)),'coin');break;}
 case 'contract':afterAct(S.fulfill(s,v),'coin');break;
 case 'buymachine':afterAct(S.buyMachine(s,v),'coin');break;case 'repair':afterAct(S.repairMachine(s,v));break;
 case 'build':afterAct(S.buildBld(s,s.region,v),'ok');break;case 'buytank':afterAct(S.buyTank(s,s.region));break;
 case 'buyanimal':afterAct(S.buyAnimal(s,s.region,v,1),'coin');break;case 'sellanimal':afterAct(S.sellAnimal(s,s.region,v,1),'coin');break;case 'treatanimal':afterAct(S.treatAnimal(s,s.region,v));break;
 case 'job':{const [id,k]=sp(v);afterAct(S.startJob(s,s.region,id,k,s.inv[k]||0),'ok');break;}
 case 'hire':afterAct(S.hireWorker(s,s.region,v),'ok');break;case 'fire':afterAct(S.fireWorker(s,s.region,+v));break;
 case 'region':G.regSel=v;U.render();break;
 case 'buyfarm':{const r=S.buyFarm(s,v);afterAct(r,'coin');if(r.ok){G.regSel=v;U.render();}break;}
 case 'travel':s.region=v;G.sel=0;applyRegion();G.world.player.x=0;G.world.player.z=10.5;U.close();U.toast(T('رسیدید: ','Arrived: ')+REGION_BY_ID[v][G.lang]);break;
 case 'lesson':U.open('lesson',+v);break;
 case 'ans':{const [i,k]=sp(v);const r=answer(s,+i,+k===0?0:1);U.toast(r.ok?T('درست!','Correct!'):T('نادرست؛ دوباره فکر کنید','Wrong — try again'),!r.ok);G.sfx(r.ok?'harvest':'err');U.render();break;}
 case 'claim':{const r=claimPractical(s,+v);U.toast(r.ok?T('امتیاز تمرین ثبت شد','Practical points awarded'):T('تمرین هنوز انجام نشده','Task not done yet'),!r.ok);U.render();break;}
 case 'start':startGame(S.newGame({lang:G.lang,mode:v,seed:Date.now()%100000}));break;
 case 'continue':{const l=readSlot(G.slot)||readSlot(1)||readSlot(2)||readSlot(3);if(l)startGame(l);else U.toast(T('ذخیره‌ای نیست','No save found'),true);break;}
 case 'newgame':$('mmModes').classList.toggle('show');break;
 }}
G.onAct=onAct;
// ---------------------------------------------------------------- main menu
function buildMainMenu(){const has=[1,2,3].some(i=>G.slotInfo(i));$('mainmenu').innerHTML=`<div class="mm"><img src="assets/ui/logo.png" class="logo" alt=""><h1>FARMING WORLD 3D</h1><h2>${T('دنیای کشاورزی','Farming World')}</h2>
 <button class="b big" data-a="${has?'continue':'newgame'}">${has?T('ادامهٔ بازی','Continue'):T('شروع بازی','Start game')}</button>
 ${has?`<button class="b big" data-a="newgame">${T('بازی جدید','New game')}</button>`:''}
 <div id="mmModes" class="modes">${[['story',T('داستانی: مزرعهٔ کوچک و رشد تدریجی','Story: small farm, gradual growth')],['free',T('آزاد: بدون محدودیت مأموریت (پول زیاد)','Free: no mission pressure (lots of money)')],['academy',T('آموزشی: یادگیری و تمرین علمی','Academy: learn and practise')],['challenge',T('چالشی: منابع و پول کم','Challenge: scarce money & resources')],['pro',T('مدیریت حرفه‌ای: چند مزرعه و کارخانه','Pro management: many farms & factories')]].map(([k,l])=>`<button class="b" data-a="start" data-v="${k}">${l}</button>`).join('')}</div>
 <div class="row"><button class="b" data-a="open" data-v="academy">${T('آکادمی','Academy')}</button><button class="b" data-a="open" data-v="catalog">${T('کاتالوگ محصولات','Catalog')}</button><button class="b" data-a="open" data-v="settings">${T('تنظیمات','Settings')}</button><button class="b" data-a="open" data-v="about">${T('درباره','About')}</button></div>
 <p class="by">Hamid &amp; Hamed Yarali · v${VERSION}</p></div>`;}
function showMainMenu(){G.menu=true;G.paused=true;$('mainmenu').style.display='flex';$('hud').style.visibility='hidden';$('tools').style.visibility='hidden';$('joy').style.display='none';buildMainMenu();}
function startGame(s){G.s=s;S.repair(s);G.lang=s.lang||G.lang;document.documentElement.dir=G.lang==='fa'?'rtl':'ltr';G.menu=false;G.paused=false;$('mainmenu').style.display='none';$('hud').style.visibility='visible';$('tools').style.visibility='visible';$('joy').style.display='block';G.tool='inspect';G.sowCrop=Object.keys(s.inv).find(k=>k.startsWith('s:'))?.slice(2)||null;applyRegion();G.world.player.x=0;G.world.player.z=10.5;U.hud();U.labels();G.audio.start();}
// ---------------------------------------------------------------- input
const input={x:0,y:0,run:false};const keys={};
function setupInput(){const joy=$('joy'),knob=joy.firstElementChild;let jid=null,cx=0,cy=0;const R=48;
 joy.addEventListener('pointerdown',e=>{jid=e.pointerId;joy.setPointerCapture(jid);const r=joy.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height/2;mv(e);e.preventDefault();});
 const mv=e=>{if(e.pointerId!==jid)return;let dx=e.clientX-cx,dy=e.clientY-cy;const d=Math.hypot(dx,dy);if(d>R){dx*=R/d;dy*=R/d;}input.x=dx/R;input.y=dy/R;knob.style.transform=`translate(${dx}px,${dy}px)`;};
 joy.addEventListener('pointermove',mv);const up=e=>{if(e.pointerId!==jid)return;jid=null;input.x=input.y=0;knob.style.transform='';};joy.addEventListener('pointerup',up);joy.addEventListener('pointercancel',up);
 window.addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=1;if(e.key==='Shift')input.run=true;});window.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0;if(e.key==='Shift')input.run=false;});
 const cv=$('gl'),pts={};let pinch=0,moved=0,down=null;
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts[e.pointerId]={x:e.clientX,y:e.clientY};moved=0;down={x:e.clientX,y:e.clientY,t:performance.now()};if(Object.keys(pts).length===2){const a=Object.values(pts);pinch=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);}});
 cv.addEventListener('pointermove',e=>{const p=pts[e.pointerId];if(!p||!G.world)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);const n=Object.keys(pts).length,c=G.world.camS;
  if(n===2){const a=Object.values(pts),d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);c.dist=Math.max(3.5,Math.min(60,c.dist*(pinch/Math.max(10,d))));pinch=d;}else if(c.mode!==3){c.yaw-=dx*.006;if(c.mode===0||c.mode===1)c.pitch=Math.max(.12,Math.min(1.35,c.pitch+dy*.004));}});
 const end=e=>{const p=pts[e.pointerId];delete pts[e.pointerId];if(p&&moved<9&&down&&!G.paused&&G.world){const h=G.world.raycast(e.clientX,e.clientY);if(h&&h.plot!==undefined)useTool(h.plot);else if(h&&h.bld)useBld(h.bld);}};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',e=>{delete pts[e.pointerId];});
 cv.addEventListener('wheel',e=>{const c=G.world.camS;c.dist=Math.max(3.5,Math.min(60,c.dist*(e.deltaY>0?1.1:.9)));e.preventDefault();},{passive:false});
 document.body.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(t&&!t.closest('#mainmenu')||t&&t.closest('#mainmenu')){onAct(t.dataset.a,t.dataset.v);}});
 document.body.addEventListener('input',e=>{const r=e.target.dataset;if(r.r){G.settings[r.r]=+e.target.value;saveSettings();}if(r.s==='q'){U.cat().q=e.target.value;U.cat().page=0;clearTimeout(G.qt);G.qt=setTimeout(()=>{G.keepScroll=0;U.render();const i=document.querySelector('.srch');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length);}},250);}});
 document.body.addEventListener('change',e=>{const k=e.target.dataset.s;if(!k||k==='q')return;if(k==='dest'){G.dest=e.target.value;U.reopen();return;}U.cat()[k]=e.target.value;U.cat().page=0;U.reopen();});}
// ---------------------------------------------------------------- loop
let last=performance.now(),acc=0,uiT=0,prevDay=0;
function frame(now){requestAnimationFrame(frame);const w=G.world;if(!w||!G.s)return;let dt=(now-last)/1000;if(dt<w.minDt-.002)return;last=now;dt=Math.min(.1,dt);const s=G.s;
 if(!G.menu){input.x=input.x||0;if(keys.a||keys.arrowleft)input.x=-1;else if(keys.d||keys.arrowright)input.x=1;else if(!document.querySelector('#joy.active')&&Math.abs(input.x)===1)input.x=0;if(keys.w||keys.arrowup)input.y=-1;else if(keys.s||keys.arrowdown)input.y=1;else if(Math.abs(input.y)===1)input.y=0;}
 if(!G.paused){const d=S.advance(s,dt);if(d>0){prevDay=s.day;const wx=s.wx[s.region]||S.genWeather(s.region,s.day);s.wx[s.region]=wx;w.weather=wx;w.season=S.calendar(s).season;refreshPlots();G.autosave();if(s.flash){const m=MISSIONS.find(x=>x.id===s.flash);U.toast('🎯 '+T('مأموریت کامل شد: ','Mission complete: ')+(m?m[G.lang]||m.en:''));G.sfx('harvest');s.flash=null;}}}
 w.hour=s.hour;w.update(G.paused&&!G.menu?0:dt,G.paused?{x:0,y:0}:input,s);
 uiT+=dt;if(uiT>.5){uiT=0;if(!G.menu){if(!G.paused)refreshPlots();U.hud();}}if(!G.menu)U.labels();
 const R=REGION_BY_ID[s.region],P=w.player,barn=BLD.barn;G.audio.update(dt,{day:s.hour>6&&s.hour<19,weather:(w.weather&&w.weather.kind)||'clear',windy:R.vis.wind||R.wind>.6,water:!!R.vis.water,machine:performance.now()<G.machineUntil,nearBarn:Math.hypot(P.x-barn[0],P.z-barn[1])<22});}
// ---------------------------------------------------------------- boot
async function boot(){loadSettings();document.documentElement.dir=G.lang==='fa'?'rtl':'ltr';
 B.step('loading crop database');const all=[];for(let i=0;i<FILES.length;i++){B.step('crops '+(i+1)+'/'+FILES.length);const r=await fetch(BASE+'data/crops/'+FILES[i]+'.json');if(!r.ok)throw new Error('HTTP '+r.status+' '+FILES[i]);all.push(...await r.json());await sleep(0);}
 S.setCrops(all);window.__crops=id=>S.crop(id);B.step('creating 3D world');await sleep(30);
 G.world=new World($('gl'),{profile:G.settings.profile,base:BASE,preserve:/preserve/.test(location.search)});G.audio=createAudio(BASE,G);G.sfx=k=>G.audio.sfx(k);
 G.settings.fps=G.world.prof.fps;if(G.settings.fps&&G.settings.profile)G.world.minDt=1/G.settings.fps;
 B.step('preparing game');await sleep(30);G.s=S.newGame({lang:G.lang});applyRegion();setupInput();window.addEventListener('resize',()=>G.world.resize());
 window.addEventListener('pagehide',()=>{G.autosave();G.audio.pause(true);});document.addEventListener('visibilitychange',()=>{if(document.hidden){G.autosave();G.audio.pause(true);}else{G.audio.pause(false);last=performance.now();}});
 window.__ic={back(){if(G.loading)return 'busy';if(G.menu){if(G.panel){U.back();return 'menu';}if($('mmModes').classList.contains('show')){$('mmModes').classList.remove('show');return 'menu';}return 'exit';}if(G.panel){if(G.panel.id==='menu'){U.close();return 'game';}U.back();return 'menu';}U.open('menu');return 'game';}};
 showMainMenu();G.loading=false;B.done();requestAnimationFrame(frame);}
boot().catch(e=>{B.fail('boot',e);});
Object.assign(window.__fw,{U,world:()=>G.world,startGame,onAct,refreshPlots,useTool,applyRegion});
