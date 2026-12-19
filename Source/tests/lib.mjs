import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
import * as S from '../src/core/sim.js';import {REGION_BY_ID} from '../src/core/regions.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export function loadCrops(){const d=path.join(root,'data/crops');const all=[];for(const f of fs.readdirSync(d)){if(f.startsWith('crop_'))continue;all.push(...JSON.parse(fs.readFileSync(path.join(d,f))));}S.setCrops(all);return all;}
export const byEn=(all,n)=>all.find(r=>r.names.en===n);
/** grow one crop in a region plot with good care; returns {kg,q,days,health,...} */
export function runCrop(rec,rid,{startDay=null,irr='drip',gh=0,maxDays=1500,care=true}={}){
 const s=S.newGame({seed:7,lang:'en'});s.money=500000;s.region=rid;const g=s.regions[rid];g.bought=true;for(const p of g.plots)p.owned=true;g.pump=1;
 const bs=S.bestSowDay(rec,REGION_BY_ID[rid]);if(bs.start===null)return {err:'no safe sowing day in region'};s.day=startDay??(bs.start);const p=g.plots[0];p.stones=0;p.slope=0;
 s.inv['f:compost']=999;s.inv['f:urea']=999;s.inv['f:npk']=999;s.inv['f:tsp']=999;s.inv['f:potash']=999;s.inv['p:fung']=99;s.inv['p:bioins']=99;s.inv['p:insect']=99;
 S.buyItem(s,'f:lime',1);
 if(irr!=='none')S.setIrrig(s,rid,0,irr);for(let k=0;k<gh;k++)S.buildGh(s,rid,0);
 S.act(s,'till',0,{region:rid});S.buySeed(s,rec.id,1);const r=S.act(s,'sow',0,{region:rid,crop:rec.id});if(!r.ok)return {err:r.en};
 for(const k of ['compost','npk'])S.act(s,'fert',0,{region:rid,fert:k});
 let d=0,res=null;const first=s.day;
 while(d<maxDays){S.dailyTick(s);d++;s.energy=100;const pl=g.plots[0];
  if(care&&pl.crop){if(pl.pest)S.act(s,'spray',0,{region:rid,spray:'bioins'});if(pl.dis){S.act(s,'spray',0,{region:rid,spray:'fung'});if(pl.dis)S.act(s,'cull',0,{region:rid});}if(pl.pest&&pl.pest.sev>.5)S.act(s,'cull',0,{region:rid});if(pl.weed>.5)S.act(s,'weed',0,{region:rid});const sl=pl.soil;if(sl.N<60)S.act(s,'fert',0,{region:rid,fert:'urea'});if(sl.P<25)S.act(s,'fert',0,{region:rid,fert:'tsp'});if(sl.K<90)S.act(s,'fert',0,{region:rid,fert:'potash'});}
  if(!pl.crop){return {err:'died/rotted',days:d};}
  if(pl.crop.ready){res=S.act(s,'harvest',0,{region:rid});break;}}
 if(!res)return {err:'not ready in '+d+' days',prog:g.plots[0].crop&&g.plots[0].crop.prog,days:d};
 return {kg:Math.round(res.kg),q:+res.q.toFixed(2),days:d,money:Math.round(res.kg*rec.economy.basePricePerKg*(.6+.8*res.q))};}
