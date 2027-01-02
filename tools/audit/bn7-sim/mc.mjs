// Monte Carlo BN7: Spieler mit Raid/Vertraegen, 6 Staedte, Regelwerk aus Bladeburner.ts (v301).
import {ACT,mults,chance,time,stamCost,diffOf} from "./static.mjs";
export function rng(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const CON=["Tracking","Bounty Hunter","Retirement"],COST={"Blade's Intuition":[3,2.1],"Digital Observer":[2,2.1],"Short-Circuit":[2,2.1],Reaper:[2,2.1],"Evasive System":[2,2.1],Tracer:[2,2.1],"Cyber's Edge":[1,3],Hyperdrive:[1,2.5],Overclock:[3,1.4],Cloak:[2,1.1],Datamancer:[3,1]};
// Anteil der Punkte, der im Bot in raidwirksame Faehigkeiten ging (aus den Spielstaenden: 53 %).
const RAIDSK=["Blade's Intuition","Digital Observer","Short-Circuit","Reaper","Evasive System"];
const REST={Tracer:.09,Datamancer:.15,Overclock:.07,Hyperdrive:.08,"Cyber's Edge":.05,Cloak:.03};
export function sim(o){
 const r=rng(o.seed),ri=(a,b)=>a+Math.floor(r()*(b-a+1));
 const st=o.start?structuredClone(o.start):{t:o.t0??.75,exp:{str:3600,def:3600,dex:3600,agi:3600},rank:0,maxRank:0,tsp:0,sk:{},spent:{raid:0},
  act:{Raid:{lv:1,s:0,f:0},Tracking:{lv:1,s:0,f:0},"Bounty Hunter":{lv:1,s:0,f:0},Retirement:{lv:1,s:0,f:0}},cnt:{Tracking:60,"Bounty Hunter":50,Retirement:50},
  city:Array.from({length:6},()=>({pop:ri(1e9,1.5e9),chaos:0,comms:ri(5,150)})),here:0,stam:40,bonus:0};
 const inst=[...(o.installs||[])];let mult=o.mult??{str:1.5,def:1.5,dex:1.5,agi:1.5};let xm=o.xm??1.5,bsmX=1;const out={};const marks=[...(o.marks||[])];let evT=ri(240,600)/3600,ruhe=false,lastMove=-9;
 const stats=()=>{const S={hack:o.hack??135,cha:o.cha??100,int:o.int??151};for(const n of["str","def","dex","agi"])S[n]=Math.floor(mult[n]*(32*Math.log(st.exp[n]+534.6)-200));return S};
 if(o.gymH){for(const n of["str","def","dex","agi"])st.exp[n]+=o.gymH*3600*15*1.09*xm/1.5/4*(o.gymRate??1);st.t+=o.gymH;}
 if(o.start0)for(const n of["str","def","dex","agi"])st.exp[n]+=o.start0*3600*15*1.09*xm/1.5/4*(o.gymRate??1);
 let S=stats(),M=mults(st.sk);const hpMax=()=>Math.floor(10+S.def/10);if(o.hpMode){st.hp??=hpMax();st.money??=o.money??1e6;st.chamber=0;st.hosp=0;st.paid=0}
 const heal=()=>{const c=Math.max(0,Math.min(st.money*.1,(hpMax()-st.hp)*1e5));st.money-=c;st.paid+=c;st.hosp++;st.hp=hpMax()};let hpRuhe=false;
 const buy=()=>{const tsp=Math.max(st.tsp,Math.floor(st.maxRank/3));st.tsp=tsp;
  for(;;){let b=null;for(const n of RAIDSK){const c=(COST[n][0]+(st.sk[n]||0)*COST[n][1])*(o.sc??2),g={"Blade's Intuition":3,"Digital Observer":4,"Short-Circuit":5.5,Reaper:1.6,"Evasive System":1.7}[n];const L=st.sk[n]||0,v=Math.log((1+g*(L+1)/100)/(1+g*L/100))/c;if(!b||v>b.v)b={n,c,v}}
   if(st.spent.raid+b.c<=tsp*.53){st.spent.raid+=b.c;st.sk[b.n]=(st.sk[b.n]||0)+1}else break}
  for(const n in REST){const c=()=>(COST[n][0]+(st.sk[n]||0)*COST[n][1])*(o.sc??2);while((st.spent[n]||0)+c()<=tsp*REST[n]){st.spent[n]=(st.spent[n]||0)+c();st.sk[n]=(st.sk[n]||0)+1}}
  M=mults(st.sk)};
 buy();
 const R=o.R??.6,bsm0=o.bsm??1;const p=(n,lv,c,cs=1)=>chance(ACT[n],lv,S,M,c.pop,c.chaos,cs,bsm0*bsmX);
 const maxS=()=>((S.agi*M.agi)**.8+st.bonus)*M.stam,reg=()=>(.0085+maxS()/7e4)*(S.agi*M.agi)**.17*M.stam;
 const val=(n,lv,c)=>{const a=ACT[n],pr=p(n,lv,c),t=time(a,lv,S,M)*(1),V=stamCost(diffOf(a,lv))/t,Z=maxS()*.01/60,f=Math.min(1,(reg()+Z)/(V+Z));let te=t;if(n==="Raid"){const d=o.dip??1.35;const nahe=o.chaosCost===0?0:Math.max(0,Math.min(1,(c.chaos-40)/10));te+=nahe*3/d*60;te+=.7*(pr*.01+(1-pr)*.0075)*(st.maxRank<(o.hzMax??1e9)?(o.hz??1):1)*3600}
 const net=a.rf**(lv-1)*(pr*a.g*R-(1-pr)*a.l);return{n,lv,pr,t,net,raw:net/t*60*f,v:net/te*60*f}};
 const bestRaid=(c)=>{const L=st.act.Raid.lv;const top=val("Raid",L,c);if(!o.level||o.level==="max")return top;let b=null;for(let l=1;l<=L;l++){const v=val("Raid",l,c);if(!b||v.v>b.v)b=v}return b.v>top.v+Math.abs(top.v)*(o.lead??0)+(o.leadAbs??0)?b:top};
 const adv=(sec)=>{st.t+=sec/3600;st.stam=Math.min(maxS(),st.stam+reg()*sec);
  for(const n of CON)st.cnt[n]+=sec*(o.supply??40)/3600;
  for(const c of st.city)c.chaos=Math.max(0,c.chaos-1e-4*sec);
  while(st.t>=evT){evT+=ri(240,600)/3600;const x=r(),c=st.city[ri(0,5)],d=st.city[ri(0,5)];
   if(x<=.05){c.comms++;c.pop*=1+ri(10,20)/100}else if(x<=.1||(x>.3&&x<=.5)){const q=x<=.1?ri(10,20)/100:ri(3,15)/100;const k=c.pop*q;c.pop-=k;d.pop+=k}
   else if(x<=.3)c.pop*=1+ri(8,24)/100;else if(x<=.7)c.chaos=(c.chaos+1)*(1+ri(5,20)/100);else if(x<=.9)c.pop*=1-ri(8,20)/100}
  if(st.money!==undefined){for(const g of [2e6,5e6,10e6])if(out["m"+g/1e6]===undefined&&st.money>=g)out["m"+g/1e6]=st.t*60}while(marks.length&&st.t>=marks[0]){if(st.money!==undefined)out["g"+marks[0]]=st.money;out["h"+marks[0]]=Math.round(st.rank);marks.shift()}
  for(const g of o.goals||[])if(out["r"+g]===undefined&&st.rank>=g)out["r"+g]=+st.t.toFixed(2)};
 const end=o.end??(o.marks?Math.max(...o.marks)+.01:40);const goal=o.goals?Math.max(...o.goals):Infinity;
 while(st.t<end&&st.rank<goal){
  if(inst.length&&st.t>=inst[0].t){const I=inst.shift();for(const n of["str","def","dex","agi"])st.exp[n]=3600*I.xm/1.5;mult=I.mult;xm=I.xm;bsmX=I.bsm??1;st.gymUsed=0;adv(.6*3600);if(o.gymH){for(const n of["str","def","dex","agi"])st.exp[n]+=o.gymH*3600*15*1.09*xm/1.5/4*(o.gymRate??1);adv(o.gymH*3600)}S=stats()}
  if(st.stam<maxS()*.51)ruhe=true;else if(st.stam>=maxS()*.56)ruhe=false;
  if(ruhe){adv(60);st.stam=Math.min(maxS(),st.stam+maxS()*.01);continue}
  if(o.target&&st.rank<(o.rankLimit??4000)){const low=["str","def","dex","agi"].reduce((a,n)=>S[n]<S[a]?n:a,"str");if(S[low]<o.target){const sec=o.free?30:300;if(o.free){for(const n of["str","def","dex","agi"])st.exp[n]+=30*xm;st.bonus+=.04}else st.exp[low]+=sec*15*1.09*xm/1.5*(o.gymRate??1);adv(sec);st.gym=(st.gym||0)+sec/3600;S=stats();continue}}
  if(o.hpMode){const m=hpMax();if(st.money>10e6){if(st.hp<m*.75)heal()}else if(o.hpMode==="krank"){if(st.hp<m*(o.hpAt??.5))heal()}if(o.hpMode!=="nie"&&st.hp<m*.5)hpRuhe=true;else if(st.hp>=m*.75)hpRuhe=false;if(hpRuhe){adv(60);st.hp=Math.min(m,st.hp+2);st.stam=Math.min(maxS(),st.stam+maxS()*.01);st.chamber+=1;continue}}
  let c=st.city[st.here];
  if(o.cp){ // Stadtlogik wie blade.js: grobe Regel, Umzug mit Aufraeumen, Feinwahl, Hysterese 50/47
   const CF=x=>x>50?Math.sqrt(x-49):1,P7=x=>(x/1e9)**.7,here=st.here;const mins=x=>x>50?Math.log(x/47)/-Math.log(1-o.dip/100):0;
   if(st.mv&&!(c.chaos>=47))st.mv=false;
   if(!st.mv){const V=x=>x.pop/CF(x.chaos);let bi=-1,bv=V(c);st.city.forEach((x,i)=>{if(i===here)return;if(x.comms<3&&!(V(x)>4*V(c)))return;if(V(x)>bv){bv=V(x);bi=i}});
    if(bi>=0&&bv>2*V(c)){st.here=bi;st.nC=(st.nC||0)+1}
    else if(!st.clean){let u=-1,uq=0;const raidP=c.comms>0?p("Raid",st.act.Raid.lv,o.cp.gateClean?{...c,chaos:Math.min(c.chaos,50)}:c):0;
     if(raidP<.6)st.city.forEach((x,i)=>{if(i===here||!(x.chaos>50)||!(x.pop>=c.pop))return;const m=mins(x.chaos),mBot=m*1.72;let low=false;
       if(!(x.comms>=(o.cp.minComms??55))){if(!(c.comms<20))return;low=true}
       if(mBot>(low?90:(o.cp.max??150)))return;
       const q=P7(x.pop)/(P7(c.pop)/(o.cp.clean?1:CF(c.chaos)));
       if(!low&&x.comms<55&&!(P7(x.pop)/P7(c.pop)>(o.cp.qClean??0)))return;
       if(o.cp.H){const H=o.cp.H*60,net=q*Math.max(0,H-(m))/Math.max(1,H-mins(c.chaos));if(low&&!(q>3.4))return;if(net>(o.cp.lead??1.1)&&net>uq){uq=net;u=i}}
       else if(q>(low?3.4:(o.cp.v??2))&&q>uq){uq=q;u=i}});
     if(u>=0){(st.to??={})[u+"k"+(st.city[u].comms>=55?"55+":st.city[u].comms>=30?"30-54":"unter30")]=((st.to??={})[u+"k"+(st.city[u].comms>=55?"55+":st.city[u].comms>=30?"30-54":"unter30")]||0)+1;st.here=u;st.mv=true;st.nU=(st.nU||0)+1}
     else{const g=x=>P7(x.pop)/CF(x.chaos);let f=-1,fv=c.comms<3?0:g(c)*1.15;st.city.forEach((x,i)=>{if(i===here||!(x.pop>=c.pop)||!(x.comms>=12))return;if(g(x)>fv){fv=g(x);f=i}});if(f>=0){st.here=f;st.nF=(st.nF||0)+1}
      else if(c.comms<3){let z=-1,zv=-1;st.city.forEach((x,i)=>{if(i===here||x.comms<55||V(x)<.5*V(c))return;if(V(x)>zv){zv=V(x);z=i}});if(z>=0)st.here=z}}}}
   c=st.city[st.here];if(c.chaos>50)st.clean=true;if(c.chaos<47)st.clean=false;
   if(st.clean){adv(60);c.chaos*=1-o.dip/100;st.dipT=(st.dipT||0)+1;continue}
  }else if(st.t-lastMove>.5){let bi=st.here,bv=c.comms>0?bestRaid(c).v:-9;st.city.forEach((x,i)=>{if(x.comms<12)return;const v=bestRaid(x).v;if(v>Math.max(bv*(i===st.here?1:(o.cityLead??1.3)),bv+.05)&&v>(bi===st.here?-9:bestRaid(st.city[bi]).v)){bi=i}});if(bi!==st.here){st.here=bi;lastMove=st.t;c=st.city[bi]}}
  if(o.gymThr!==undefined&&(o.gymMaxH??9)>(st.gymUsed||0)&&st.t>(o.gymFrom??0)){const v=c.comms>=1?bestRaid(c).v:-9;if(v<o.gymThr){for(const n of["str","def","dex","agi"])st.exp[n]+=(o.gymBlock??.5)*3600*15*1.09*xm/1.5/4*(o.gymRate??1);adv((o.gymBlock??.5)*3600);st.gymUsed=(st.gymUsed||0)+(o.gymBlock??.5);S=stats();continue}}
  if(!o.cp&&o.diplo!==0&&c.chaos>50){adv(60);c.chaos*=1-(o.dip??1.35)/100*(o.dipN??1);st.dipT=(st.dipT||0)+1;continue}
  const cand=[];if(c.comms>=1)cand.push(bestRaid(c));for(const n of CON)if(st.cnt[n]>=1){const v=val(n,st.act[n].lv,c);if(v.pr>=.45)cand.push(v)}
  let b=cand.reduce((a,x)=>!a||x.v>a.v?x:a,null);
  if(!b||b.v<=0){const nv=CON.filter(n=>st.cnt[n]>=1).map(n=>val(n,st.act[n].lv,c)).sort((a,x)=>x.v-a.v)[0];b=nv||null;if(!b){for(const n of["str","def","dex","agi"])st.exp[n]+=30*xm;adv(30);st.bonus+=.04;S=stats();continue}}
  const a=ACT[b.n],lv=b.lv,pr=p(b.n,lv,c,Math.min(1,st.stam/(.5*maxS()))),ok=r()<pr,d=diffOf(a,lv),dm=d**.28+d/650;
  adv(b.t+(o.overhead??1));if(o.slDip&&c.chaos>=(o.slAb??40))c.chaos*=(1-o.slDip/100)**(b.t/60);st.stam=Math.max(0,st.stam-stamCost(d));
  for(const n of["str","def","dex","agi"])st.exp[n]+=b.t*dm*(ok?1:.5)*(a.w[n]||0)*M.exp*xm;
  const A=st.act[b.n],off=.9+.2*r();
  if(ok){st.rank+=a.g*R*a.rf**(lv-1)*off;A.s++;if(A.s>=Math.ceil(.5*A.lv*(2*(a.t=="o"?2.5:3)+A.lv-1)))A.lv++}else{st.rank=Math.max(0,st.rank-a.l*a.rf**(lv-1)*off);A.f++}
  st.maxRank=Math.max(st.maxRank,st.rank);
  if(o.hpMode){if(ok){if(a.t==="c")st.money+=250e3*a.rf**(lv-1)}else{const h={Tracking:.5,"Bounty Hunter":1,Retirement:1,Raid:50}[b.n];st.hp-=Math.ceil(h*dm*off);if(st.hp<=0){st.hp=Math.min(0,st.hp);heal()}}const e=o.spend??0;st.money-=e*b.t/60}
  st.cntA=st.cntA||{};st.cntA[b.n]=(st.cntA[b.n]||0)+1;if(b.n==="Raid"){if(ok){c.pop*=.99;c.comms--}else c.pop*=1-ri(5,10)/1000;c.chaos*=1+ri(1,5)/100}else st.cnt[b.n]--;
  buy();S=stats();}
 for(const g of o.goals||[])if(out["r"+g]===undefined&&st.rank>=g)out["r"+g]=+st.t.toFixed(2);out.end=st;return out}
export const q=(a,x)=>{const s=[...a].sort((m,n)=>m-n);return s[Math.min(s.length-1,Math.floor(x*s.length))]};
