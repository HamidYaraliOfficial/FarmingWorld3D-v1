// Generates data/crops/*.json (1000+ records) from scripts/data/*.txt + archetypes. Deterministic.
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
import {AR,GROUPS,GROUP_CODE} from './lib/archetypes.mjs';import {FAM_FA,GRP,LIFE,TOOLS,REFS,MORPH_FA} from './lib/texts.mjs';
import {REGIONS} from '../src/core/regions.js';import {suitability} from '../src/core/model.js';import {POOL,DEF_BY_MORPH,STAGES,SOILS} from '../src/core/catalog.js';import {hash} from '../src/core/rng.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');const dd=path.join(root,'scripts/data'),out=path.join(root,'data/crops');
fs.mkdirSync(out,{recursive:true});
const h01=(s)=>(hash(s)%10007)/10007; const vary=(s,k)=>(h01(s+'|'+k)-.5)*2; // -1..1
const ARR=new Set(['to','ph','sp']);
function parseOpts(str){const o={};if(!str)return o;for(const kv of str.split(',')){let[k,v]=kv.split('=');if(!k)continue;k=k.trim();v=(v||'').trim();
 if(ARR.has(k)){const m=v.match(/^(-?[\d.]+)-(-?[\d.]+)$/);o[k]=m?[+m[1],+m[2]]:[+v,+v];}else if(k==='so')o.so=v.split('+');else if(k==='ss')o.ss=v.split('').map(Number);else if(['life','m','tool','meth','unit','lt'].includes(k))o[k]=v;else o[k]=+v;}
 if('y' in o){o.yl=o.y;delete o.y;} if('p' in o){o.pr=o.p;delete o.p;} if('d' in o){o.days=o.d;delete o.d;} return o;}
const raw=[];
for(const f of fs.readdirSync(dd).filter(f=>f.endsWith('.txt')).sort()){let g,ar,fam,last;
 for(const line of fs.readFileSync(path.join(dd,f),'utf8').split('\n')){const l=line.trim();if(!l||l[0]==='#')continue;
  if(l[0]==='@'){[,g,ar,fam]=l.match(/^@(\S+)\s+(\S+)\s+(\S+)/);g=g;if(!AR[ar])throw new Error('bad archetype '+ar+' in '+f);continue;}
  if(l[0]==='~'){for(const c of l.slice(1).split(';').filter(Boolean)){const i=c.indexOf(':');last.cultivars.push({fa:c.slice(0,i).trim(),en:c.slice(i+1).trim()});}continue;}
  const p=l.split('|');if(p.length<3)throw new Error('bad line '+l);let famL=fam;const o=parseOpts(p[3]);if(p[4]&&p[4].startsWith('f='))famL=p[4].slice(2);if(o.f!==undefined){delete o.f;}
  last={g,ar,fam:famL,fa:p[0].trim(),en:p[1].trim(),sci:p[2].trim(),o,cultivars:[]};raw.push(last);}}
function build(sp,cv,seq){
 const A=AR[sp.ar],o=sp.o;const key=sp.sci+(cv?'|'+cv.en:'');
 const c=JSON.parse(JSON.stringify(A));Object.assign(c,o);
 const curated=Object.keys(o).length>0;
 // deterministic variation for params the line does not set (documented as game-model approximation)
 if(!('yl' in o))c.yl=A.yl*(1+.08*vary(sp.sci,'yl'));
 if(!('pr' in o))c.pr=A.pr*(1+.08*vary(sp.sci,'pr'));
 if(!('tm' in o))c.tm=A.tm+vary(sp.sci,'tm');
 if(!('days' in o)){const t=A.dur.reduce((a,b)=>a+b,0);c.days=Math.round(t*(1+.05*vary(sp.sci,'d')));}
 let diff=null;
 if(cv){const d=1+.06*vary(key,'cd'),y=1+.1*vary(key,'cy'),pp=1+.08*vary(key,'cp'),tt=vary(key,'ct')*1.2;
  c.days=Math.round(c.days*d);c.yl*=y;c.pr*=pp;c.tm+=tt;c.fr=Math.min(1,Math.max(0,c.fr+.04*vary(key,'cf')));
  diff={days:+((d-1)*100).toFixed(1),yield:+((y-1)*100).toFixed(1),price:+((pp-1)*100).toFixed(1),tmin:+tt.toFixed(1)};}
 if(c.tx<c.to[1]+4)c.tx=c.to[1]+4; if(c.tm>c.to[0]-3)c.tm=c.to[0]-3; c.tm=+c.tm.toFixed(1);c.pr=+c.pr.toFixed(3);
 const dur=A.dur;const tot=dur.reduce((a,b)=>a+b,0);const k=c.days/tot;
 const ph=dur.map(x=>Math.max(0,Math.round(x*k)));
 // ensure no-flower archetypes keep 0
 const life=c.life, morph=c.m, tree=life==='t';
 const so=c.so;c.so=so;
 const rec={id:null,group:sp.g,names:{fa:cv?`${sp.fa} «${cv.fa}»`:sp.fa,en:cv?`${sp.en} '${cv.en}'`:sp.en,sci:cv?`${sp.sci} '${cv.en}'`:sp.sci,family:sp.fam,familyFa:FAM_FA[sp.fam]||sp.fam},
  taxon:{species:sp.sci,variety:cv?cv.en:null,rank:cv?'cultivar':'species'},type:{life,lifeFa:LIFE[life][0],lifeEn:LIFE[life][1],morph,morphFa:MORPH_FA[morph]||morph,category:GRP[sp.g].en}};
 // regions
 const crop={tm:c.tm,to:c.to,tx:c.tx,fr:c.fr,dr:c.dr,sa:c.sa,ph:c.ph,ss:c.ss,life,days:c.days,chill:c.chill};
 const reg={good:[],marginal:[],poor:[]};let best=null,bs=-1;const ghEval=sp.g==='gh'||c.gh===2;
 const scores={};
 for(const r of REGIONS){const rr=ghEval?{...r,T:r.T.map(t=>t+6),frost:0,dT:r.dT*.5}:r;const s=suitability(crop,rr,ghEval);scores[r.id]=s.score;if(s.score>bs){bs=s.score;best=r.id;}
  (s.score>=.68?reg.good:s.score>=.42?reg.marginal:reg.poor).push(r.id);}
 rec.regions={good:reg.good,marginal:reg.marginal,uneconomic:reg.poor,best,scores};
 const altMax=Math.max(0,Math.round(((26-c.to[0])/6.5)*1000/50)*50);
 rec.site={altitude:[0,Math.max(altMax,300)],tropical:c.tm>=8,coldHardy:c.tm<=-15,needsHumid:c.w>=7||c.dn<.2,dryTolerant:c.dr>=.7,greenhouse:!!c.gh||sp.g==='gh',pot:!!c.pot,hydroponic:c.m==='leafy'||c.m==='fruitveg'||c.m==='herb'||sp.g==='gh',zones:{good:reg.good.length,marginal:reg.marginal.length}};
 rec.soil={prefer:c.so,ph:c.ph,ecTolerance:+c.sa.toFixed(1),drainageNeed:c.dn,organicMatterMin:+(0.8+c.w/4).toFixed(1),texture:c.so.includes('clay')?'fine':c.so.includes('sand')?'coarse':'medium',amend:c.ph[0]>=6.5?'sulfur+compost for acidic-neutral lowering where pH>8':'lime where pH<'+(c.ph[0]-.3).toFixed(1),compaction:c.m==='root'||c.m==='tuber'?.8:.4,nutrientDemand:{N:c.npk[0],P:c.npk[1],K:c.npk[2]},deficiencies:(DEF_BY_MORPH[morph]||['N','P','K']).slice(0,3)};
 rec.climate={tmin:+c.tm.toFixed(1),topt:c.to,tflower:[Math.max(c.to[0]-2,c.tm+3),c.to[1]],tmax:c.tx,frost:+c.fr.toFixed(2),cold:+(1-c.fr).toFixed(2),humidity:c.w>=7?'high':c.dr>=.7?'low':'medium',light:c.lt,chillHours:c.chill||0,rainMm:[Math.round(c.w*c.days*.35),Math.round(c.w*c.days*1.1)],wind:tree||morph==='tall'?'sensitive':'tolerant',heat:+(1-(c.tx-c.to[1])/20).toFixed(2),drought:c.dr,waterlog:+c.dn.toFixed(2)};
 const unitFa=c.unit==='pl'?'اصله/ریزوم/نهال در هکتار':'کیلوگرم در هکتار';
 rec.sowing={material:c.meth==='sapling'?'sapling':c.meth==='cutting'?'cutting':c.meth==='bulb'?'bulb':c.meth==='tuber'?'seed tuber':c.meth==='transplant'?'transplant':'seed',method:c.meth,unit:c.unit,pricePerUnit:+c.sd.toFixed(3),ratePerHa:+c.sr.toFixed(2),rateUnitFa:unitFa,propagation:c.meth==='sapling'?'graft/budded sapling':c.meth==='cutting'?'cutting':'seed',seedTreatment:tree?'none (grafted nursery stock)':'optional fungicide/bio-primer',depthCm:c.dp,spacingCm:c.sp,densityPerHa:c.unit==='pl'?Math.round(c.sr):Math.round(10000/((c.sp[0]/100)*(c.sp[1]/100))),seasons:c.ss,germDays:Math.max(1,ph[0]),support:morph==='vine'||(morph==='legume'&&c.m==='legume'&&sp.en.includes('Runner'))||sp.en.includes('Hops'),graft:c.meth==='sapling'&&tree};
 // stage cycle
 const S=[];const add=(k,d,w)=>S.push([k,d,w]);
 add('landprep',0,0);add('soilprep',0,0);add('seedsel',0,0);if(c.meth!=='sapling'&&c.meth!=='cutting')add('seedprep',0,0);add('sow',0,0);
 if(tree){add('dormancy',Math.round(c.days*.18),0);add('budbreak',ph[0],.5);add('shoot',Math.round(ph[1]*.5),.7);add('flower',ph[2],.7);add('pollin',Math.round(ph[2]*.4),.8);add('set',Math.round(ph[3]*.25),1);add('fill',Math.round(ph[3]*.75),1.1);add('ripen',ph[4],.7);}
 else{add('germ',ph[0],.4);add('emerge',Math.max(2,Math.round(ph[1]*.12)),.5);add('root',Math.round(ph[1]*.25),.7);add('shoot',Math.round(ph[1]*.3),.9);add('veg',Math.max(1,ph[1]-Math.round(ph[1]*.12)-Math.round(ph[1]*.25)-Math.round(ph[1]*.3)),1);
  if(ph[2]>0){add('flower',ph[2],1);add('pollin',Math.max(2,Math.round(ph[2]*.35)),1);}
  if(ph[3]>0)add('set',Math.round(ph[3]*.3),1),add('fill',Math.round(ph[3]*.7),1.1);
  add('ripen',Math.max(ph[4],2),.6);}
 add('harvest',0,0);add('post',0,0);
 rec.stages=S.map(s=>({k:s[0],d:s[1],kc:s[2]}));
 rec.cycle={totalDays:S.reduce((a,s)=>a+s[1],0),perennial:life!=='a'&&life!=='b',juvenileYears:c.juv,harvestsPerYear:c.hv,lifespanYears:c.yrs};
 const wl=c.w;
 rec.water={needMmDay:+wl.toFixed(1),seasonMm:Math.round(wl*c.days*.7),perStage:S.filter(s=>s[2]>0).map(s=>({k:s[0],kc:s[2]})),methods:c.m==='paddy'?['flood']:tree?['drip','sprinkler','strip']:['drip','sprinkler','strip','flood','subsurface','smart'],bestMethod:c.m==='paddy'?'flood':'drip',deficitSensitivity:+(1-c.dr).toFixed(2),excessSensitivity:+c.dn.toFixed(2),timing:'early morning'};
 rec.nutrition={Nkg:c.npk[0],Pkg:c.npk[1],Kkg:c.npk[2],micro:rec.soil.deficiencies.filter(x=>!'NPK'.includes(x)),organic:c.life==='a'?'compost / manure before sowing':'compost mulch yearly',method:c.m==='paddy'?'basal + top dressing':tree?'split: spring, fruit-set, post-harvest':'basal + side dressing',fixesNitrogen:sp.fam==='Fabaceae'&&['legume','forage'].includes(morph)};
 // pests
 const pool=POOL[morph]||POOL.herb;let pl=pool.slice();pl=pl.sort((a,b)=>hash(key+a)-hash(key+b)).slice(0,Math.min(pool.length,5));
 rec.pests={ids:pl,fungal:pl.filter(i=>['powdery','downy','rust','blight','rootrot','damping','graymold','scab','wilt','smut','anthracnose'].includes(i)),bacterial:pl.filter(i=>['bactspot','fireblight','canker'].includes(i)),viral:pl.filter(i=>['mosaic','leafcurl'].includes(i)),stress:['frost','heat','drought','waterlogging','salinity'].filter((x,i)=>i<3||(i===3&&c.dn>.5)||(i===4&&c.sa<3)),weedControl:morph==='forage'||morph==='cereal'?'competitive stand + selective herbicide or cutting':'mulch, inter-row cultivation, hand weeding',ipm:'monitor, resistant variety, rotation, bio-agents first, chemicals last'};
 // harvest & economy
 const yh=+c.yl.toFixed(c.yl<1?3:2),price=+c.pr.toFixed(3);
 rec.harvest={daysToHarvest:c.days,firstHarvestYears:c.juv,perYear:c.hv,economicLifeYears:c.yrs,yieldTHa:yh,tool:c.tool,toolFa:TOOLS[c.tool][0],toolEn:TOOLS[c.tool][1],windowDays:Math.max(5,Math.round(ph[4]*.8)),shelfDays:c.stor,cold:c.stor>=30?'0-4°C':c.stor>=7?'2-8°C':'cool & fast sale',packaging:c.stor>=180?'sacks/bins':'crates/punnets',processing:GRP[sp.g].nt.length?['wash & grade','pack']:['bale/bundle'],byproducts:sp.g==='grain'||sp.g==='legume'?['straw / stalks','bran']:sp.g==='tree'?['pruning wood','pomace']:['crop residue (compost)']};
 const seedCost=c.sd*c.sr, waterCost=c.w*c.days*.7*10*.3, fert=c.npk[0]*.9+c.npk[1]*1.2+c.npk[2]*.8, labor=(c.tool==='hand'||c.tool==='shears'?20:6)*c.yl*1+380;
 const prodCost=Math.round(seedCost/(c.yrs>1?Math.min(c.yrs,10):1)+waterCost+fert+labor);
 rec.economy={seedPrice:+c.sd.toFixed(3),basePricePerKg:price,costPerHa:{seed:Math.round(seedCost),water:Math.round(waterCost),fertilizer:Math.round(fert),labor:Math.round(labor),total:prodCost},revenuePerHa:Math.round(yh*1000*price),profitPerHa:Math.round(yh*1000*price-prodCost),processable:sp.g!=='flower'};
 rec.game={morph,leaf:c.col,fruit:c.fcol,tool:c.tool,seasons:c.ss,quality:{base:.8},growthModel:curated||cv?'curated overrides'+(cv?' + cultivar offset':''):'archetype + deterministic variation',cultivarDiff:diff};
 // text
 const g=GRP[sp.g],nm=rec.names;
 const goodFa=reg.good.length?`بهترین ناحیه در آرمانیا: ${REGIONS.find(r=>r.id===best).fa}.`:'در آرمانیا فقط با گلخانه یا شرایط ویژه اقتصادی است.';
 const goodEn=reg.good.length?`Best region in Armania: ${REGIONS.find(r=>r.id===best).en}.`:'Only viable in Armania with a greenhouse or special conditions.';
 rec.desc={fa:`${nm.fa} (${nm.sci}) ${g.fa} از تیرهٔ ${nm.familyFa} و ${LIFE[life][0]} است. دمای مطلوب ${c.to[0]} تا ${c.to[1]} درجه، pH مناسب ${c.ph[0]} تا ${c.ph[1]}، حدود ${c.days} روز تا برداشت و عملکرد تقریبی ${yh} تن در هکتار. ${goodFa}`,
  en:`${nm.en} (${nm.sci}) is a ${LIFE[life][1]} ${g.en.toLowerCase()} in the family ${nm.family}. Optimum ${c.to[0]}–${c.to[1]} °C, soil pH ${c.ph[0]}–${c.ph[1]}, about ${c.days} days to harvest and a typical yield of ${yh} t/ha. ${goodEn}`};
 rec.uses={fa:g.uf,en:g.ue,nutritionTags:g.nt};
 rec.reference={confidence:curated||cv?'game-model, curated overrides':'game-model approximation',refs:['FAO EcoCrop','USDA GRIN','Kew POWO','FAO-56']};
 return rec;
}
const files={};let counter={};
for(const sp of raw){const list=[null,...sp.cultivars];for(const cv of list){const r=build(sp,cv);const code=GROUP_CODE[sp.g];counter[code]=(counter[code]||0)+1;r.id=`FW-${code}-${String(counter[code]).padStart(4,'0')}`;(files[GROUPS[sp.g]]??=[]).push(r);}}
let total=0;for(const [f,arr] of Object.entries(files)){fs.writeFileSync(path.join(out,f+'.json'),JSON.stringify(arr));total+=arr.length;}
console.log('records',total,Object.fromEntries(Object.entries(files).map(([k,v])=>[k,v.length])));
