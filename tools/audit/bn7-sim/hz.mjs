// Bevoelkerungs-Horizont hz (Stunden, wahlweise hz@Ranggrenze): node hz.mjs N Szenario hz...
import {sim,q} from "./mc.mjs";
const N=+process.argv[2],sc=process.argv[3];const m=(a,b,c)=>({str:a,def:a,dex:b,agi:c});
const I=[{t:12.6,mult:m(1.57,2.2,1.72),xm:1.75,bsm:1.03}];
const SC={bn72:{bsm:1.08,int:152},bn73:{bsm:1.12,int:153},bn13:{R:.45,sc:2,gymRate:.5},bn14:{R:.6,sc:2,gymRate:.5},bn10:{R:.8,sc:1},R1:{R:1,sc:1},R8:{R:.8,sc:1},R6:{R:.6,sc:2},R45:{R:.45,sc:2},norm:{},sup20:{supply:20},sup60:{supply:60},schwach:{bsm:.85},stark:{bsm:1.15},stadt13:{cityLead:1.05}}[sc];
let B;for(const h of process.argv.slice(4)){const t0=Date.now();const T=[];for(let i=0;i<N;i++)T.push(sim({...SC,target:180,rankLimit:4000,hz:+h.split('@')[0],hzMax:+(h.split('@')[1]||1e9),installs:structuredClone(I),seed:700+i,goals:[1000,4000,8000],marks:[12.5,26],end:45}));B??=T;
 const D=k=>{const d=T.map((x,i)=>(x[k]??45)-(B[i][k]??45)),a=d.reduce((s,x)=>s+x,0)/N,se=Math.sqrt(d.reduce((s,x)=>s+(x-a)**2,0))/N;return a.toFixed(1)+"+-"+se.toFixed(1)};
 const Q=k=>[.1,.5,.9].map(z=>q(T.map(x=>x[k]??45),z)).join("/");const M=g=>T.reduce((s,x)=>s+g(x),0)/N;
 console.log(sc.padEnd(8),"hz",h.padEnd(5),"| 1000:",Q("r1000"),"("+D("r1000")+") | 4000:",Q("r4000"),"("+D("r4000")+") | 8000:",Q("r8000"),"("+D("r8000")+") | Raids",M(x=>x.end.act.Raid.s+x.end.act.Raid.f).toFixed(0),"pop",M(x=>x.end.city.reduce((s,c)=>s+c.pop,0)/1e9).toFixed(2),"Dipl",M(x=>x.end.dipT||0).toFixed(0),((Date.now()-t0)/1e3).toFixed(0)+"s")}
