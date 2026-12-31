import {sim,q} from "./mc.mjs";import {fromSave} from "./from.mjs";import {load} from "./static.mjs";
const [file,ns,money,spend]=process.argv.slice(2);const N=+ns;const a=fromSave(file);const {b}=load(file);
for(const n of["Tracking","Bounty Hunter","Retirement"])a.start.cnt[n]=b.contracts[n].data.count;
console.log("Geld",(+money/1e6).toFixed(2)+"M","Ausgaben",spend||0);let Z;
for(const [name,o] of [["kammer",{hpMode:"kammer"}],["krank ab 50%",{hpMode:"krank"}],["krank ab 75%",{hpMode:"krank",hpAt:.75}],["krank ab 30%",{hpMode:"krank",hpAt:.3}],["nie ruhen",{hpMode:"nie"}]]){const T=[];for(let i=0;i<N;i++)T.push(sim({start:a.start,...a.extra,...o,money:+money,spend:+(spend||0),target:0,seed:i+1,marks:[.25,.5,1,2]}));Z??=T;
 const D=k=>{const d=T.map((x,i)=>x[k]-Z[i][k]),mm=d.reduce((s,x)=>s+x,0)/N;return (mm>=0?"+":"")+mm.toFixed(0)+"+-"+(Math.sqrt(d.reduce((s,x)=>s+(x-mm)**2,0))/N).toFixed(0)};
 console.log(name.padEnd(14),"Rang h0.5",D("h0.5"),"h1",D("h1"),"h2",D("h2"),"| min bis 2/5/10M",[2,5,10].map(g=>[.5,.9].map(z=>q(T.map(x=>x["m"+g]??999),z).toFixed(0)).join("-")).join("  "),"| Geld h0.5",(q(T.map(x=>x["g0.5"]),.5)/1e6).toFixed(1)+"M h1",(q(T.map(x=>x.g1),.5)/1e6).toFixed(1)+"M","Krh",(T.reduce((s,x)=>s+x.end.hosp,0)/N).toFixed(0))}
