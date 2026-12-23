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
const blank=()=>({v:1,q:{},d:{},l:{},ch:{},u:{},k:{},ck:{},xs:{},tests:{},cheers:{},seen:{},b:{},rh:{},aces:{},mute:0});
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
document.addEventListener('visibilitychange',()=>{if(bg){if(document.visibilityState==='hidden')bg.pause();else{const p=bg.play();if(p)p.catch(()=>{})}}if(document.visibilityState==='hidden')push();else connect()});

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
/* the mountain: 30 units of six lessons, about an hour each */
const UNITN=30, STYLES=[['warm','Warm-up','what you missed'],['new','New stuff','first looks'],['match','Match-up','tap the pairs'],['pic','Picture round','spot it in a diagram'],['fill','Fill and order','gaps and steps'],['boss','Boss round','mixed, 3 lives']];
// just for fun
const NAMES=['Base Camp','Snowball Start','Penguin Pass','Frosty Footing','Icicle Alley','Marmot Meadow','Powder Run','Yeti Tracks','Slush Rush','Lookout Ledge','Cocoa Corner','Glacier Gulch','Snowshoe Shuffle','Fox Trot Flats','Halfway Hut','Blizzard Bend','Mitten Ridge','Polar Plunge','Sled Dog Dash','Eagle Eye Point','Crevasse Hop','Aurora Arch','Toasty Toes Trail','Avalanche Avenue','Husky Heights','Narwhal Narrows','Whiteout Wall','Snow Leopard Spur','The Final Face','Summit Push'];
const unitFull=n=>STYLES.every((x,i)=>S.k[n+'.'+i]);
const doneUnits=()=>{let n=0;while(n<UNITN&&unitFull(n))n++;return n};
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
const BADGES={win:['Weekly top XP','Most XP among friends','#d9902b','<path d="M-18 12L-22-12l12 9L0-18l10 15 12-9-4 24z"/>','Earn the most XP of anyone in your league over a week (Monday to Sunday).'],
  week:['Perfect week','Daily goal all 7 days','#e8637f','<path d="M3-20c2 9 13 10 13 21a16 16 0 01-32 0c0-8 6-9 6-15 4 2 6 4 6 8 4-4 6-8 7-14z"/>','Hit your daily goal every day from Monday to Sunday. Days off count.'],
  star:['Extra ace','9 of 10 on an extra','#7d6bf0','<path d="M0-20l6 13 14 2-10 10 3 14-13-7-13 7 3-14-10-10 14-2z"/>','Get at least 9 of 10 right on an extra practice. Tap the friend beside a finished unit.'],
  up:['Readiness up','Higher than last week','#179f9a','<path d="M0-20L18 0H8v18H-8V0h-10z"/>','End a week with a higher exam readiness than before.']};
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
  const [name,how,col,icon,full]=BADGES[id], times=count?'Earned '+count+(count>1?' times.':' time.'):'Not earned yet.', what=full+' Handed out after each week ends.';
  const b=el('button','badge',`<svg viewBox="-46 -46 92 92" aria-hidden="true"><polygon points="0,-40 34.6,-20 34.6,20 0,40 -34.6,20 -34.6,-20" fill="${on?col:'#2a3b50'}" stroke="${on?col:'#3a4e66'}" stroke-width="6" stroke-linejoin="round"/><g fill="${on?'#fff':'#56708c'}">${icon}</g></svg><b>${name}</b><small>${how}</small>${count>1?`<em>${count}x</em>`:''}`);
  b.type='button';b.title=what+' '+times;b.onclick=()=>modal(name,what+' '+times,[['big ice','Got it']]);
  return b;
}
function wonPopup(ids){
  const m=el('div','modal'),c=el('div'),row=el('div','won');ids.forEach(i=>row.append(badge(i,0,true)));
  c.append(tx('p','','Last week'),tx('h3','',ids.length===1?'You won a badge!':'You won '+ids.length+' badges!'),row,btn('big','Nice',()=>m.remove()));
  m.append(c);document.body.append(m);beep(SND.win);confetti();
}
function summary(){const r=readiness();return {prev:{week:addDays(mondayOf(day()),-7),xp:weekTotal(addDays(mondayOf(day()),-7))},week:weekStart(),xp:weekXp(),streak:streak(),units:doneUnits(),ready:r.ready?r.mid:null,cheers:S.cheers,day:day()}}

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
const lpal=mood=>L.n==null?yeti(mood):pal(L.n,mood);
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
// Sounds are tiny WAV clips made here and played like any other audio.
const clips={};
function clip(notes){
  const rate=22050,n=Math.ceil((Math.max(...notes.map(x=>x[1]))+.25)*rate),v=new DataView(new ArrayBuffer(44+n*2));
  const text=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));
  text(0,'RIFF');v.setUint32(4,36+n*2,true);text(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);text(36,'data');v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++){let a=0;for(const [f,at] of notes){const u=i/rate-at;if(u>=0&&u<.24)a+=Math.asin(Math.sin(2*Math.PI*f*u))*2/Math.PI*Math.pow(.01,u/.24)*Math.min(1,u/.008)}
    v.setInt16(44+i*2,Math.max(-1,Math.min(1,a*.7))*32767,true)}
  return URL.createObjectURL(new Blob([v],{type:'audio/wav'}));
}
function beep(notes){ if(S.mute)return; try{const k=notes.join(),p=new Audio(clips[k]||(clips[k]=clip(notes))).play();if(p)p.catch(()=>{});return p}catch(e){} }
const SND={ok:[[660,0],[990,.1]],no:[[220,0],[165,.14]],win:[[523,0],[659,.12],[784,.24],[1047,.36]]};

/* ---------- background sound ---------- */
// One quiet loop at a time, chosen per device. '' means off.
const TRACKS={snowfall:['Snowfall','wind, warm chords, ice chimes'],wind:['Mountain wind','mostly wind'],cabin:['Cozy cabin','slow warm chords'],fire:['Fireplace','soft crackling']};
const DEFAULT_TRACK='snowfall';
let track=DEFAULT_TRACK,bg=null;
try{const t=localStorage.getItem('flurry-music');if(t!=null)track=t}catch(e){}
function stopMusic(){if(bg){bg.pause();bg=null}}
function startMusic(){
  if(!TRACKS[track]||bg)return;
  const a=bg=new Audio('music/'+track+'.wav');a.loop=true;a.volume=.5;
  const p=a.play();if(p)p.catch(()=>{if(bg===a){bg=null;paintMusic()}}); // browsers wait for a first tap
}
function setTrack(t){stopMusic();track=t;try{localStorage.setItem('flurry-music',t)}catch(e){}startMusic()}
function musicButton(){
  const what=bg?'Turn the background sound off':'Choose a background sound';
  const b=el('button','music','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="'+(bg?'M15.5 9a4 4 0 010 6M18 6.500a8 8 0 010 11':'M16 9.500l5 5M21 9.500l-5 5')+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>');
  b.type='button';b.title=what;b.setAttribute('aria-label',what);if(bg)b.classList.add('on');
  b.onclick=()=>{if(bg){setTrack('');paintMusic()}else musicSheet()};return b;
}
function paintMusic(){document.querySelectorAll('button.music').forEach(b=>b.replaceWith(musicButton()))}
function musicSheet(){
  const {m,c}=sheetModal();
  const draw=()=>{c.innerHTML='';c.append(tx('h3','','Background sound'));
    Object.entries(TRACKS).concat([['',['Off']]]).forEach(([k,[name,what]])=>c.append(btn('opt'+(track===k?' sel':''),what?name+' · '+what:name,()=>{setTrack(k);paintMusic();draw()})));
    c.append(btn('opt','Answer sounds: '+(S.mute?'off':'on'),()=>{S.mute=S.mute?0:1;save();beep(SND.ok);draw()}),btn('big ice','Done',()=>m.remove()))};
  draw();
}
document.addEventListener('click',()=>{if(!bg&&TRACKS[track]){startMusic();paintMusic()}});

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
const allItems=()=>TOPICS.flatMap(t=>BY[t.id]);
const isShaky=o=>S.q[o.id]&&S.q[o.id].b>=0, isDue=o=>isShaky(o)&&S.q[o.id].due<=day();
// unseen questions, taking the least covered topics first so every topic shows up early
function freshSpread(list,n){
  const share={};TOPICS.forEach(t=>share[t.id]=BY[t.id].filter(o=>S.q[o.id]).length/BY[t.id].length);
  const pool=shuffle(list.filter(o=>!S.q[o.id])),out=[];
  while(out.length<n&&pool.length){let b=0;for(let i=1;i<pool.length;i++)if(share[pool[i].t]<share[pool[b].t])b=i;const o=pool.splice(b,1)[0];out.push(o);share[o.t]+=1/BY[o.t].length}
  return out;
}
// top a lesson up to 10: due misses (no more than 5), then new ones, then whatever you saw longest ago
function ten(first){
  const out=[],have=new Set(),add=l=>{for(const o of l){if(out.length>=10)break;if(!have.has(o)){have.add(o);out.push(o)}}};
  const all=allItems().filter(o=>o.type!=='m');
  add(first);add(shuffle(all.filter(isDue)).slice(0,5));add(freshSpread(all,10));add(shuffle(all.filter(isShaky)));
  add(all.filter(o=>S.q[o.id]).sort((a,b)=>S.q[a.id].t-S.q[b.id].t));add(shuffle(all));
  return shuffle(out).map(o=>o.id);
}
function ofType(types,n){const rank=o=>isDue(o)?0:!S.q[o.id]?1:isShaky(o)?2:3;
  return shuffle(allItems().filter(o=>types.includes(o.type))).sort((a,b)=>rank(a)-rank(b)||(S.q[a.id]?S.q[a.id].t:0)-(S.q[b.id]?S.q[b.id].t:0)).slice(0,n)}
function lessonFor(style){
  if(style==='warm')return ten(shuffle(allItems().filter(isShaky)).sort((a,b)=>isDue(b)-isDue(a)).slice(0,10));
  if(style==='new')return ten(freshSpread(allItems().filter(o=>o.type!=='m'),10));
  if(style==='match')return ten(ofType(['m'],3));
  if(style==='pic')return ten(ofType(['p'],5));
  if(style==='fill')return ten(ofType(['b','o'],6));
  return ten([]);
}
function startLesson(n,i){const [style,name]=STYLES[i];begin(lessonFor(style),{kind:'path',n,i,name,lives:style==='boss'})}
function startExtra(n){begin(mix(allItems().filter(o=>S.q[o.id])),{kind:'extra',n,name:'Extra practice'})}
function startPack(){begin(mix(allItems()),{kind:'pack',name:'Summit pack'})}
// the next thing on the mountain
function goNext(){const n=doneUnits();if(n>=UNITN)return startPack();startLesson(n,STYLES.findIndex((x,i)=>!S.k[n+'.'+i]))}
function begin(queue,opts){ if(!queue.length)return;
  L=Object.assign({queue,total:queue.length,done:0,hearts:3,xp:0,first:0,right:0,seen:{},t0:Date.now(),missed:0},opts);
  view='lesson';L.wasMet=met(day());render();
}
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
const extraRec=n=>S.xs[n]||(S.xs[n]={stars:0,starDay:''});
function extraPanel(n){
  const r=extraRec(n);
  if(!unitFull(n))return modal('Extra practice','Finish all six lessons in unit '+(n+1)+' to open it.',[['big ice','OK']]);
  modal('Extra: unit '+(n+1),'★'.repeat(r.stars)+'☆'.repeat(3-r.stars)+' · 10 questions, mostly ones you missed. Get 9 right for a star, one a day.',[['big','Start',()=>startExtra(n)],['link','Not now']]);
}
function startTopic(tp){begin(mix(BY[tp.id]),{kind:'topic',id:tp.id,name:tp.name})}
function startReview(){
  let open=allItems().filter(o=>S.q[o.id]);if(open.length<10)open=allItems();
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
  else{L.missed++;if(L.lives)L.hearts--;L.queue.push(L.queue.shift())}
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
  me.title='You: open the league';
  // hover or tap to see what each number is
  const stat=(icon,val,name,what)=>{const b=el('button','stat',icon+`<span>${val}</span>`);b.type='button';b.title=name+': '+what;b.setAttribute('aria-label',name+' '+val+'. '+what);b.onclick=()=>modal(name,what,[['big ice','Got it']]);return b};
  top.append(me,stat(I.flame(met(day())?'#ff9f45':'#56708c'),streak(),'Day streak','Days in a row you hit your daily goal.'),stat(I.gem,xp(),'XP','Points for right answers. The league ranks them each week.'),stat(I.target,t.n+'/'+goal,"Today's goal",'Questions answered today, out of the '+goal+' to hit.'));
  top.append(musicButton());
  const gl=el('div','goal',`<small><span>${t.n>=goal?'Daily goal done. Streak safe!':'Today: answer '+goal+' questions'}</span><span>${Math.max(0,goal-t.n)?Math.max(0,goal-t.n)+' to go':'+extra'}</span></small><div class="bar gold"><i style="width:${Math.min(100,t.n/goal*100)}%"></i></div>`);
  const main=el('main');app.append(top,gl);
  if(view==='home')app.append(readyLine());
  app.append(main);
  const nav=el('nav','tabs');
  [['home','Learn',I.home],['review','Review',I.redo],['stats','Progress',I.chart],['league','League',I.cup]].forEach(([v,n,ic])=>{const b=el('button',view===v?'on':'',ic+`<span>${n}${v==='review'&&due().length?' ('+due().length+')':''}</span>`);b.onclick=()=>{view=v;render()};nav.append(b)});
  app.append(nav);
  ({home,review,stats,league})[view](main);
  if(fresh.length){const ids=[...new Set(fresh)];fresh=[];wonPopup(ids)}
  const cheer=OTHERS.filter(p=>p.summary&&p.summary.cheers&&p.summary.cheers[ME]===day()&&S.seen[p.name]!==day());
  if(cheer.length){cheer.forEach(p=>S.seen[p.name]=day());save();beep(SND.ok);confetti();modal('You got a cheer',cheer.map(p=>p.name).join(' and ')+' cheered you on today.',[['big','Nice']])}
}
// exam readiness stays pinned under today's goal; tap it for the detail
function readyLine(){
  const r=readiness(),now=r.ready?Math.round(r.mid/10):null,goal=GOAL/10;
  const b=el('button','ready','<small><span></span><span></span></small><div class="bar"><i></i><u></u></div>');b.type='button';
  const [a,c]=b.querySelectorAll('span');
  a.textContent=now==null?'Exam readiness':'Exam readiness '+now+'%';
  c.textContent=now==null?'shows after '+Math.max(0,80-r.n)+' more questions':'goal '+goal+'%';
  $('i',b).style.width=(now||0)+'%';$('u',b).style.left=goal+'%';
  $('i',b).style.background=now==null?'':now>=goal?'var(--mint)':now>=goal-8?'var(--gold)':'var(--rose)';
  b.onclick=()=>{view='stats';render()};return b;
}
function home(main){
  const r=readiness(),done=doneUnits(),top=done>=UNITN,summit=top&&r.ready&&r.mid>=GOAL;
  const goal=GOAL/10,now=r.ready?Math.round(r.mid/10):null;
  let current=null;
  for(let n=0;n<UNITN;n++){
    const full=unitFull(n),here=!top&&n===done,open=full||here,color=UNITS[n%UNITS.length].color;
    const head=el('div','unit '+color,I.cap+'<small></small><b></b>');
    const stops=STYLES.filter((x,i)=>S.k[n+'.'+i]).length;
    $('small',head).textContent='UNIT '+(n+1)+' OF '+UNITN+' · '+(full?'DONE':stops+' OF '+STYLES.length+' STOPS');
    $('b',head).textContent=NAMES[n];
    main.append(head);
    const path=el('div','path '+color);main.append(path);
    const sway=[0,46,66,46,0,-46],sign=n%2?-1:1;
    const at=here?STYLES.findIndex((x,i)=>!S.k[n+'.'+i]):-1;
    STYLES.forEach((x,i)=>{
      const ok=!!S.k[n+'.'+i],can=ok||i===at;
      const d=el('div','node '+(ok?'done':can?'':'locked'));d.style.setProperty('--x',sway[i]*sign+'px');
      const b=el('button','disc',ok?I.check:can?I.star:I.lock);b.setAttribute('aria-label',x[1]+' · '+x[2]+', unit '+(n+1)+(can?'':' (locked)'));
      b.onclick=()=>can?startLesson(n,i):modal(x[1],n>done?'Finish the units above first. Ahead of schedule is fine: play as many as you like.':'Finish the stop before it to open this one.',[['big ice','Got it']]);
      d.append(b,tx('div','name',x[1]+' · '+x[2]));
      if(i===at){d.classList.add('now');d.append(tx('div','start','START'));current=d}
      path.append(d);
    });
    const side=el('button','side '+(n%2?'r':'l')+(open?'':' dim'),pal(n,open?'happy':'sad')+'<span class="stars">'+[0,1,2].map(k=>'<svg class="'+(k<((S.xs[n]||{}).stars||0)?'on':'')+'" viewBox="0 0 24 24"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.5 5.7 21l1.5-7L2 9.3l7-.8z" stroke-width="3" stroke-linejoin="round"/></svg>').join('')+'</span>');
    side.type='button';side.setAttribute('aria-label','Extra practice, unit '+(n+1)+', '+((S.xs[n]||{}).stars||0)+' of 3 stars');side.onclick=()=>extraPanel(n);path.append(side);
    const key='u'+n,got=S.ch[key];
    const chest=el('button','',I.chest(!!got));chest.setAttribute('aria-label','Unit '+(n+1)+' reward chest');
    chest.onclick=()=>{ if(got||!full){modal(got?'Chest already opened':'Locked chest',got?'You earned this one.':'Finish all six stops in this unit to open it.',[['big ice','OK']]);return}
      S.ch[key]=1;const k=day(),d=S.d[k]||(S.d[k]={n:0,x:0,c:0});d.x+=50;save();beep(SND.win);confetti();render();modal('+50 XP','Unit '+(n+1)+' cleared. Nice work.',[['big','Sweet']])};
    path.append(chest);
  }
  const peak=el('div','peak'+(summit?' won':''),'<svg viewBox="0 0 200 110" aria-hidden="true"><path d="M0 110L100 18L200 110z" fill="#1d3352"/><path d="M100 18L130 46L116 43L104 58L90 41L72 44z" fill="#eef8ff"/><path d="M100 18V0" stroke="#ffd166" stroke-width="4"/><path d="M102 1L126 8L102 17z" fill="#ffd166"/></svg>');
  peak.append(tx('b','',summit?'Summit reached':'Summit'),tx('p','',summit?'All units done and '+goal+'% ready. Book the exam.':'Needs all '+UNITN+' units and '+goal+'% ready.'));
  if(top){if(!summit)peak.append(tx('p','',now==null||now<goal?'Keep playing summit packs, and add a new Udemy score.':''));peak.append(btn('big',summit?'Play a summit pack':'Summit pack: your weak spots',startPack))}
  main.append(peak,el('div','pad'));
  const target=top?peak:current;
  if(target&&Object.keys(S.k).length) requestAnimationFrame(()=>target.scrollIntoView({block:'center'}));
  checkIn();
}
// at units 10 and 20: where you are heading and what to fix
function checkIn(){
  const done=doneUnits(),n=[20,10].find(n=>done>=n&&!S.ck[n]);
  if(!n||document.querySelector('.modal'))return;
  S.ck[n]=Date.now();save();
  const r=readiness(),first=Object.keys(S.rh).sort()[0];
  const weak=TOPICS.map(t=>{const seen=BY[t.id].filter(o=>S.q[o.id]);return {name:t.name,miss:seen.length?seen.filter(isShaky).length/seen.length:0}}).filter(t=>t.miss>0).sort((a,b)=>b.miss-a.miss).slice(0,3).map(t=>t.name);
  let text=r.ready?'You are about '+Math.round(r.mid/10)+'% ready. Goal '+GOAL/10+'%.':'';
  if(r.ready&&first&&first!==day()){const guess=Math.max(0,Math.min(95,Math.round((r.mid+(r.mid-S.rh[first])/done*(UNITN-done))/10)));text+=' At this pace, about '+guess+'% by unit '+UNITN+' (rough).'}
  text+=weak.length?' Work on: '+weak.join(', ')+'.':'';
  text+=Object.keys(S.tests).length?'':' Add a Udemy score under Progress for a truer number.';
  modal('Unit '+n+' check',text,[['big','Keep climbing']]);
}
function modal(title,text,actions){
  const m=el('div','modal'),c=el('div');c.append(tx('h3','',title),tx('p','',text));
  actions.forEach(([cls,label,fn])=>c.append(btn(cls,label,()=>{m.remove();fn&&fn()})));
  m.onclick=e=>{if(e.target===m)m.remove()};m.append(c);document.body.append(m);
}
function review(main){
  const w=el('div','pad');main.append(w);
  const recs=Object.keys(S.q).filter(k=>ITEM[k]).map(k=>S.q[k]), nDue=due().length, soon=recs.filter(r=>r.b>=0&&r.due>day()).length, strong=recs.filter(r=>r.b<0).length;
  w.append(el('div','cards',`<div style="--c:#ff7d97"><small>Due today</small><b>${nDue}</b></div><div style="--c:#ffd166"><small>Coming back</small><b>${soon}</b></div><div style="--c:#3fe0b0"><small>Strong</small><b>${strong}</b></div>`));
  const a=el('div','panel');a.style.marginTop='14px';
  a.append(tx('b','',"Today's mix: 10 questions"),tx('p','','Miss one and it comes back after 1 day, then 3, then 7. Get all three right and it counts as strong. Each mix takes shaky ones first, then a few strong ones so you keep them. No lives lost.'),btn('big',"Start today's mix",startReview));
  w.append(a);
  const b=el('div','panel');b.append(tx('b','','Drill one topic'),tx('p','','10 questions on just that topic.'));
  TOPICS.forEach(t=>b.append(btn('opt',t.name,()=>startTopic(t))));w.append(b);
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
// the areas saved with an earlier imported test
function testSheet(r){
  const {m,c}=sheetModal();
  c.append(tx('h3','',r.name||'Practice test'),el('div','bigpct',`<b>${r.pct}%</b><span>goal ${GOAL/10}%</span>`));
  Object.entries(r.topics||{}).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]).forEach(([id,[ok,n]])=>{const t=TOPICS.find(t=>t.id===id),pc=ok/n*100,row=el('div','row');
    row.append(tx('span','',t?t.name:'Something else'),tx('span','',ok+' of '+n));
    c.append(row,el('div','bar '+(pc<50?'low':pc<GOAL/10?'mid':'high'),`<i style="width:${Math.max(4,pc)}%"></i>`))});
  c.append(btn('big ice','Close',()=>m.remove()));
}
function stats(main){
  const w=el('div','pad');main.append(w);
  const r=readiness(), p=el('div','panel');p.append(tx('small','ready-h','EXAM READINESS'));
  if(r.ready)p.append(meter(r));
  else p.append(tx('h2','','Not enough yet'),tx('p','','Answer '+(80-r.n)+' more different questions, or add a practice score.'));
  r.doms.forEach(d=>{const row=el('div','row');row.append(tx('span','',d.name+' ('+d.w+'%)'),tx('span','',d.n?Math.round(d.pct*100)+'% right':'not started'));p.append(row,el('div','bar',`<i style="width:${d.pct*100}%"></i>`))});
  const inp=el('input');inp.id='test';inp.type='number';inp.min=0;inp.max=100;inp.inputMode='numeric';inp.placeholder='Your score %';inp.setAttribute('aria-label','Practice test score in percent');
  p.append(tx('p','','Took a Udemy practice exam? Type the score.'),inp,btn('big ice','Save score',()=>{const v=Number(inp.value);if(!(v>0&&v<=100))return inp.focus();const t=Date.now();S.tests[t]={t,pct:v,day:day()};save();render()}));
  const ts=Object.values(S.tests).sort((a,b)=>a.t-b.t);if(ts.length){p.append(tx('p','','Saved scores'));ts.slice().reverse().forEach(t=>{const b=btn('opt',(t.name||'Udemy score')+' · '+t.pct+'% · '+t.day.slice(5),()=>t.topics&&testSheet(t));p.append(b)})}
  w.append(p);
  const all=Object.keys(S.d),tot=all.reduce((a,k)=>a+S.d[k].n,0),cor=all.reduce((a,k)=>a+S.d[k].c,0);
  const q=el('div','panel');q.append(tx('b','',ME+': '+tot+' answered'+(tot?', '+Math.round(cor/tot*100)+'% right first try':'')),tx('p','',synced==='online'?'Progress is saved online.':'Progress is saved on this phone only right now.'),btn('big ice',S.mute?'Sound is off':'Sound is on',()=>{S.mute=S.mute?0:1;save();beep(SND.ok);render()}),btn('link',gh?'Sign out':'Switch player',()=>{push();ME='';localStorage.removeItem('flurry-me');if(gh){location.href='/api/auth?step=logout';return}view='who';render()}));w.append(q);
  TOPICS.forEach(t=>{const ids=BY[t.id].map(o=>o.id),seen=ids.filter(i=>S.q[i]),miss=seen.filter(i=>S.q[i].b>=0).length;
    const row=el('div','row');row.append(tx('span','',t.name),tx('span','',seen.length+'/'+ids.length+' seen'+(miss?', '+miss+' shaky':'')));
    w.append(row,el('div','bar'+(miss?'':' gold'),`<i style="width:${seen.length/ids.length*100}%"></i>`))});
}
function league(main){
  const w=el('div','pad');main.append(w);w.append(tx('h2','','This week'),tx('div','kind','Resets Monday'));
  const mine=summary(), wk=weekStart();
  const rows=[{name:ME,summary:mine,av:AV},...OTHERS].map(p=>{const m=p.summary||{};return {name:p.name,av:p.av,xp:m.week===wk?m.xp:0,streak:m.day>=day(-1)?m.streak||0:0,units:m.units||0,ready:m.ready}}).sort((a,b)=>b.xp-a.xp);
  rows.forEach((r,i)=>{const c=el('div','panel rank'+(r.name===ME?' me':''));
    c.append(tx('b','',['🥇','🥈','🥉'][i]||String(i+1)),el('div','avatar big-a',avatarFor(r.name,r.av)));const mid=el('div');mid.append(tx('b','',r.name),tx('p','','Streak '+r.streak+' · '+r.units+'/'+UNITN+' units'+(r.ready?' · '+Math.round(r.ready/10)+'% ready':'')));c.append(mid,tx('b','xp',r.xp+' XP'));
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
  if(L.lives&&L.hearts<=0){view='fail';return render()}
  if(!L.queue.length){view='done';return finishSession()}
  const it=ITEM[L.queue[0]],missedBefore=S.q[it.id]&&S.q[it.id].b>=0;
  let hinted=false;
  const head=el('div','lhead');
  head.append(btn('x','×',()=>modal('Quit this lesson?','Questions you answered still count toward today.',[['big ice','Keep going'],['link','Quit',()=>{view='home';render()}]])),el('div','bar',`<i style="width:${L.done/L.total*100}%"></i>`),el('div','stat',L.lives?I.heart+`<span>${L.hearts}</span>`:I.redo),musicButton());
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
  const k=day(),d=S.d[k]||(S.d[k]={n:0,x:0,c:0});
  let bonus=L.lives?L.hearts*2:0;
  if(L.kind==='path'){const was=unitFull(L.n);S.k[L.n+'.'+L.i]=S.k[L.n+'.'+L.i]||Date.now();if(!was&&unitFull(L.n))L.cleared=L.n+1}
  if(L.kind==='extra'){const r=extraRec(L.n);if(L.right>=9&&r.starDay!==day()&&r.stars<3){r.stars++;r.starDay=day();L.star=true}if(L.right>=9)S.aces[day()]=1}
  d.x+=bonus;L.xp+=bonus;
  L.secs=Math.round((Date.now()-L.t0)/1000);L.newStreak=!L.wasMet&&met(k);save();beep(SND.win);confetti();render();
}
function finished(){
  const main=el('main'),c=el('div','center');main.append(c);app.append(main);
  const t=today(),goal=goalFor(day()),left=Math.max(0,goal-t.n);
  c.append(el('div','m',lpal('wow')),tx('h1','',L.cleared?'Unit '+L.cleared+' done!':L.newStreak?streak()+' day streak!':L.star?'Star earned!':L.kind==='path'?'Lesson complete!':'Practice complete!'));
  const acc=L.first?Math.round(L.right/L.first*100):0;
  c.append(el('div','cards',`<div style="--c:#ffd166"><small>XP</small><b>${L.xp}</b></div><div style="--c:#3fe0b0"><small>Accuracy</small><b>${acc}%</b></div><div style="--c:#7fd4ff"><small>Time</small><b>${L.secs/60|0}:${String(L.secs%60).padStart(2,'0')}</b></div>`));
  const miss=L.first-L.right;
  c.append(tx('p','',(miss?miss+' miss'+(miss>1?'es come':' comes')+' back tomorrow. ':'No misses. ')+(left?left+' more to hit today\'s goal.':'Daily goal done.')));
  const go=left||L.kind==='path';
  if(go) c.append(btn('big',L.cleared&&!left?'Bonus: start unit '+(L.cleared+1):'Keep going',goNext));
  c.append(btn(go?'link':'big',go?'Back to the mountain':'Continue',()=>{view='home';render()}));
}
function failed(){
  const main=el('main'),c=el('div','center');main.append(c);app.append(main);
  c.append(el('div','m',lpal('sad')),tx('h1','','Out of lives'),tx('p','','Your answers still count toward today. Try the lesson again with a fresh mix.'),btn('big','Try again',()=>startLesson(L.n,L.i)),btn('link','Back to the mountain',()=>{view='home';render()}));
}

/* ---------- boot ---------- */
if(ME)load(); else view='who';
render();frame();connect();
})();
