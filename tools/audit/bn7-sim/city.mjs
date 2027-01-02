// Stadtwahl im Modell (02.01.2027): Regeln aus blade.js (grobe Regel, umzugWahl, Feinwahl, Hysterese 50/47) gegeneinander.
//   node tools/audit/bn7-sim/city.mjs cal [N]                      Eichung an drei echten Abschnitten
//   node tools/audit/bn7-sim/city.mjs cmp <N> <Zeit,Zeit> [JSON]   Regeln ab Sicherungen des laufenden BN7.1 (Muster 2026-12-31T21-30)
//   node tools/audit/bn7-sim/city.mjs old <N> <Muster> [JSON]      Regeln ab den pre-install-Staenden aus backups/lauf1 (Muster _BN7L1)
// Regelfelder: minComms (Gemeinden des Umzugsziels, alt 55), gateClean (Raid-Sperre ohne hiesiges Chaos), qClean (Mindestvorsprung ohne hiesiges Chaos unter 55 Gemeinden), v (Vorsprung, 2),
// clean (hiesiges Chaos auch im Vergleich heraus), H (Stunden, ueber die sich das Aufraeumen lohnen muss), max (Laeufe, 150).
import fs from "node:fs";import {sim,q} from "./mc.mjs";import {fromSave} from "./from.mjs";
const B=new URL("../../../backups/",import.meta.url).pathname.slice(1);const avg=z=>z.reduce((x,y)=>x+y,0)/z.length;const [mode,Ns,sel,js]=process.argv.slice(2);const N=+(Ns||100);
const V=JSON.parse(js||'{"alt (55)":{},"neu (20)":{"minComms":20,"gateClean":1,"qClean":1.5}}');const KN={6:{R:1,sc:1},7:{R:.6,sc:2},10:{R:.8,sc:1},13:{R:.45,sc:2},14:{R:.6,sc:2}};
const g=t=>B+fs.readdirSync(B).find(f=>f.includes("BN7L1_"+t)&&/hourly/.test(f));
// Diplomacy wirkt 1,72-fach gegen die Formel (gemessen 01./02.01.: 48 bis 55 min statt 84 bis 93), weil ein Sleeve mitfaehrt; er faehrt auch waehrend der Raids.
const run=(a,cp,i,o)=>{const c=a.extra.cha,dip=1.72*(c**.045+c/1000);return sim({start:a.start,...a.extra,dip,slDip:.72/1.72*dip,supply:3,cp,seed:i+1,...o})};
if(mode==="cal"){for(const [x,y] of [["2026-12-31T18-30","2027-01-01T01-30"],["2027-01-01T01-30","2027-01-01T11-30"],["2027-01-01T13-30","2027-01-02T00-30"]]){const a=fromSave(g(x)),b=fromSave(g(y)),h=b.h-a.h,R=Array.from({length:N},(_,i)=>run(a,{},i,{marks:[h]})),v=R.map(r=>r["h"+h]),pop=s=>(s.city.reduce((n,c)=>n+c.pop,0)/1e9).toFixed(2);
 console.log(x,h.toFixed(1)+"h Rang",a.start.rank.toFixed(0),"echt",b.start.rank.toFixed(0),"Modell",avg(v).toFixed(0),`(${q(v,.1).toFixed(0)}-${q(v,.9).toFixed(0)})`,"Raids echt",(b.start.act.Raid.s-a.start.act.Raid.s)+"/"+(b.start.act.Raid.f-a.start.act.Raid.f),"Modell",["s","f"].map(k=>avg(R.map(r=>r.end.act.Raid[k]-a.start.act.Raid[k])).toFixed(0)).join("/"),"Pop echt",pop(b.start),"Modell",avg(R.map(r=>+pop(r.end))).toFixed(2),"Diplomacy h",(avg(R.map(r=>r.end.dipT||0))/60).toFixed(1))}}
else{const L=mode==="old"?fs.readdirSync(B+"lauf1/").filter(f=>new RegExp(sel).test(f)&&/pre-install/.test(f)).sort().map(f=>B+"lauf1/"+f):sel.split(",").map(g);const M=mode==="old"?[6,12]:[12,24];
 for(const f of L){const a=fromSave(f),kn=KN[+f.match(/_BN(\d+)L/)[1]];let Z;const line=[];for(const k in V){const T=Array.from({length:N},(_,i)=>run(a,V[k],i,{...kn,marks:M}));Z??=T;
  line.push("  "+k.padEnd(10)+M.map(h=>{const d=T.map((x,i)=>Math.log(Math.max(1,x["h"+h])/Math.max(1,Z[i]["h"+h]))),m=avg(d);return `h${h} ${avg(T.map(x=>x["h"+h])).toFixed(0)} (${(100*m).toFixed(0)}+-${(100*Math.sqrt(avg(d.map(x=>(x-m)**2))/N)).toFixed(0)}%)`}).join("  ")+"  Umzuege "+avg(T.map(t=>t.end.nU||0)).toFixed(1))}
  console.log(f.match(/BN\d+L\d_[\dT-]+/)[0],"Rang",a.start.rank.toFixed(0)+"\n"+line.join("\n"))}}
