// echte Staende h12,4-12,9 und h25: hz im Vergleich, echter Einbau des Laufs
import fs from "node:fs";import {sim,q} from "./mc.mjs";import {fromSave} from "./from.mjs";
const B=new URL("../../../backups/",import.meta.url).pathname.slice(1);const N=+process.argv[2];const which=process.argv[3];
const ls=(d,p)=>fs.readdirSync(d).filter(f=>p.test(f)).sort().map(f=>fromSave(d+f));
const S={L1:()=>ls(B+"lauf1/",/BN7L1_.*pre-install/),L2:()=>ls(B+"lauf1/",/BN7L2_.*pre-install/),L3:()=>ls(B+"lauf1/",/BN7L3_.*pre-install/),jetzt:()=>ls(B,/BN7L1_2026-12.*pre-install/)}[which]();
const a=S[0],b=S[1];const dh=b.h-a.h;console.log(which,"Start h",a.h.toFixed(1),"Rang",a.start.rank.toFixed(0),"-> echt h",b.h.toFixed(1),b.start.rank.toFixed(0),"pop",(b.start.city.reduce((s,c)=>s+c.pop,0)/1e9).toFixed(2));
let Z;for(const h of process.argv.slice(4)){const T=[];for(let i=0;i<N;i++)T.push(sim({start:a.start,...a.extra,target:180,rankLimit:4000,hz:+h,installs:[{t:0,mult:b.extra.mult,xm:b.extra.xm,bsm:b.extra.bsm/a.extra.bsm}],seed:i+1,marks:[dh,dh+8],goals:[4000,8000,15000],end:32}));Z??=T;
 const D=k=>{const d=T.map((x,i)=>(x[k]??32)-(Z[i][k]??32)),m=d.reduce((s,x)=>s+x,0)/N;return m.toFixed(1)+"+-"+(Math.sqrt(d.reduce((s,x)=>s+(x-m)**2,0))/N).toFixed(1)};
 const Q=k=>[.1,.5,.9].map(z=>q(T.map(x=>x[k]??32),z)).join("/");const K=Object.keys(T[0]).filter(k=>k[0]==="h");
 console.log("  hz",h.padEnd(4),K.map(k=>"h"+(a.h+ +k.slice(1)).toFixed(0)+" "+Q(k)).join(" "),"| 4000",Q("r4000"),"("+D("r4000")+") 8000",Q("r8000"),"("+D("r8000")+") 15000",D("r15000"),"pop",(T.reduce((s,x)=>s+x.end.city.reduce((s,c)=>s+c.pop,0),0)/N/1e9).toFixed(2),"Raids",(T.reduce((s,x)=>s+x.end.act.Raid.s+x.end.act.Raid.f,0)/N).toFixed(0))}
