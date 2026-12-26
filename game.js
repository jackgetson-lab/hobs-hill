import * as K from './core.js';import * as A from './art.js';import * as S from './audio.js';import {parents} from './parents.js';import {VOICES} from './voices.js';
const{C,E,P,L,B,at,flip,alpha,T,lg,rg}=A;
const cv=document.getElementById('g'),ctx=cv.getContext('2d');A.use(ctx);
// ------------------------------------------------ saving
const KEY='hobs-hill';
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
let s=K.upgrade(read(KEY)||read(KEY+'-spare'));
const save=()=>{try{const j=JSON.stringify(s);localStorage.setItem(KEY,j);localStorage.setItem(KEY+'-spare',j)}catch(e){}};
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
if(!s.sess||Date.now()-s.sess.at>30*60e3)s.sess={sec:0,at:Date.now(),nap:false};
// ------------------------------------------------ screen
const W=390;let H=844,scale=1,ox=0,oy=0,top=0,bot=0,dprCap=2.5;
function size(){const w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight,dpr=Math.min(devicePixelRatio||1,dprCap);
 let vh=W*h/w;H=Math.max(640,Math.min(920,vh));scale=Math.min(w/W,h/H);ox=(w-W*scale)/2;oy=(h-H*scale)/2;
 cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);const cs=getComputedStyle(document.getElementById('safe'));top=(parseFloat(cs.paddingTop)||0)/scale;bot=(parseFloat(cs.paddingBottom)||0)/scale;if(oy>5){top=bot=0}
 A.setRes(Math.min(4,scale*dpr));bgs.clear();size.d=dpr}
const bgs=new Map();const bg=(k,fn)=>{let b=bgs.get(k);if(!b){b=document.createElement('canvas');const q=scale*size.d;b.width=Math.ceil(W*q);b.height=Math.ceil(H*q);const o=A.use(b.getContext('2d'));A.ctx().scale(q,q);fn();A.use(o);bgs.set(k,b)}ctx.drawImage(b,0,0,W,H)};
addEventListener('resize',()=>{size();setTimeout(size,350)});addEventListener('orientationchange',()=>setTimeout(size,350));
// ------------------------------------------------ time
let t=0,tws=[],tms=[],scene=null;
const ez={out:x=>1-(1-x)**3,in:x=>x*x*x,io:x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2,lin:x=>x,back:x=>1+2.7*(x-1)**3+1.7*(x-1)**2,el:x=>x===0||x===1?x:2**(-10*x)*Math.sin((x*10-.75)*2.094)+1};
const tw=(o,to,d,e='out',dl=0)=>new Promise(r=>tws.push({o,to,d,e:ez[e],t:-dl,r,f:null}));
const wait=d=>new Promise(r=>tms.push({t:d,r}));
const spring=(o,k,tgt,dt,st=180,da=12)=>{const v=k+'V';o[v]=(o[v]||0)+((tgt-o[k])*st-(o[v]||0)*da)*dt;o[k]+=o[v]*dt};
// ------------------------------------------------ Hob
const hob={lx:0,ly:0,tx:0,ty:0,close:0,mouth:0,mt:0,happy:0,ht:0,puff:0,pt:0,sq:1,jump:0,horn:0,bl:2,asleep:false,glow:0};
const bump=(v=3)=>{hob.sqV=(hob.sqV||0)+v;hob.hornV=(hob.hornV||0)+v*.9};
function hobStep(dt){hob.bl-=dt;if(hob.bl<-.14)hob.bl=1.8+Math.random()*3;const cl=hob.asleep?1:hob.bl<0?1:hob.sulk||0;hob.close+=(cl-hob.close)*Math.min(1,dt*28);
 const k=Math.min(1,dt*9);hob.lx+=(hob.tx-hob.lx)*k;hob.ly+=(hob.ty-hob.ly)*k;hob.happy+=(hob.ht-hob.happy)*k;hob.puff+=(hob.pt-hob.puff)*Math.min(1,dt*14);
 const m=Math.max(hob.mt,S.talking()?S.level()*.75:0);hob.mouth+=(m-hob.mouth)*Math.min(1,dt*(S.talking()?26:14));
 spring(hob,'sq',1,dt,220,11);spring(hob,'horn',0,dt,140,6);hob.glow*=1-Math.min(1,dt*1.2)}
// ------------------------------------------------ bits that fly about
let bits=[];const cols=['#ff7f9d','#ffd34f','#8fd66f','#7fd3e0','#c98cf0','#ff8b4a','#fff'];
const burst=(x,y,n=16,v=260,kind='petal')=>{for(let i=0;i<n;i++){const a=Math.random()*6.28,q=v*(.4+Math.random()*.7);bits.push({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-v*.5,r:4+Math.random()*5,c:cols[i%7],a:1,rot:a,vr:(Math.random()-.5)*12,k:kind,g:520})}if(bits.length>90)bits.splice(0,bits.length-90)};
function bitStep(dt){bits=bits.filter(b=>{b.vy+=b.g*dt;b.vx*=1-dt*1.5;b.x+=b.vx*dt;b.y+=b.vy*dt;b.rot+=b.vr*dt;b.a-=dt*.75;return b.a>0&&b.y<H+30})}
const bitDraw=()=>bits.forEach(b=>alpha(Math.min(1,b.a*2),()=>b.k==='berry'?A.berry(b.x,b.y,b.r+3):b.k==='drop'?C(b.x,b.y,b.r*.6,'#e8385f'):E(b.x,b.y,b.r,b.r*.55,b.c,b.rot)));
// ------------------------------------------------ moving between scenes
let iris={r:1,x:195,y:400};
function go(mk,arg,x=195,y=400){if(go.busy)return;go.busy=true;S.fx.whoosh();iris.x=x;iris.y=y;const st=performance.now();iris.on=1;
 iris.fn=()=>{const p=(performance.now()-st)/360;if(p<1)iris.r=1-ez.io(p);else if(!iris.sw){iris.sw=1;iris.r=0;tws=[];tms=[];bits=[];hob.mt=hob.pt=hob.ht=0;hob.asleep=false;hob.sulk=0;scene=mk(arg)}else if(p<2.2)iris.r=ez.io((p-1.2)/1<0?0:(p-1.2));else{iris.r=1;iris.on=iris.sw=0;iris.fn=null;go.busy=false}}}
const hit=(p,x,y,r)=>(p.x-x)**2+(p.y-y)**2<r*r;
const btns={ear:()=>[46,46+top],home:()=>[346,46+top],lock:()=>[350,H-40-bot]};
let press={};const drawBtn=(k,f,ic,sc)=>{const[x,y]=btns[k]();press[k]=(press[k]||0)*.85;A.btn(x,y,f,ic,sc*(1-press[k]*.18))};
// ================================================ HOME
const SPOTS={wombat:[46,560],echidna:[346,494],kookaburra:[126,506],koala:[262,500],platypus:[296,402],kangaroo:[150,264],emu:[352,428],bluetongue:[52,494]};
const Z=.62;
function home(o={}){const dy=H-844,sc={name:'home',pops:{},an:{},z:0,ptr:0,treeS:1,idle:0,said:0};
 s.animals.forEach(k=>sc.an[k]={h:0,s:1,b:Math.random()*4});if(o.fresh)sc.an[o.fresh].s=0;
 hob.asleep=!!o.asleep;const nap=s.sess.nap;if(nap)hob.asleep=true;
 if(o.grow)for(let i=o.grow[0];i<o.grow[1];i++)sc.pops[i]=0;
 const wake=async()=>{S.start(s.set);S.warm(['taptree','tapanimal','n1','n2','n3']);if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
  hob.asleep=false;bump(5);S.fx.boing();burst(195,520+dy,14,240);await wait(.35);
  if(s.round){await S.say('resume');await wait(.1);go(game)}else{await S.say(s.rounds?'back':'hello');sc.ptr=1;if(!sc.left)S.say('taptree')}};
 const arrive=async()=>{await wait(.75);if(o.fresh){const a=sc.an[o.fresh],q=SPOTS[o.fresh];tw(a,{s:1},.6,'back');S.fx.spark();burst(q[0],q[1]-30+dy,16,200);await wait(.8)}
  if(o.grow&&o.grow[1]>o.grow[0]){S.say('grow');for(let i=o.grow[0];i<o.grow[1];i++){S.fx.bloom();const g=A.GROW[i];tw(sc.pops,{[i]:1},.8);burst(g.x||240,(g.y||380)-20+dy,12,170);await wait(.7)}await wait(.9)}
  if(o.nap){await S.say('nap');s.sess.nap=true;save();hob.asleep=true;tw(sc,{night:1},1.6);return}
  if(s.animals.length===8&&!s.allSaid){s.allSaid=1;save();await S.say('everyone')}
  if(s.rounds===1){await S.say('tapanimal');await wait(3)}
  sc.ptr=1;S.say('again')};
 if(o.fresh||o.grow)arrive();else if(!hob.asleep)sc.ptr=1;sc.night=nap?1:0;
 sc.fact=async k=>{const a=sc.an[k];a.h=1;S.fx.boing();const n=s.factN[k]||0;s.factN[k]=n+1;save();const q=SPOTS[k];hob.tx=(q[0]-195)/160;hob.ty=-.8;sc.spot={k,a:0};tw(sc.spot,{a:1},.25,'back');const me=sc.spot;await S.say('name_'+k,`fact_${k}_${n%2+1}`);if(sc.spot===me){await tw(me,{a:0},.2);if(sc.spot===me)sc.spot=null}hob.tx=0;hob.ty=0};
 sc.speak=()=>nap||sc.night?S.say('nap'):S.say('taptree');
 sc.down=p=>{sc.idle=0;if(hob.asleep&&!sc.night&&!s.sess.nap){sc.woke=1;wake();return}
  if(hit(p,...btns.lock(),30)){S.fx.tap();openParents();return}
  if(hit(p,...btns.ear(),34)){S.start(s.set);press.ear=1;S.fx.tap();sc.speak();return}
  if(sc.night||s.sess.nap){S.start(s.set);if(p.y>400+dy){S.fx.snore();bump(2)}return}
  if(!S.ready())S.start(s.set);
  if(p.x<140&&p.y>H-190){sc.left=1;sc.treeS=.85;tw(sc,{treeS:1},.5,'el');S.fx.pick();for(let i=0;i<4;i++)burst(72,H-130,3,160,'berry');S.hush();setTimeout(()=>go(game,0,72,H-120),160);return}
  let best=null,bd=40;for(const k of s.animals){const q=SPOTS[k],d=Math.hypot(p.x-q[0],p.y-(q[1]+dy-30));if(d<bd){bd=d;best=k}}
  if(best){sc.fact(best);return}
  if(p.y>560+dy){S.fx.boing();bump(-4);hob.ht=1;tw(hob,{ht:0},.01,'lin',1.6);if(hit(p,196,632+dy,40)||!sc.said++)S.say('giggle');burst(p.x,p.y,6,140);return}
  burst(p.x,p.y,5,120);S.fx.pop(Math.random()*6);bump(1.5)};
 sc.step=dt=>{sc.idle+=dt;for(const k in sc.an){const a=sc.an[k];a.b-=dt;if(a.b<-.13)a.b=2+Math.random()*4;a.h=Math.max(0,a.h-dt*1.6);if(!a.h&&Math.random()<dt*.06&&!sc.night)a.h=.6}
  if(!hob.asleep&&!S.talking()&&!sc.spot){hob.tx=Math.sin(t*.5)*.6;hob.ty=-.6+Math.sin(t*.33)*.3}
  if(sc.ptr&&sc.idle>14&&!sc.night&&S.ready()){sc.idle=-20;S.say('taptree')}};
 sc.draw=()=>{bg('home',()=>{B(0,0,W,H,0,lg('sky'+H,0,0,0,H,[[0,'#59c3d6'],[.45,'#bfeadb'],[.8,'#ffe7b0']]));C(322,92,130,rg('sun',322,92,130,[[0,'rgba(255,247,184,.95)'],[1,'rgba(255,247,184,0)']]));C(322,92,34,'#fff3b0');at(0,dy,()=>{P('M0 330Q70 250 150 300Q250 220 390 310V844H0z','#a5dcc0');P('M0 380Q100 310 220 370Q320 320 390 370V844H0z','#86cfa6')})});
  const cx=(t*5)%520;A.cloud(cx-60,112,1);A.cloud((cx+250)%520-60,176,.7,.75);
  ctx.save();ctx.translate(195,H);const br=Math.sin(t*(hob.asleep?1.3:2))*.006;ctx.scale(2-hob.sq-br,hob.sq+br);ctx.translate(-195,-844);
  P('M-30 860C-30 520 20 236 196 230C372 236 420 520 420 860Z',rg('fur',170,380,470,[[0,'#7fd08a'],[.6,'#4fae7b'],[1,'#2f8a70']]));
  alpha(.95,()=>P('M60 470C70 330 120 262 196 256C262 260 300 316 318 384C250 372 200 402 160 440C130 466 90 476 60 470Z',lg('grd',0,256,0,470,[[0,'#8fd06f'],[1,'#4c9f58']])));
  A.tufts([[40,470,1],[352,520,1],[28,600,1],[366,580,1],[96,520,.9],[300,540,.9]]);
  A.growth(s.grown,t,sc.pops);
  const an=(k)=>{const q=SPOTS[k],a=sc.an[k];if(!a||a.s<=0)return;const j=Math.abs(Math.sin(a.h*Math.PI*2))*16*a.h;at(q[0],q[1]-j,()=>A.animal(k,a.b<0||sc.night),Z*a.s,0,Z*a.s*(1+Math.sin(t*2.2+q[0])*.018))};
  ['kangaroo','platypus','emu'].forEach(k=>sc.an[k]&&an(k));
  at(196,640,()=>{at(0,-22,()=>A.horns(hob.horn*.12),.72);A.face(hob)},1.03);
  ['echidna','bluetongue','kookaburra','koala','wombat'].forEach(k=>sc.an[k]&&an(k));
  E(196,866,130,82,rg('bel',196,810,130,[[0,'#f8f3cf'],[1,'#dbe6a4']]));
  if(!hob.asleep||sc.night)A.wings(200,612,1.05,Math.max(0,Math.sin(t*1.7)-.8)*20);
  ctx.restore();
  at(64,H-66,()=>{C(0,-44,74+Math.sin(t*3)*4,rg('glow',0,-44,78,[[0,'rgba(255,247,184,.95)'],[1,'rgba(255,247,184,0)']]));const w=sc.treeS*(sc.ptr?1+Math.sin(t*4)*.03:1);at(0,0,()=>A.spr('btree',130,130,65,115,()=>{E(0,2,44,11,'rgba(20,60,50,.35)');P('M-8 0L-6 -40H6L8 0z','#8a5a3c');C(-24,-48,24,'#3a9a58');C(24,-48,24,'#3a9a58');C(0,-66,31,'#46ab62');C(-9,-72,18,'#6cc873');[[-26,-44],[4,-46],[27,-54],[-8,-74],[15,-80]].forEach(q=>A.berry(q[0],q[1],9.5))},1.3),1.12*(2-w),0,1.12*w)});
  bitDraw();
  if(sc.night)alpha(sc.night,()=>{B(0,0,W,H,0,'rgba(22,28,74,.62)');for(let i=0;i<26;i++)alpha(.5+.5*Math.sin(t*1.5+i*2),()=>C((i*97)%390,(i*53)%210+10,1+(i%3)*.7,'#fff4cf'));C(306,92,30,'#fff3c4');C(318,84,26,'#2c3f74')});
  if(hob.asleep)for(let i=0;i<3;i++){const q=(t*.35+i/3)%1;alpha(Math.sin(q*3.14),()=>T(262+q*46,598+dy-q*110,'z',24+q*26,'#fff'))}
  if(hob.asleep&&!sc.night)A.hand(206,646+dy+Math.abs(Math.sin(t*2.6))*12,.95);
  if(sc.ptr&&!sc.night&&sc.idle>3&&sc.idle<60&&!sc.spot)A.hand(80,H-96+Math.abs(Math.sin(t*2.6))*12,.85);
  if(sc.spot){const q=sc.spot.a;alpha(q*.45,()=>B(0,0,W,H,0,'#173a35'));at(195,300+dy*.5,()=>{C(0,0,122,'#fff');C(0,0,112,lg('sp',0,-112,0,112,[[0,'#bfeadb'],[1,'#8fd06f']]));at(0,72,()=>A.animal(sc.spot.k,sc.an[sc.spot.k].b<0),1.5,0,1.5*(1+S.level()*.06))},q)}
  if(!hob.asleep||sc.night){drawBtn('ear','#2f8a70',A.ear,.95);drawBtn('lock','rgba(30,90,75,.9)',A.lockI,.66)}};
 return sc}
// ================================================ BERRY LUNCH
const PET=['#ff7f9d','#ffd34f','#c98cf0','#ff8b4a','#7fd3e0'];
function game(){const sc={name:'game',eatT:0,idle:0,asks:0,busy:true,slips:0,extra:[],pulse:0,ghost:null,bl:[]};
 if(!s.round){s.round={i:0,p:K.next(s),eaten:[],slips:0};save()}
 for(let i=0;i<K.LUNCHES;i++)sc.bl.push(i<s.round.i?1:0);
 const gs=()=>Math.max(.7,Math.min(1.1,(H-232)/612)),by=()=>H-232;
 let R,p,bs=[],slots=[];
 const have=()=>p.start+R.eaten.reduce((a,j)=>a+p.bunches[j],0);
 const slotP=i=>{const n=p.target,rows=Math.ceil(n/5),big=rows<=2,dx=big?47:42,dy=rows<=2?46:rows===3?40:34,cols=Math.min(5,n);return{x:(i%5-(cols-1)/2)*dx,y:((i/5|0)-(rows-1)/2)*dy+2,r:big?18.5:rows===3?16:14.5}};
 const world=(x,y)=>({x:195+(x-195)*gs(),y:y*gs()});const mouthP=()=>world(195,290);
 const big=()=>p.bunches.some(n=>n>5);const homeX=i=>{const n=bs.length;return 195+(i-(n-1)/2)*(n>3?94:112)};
 const branchY=x=>by()+10-Math.sin((x/390)*6.28)*9;
 async function setup(first){R=s.round;p=R.p;sc.slips=R.slips;sc.busy=true;sc.extra=[];
  slots=Array.from({length:p.target},(_,i)=>({f:i<have()?1:0,s:i<have()?0:1}));
  bs=p.bunches.map((n,i)=>({n,i,k:0,x:0,y:0,rot:0,st:R.eaten.includes(i)?'in':'home',dx:0,dy:0}));
  S.warm([`want${p.target}`,`tummy${p.target}`,`win${p.target}`,...Array.from({length:p.target},(_,i)=>'n'+(i+1))]);
  hob.ty=.5;hob.tx=0;await wait(first?.8:.15);
  for(const q of slots)if(q.f)q.s=0;
  for(let i=0,k=0;i<slots.length;i++)if(slots[i].f){tw(slots[i],{s:1},.35,'back',k*.05);S.fx.munch(k++%8);await wait(.06)}
  for(const b of bs)if(b.st==='home'){tw(b,{k:1},.55,'back');S.fx.pop(b.i*2);await wait(.11)}
  sc.busy=false;sc.idle=0;sc.asks=0;ask(true);if(!s.lunches&&!sc.shown){sc.shown=1;demo(3)}}
 const askList=()=>{const N=p.target,l=[];if(p.level===5)l.push('pair'+N);else if(R.i%2)l.push('tummy'+N);else l.push('want'+N);if(p.start&&!R.eaten.length)l.push('already');if(!s.lunches&&!R.eaten.length)l.push('how');return l};
 const ask=()=>{sc.badge=1;S.say(...askList())};sc.speak=ask;
 function demo(delay=0){const i=K.hint(p,R.eaten);if(i<0)return;sc.ghost={i,t:-delay}}
 async function eat(b){sc.busy=true;sc.idle=0;sc.asks=0;sc.ghost=null;b.st='fly';hob.mt=1;hob.ty=.2;const m=mouthP(),x0=b.x,y0=b.y;const o={q:0};S.fx.whoosh();
  b.fly=()=>{b.x=x0+(m.x-x0)*o.q;b.y=y0+(m.y-y0)*o.q-Math.sin(o.q*3.14)*46;b.k=1-.45*Math.max(0,o.q-.5)*2;b.rot=Math.sin(o.q*6)*.25};
  await tw(o,{q:1},.34,'io');b.st='in';b.fly=null;hob.mt=0;bump(4);
  const f=K.feed(p,R.eaten,b.i),h0=have(),count=p.level<=4;hob.ht=.6;
  if(count)S.hush();
  for(let k=1;k<=b.n;k++){const at0=h0+k;hob.mt=k%2?.42:.08;S.fx.munch(at0-1);bump(1.3);burst(m.x,m.y+14,2,110,'drop');
   if(at0<=p.target){const q=slots[at0-1];q.f=1;q.s=0;tw(q,{s:1},.4,'back')}else{const e={s:0,j:k};sc.extra.push(e);tw(e,{s:1},.4,'back')}
   if(count&&at0<=p.target){S.say('n'+at0);await wait(Math.max(.5,Math.min(.78,S.len('n'+at0)*.72)))}else await wait(count?.34:.13)}
  hob.mt=0;
  if(f.r==='win'){R.eaten.push(b.i);return win()}
  if(f.r==='over'){slip();hob.pt=1;hob.ht=0;hob.tx=0;hob.ty=.9;await wait(.15);await S.say('over'+f.by);await wait(.15);hob.pt=0;S.fx.hic();bump(-5);await back(b,h0);sc.busy=false;after();return}
  if(f.r==='stuck'){slip();hob.ht=0;sc.pulse=3;await S.say('need'+(p.target-f.have));await S.say('dead');S.fx.hic();bump(-5);await back(b,h0);sc.busy=false;after();return}
  R.eaten.push(b.i);save();hob.ht=0;sc.busy=false;sc.pulse=2;if(count)S.say('need'+(p.target-f.have));else S.say('n'+f.have)}
 const slip=()=>{sc.slips++;R.slips=sc.slips;save()};
 const after=()=>{sc.idle=2;if(sc.slips>=2)demo(.6)};
 async function back(b,h0){const m=mouthP();hob.mt=.9;sc.extra=[];for(let i=h0;i<p.target;i++)if(slots[i].f){slots[i].f=0;slots[i].s=1}
  b.st='fly';const o={q:0},hx=homeX(b.i),hy=branchY(hx)+62;b.fly=()=>{b.x=m.x+(hx-m.x)*o.q;b.y=m.y+(hy-m.y)*o.q-Math.sin(o.q*3.14)*70;b.k=.55+.45*o.q;b.rot=o.q*6.283};await tw(o,{q:1},.55,'io');b.st='home';b.fly=null;b.rot=0;b.k=1;b.dy=16;S.fx.land();hob.mt=0}
 async function win(){const g=R.i;hob.ht=1;hob.glow=1;S.fx.win();bump(6);const m=world(195,470);burst(m.x,m.y,26,360);burst(m.x,m.y,8,300,'berry');slots.forEach((q,i)=>{q.s=.6;tw(q,{s:1},.7,'el',i*.03)});sc.cheer=1;
  K.finish(s,p,sc.slips,today());s.last=p.target;const done=g+1>=K.LUNCHES;
  if(done){s.round=null;s.rounds++;s.due=true}else s.round={i:g+1,p:K.next(s),eaten:[],slips:0};save();
  await wait(.35);S.say('win'+p.target);await wait(.55);tw(sc.bl,{[g]:1},.7,'el');S.fx.bloom();await wait(.9);
  bs.forEach(b=>b.st==='home'&&tw(b,{k:0},.25,'in'));
  if(g%2===0||done){S.fx.burp();bump(-4);hob.mt=.55;await wait(.42);hob.mt=0;await S.say('yum'+(1+(s.lunches%4)))}else{S.say('yum'+(1+(s.lunches%4)));await wait(1.1)}
  hob.ht=0;sc.cheer=0;if(done){go(party);return}
  slots.forEach((q,i)=>tw(q,{s:0},.2,'in',i*.012));await wait(.4);setup()}
 // touch
 let d=null;
 sc.down=q=>{sc.idle=0;if(hit(q,...btns.ear(),34)){press.ear=1;S.fx.tap();if(!sc.busy)ask();return}
  if(hit(q,...btns.home(),34)){press.home=1;S.fx.tap();S.hush();go(home);return}
  const bw=world(322,560);if(hit(q,bw.x,bw.y,38)){sc.badge=1;S.fx.tap();if(!sc.busy)ask();return}
  if(!sc.busy){let best=null,bd=60;for(const b of bs)if(b.st==='home'){const e=Math.hypot((q.x-b.x)*1.15,(q.y-b.y-8)*.8);if(e<bd){bd=e;best=b}}
   if(best){d={b:best,x0:q.x,y0:q.y,x:q.x,y:q.y,ox:best.x-q.x,oy:best.y-q.y,vx:0,vy:0,t:performance.now()};best.st='drag';sc.ghost=null;S.fx.pick();hob.mt=.35;return}}
  const m=world(195,214);if(Math.hypot(q.x-m.x,q.y-m.y)<130*gs()){S.fx.boing();bump(-3);if(!sc.busy&&!S.talking())S.say('giggle')}else{burst(q.x,q.y,5,120);S.fx.pop(2)}};
 sc.move=q=>{if(!d)return;const n=performance.now(),dt=Math.max(8,n-d.t);d.vx=d.vx*.6+(q.x-d.x)/dt*400;d.vy=d.vy*.6+(q.y-d.y)/dt*400;d.x=q.x;d.y=q.y;d.t=n;d.mv=Math.max(d.mv||0,Math.hypot(q.x-d.x0,q.y-d.y0))};
 sc.up=()=>{if(!d)return;const b=d.b,m=mouthP(),near=Math.hypot(b.x-m.x,b.y-m.y)<150*gs(),fling=d.vy<-350&&b.y<by()+40,tap=(d.mv||0)<12,high=b.y<world(0,560).y;d=null;hob.mt=0;if(near||fling||tap||high)eat(b);else{b.st='home';b.dx=b.x-homeX(b.i);b.dy=b.y-(branchY(homeX(b.i))+62);S.fx.drop()}};
 sc.step=dt=>{if(!sc.busy&&!S.talking())sc.idle+=dt;if(!go.busy&&s.round){s.sess.sec+=dt;s.sess.at=Date.now();const k=s.days[today()]||(s.days[today()]={n:0,ok:0,sec:0});k.sec=(k.sec||0)+dt}
  if(sc.idle>9&&sc.asks<3&&!d&&!sc.busy){sc.asks++;sc.idle=0;ask();bs.forEach(b=>b.st==='home'&&(b.dy=-10));if(sc.asks>1)demo(2.5)}
  sc.badge=(sc.badge||0)*(1-dt*2);sc.pulse=Math.max(0,sc.pulse-dt);sc.busyT=sc.busy?(sc.busyT||0)+dt:0;
  for(const b of bs){if(b.fly)b.fly();else if(b.st==='home'){spring(b,'dx',0,dt,160,10);spring(b,'dy',0,dt,160,10);const x=homeX(b.i);b.x=x+b.dx;b.y=branchY(x)+62+b.dy;b.rot=Math.sin(t*1.6+b.i)*.035+b.dx*.004}
   else if(b.st==='drag'&&d){const gx=d.x+d.ox,gy=d.y+d.oy-24,k=Math.min(1,dt*24);const px=b.x;b.x+=(gx-b.x)*k;b.y+=(gy-b.y)*k;b.rot+=((b.x-px)*.05-b.rot)*Math.min(1,dt*12);const m=mouthP();const near=Math.hypot(b.x-m.x,b.y-m.y);hob.mt=near<200?1:.4;hob.tx=(b.x-195)/170;hob.ty=Math.max(-.5,Math.min(1,(b.y-m.y)/260))}}
  if(!d&&!sc.busy){hob.tx=Math.sin(t*.7)*.5;hob.ty=.55}
  if(sc.ghost){sc.ghost.t+=dt;if(sc.ghost.t>3.4)sc.ghost=null}};
 sc.draw=()=>{const G=gs(),Y=by();bg('game',()=>{B(0,0,W,H,0,lg('sk2'+H,0,0,0,H,[[0,'#ffb27a'],[.6,'#ffd9a0'],[1,'#fff0c9']]));P(`M0 ${H-324}Q100 ${H-394} 200 ${H-344}T390 ${H-364}V${H}H0z`,'#a9d98c')});
  A.cloud((t*4+60)%520-60,90,.9,.6);A.cloud((t*4+330)%520-60,150,.8,.6);
  ctx.save();ctx.translate(195,Y+60);const br=Math.sin(t*2)*.005;ctx.scale(2-hob.sq-br,hob.sq+br);ctx.translate(-195,-(Y+60));ctx.scale(G,G);ctx.translate((195/G)-195,0);
  at(195,214,()=>{P('M-168 560C-200 180 -190 -128 0 -132C190 -128 200 180 168 560Z',rg('fur2',-30,0,520,[[0,'#7fd08a'],[.6,'#4fae7b'],[1,'#2f8a70']]));A.horns(hob.horn*.12);A.face(hob)});
  A.tufts([[42,420,1.2],[346,400,1.2],[60,330,1.1],[330,320,1.1]]);
  at(195,470,()=>{if(hob.glow>.02)alpha(hob.glow,()=>E(0,0,172,132,'#fff7b8'));E(0,0,150,112,rg('bel2',0,-40,170,[[0,'#f8f3cf'],[1,'#dbe6a4']]));
   slots.forEach((q,i)=>{const z=slotP(i),pu=sc.pulse>0&&!q.f?1+Math.sin(sc.pulse*9)*.12:1;C(z.x,z.y,z.r*pu,'rgba(120,150,80,.22)');ctx.globalAlpha=1;if(!q.f||q.s<.7)L(ring(z.x,z.y,z.r*pu),'#8aa552',3,[6,5.5]);if(q.f)A.berry(z.x,z.y,(z.r+.5)*q.s)});
   sc.extra.forEach((e,i)=>{const n=sc.extra.length,x=(i-(n-1)/2)*34,y=-106+Math.sin(t*9+i)*3;C(x,y,18*e.s,'#fff');A.berry(x,y,14*e.s)})});
  at(322,552,()=>{const z=1+(sc.badge||0)*.18;at(0,0,()=>{C(0,4,34,'rgba(30,60,50,.22)');C(0,0,34,'#fff');T(0,p&&p.target>9?15:17,p?p.target:'',p&&p.target>9?42:50,'#d32f5b')},z)});
  ctx.restore();
  bg('front',()=>{P(`M0 ${H}V${H-144}Q100 ${H-180} 200 ${H-154}T390 ${H-174}V${H}Z`,'#5fae5f');P(`M0 ${H}V${H-60}Q140 ${H-90} 390 ${H-56}V${H}Z`,'#52a156')});
  L(`M-10 ${Y-6}Q120 ${Y+22} 200 ${Y}T400 ${Y+4}`,'#7b5a38',15);L(`M-10 ${Y-10}Q120 ${Y+18} 200 ${Y-4}T400 ${Y}`,'#a37a50',5);
  // five flowers show how far through the meal we are
  for(let i=0;i<K.LUNCHES;i++)at(195+(i-2)*36,H-22-bot,()=>{E(0,1,11,3.5,'rgba(20,70,50,.25)');A.flower(PET[i],sc.bl[i])},1.45,Math.sin(t*1.5+i)*.05);
  if(!big())s.animals.slice(-2).forEach((k,i)=>{const x=i?346:44,j=sc.cheer?Math.abs(Math.sin(t*9+i))*22:0;at(x,H-14-bot-j,()=>A.animal(k,Math.sin(t*.9+i*2)>.985),.62)});
  for(const pass of[0,1])for(const b of bs)if(b.st!=='in'&&b.k>.01&&(b.st==='home'?0:1)===pass)at(b.x,b.y,()=>A.bunch(b.n,p.level>=6),b.k*(b.st==='drag'?1.2:big()?.93:1.08),b.rot);
  if(sc.ghost&&sc.ghost.t>0&&!d){const b=bs[sc.ghost.i],m=mouthP(),q=ez.io(Math.min(1,Math.max(0,(sc.ghost.t%1.7-.25)/1.1)));if(b&&b.st==='home'){const x=b.x+(m.x-b.x)*q,y=b.y+(m.y-b.y)*q;alpha(.55*(1-Math.max(0,q-.8)*5),()=>at(x,y,()=>A.bunch(b.n)));A.hand(x+12,y+24,.9)}}
  bitDraw();drawBtn('ear','#2f8a70',A.ear,.95);drawBtn('home','#e8a03c',A.homeI,.8)};
 sc.dbg=()=>({p,eaten:R&&R.eaten,busy:sc.busy,slips:sc.slips,filled:slots.filter(q=>q.f).length,bs:bs.map(b=>({n:b.n,i:b.i,x:b.x,y:b.y,st:b.st})),mouth:mouthP()});
 setup(true);return sc}
const ring=(x,y,r)=>{const p=new Path2D();p.arc(x,y,r,0,6.2832);return p};
// ================================================ WHO MOVES IN
function party(){const sc={name:'party',a:[],ok:false};const left=A.ANIMALS.filter(k=>!s.animals.includes(k));
 // The child picks. Whoever isn't picked waits and comes back next time.
 const two=[...(s.waiting||[]).filter(k=>left.includes(k)),...left.filter(k=>!(s.waiting||[]).includes(k))].slice(0,2);
 const finish=k=>{const g0=s.grown;s.grown=Math.min(A.GROW.length,s.grown+2);s.due=false;if(k){s.animals.push(k);s.waiting=two.filter(x=>x!==k)}save();const nap=s.set.minutes&&s.sess.sec>=s.set.minutes*60;go(home,{fresh:k,grow:[g0,s.grown],nap})};
 (async()=>{await wait(.7);if(!two.length){finish(null);return}
  S.say('full');await wait(1.6);
  for(let i=0;i<two.length;i++){const o={k:two[i],x:i?460:-70,h:0,tx:two.length>1?(i?290:100):195,s:1};sc.a.push(o);S.fx.boing();tw(o,{x:o.tx},1.1,'lin');o.w=1.1}
  await wait(1.9);for(const o of sc.a){o.big=1;await S.say('name_'+o.k);o.big=0;await wait(.1)}
  sc.ok=true;S.say('choose')})();
 const base=()=>H-150;
 sc.speak=()=>sc.ok&&S.say('choose');
 sc.down=async p=>{if(hit(p,...btns.ear(),34)){press.ear=1;S.fx.tap();sc.speak();return}
  if(!sc.ok||sc.pick){burst(p.x,p.y,4,110);S.fx.pop(3);return}
  const o=sc.a.find(o=>Math.abs(p.x-o.x)<85&&Math.abs(p.y-(base()-70))<120);if(!o){burst(p.x,p.y,4,110);S.fx.pop(3);return}
  sc.pick=o;S.fx.win();burst(o.x,base()-70,30,380);hob.ht=1;bump(6);sc.a.forEach(z=>z!==o&&tw(z,{x:z.x<195?-90:480},.9,'in'));await tw(o,{x:195,s:1.35},.6,'back');await S.say('name_'+o.k,`fact_${o.k}_1`);s.factN[o.k]=1;await wait(.2);finish(o.k)};
 sc.step=dt=>{hob.tx=sc.pick?0:Math.sin(t*1.2)*.9;hob.ty=.9;sc.a.forEach(o=>{if(o.w>0)o.w-=dt;o.h=o.w>0?Math.abs(Math.sin(t*9))*20:o.big||sc.pick===o?Math.abs(Math.sin(t*7))*14:0})};
 sc.draw=()=>{bg('party',()=>{B(0,0,W,H,0,lg('sk3'+H,0,0,0,H,[[0,'#ffcf8a'],[.55,'#fff0c9'],[1,'#e6f5d8']]));P(`M0 ${H-330}Q100 ${H-400} 200 ${H-350}T390 ${H-370}V${H}H0z`,'#a9d98c')});
  A.cloud((t*4+100)%520-60,120,.9,.7);const g=Math.min(1,(H-240)/604);
  ctx.save();ctx.translate(195,H-160);ctx.scale(2-hob.sq,hob.sq);ctx.scale(g*.92,g*.92);at(0,-330,()=>{P('M-168 460C-200 180 -190 -128 0 -132C190 -128 200 180 168 460Z',rg('fur2',-30,0,520,[[0,'#7fd08a'],[.6,'#4fae7b'],[1,'#2f8a70']]));E(0,270,150,130,rg('bel3',0,220,180,[[0,'#f8f3cf'],[1,'#dbe6a4']]));A.horns(hob.horn*.12);A.face(hob)});ctx.restore();
  bg('pfront',()=>P(`M0 ${H}V${H-210}Q100 ${H-240} 200 ${H-216}T390 ${H-226}V${H}Z`,'#5fae5f'));
  sc.a.forEach(o=>{const z=1.3*o.s*(o.big?1.12:1);at(o.x,base()-o.h,()=>{if(sc.ok&&!sc.pick)C(0,-48,72+Math.sin(t*4)*3,'rgba(255,247,184,.55)');A.animal(o.k,Math.sin(t+o.tx)>.98)},z)});
  if(sc.ok&&!sc.pick&&Math.sin(t*1.2)>-.2&&sc.a.length)A.hand(sc.a[(t/5.2|0)%sc.a.length].x+16,base()-40+Math.abs(Math.sin(t*2.6))*12,.95);
  bitDraw();drawBtn('ear','#2f8a70',A.ear,.95)};
 sc.dbg=()=>({ok:sc.ok,a:sc.a.map(o=>({k:o.k,x:o.x,y:base()-60}))});return sc}
// ------------------------------------------------ grown-ups
function openParents(){S.hush();parents({s,save,sound:()=>S.setVol(s.set),wake:()=>{s.sess={sec:0,at:Date.now(),nap:false};save();go(home)},reset:()=>{const set=s.set;s=K.fresh();s.set=set;s.sess={sec:0,at:Date.now(),nap:false};save();location.reload()}})}
// ------------------------------------------------ input and loop
const pt=e=>({x:(e.clientX-ox)/scale,y:(e.clientY-oy)/scale});let finger=null,first=null;
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(finger!==null||go.busy)return;finger=e.pointerId;try{cv.setPointerCapture(e.pointerId)}catch(x){}if(!S.ready()){first=pt(e);return}scene.down&&scene.down(pt(e))});
cv.addEventListener('pointermove',e=>{if(e.pointerId===finger&&scene.move)scene.move(pt(e))});
const up=e=>{if(e.pointerId===finger){finger=null;if(first){const p=first;first=null;S.start(s.set);scene.down&&scene.down(p)}else S.wake();scene.up&&scene.up(pt(e))}};addEventListener('touchend',()=>S.wake(),{passive:true});addEventListener('click',()=>S.wake());cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
for(const ev of['touchstart','touchmove','gesturestart','contextmenu','dblclick'])cv.addEventListener(ev,e=>e.preventDefault(),{passive:false});
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();S.hush();S.pause()}else{last=0;S.resume()}});addEventListener('pagehide',save);
let last=0,slow=0,frames=0;
function frame(n){requestAnimationFrame(frame);if(document.hidden)return;const raw=last?(n-last)/1000:.016;last=n;const dt=Math.min(.034,raw);frames++;
 if(raw>.03)slow++;if(frames>=90){if(slow>45&&dprCap>1.3){dprCap=dprCap>2?2:dprCap>1.6?1.5:1.25;size()}frames=slow=0}
 for(let z=window.hobSpeed||1;z>0;z--){t+=dt;for(const w of tws.slice()){w.t+=dt;if(w.t<0)continue;if(!w.f){w.f={};for(const k in w.to)w.f[k]=w.o[k]}const q=Math.min(1,w.t/w.d),e=w.e(q);for(const k in w.to)w.o[k]=w.f[k]+(w.to[k]-w.f[k])*e;if(q>=1){const i=tws.indexOf(w);if(i>=0)tws.splice(i,1);w.r()}}
 for(const w of tms.slice()){w.t-=dt;if(w.t<=0){const i=tms.indexOf(w);if(i>=0)tms.splice(i,1);w.r()}}
 hobStep(dt);bitStep(dt);scene.step(dt)}
 if(iris.fn)iris.fn();
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#2f7d69';ctx.fillRect(0,0,cv.width,cv.height);const k=scale*size.d;ctx.setTransform(k,0,0,k,ox*size.d,oy*size.d);ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();scene.draw();
 if(iris.on){const m=Math.hypot(W,H)*iris.r;ctx.beginPath();ctx.rect(0,0,W,H);ctx.arc(iris.x,iris.y,Math.max(.01,m),0,6.2832,true);ctx.fillStyle='#1f5f50';ctx.fill()}ctx.restore()}
size();
(async()=>{try{await Promise.race([document.fonts.load('800 40px Baloo','7'),new Promise(r=>setTimeout(r,1500))])}catch(e){}
 // Finished a meal but closed the game before choosing a friend: go back to choosing.
 scene=s.due?home({asleep:true}):home({asleep:true});if(s.due){const d0=scene.down;scene.down=p=>{if(hob.asleep){S.start(s.set);hob.asleep=false;bump(5);S.fx.boing();go(party)}else d0(p)}}
 document.body.classList.add('on');requestAnimationFrame(frame);S.preload(VOICES)})();
if('serviceWorker'in navigator&&location.protocol.startsWith('http')){navigator.serviceWorker.register('sw.js').catch(()=>{})}
if(location.hash.includes('test'))window.hobTest={get s(){return s},get scene(){return scene},said:S.log,hob,save,go,home,game,party,get busy(){return go.busy},get dpr(){return dprCap}};
