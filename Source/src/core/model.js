import {clamp,mulberry,hash} from './rng.js';
export const YEAR=360, SEASON_LEN=90;
export const seasonOf=d=>Math.floor(((d%YEAR)+YEAR)%YEAR/SEASON_LEN);
/** seasonal mean temperature curve for a region (day-of-year 0..359, spring starts at 0) */
export function meanTemp(r,d){const m=(r.T[1]+r.T[3])/2,A=(r.T[1]-r.T[3])/2;return m+A*Math.cos(2*Math.PI*(((d%YEAR)+YEAR)%YEAR-135)/YEAR);}
export function tempFactor(T,c){
  if(T<=c.tm||T>=c.tx)return 0;
  if(T<c.to[0])return (T-c.tm)/(c.to[0]-c.tm);
  if(T>c.to[1])return (c.tx-T)/(c.tx-c.to[1]);
  return 1;
}
export function phFactor(ph,c){const [a,b]=c.ph;if(ph>=a&&ph<=b)return 1;const d=ph<a?a-ph:ph-b;return clamp(1-d*.35,.15,1);}
export function ecFactor(ec,c){const th=c.sa;if(ec<=th)return 1;return clamp(1-(ec-th)*.12,.1,1);}
/** Region suitability for a crop record (open field). Returns {score,season,notes[]} */
export function suitability(c,r,gh){
  let best=0,bs=c.ss[0];
  const total=c.life==='a'?c.days:360;
  for(const s of c.ss){
    let acc=0,n=0,frostKill=false;
    for(let k=0;k<total;k+=6){
      const d=s*SEASON_LEN+10+k,T=meanTemp(r,d);
      const Tn=T-r.dT/2;
      if(!gh&&Tn<c.tm+(c.life==='a'?0:-0)&&c.life==='a')frostKill=true;
      acc+=Math.pow(tempFactor(T,c),1.5);n++;
    }
    let f=acc/Math.max(n,1);
    if(frostKill)f*=.55;
    if(c.life!=='a'){const wmin=Math.min(...r.T)-r.dT/2-r.frost*4;if(wmin<c.tm)f*=.2+.8*clamp(1-(c.tm-wmin)/12,0,1);}
    if(c.chill){const chillDays=r.T.filter(t=>t<7).length*90*.8+(r.T[3]<7?0:0);if(chillDays*8<c.chill*0.5)f*=.6;}
    if(f>best){best=f;bs=s;}
  }
  const soil=phFactor(r.ph,c)*ecFactor(r.ec,c);
  const dry=r.drought*(1-c.dr)*.5;
  const score=clamp(best*soil*(1-dry),0,1);
  return {score:+score.toFixed(2),season:bs};
}
