// Lohnt ein frueherer Einbau? Zwei Schritte, beide gegen echte Sicherungen:
//   node tools/audit/bn7-sim/inst.mjs cal <pre-install> <danach> <spaeter> [N]   Eichung ueber einen Einbau hinweg
//   node tools/audit/bn7-sim/inst.mjs when <Sicherung> <Konto> [N]               jetzt / +2,3 h / +10,5 h
// Stuecke und Preise in `when` gelten fuer den Stand vom 01.01.2027 (IPU, Vangelis Virus, Power Cells wartend).
import {sim,q} from "./mc.mjs";import {fromSave} from "./from.mjs";import {load} from "./static.mjs";
const [mode,...r]=process.argv.slice(2);const avg=z=>z.reduce((x,y)=>x+y,0)/z.length,pop=s=>s.city.reduce((n,c)=>n+c.pop,0)/1e9;
// NeuroFlux-Stufen aus dem Konto (BN7: Geldfaktor 3, SF11.3: 1,767 je wartendem Stueck).
const nfg=(lvl,queued,money)=>{let n=0,p=750e3*1.14**lvl*3*1.767**queued;while(money>=p){money-=p;n++;p*=1.14*1.767}return n};
if(mode==="cal"){const N=+(r[3]||60),[a,b,c]=r.slice(0,3).map(fromSave),h=c.h-a.h;
 const installs=[{t:0,mult:b.extra.mult,xm:b.extra.xm,bsm:b.extra.bsm/a.extra.bsm}];
 for(const supply of [3,12,40]){const T=[];for(let i=0;i<N;i++)T.push(sim({start:a.start,...a.extra,hack:150,supply,installs,seed:i+1,marks:[h]}));const v=T.map(x=>x["h"+h]),e=T.map(x=>x.end);
  console.log("supply",supply,"| nach",h.toFixed(1),"h Rang echt",c.start.rank.toFixed(0),"Modell",avg(v).toFixed(0),`(${q(v,.1)}-${q(v,.9)})`,"| Raids echt",(c.start.act.Raid.s-a.start.act.Raid.s)+"/"+(c.start.act.Raid.f-a.start.act.Raid.f),"Modell",["s","f"].map(k=>avg(e.map(x=>x.act.Raid[k]-a.start.act.Raid[k])).toFixed(0)).join("/"),"| Pop echt",pop(c.start).toFixed(2),"Modell",avg(e.map(pop)).toFixed(2));}
}else{const N=+(r[2]||120),a=fromSave(r[0]),m=a.extra.mult,cash=+r[1];const {p}=load(r[0]);const lvl=Math.max(0,...p.augmentations.filter(x=>/NeuroFlux/.test(x.name)).map(x=>x.level));
 console.log("Eichung NFG: 6 ->",6+nfg(6,3,10.45e9),"(echt 14), 14 ->",14+nfg(14,3,4.45e9),"(echt 19); eingebaut",lvl);
 const I=(t,queued,money,f={})=>{const k=nfg(lvl,queued,money),n=1.01**k;return{k,inst:[{t,mult:{str:m.str*n*(f.str||1),def:m.def*n*(f.def||1),dex:m.dex*n,agi:m.agi*n*(f.agi||1)},xm:a.extra.xm*n,bsm:1.02*1.04*1.05*n}]}};
 const V={"jetzt":I(.4,3,cash),"+2,3h LC-V2":I(2.3,4,cash+11e9,{agi:1.1,def:1.1}),"+10,5h LC-V2+Rib":I(10.5,5,cash+58e9,{agi:1.1,def:1.21,str:1.1})};const M=[24,36,48];
 for(const supply of [3,12]){const res={};for(const k in V)res[k]=Array.from({length:N},(_,i)=>sim({start:a.start,...a.extra,supply,installs:structuredClone(V[k].inst),seed:i+1,marks:M}));const z=Object.values(res)[2];
  for(const k in V)console.log("supply",supply,k.padEnd(18),"NFG +"+V[k].k,M.map(h=>{const d=res[k].map((x,i)=>Math.log(x["h"+h]/z[i]["h"+h])),mm=avg(d),se=Math.sqrt(avg(d.map(x=>(x-mm)**2))/N);return "h"+h+" "+avg(res[k].map(x=>x["h"+h])).toFixed(0)+" ("+(100*mm).toFixed(0)+"+-"+(100*se).toFixed(0)+"%)"}).join("  "));}}
