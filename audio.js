// Voice clips are bundled files. Every other sound is made here, so there is nothing to license.
let A,out,vG,sG,mG,an,buf={},cur=null,vol={voice:1,sfx:1,music:.5},data;
const load={};const file=async n=>{const e=window.HOB_VOICE;return e?Uint8Array.from(atob(e[n]),c=>c.charCodeAt(0)).buffer:(await fetch(`voice/${n}.mp3`)).arrayBuffer()};
export const names=[];
export async function preload(list){names.push(...list);await Promise.all(list.map(async n=>{try{load[n]=await file(n)}catch(e){}}))}
// Phones only allow sound from a finished tap, so game.js calls this when a finger lifts.
export const wake=()=>{if(A&&A.state!=='running'){const r=A.resume();r&&r.catch&&r.catch(()=>{})}};
export function start(v){if(A){wake();return}
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 A=new(window.AudioContext||window.webkitAudioContext)();out=A.createDynamicsCompressor();out.threshold.value=-10;out.ratio.value=5;out.connect(A.destination);
 vG=A.createGain();sG=A.createGain();mG=A.createGain();an=A.createAnalyser();an.fftSize=512;data=new Uint8Array(512);vG.connect(an);an.connect(out);sG.connect(out);mG.connect(out);setVol(v);A.resume();music()}
export const setVol=v=>{vol={...vol,...v};if(A){vG.gain.value=vol.voice*1.5;sG.gain.value=vol.sfx*.55;mG.gain.setTargetAtTime(vol.music*.2,A.currentTime,.1)}};
export const pause=()=>A&&A.suspend(),resume=()=>A&&A.resume(),ready=()=>!!A;
async function get(n){if(buf[n])return buf[n];let d=load[n];if(!d){try{d=await file(n)}catch(e){return null}}delete load[n];return buf[n]=await new Promise(r=>A.decodeAudioData(d,r,()=>r(null)))}
export const hush=()=>{q++;if(cur){const k=cur;cur=null;try{k.g.gain.setTargetAtTime(0,A.currentTime,.02);k.s.stop(A.currentTime+.1)}catch(e){}}if(A)mG.gain.setTargetAtTime(vol.music*.2,A.currentTime,.3)};
let q=0;export const log=[];
// Say clips one after another. Anything new replaces what is being said. Resolves when finished or replaced.
export async function say(...ns){if(!A)return;hush();const me=q;for(const n of ns){const b=await get(n);if(me!==q)return;log.push(n);if(log.length>40)log.shift();if(!b){await new Promise(r=>setTimeout(r,500));continue}
  await new Promise(r=>{const s=A.createBufferSource(),g=A.createGain();s.buffer=b;s.connect(g);g.connect(vG);s.onended=r;cur={s,g};mG.gain.setTargetAtTime(vol.music*.07,A.currentTime,.08);s.start();setTimeout(r,b.duration*1000+400)});if(me!==q)return}
 cur=null;mG.gain.setTargetAtTime(vol.music*.2,A.currentTime,.4)}
export const talking=()=>!!cur;
export const level=()=>{if(!cur||!A)return 0;an.getByteTimeDomainData(data);let s=0;for(let i=0;i<512;i+=2){const v=(data[i]-128)/128;s+=v*v}return Math.min(1,Math.sqrt(s/256)*5)};
export const len=n=>buf[n]?buf[n].duration:.8;
export const warm=ns=>A&&ns.forEach(get);
function tone(f0,f1,d,type='sine',g=.4,w=0,to=sG){if(!A)return;const t=A.currentTime+w,o=A.createOscillator(),e=A.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+.008);e.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(e);e.connect(to);o.start(t);o.stop(t+d+.05)}
let nb;function noise(d,f,g=.3,w=0,qv=1,f2=f){if(!A)return;if(!nb){nb=A.createBuffer(1,A.sampleRate,A.sampleRate);const x=nb.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1}const t=A.currentTime+w,s=A.createBufferSource(),b=A.createBiquadFilter(),e=A.createGain();s.buffer=nb;b.type='bandpass';b.Q.value=qv;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f2,t+d);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+.01);e.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b);b.connect(e);e.connect(sG);s.start(t,Math.random()*.5);s.stop(t+d+.05)}
const N=[523,587,659,784,880,1047,1175,1319,1568,1760];
export const fx={
 pop:(i=0)=>{tone(300+i*40,700+i*60,.09,'sine',.45)},
 pick:()=>{tone(420,760,.1,'triangle',.4);noise(.05,3000,.12)},
 drop:()=>tone(500,260,.14,'triangle',.3),
 whoosh:()=>noise(.28,500,.3,0,.8,2200),
 munch:(i=0)=>{noise(.09,900,.55,0,1.2,350);noise(.07,1500,.3,.07,1);tone(N[i%10],N[i%10]*1.01,.22,'triangle',.28,.03)},
 hic:()=>{tone(260,900,.12,'square',.13);tone(900,500,.1,'sine',.3,.12)},
 boing:()=>{tone(180,420,.12,'sine',.45);tone(420,240,.2,'sine',.3,.12)},
 spark:()=>{[0,2,4,5,7,9].forEach((n,i)=>tone(N[n],N[n],.35,'triangle',.22,i*.07))},
 win:()=>{[0,2,3,5].forEach((n,i)=>{tone(N[n],N[n],.5,'triangle',.3,i*.1);tone(N[n]/2,N[n]/2,.5,'sine',.2,i*.1)});[7,8].forEach((n,i)=>tone(N[n],N[n],.6,'triangle',.18,.42+i*.08))},
 burp:()=>{tone(130,75,.38,'sawtooth',.16);tone(95,60,.34,'square',.08,.03)},
 bloom:()=>{tone(659,1319,.25,'sine',.25)},
 land:()=>{tone(170,70,.13,'sine',.5);noise(.06,400,.2)},
 tap:()=>tone(660,880,.07,'sine',.3),
 snore:()=>{noise(.8,220,.35,0,2,320);noise(.7,320,.18,.9,2,200)},
};
let mt;function music(){let step=0,nx=A.currentTime+.3;const bass=[131,98,110,87],mel=[[0,2,4],[1,3,5],[0,4,2],[2,3,1]];clearInterval(mt);mt=setInterval(()=>{if(!A||A.state!=='running')return;if(nx<A.currentTime)nx=A.currentTime+.1;while(nx<A.currentTime+.5){const w=nx-A.currentTime,bar=(step>>3)%4,b=step%8;if(b===0||b===4)tone(bass[bar]*(b?1.5:1),bass[bar]*(b?1.5:1),.55,'sine',.6,w,mG);if(b%2===0||Math.random()<.2){const n=mel[bar][(step>>1)%3]+(Math.random()<.25?2:0);tone(N[n],N[n],.4,'triangle',.3,w,mG)}nx+=.27;step++}},150)}
