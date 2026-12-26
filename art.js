// All artwork is drawn by this file. Original to Hob's Hill.
let c;export const use=x=>{const o=c;c=x;return o};export const ctx=()=>c;
const paths=new Map(),pt=d=>{let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p);if(paths.size>900)paths.clear()}return p};
export const C=(x,y,r,f)=>{c.beginPath();c.arc(x,y,Math.max(0,r),0,7);c.fillStyle=f;c.fill()};
export const E=(x,y,rx,ry,f,r=0)=>{c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),r,0,7);c.fillStyle=f;c.fill()};
export const P=(d,f,s,w)=>{const p=pt(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.stroke(p)}};
export const L=(d,s,w,dash)=>{c.strokeStyle=s;c.lineWidth=w;c.lineCap=c.lineJoin='round';if(dash)c.setLineDash(dash);c.stroke(typeof d==='string'?pt(d):d);if(dash)c.setLineDash([])};
export const B=(x,y,w,h,r,f,s,sw)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=sw;c.stroke()}};
export const at=(x,y,fn,s=1,r=0,sy=s)=>{c.save();c.translate(x,y);if(r)c.rotate(r);if(s!==1||sy!==1)c.scale(s,sy);fn();c.restore()};
export const flip=fn=>{c.save();c.scale(-1,1);fn();c.restore()};
export const alpha=(a,fn)=>{const o=c.globalAlpha;c.globalAlpha=o*Math.max(0,Math.min(1,a));fn();c.globalAlpha=o};
export const T=(x,y,t,s,f,al='center')=>{c.font=`800 ${s}px Baloo, sans-serif`;c.textAlign=al;c.textBaseline='alphabetic';c.fillStyle=f;c.fillText(t,x,y)};
let tmp;const gc=()=>tmp||(tmp=document.createElement('canvas').getContext('2d'));
const G={};const stops=(g,s)=>{s.forEach(([o,k])=>g.addColorStop(o,k));return g};
export const lg=(k,x0,y0,x1,y1,s)=>G[k]||(G[k]=stops(gc().createLinearGradient(x0,y0,x1,y1),s));
export const rg=(k,x,y,r,s,r0=0)=>G[k]||(G[k]=stops(gc().createRadialGradient(x,y,r0,x,y,r),s));
// ---- sprite cache
const S=new Map();let RES=2;export const setRes=r=>{if(r!==RES){RES=r;S.clear()}};
export function spr(key,w,h,ox,oy,fn,q=1){let s=S.get(key);if(!s){s=document.createElement('canvas');const k=RES*q;s.width=Math.ceil(w*k);s.height=Math.ceil(h*k);const o=use(s.getContext('2d'));c.scale(k,k);c.translate(ox,oy);fn();use(o);S.set(key,s)}c.drawImage(s,-ox,-oy,w,h)}

// ---- scenery
export const cloud=(x,y,s,o=.9)=>alpha(o,()=>at(x,y,()=>{C(-26,4,17,'#fff');C(0,-6,25,'#fff');C(27,3,18,'#fff');B(-42,2,86,20,10,'#fff')},s));
const tuft=(x,y,s,k='#3f9a72')=>at(x,y,()=>L('M-8 0q4 8 8 0q4 8 8 0',k,3.2),s);
const sh='rgba(20,70,60,.25)';
export const tree=(c1='#3fa35f',c2='#66c472')=>{E(0,2,17,5,sh);P('M-4 0L-3 -26H3L4 0z','#8a5a3c');C(-12,-32,14,c1);C(12,-32,14,c1);C(0,-44,18,c1);C(-4,-48,11,c2);C(-14,-35,7,c2)};
export const house=(w='#fff1d6',r='#e8604c')=>{E(0,1,24,6,sh);B(-17,-26,34,27,4,w);P('M-24 -24Q-10 -38 0 -50Q10 -38 24 -24z',r,r,4);B(-6,-16,12,17,6,'#8a5a3c');C(10,-17,4,'#7fd3e0');C(3,-7,1.2,'#ffd34f')};
export const flower=(k,open=1)=>{L('M0 0v-13','#3d8f57',2.5);P('M0 -4q8 -1 9 -7q-8 0 -9 7','#5fb866');if(open<.05){E(0,-15,3.4,5,'#8fd66f');return}for(let i=0;i<5;i++){c.save();c.translate(0,-16);c.rotate(i*1.2566);E(0,-5*open,3.6*open,5*open,k);c.restore()}C(0,-16,3.2,'#ffd34f')};
const mill=(t=0)=>{E(0,1,18,5,sh);P('M-10 0L-5 -44H5L10 0z','#fff1d6');B(-4,-12,8,12,4,'#8a5a3c');P('M-8 -42Q0 -56 8 -42z','#5b8fd6');c.save();c.translate(0,-44);c.rotate(t);for(let i=0;i<4;i++){c.rotate(Math.PI/2);P('M-1.500 -3L-6 -25H5L1.500 -3z','#f7c65b')}C(0,0,3.5,'#8a5a3c');c.restore()};
const lamp=()=>{L('M0 0V-24','#8a5a3c',3.5);C(0,-29,12,'rgba(255,230,140,.45)');C(0,-29,6.5,'#ffe27a')};
// things that grow on Hob, in order
export const GROW=[
 {x:110,y:362,s:.95,d:()=>tree()},{x:180,y:300,s:.8,d:()=>house()},
 {k:'path'},{x:160,y:398,s:1,d:()=>{flower('#ff7f9d');c.translate(15,10);flower('#fff')}},
 {x:142,y:326,s:.85,d:()=>tree('#ef8f4a','#ffb868')},{x:216,y:352,s:.92,d:()=>house('#fff1d6','#5b8fd6')},
 {k:'fall'},{x:236,y:276,s:.8,d:()=>tree()},
 {x:80,y:440,s:.9,d:()=>house('#ffe3ea','#f2a03c')},{x:236,y:414,s:1,d:()=>{flower('#c98cf0');c.translate(-14,6);flower('#ff7f9d')}},
 {x:328,y:352,s:.85,d:()=>tree('#ef7fa0','#ffb0c4')},{x:252,y:322,s:.8,mill:1,d:mill},
 {x:122,y:424,s:.9,d:lamp},{x:62,y:396,s:.8,d:()=>tree('#46ab62','#8fd66f')},
 {x:196,y:262,s:.75,d:()=>house('#e9f6ff','#8d5b9a')},{x:300,y:452,s:1,d:()=>{flower('#fff');c.translate(14,4);flower('#ff7f9d');c.translate(12,-6);flower('#ffb84d')}},
];
const SPOT={2:[196,436],6:[284,396]};
const sprout=()=>{E(0,0,20,8,'rgba(47,138,112,.55)');L('M0 -2v-11','#bff09a',4);P('M0 -12q-12 -3 -12 -12q12 0 12 12q0 -11 12 -12q0 10 -12 12','#c9f59f')};
// pops: map of index -> 0..1 grow-in animation
export function growth(n,t,pops={}){
 GROW.forEach((g,i)=>{const on=i<n,p=pops[i]===undefined?1:pops[i];
  if(g.k==='path'){if(on)alpha(p,()=>{for(const[k,w]of[['#f3dca2',17],['#fff0c4',9]]){L('M334 404Q240 384 196 436T80 500',k,w);L('M196 436Q150 360 206 312',k,w*.76)}});return}
  if(g.k==='fall'){if(on)alpha(p,()=>{P('M258 292Q276 340 270 392Q292 398 300 388Q300 330 276 288Z','#7fdcec');const o=(t*60)%26;c.save();c.beginPath();c.rect(255,290,50,104);c.clip();L('M270 304Q284 344 282 386','#d8f7fb',4,[14,12]);c.restore();E(284,394,28+Math.sin(t*3),8,'#d8f7fb')});return}});
 GROW.forEach((g,i)=>{if(g.k)return;const p=pops[i]===undefined?1:pops[i];if(i<n)at(g.x,g.y,()=>g.mill?mill(t*.8):spr('g'+i,130,130,65,95,g.d,1),g.s*p,0,g.s*p*(1+Math.sin(p*9)*.12*(1-p)))});
 for(let i=n;i<Math.min(n+2,GROW.length);i++){const g=GROW[i],q=g.k?SPOT[i]:[g.x,g.y];at(q[0],q[1],sprout,.85+Math.sin(t*3+i)*.06)}}
export const wings=(x,y,s,hop=0)=>at(x,y-hop,()=>{E(0,0,15,13,'#ff8b4a');E(3,4,9,7,'#ffd9a8');C(-4,-13,10,'#ff8b4a');C(-7,-14,2.6,'#2a1d2e');P('M-13 -13l-9 4l9 3z','#ffd34f');P('M4 -4Q22 -14 20 6Q10 8 4 -4','#d9602f');P('M14 4l14 6l-14 5z','#d9602f');L('M-6 -22q-2 -7 4 -9','#d9602f',3)},s);
// ---- berries
const star5=(x,y,r)=>P(`M${x-r*.4} ${y-r+1}Q${x} ${y-r*1.450} ${x+r*.4} ${y-r+1}Q${x} ${y-r*.65} ${x-r*.4} ${y-r+1}`,'#3f9a55');
export const berry=(x,y,r=15)=>at(x,y,()=>spr('berry',40,44,20,24,()=>{C(0,0,15,rg('berry',-5,-6,24,[[0,'#ff8fa0'],[.5,'#e8385f'],[1,'#b01c4c']]));E(-5,-6,4,2.5,'rgba(255,255,255,.8)');star5(0,0,15)},1.4),r/15);
export const LAY={1:[[0,8]],2:[[-14,8],[14,8]],3:[[-14,2],[14,2],[0,27]],4:[[-14,2],[14,2],[-14,30],[14,30]],5:[[-22,0],[22,0],[0,17],[-22,34],[22,34]],
 6:[[-14,0],[14,0],[-14,27],[14,27],[-14,54],[14,54]],7:[[-27,0],[0,0],[27,0],[-27,27],[0,27],[27,27],[0,54]],8:[[-27,0],[0,0],[27,0],[-27,27],[0,27],[27,27],[-14,54],[14,54]],9:[[-27,0],[0,0],[27,0],[-27,27],[0,27],[27,27],[-27,54],[0,54],[27,54]]};
export const bunch=(n,tag)=>spr('b'+n+(tag?'t':''),130,170,65,60,()=>{L('M0 -52V-6','#7b5a38',5);P('M0 -38Q-34 -54 -44 -30Q-20 -20 0 -38','#5fb866');P('M0 -38Q34 -56 44 -32Q20 -20 0 -38','#49a35a');
 LAY[n].forEach(p=>berry(p[0],p[1],14));if(tag){const y=n>5?84:n>2?60:40;C(0,y,17,'#fff');T(0,y+9,n,26,'#d32f5b')}},1.25);
// ---- Hob
const eyeOne=(x,y,h)=>{const r=36,cl=h.close;if(cl>.96){L(`M${x-r+4} ${y+20}Q${x} ${y+40} ${x+r-4} ${y+20}`,'#25614f',6);return}c.save();c.beginPath();c.ellipse(x,y,r,r,0,0,7);c.clip();c.fillStyle='#fff';c.fillRect(x-r,y-r,2*r,2*r);
 const px=x+h.lx*r*.35,py=y+h.ly*r*.35;C(px,py,r*.62*(1+h.happy*.08),'#4a2f22');C(px-r*.2,py-r*.24,r*.2,'#fff');C(px+r*.2,py+r*.2,r*.1,'#fff');
 if(cl>0){c.fillStyle='#62bd83';c.fillRect(x-r-1,y-r-1,2*r+2,(2*r+2)*cl)}c.restore();
 if(cl>.75)L(`M${x-r+4} ${y+20}Q${x} ${y+40} ${x+r-4} ${y+20}`,'#25614f',6)};
export const horns=(w=0)=>{const one=(k)=>{c.save();c.translate(68,-118);c.rotate(w*k);c.translate(-68,118);spr('horn',110,170,-40,255,()=>{L('M66 -118Q84 -160 74 -196M80 -156Q104 -166 112 -190','#7b5a45',13);L('M68 -122Q82 -158 74 -190','#9a7558',5);P('M74 -196Q50 -214 64 -234Q92 -224 74 -196','#8fd66f');P('M112 -190Q104 -214 126 -224Q138 -200 112 -190','#6fc46a');P('M76 -196Q90 -222 108 -214Q104 -194 76 -196','#5fb866')},1.2);c.restore()};one(1);flip(()=>one(1))};
export function face(h){ // h: lx ly close mouth happy puff
 eyeOne(-58,-46,h);eyeOne(58,-46,h);const by=-h.happy*7-(h.puff||0)*8;
 L(`M-88 ${-88+by}Q-66 ${-106+by} -40 ${-100+by}`,'#2f8a70',9);L(`M88 ${-88+by}Q66 ${-106+by} 40 ${-100+by}`,'#2f8a70',9);
 E(0,-10,27,18,'#2f7d69');E(-7,-16,9,5,'#6fc0a0');const pf=h.puff||0;
 if(pf>.02){E(-96,14,36*pf+10,32*pf+8,'#6cc685');E(96,14,36*pf+10,32*pf+8,'#6cc685')}
 E(-104,6,25+pf*8,16+pf*8,'rgba(255,159,138,.7)');E(104,6,25+pf*8,16+pf*8,'rgba(255,159,138,.7)');
 const m=Math.max(0,Math.min(1.1,h.mouth));
 if(m<.06){L(`M-62 26Q0 ${74-pf*46} 62 26`,'#25614f',7);if(pf<.3)P('M-34 41l4 15q8 5 15 -1l1 -9zM34 41l-4 15q-8 5 -15 -1l-1 -9z','#fffbe8')}
 else{const w=62+16*Math.min(1,m),ty=74-64*Math.min(1,m*1.6),by2=74+72*m;const p=new Path2D(`M${-w} 24Q0 ${ty} ${w} 24C${w+4} ${by2} ${w*.55} ${by2+8} 0 ${by2+8}C${-w*.55} ${by2+8} ${-w-4} ${by2} ${-w} 24Z`);
  c.fillStyle='#5b2238';c.fill(p);c.save();c.clip(p);E(0,by2+12,46,40*Math.min(1,m+.2),'#ff7f8d');const o=26+(ty-26)*.35;P(`M-46 ${o-14}l4 32q9 6 18 -1l2 -31zM46 ${o-14}l-4 32q-9 6 -18 -1l-2 -31z`,'#fffbe8');c.restore()}}
// ---- animals: feet at 0,0, about 100 tall
const ey=(x,y,r,b)=>{if(b)L(`M${x-r} ${y}q${r} ${r} ${2*r} 0`,'#2b2036',2.6);else{C(x,y,r,'#2b2036');C(x-r*.3,y-r*.35,r*.36,'#fff')}};
const shad=(w)=>E(0,0,w,w*.18,'rgba(20,60,50,.28)');
const smile=(x,y,w,k='#2b2036')=>L(`M${x-w} ${y}q${w} ${w} ${2*w} 0`,k,2.6);
const cheek=(x,y)=>E(x,y,6,4,'rgba(255,140,130,.55)');
export const ANIMALS=['wombat','echidna','kookaburra','koala','platypus','kangaroo','emu','bluetongue'];
const draw={
wombat(b){shad(44);E(0,-30,44,32,'#8b6a55');E(-24,-5,12,7,'#6f5242');E(24,-5,12,7,'#6f5242');P('M-34 -78Q-40 -96 -22 -92Q-14 -86 -18 -76z','#6f5242');P('M34 -78Q40 -96 22 -92Q14 -86 18 -76z','#6f5242');E(0,-56,40,34,'#a07c64');E(0,-42,24,16,'#bd9a80');E(0,-49,13,9,'#3d2b28');E(-4,-52,4,2.2,'#8a6f68');ey(-20,-62,5.5,b);ey(20,-62,5.5,b);smile(0,-37,7);cheek(-28,-48);cheek(28,-48)},
echidna(b){shad(44);let d='M-46 -8';for(let i=0;i<=11;i++){const a=Math.PI*(1-i/11),r=i%1?0:1;const X=Math.cos(a),Y=Math.sin(a);d+=`L${(X*58).toFixed(1)} ${(-10-Y*74).toFixed(1)}`;const a2=Math.PI*(1-(i+.5)/11);if(i<11)d+=`L${(Math.cos(a2)*40).toFixed(1)} ${(-12-Math.sin(a2)*52).toFixed(1)}`}P(d+'L46 -8z','#e9c98f','#e9c98f',2);E(0,-30,42,34,'#5d4538');for(const[x,y,r]of[[-26,-44,-.5],[-10,-54,-.2],[10,-54,.2],[26,-44,.5],[-18,-32,-.4],[18,-32,.4]])at(x,y,()=>P('M-3 6L0 -13L3 6z','#e9c98f'),1,r);E(0,-22,29,22,'#8a6a55');P('M-9 -24Q-7 -4 -5 0Q0 5 5 0Q7 -4 9 -24Q0 -30 -9 -24z','#a98770');E(0,0,5.5,4.2,'#2b2036');E(-1.6,-1.3,1.6,1,'#8a7f8a');ey(-14,-27,5,b);ey(14,-27,5,b);E(-26,-3,10,5,'#5d4538');E(26,-3,10,5,'#5d4538');cheek(-19,-16);cheek(19,-16)},
kookaburra(b){shad(30);P('M16 -22L40 -4L30 -2L12 -10z','#7a5138');L('M-9 -6v6M9 -6v6','#e8a03c',4);E(0,-34,28,32,'#fff4e2');P('M-26 -46Q-40 -20 -20 -8Q-10 -26 -14 -48z','#7a5138');P('M26 -46Q40 -20 20 -8Q10 -26 14 -48z','#7a5138');E(-25,-34,4,9,'#5fc1e8',.2);E(25,-34,4,9,'#5fc1e8',-.2);E(0,-72,31,25,'#fff4e2');P('M-14 -95Q0 -104 14 -95Q8 -84 0 -86Q-8 -84 -14 -95','#7a5138');P('M-31 -76Q-16 -86 -8 -74Q-18 -62 -30 -66z','#7a5138');P('M31 -76Q16 -86 8 -74Q18 -62 30 -66z','#7a5138');if(b){L('M-23 -73q5 4 10 0M13 -73q5 4 10 0','#fff',2.4)}else{C(-18,-73,5.5,'#fff');C(18,-73,5.5,'#fff');ey(-18,-73,4.4);ey(18,-73,4.4)}P('M-13 -67Q0 -77 13 -67L2 -46Q0 -43 -2 -46z','#4b3d42');P('M-10 -62Q0 -57 10 -62L2 -46Q0 -43 -2 -46z','#d9b48c')},
koala(b){shad(36);E(0,-26,32,28,'#8e9aa8');E(0,-22,19,19,'#e8edf0');E(-20,-4,12,7,'#76828f');E(20,-4,12,7,'#76828f');for(const s of[-1,1]){C(s*35,-78,19,'#8e9aa8');C(s*37,-76,12,'#f6c5cf');C(s*42,-70,5,'#e8edf0')}E(0,-64,37,32,'#9fabb8');E(0,-58,11,15,'#33303d');E(-3,-65,3,5,'#6f6b7a');ey(-20,-66,5.5,b);ey(20,-66,5.5,b);smile(0,-42,6);cheek(-25,-53);cheek(25,-53);E(-27,-30,8,14,'#8e9aa8',.5);E(27,-30,8,14,'#8e9aa8',-.5)},
platypus(b){shad(44);P('M22 -20Q52 -40 60 -20Q58 -2 24 -6z','#5a3c30');L('M34 -24L48 -10M44 -28L54 -16','#7a5745',2.5);E(0,-28,36,29,'#7a5240');E(0,-20,22,18,'#c39a7c');E(-20,-3,15,6,'#f0a94a');E(20,-3,15,6,'#f0a94a');E(0,-60,33,28,'#8d6350');E(-15,-70,9,8,'#a87a63');E(15,-70,9,8,'#a87a63');ey(-15,-68,5.5,b);ey(15,-68,5.5,b);E(0,-48,31,12,'#4d5a6e');E(0,-51,29,9,'#66758b');C(-6,-54,2,'#333c4c');C(6,-54,2,'#333c4c');L('M-22 -46Q0 -38 22 -46','#333c4c',2.4)},
kangaroo(b){shad(38);P('M20 -16Q60 -10 58 -34Q52 -20 20 -30z','#b9794c');E(0,-34,28,36,'#c98a5a');E(0,-28,18,25,'#f2d3ae');E(-18,-3,16,6,'#b9794c');E(18,-3,16,6,'#b9794c');C(0,-32,9,'#c98a5a');E(-6,-42,3,6,'#c98a5a',-.3);E(6,-42,3,6,'#c98a5a',.3);C(-3,-33,1.6,'#2b2036');C(3,-33,1.6,'#2b2036');P('M-17 -30Q0 -20 17 -30Q18 -8 0 -6Q-18 -8 -17 -30z','#e2b88c');E(-25,-44,6,13,'#b9794c',.4);E(25,-44,6,13,'#b9794c',-.4);for(const s of[-1,1]){E(s*15,-108,8,20,'#c98a5a',s*.25);E(s*15,-107,4,14,'#f6c5b0',s*.25)}E(0,-80,25,22,'#c98a5a');E(0,-70,15,12,'#f2d3ae');E(0,-76,6,4.5,'#3d2b28');ey(-13,-84,5,b);ey(13,-84,5,b);smile(0,-69,5);cheek(-18,-74);cheek(18,-74)},
emu(b){shad(34);L('M-9 -34V-2M9 -34V-2','#6b5a4e',5);L('M-9 -2h-9M-9 -2l-4 4M9 -2h9M9 -2l4 4','#6b5a4e',4);E(0,-46,38,25,'#6d5546');L('M-28 -40l-6 12M-16 -32l-5 13M0 -30v14M16 -32l5 13M28 -40l6 12M-20 -52l-7 10M20 -52l7 10','#56412f',6);P('M-9 -58Q-8 -84 -10 -92H10Q8 -84 9 -58z','#6fa9cc');P('M-14 -52Q0 -70 14 -52Q0 -44 -14 -52','#6d5546');L('M-7 -112l-7 -13M-2 -114l-2 -15M4 -114l3 -15M9 -112l8 -12','#3d2f2a',3.4);E(0,-98,20,18,'#7fb8d8');ey(-10,-101,5.5,b);ey(10,-101,5.5,b);P('M-10 -93Q0 -100 10 -93L0 -80z','#4b3d42');cheek(-15,-92);cheek(15,-92)},
bluetongue(b){shad(50);P('M20 -22Q70 -30 66 -6Q50 2 20 -4z','#c79a5c');L('M40 -23l4 18M52 -22l3 16','#6f5030',5);E(4,-17,40,17,'#d9ae70');L('M-10 -31l2 24M6 -33l1 28M22 -31l-1 25','#6f5030',6);E(-22,-3,11,5,'#c79a5c');E(26,-3,11,5,'#c79a5c');E(-14,-40,34,25,'#e2ba7c');P('M-40 -54Q-14 -72 12 -54Q-14 -60 -40 -54','#6f5030');ey(-28,-44,5.5,b);ey(0,-44,5.5,b);P('M-32 -31Q-14 -22 4 -31Q0 -18 -14 -18Q-28 -18 -32 -31z','#f08fa0');P('M-21 -26Q-14 -30 -7 -26L-8 -8Q-14 -2 -20 -8z','#3f7fe0');L('M-14 -24V-10','#2f63bd',2);cheek(-37,-36);cheek(9,-36)},
};
export const animal=(k,blink)=>spr(k+(blink?1:0),150,150,75,138,()=>draw[k](blink),1.5);
// ---- interface
export const ear=()=>{P('M-11 -5h6l8 -7v24l-8 -7h-6z','#fff');L('M8 -6q5 6 0 12M12.5 -10q8 10 0 20','#fff',2.8)};
export const homeI=()=>P('M-12 1L0 -11L12 1H8V10H-8V1z','#fff','#fff',2.5);
export const lockI=()=>{B(-8,-2,16,12,3,'#fff');L('M-5 -3v-3a5 5 0 0 1 10 0v3','#fff',2.8)};
export const btn=(x,y,f,ico,s=1)=>at(x,y,()=>{C(0,4,27,'rgba(0,0,0,.22)');C(0,0,27,'#fff');C(0,0,22.5,f);ico()},s);
export const hand=(x,y,s=1,r=-.31)=>at(x,y,()=>{P('M-7 2C-8 -4 7 -4 7 2V24C9 19 18 19 19 25C21 21 30 23 30 30V48C30 64 20 72 6 72C-8 72 -14 64 -20 54L-29 40C-33 33 -24 27 -18 33L-7 43Z','#fff','#4a3b52',3);L('M7 24V38M19 27V39','#4a3b52',2.5)},s,r);
export const tufts=a=>a.forEach(t=>tuft(...t));
