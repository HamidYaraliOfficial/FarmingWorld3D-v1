// Validates data/crops/*.json and writes crop_schema.json + crop_validation_report.json
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
import {GROUPS} from './lib/archetypes.mjs';import {REGIONS} from '../src/core/regions.js';import {PEST_BY_ID,STAGES} from '../src/core/catalog.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),dir=path.join(root,'data/crops');
const REQ=['id','group','names','taxon','type','regions','site','soil','climate','sowing','stages','cycle','water','nutrition','pests','harvest','economy','game','desc','uses','reference'];
const schema={$schema:'http://json-schema.org/draft-07/schema#',title:'FarmingWorld3D crop record',type:'object',required:REQ,
 properties:{id:{type:'string',pattern:'^FW-[A-Z]{3}-\\d{4}$'},group:{enum:Object.keys(GROUPS)},names:{required:['fa','en','sci','family','familyFa']},
 climate:{required:['tmin','topt','tmax','frost','drought']},harvest:{required:['daysToHarvest','yieldTHa','tool']},economy:{required:['seedPrice','basePricePerKg','costPerHa']}},
 notes:'Numeric ranges are game-model approximations (see README); not agronomic advice.'};
fs.writeFileSync(path.join(dir,'crop_schema.json'),JSON.stringify(schema,null,1));
const errs=[],warn=[];const ids=new Set(),sci=new Set(),names=new Set();let total=0;const perFile={};const perGroup={};
const rids=new Set(REGIONS.map(r=>r.id));
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.json')&&!f.startsWith('crop_'))){
 const arr=JSON.parse(fs.readFileSync(path.join(dir,f)));perFile[f]=arr.length;
 for(const r of arr){total++;perGroup[r.group]=(perGroup[r.group]||0)+1;const e=m=>errs.push(`${r.id||'?'} ${r.names&&r.names.en}: ${m}`);
  for(const k of REQ)if(!(k in r))e('missing '+k);
  if(ids.has(r.id))e('duplicate id');ids.add(r.id);
  if(sci.has(r.names.sci))e('duplicate scientific/cultivar name');sci.add(r.names.sci);
  if(names.has(r.names.en))e('duplicate english name');names.add(r.names.en);
  if(!r.names.fa||!r.names.en||!r.names.sci)e('empty name');
  if(GROUPS[r.group]+'.json'!==f)e('group/file mismatch');
  const c=r.climate;if(!(c.tmin<c.topt[0]&&c.topt[0]<=c.topt[1]&&c.topt[1]<c.tmax))e('temperature ordering');
  if(!(r.soil.ph[0]<r.soil.ph[1]&&r.soil.ph[0]>=3&&r.soil.ph[1]<=10))e('pH range');
  if(!(r.cycle.totalDays>0&&r.harvest.daysToHarvest>0))e('non-positive duration');
  if(!(r.harvest.yieldTHa>0&&r.economy.basePricePerKg>0&&r.sowing.pricePerUnit>0))e('non-positive economics');
  if(r.sowing.depthCm<0||r.sowing.spacingCm.some(x=>!(x>0)))e('sowing geometry');
  if(r.stages.length<8)e('stage list too short');
  if(!r.stages.some(s=>s.k==='harvest'))e('no harvest stage');
  if(!r.sowing.seasons.length||r.sowing.seasons.some(s=>s<0||s>3))e('sowing season');
  for(const id of r.pests.ids)if(!PEST_BY_ID[id])e('unknown pest '+id);
  for(const s of r.stages)if(!STAGES[s.k])e('unknown stage '+s.k);
  for(const k of ['good','marginal','uneconomic'])for(const id of r.regions[k])if(!rids.has(id))e('unknown region');
  if(!r.regions.good.length&&!r.regions.marginal.length)warn.push(`${r.id} ${r.names.en}: no good/marginal region (greenhouse only)`);
  if(r.economy.profitPerHa<-2000)warn.push(`${r.id} ${r.names.en}: strongly negative modelled profit`);
  const mx=r.desc.fa.length;if(mx<60)e('short description');}}
const rep={generated:new Date().toISOString(),totalRecords:total,minimumRequired:1000,passesMinimum:total>=1000,files:perFile,groups:perGroup,uniqueIds:ids.size,uniqueScientificNames:sci.size,errors:errs.length,warnings:warn.length,errorSamples:errs.slice(0,30),warningSamples:warn.slice(0,40),
 disclaimer:'Validation checks structure, uniqueness, numeric consistency and catalog references. It does NOT certify agronomic accuracy; values are game-model approximations.'};
fs.writeFileSync(path.join(dir,'crop_validation_report.json'),JSON.stringify(rep,null,1));
console.log(JSON.stringify({total,errors:errs.length,warnings:warn.length,groups:perGroup},null,0));
if(errs.length){console.log(errs.slice(0,15).join('\n'));process.exit(1);}
if(total<1000){console.log('FEWER THAN 1000 RECORDS');process.exit(1);}
