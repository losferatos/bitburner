import {sim,q} from "./mc.mjs";const N=200;
for(const [nm,o] of [["bsm1.00",{bsm:1}],["bsm1.08",{bsm:1.08,int:163}],["bsm1.12",{bsm:1.12,int:164}]])for(const level of ["max","opt"])for(const supply of [25,60]){
 const R=[];for(let i=0;i<N;i++)R.push(sim({...o,level,supply,seed:i+1,marks:[4,8,12.4]}));
 const m=(f)=>R.reduce((a,x)=>a+f(x),0)/N;
 console.log(nm,level,"supply",supply,"h4",q(R.map(x=>x.h4),.5),"h8",q(R.map(x=>x.h8),.5),"h12.4 10/50/90%",[.1,.5,.9].map(z=>q(R.map(x=>x["h12.4"]),z)).join("/"),"Raid",m(x=>x.end.act.Raid.s).toFixed(0)+"/"+m(x=>x.end.act.Raid.f).toFixed(0),"L"+m(x=>x.end.act.Raid.lv).toFixed(1),"exp",(m(x=>x.end.exp.agi)/1e3).toFixed(0)+"k","pop",(m(x=>x.end.city.reduce((a,c)=>a+c.pop,0))/1e9).toFixed(2),"Ver",m(x=>["Tracking","Bounty Hunter","Retirement"].reduce((a,n)=>a+x.end.act[n].s,0)).toFixed(0));}
