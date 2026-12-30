import {sim,q} from "./mc.mjs";const [sc,...ts]=process.argv.slice(2);const N=100;const m=(a,b,c)=>({str:a,def:a,dex:b,agi:c});
const I=[{t:12.6,mult:m(1.57,2.2,1.72),xm:1.75,bsm:1.03}];
const SC={bn7:{},bn7gymLangsam:{gymRate:.6},bn7stark:{bsm:1.1},bn7schwach:{bsm:.9},R1:{R:1,sc:1},R1stark:{R:1,sc:1,bsm:1.1},R1halb:{R:1,sc:1,gymRate:.5},bn7halb:{gymRate:.5},bn10:{R:.8,sc:1},bn13halb:{R:.45,sc:2,gymRate:.5},bn14:{R:.6,sc:2,gymRate:.5}}[sc];let B;
for(const t of ["0",...ts]){const T=[];for(let i=0;i<N;i++)T.push(sim({...SC,target:+t,installs:I,seed:900+i,marks:[12.5,26],goals:[1000,4000],end:40}));B??=T;
 const D=(k)=>{const d=T.map((x,i)=>(x[k]??40)-(B[i][k]??40)),a=d.reduce((s,x)=>s+x,0)/N,se=Math.sqrt(d.reduce((s,x)=>s+(x-a)**2,0))/N;return`${a.toFixed(1)}+-${se.toFixed(1)}`};
 console.log(sc.padEnd(13),"Ziel",(t==="0"?"100(heute)":t).padEnd(10),"Gym",(T.reduce((s,x)=>s+(x.end.gym||0),0)/N).toFixed(1)+"h","h12,5",[.1,.5,.9].map(z=>q(T.map(x=>x["h12.5"]??4000),z)).join("/").padEnd(15),"h26",[.1,.5].map(z=>q(T.map(x=>x.h26??4000),z)).join("/").padEnd(10),"| 1000:",q(T.map(x=>x.r1000??40),.5),"("+D("r1000")+") | 4000:",q(T.map(x=>x.r4000??40),.5),"("+D("r4000")+")")}
