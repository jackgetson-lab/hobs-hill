// Berry Lunch rules: no drawing, no sound, so it can be tested on its own.
export const LEVELS=[
 {id:1,name:'Making 3, 4 and 5',eg:'5 is 2 and 3',min:3,max:5,sizes:[1,2,3],n:3,start:0},
 {id:2,name:'Making 5, 6 and 7',eg:'7 is 3 and 4',min:5,max:7,sizes:[1,2,3,4],n:4,start:0},
 {id:3,name:'Making 6 to 10',eg:'9 is 5 and 4',min:6,max:10,sizes:[1,2,3,4,5],n:4,start:0},
 {id:4,name:'How many more? (to 10)',eg:'Hob has 6 and needs 9',min:5,max:10,sizes:[1,2,3,4,5],n:4,start:1},
 {id:5,name:'Pairs that make a number (to 10)',eg:'10 is 7 and 3',min:6,max:10,sizes:[1,2,3,4,5,6,7,8,9],n:4,start:0,pair:true},
 {id:6,name:'Making 11 to 15',eg:'13 is 6, 4 and 3',min:11,max:15,sizes:[2,3,4,5,6,7,8,9],n:4,start:0},
 {id:7,name:'How many more? (to 20)',eg:'Hob has 8 and needs 14',min:11,max:20,sizes:[1,2,3,4,5,6,7,8,9],n:4,start:1},
 {id:8,name:'Making 14 to 20',eg:'18 is 9, 6 and 3',min:14,max:20,sizes:[2,3,4,5,6,7,8,9],n:4,start:0},
];
export const LUNCHES=5;
const pick=(a,r)=>a[Math.floor(r()*a.length)];
const shuffle=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export function subsets(b,need){const out=[];for(let m=1;m<1<<b.length;m++){let s=0;for(let i=0;i<b.length;i++)if(m>>i&1)s+=b[i];if(s===need)out.push(m)}return out}
export const canFinish=(b,need)=>need===0||subsets(b,need).length>0;
// Chance that tapping bunches in any old order fills Hob exactly without a slip.
export function luck(b,need){
 if(need===0)return 1;let s=0;const ok=b.map((x,i)=>i).filter(i=>b[i]<=need);
 for(const i of ok){const r=b.filter((_,j)=>j!==i);if(canFinish(r,need-b[i]))s+=luck(r,need-b[i])}
 return s/b.length}
export function valid(p,L){
 const need=p.target-p.start,b=p.bunches,s=subsets(b,need);
 if(!s.length||p.target<L.min||p.target>L.max||b.some(x=>!L.sizes.includes(x)))return false;
 if(b.reduce((a,x)=>a+x,0)<=need)return false;               // tapping everything never works
 if(new Set(b).size<b.length-1)return false;
 if(!L.start&&b.includes(need))return false;                  // has to be put together
 if(L.pair&&s.some(m=>m.toString(2).replace(/0/g,'').length!==2))return false;
 return luck(b,need)<=(L.id===1?.67:.5)}
export function make(level,r=Math.random,opt={}){
 const L=LEVELS[level-1];
 for(let t=0;t<4000;t++){
  const target=opt.target||(L.min+Math.floor(r()*(L.max-L.min+1)));
  if(!opt.target&&opt.not===target&&t<200)continue;
  const lo=target>10?6:1,start=opt.start!==undefined?opt.start:(L.start?lo+Math.floor(r()*(Math.min(target-2,target>10?10:9)-lo+1)):0);
  const p={level,target,start,bunches:shuffle(Array.from({length:L.n},()=>pick(L.sizes,r)),r)};
  if(valid(p,L))return p}
 if(opt.target){const o={...opt};delete o.target;delete o.start;return make(level,r,o)}
 throw Error('no puzzle for level '+level)}
// What happens when a bunch goes in: win, more, over (too many) or stuck (cannot be finished from here).
export function feed(p,eaten,i){
 const have=p.start+eaten.reduce((a,j)=>a+p.bunches[j],0),now=have+p.bunches[i];
 if(now>p.target)return{r:'over',by:now-p.target,have};
 if(now===p.target)return{r:'win',have:now};
 const left=p.bunches.filter((_,j)=>j!==i&&!eaten.includes(j));
 return canFinish(left,p.target-now)?{r:'more',have:now}:{r:'stuck',have:now}}
// A bunch that keeps the lunch possible, used for the gentle pointer.
export function hint(p,eaten){
 const have=p.start+eaten.reduce((a,j)=>a+p.bunches[j],0);
 return p.bunches.findIndex((x,i)=>!eaten.includes(i)&&x<=p.target-have&&canFinish(p.bunches.filter((_,j)=>j!==i&&!eaten.includes(j)),p.target-have-x))}

export const fresh=()=>({v:1,level:2,auto:true,recent:[],hold:5,missRun:0,missed:[],since:0,skills:{},days:{},lunches:0,rounds:0,animals:[],grown:0,factN:{},easeNext:false,
 round:null,set:{voice:1,sfx:1,music:.5,minutes:10}});
// Old saves are topped up with anything new, never thrown away.
export function upgrade(o){const f=fresh();if(!o||typeof o!=='object')return f;const s={...f,...o,set:{...f.set,...(o.set||{})}};
 s.level=Math.min(LEVELS.length,Math.max(1,s.level|0||2));for(const k of['recent','missed','animals'])if(!Array.isArray(s[k]))s[k]=[];return s}
export function next(s,r=Math.random){
 s.since++;
 const back=s.missed.findIndex(m=>m.wait<=s.since&&m.level<=s.level);
 let p;
 if(back>=0&&!s.easeNext){const m=s.missed.splice(back,1)[0];p=make(m.level,r,{target:m.target,start:LEVELS[m.level-1].start?m.start:0});p.review=true}
 else p=make(s.easeNext?Math.max(1,s.level-1):s.level,r,{not:s.last});
 s.easeNext=false;s.last=p.target;return p}
export function finish(s,p,slips,day){
 const clean=slips===0;s.lunches++;
 const k=s.skills[p.level]||(s.skills[p.level]={n:0,ok:0,last:[]});k.n++;if(clean)k.ok++;k.last=[...k.last,clean?1:0].slice(-10);
 const d=s.days[day]||(s.days[day]={n:0,ok:0,sec:0});d.n++;if(clean)d.ok++;
 if(!clean)s.missed=[...s.missed,{level:p.level,target:p.target,start:p.start,wait:s.since+3}].slice(-8);
 if(p.level===s.level)s.recent=[...s.recent,clean?1:0].slice(-Math.max(10,s.hold||0));
 s.missRun=clean?0:s.missRun+1;
 const ok=s.recent.reduce((a,x)=>a+x,0),n=s.recent.length;let moved=0;
 if(s.auto){
  // Step down quietly when slips pile up; then ask for longer proof before stepping up again.
  if(s.level>1&&(n-ok>=3||(s.missRun>=2&&n<=4))){s.level--;s.recent=[];s.missRun=0;s.hold=Math.min(20,Math.max(8,(s.hold||5)+5));moved=-1}
  else if(s.level<LEVELS.length&&n>=(s.hold||5)&&ok/n>=.9){s.level++;s.recent=[];s.hold=Math.max(5,s.hold-4);moved=1}
  else if(s.missRun>=2)s.easeNext=true}
 else if(s.missRun>=2)s.easeNext=true;
 return moved}
export function standing(k){if(!k||!k.n)return'Not tried yet';const a=k.last.reduce((x,y)=>x+y,0)/k.last.length;return k.last.length<4?'Just started':a>=.8?'Solid':a>=.5?'Getting there':'Needs work'}
