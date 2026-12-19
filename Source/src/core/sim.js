import {clamp,lerp,mulberry,hash} from './rng.js';
import {REGIONS,REGION_BY_ID} from './regions.js';
import {YEAR,SEASON_LEN,seasonOf,meanTemp,tempFactor,phFactor,ecFactor} from './model.js';
import {PEST_BY_ID,SOIL_PROPS,POOL} from './catalog.js';
import {AREA_HA,TOOLS,MACHINES,HARVEST_HAND,FERT,DOSE_KG,SPRAYS,IRRIG,GH,ANIMALS,BUILDINGS,RECIPES,LEVELS,MISSIONS,WORKER} from './tables.js';
export const COLS=6,ROWS=4,NPLOTS=COLS*ROWS;
let CROPS={},CROP_LIST=[];
export function setCrops(list){CROP_LIST=list;CROPS={};for(const r of list)CROPS[r.id]=r;}
export const crop=id=>CROPS[id];export const cropList=()=>CROP_LIST;
export const T2=(o,l)=>o&&typeof o==='object'?(o[l]||o.en||o.fa):o;
const cpCache={};
export function cp(id){let c=cpCache[id];if(c)return c;const r=CROPS[id];if(!r)return null;let acc=0;const st=[];for(const s of r.stages){if(s.d>0){acc+=s.d;st.push({k:s.k,end:acc,kc:s.kc});}}
 c=cpCache[id]={r,tm:r.climate.tmin,to:r.climate.topt,tx:r.climate.tmax,fr:r.climate.frost,dr:r.climate.drought,sa:r.soil.ecTolerance,ph:r.soil.ph,dn:r.soil.drainageNeed,w:r.water.needMmDay,npk:[r.nutrition.Nkg,r.nutrition.Pkg,r.nutrition.Kkg],total:acc,st,life:r.type.life,tree:r.type.morph==='tree'||r.type.morph==='palm'||r.type.morph==='vine',
  perennial:r.cycle.perennial,juv:r.cycle.juvenileYears,hv:r.cycle.harvestsPerYear,yrs:r.cycle.lifespanYears,yl:r.harvest.yieldTHa,tool:r.harvest.tool,win:r.harvest.windowDays,chill:r.climate.chillHours,paddy:r.type.morph==='paddy',meth:r.sowing.method,morph:r.type.morph,price:r.economy.basePricePerKg,stor:r.harvest.shelfDays};return c;}
export const lotUnits=r=>r.sowing.ratePerHa*AREA_HA;
export const lotCost=(r,d=1)=>+(r.economy.seedPrice*lotUnits(r)*d).toFixed(2);
// ---------------------------------------------------------------- weather
export function genWeather(rg,day){
 const R=typeof rg==='string'?REGION_BY_ID[rg]:rg;const rng=mulberry((hash(R.id)^Math.imul(day+1,2654435761))>>>0);const s=seasonOf(day);
 let base=meanTemp(R,day);const anom=(rng()+rng()+rng()-1.5)*5;let temp=base+anom;let hi=temp+R.dT/2+rng()*2,lo=temp-R.dT/2-rng()*2;
 let pr=Math.min(.6,R.rain[s]/90/9);if(R.drought>.4&&s===1&&rng()<.3)pr*=.2;
 let rain=rng()<pr?2+rng()*rng()*45:0;const wind=clamp(R.wind*(.4+rng()),0,1);let kind='clear';
 if(rng()<.18+(R.hum-50)/250)kind='cloud';if(rain>0)kind='rain';if(rain>28||(rain>5&&wind>.8))kind='storm';
 let snow=false;if(rain>0&&temp<1.5){snow=true;kind='snow';}
 if(!rain&&R.hum>78&&rng()<.12)kind='fog';
 if(kind==='clear'&&wind>.75)kind='wind';
 if(s===1&&rng()<.02*(R.drought+.2)){hi+=4;temp+=4;}
 if(s===3&&R.frost>.2&&rng()<.04*R.frost){lo-=6;temp-=3;}
 const flood=rain>38&&['valley','swamp','tropical','coastal'].includes(R.id);
 return {temp:+temp.toFixed(1),hi:+hi.toFixed(1),lo:+lo.toFixed(1),rain:+rain.toFixed(1),snow,kind,wind:+wind.toFixed(2),hum:R.hum+(kind==='rain'||kind==='storm'?10:0),sun:kind==='clear'||kind==='wind'?R.sun:R.sun*.55,flood};
}
// ---------------------------------------------------------------- state
export function newPlot(R,i,rng){const sp=SOIL_PROPS[R.soil]||SOIL_PROPS.loam;const f=sp.fert;
 return {soil:{type:R.soil,ph:+(R.ph+(rng()-.5)*.5).toFixed(2),ec:+Math.max(.1,R.ec*(.8+rng()*.4)).toFixed(2),om:+(sp.om*(.8+rng()*.4)).toFixed(2),N:Math.round(40+55*f*(.7+rng()*.6)),P:Math.round(18+30*f*(.7+rng()*.6)),K:Math.round(80+110*f*(.7+rng()*.6)),m:.35,micro:.7},
  stones:+(rng()*.8).toFixed(2),slope:+(rng()*.5).toFixed(2),till:0,weed:.1,crop:null,pest:null,dis:null,irr:'none',gh:0,lab:null,owned:false,rented:0};}
export function newRegionState(R,seed){const rng=mulberry(hash(R.id+seed));return {bought:false,plots:Array.from({length:NPLOTS},(_,i)=>newPlot(R,i,rng)),bld:{},animals:{},jobs:[],workers:[],pump:0,tank:0,fuelUsed:0};}
export function newGame(o={}){
 const seed=o.seed||12345,lang=o.lang||'fa',mode=o.mode||'story';const s={v:1,seed,lang,mode,day:0,hour:7,speed:1,money:mode==='free'?60000:mode==='pro'?25000:mode==='challenge'?2500:mode==='academy'?15000:5000,xp:0,level:0,energy:100,region:'plain',
  inv:{},invQ:{},machines:{},counters:{},done:{},regions:{},market:{mult:{}},wx:{},contracts:[],academy:{done:{},score:0,lab:0},favs:[],log:[],stats:{income:0,expense:0},wearer:0};
 for(const R of REGIONS)s.regions[R.id]=newRegionState(R,seed);
 const g=s.regions.plain;g.bought=true;for(const i of [0,1,6,7])g.plots[i].owned=true;s.counters.regions=1;
 s.inv['s:FW-GRN-0001']=2;s.inv['f:compost']=24;s.inv['f:urea']=8;s.invQ['s:FW-GRN-0001']=1;
 s.wx.plain=genWeather('plain',0);repair(s);return s;}
export const reg=(s,id)=>s.regions[id||s.region];
export const calendar=s=>({year:Math.floor(s.day/YEAR)+1,doy:s.day%YEAR,season:seasonOf(s.day),dom:(s.day%SEASON_LEN)+1});
const log=(s,fa,en)=>{s.log.unshift({d:s.day,fa,en});if(s.log.length>40)s.log.length=40;};
export const toast=[];function say(fa,en,ok=true){return {ok,fa,en};}
const ev=(s,k,n=1)=>{s.counters[k]=(s.counters[k]||0)+n;};
const addMoney=(s,v,reason)=>{s.money=+(s.money+v).toFixed(2);if(v>0)s.stats.income+=v;else s.stats.expense-=v;};
export function spend(s,v){if(s.money<v)return false;addMoney(s,-v);return true;}
export function addXp(s,n){s.xp+=n;while(s.level<LEVELS.length-1&&s.xp>=LEVELS[s.level+1].xp){s.level++;log(s,'ارتقا به سطح: '+LEVELS[s.level].fa,'Level up: '+LEVELS[s.level].en);}}
// ---------------------------------------------------------------- inventory
export function invAdd(s,key,q,qual){if(q<=0)return;const old=s.inv[key]||0,oq=s.invQ[key]??1;s.inv[key]=+(old+q).toFixed(3);if(qual!=null)s.invQ[key]=+((oq*old+qual*q)/(old+q)).toFixed(3);}
export function invTake(s,key,q){if((s.inv[key]||0)<q-1e-9)return false;s.inv[key]=+((s.inv[key])-q).toFixed(3);if(s.inv[key]<=1e-6){delete s.inv[key];delete s.invQ[key];}return true;}
export const have=(s,k)=>s.inv[k]||0;
export function buySeed(s,id,lots=1){const r=CROPS[id];if(!r)return say('محصول نامعتبر','Invalid crop',false);const c=lotCost(r)*lots;if(!spend(s,c))return say('پول کافی نیست','Not enough money',false);invAdd(s,'s:'+id,lots,1);return say('بذر خریداری شد','Seeds purchased');}
export function buyItem(s,key,q){const f=key.startsWith('f:')?FERT[key.slice(2)]:key.startsWith('p:')?SPRAYS[key.slice(2)]:key==='feed'?{price:.3}:null;if(!f)return say('کالا نامعتبر','Invalid item',false);const c=f.price*q;if(!spend(s,c))return say('پول کافی نیست','Not enough money',false);invAdd(s,key,q,1);return say('خرید انجام شد','Purchased');}
// ---------------------------------------------------------------- plots, land
const price0=R=>R.land;
export function landPrice(s,rid){const g=s.regions[rid],R=REGION_BY_ID[rid];const n=g.plots.filter(p=>p.owned).length;return Math.round(price0(R)*(1+.04*n));}
export function buyLand(s,rid,i){const g=s.regions[rid],R=REGION_BY_ID[rid],p=g.plots[i];if(!p||p.owned)return say('قابل خرید نیست','Not available',false);
 if(!g.bought){const c=R.land*4;const ok=[0,1,6,7];if(!ok.includes(i))return say('اول مزرعهٔ اولیهٔ منطقه را بخرید','Buy the starter farm of this region first',false);}
 const c=landPrice(s,rid);if(!spend(s,c))return say('پول کافی نیست','Not enough money',false);p.owned=true;g.bought=true;ev(s,'landbought');s.counters.regions=REGIONS.filter(r=>s.regions[r.id].bought).length;addXp(s,5);return say('زمین خریداری شد','Land purchased');}
export function buyFarm(s,rid){const g=s.regions[rid],R=REGION_BY_ID[rid];if(g.bought)return say('این منطقه را دارید','Already yours',false);const c=R.land*4;if(!spend(s,c))return say(`برای مزرعهٔ اولیه ${c}$ لازم است`,`Starter farm costs $${c}`,false);g.bought=true;for(const i of [0,1,6,7])g.plots[i].owned=true;ev(s,'landbought',4);s.counters.regions=REGIONS.filter(r=>s.regions[r.id].bought).length;addXp(s,40);log(s,'مزرعهٔ جدید در '+R.fa,'New farm in '+R.en);return say('مزرعهٔ جدید تأسیس شد','New farm founded');}
export function sellLand(s,rid,i){const g=s.regions[rid],p=g.plots[i];if(!p.owned||p.crop||p.gh||p.irr!=='none')return say('زمین باید خالی و بدون تأسیسات باشد','Plot must be empty with no installations',false);if(g.plots.filter(q=>q.owned).length<=1)return say('آخرین قطعه را نمی‌توان فروخت','Cannot sell the last plot',false);p.owned=false;addMoney(s,Math.round(landPrice(s,rid)*.7));return say('زمین فروخته شد','Land sold');}
export function rentLand(s,rid,i){const g=s.regions[rid],p=g.plots[i];if(p.owned)return say('','',false);const c=Math.round(landPrice(s,rid)*.08);if(!spend(s,c))return say('پول کافی نیست','Not enough money',false);p.owned=true;p.rented=s.day+30;g.bought=true;return say(`اجاره ۳۰ روزه (${c}$)`,`Rented 30 days ($${c})`);}
// ---------------------------------------------------------------- environment helpers
export function ghCtl(p){return GH[p.gh||0].ctrl;}
export function effTemps(p,wx){const c=ghCtl(p);if(!c)return [wx.temp,wx.lo,wx.hi];const tgt=22;return [lerp(wx.temp,tgt,c),lerp(wx.lo,Math.max(wx.lo,tgt-6),c),lerp(wx.hi,Math.min(wx.hi,tgt+8),c)];}
const cap=p=>(SOIL_PROPS[p.soil.type]||SOIL_PROPS.loam).awc*700*(p.soil.om>5?1.1:1);
function et0(R,wx,T){return clamp((1.5+.18*T)*wx.sun*(1+wx.wind*.3)*(1-wx.hum/250),.3,10);}
export function stageOf(c,prog){for(const s of c.st)if(prog<s.end)return s;return c.st[c.st.length-1]||{k:'ripen',kc:.6,end:1};}
export function growthFrac(cr,c){return clamp(cr.prog/c.total,0,1);}
export function plantAgeFactor(cr,c){if(!c.perennial)return 1;const y=cr.age/YEAR;if(y<c.juv)return 0;return clamp(.4+(y-c.juv)*.3,.4,1)*(y>c.yrs?clamp(1-(y-c.yrs)*.1,.3,1):1);}
// ---------------------------------------------------------------- actions
function plotAt(s,rid,i){const g=s.regions[rid||s.region];const p=g&&g.plots[i];return p&&p.owned?p:null;}
function eng(s,n){if(s.energy<n)return false;s.energy-=n;return true;}
function machineFor(s,task,c,sowKind){ // best owned machine that can do the task
 for(const [id,m] of Object.entries(MACHINES)){if(m.task!==task&&m.also!==task)continue;const st=s.machines[id];if(!st||st.cond<=0)continue;if(m.needs&&!(s.machines[m.needs]&&s.machines[m.needs].cond>0))continue;
  if(task==='harvest'&&c&&m.tool!==c.tool)continue;if(task==='sow'&&m.only&&!m.only.includes(sowKind))continue;return id;}return null;}
function targets(s,rid,i,task,c,kind){const mid=machineFor(s,task,c,kind);const g=s.regions[rid];if(!mid)return {mid:null,list:[i]};const w=MACHINES[mid].width||1;const row=Math.floor(i/COLS),list=[];for(let k=0;k<w;k++){const j=i+k;if(Math.floor(j/COLS)===row&&g.plots[j]&&g.plots[j].owned)list.push(j);}return {mid,list};}
function useMachine(s,mid,n){const m=MACHINES[mid],st=s.machines[mid];const fuel=m.fuel*n;if(!spend(s,fuel*1.1))return false;st.cond=clamp(st.cond-m.wear*n,0,100);if(m.needs){const t=s.machines[m.needs];t.cond=clamp(t.cond-.15*n,0,100);}return true;}
export function buyMachine(s,id){const m=MACHINES[id];if(!m)return say('','',false);if(s.machines[id]){return say('این ماشین را دارید','Already owned',false);}if(m.needs&&!s.machines[m.needs])return say('ابتدا تراکتور بخرید','Buy a tractor first',false);if(!spend(s,m.price))return say('پول کافی نیست','Not enough money',false);s.machines[id]={cond:100,bought:s.day};if(id==='tractor')ev(s,'tractor');if(id==='pump')reg(s).pump=1;addXp(s,Math.round(m.price/200));return say('خرید شد','Purchased');}
export function repairMachine(s,id){const m=MACHINES[id],st=s.machines[id];if(!st)return say('','',false);const c=Math.round(m.price*.15*(1-st.cond/100)+10);if(!spend(s,c))return say('پول کافی نیست','Not enough money',false);st.cond=100;return say('تعمیر شد','Repaired');}
export function act(s,task,i,opt={}){
 const rid=opt.region||s.region,g=s.regions[rid],p0=plotAt(s,rid,i);if(!p0)return say('این زمین مال شما نیست','This land is not yours',false);const A={ok:true};
 const R=REGION_BY_ID[rid];const c0=p0.crop?cp(p0.crop.id):null;
 let kind=null;if(task==='sow'){const r=CROPS[opt.crop];if(!r)return say('محصولی انتخاب نشده','No crop selected',false);kind=r.sowing.method;}
 const {mid,list}=targets(s,rid,i,task==='cull'?'none':task,c0,kind);let done=0,msgs=[];
 const per={cull:5,till:8,clear:10,level:9,sow:4,water:3,fert:3,spray:3,weed:4,prune:5,graft:6,harvest:5}[task]||3;
 for(const j of list){const p=g.plots[j];const e=mid?1:(task==='harvest'&&c0&&HARVEST_HAND[c0.tool]<1?per*1.8:per);if(!eng(s,e)){msgs.push(say('انرژی کافی نیست؛ استراحت کنید','Not enough energy — rest',false));break;}
  const r=doTask(s,rid,R,p,task,opt,j);if(r.ok){done++;}msgs.push(r);if(!r.ok){s.energy+=e;if(!mid)break;}}
 if(mid&&done>0&&!useMachine(s,mid,done))msgs.push(say('سوخت/هزینه کافی نیست','Cannot afford fuel',false));
 const last=msgs[msgs.length-1]||say('','',false);if(done>1)return {ok:true,fa:`${done} قطعه با ${MACHINES[mid].fa}`,en:`${done} plots with ${MACHINES[mid].en}`,n:done,plots:list};return Object.assign({plots:list,n:done},last);}
function doTask(s,rid,R,p,task,o,j){
 const cr=p.crop;
 switch(task){
 case 'clear':if(p.stones<.05)return say('سنگی نیست','No stones',false);if(cr)return say('زمین کاشته است','Plot is planted',false);p.stones=0;addXp(s,1);return say('سنگ‌ها جمع شد','Stones cleared');
 case 'level':if(cr)return say('زمین کاشته است','Plot is planted',false);if(p.slope<.05)return say('زمین تراز است','Already level',false);p.slope=Math.max(0,p.slope-.5);return say('زمین تسطیح شد','Land levelled');
 case 'till':if(cr&&!o.force)return say('اول محصول را برداشت کنید','Harvest first',false);p.till=1;p.weed=Math.max(0,p.weed-.6);p.soil.m=Math.min(p.soil.m,.6);return say('خاک‌ورزی شد','Soil tilled');
 case 'sow':{const r=CROPS[o.crop];if(cr)return say('قبلاً کاشته شده','Already planted',false);if(p.till<.4)return say('اول زمین را شخم بزنید','Till the soil first',false);if(p.stones>.6)return say('زمین سنگلاخی است؛ سنگ جمع کنید','Too stony — clear stones',false);
  const key='s:'+r.id;const d=o.dens||1;if(!invTake(s,key,d)){return say('بذر/نهال ندارید؛ از فروشگاه بخرید','No seed/sapling — buy from the shop',false);}
  const c=cp(r.id);p.crop={id:r.id,prog:0,age:0,acc:0,n:0,health:1,dens:d,sowDay:s.day,chill:0,ready:false,over:0,cycle:0,hcount:0,hyear:-1,pruned:0,floweredLoss:0,graft:0,loss:0};
  if(c.tree&&c.juv>0&&r.sowing.method==='sapling')p.crop.age=0;p.till=Math.min(p.till,.7);ev(s,'sown');if(c.tree)ev(s,'trees');addXp(s,3);return say('کاشته شد','Planted');}
 case 'water':{if(!cr&&!o.any)return say('چیزی کاشته نشده','Nothing planted',false);const mm=o.mm||12;const cost=mm*.4*(R.wprice);if(!spend(s,cost))return say('پول آب ندارید','Cannot pay for water',false);p.soil.m=Math.min(1.1,p.soil.m+mm/cap(p));return say('آبیاری شد','Watered');}
 case 'fert':{const k=o.fert;const f=FERT[k];if(!f)return say('کود نامعتبر','Invalid fertilizer',false);const key='f:'+k;if(!invTake(s,key,DOSE_KG)){if(!(o.auto)){const c=f.price*DOSE_KG;if(!spend(s,c))return say('پول/کود ندارید','No fertilizer/money',false);}else return say('','',false);}
  const sl=p.soil,kgha=DOSE_KG/AREA_HA;sl.N+=kgha*f.N/100;sl.P+=kgha*f.P/100;sl.K+=kgha*f.K/100;sl.om=Math.min(12,sl.om+f.om*kgha/1000*.35);sl.ph=clamp(sl.ph+(f.ph||0)*DOSE_KG/2,3.5,9.5);if(f.ec)sl.ec=Math.max(.1,sl.ec+f.ec*DOSE_KG/4);if(f.micro)sl.micro=Math.min(1,sl.micro+.3);
  if(sl.N>300||sl.P>180||sl.K>420){if(cr)cr.health=Math.max(.2,cr.health-.12);sl.ec+=.3;}
  ev(s,'amended');addXp(s,1);return say('کود/اصلاح‌کننده داده شد','Fertilizer applied');}
 case 'spray':{const k=o.spray,sp=SPRAYS[k];if(!sp)return say('','',false);const key='p:'+k;if(!invTake(s,key,1)){if(!spend(s,sp.price))return say('پول ندارید','No money',false);}
  let used=false;const ghc=1;
  if(sp.cat==='herbicide'){if(p.weed>.05){p.weed*=1-sp.eff;used=true;if(cr&&!cr.sensitive)cr.health=Math.max(.3,cr.health-.02);}}
  for(const slot of ['pest','dis']){const x=p[slot];if(x){const pt=PEST_BY_ID[x.t];if(pt.ctrl.includes(sp.cat)){x.sev*=1-sp.eff;used=true;ev(s,'treated');if(x.sev<.04)p[slot]=null;}}}
  return used?say('اثر سم‌پاشی دیده شد','Treatment applied'):say('این سم برای مشکل فعلی مؤثر نبود','Treatment had no effect on the current problem',false);}
 case 'cull':{let used=false;for(const slot of ['pest','dis']){const x=p[slot];if(x&&PEST_BY_ID[x.t].ctrl.includes('cultural')){x.sev*=.35;if(x.sev<.05)p[slot]=null;used=true;ev(s,'treated');}}if(!used)return say('بیماری قابل حذف دستی ندارد','Nothing to remove by hand',false);if(cr)cr.loss=Math.min(1,cr.loss+.04);return say('بوته‌های آلوده حذف شدند (−۴٪ عملکرد)','Infected plants removed (−4% yield)');}
 case 'weed':if(p.weed<.05)return say('علف هرز ندارد','No weeds',false);p.weed=Math.max(0,p.weed-.7);return say('وجین شد','Weeded');
 case 'prune':{if(!cr)return say('','',false);const c=cp(cr.id);if(!c.tree)return say('فقط برای درخت','Trees only',false);cr.pruned=1;addXp(s,2);return say('هرس شد (+عملکرد)','Pruned (+yield)');}
 case 'graft':{if(!cr)return say('','',false);const c=cp(cr.id);if(!c.tree||cr.graft)return say('قابل پیوند نیست','Cannot graft',false);if(!spend(s,25))return say('پول ندارید','No money',false);cr.graft=1;cr.age+=YEAR*.5*(c.juv>0?1:0);return say('پیوند خورد (باردهی زودتر)','Grafted (earlier bearing)');}
 case 'harvest':return harvestPlot(s,rid,p,o);
 }
 return say('','',false);}
function harvestPlot(s,rid,p,o){const cr=p.crop;if(!cr)return say('چیزی برای برداشت نیست','Nothing to harvest',false);const c=cp(cr.id);if(!cr.ready)return say('هنوز آماده نیست','Not ready yet',false);
 const mid=machineFor(s,'harvest',c);const eff=mid?1:HARVEST_HAND[c.tool];const ghb=GH[p.gh||0].bonus;
 const stress=cr.n?cr.acc/cr.n:.7;const dens=cr.dens<1?Math.pow(cr.dens,.8):1+.08*(cr.dens-1);
 const age=plantAgeFactor(cr,c);const prune=cr.pruned?1.08:1;const chill=c.chill>0?clamp(((cr.chillUsed??cr.chill)||0)/(c.chill*.7),.35,1):1;
 let q=clamp(.45+.55*stress*cr.health-cr.over*.02-(cr.loss*.1),.1,1);
 let kg=c.yl*1000*AREA_HA*stress*cr.health*dens*age*prune*chill*(1-cr.floweredLoss)*eff*ghb*(1-cr.loss*.2);if(p.stones>.3)kg*=1-p.stones*.15;if(p.slope>.3)kg*=1-p.slope*.1;
 kg=Math.max(0,kg);if(!mid&&(c.tool==='hand'||c.tool==='shears'))addMoney(s,-kg*.08);invAdd(s,'c:'+cr.id,kg,q);ev(s,'harvested');if(q>=.85)ev(s,'hq');addXp(s,Math.round(2+kg/60));
 p.soil.om=Math.min(12,p.soil.om+.05);
 if(c.perennial){cr.hcount++;cr.hyear=Math.floor(s.day/YEAR);cr.ready=false;cr.cycle=cr.cycle+1;cr.prog=0;cr.over=0;cr.acc=0;cr.n=0;cr.pruned=0;cr.floweredLoss=0;cr.loss=0;if(c.tree)cr.prog=0;}else{p.crop=null;p.till=.5;}
 return {ok:true,fa:`${Math.round(kg)} کیلوگرم برداشت شد (کیفیت ${Math.round(q*100)}٪)`,en:`Harvested ${Math.round(kg)} kg (quality ${Math.round(q*100)}%)`,kg,q};}
export function setIrrig(s,rid,i,type){const g=s.regions[rid],p=g.plots[i];if(!p||!p.owned)return say('','',false);const sys=IRRIG[type];if(sys.pump&&!g.pump)return say('پمپ آب لازم است (فروشگاه ماشین‌آلات)','A water pump is required (machinery shop)',false);if(!spend(s,sys.price))return say('پول کافی نیست','Not enough money',false);p.irr=type;addXp(s,2);return say('سیستم آبیاری نصب شد','Irrigation installed');}
export function buildGh(s,rid,i){const g=s.regions[rid],p=g.plots[i];if(!p||!p.owned)return say('','',false);const n=(p.gh||0)+1;if(n>=GH.length)return say('حداکثر سطح','Max level',false);if(!spend(s,GH[n].price))return say('پول کافی نیست','Not enough money',false);p.gh=n;if(n===1)ev(s,'greenhouse');if(GH[n].hydro)p.soil.type='organic';addXp(s,15);return say('گلخانه ارتقا یافت','Greenhouse built');}
export function buildBld(s,rid,b){const g=s.regions[rid],d=BUILDINGS[b];if(!d||g.bld[b])return say('قبلاً ساخته شده','Already built',false);if(!spend(s,d.price))return say('پول کافی نیست','Not enough money',false);g.bld[b]=1;if(RECIPES.some(r=>r.b===b))ev(s,'factory');addXp(s,20);return say('ساخته شد','Built');}
export function buyTank(s,rid){const g=s.regions[rid];if(g.tank)return say('','',false);if(!spend(s,800))return say('پول کافی نیست','Not enough money',false);g.tank=1;return say('مخزن آب نصب شد (آب ۲۰٪ ارزان‌تر)','Water tank installed (−20% water cost)');}
// ---------------------------------------------------------------- lab / advice
export function labTest(s,rid,i,kind){const p=plotAt(s,rid,i);if(!p)return say('','',false);const price=kind==='quick'?6:25;if(!spend(s,price))return say('پول کافی نیست','Not enough money',false);const n=kind==='quick'?.12:.02,rn=mulberry(hash('lab'+s.day+i));const J=v=>+(v*(1+(rn()-.5)*2*n)).toFixed(2);const sl=p.soil;
 p.lab={day:s.day,kind,ph:J(sl.ph),ec:J(sl.ec),om:J(sl.om),N:Math.round(J(sl.N)),P:Math.round(J(sl.P)),K:Math.round(J(sl.K)),m:J(sl.m),tex:sl.type,drain:(SOIL_PROPS[sl.type]||{}).drain};s.academy.lab++;ev(s,'labtests');addXp(s,3);return say('نتیجهٔ آزمایش ثبت شد','Test result recorded');}
export function advice(s,rid,i,cropId){const p=plotAt(s,rid,i);if(!p)return [];const out=[],A=(fa,en)=>out.push({fa,en});if(!p.lab)return [{fa:'برای توصیهٔ دقیق، آزمایش خاک انجام دهید.',en:'Run a soil test for precise recommendations.'}];
 const L=p.lab,c=cropId?cp(cropId):(p.crop?cp(p.crop.id):null);if(!c){A('محصولی انتخاب کنید تا توصیه مخصوص آن را بدهم.','Pick a crop and I will tailor the advice.');return out;}
 const old=s.day-L.day;if(old>60)A('نتیجهٔ آزمایش قدیمی است؛ دوباره آزمایش کنید.','Test result is old — retest.');
 if(L.ph<c.ph[0]-.2)A(`pH پایین است (${L.ph}). آهک بدهید.`,`pH is low (${L.ph}). Apply lime.`);else if(L.ph>c.ph[1]+.2)A(`pH بالاست (${L.ph}). گوگرد یا کود اسیدی بدهید.`,`pH is high (${L.ph}). Apply sulfur.`);
 if(L.ec>c.sa+.3)A(`شوری زیاد است (EC ${L.ec}). آبشویی با آبیاری سنگین و گچ.`,`Salinity is high (EC ${L.ec}). Leach with heavy irrigation and gypsum.`);
 const need=c.npk,haveN=L.N,haveP=L.P,haveK=L.K;if(haveN<need[0]*.5)A(`نیتروژن کم است (${haveN}). کود اوره/کمپوست.`,`Nitrogen is low (${haveN}). Urea/compost.`);if(haveP<need[1]*.4)A(`فسفر کم است (${haveP}). سوپرفسفات.`,`Phosphorus is low (${haveP}). Superphosphate.`);if(haveK<need[2]*.5)A(`پتاسیم کم است (${haveK}). سولفات پتاسیم.`,`Potassium is low (${haveK}). Potassium sulfate.`);
 if(L.om<1.5)A('مواد آلی کم است؛ کمپوست یا کود دامی اضافه کنید.','Low organic matter — add compost or manure.');
 if(c.dn>.6&&(L.drain||1)<.4)A('زهکشی ضعیف برای این محصول؛ محصول دیگری انتخاب یا زمین را تسطیح کنید.','Poor drainage for this crop — pick another crop or level the land.');
 if(!out.length)A('خاک برای این محصول مناسب است.','Soil is suitable for this crop.');return out;}
// ---------------------------------------------------------------- daily simulation
function growPlot(s,rid,R,p,wx,rng){
 const sl=p.soil,cr=p.crop,gc=ghCtl(p);const [T,Tn,Th]=effTemps(p,wx);const rainIn=gc?0:wx.rain;
 // soil water
 const C=cap(p);const E=et0(R,wx,T);let dm=0;sl.m=clamp(sl.m,0,1.2);
 sl.m+=rainIn/C;const sp=SOIL_PROPS[sl.type]||SOIL_PROPS.loam;if(sl.m>1){const drain=(sl.m-1)*sp.drain;sl.m-=Math.min(drain+.05,sl.m-1);}
 if(!cr){sl.m=Math.max(.05,sl.m-E*.25/C);if(sl.m>1.05&&p.till>0)p.till=Math.max(0,p.till-.1);
  p.till=Math.max(0,p.till-.004-(rainIn>20?.08:0));p.weed=Math.min(1,p.weed+.012+(rainIn>3?.01:0));
  sl.N+=sl.om*.12;sl.N=Math.min(sl.N,260);sl.ec+=(R.ec*.9-sl.ec)*.02;return;}
 const c=cp(cr.id);cr.age++;const stg=stageOf(c,cr.prog);
 sl.ec+=(R.ec*.9-sl.ec)*(rainIn>10?.08:.01);if(sl.N>150)sl.N-=(sl.N-150)*.004;
 // irrigation (auto)
 if(p.irr!=='none'||GH[p.gh||0].auto){const sys=IRRIG[p.irr==='none'?'drip':p.irr];if(sl.m<(p.irr==='smart'||GH[p.gh||0].auto?.55:.4)){const need=(.7-sl.m)*C;const mm=p.irr==='smart'||GH[p.gh||0].auto?need:Math.min(sys.mm||20,need);const applied=mm/sys.eff;const cost=applied*.4*R.wprice*(reg(s,rid).tank?.8:1);if(spend(s,cost)){sl.m=Math.min(1.05,sl.m+mm/C);}}}
 // transpiration
 const kc=stg.kc||.6;const demand=c.w*kc*(E/5)*(c.paddy?1:1);let supply=Math.min(demand,sl.m*C*.45);if(c.paddy){supply=demand;sl.m=Math.max(sl.m,.9);}sl.m=Math.max(0,sl.m-(supply+E*.12*(1-clamp(cr.prog/c.total,0,1)))/C);
 let ws=demand>0?supply/demand:1;ws=clamp(1-(1-ws)*(1-c.dr*.55),0,1);
 if(sl.m>1.02&&c.dn>.4&&!c.paddy)ws*=1-(c.dn*.25);
 if(p.soil.type==='organic'&&GH[p.gh||0].hydro)ws=Math.max(ws,.95);
 // temperature & extremes
 const tb=c.tree?c.to[0]-6:Math.max(c.tm,c.to[0]-12);let tf=tempFactor(T,{tm:tb,to:c.to,tx:c.tx});let dmg=0,dmgP=0;
 if(Tn<c.tm)dmg+=(1-c.fr)*.25+.05;if(Tn<-1&&(stg.k==='flower'||stg.k==='pollin'||stg.k==='set')&&c.tree)cr.floweredLoss=Math.min(.9,cr.floweredLoss+(1-c.fr)*.25);
 if(Th>c.tx&&!(c.perennial&&!c.tree))dmg+=.06*(Th-c.tx)/5;if(wx.flood&&!c.paddy&&!gc){dmg+=.12*c.dn;}if(wx.kind==='storm'&&c.tree&&!gc&&rng()<.04)cr.loss=Math.min(1,cr.loss+.1);
 // chill accumulation (dormancy)
 if(c.chill>0&&c.tree&&T<7.2&&T>-2)cr.chill+=24*clamp(1-Math.abs(T-3)/10,0.2,1)*.6;
 // nutrients
 const dailyF=c.total>0?1/c.total:.01;let nf=1;for(let k=0;k<3;k++){const key=['N','P','K'][k];const up=c.npk[k]*dailyF*(stg.kc||.6)*1.1*(cr.dens||1);const have=sl[key];if(have>=up){sl[key]=have-up;}else{sl[key]=0;nf=Math.min(nf,have/up);}}
 if(GH[p.gh||0].fert||GH[p.gh||0].hydro)nf=Math.max(nf,.92);nf=clamp(.15+.85*nf,0,1);if(sl.micro<.3)nf*=.9;sl.micro=Math.max(0,sl.micro-.001);
 const sf=phFactor(sl.ph,{ph:c.ph})*ecFactor(sl.ec,{sa:c.sa});const wf=1-.35*p.weed;
 // pests & disease onset
 const hum=wx.hum/100;const pressure=(1-ghcut(gc))*(.25+hum*.7+(wx.rain>0?.2:0));
 if(!p.pest&&rng()<.012*pressure*(c.tree?.8:1)){const pool=cropPests(c);const ins=pool.filter(id=>['insect','mite','nematode'].includes(PEST_BY_ID[id].kind));if(ins.length)p.pest={t:ins[Math.floor(rng()*ins.length)],sev:.06};}
 if(!p.dis&&rng()<.012*pressure*(hum>.7?1.6:.8)){const pool=cropPests(c);const ds=pool.filter(id=>['fungal','bacterial','viral'].includes(PEST_BY_ID[id].kind));if(ds.length)p.dis={t:ds[Math.floor(rng()*ds.length)],sev:.05};}
 for(const slot of ['pest','dis']){const x=p[slot];if(x){x.sev=Math.min(1,x.sev*(PEST_BY_ID[x.t].kind==='viral'?1.03:1.045)+.003);dmgP+=x.sev*.012;}}
 // progress
 const stress=Math.min(ws,nf,sf)*Math.min(1,wf+.2);const g=tf*Math.pow(Math.max(stress,.05),.7);
 const waiting=c.perennial&&!c.tree&&cr.hcount>=c.hv;
 if(c.perennial&&plantAgeFactor(cr,c)===0){cr.prog=0;}else if(!cr.ready&&!waiting){cr.prog+=(c.tree?Math.min(1.25,g*1.5):g)*(GH[p.gh||0].hydro?1.1:1);if(cr.age%2===0){cr.acc+=stress;cr.n++;}}
 cr.health=clamp(cr.health-dmg-(cr.health>.25?Math.min(dmgP,cr.health-.25):0)+(dmg+dmgP===0&&cr.health<1?.004:0),0,1);
 if(c.tree&&hum>.85&&gc===0&&rng()<.002)cr.health=Math.max(.2,cr.health-.05);
 if(cr.prog>=c.total&&!cr.ready){cr.ready=true;cr.prog=c.total;}
 if(cr.ready){cr.over++;if(cr.over>c.win*2){cr.health=Math.max(0,cr.health-.08);}}
 if(cr.health<=.02){ev(s,'cropdied');p.crop=null;p.pest=null;p.dis=null;p.till=.2;}
 else if(c.life!=='b'&&!c.perennial&&cr.ready&&cr.over>c.win*3){p.crop=null;p.till=.2;}
 else if(c.perennial&&c.tree&&cr.age>YEAR*c.yrs*1.4){p.crop=null;}
 // weeds & seasonal tree reset
 p.weed=Math.min(1,p.weed+.01*(1-Math.min(.8,cr.prog/c.total)));
}
const ghcut=c=>c*.5;
function cropPests(c){const pool=POOL[c.morph]||POOL.herb;return c.r.pests.ids&&c.r.pests.ids.length?c.r.pests.ids:pool.slice(0,4);}
function treeSeason(s,p,doy){const cr=p.crop;if(!cr||doy!==0)return;const c=cp(cr.id);if(!c.perennial)return;
 if(c.tree&&(c.chill>0||c.tm<-5)){cr.chillUsed=cr.chill;cr.chill=0;cr.prog=0;cr.ready=false;cr.over=0;cr.acc=0;cr.n=0;cr.floweredLoss=0;cr.loss=0;}else if(!c.tree)cr.hcount=0;}
export function bestSowDay(rec,R){const c=cp(rec.id);const tb=c.tree?c.to[0]-6:Math.max(c.tm,c.to[0]-12);const sc=[];let best=-1,bs=0;
 for(let d=0;d<YEAR;d+=3){let prog=0,ok=false,k=0;const need=c.perennial?Math.min(c.total,150):c.total;
  for(;k<need*3+30;k++){const T=meanTemp(R,d+k);const Tn=T-R.dT/2-R.frost*3;if(Tn<c.tm+.3&&!(c.fr>.6&&c.tm<-5)&&(c.life==='a'||k<20)){break;}prog+=tempFactor(T,{tm:tb,to:c.to,tx:c.tx})*(c.tree?1.5:1);if(prog>=need){ok=true;break;}}
  const v=ok?need/(k+1):0;sc.push(v);if(v>bs+1e-6){bs=v;best=d;}}
 if(best<0)return {start:null,score:0,window:null};const ok=sc.map((v,i)=>v>=bs*.85?i*3:-1).filter(x=>x>=0);return {start:best,score:+Math.min(1,bs).toFixed(2),window:[ok[0],ok[ok.length-1]]};}
export function dailyTick(s){
 s.day++;const doy=s.day%YEAR;const cal=calendar(s);
 for(const R of REGIONS){const g=s.regions[R.id];if(!g.bought)continue;const wx=genWeather(R,s.day);s.wx[R.id]=wx;const rng=mulberry((hash(R.id)^Math.imul(s.day,40503))>>>0);
  for(let i=0;i<NPLOTS;i++){const p=g.plots[i];if(p.rented&&s.day>=p.rented){if(p.crop){p.rented=s.day+5;}else{p.owned=false;p.rented=0;}}
   if(!p.owned&&!p.crop)continue;
   growPlot(s,R.id,R,p,wx,rng);treeSeason(s,p,doy);
   const run=GH[p.gh||0].run;if(run)addMoney(s,-run);
  }
  animalsDay(s,R,g);factoriesDay(s,g,R);workersDay(s,R.id,g,wx);
 }
 // costs
 for(const [id,st] of Object.entries(s.machines)){addMoney(s,-(MACHINES[id].maint||0)*.2);}
 marketDay(s);if(s.day%30===0)newContracts(s);
 s.energy=Math.min(100,s.energy+4);if(s.day%7===0)checkMissions(s);
 if(s.money<-5000){log(s,'بدهی بیش از حد! بازی ادامه دارد ولی اعتبار ندارید.','Heavy debt!');}
}
// trees: yearly cycle start is handled by prog===0 → growth starts when temperature allows; chill gate in growPlot
// ---------------------------------------------------------------- animals / factories / workers
function animalsDay(s,R,g){for(const [k,a] of Object.entries(g.animals)){const d=ANIMALS[k];if(!a.n||!g.bld[d.house])continue;
  a.age=(a.age||0)+1;const feedNeed=d.feed*a.n;const have=s.inv.feed||0;let fed=false;
  if(feedNeed>0){const crops=Object.keys(s.inv).filter(x=>x.startsWith('c:')&&['grain','legume','forage'].includes(CROPS[x.slice(2)]?.group));
   if(have>=feedNeed){invTake(s,'feed',feedNeed);fed=true;}else{let need=feedNeed;for(const x of crops){if(need<=0)break;const t=Math.min(s.inv[x],need);invTake(s,x,t);need-=t;}fed=need<=feedNeed*.05;if(!fed&&spend(s,feedNeed*.3*1.6)){fed=true;}}}
  else fed=true;
  a.health=clamp((a.health??1)+(fed?.02:-.08),0,1);if(a.health<=0){a.n=Math.max(0,a.n-1);a.health=.6;log(s,'یک '+d.fa+' تلف شد (گرسنگی)','A '+d.en+' died (starvation)');continue;}
  if(a.health>.3&&((a.age%d.every)===0||d.every===1)&&d.q>0){const prodKg=d.q*a.n*(.6+.4*a.health)*(d.prod==='honey'&&seasonOf(s.day)!==1?0:1);const key='a:'+d.prod;if(d.every===1||a.age%d.every===0)invAdd(s,key,prodKg,.6+.4*a.health);}
  if(d.manure)invAdd(s,'f:manure',d.manure*a.n*.6,1);
  if(d.preg&&a.n>=2&&a.age>d.maturity&&a.age%d.preg===0&&a.n<(BUILDINGS[d.house].cap*(g.bld[d.house]||1)))a.n+=Math.max(1,Math.floor(a.n/6));
    const dis=hash(R.id+k+s.day)%1000;if(dis<4&&a.n>0){a.sick=true;}if(a.sick){a.health=Math.max(0,a.health-.05);}}}
export function buyAnimal(s,rid,k,n=1){const g=s.regions[rid],d=ANIMALS[k];if(!g.bld[d.house])return say('اول '+BUILDINGS[d.house].fa+' بسازید','Build the '+BUILDINGS[d.house].en+' first',false);const a=g.animals[k]||(g.animals[k]={n:0,age:0,health:1});if(a.n+n>BUILDINGS[d.house].cap)return say('ظرفیت پر است','Capacity full',false);if(!spend(s,d.price*n))return say('پول کافی نیست','Not enough money',false);a.n+=n;return say('حیوان خریداری شد','Animal purchased');}
export function sellAnimal(s,rid,k,n=1){const g=s.regions[rid],d=ANIMALS[k],a=g.animals[k];if(!a||a.n<n)return say('','',false);a.n-=n;addMoney(s,Math.round((d.price*.35+d.meat*d.mpr*.5)*n*(a.health||1)));return say('فروخته شد','Sold');}
export function treatAnimal(s,rid,k){const a=s.regions[rid].animals[k];if(!a||!a.sick)return say('بیماری ندارد','Not sick',false);if(!spend(s,40))return say('پول کافی نیست','Not enough money',false);a.sick=false;a.health=Math.min(1,a.health+.3);return say('دامپزشک درمان کرد','Vet treated the animals');}
function factoriesDay(s,g,R){for(const j of g.jobs){j.left--;}const done=g.jobs.filter(j=>j.left<=0);g.jobs=g.jobs.filter(j=>j.left>0);for(const j of done){invAdd(s,'x:'+j.out,j.qty,j.q);log(s,`${j.qty.toFixed(0)}kg ${RECIPES.find(r=>r.id===j.out).fa} تولید شد`,`${j.qty.toFixed(0)}kg ${RECIPES.find(r=>r.id===j.out).en} produced`);if(j.out==='compostp')invAdd(s,'f:compost',j.qty,1);}}
export function recipeMatch(rec,key){if(key.startsWith('c:')){const r=CROPS[key.slice(2)];if(!r)return false;const cat=rec.in;const g=r.group;if(cat==='grain')return g==='grain';if(cat==='tomato')return r.names.sci.startsWith('Solanum lycopersicum');if(cat==='oilseed')return g==='oil';if(cat==='fruit')return g==='tree'||g==='fruit';if(cat==='veg')return g==='veg'||g==='gh'||g==='root';if(cat==='veg+fruit')return ['veg','gh','tree','fruit','root'].includes(g);return false;}
 if(key==='a:milk')return rec.in==='milk';if(key==='f:manure')return rec.in==='manure';return false;}
export function startJob(s,rid,rid2,key,kg){const g=s.regions[rid],rec=RECIPES.find(r=>r.id===rid2);if(!rec||!g.bld[rec.b])return say('اول کارخانه را بسازید','Build the factory first',false);if(!recipeMatch(rec,key))return say('این ورودی برای این فرآیند مناسب نیست','Input does not fit this process',false);if((s.inv[key]||0)<kg)return say('موجودی کافی نیست','Not enough stock',false);
 const q=s.invQ[key]??.8;invTake(s,key,kg);const out=kg/rec.ratio;const days=Math.max(1,Math.ceil(kg/BUILDINGS[rec.b].cap));g.jobs.push({out:rec.id,qty:out,left:days,q});return say(`در حال فرآوری (${days} روز)`,`Processing (${days} days)`);}
export function hireWorker(s,rid,role){const g=s.regions[rid];if(g.workers.length>=6)return say('حداکثر ۶ کارگر','Max 6 workers',false);if(!spend(s,WORKER.wage*3))return say('پول کافی نیست (۳ روز حقوق پیش‌پرداخت)','Need 3 days wage upfront',false);g.workers.push({role,skill:1+(g.workers.length%3)*.1});ev(s,'hired');return say('استخدام شد','Hired');}
export function fireWorker(s,rid,k){s.regions[rid].workers.splice(k,1);return say('اخراج شد','Dismissed');}
function workersDay(s,rid,g,wx){if(!g.workers.length)return;let units=0;for(const w of g.workers){addMoney(s,-WORKER.wage);units=Math.round(6*w.skill);
  for(let i=0;i<NPLOTS&&units>0;i++){const p=g.plots[i];if(!p.owned)continue;const c=p.crop?cp(p.crop.id):null;
   if(w.role==='water'&&p.crop&&p.soil.m<.4&&p.irr==='none'){doTask(s,rid,REGION_BY_ID[rid],p,'water',{mm:14},i);units--;}
   else if(w.role==='harvest'&&p.crop&&p.crop.ready){const r=doTask(s,rid,REGION_BY_ID[rid],p,'harvest',{},i);if(r.ok)units--;}
   else if(w.role==='fert'&&p.crop&&(p.soil.N<c.npk[0]*.4)){const k=have(s,'f:compost')>=DOSE_KG?'compost':have(s,'f:urea')>=DOSE_KG?'urea':null;if(k){doTask(s,rid,REGION_BY_ID[rid],p,'fert',{fert:k,auto:1},i);units--;}}
   else if(w.role==='care'&&(p.weed>.4||p.pest||p.dis)){if(p.weed>.4){p.weed*=.3;units--;}if(p.pest&&have(s,'p:bioins')>=1&&PEST_BY_ID[p.pest.t].ctrl.includes('bio')){doTask(s,rid,REGION_BY_ID[rid],p,'spray',{spray:'bioins'},i);units--;}}}}}
// ---------------------------------------------------------------- market
export const PROD_PRICE={milk:.5,egg:3,wool:3,honey:9,fish:5,meat:6};
export function basePrice(key){if(key.startsWith('c:')){const r=CROPS[key.slice(2)];return r?r.economy.basePricePerKg:0;}
 if(key.startsWith('a:'))return PROD_PRICE[key.slice(2)]||1;if(key.startsWith('x:')){const rec=RECIPES.find(r=>r.id===key.slice(2));return rec.price||1;}return 0;}
const depth=key=>key.startsWith('x:')?1500:key.startsWith('c:')?(CROPS[key.slice(2)]?.group==='grain'?5000:2500):1200;
export function priceOf(s,key,rid){const R=REGION_BY_ID[rid||s.region];let b=basePrice(key);if(key.startsWith('x:')){const rec=RECIPES.find(r=>r.id===key.slice(2));if(rec.mult){b=1.2*rec.mult;}}
 const m=s.market.mult[key]??1;const season=1+.12*Math.cos(2*Math.PI*((s.day%YEAR)-(key.startsWith('c:')?255:135))/YEAR);return +(b*m*R.dem*season).toFixed(3);}
export function transportCost(s,key,from,to){if(from===to)return 0;const a=REGION_BY_ID[from].pos,b=REGION_BY_ID[to].pos;const d=Math.hypot(a[0]-b[0],a[1]-b[1]);let per=.05*d*(key.startsWith('c:')?(1+10/Math.max(3,CROPS[key.slice(2)]?.harvest.shelfDays||10)):1.2);if(s.machines.trailer)per*=.8;return +per.toFixed(3);}
export function sell(s,key,kg,dest){const have_=s.inv[key]||0;kg=Math.min(kg,have_);if(kg<=0)return say('موجودی ندارید','Nothing to sell',false);dest=dest||s.region;const q=s.invQ[key]??.8;const pr=priceOf(s,key,dest);const tc=transportCost(s,key,s.region,dest);const revenue=kg*Math.max(0,pr*(.6+.8*q)-tc);
 invTake(s,key,kg);addMoney(s,revenue);s.market.mult[key]=Math.max(.35,(s.market.mult[key]??1)*(1-kg/depth(key)));ev(s,'sold',kg);addXp(s,Math.round(kg/80));return {ok:true,fa:`فروخته شد: ${Math.round(revenue)}$`,en:`Sold for $${Math.round(revenue)}`,revenue};}
function marketDay(s){const rng=mulberry(hash('mk'+s.day));for(const k of Object.keys(s.market.mult)){let m=s.market.mult[k];m+=(1-m)*.05+(rng()-.5)*.02;s.market.mult[k]=clamp(m,.35,1.6);}}
function newContracts(s){const rng=mulberry(hash('ct'+s.day));const pool=CROP_LIST.filter(r=>r.economy.basePricePerKg>.1&&r.regions.good.length>3);s.contracts=[];for(let i=0;i<3;i++){const r=pool[Math.floor(rng()*pool.length)];const kg=Math.round((200+rng()*800)/10)*10;s.contracts.push({id:s.day+'-'+i,crop:r.id,kg,price:+(r.economy.basePricePerKg*1.3).toFixed(3),due:s.day+60,shop:['فروشگاه سبز','Green Market','Bazaar Fresh'][i]});}}
export function fulfill(s,cid){const k=s.contracts.findIndex(c=>c.id===cid);if(k<0)return say('','',false);const c=s.contracts[k];const key='c:'+c.crop;if((s.inv[key]||0)<c.kg)return say('موجودی کافی نیست','Not enough stock',false);if(s.day>c.due)return say('مهلت گذشته','Deadline passed',false);invTake(s,key,c.kg);addMoney(s,c.kg*c.price);addXp(s,25);s.contracts.splice(k,1);return say('قرارداد انجام شد','Contract fulfilled');}
export function checkMissions(s){for(const m of MISSIONS){if(s.done[m.id]!==undefined)continue;if((s.counters[m.ev]||0)>=m.n){s.done[m.id]=s.day;addMoney(s,m.money);addXp(s,m.xp);log(s,`مأموریت کامل شد: ${m.fa} (+${m.money}$)`,`Mission complete: ${m.en} (+$${m.money})`);s.flash=m.id;}}}
export function sleep(s){s.hour=7;s.energy=100;const before=s.day;dailyTick(s);return say('صبح شد؛ انرژی پر شد','New morning — energy restored');}
export function advance(s,dtSec){if(!s.speed)return 0;let days=0;s.hour+=dtSec*s.speed;while(s.hour>=24){s.hour-=24;dailyTick(s);days++;if(days>4)break;}s.energy=Math.min(100,s.energy+dtSec*s.speed*.15);return days;}
// ---------------------------------------------------------------- save / repair
export function repair(s){s.money=Number.isFinite(s.money)?s.money:0;s.xp=Math.max(0,s.xp|0);s.energy=clamp(Number.isFinite(s.energy)?s.energy:100,0,100);s.day=Math.max(0,s.day|0);s.hour=clamp(Number.isFinite(s.hour)?s.hour:7,0,23.99);
 s.inv=s.inv||{};s.invQ=s.invQ||{};for(const k of Object.keys(s.inv)){if(!(s.inv[k]>1e-6)||!Number.isFinite(s.inv[k])){delete s.inv[k];delete s.invQ[k];}else if((k.startsWith('c:')||k.startsWith('s:'))&&!CROPS[k.slice(2)]&&CROP_LIST.length){delete s.inv[k];delete s.invQ[k];}}
 s.counters=s.counters||{};s.done=s.done||{};s.machines=s.machines||{};s.market=s.market||{mult:{}};s.market.mult=s.market.mult||{};s.contracts=s.contracts||[];s.academy=s.academy||{done:{},score:0,lab:0};s.favs=s.favs||[];s.log=s.log||[];s.stats=s.stats||{income:0,expense:0};s.wx=s.wx||{};
 s.regions=s.regions||{};for(const R of REGIONS){const g=s.regions[R.id]||(s.regions[R.id]=newRegionState(R,s.seed||1));if(!Array.isArray(g.plots)||g.plots.length!==NPLOTS)g.plots=newRegionState(R,s.seed||1).plots;g.bld=g.bld||{};g.animals=g.animals||{};g.jobs=g.jobs||[];g.workers=g.workers||[];
  for(const p of g.plots){const sl=p.soil;sl.ph=clamp(+sl.ph||6.5,3.5,9.5);sl.ec=Math.max(0,+sl.ec||.5);sl.m=clamp(+sl.m||.3,0,1.2);for(const k of ['N','P','K'])sl[k]=clamp(+sl[k]||0,0,800);sl.om=clamp(+sl.om||1,0,15);
   if(p.crop){const c=CROPS[p.crop.id];if(!c&&CROP_LIST.length){p.crop=null;}else if(p.crop){p.crop.prog=Math.max(0,+p.crop.prog||0);p.crop.health=clamp(+p.crop.health||1,0,1);p.crop.age=Math.max(0,p.crop.age|0);p.crop.dens=clamp(+p.crop.dens||1,.5,1.6);}}
   p.weed=clamp(+p.weed||0,0,1);p.till=clamp(+p.till||0,0,1);if(!IRRIG[p.irr])p.irr='none';p.gh=clamp(p.gh|0,0,GH.length-1);}}
 s.level=LEVELS.reduce((a,l,i)=>s.xp>=l.xp?i:a,0);if(!REGION_BY_ID[s.region])s.region='plain';s.speed=[0,1,3,10,40].includes(s.speed)?s.speed:1;return s;}
export function serialize(s){return JSON.stringify(s);}
export function load(str){const s=JSON.parse(str);return repair(s);}
export function checksum(str){let h=5381;for(let i=0;i<str.length;i++)h=((h<<5)+h+str.charCodeAt(i))|0;return h>>>0;}
