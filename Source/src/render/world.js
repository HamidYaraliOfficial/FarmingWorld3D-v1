import * as THREE from 'three';
import {mergeBufferGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {REGION_BY_ID} from '../core/regions.js';
import {hash,mulberry,clamp,lerp} from '../core/rng.js';
import {cp,COLS,ROWS,plantAgeFactor} from '../core/sim.js';
import {YEAR} from '../core/model.js';
import {GH} from '../core/tables.js';
export const TILE=4.4,PL=4;           // tile pitch & plot size
export const BLD={shop:[-19,-17,'#c0392b'],market:[-9.5,-17,'#e67e22'],machine:[0,-17,'#2c7fb8'],lab:[9.5,-17,'#8e5ea2'],academy:[19,-17,'#2e8b57'],barn:[27,-4,'#a0522d'],factory:[27,8,'#7f8c8d'],home:[-27,2,'#c9a063']};
export const BLD_LABEL={shop:['فروشگاه بذر','Seed shop'],market:['بازار','Market'],machine:['ماشین‌آلات','Machinery'],lab:['آزمایشگاه','Laboratory'],academy:['آکادمی','Academy'],barn:['دامداری','Ranch'],factory:['کارخانه‌ها','Factories'],home:['خانه (استراحت)','Home (rest)']};
const col=c=>new THREE.Color(c);const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),S=new THREE.Vector3();
function part(list,geo,color,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){let g=geo.index?geo.toNonIndexed():geo.clone();E.set(rx,ry,rz);Q.setFromEuler(E);M4.compose(V.set(x,y,z),Q,S.set(sx,sy,sz));g.applyMatrix4(M4);const c=col(color),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b;}g.setAttribute('color',new THREE.BufferAttribute(a,3));if(g.attributes.uv)g.deleteAttribute('uv');list.push(g);}
const G={box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(.5,.5,1,6),cone:new THREE.ConeGeometry(.5,1,6),sph:new THREE.IcosahedronGeometry(.5,0),sph2:new THREE.SphereGeometry(.5,8,6),disc:new THREE.CylinderGeometry(.5,.5,.1,8),plane:new THREE.PlaneGeometry(1,1)};
const shade=(c,k)=>{const x=col(c);x.multiplyScalar(k);return '#'+x.getHexString();};
function merged(list,mat){if(!list.length)return null;const g=mergeBufferGeometries(list,false);list.forEach(x=>x.dispose());const m=new THREE.Mesh(g,mat);return m;}
const VMAT=new THREE.MeshLambertMaterial({vertexColors:true});
// ---------------------------------------------------------------- plant meshes
export function stageIndex(p){const cr=p.crop;if(!cr)return -1;const c=cp(cr.id);if(cr.ready)return 5;const f=cr.prog/c.total;if(c.perennial&&plantAgeFactor(cr,c)===0){const y=cr.age/(YEAR*Math.max(c.juv,.5));return y<.15?0:y<.4?1:y<.7?2:3;}return f<.04?0:f<.15?1:f<.35?2:f<.6?3:f<.85?4:5;}
export function buildPlant(rec,stage,q,health,age01){
 const list=[],r=rec.game,m=r.morph,t=[.1,.22,.42,.66,.9,1][stage]*(health<.5?.8:1),leaf=shade(r.leaf,health<.5?.7:1),fruit=r.fruit;const n=q.n,rng=mulberry(hash(rec.id));
 const spots=[];const g=Math.ceil(Math.sqrt(n));for(let i=0;i<g;i++)for(let j=0;j<g;j++){if(spots.length<n)spots.push([(i+.5)/g*PL-PL/2+(rng()-.5)*.25,(j+.5)/g*PL-PL/2+(rng()-.5)*.25]);}
 for(const [x,z] of spots){
  if(m==='tree'||m==='palm'){const a=Math.max(.2,age01);const h=(m==='palm'?3.4:2.0)*a*(stage<2?.6:1),cr=(m==='palm'?1.2:1.35)*a;part(list,G.cyl,'#7a5230',x,h/2,z,.3*a+.1,h,.3*a+.1);
   if(m==='palm'){for(let k=0;k<6;k++)part(list,G.cone,leaf,x+Math.cos(k)*.5,h+.1,z+Math.sin(k)*.5,.35,1.7*a,.35,Math.sin(k)*1.1,0,-Math.cos(k)*1.1);}
   else{part(list,G.sph,leaf,x,h+cr*.35,z,cr*1.4,cr*1.1,cr*1.4);part(list,G.sph,shade(r.leaf,1.15),x+.2,h+cr*.7,z-.1,cr*.9,cr*.8,cr*.9);}
   if(stage>=4)for(let k=0;k<6;k++)part(list,G.sph,fruit,x+Math.cos(k*1.05)*cr*.55,h+cr*.3+(k%3)*.18,z+Math.sin(k*1.05)*cr*.55,.22,.22,.22);continue;}
  if(m==='cereal'||m==='forage'||m==='paddy'){for(let k=0;k<4;k++){const ox=(k%2-.5)*.4,oz=(Math.floor(k/2)-.5)*.4;part(list,G.cone,leaf,x+ox,.55*t,z+oz,.18,1.1*t,.18,(rng()-.5)*.3,0,(rng()-.5)*.3);if(stage>=4&&m!=='forage')part(list,G.cyl,fruit,x+ox,1.15*t,z+oz,.1,.4,.1);}continue;}
  if(m==='tall'){const h=2.3*t;part(list,G.cyl,leaf,x,h/2,z,.14,h,.14);for(let k=0;k<3;k++)part(list,G.box,leaf,x+(k-1)*.28,h*(.35+k*.2),z,.6*t,.05,.18,0,0,(k-1)*.5);if(stage>=4)part(list,G.disc,fruit,x,h+.05,z,.7,1,.7,1.0,0,0);continue;}
  if(m==='leafy'||m==='brassica'||m==='herb'){part(list,G.sph,leaf,x,.28*t,z,1.0*t+.1,.7*t+.05,1.0*t+.1);if(stage>=4)part(list,G.sph,m==='brassica'?fruit:shade(r.leaf,1.2),x,.35,z,.55*t,.5*t,.55*t);if(m==='herb'&&stage>=3)part(list,G.sph,fruit,x+.15,.6*t,z,.18,.18,.18);continue;}
  if(m==='root'||m==='bulb'||m==='tuber'){part(list,G.sph,leaf,x,.35*t,z,.8*t+.05,.7*t,.8*t+.05);if(stage>=4)part(list,G.cone,fruit,x+.1,.08,z,.22,.3,.22,Math.PI,0,0);continue;}
  if(m==='fruitveg'||m==='legume'||m==='shrub'||m==='flower'){const h=1.4*t;part(list,G.cyl,leaf,x,h/2,z,.1,h,.1);part(list,G.sph,leaf,x,h*.75,z,.75*t+.1,.7*t,.75*t+.1);if(stage>=3)for(let k=0;k<(m==='flower'?1:4);k++)part(list,G.sph,fruit,x+Math.cos(k*1.6)*.3,h*.55+k%2*.25,z+Math.sin(k*1.6)*.3,m==='flower'?.5:.22,m==='flower'?.18:.22,m==='flower'?.5:.22);continue;}
  if(m==='cucurbit'||m==='vine'){part(list,G.disc,leaf,x,.12,z,1.2*t+.1,1,1.2*t+.1);if(m==='vine'){part(list,G.cyl,'#7a5230',x,.9,z,.08,1.8,.08);part(list,G.sph,leaf,x,1.7*t,z,.9*t,.6*t,.9*t);}if(stage>=4)part(list,G.sph2,fruit,x+.35,.28,z-.2,m==='vine'?.3:.7,m==='vine'?.3:.55,m==='vine'?.3:.7);continue;}
  part(list,G.sph,leaf,x,.3*t,z,.6*t,.6*t,.6*t);}
 return merged(list,VMAT);}
// ---------------------------------------------------------------- world
export class World{
 constructor(canvas,opt){this.canvas=canvas;this.opt=opt;this.r=new THREE.WebGLRenderer({canvas,antialias:opt.profile!=='low',alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!opt.preserve});this.scene=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(55,1,.3,420);
  this.tex={};this.clock=new THREE.Clock();this.plots=[];this.player={x:0,z:10.5,face:Math.PI,mv:0,target:null};this.camS={yaw:0,pitch:.4,dist:15,mode:0};this.hour=7;this.bldMeshes={};this.pick=[];this.time=0;this.weather={kind:'clear'};this.setProfile(opt.profile||'high');
  this.sun=new THREE.DirectionalLight(0xffffff,1);this.sun.position.set(40,60,20);this.scene.add(this.sun);this.amb=new THREE.HemisphereLight(0xbfd8ff,0x556b3c,.7);this.scene.add(this.amb);this.sun.castShadow=this.prof.shadow;if(this.prof.shadow){this.r.shadowMap.enabled=true;this.sun.shadow.mapSize.set(1024,1024);const sc=this.sun.shadow.camera;sc.left=-45;sc.right=45;sc.top=45;sc.bottom=-45;sc.far=200;this.sun.target.position.set(0,0,0);this.scene.add(this.sun.target);}
  this.ground=new THREE.Mesh(new THREE.PlaneGeometry(520,520),new THREE.MeshLambertMaterial({color:0x7aa84a}));this.ground.rotation.x=-Math.PI/2;this.ground.receiveShadow=true;this.scene.add(this.ground);
  this.propsG=new THREE.Group();this.scene.add(this.propsG);this.plotG=new THREE.Group();this.scene.add(this.plotG);this.bldG=new THREE.Group();this.scene.add(this.bldG);
  this.makePlayer();this.makeWeather();this.resize();}
 setProfile(p){this.prof={low:{pr:1,shadow:false,plants:4,rain:250,far:110,fps:30},medium:{pr:1.25,shadow:false,plants:9,rain:600,far:170,fps:45},high:{pr:Math.min(2,window.devicePixelRatio||1),shadow:true,plants:9,rain:1100,far:240,fps:60}}[p]||this.prof;this.profName=p;if(this.r){this.r.setPixelRatio(this.prof.pr);}this.minDt=1/this.prof.fps;}
 loadTex(name,rep){const k=name;if(!this.tex[k]){const t=new THREE.TextureLoader().load(this.opt.base+'assets/tex/'+name+'.png');t.wrapS=t.wrapT=THREE.RepeatWrapping;this.tex[k]=t;}const t=this.tex[k].clone();t.needsUpdate=true;t.repeat.set(rep,rep);return t;}
 resize(){const w=this.canvas.clientWidth||innerWidth,h=this.canvas.clientHeight||innerHeight;this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();}
 makePlayer(){const g=new THREE.Group(),L=[];part(L,G.box,'#3b6ea5',0,.95,0,.55,.8,.34);part(L,G.box,'#e8c39e',0,1.55,0,.4,.4,.4);part(L,G.box,'#c9a063',0,1.78,0,.5,.12,.5);part(L,G.box,'#2f3e63',-.14,.4,0,.2,.8,.24);part(L,G.box,'#2f3e63',.14,.4,0,.2,.8,.24);part(L,G.box,'#3b6ea5',-.38,1.0,0,.14,.6,.14);part(L,G.box,'#3b6ea5',.38,1.0,0,.14,.6,.14);const m=merged(L,VMAT);m.castShadow=true;g.add(m);this.pm=m;this.playerG=g;this.scene.add(g);}
 makeWeather(){const n=1200,g=new THREE.BufferGeometry(),a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=(Math.random()-.5)*60;a[i*3+1]=Math.random()*30;a[i*3+2]=(Math.random()-.5)*60;}g.setAttribute('position',new THREE.BufferAttribute(a,3));this.rainM=new THREE.PointsMaterial({color:0xaaccff,size:.18,transparent:true,opacity:.7});this.rain=new THREE.Points(g,this.rainM);this.rain.frustumCulled=false;this.rain.visible=false;this.scene.add(this.rain);this.flash=0;}
 setRegion(rid,R){this.rid=rid;const v=R.vis;this.R=R;this.ground.material.map=this.loadTex(R.soil==='sand'||R.id==='desert'||R.id==='coastal'?'sand':R.vis.snow&&R.T[3]<-3?'snow':'grass',90);this.gBase=new THREE.Color(v.g).multiplyScalar(.66);this.ground.material.color.copy(this.gBase);this.ground.material.needsUpdate=true;
  for(const gr of [this.propsG,this.bldG,this.plotG]){while(gr.children.length){const o=gr.children.pop();if(o.geometry)o.geometry.dispose();}}
  this.buildProps(R);this.buildBuildings();this.plots=[];this.plotG.clear();this.pick=[];for(let i=0;i<COLS*ROWS;i++)this.makePlot(i);this.scene.fog=new THREE.Fog(v.fog,40,this.prof.far);this.scene.background=new THREE.Color(v.sky);}
 buildProps(R){const v=R.vis,rng=mulberry(hash(R.id)),T=[],H=[],W=[];const cnt={low:90,medium:170,high:260}[this.profName]||170;
  for(let i=0;i<cnt;i++){let x,z;do{x=(rng()-.5)*230;z=(rng()-.5)*230;}while(Math.abs(x)<36&&z>-26&&z<22||Math.hypot(x,z)<8);const s=.8+rng()*.9;const tr=v.tree;
   if(tr==='conifer'){part(T,G.cyl,'#6b4a2b',x,1,z,.4*s,2*s,.4*s);part(T,G.cone,'#2f6b3a',x,3*s,z,2.4*s,3*s,2.4*s);part(T,G.cone,'#3b7d46',x,4.6*s,z,1.7*s,2.4*s,1.7*s);}
   else if(tr==='palm'){part(T,G.cyl,'#9a7b4f',x,2.2*s,z,.35*s,4.4*s,.35*s);for(let k=0;k<6;k++)part(T,G.cone,'#3f9a3c',x+Math.cos(k)*.9*s,4.4*s,z+Math.sin(k)*.9*s,.45*s,2.4*s,.45*s,Math.sin(k)*1.2,0,-Math.cos(k)*1.2);}
   else if(tr==='cactus'){part(T,G.cyl,'#5f9a50',x,1.3*s,z,.6*s,2.6*s,.6*s);part(T,G.cyl,'#5f9a50',x+.6*s,1.8*s,z,.35*s,1.2*s,.35*s);}
   else if(tr==='olive'){part(T,G.cyl,'#7a6a52',x,.8*s,z,.35*s,1.6*s,.35*s);part(T,G.sph,'#8aa07a',x,2.1*s,z,2.4*s,1.6*s,2.4*s);}
   else if(tr==='broad'){part(T,G.cyl,'#6b4a2b',x,1.1*s,z,.45*s,2.2*s,.45*s);part(T,G.sph,'#3f8a3a',x,3*s,z,2.8*s,2.4*s,2.8*s);}
   if(v.rock&&rng()<.35)part(T,G.sph,'#8a8a85',x+2,.4,z+2,1.5*s,.9*s,1.2*s);}
  for(let i=0;i<(v.hills||0)*4+4;i++){const a=Math.PI+(rng()-.5)*4.2,d=85+rng()*55,s=22+rng()*34;part(H,G.cone,v.snow&&i%2?'#e8edf0':shade(v.g,.72),Math.cos(a)*d,s*.5,Math.sin(a)*d,s*1.3,s,s*1.3);if(v.snow||R.id==='mountain')part(H,G.cone,'#f4f7f9',Math.cos(a)*d,s*.82,Math.sin(a)*d,s*.5,s*.4,s*.5);}
  if(v.vol){part(H,G.cone,'#3a2f2c',-95,28,-120,70,56,70);part(H,G.cone,'#d9501e',-95,56,-120,10,6,10);}
  if(v.wind){this.turb=[];for(let i=0;i<6;i++){const x=-70+i*28,z=-62-(i%2)*10;part(T,G.cyl,'#eef0f2',x,9,z,.8,18,.8);const hub=new THREE.Group();hub.position.set(x,18,z+.6);const L=[];for(let k=0;k<3;k++){part(L,G.box,'#f6f6f6',0,0,0,.35,7,.12,0,0,k*2.094);L[L.length-1].translate(0,0,0);}const bl=merged(L,VMAT);bl.position.y=0;bl.children;hub.add(bl);this.propsG.add(hub);this.turb.push(hub);}}
  const a=merged(T,VMAT),b=merged(H,VMAT);if(a){a.castShadow=false;this.propsG.add(a);}if(b)this.propsG.add(b);
  if(v.water){const w=new THREE.Mesh(new THREE.PlaneGeometry(260,60),new THREE.MeshLambertMaterial({color:0x2e86c1,transparent:true,opacity:.85,map:this.loadTex('water',40)}));w.rotation.x=-Math.PI/2;w.position.set(0,.05,R.id==='coastal'?-95:60);this.propsG.add(w);this.waterM=w;}else this.waterM=null;
  const lp=[];for(const [x,z] of [[-8,24],[8,24],[0,26]])part(lp,G.cyl,'#8a8a8a',x,.05,z,3,.1,3);const path=new THREE.Mesh(new THREE.PlaneGeometry(90,5),new THREE.MeshLambertMaterial({color:0xb9a47a,map:this.loadTex('soil',20)}));path.rotation.x=-Math.PI/2;path.position.set(0,.04,-12);this.propsG.add(path);}
 buildBuildings(){this.bldMeshes={};for(const [k,[x,z,c]] of Object.entries(BLD)){const L=[];part(L,G.box,c,0,2.2,0,6,4.4,5);part(L,G.box,shade(c,.6),0,4.7,0,6.8,.7,5.8);part(L,G.box,'#3a2a1c',0,1.1,2.52,1.4,2.2,.1);part(L,G.box,'#dfeaf2',-1.8,2.6,2.52,1,1,.1);part(L,G.box,'#dfeaf2',1.8,2.6,2.52,1,1,.1);
   if(k==='barn'){part(L,G.box,'#c9b79a',0,6,0,4,1.6,4.5);}if(k==='factory'){part(L,G.cyl,'#6e6e6e',2.4,6.5,-1,1,5,1);}if(k==='lab'){part(L,G.sph2,'#d0e6f5',0,5.6,0,2,1.2,2);}if(k==='academy'){part(L,G.cone,'#d94f3d',0,6,0,6.4,1.8,5.6);}if(k==='shop'){part(L,G.box,'#f2d16b',0,3.4,2.7,6.4,.5,1.2);}
   const m=merged(L,VMAT);m.position.set(x,0,z);m.userData.bld=k;m.castShadow=true;this.bldG.add(m);this.bldMeshes[k]=m;this.pick.push(m);}}
 plotPos(i){const c=i%COLS,r=Math.floor(i/COLS);return [(c-(COLS-1)/2)*TILE,(r-(ROWS-1)/2)*TILE-1];}
 makePlot(i){const [x,z]=this.plotPos(i);const g=new THREE.Group();g.position.set(x,0,z);const soil=new THREE.Mesh(new THREE.BoxGeometry(PL,.3,PL),new THREE.MeshLambertMaterial({color:0x6b4b2b,map:this.loadTex('soil',2)}));soil.position.y=.1;soil.userData.plot=i;soil.receiveShadow=true;g.add(soil);
  const frame=new THREE.Mesh(new THREE.BoxGeometry(PL+.2,.06,PL+.2),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.0}));frame.position.y=.27;g.add(frame);
  const o={g,soil,frame,plant:null,key:'',gh:null,irr:null,i};this.plots[i]=o;this.plotG.add(g);this.pick.push(soil);}
 updatePlot(i,p,sel){const o=this.plots[i];if(!o)return;const m=o.soil.material;const sl=p.soil;const dry=new THREE.Color(0x9a7a4e),wet=new THREE.Color(0x3d2a18),till=p.till>.4?.85:1.1;const w=clamp(sl.m,0,1);m.color.copy(dry).lerp(wet,w).multiplyScalar(till);if(!p.owned){m.color.multiplyScalar(.55).lerp(new THREE.Color(0x7a8a5a),.5);}
  o.frame.material.opacity=sel?.55:p.owned?0:.22;o.frame.material.color.set(sel?0xffe066:p.owned?0xffffff:0xff7a59);
  const crop=p.crop;const st=crop?stageIndex(p):-1;const rec=crop?window.__crops(crop.id):null;const prof=this.prof.plants;const hb=crop?Math.round(crop.health*3):0;const age=crop?Math.round(plantAgeFactor?clamp(crop.age/(YEAR*Math.max(1,cp(crop.id).juv||1)+180),.15,1)*10:5):0;
  const key=(crop?crop.id+st+'|'+hb+'|'+age:'')+'|'+(p.weed>.4?1:0)+'|'+(p.gh|0)+'|'+(p.irr)+'|'+prof;
  if(key!==o.key){o.key=key;if(o.plant){o.g.remove(o.plant);o.plant.geometry.dispose();o.plant=null;}
   if(crop&&rec){const isT=rec.game.morph==='tree'||rec.game.morph==='palm';o.plant=buildPlant(rec,st,{n:isT?(prof>4?4:1):prof},crop.health,age/10);if(o.plant){o.plant.position.y=.25;o.plant.castShadow=this.prof.shadow;o.g.add(o.plant);}}
   if(o.weeds){o.g.remove(o.weeds);o.weeds.geometry.dispose();o.weeds=null;}if(p.weed>.4){const L=[],r=mulberry(i*7+1);for(let k=0;k<10;k++)part(L,G.cone,'#4f8a2f',(r()-.5)*PL*.9,.5,(r()-.5)*PL*.9,.25,.5,.25);o.weeds=merged(L,VMAT);o.weeds.position.y=.1;o.g.add(o.weeds);}
   if(o.gh){o.g.remove(o.gh);o.gh=null;}if(p.gh>0){const gm=new THREE.Mesh(new THREE.BoxGeometry(PL+.1,3,PL+.1),new THREE.MeshLambertMaterial({color:p.gh>=4?0xbfe8ff:0xdff3ff,transparent:true,opacity:.28}));gm.position.y=1.7;const e=new THREE.LineSegments(new THREE.EdgesGeometry(gm.geometry),new THREE.LineBasicMaterial({color:0xffffff}));gm.add(e);o.gh=gm;o.g.add(gm);}
   if(o.irr){o.g.remove(o.irr);o.irr=null;}if(p.irr!=='none'){const ir=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,PL,5),new THREE.MeshLambertMaterial({color:p.irr==='flood'?0x4aa3df:0x222222}));ir.rotation.z=Math.PI/2;ir.position.set(0,.32,-PL/2+.2);o.g.add(ir);o.irr=ir;}}
  if(crop&&o.plant&&crop.ready){o.plant.rotation.z=Math.sin(this.time*3+i)*.01;}}
 // project world point to screen px
 toScreen(x,y,z){V.set(x,y,z).project(this.cam);return [(V.x*.5+.5)*this.canvas.clientWidth,(-V.y*.5+.5)*this.canvas.clientHeight,V.z<1];}
 raycast(px,py){const rc=new THREE.Raycaster();rc.setFromCamera(new THREE.Vector2(px/this.canvas.clientWidth*2-1,-(py/this.canvas.clientHeight)*2+1),this.cam);const h=rc.intersectObjects(this.pick,false)[0];if(!h)return null;return h.object.userData;}
 setCamMode(m){this.camS.mode=m;const c=this.camS;if(m===0){c.pitch=.4;c.dist=15;c.yaw=0;}if(m===1){c.pitch=.35;c.dist=5.5;}if(m===2){c.pitch=1.2;c.dist=36;}if(m===3){c.yaw=Math.PI/4;c.pitch=.62;c.dist=34;}}
 update(dt,input,sim){this.time+=dt;const P=this.player;let wx=0,wz=0,mag=0;const len=Math.hypot(input.x,input.y),yaw=this.camS.yaw;
  if(len>.12){P.target=null;const fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);wx=rx*input.x-fx*input.y;wz=rz*input.x-fz*input.y;mag=Math.min(1,len);}
  else if(P.target){const dx=P.target.x-P.x,dz=P.target.z-P.z,d=Math.hypot(dx,dz);if(d<.7){const cb=P.target.cb;P.target=null;if(cb)cb();}else{wx=dx/d;wz=dz/d;mag=1;}}
  if(mag>0){const l=Math.hypot(wx,wz)||1,sp=(input.run?11:7)*mag*dt;P.x=clamp(P.x+wx/l*sp,-62,62);P.z=clamp(P.z+wz/l*sp,-62,62);P.face=Math.atan2(wx,wz);P.mv+=dt*10;}else P.mv=0;
  this.playerG.position.set(P.x,Math.abs(Math.sin(P.mv))*.07,P.z);this.playerG.rotation.y=lerp(this.playerG.rotation.y,P.face,.25);
  const c=this.camS;const off=[7,2,0,0][c.mode]||0;const tx=P.x-Math.sin(c.yaw)*off,tz=P.z-Math.cos(c.yaw)*off,ty=1.4;const cy=Math.cos(c.pitch)*c.dist,sy=Math.sin(c.pitch)*c.dist;this.cam.position.set(tx+Math.sin(c.yaw)*cy,ty+sy,tz+Math.cos(c.yaw)*cy);this.cam.lookAt(tx,ty,tz);
  // time of day
  const h=this.hour,ang=(h-6)/12*Math.PI;const day=clamp(Math.sin(ang),-.2,1);const k=clamp((day+.2)/.5,0,1);this.sun.position.set(Math.cos(ang)*70,Math.max(8,Math.sin(ang)*70),30);this.sun.intensity=.15+.95*clamp(day*1.4,0,1);this.amb.intensity=.28+.5*k;
  const sky=new THREE.Color(this.R?this.R.vis.sky:0x88ccff),night=new THREE.Color(0x0d1530),dusk=new THREE.Color(0xe08a4a);let sc=sky.clone().lerp(night,1-k);if(Math.abs(Math.sin(ang))<.18&&day>-.2)sc.lerp(dusk,.45);const wk=this.weather.kind;if(wk==='rain'||wk==='storm'||wk==='snow'||wk==='cloud')sc.lerp(new THREE.Color(0x8d99a6),wk==='cloud'?.35:.6);const snowy=(wk==='snow')||(this.R&&this.R.vis.snow&&this.season===3);if(this.gBase)this.ground.material.color.lerp(snowy?new THREE.Color(0xe6edf1):this.gBase,.06);this.scene.background=sc;if(this.scene.fog){this.scene.fog.color.copy(sc).lerp(new THREE.Color(this.R.vis.fog),.4*k);this.scene.fog.far=wk==='fog'?60:this.prof.far;this.scene.fog.near=wk==='fog'?5:40;}
  // weather particles
  const wet=wk==='rain'||wk==='storm'||wk==='snow';this.rain.visible=wet;if(wet){const snow=wk==='snow';const a=this.rain.geometry.attributes.position,n=Math.min(this.prof.rain,a.count);this.rain.geometry.setDrawRange(0,n);this.rainM.size=snow?.35:.16;this.rainM.color.set(snow?0xffffff:0xaaccff);for(let i=0;i<n;i++){let y=a.array[i*3+1]-(snow?3:22)*dt;if(y<0){y=28;a.array[i*3]=(Math.random()-.5)*60;a.array[i*3+2]=(Math.random()-.5)*60;}a.array[i*3+1]=y;}a.needsUpdate=true;this.rain.position.set(P.x,0,P.z);}
  if(wk==='storm'&&Math.random()<.004)this.flash=1;this.flash=Math.max(0,this.flash-dt*3);if(this.flash>0)this.amb.intensity+=this.flash*1.2;
  if(this.turb)for(const t of this.turb)t.children[0].rotation.z+=dt*1.5;if(this.waterM&&this.waterM.material.map)this.waterM.material.map.offset.x+=dt*.01;
  this.r.render(this.scene,this.cam);}
 dispose(){this.r.dispose();}
}
