// Practice test import: your own AI reads your results and hands back a link with scores only.
// Link format: #r=v1;t=Udemy-test-1;s=57;stg=0-5;shr=1-4;x=3-8   (topic id = right-total, x = fits no topic)
(function(g){
const KEY='flurry-import';
g.importPrompt=(topics,site)=>`I'm studying for SnowPro Core. Read my practice exam results (pasted or attached after this).
Work out my overall score, and for each topic below how many of its questions I got right out of how many I was asked. Count each question once. Put questions that fit no topic under x.
Topics (id: name): ${topics.map(t=>t.id+': '+t.name).join('; ')}.
Do NOT repeat or quote any question or answer text.
Reply with two or three plain lines (score and weakest topics), then this link with my numbers filled in, as one clickable link:
${site}/#r=v1;t=EXAM-NAME;s=SCORE;topicid=right-total;topicid=right-total
EXAM-NAME is the test's name with hyphens for spaces. SCORE is a whole number 0 to 100. Only include topics that had questions.`;
g.parseImport=(text,ids)=>{
  const m=/r=(v1;[^\s#&]+)/.exec(String(text||'')); if(!m)return null;
  const out={name:'Practice test',pct:null,topics:{}};
  let body=m[1]; try{body=decodeURIComponent(body)}catch(e){}
  for(const part of body.split(';').slice(1)){
    const i=part.indexOf('='); if(i<1)continue; const k=part.slice(0,i), v=part.slice(i+1);
    if(k==='t')out.name=v.replace(/[^\p{L}\p{N}]+/gu,' ').trim().slice(0,40)||out.name;
    else if(k==='s'){const n=Number(v.replace('%',''));if(n>=0&&n<=100)out.pct=Math.round(n)}
    else if(k==='x'||ids.includes(k)){const r=/^(\d{1,3})-(\d{1,3})$/.exec(v);if(r&&+r[2]>0&&+r[1]<=+r[2])out.topics[k]=[+r[1],+r[2]]}
  }
  return out.pct===null?null:out;
};
// keep a link's numbers until they're saved or dismissed, so they survive signing in
g.stashImport=()=>{if(/[#&]r=v1/.test(location.hash)){try{localStorage.setItem(KEY,location.hash)}catch(e){}history.replaceState(null,'',location.pathname+location.search)}};
g.pendingImport=()=>{try{return localStorage.getItem(KEY)}catch(e){return null}};
g.clearImport=()=>{try{localStorage.removeItem(KEY)}catch(e){}};
})(typeof window!=='undefined'?window:globalThis);
