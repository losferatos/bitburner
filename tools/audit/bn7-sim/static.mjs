// Statische Bewertung aller Aktionen und Stufen an einem Spielstand.
import fs from "node:fs";import zlib from "node:zlib";
export const ACT={
 Tracking:{t:"c",d:125,df:1.02,rf:1.041,g:.3,l:0,w:{str:.05,def:.05,dex:.35,agi:.35,cha:.1,int:.05},e:{str:.91,def:.91,dex:.91,agi:.91,cha:.9,int:1},st:1,k:0,gr:4},
 "Bounty Hunter":{t:"c",d:250,df:1.04,rf:1.085,g:.9,l:0,w:{str:.15,def:.15,dex:.25,agi:.25,cha:.1,int:.1},e:{str:.91,def:.91,dex:.91,agi:.91,cha:.8,int:.9},st:0,k:1,gr:4},
 Retirement:{t:"c",d:200,df:1.03,rf:1.065,g:.6,l:0,w:{str:.2,def:.2,dex:.2,agi:.2,cha:.1,int:.1},e:{str:.91,def:.91,dex:.91,agi:.91,cha:.8,int:.9},st:0,k:1,gr:4},
 Investigation:{t:"o",d:400,df:1.03,rf:1.07,g:2.2,l:.2,w:{hack:.25,str:.05,def:.05,dex:.2,agi:.1,cha:.25,int:.1},e:{hack:.85,str:.9,def:.9,dex:.9,agi:.9,cha:.7,int:.9},st:1,k:0,gr:2.5},
 "Undercover Operation":{t:"o",d:500,df:1.04,rf:1.09,g:4.4,l:.4,w:{hack:.2,str:.05,def:.05,dex:.2,agi:.2,cha:.2,int:.1},e:{hack:.8,str:.9,def:.9,dex:.9,agi:.9,cha:.7,int:.9},st:1,k:0,gr:2.5},
 "Sting Operation":{t:"o",d:650,df:1.04,rf:1.095,g:5.5,l:.5,w:{hack:.25,str:.05,def:.05,dex:.25,agi:.1,cha:.2,int:.1},e:{hack:.8,str:.85,def:.85,dex:.85,agi:.85,cha:.7,int:.9},st:1,k:0,gr:2.15},
 Raid:{t:"o",d:800,df:1.045,rf:1.1,g:55,l:2.5,w:{hack:.1,str:.2,def:.2,dex:.2,agi:.2,int:.1},e:{hack:.7,str:.8,def:.8,dex:.8,agi:.8,int:.9},st:0,k:1,gr:2.1},
 "Stealth Retirement Operation":{t:"o",d:1000,df:1.05,rf:1.11,g:22,l:2,w:{hack:.1,str:.1,def:.1,dex:.3,agi:.3,int:.1},e:{hack:.7,str:.8,def:.8,dex:.8,agi:.8,int:.9},st:1,k:1,gr:1.05},
 Assassination:{t:"o",d:1500,df:1.06,rf:1.14,g:44,l:4,w:{hack:.1,str:.1,def:.1,dex:.3,agi:.3,int:.1},e:{hack:.6,str:.8,def:.8,dex:.8,agi:.8,int:.8},st:1,k:1,gr:1.05}};
export const load=(f)=>{const s=JSON.parse(zlib.gunzipSync(fs.readFileSync(f)).toString()).data;const p=JSON.parse(s.PlayerSave).data;return{p,b:p.bladeburner.data}};
export function mults(sk){const L=(n)=>sk[n]||0,m=(n,b)=>1+b*L(n)/100;const r=m("Reaper",2),ev=m("Evasive System",4);
 return{str:r,def:r,dex:r*ev,agi:r*ev,all:m("Blade's Intuition",3),st:m("Cloak",5.5),k:m("Short-Circuit",5.5),o:m("Digital Observer",4),c:m("Tracer",4),time:1-.01*L("Overclock"),stam:m("Cyber's Edge",2),exp:m("Hyperdrive",10)}}
export const diffOf=(a,lv)=>a.d*a.df**(lv-1);
export function chance(a,lv,S,M,pop,chaos,stam=1,bsm=1){let c=0;for(const n in a.w)c+=a.w[n]*(S[n]*(M[n]||1))**a.e[n];
 c*=(1+.75*S.int**.8/600)*stam*(pop/1e9)**.7*M.all*(a.t=="o"?M.o:M.c)*(a.st?M.st:1)*(a.k?M.k:1)*bsm;
 return Math.min(1,c/(diffOf(a,lv)*(chaos>50?Math.sqrt(chaos-49):1)))}
export function time(a,lv,S,M){const A=S.agi*M.agi,D=S.dex*M.dex;return Math.ceil(Math.max(1,diffOf(a,lv)/10*M.time/(.5*(A**.04+D**.035+A/1e4+D/1e4))))}
export const stamCost=(d)=>.285*(d**.28+d/650);
if(process.argv[1].endsWith("static.mjs")){
 const{p,b}=load(process.argv[2]);const S={hack:p.skills.hacking,str:p.skills.strength,def:p.skills.defense,dex:p.skills.dexterity,agi:p.skills.agility,cha:p.skills.charisma,int:p.skills.intelligence};
 const M=mults(b.skills),R=+process.argv[3];const reg=(.0085+b.maxStamina/70000)*(S.agi*M.agi)**.17*M.stam*60;console.log("Regeneration/min",reg.toFixed(2),"maxStam",b.maxStamina.toFixed(1));
 for(const c in b.cities){const x=b.cities[c].data;const rows=[];
  for(const n in ACT){const a=ACT[n],g=b[a.t=="o"?"operations":"contracts"][n].data;for(const lv of new Set([1,g.maxLevel])){
   const pr=chance(a,lv,S,M,x.pop/1,x.chaos,Math.min(1,b.stamina/(.5*b.maxStamina)),p.mults.bladeburner_success_chance),t=time(a,lv,S,M),V=stamCost(diffOf(a,lv))/(t/60),Z=b.maxStamina*.01,f=Math.min(1,(reg+Z)/(V+Z));
   const net=a.rf**(lv-1)*(pr*a.g*R-(1-pr)*a.l);rows.push(`${n.slice(0,12)} L${lv} p${pr.toFixed(3)} ${t}s Anteil${f.toFixed(2)} Netto/min ${(net/(t/60)*f).toFixed(2)}`)}}
  console.log("\n"+c,"pop",(x.pop/1e9).toFixed(3),"chaos",x.chaos.toFixed(1),"comms",x.comms+"\n  "+rows.join("\n  "));}}
