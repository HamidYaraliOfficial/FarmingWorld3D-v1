import fs from 'fs';
const files=fs.readdirSync('data').filter(f=>f.endsWith('.txt')).sort();let tot={},all=0;
for(const f of files){let g='?';for(const l of fs.readFileSync('data/'+f,'utf8').split('\n')){if(!l.trim()||l[0]==='#')continue;if(l[0]==='@'){g=l.split(' ')[0].slice(1);continue;}
 if(l[0]==='~'){const n=l.slice(1).split(';').filter(Boolean).length;tot[g]=(tot[g]||0)+n;all+=n;}else{tot[g]=(tot[g]||0)+1;all++;}}}
console.log(tot,'TOTAL',all);
