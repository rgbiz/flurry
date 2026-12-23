(function(){
"use strict";
const {M,B,O,P,TIPS}=window.EXTRAS, UNITS=window.UNITS;
const REST=['2026-12-25','2027-01-01']; // days off never break the streak
let ME=''; try{ME=localStorage.getItem('flurry-me')||''}catch(e){}
const key=()=>'flurry-v1:'+ME.toLowerCase();
// exam domains and weights, from third-party outlines of the COF-C03 guide
const DOMAINS=[['Architecture',31,['arc','mp','tbl','tool','wh','whs','sp']],['Accounts and governance',20,['rol','auth','gov','mon','enc']],['Loading and connectivity',18,['stg','cpy','pipe','str']],['Performance and querying',21,['cache','perf','semi','uns']],['Collaboration',10,['rep','shr','tt','mkt']]];

/* ---------- items ---------- */
const TOPICS=[], ITEM={}, BY={};
UNITS.forEach((u,ui)=>u.topics.forEach(t=>{
  const tp={id:t.id,name:t.name,ui}; TOPICS.push(tp); BY[t.id]=[];
  const add=o=>{o.t=t.id; ITEM[o.id]=o; BY[t.id].push(o)};
  t.q.forEach((r,i)=>add({id:t.id+i,type:'c',s:r[0],alt:r[1],a:r[2],w:r[3],why:r[4]}));
  if(M[t.id]) add({id:t.id+'m0',type:'m',pairs:M[t.id]});
  (B[t.id]||[]).forEach((r,i)=>add({id:t.id+'b'+i,type:'b',s:r[0],a:[r[1]],w:r[2],why:r[3]}));
  (O[t.id]||[]).forEach((r,i)=>add({id:t.id+'o'+i,type:'o',s:r[0],steps:r[1],why:r[2]}));
  P.filter(r=>r[0]===t.id).forEach((r,i)=>add({id:t.id+'p'+i,type:'p',s:r[1],pic:r[2],a:r[3],w:r[4],why:r[5]}));
}));

/* ---------- state ---------- */
const blank=()=>({v:1,q:{},d:{},l:{},ch:{},u:{},tests:{},cheers:{},seen:{},b:{},rh:{},aces:{},mute:0});
let INVITE='', AV=null, fresh=[];
let S=blank(), OTHERS=[], synced='phone', saving=false, dirty=false, timer=0;
function load(){S=blank();try{S=Object.assign(blank(),JSON.parse(localStorage.getItem(key()))||{})}catch(e){}}
function merge(o){ if(!o)return; S=window.mergeState(S,o) }
function save(){ const rd=ME&&readiness(); if(rd&&rd.ready)S.rh[day()]=rd.mid; try{localStorage.setItem(key(),JSON.stringify(S))}catch(e){} dirty=true; clearTimeout(timer); timer=setTimeout(push,1200) }
async function api(method,body){
  const r=await fetch('/api/state'+(method==='GET'?'?name='+encodeURIComponent(ME):''),{method,headers:{'content-type':'application/json'},body:body?JSON.stringify(body):undefined,keepalive:method==='PUT'&&JSON.stringify(body).length<60000});
  if(!r.ok)throw new Error(r.status); return r.json();
}
async function push(){ if(!gh||!ME||saving||!dirty)return; saving=true; dirty=false;
  try{const r=await api('PUT',{name:ME,state:S,summary:summary()});synced='online';if(r.av&&!AV){AV=r.av;if(view!=='lesson'&&view!=='done'&&view!=='fail')render()}}catch(e){synced='phone';dirty=true}
  saving=false; if(dirty){clearTimeout(timer);timer=setTimeout(push,6000)} }
let gh=false;
async function connect(){
  try{let d=await api('GET'); gh=d.github; INVITE=d.invite||''; AV=d.av||null;
    if(gh){ if(!d.login){ME='';view='who'} else if(d.login!==ME){const old=ME;load0(d.login);if(old)merge(JSON.parse(localStorage.getItem('flurry-v1:'+old.toLowerCase())||'null'));d=await api('GET');INVITE=d.invite||'';AV=d.av||null;view='home'} }
    OTHERS=d.players.filter(p=>p.name!==ME); if(ME){merge(d.me);synced='online';fresh=fresh.concat(award());save()}
    if(view!=='lesson'&&view!=='done'&&view!=='fail')render();
  }catch(e){synced='phone'; if(view==='who')render()}
}
function load0(name){ME=name;try{localStorage.setItem('flurry-me',name)}catch(e){}load()}
function choose(name){ME=name;try{localStorage.setItem('flurry-me',name)}catch(e){}load();view='home';render();connect()}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')push();else connect()});

/* ---------- dates, goal, streak ---------- */
const day=(o=0)=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+o);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
// about an hour of practice a day; days before 24 Dec keep the old goal so earlier streaks still count
const goalFor=k=>{if(k>='2026-12-24')return 60;const w=new Date(k+'T12:00').getDay();return(w===0||w===6)?15:30};
const today=()=>S.d[day()]||{n:0,x:0,c:0};
const met=k=>S.d[k]&&S.d[k].n>=goalFor(k);
function streak(){let n=met(day())?1:0;for(let i=-1;i>-400;i--){const k=day(i);if(met(k))n++;else if(!REST.includes(k))break}return n}
const xp=()=>Object.values(S.d).reduce((a,b)=>a+b.x,0);
const due=()=>Object.keys(S.q).filter(k=>ITEM[k]&&S.q[k].b>=0&&S.q[k].due<=day());

/* ---------- readiness and league numbers ---------- */
const weekStart=()=>{const d=new Date();return day(-((d.getDay()+6)%7))};
const weekXp=()=>Object.keys(S.d).filter(k=>k>=weekStart()).reduce((a,k)=>a+S.d[k].x,0);
const unitDone=ui=>UNITS[ui].topics.every(t=>(S.l[t.id]||0)>0);
const right=r=>r.ok!=null?r.ok:(r.b<0?1:0);
function domainScore(ids){const all=ids.flatMap(i=>BY[i]),seen=all.filter(o=>S.q[o.id]),c=seen.reduce((a,o)=>a+right(S.q[o.id]),0);
  const cov=seen.length/all.length, acc=(c+2)/(seen.length+4); return {n:seen.length,pct:seen.length?c/seen.length:0,est:cov*acc+(1-cov)*.45}}
// Readiness goal, in tenths of a percent (800 = 80%). The real exam passes at 750 of 1000.
const GOAL=800;
function readiness(){
  const doms=DOMAINS.map(([name,w,ids])=>Object.assign({name,w},domainScore(ids)));
  const n=doms.reduce((a,d)=>a+d.n,0), tests=Object.values(S.tests).sort((a,b)=>a.t-b.t).slice(-3);
  if(n<80&&!tests.length)return {doms,n,ready:false};
  let est=doms.reduce((a,d)=>a+d.w*d.est,0)/100;
  if(tests.length){const tw=tests.reduce((a,t,i)=>a+t.pct*(i+1),0)/tests.reduce((a,t,i)=>a+i+1,0)/100; est=n<80?tw:tw*.6+est*.4}
  const mid=Math.round(est*100)*10, half=Math.round((40+80*(1-Math.min(1,n/220))+(tests.length?0:30))/10)*10;
  return {doms,n,ready:true,mid,lo:Math.max(0,mid-half),hi:Math.min(1000,mid+half),chance:mid>=GOAL?'Ready':mid>=GOAL-80?'Close':'Not yet'};
}
/* ---------- weekly badges ---------- */
const addDays=(k,n)=>{const d=new Date(k+'T12:00');d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const mondayOf=k=>addDays(k,-((new Date(k+'T12:00').getDay()+6)%7));
const weekDays=w=>[0,1,2,3,4,5,6].map(i=>addDays(w,i));
const weekTotal=w=>weekDays(w).reduce((a,k)=>a+(S.d[k]?S.d[k].x:0),0);
const BADGES={win:['Week winner','Most XP','#d9902b','<path d="M-18 12L-22-12l12 9L0-18l10 15 12-9-4 24z"/>'],
  week:['Full week','Goal every day','#e8637f','<path d="M3-20c2 9 13 10 13 21a16 16 0 01-32 0c0-8 6-9 6-15 4 2 6 4 6 8 4-4 6-8 7-14z"/>'],
  star:['Unit star','Ace a review','#7d6bf0','<path d="M0-20l6 13 14 2-10 10 3 14-13-7-13 7 3-14-10-10 14-2z"/>'],
  up:['Climber','Score went up','#179f9a','<path d="M0-20L18 0H8v18H-8V0h-10z"/>']};
// Badges are handed out once, the first time the app is open after a week ends.
function award(){
  const wk=mondayOf(day()), last=addDays(wk,-7); let won=[];
  const theirs=(p,w)=>{const m=p.summary||{};return m.week===w?m.xp:m.prev&&m.prev.week===w?m.prev.xp:0};
  [...new Set(Object.keys(S.d).map(mondayOf))].filter(w=>w<wk&&!S.b[w]).sort().forEach(w=>{
    const days=weekDays(w), mine=weekTotal(w), got=[];
    if(w===last&&mine>0&&OTHERS.length&&OTHERS.every(p=>mine>=theirs(p,w)))got.push('win');
    if(days.every(k=>REST.includes(k)||met(k)))got.push('week');
    if(days.some(k=>S.aces[k]))got.push('star');
    const before=Object.keys(S.rh).filter(k=>k<w).sort().pop(), inWeek=days.filter(k=>S.rh[k]!=null);
    if(inWeek.length&&S.rh[inWeek[inWeek.length-1]]>S.rh[before||inWeek[0]])got.push('up');
    S.b[w]=got; if(w===last)won=got;
  });
  return won;
}
function badge(id,count,on){
  const [name,how,col,icon]=BADGES[id];
  return el('div','badge',`<svg viewBox="-46 -46 92 92" aria-hidden="true"><polygon points="0,-40 34.6,-20 34.6,20 0,40 -34.6,20 -34.6,-20" fill="${on?col:'#2a3b50'}" stroke="${on?col:'#3a4e66'}" stroke-width="6" stroke-linejoin="round"/><g fill="${on?'#fff':'#56708c'}">${icon}</g></svg><b>${name}</b><small>${how}</small>${count?`<em>x${count}</em>`:''}`);
}
function wonPopup(ids){
  const m=el('div','modal'),c=el('div'),row=el('div','won');ids.forEach(i=>row.append(badge(i,0,true)));
  c.append(tx('p','','Last week'),tx('h3','',ids.length===1?'You won a badge!':'You won '+ids.length+' badges!'),row,btn('big','Nice',()=>m.remove()));
  m.append(c);document.body.append(m);beep(SND.win);confetti();
}
function summary(){const r=readiness();return {prev:{week:addDays(mondayOf(day()),-7),xp:weekTotal(addDays(mondayOf(day()),-7))},week:weekStart(),xp:weekXp(),streak:streak(),units:UNITS.filter((u,i)=>unitDone(i)).length,ready:r.ready?r.mid:null,cheers:S.cheers,day:day()}}

/* ---------- helpers ---------- */
const $=(s,r=document)=>r.querySelector(s);
function el(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
const tx=(tag,cls,text)=>{const e=el(tag,cls);e.textContent=text;return e};
const btn=(cls,text,fn)=>{const b=tx('button',cls,text);b.type='button';b.onclick=fn;return b};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- art ---------- */
function yeti(mood){ const mouth=mood==='sad'?'M48 82q12-9 24 0':mood==='wow'?'M46 74q14 24 28 0z':'M48 76q12 11 24 0';
 return `<svg viewBox="0 0 120 130" aria-hidden="true"><ellipse cx="60" cy="122" rx="38" ry="6" fill="#000" opacity=".25"/>
 <path d="M22 118C6 100 10 40 34 24c2-9 8-13 12-6 4-10 12-13 15-3 6-9 15-6 16 4 26 12 37 80 20 99z" fill="#eaf8ff"/>
 <path d="M34 30l-9-18 18 9zM86 30l9-18-18 9z" fill="#7fd4ff"/>
 <ellipse cx="60" cy="66" rx="30" ry="29" fill="#9fdcff"/>
 <circle cx="48" cy="58" r="8" fill="#fff"/><circle cx="72" cy="58" r="8" fill="#fff"/><circle cx="49.5" cy="59" r="4.5" fill="#12243a"/><circle cx="70.5" cy="59" r="4.5" fill="#12243a"/><circle cx="51" cy="57" r="1.6" fill="#fff"/><circle cx="72" cy="57" r="1.6" fill="#fff"/>
 <path d="${mouth}" stroke="#12243a" stroke-width="4" stroke-linecap="round" fill="${mood==='wow'?'#12243a':'none'}"/>
 <path d="M26 92q34 16 68 0l-4 13q-30 12-60 0z" fill="#ff7d97"/><path d="M80 102l10 22-13 1-6-20z" fill="#ff7d97"/>
 <ellipse cx="38" cy="120" rx="14" ry="7" fill="#9fdcff"/><ellipse cx="82" cy="120" rx="14" ry="7" fill="#9fdcff"/></svg>` }
// each unit has its own friend (friends.js); mixed reviews keep the yeti
const pal=(ui,mood)=>window.CREW[ui%window.CREW.length].svg(mood);
const lpal=mood=>{const ui=L.kind==='unit'?L.ui:L.kind==='topic'?TOPICS.find(t=>t.id===L.id).ui:null;return ui==null?yeti(mood):pal(ui,mood)};
// before the server has given someone a look, derive a steady one from their name
function avatarFor(name,av){ if(!av){let n=0;for(const ch of String(name).toLowerCase())n=(n*31+ch.charCodeAt(0))>>>0;av={h:n%8,s:(n>>>4)%8,f:(n>>>8)%5}} return window.avatar(av)}
const I={
 flame:c=>`<svg viewBox="0 0 24 24"><path d="M13 2c1 5 7 6 7 12a8 8 0 01-16 0c0-4 3-5 3-8 2 1 3 2 3 4 2-2 3-5 3-8z" fill="${c}"/></svg>`,
 gem:`<svg viewBox="0 0 24 24"><path d="M12 2l9 7-9 13L3 9z" fill="#7fd4ff"/><path d="M12 2l4 7-4 13-4-13z" fill="#c4ecff"/></svg>`,
 target:`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ff7d97"/><circle cx="12" cy="12" r="6" fill="#fff"/><circle cx="12" cy="12" r="2.5" fill="#ff7d97"/></svg>`,
 heart:`<svg viewBox="0 0 24 24"><path d="M12 21C-4 11 4-2 12 6c8-8 16 5 0 15z" fill="#ff7d97"/></svg>`,
 lock:`<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="3" fill="#56708c"/><path d="M8 11V8a4 4 0 018 0v3" stroke="#56708c" stroke-width="3" fill="none"/></svg>`,
 star:`<svg viewBox="0 0 24 24"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.5 5.700 21l1.500-7L2 9.300l7-.8z" fill="#fff" stroke="#fff" stroke-width="1.500" stroke-linejoin="round"/></svg>`,
 check:`<svg viewBox="0 0 24 24"><path d="M4 13l5 5L20 6" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
 bulb:`<svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 014 12.700V17H8v-2.300A7 7 0 0112 2z" fill="#ffd166"/><path d="M9 19.500h6M10 22h4" stroke="#8fb0cc" stroke-width="2" stroke-linecap="round"/></svg>`,
 home:`<svg viewBox="0 0 24 24"><path d="M2 12L12 3l10 9v9H2z" fill="#7fd4ff"/><path d="M1 13L12 3l11 10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="9" y="14" width="6" height="7" fill="#12243a"/></svg>`,
 redo:`<svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 11-3-5.700" stroke="#3fe0b0" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M14 1l7 5-8 4z" fill="#3fe0b0"/></svg>`,
 chart:`<svg viewBox="0 0 24 24"><rect x="3" y="12" width="5" height="9" rx="1.500" fill="#ffd166"/><rect x="10" y="7" width="5" height="14" rx="1.500" fill="#ff7d97"/><rect x="17" y="3" width="5" height="18" rx="1.500" fill="#7d6bf0"/></svg>`,
 cup:`<svg viewBox="0 0 24 24"><path d="M7 3h10v6a5 5 0 01-10 0zM10 15h4l1 4h2v2H7v-2h2z" fill="#ffd166"/><path d="M7 5H3c0 4 2 6 4 6M17 5h4c0 4-2 6-4 6" stroke="#ffd166" stroke-width="2" fill="none"/></svg>`,
 chest:o=>`<svg viewBox="0 0 80 64" width="80"><rect x="6" y="28" width="68" height="32" rx="6" fill="${o?'#d9902b':'#3a4e66'}"/><path d="${o?'M6 24L14 4h52l8 20z':'M6 30Q6 8 40 8t34 22z'}" fill="${o?'#ffd166':'#4b617b'}"/><rect x="33" y="26" width="14" height="16" rx="4" fill="${o?'#fff3c4':'#7890a8'}"/></svg>`,
 cap:`<svg class="cap" viewBox="0 0 300 34" preserveAspectRatio="none"><path d="M2 22C0 6 16 4 40 4h220c26 0 40 3 38 20-3 9-13 8-14 1-2-10-14-6-24-6-12 0-12 9-24 9s-10-10-30-10-16 6-34 6-20-7-40-7-18 12-30 12-8-11-28-11-18 5-34 5c-12 0-4 9-10 10s-8-3-8-11z" fill="#dff3ff"/></svg>`
};

/* ---------- sound ---------- */
let ac=null;
function beep(notes){ if(S.mute)return; try{ac=ac||new (window.AudioContext||window.webkitAudioContext)(); ac.resume&&ac.resume();
  notes.forEach(([f,at])=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.18,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.25)})}catch(e){} }
const SND={ok:[[660,0],[990,.1]],no:[[220,0],[165,.14]],win:[[523,0],[659,.12],[784,.24],[1047,.36]]};

/* ---------- snow and confetti ---------- */
const cv=$('#snow'),g=cv.getContext('2d');let flakes=[],bits=[];
function size(){cv.width=innerWidth;cv.height=innerHeight;flakes=Array.from({length:34},()=>({x:Math.random()*cv.width,y:Math.random()*cv.height,r:1+Math.random()*2.6,v:.25+Math.random()*.6,p:Math.random()*6}))}
addEventListener('resize',size);size();
function frame(){g.clearRect(0,0,cv.width,cv.height);g.fillStyle='#dff3ff';
  const calm=view==='lesson';g.globalAlpha=calm?.35:1;
  flakes.forEach(f=>{f.y+=f.v;f.p+=.01;f.x+=Math.sin(f.p)*.3;if(f.y>cv.height){f.y=-4;f.x=Math.random()*cv.width}g.beginPath();g.arc(f.x,f.y,f.r,0,7);g.fill()});
  g.globalAlpha=1;bits=bits.filter(b=>b.y<cv.height+20);bits.forEach(b=>{b.vy+=.18;b.x+=b.vx;b.y+=b.vy;b.a+=.2;g.save();g.translate(b.x,b.y);g.rotate(b.a);g.fillStyle=b.c;g.fillRect(-4,-6,8,12);g.restore()});
  requestAnimationFrame(frame)}
function confetti(){for(let i=0;i<110;i++)bits.push({x:cv.width/2,y:cv.height*.45,vx:(Math.random()-.5)*11,vy:-Math.random()*11-2,a:Math.random()*6,c:['#7fd4ff','#ffd166','#ff7d97','#3fe0b0','#fff'][i%5]})}

/* ---------- sessions ---------- */
let view='home',L=null;
const app=$('#app');
const passed=id=>(S.l[id]||0)>0;
const unlocked=i=>i===0||passed(TOPICS[i-1].id);
function rank(o){const r=S.q[o.id];if(!r)return 0;if(r.b>=0)return 1;return 2+r.n} // unseen, then missed, then least seen
const pick=(list,n)=>shuffle(list).sort((a,b)=>rank(a)-rank(b)).slice(0,n);
function lessonItems(id){
  const all=BY[id], other=pick(all.filter(o=>o.type!=='c'&&o.type!=='m'),2), m=all.filter(o=>o.type==='m');
  const ch=pick(all.filter(o=>o.type==='c'),7-other.length-m.length);
  const list=shuffle(ch.concat(other)); list.splice(3,0,...m); return list.map(o=>o.id);
}
function begin(queue,opts){ if(!queue.length)return;
  L=Object.assign({queue,total:queue.length,done:0,hearts:3,xp:0,first:0,right:0,seen:{},t0:Date.now(),missed:0},opts);
  view='lesson';L.wasMet=met(day());render();
}
function startTopic(tp){begin(lessonItems(tp.id),{kind:'topic',id:tp.id,name:tp.name})}
// topics under 60% on the latest imported test
function weakTopics(){const t=Object.values(S.tests).filter(t=>t.topics).sort((a,b)=>b.t-a.t)[0];
  return new Set(t?Object.keys(t.topics).filter(k=>BY[k]&&t.topics[k][0]/t.topics[k][1]<.6):[])}
function mix(pool,n=10){ // mostly shaky, a few you already get right
  const due1=o=>S.q[o.id].b>=0&&S.q[o.id].due<=day(), weak=weakTopics(), w=o=>weak.has(o.t)?1:0;
  const shaky=shuffle(pool.filter(o=>S.q[o.id]&&S.q[o.id].b>=0)).sort((a,b)=>due1(b)-due1(a)||w(b)-w(a));
  const strong=shuffle(pool.filter(o=>S.q[o.id]&&S.q[o.id].b<0)), fresh=shuffle(pool.filter(o=>!S.q[o.id])).sort((a,b)=>w(b)-w(a));
  const out=shaky.slice(0,7); out.push(...strong.slice(0,Math.min(3,n-out.length)));
  for(const src of [fresh,shaky.slice(7),strong.slice(3)]) for(const o of src){if(out.length>=n)break; if(!out.includes(o))out.push(o)}
  return shuffle(out).map(o=>o.id);
}
const unitRec=ui=>S.u[ui]||(S.u[ui]={runs:{},stars:0,starDay:''});
function unitPanel(ui){
  const u=UNITS[ui], r=unitRec(ui), boost=(r.runs[day()]||0)<2;
  if(!unitDone(ui))return modal('Unit review locked','Pass every lesson in "'+u.name+'" to open it.',[['big ice','OK']]);
  modal('Lock in '+u.name,'★'.repeat(r.stars)+'☆'.repeat(3-r.stars)+' · 10 questions, mostly shaky ones plus a few you know. No timer, no lives. '+(boost?'Double XP right now.':'Normal XP now, double again tomorrow.')+' Get 9 right for a star (one a day).',
    [['big','Start review',()=>startUnit(ui)],['link','Not now']]);
}
function startUnit(ui){const boost=(unitRec(ui).runs[day()]||0)<2;begin(mix(UNITS[ui].topics.flatMap(t=>BY[t.id])),{kind:'unit',ui,name:'Unit review',mult:boost?2:1})}
function startReview(){
  const weak=weakTopics(), open=TOPICS.filter((t,i)=>unlocked(i)||weak.has(t.id)||BY[t.id].some(o=>S.q[o.id])).flatMap(t=>BY[t.id]);
  begin(mix(open),{kind:'review',name:'Daily mix'});
}
function record(id,ok){
  const r=S.q[id]||{b:-1,due:'',n:0,t:0};
  r.n++;r.t=Date.now();r.ok=ok?1:0;
  if(!ok){r.b=0;r.due=day(1)}
  else if(r.b>=0&&r.due<=day()){r.b++;if(r.b>2){r.b=-1;r.due=''}else r.due=day([1,3,7][r.b])}
  S.q[id]=r;
}
function answered(id,ok,hinted){
  const k=day(),d=S.d[k]||(S.d[k]={n:0,x:0,c:0}),first=!L.seen[id];
  if(first){L.seen[id]=1;L.first++;d.n++;if(ok){L.right++;d.c++}record(id,ok)}
  if(ok){const gain=(first?(hinted?5:10):5)*(L.mult||1);d.x+=gain;L.xp+=gain;L.done++;L.queue.shift()}
  else{L.missed++;if(L.kind==='topic')L.hearts--;L.queue.push(L.queue.shift())}
  save();
}

/* ---------- screens ---------- */
function render(){
  app.innerHTML='';
  if(!ME){view='who';return who()}
  if(view==='lesson')return lesson();
  if(view==='done')return finished();
  if(view==='fail')return failed();
  const t=today(),goal=goalFor(day()),top=el('div','top');
  const me=el('button','avatar',avatarFor(ME,AV));me.type='button';me.setAttribute('aria-label','You. Open the league');me.onclick=()=>{view='league';render()};
  top.append(me,el('div','stat',I.flame(met(day())?'#ff9f45':'#56708c')+`<span>${streak()}</span>`),el('div','stat',I.gem+`<span>${xp()}</span>`),el('div','stat',I.target+`<span>${t.n}/${goal}</span>`));
  const gl=el('div','goal',`<small><span>${t.n>=goal?'Daily goal done. Streak safe!':'Today: answer '+goal+' questions'}</span><span>${Math.max(0,goal-t.n)?Math.max(0,goal-t.n)+' to go':'+extra'}</span></small><div class="bar gold"><i style="width:${Math.min(100,t.n/goal*100)}%"></i></div>`);
  const main=el('main');app.append(top,gl,main);
  const nav=el('nav','tabs');
  [['home','Learn',I.home],['review','Review',I.redo],['stats','Progress',I.chart],['league','League',I.cup]].forEach(([v,n,ic])=>{const b=el('button',view===v?'on':'',ic+`<span>${n}${v==='review'&&due().length?' ('+due().length+')':''}</span>`);b.onclick=()=>{view=v;render()};nav.append(b)});
  app.append(nav);
  ({home,review,stats,league})[view](main);
  if(fresh.length){const ids=[...new Set(fresh)];fresh=[];wonPopup(ids)}
  const cheer=OTHERS.filter(p=>p.summary&&p.summary.cheers&&p.summary.cheers[ME]===day()&&S.seen[p.name]!==day());
  if(cheer.length){cheer.forEach(p=>S.seen[p.name]=day());save();beep(SND.ok);confetti();modal('You got a cheer',cheer.map(p=>p.name).join(' and ')+' cheered you on today.',[['big','Nice']])}
}
function home(main){
  let idx=0,current=null;
  UNITS.forEach((u,ui)=>{
    const head=el('div','unit '+u.color,I.cap+`<small>UNIT ${ui+1} OF ${UNITS.length}</small><b></b>`);$('b',head).textContent=u.name;main.append(head);
    const path=el('div','path '+u.color);main.append(path);
    const open=unlocked(idx);
    const side=el('button','side '+(ui%2?'r':'l')+(open?'':' dim'),pal(ui,open?'happy':'sad')+'<span class="stars">'+[0,1,2].map(k=>'<svg class="'+(k<unitRec(ui).stars?'on':'')+'" viewBox="0 0 24 24"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.5 5.7 21l1.5-7L2 9.300l7-.8z" stroke-width="3" stroke-linejoin="round"/></svg>').join('')+'</span>');
    side.type='button';side.setAttribute('aria-label','Unit review: '+u.name+', '+unitRec(ui).stars+' of 3 stars');side.onclick=()=>unitPanel(ui);
    const off=[0,46,66,46,0,-46,-66,-46];
    u.topics.forEach((t,j)=>{
      const i=idx++,tp=TOPICS[i],done=passed(t.id),can=unlocked(i),cur=can&&!done;
      const seen=BY[t.id].filter(o=>S.q[o.id]).length/BY[t.id].length;
      const sign=ui%2?-1:1;
      const n=el('div','node '+(done?'done':can?'':'locked'));n.style.setProperty('--x',off[j%8]*sign+'px');
      const b=el('button','disc',done?I.check:can?I.star:I.lock);b.setAttribute('aria-label',t.name+(can?'':' (locked)'));
      b.onclick=()=>popup(tp,i);
      if(cur||done){const c=2*Math.PI*48;n.append(el('div','',`<svg class="ring" viewBox="0 0 108 108"><circle cx="54" cy="54" r="48" fill="none" stroke="#2a3b50" stroke-width="7"/><circle cx="54" cy="54" r="48" fill="none" stroke="${done?'#ffd166':'#7fd4ff'}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${seen*c} ${c}" transform="rotate(-90 54 54)"/></svg>`).firstChild)}
      n.append(b,tx('div','name',t.name));
      if(cur&&!current){current=n;n.append(tx('div','start','START'))}
      path.append(n);
    });
    path.append(side);
    const all=u.topics.every(t=>passed(t.id)),got=S.ch[ui];
    const chest=el('button','',I.chest(!!got));chest.setAttribute('aria-label','Unit reward chest');
    chest.onclick=()=>{ if(got||!all){modal(got?'Chest already opened':'Locked chest',got?'You earned this one.':'Finish every lesson in this unit to open it.',[['big ice','OK']]);return}
      S.ch[ui]=1;const k=day(),d=S.d[k]||(S.d[k]={n:0,x:0,c:0});d.x+=50;save();beep(SND.win);confetti();render();modal('+50 XP','Unit '+(ui+1)+' cleared. Nice work.',[['big','Sweet']])};
    path.append(chest);
  });
  main.append(el('div','pad'));
  if(current&&passed(TOPICS[0].id)) requestAnimationFrame(()=>current.scrollIntoView({block:'center'}));
}
function modal(title,text,actions){
  const m=el('div','modal'),c=el('div');c.append(tx('h3','',title),tx('p','',text));
  actions.forEach(([cls,label,fn])=>c.append(btn(cls,label,()=>{m.remove();fn&&fn()})));
  m.onclick=e=>{if(e.target===m)m.remove()};m.append(c);document.body.append(m);
}
function popup(tp,i){
  if(!unlocked(i))return modal(tp.name,'Pass "'+TOPICS[i-1].name+'" first to unlock this one.',[['big ice','Got it']]);
  modal(tp.name,passed(tp.id)?'Passed '+S.l[tp.id]+'x. Practice it again for more XP.':'7 questions, 3 lives. Pass to unlock the next lesson.',[['big',passed(tp.id)?'Practice':'Start',()=>startTopic(tp)],['link','Not now']]);
}
function review(main){
  const w=el('div','pad');main.append(w);
  const recs=Object.keys(S.q).filter(k=>ITEM[k]).map(k=>S.q[k]), nDue=due().length, soon=recs.filter(r=>r.b>=0&&r.due>day()).length, strong=recs.filter(r=>r.b<0).length;
  w.append(el('div','cards',`<div style="--c:#ff7d97"><small>Due today</small><b>${nDue}</b></div><div style="--c:#ffd166"><small>Coming back</small><b>${soon}</b></div><div style="--c:#3fe0b0"><small>Strong</small><b>${strong}</b></div>`));
  const a=el('div','panel');a.style.marginTop='14px';
  a.append(tx('b','',"Today's mix: 10 questions"),tx('p','','Miss one and it comes back after 1 day, then 3, then 7. Get all three right and it counts as strong. Each mix takes shaky ones first, then a few strong ones so you keep them. No lives lost.'),btn('big',"Start today's mix",startReview));
  w.append(a);
  const b=el('div','panel');b.append(tx('b','','Unit reviews'));b.append(tx('p','','Open once you pass every lesson in a unit. Replay as often as you like.'));
  UNITS.forEach((u,ui)=>{const x=btn('opt',(unitDone(ui)?'':'🔒 ')+u.name+'  '+'★'.repeat(unitRec(ui).stars),()=>unitPanel(ui));b.append(x)});w.append(b);
}
// one score, a 0 to 100% track with the likely range and the goal line, and the gap
function meter(r){
  const n=v=>Math.round(v/10), mid=n(r.mid), lo=n(r.lo), hi=n(r.hi), goal=n(GOAL), gap=goal-mid;
  const chip={'Ready':'good','Close':'near','Not yet':'far'}[r.chance];
  const m=el('div','meter');
  m.setAttribute('aria-label','Readiness about '+mid+' percent, likely '+lo+' to '+hi+', goal '+goal+'. '+r.chance+'.');
  m.innerHTML=`<div class="score"><b>${mid}%</b><em class="${chip}">${r.chance}</em></div>
<div class="track"><i class="zone" style="left:${goal}%"></i><i class="range" style="left:${lo}%;width:${hi-lo}%"></i><i class="line" style="left:${goal}%"><span>Goal ${goal}%</span></i><i class="dot" style="left:${mid}%"></i></div>
<div class="likely">likely ${lo} to ${hi}%</div>
<div class="gap"><b>${gap>0?gap+' points to your goal':gap<0?-gap+' points above your goal':'Right on your goal'}</b><span>Rough estimate</span></div>`;
  return m;
}
/* ---------- practice test import ---------- */
function sheetModal(){const m=el('div','modal'),c=el('div','tall');m.append(c);m.onclick=e=>{if(e.target===m)m.remove()};document.body.append(m);return {m,c}}
function addTest(){
  const {m,c}=sheetModal(), prompt=window.importPrompt(TOPICS,location.origin);
  c.append(tx('h3','','Add a practice test'),el('ol','stepsl','<li><b>Copy your results page</b><br>Press Cmd+A, then Cmd+C (screenshots or a PDF work too)</li><li><b>Send our prompt to your AI</b><br>then paste or attach your results</li><li><b>Tap the link it gives you</b><br>you check it before it saves</li>'));
  const copy=async()=>{try{await navigator.clipboard.writeText(prompt);note.textContent='Prompt copied. Paste it into your AI, then your results.'}catch(e){box.hidden=false;box.select()}};
  const note=tx('p','',''), box=el('textarea');box.value=prompt;box.readOnly=true;box.hidden=true;box.rows=5;
  if(navigator.share)c.append(btn('big','Send to my AI',async()=>{try{await navigator.share({text:prompt})}catch(e){if(e.name!=='AbortError')copy()}}),btn('big ice','Copy prompt instead',copy));
  else c.append(btn('big','Copy prompt',copy));
  const link=el('input');link.placeholder='Link didn\'t open? Paste it here';link.setAttribute('aria-label','Paste the link from your AI');
  link.oninput=()=>{const r=window.parseImport(link.value,TOPICS.map(t=>t.id));if(r){m.remove();testSheet(r,()=>saveTest(r))}};
  c.append(note,box,link,btn('link','Close',()=>m.remove()));
}
// preview of an imported (onSave set) or already saved test
function testSheet(r,onSave){
  const {m,c}=sheetModal();
  c.append(tx('h3','',r.name||'Practice test'),el('div','bigpct',`<b>${r.pct}%</b><span>goal ${GOAL/10}%</span>`));
  const rows=Object.entries(r.topics||{}).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]);
  rows.forEach(([id,[ok,n]])=>{const t=TOPICS.find(t=>t.id===id), pc=ok/n*100, row=el('div','row');
    row.append(tx('span','',t?t.name:'Something else'),tx('span','',ok+' of '+n));
    c.append(row,el('div','bar '+(pc<50?'low':pc<GOAL/10?'mid':'high'),`<i style="width:${Math.max(4,pc)}%"></i>`))});
  if(onSave)c.append(tx('p','','Weak areas come up more in your reviews.'),btn('big','Save results',()=>{m.remove();onSave()}),btn('link','Cancel',()=>{window.clearImport();m.remove()}));
  else c.append(btn('big ice','Close',()=>m.remove()));
  m.onclick=null;
}
function saveTest(r){
  const same=Object.values(S.tests).find(t=>t.name===r.name&&t.pct===r.pct&&JSON.stringify(t.topics)===JSON.stringify(r.topics));
  if(!same){const t=Date.now();S.tests[t]={t,pct:r.pct,day:day(),name:r.name,topics:r.topics};save()}
  window.clearImport();view='stats';render();modal(same?'Already saved':'Saved',same?'That test is already on your list.':'Your readiness score now includes it.',[['big','OK']]);
}
function checkImport(){
  window.stashImport(); const h=window.pendingImport();
  if(!h||!ME||view==='who'||view==='lesson'||document.querySelector('.modal'))return;
  const r=window.parseImport(h,TOPICS.map(t=>t.id));
  if(!r){window.clearImport();return modal('That link didn\'t work','Ask your AI for the link again.',[['big ice','OK']])}
  testSheet(r,()=>saveTest(r));
}
window.addEventListener('hashchange',checkImport);

function stats(main){
  const w=el('div','pad');main.append(w);
  const r=readiness(), p=el('div','panel');p.append(tx('small','ready-h','EXAM READINESS'));
  if(r.ready)p.append(meter(r));
  else p.append(tx('h2','','Not enough yet'),tx('p','','Answer '+(80-r.n)+' more different questions, or log a practice test.'));
  r.doms.forEach(d=>{const row=el('div','row');row.append(tx('span','',d.name+' ('+d.w+'%)'),tx('span','',d.n?Math.round(d.pct*100)+'% right':'not started'));p.append(row,el('div','bar',`<i style="width:${d.pct*100}%"></i>`))});
  const inp=el('input');inp.id='test';inp.type='number';inp.min=0;inp.max=100;inp.inputMode='numeric';inp.placeholder='Practice test score %';inp.setAttribute('aria-label','Practice test score in percent');
  p.append(btn('big','Add a practice test',addTest),tx('p','','or just type a score'),inp,btn('big ice','Log practice test',()=>{const v=Number(inp.value);if(!(v>0&&v<=100))return inp.focus();const t=Date.now();S.tests[t]={t,pct:v,day:day()};save();render()}));
  const ts=Object.values(S.tests).sort((a,b)=>a.t-b.t);if(ts.length){p.append(tx('p','','Logged tests (tap for areas)'));ts.slice().reverse().forEach(t=>{const b=btn('opt',(t.name||'Typed score')+' · '+t.pct+'% · '+t.day.slice(5),()=>t.topics&&testSheet(t,null));p.append(b)})}
  w.append(p);
  const all=Object.keys(S.d),tot=all.reduce((a,k)=>a+S.d[k].n,0),cor=all.reduce((a,k)=>a+S.d[k].c,0);
  const q=el('div','panel');q.append(tx('b','',ME+': '+tot+' answered'+(tot?', '+Math.round(cor/tot*100)+'% right first try':'')),tx('p','',synced==='online'?'Progress is saved online.':'Progress is saved on this phone only right now.'),btn('big ice',S.mute?'Sound is off':'Sound is on',()=>{S.mute=S.mute?0:1;save();render()}),btn('link',gh?'Sign out':'Switch player',()=>{push();ME='';localStorage.removeItem('flurry-me');if(gh){location.href='/api/auth?step=logout';return}view='who';render()}));w.append(q);
  TOPICS.forEach(t=>{const ids=BY[t.id].map(o=>o.id),seen=ids.filter(i=>S.q[i]),miss=seen.filter(i=>S.q[i].b>=0).length;
    const row=el('div','row');row.append(tx('span','',t.name),tx('span','',seen.length+'/'+ids.length+' seen'+(miss?', '+miss+' shaky':'')));
    w.append(row,el('div','bar'+(miss?'':' gold'),`<i style="width:${seen.length/ids.length*100}%"></i>`))});
}
function league(main){
  const w=el('div','pad');main.append(w);w.append(tx('h2','','This week'),tx('div','kind','Resets Monday'));
  const mine=summary(), wk=weekStart();
  const rows=[{name:ME,summary:mine,av:AV},...OTHERS].map(p=>{const m=p.summary||{};return {name:p.name,av:p.av,xp:m.week===wk?m.xp:0,streak:m.day>=day(-1)?m.streak||0:0,units:m.units||0,ready:m.ready}}).sort((a,b)=>b.xp-a.xp);
  rows.forEach((r,i)=>{const c=el('div','panel rank'+(r.name===ME?' me':''));
    c.append(tx('b','',['🥇','🥈','🥉'][i]||String(i+1)),el('div','avatar big-a',avatarFor(r.name,r.av)));const mid=el('div');mid.append(tx('b','',r.name),tx('p','','Streak '+r.streak+' · '+r.units+'/'+UNITS.length+' units'+(r.ready?' · '+Math.round(r.ready/10)+'% ready':'')));c.append(mid,tx('b','xp',r.xp+' XP'));
    if(r.name!==ME){const sent=S.cheers[r.name]===day();const b=btn('cheer',sent?'Cheered':'Cheer 👏',()=>{S.cheers[r.name]=day();save();beep(SND.ok);confetti();render()});b.disabled=sent;c.append(b)}
    w.append(c)});
  if(!OTHERS.length)w.append(tx('p','kind','No friends here yet. Send them your invite link.'));
  const count=id=>Object.values(S.b).filter(a=>a.includes(id)).length, total=Object.keys(BADGES).reduce((a,id)=>a+count(id),0);
  const grid=el('div','badges');Object.keys(BADGES).forEach(id=>grid.append(badge(id,count(id),count(id)>0)));
  w.append(el('div','bhead',`<b>Your badges</b><span>${total} earned</span>`),grid);
  w.append(btn('big ice','Invite a friend',async()=>{const url=location.origin+'/'+(INVITE?'?invite='+INVITE:'');try{if(navigator.share)await navigator.share({title:'Flurry: SnowPro quest',url});else{await navigator.clipboard.writeText(url);modal('Link copied','Text it to your friend.',[['big','OK']])}}catch(e){}}));
}
function who(){
  app.innerHTML='';const main=el('main'),c=el('div','center');main.append(c);app.append(main);
  c.append(el('div','m',yeti('happy')),tx('h1','','Who is playing?'));
  if(gh){c.append(tx('p','','Your scores are tied to your GitHub account.'),btn('big ice','Sign in with GitHub',()=>{const inv=new URLSearchParams(location.search).get('invite');location.href='/api/auth?step=login'+(inv?'&invite='+encodeURIComponent(inv):'')}));return}
  c.append(tx('p','','Online sign-in is not set up yet. Play on this phone for now.'));
  const inp=el('input');inp.id='newname';inp.maxLength=16;inp.placeholder='New player: your first name';inp.setAttribute('aria-label','Your first name');
  c.append(inp,btn('big','Join',()=>{const n=inp.value.trim().replace(/[^\p{L}\p{N} _-]/gu,'');if(!n)return inp.focus();choose(n)}));
}

/* ---------- lesson ---------- */
// after an answer: why your pick was wrong, why the right one is right, and the rest on request
const whyNot=(it,v)=>((window.NOTES||{})[it.id]||[])[it.w?it.w.indexOf(v):-1];
function whyCard(cls,label,note){const c=el('div','card '+cls);c.append(tx('b','',label));if(note)c.append(tx('p','',note));return c}
function explain(body,it,ok,detail,picks){
  const name=v=>v.startsWith('<svg')?'the picture marked in red':v;
  if(it.type==='m'){body.append(tx('p','',(window.MATCH||{})[it.id]||''));return}
  picks.forEach(v=>body.append(whyCard('bad','Your pick: '+name(v),whyNot(it,v))));
  if(!ok&&detail)body.append(whyCard('good','Correct: '+detail,it.why));
  else if(it.why)body.append(tx('p','',it.why));
  const rest=(it.w||[]).filter(v=>!picks.includes(v)&&whyNot(it,v));
  if(!rest.length)return;
  const more=btn('more','Why the other options are wrong',()=>{more.replaceWith(...rest.map(v=>whyCard('',v.startsWith('<svg')?'Another picture':v,whyNot(it,v))))});
  body.append(more);
}
function lesson(){
  if(L.kind==='topic'&&L.hearts<=0){view='fail';return render()}
  if(!L.queue.length){view='done';return finishSession()}
  const it=ITEM[L.queue[0]],missedBefore=S.q[it.id]&&S.q[it.id].b>=0;
  let hinted=false;
  const head=el('div','lhead');
  head.append(btn('x','×',()=>modal('Quit this lesson?','Questions you answered still count toward today.',[['big ice','Keep going'],['link','Quit',()=>{view='home';render()}]])),el('div','bar',`<i style="width:${L.done/L.total*100}%"></i>`),el('div','stat',L.kind==='topic'?I.heart+`<span>${L.hearts}</span>`:I.redo));
  $('.x',head).setAttribute('aria-label','Quit lesson');
  const main=el('main'),q=el('div','q');main.append(q);
  const foot=el('div','foot');
  const hint=el('button','hint',I.bulb);hint.type='button';hint.setAttribute('aria-label','Hint');
  const check=btn('big','Check',null);check.disabled=true;foot.append(hint,check);
  app.append(head,main,foot);
  const kind={c:it.a&&it.a.length>1?'Choose '+it.a.length:'Pick one',p:'Picture round',b:'Fill the blank',o:'Put in order',m:'Tap the matching pairs'}[it.type];
  q.append(tx('div','kind',(missedBefore?'Back again · ':'')+kind));
  const tip=()=>{const t=tx('div','tip','Hint: '+TIPS[it.t]);q.append(t);t.scrollIntoView({block:'nearest'})};
  const done=(ok,detail,picks)=>{
    check.disabled=true;hint.disabled=true;q.querySelectorAll('button').forEach(b=>b.disabled=true);
    answered(it.id,ok,hinted);beep(ok?SND.ok:SND.no);
    $('.bar i',head).style.width=L.done/L.total*100+'%';const hs=$('.stat span',head);if(hs)hs.textContent=L.hearts;
    const sh=el('div','sheet'+(ok?'':' no'));
    sh.append(tx('h3','',ok?shuffle(['Nailed it!','Ice cold!','Nice!','Snow problem!','Great job!'])[0]:'Not quite'));
    const body=el('div','why');sh.append(body);explain(body,it,ok,detail,picks||[]);
    const go=btn('big'+(ok?'':' rose'),'Continue',()=>render());sh.append(go);foot.replaceWith(sh);go.focus({preventScroll:true});
  };

  if(it.type==='c'||it.type==='p'){
    const stem=missedBefore&&it.alt?it.alt:it.s;
    if(it.type==='c'){const say=el('div','say');say.append(el('div','m',lpal('happy')),tx('div','bubble',stem));q.append(say)}
    else{q.append(tx('h2','',stem));if(it.pic)q.append(el('div','pic',it.pic))}
    const need=it.a.length,sel=new Set();
    const opts=shuffle(it.a.concat(it.w)).map(v=>{const art=v.startsWith('<svg'),b=art?el('button','opt',v):btn('opt',v);b.type='button';b._v=v;
      b.onclick=()=>{if(sel.has(b)){sel.delete(b)}else{if(sel.size>=need){const f=sel.values().next().value;f.classList.remove('sel');sel.delete(f)}sel.add(b)}
        opts.forEach(o=>o.classList.toggle('sel',sel.has(o)));check.disabled=sel.size!==need};q.append(b);return b});
    hint.onclick=()=>{hinted=true;hint.disabled=true;const wrong=shuffle(opts.filter(o=>!it.a.includes(o._v)))[0];if(wrong){wrong.classList.add('gone');wrong.classList.remove('sel');wrong.disabled=true;sel.delete(wrong);check.disabled=sel.size!==need}tip()};
    check.onclick=()=>{const ok=[...sel].every(b=>it.a.includes(b._v));opts.forEach(o=>{if(it.a.includes(o._v))o.classList.add('good');else if(sel.has(o))o.classList.add('bad');o.classList.remove('sel')});
      done(ok,it.a[0].startsWith('<svg')?'the one marked in green':it.a.join(' and '),[...sel].map(b=>b._v).filter(v=>!it.a.includes(v)))};
  }
  if(it.type==='b'){
    q.append(tx('h2','','Tap the missing word'));
    const code=el('div','code'),parts=it.s.split('___'),slot=tx('span','slot',' ');code.append(parts[0],slot,parts[1]||'');q.append(code);code.style.marginTop='14px';
    const chips=el('div','chips');q.append(chips);let val=null;
    const bs=shuffle(it.a.concat(it.w)).map(v=>{const b=btn('opt',v,()=>{val=v;slot.textContent=v;bs.forEach(o=>o.classList.toggle('sel',o===b));check.disabled=false});chips.append(b);return b});
    hint.onclick=()=>{hinted=true;hint.disabled=true;shuffle(bs.filter(b=>b.textContent!==it.a[0])).slice(0,2).forEach(b=>{b.classList.add('gone');b.disabled=true;if(val===b.textContent){val=null;slot.textContent=' ';check.disabled=true;b.classList.remove('sel')}});tip()};
    check.onclick=()=>done(val===it.a[0],it.a[0],val===it.a[0]?[]:[val]);
  }
  if(it.type==='o'){
    q.append(tx('h2','',it.s),tx('div','kind','Tap the steps from first to last'));
    const placed=el('div','steps'),pool=el('div','steps'),line=el('hr');line.style.cssText='border:1px solid var(--line);margin:18px 0 6px';q.append(placed,line,pool);
    const order=[];let cards=shuffle(it.steps);if(cards.join()===it.steps.join())cards.reverse();
    const bs=cards.map(v=>{const b=btn('opt',v,()=>{if(b.parentNode===pool){placed.append(b);order.push(v)}else{pool.append(b);order.splice(order.indexOf(v),1)}check.disabled=order.length!==it.steps.length});b._v=v;pool.append(b);return b});
    hint.onclick=()=>{hinted=true;hint.disabled=true;let k=0;while(k<order.length&&order[k]===it.steps[k])k++;bs.filter(b=>b.parentNode===placed&&order.indexOf(b._v)>=k).forEach(b=>b.click());const nx=bs.find(b=>b._v===it.steps[k]);if(nx)nx.click();tip()};
    check.onclick=()=>{order.forEach((v,i)=>bs.find(b=>b._v===v).classList.add(v===it.steps[i]?'good':'bad'));done(order.join()===it.steps.join(),it.steps.join(' → '))};
  }
  if(it.type==='m'){
    const grid=el('div','pairs');q.append(grid);check.textContent='Match them all';
    const pairs=shuffle(it.pairs).slice(0,5),left=shuffle(pairs.map((p,i)=>[p[0],i,0])),right=shuffle(pairs.map((p,i)=>[p[1],i,1]));
    let cur=null,hit=0,slips=0;const bs=[];
    left.forEach((l,n)=>[l,right[n]].forEach(([v,i,side])=>{const b=btn('opt',v,null);b._i=i;b._s=side;bs.push(b);grid.append(b);
      b.onclick=()=>{if(!cur||cur._s===side){cur&&cur.classList.remove('sel');cur=cur===b?null:b;cur&&cur.classList.add('sel');return}
        const a=cur;cur=null;a.classList.remove('sel');
        if(a._i===i){[a,b].forEach(x=>{x.classList.add('good');x.disabled=true;setTimeout(()=>x.classList.replace('good','matched'),500)});beep([[880,0]]);
          if(++hit===pairs.length)done(slips<2,'')}
        else{slips++;[a,b].forEach(x=>{x.classList.add('bad');setTimeout(()=>x.classList.remove('bad'),450)});beep(SND.no)}}}));
    hint.onclick=()=>{hinted=true;const a=bs.find(b=>b._s===0&&!b.disabled);if(!a)return;const b=bs.find(x=>x._s===1&&x._i===a._i);cur&&cur.classList.remove('sel');cur=null;a.click();b.click();hint.disabled=true;tip()};
  }
}
function finishSession(){
  if(L.kind==='topic')S.l[L.id]=(S.l[L.id]||0)+1;
  if(L.kind==='unit'){const r=unitRec(L.ui);r.runs[day()]=(r.runs[day()]||0)+1;if(L.right>=9&&r.starDay!==day()&&r.stars<3){r.stars++;r.starDay=day();L.star=true}if(L.right>=9)S.aces[day()]=1}
  const k=day(),d=S.d[k]||(S.d[k]={n:0,x:0,c:0}),bonus=L.kind==='topic'?L.hearts*2:0;d.x+=bonus;L.xp+=bonus;
  L.secs=Math.round((Date.now()-L.t0)/1000);L.newStreak=!L.wasMet&&met(k);save();beep(SND.win);confetti();render();
}
function finished(){
  const main=el('main'),c=el('div','center');main.append(c);app.append(main);
  const t=today(),goal=goalFor(day()),left=Math.max(0,goal-t.n);
  c.append(el('div','m',lpal('wow')),tx('h1','',L.newStreak?streak()+' day streak!':L.star?'Star earned!':L.kind==='topic'?'Lesson complete!':'Review complete!'));
  const acc=L.first?Math.round(L.right/L.first*100):0;
  c.append(el('div','cards',`<div style="--c:#ffd166"><small>XP</small><b>${L.xp}</b></div><div style="--c:#3fe0b0"><small>Accuracy</small><b>${acc}%</b></div><div style="--c:#7fd4ff"><small>Time</small><b>${L.secs/60|0}:${String(L.secs%60).padStart(2,'0')}</b></div>`));
  const miss=L.first-L.right;
  c.append(tx('p','',(miss?miss+' miss'+(miss>1?'es come':' comes')+' back tomorrow. ':'No misses. ')+(left?left+' more to hit today\'s goal.':'Daily goal done.')));
  const next=TOPICS.find((x,i)=>unlocked(i)&&!passed(x.id));
  if(left) c.append(btn('big','Keep going',()=>next?startTopic(next):startReview()));
  c.append(btn(left?'link':'big',left?'Back to path':'Continue',()=>{view='home';render()}));
}
function failed(){
  const main=el('main'),c=el('div','center');main.append(c);app.append(main);
  c.append(el('div','m',lpal('sad')),tx('h1','','Out of lives'),tx('p','','Your answers still count toward today. Try the lesson again with a fresh mix.'),btn('big','Try again',()=>startTopic(TOPICS.find(t=>t.id===L.id))),btn('link','Back to path',()=>{view='home';render()}));
}

/* ---------- boot ---------- */
if(ME)load(); else view='who';
render();frame();window.stashImport();connect().then(checkImport,checkImport);
})();
