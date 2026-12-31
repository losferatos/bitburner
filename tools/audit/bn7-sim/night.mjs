// Eichung an echten Abschnitten ohne Einbau dazwischen: Rang, Raids, Vertraege, Bevoelkerung, Exp
import fs from "node:fs";import {sim,q} from "./mc.mjs";import {fromSave} from "./from.mjs";
const B=new URL("../../../backups/",import.meta.url).pathname.slice(1);const all=fs.readdirSync(B);
const g=(p)=>B+all.find(f=>f.includes("BN7L1_2026-12-"+p));
const seg=[["30T20-30","31T00-30"],["31T00-30","31T03-30"],["30T20-30","31T03-30"],["31T04-30","31T08-30"]];
const N=+process.argv[2]||80;const V=JSON.parse(process.argv[3]||"{}");
const con=["Tracking","Bounty Hunter","Retirement"];
import {load} from "./static.mjs";
for(const [x,y] of seg){let a,b;try{a=fromSave(g(x));b=fromSave(g(y))}catch(e){console.log(x,e.message);continue}
 const la=load(g(x)).b,lb=load(g(y)).b;const ca=con.reduce((s,n)=>s+la.contracts[n].data.successes+la.contracts[n].data.failures,0),cb=con.reduce((s,n)=>s+lb.contracts[n].data.successes+lb.contracts[n].data.failures,0);
 const R=[];const dh=b.h-a.h;for(let i=0;i<N;i++)R.push(sim({start:a.start,...a.extra,seed:i+1,marks:[dh],target:180,...V}));const m=f=>R.reduce((s,r)=>s+f(r),0)/N;const k=Object.keys(R[0]).find(z=>z[0]==="h");
 const pop=c=>c.reduce((s,z)=>s+z.pop,0)/1e9;
 console.log(x,"->",y,dh.toFixed(1)+"h Rang",a.start.rank.toFixed(0),"echt",b.start.rank.toFixed(0),"Modell",[.1,.5,.9].map(z=>q(R.map(r=>r[k]),z)).join("/"),"| Raids echt",(b.start.act.Raid.s-a.start.act.Raid.s)+"/"+(b.start.act.Raid.f-a.start.act.Raid.f),"Modell",m(r=>r.end.act.Raid.s-a.start.act.Raid.s).toFixed(0)+"/"+m(r=>r.end.act.Raid.f-a.start.act.Raid.f).toFixed(0),"| Vertr echt(inkl Sl)",cb-ca,"Modell",m(r=>con.reduce((s,n)=>s+(r.end.cntA?.[n]||0),0)).toFixed(0),"| Pop",pop(a.start.city).toFixed(2),"echt",pop(b.start.city).toFixed(2),"Modell",m(r=>pop(r.end.city)).toFixed(2),"| agi-Exp echt",(b.start.exp.agi/1e3).toFixed(0),"Modell",m(r=>r.end.exp.agi/1e3).toFixed(0),"Dipl",m(r=>r.end.dipT||0).toFixed(0))}
