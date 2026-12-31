/* PocketDither PD-1: SQUEEZE: hold a pad and the picture reacts, let go and it springs back. */

/* ================= squeeze ================= */
/* LV: pads being held or still springing. S.sq: locked pads, part of the look (undo, saves, export).
   S.locks.sqz is the LOCK key: while it's on, pads stay when you let go.
   Each locked pad has a slot 0..3 that keeps one corner lock turned. */
const LV={};let sqRun=0,sqLast=0;
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const caught=k=>S.sq.find(z=>z.k===k);
const sqNow=()=>[...S.sq.map(z=>({...z,...LV[z.k]})),...Object.values(LV).filter(z=>!caught(z.k))].map(z=>({k:z.k,a:clamp(z.a,0,1),x:z.x,t:z.t}));
/* While a pad moves, dots go coarser if the device can't keep up. Letting go or catching redraws at full detail. */
const sqLive=()=>{for(const k in LV)return true;return false};
let sqCoarse=1;
function sqPace(ms,w){if(ms>65&&w>200)sqCoarse=Math.min(4,sqCoarse*clamp(Math.sqrt(ms/50),1.1,2));else if(ms<22&&sqCoarse>1)sqCoarse=Math.max(1,sqCoarse*.85)}
/* pads, corner locks and the meter on the screen show what is held and locked */
function sqShow(){document.querySelectorAll('.pad').forEach(el=>{const k=el.dataset.k,c=caught(k),l=LV[k];el.classList.toggle('sel',!!c);el.classList.toggle('rc',!!S.mo.ln[k]);el.classList.toggle('dn',!!(l&&l.id!==null));el.style.setProperty('--lv',clamp(l?l.a:c?c.a:0,0,1));el.setAttribute('aria-pressed',!!c)});
 document.querySelectorAll('.fs').forEach((f,i)=>f.classList.toggle('held',S.sq.some(z=>z.s===i)));const b=$('#sqoff');if(b)b.disabled=!S.sq.length&&!Object.keys(S.mo.ln).length;const r=$('#sqrec');if(r){r.classList.toggle('sel',mRec);r.setAttribute('aria-pressed',mRec)}
 const l=$('#sqlock');if(l){l.classList.toggle('sel',!!S.locks.sqz);l.setAttribute('aria-pressed',!!S.locks.sqz)}meter()}
/* big level meters on the screen, one per finger, where a thumb can't cover them */
function meter(){const el=$('#sm'),h=Object.values(LV).filter(z=>z.id!==null).slice(0,3),key=h.map(z=>z.k).join();if(el.dataset.k!==key){el.dataset.k=key;el.innerHTML=h.map(z=>`<div><b></b><i></i><span>${z.k}</span></div>`).join('')}
 h.forEach((z,i)=>{const d=el.children[i];d.style.setProperty('--lv',z.to);d.firstChild.textContent=Math.round(z.to*100);d.classList.toggle('lk',!!caught(z.k))})}
function padDown(k,id,x,y){if(LV[k]&&LV[k].id!==null)return;const c=caught(k),o=LV[k]||{k,a:c?c.a:0,v:0,x:.5,t:1};o.id=id;o.x0=x;o.y0=y;o.at=performance.now();o.moved=o.just=false;if(c){o.to=c.a;o.x=c.x;o.t=c.t}else{o.x=.5;o.to=.6}o.a0=o.to;o.sx=o.x;o.rec=o.loop=false;LV[k]=o;if(mRec&&!c)takeStart(o);sqGo()}
function padMove(k,x,y){const o=LV[k];if(!o||o.id===null)return;const up=o.y0-y,dx=x-o.x0,c=caught(k);if(!o.moved&&Math.abs(up)<=8&&Math.abs(dx)<=8)return;o.moved=true;
 o.to=clamp(o.a0+up/120,.08,1);o.x=clamp(o.sx+dx/200,0,1);if(c){c.a=o.to;c.x=o.x}}
function padLock(k){const o=LV[k];if(caught(k))return;if(S.sq.length>=4){toast('4 LOCKED\nMAX');return}let s=0;while(S.sq.some(z=>z.s===s))s++;S.sq.push({k,a:o.to,x:o.x,t:o.t,s});tidySq(S.sq);o.just=true;snd('snap')}
/* letting go: a tap on a locked pad unlocks it, the LOCK key keeps it, otherwise it springs back */
function padUp(k,cancel){const o=LV[k];if(!o||o.id===null)return;if(S.locks.sqz&&!cancel)padLock(k);o.id=null;const c=caught(k);
 if(c){if(!o.just&&!o.moved&&!cancel&&performance.now()-o.at<400){S.sq=S.sq.filter(z=>z!==c);o.to=0;snd('tick')}else{c.a=o.to;c.x=o.x;c.t=o.t;tidySq(S.sq)}commit()}else{o.to=0;if(o.rec){takeEnd(k,o);if(o.loop){delete LV[k];commit()}}}sqGo()}
/* the LOCK key: also locks any pad a finger is holding right now */
function sqLock(){S.locks.sqz=!S.locks.sqz;if(S.locks.sqz)recOff();if(S.locks.sqz)for(const k in LV)if(LV[k].id!==null)padLock(k);save();buildTabs();sqGo()}
function sqGo(){if(!sqRun){sqLast=performance.now();sqRun=requestAnimationFrame(sqTick)}sqShow()}
/* the springs, in fixed steps so every screen speed feels the same */
function sqTick(now){sqRun=0;const dt=Math.min(.1,Math.max(0,(now-sqLast)/1000)),still=calm();sqLast=now;let on=false;
 for(const o of Object.values(LV)){const c=caught(o.k),up=o.id===null;for(let n=Math.max(1,Math.round(dt*60));n--;){o.v=(o.v+(o.to-o.a)*.16)*.7;o.a+=o.v}if(still){o.a=o.to;o.v=0}else if(!(up&&c))o.t+=dt;
  if(o.rec)takeWrite(o.k,o);
  if(up&&Math.abs(o.a-o.to)<.006&&Math.abs(o.v)<.006){delete LV[o.k];if(o.rec)commit()}else on=true}
 draw();sqShow();if(on)sqRun=requestAnimationFrame(sqTick)}
function sqOff(){S.sq.forEach(z=>{LV[z.k]={k:z.k,a:z.a,v:0,x:z.x,t:z.t,to:0,id:null}});S.sq=[];S.mo.ln={};commit();snd('snap');sqGo();if(S.tab!=='SQZ')renderPanel()}
document.addEventListener('pointerdown',e=>{const el=e.target.closest('.pad');if(!el||e.button)return;try{el.setPointerCapture(e.pointerId)}catch(_){}padDown(el.dataset.k,e.pointerId,e.clientX,e.clientY)});
document.addEventListener('pointermove',e=>{for(const k in LV)if(LV[k].id===e.pointerId)padMove(k,e.clientX,e.clientY)});
document.addEventListener('pointerup',e=>{for(const k in LV)if(LV[k].id===e.pointerId)padUp(k)});
document.addEventListener('pointercancel',e=>{for(const k in LV)if(LV[k].id===e.pointerId)padUp(k,true)});
document.addEventListener('contextmenu',e=>{if(e.target.closest('.pad'))e.preventDefault()});
/* keyboard: hold SPACE, arrows for harder and softer, ENTER locks or lets go */
document.addEventListener('keydown',e=>{const el=e.target.closest&&e.target.closest('.pad');if(!el)return;const k=el.dataset.k,o=LV[k];if(e.key===' '){e.preventDefault();if(!e.repeat)padDown(k,'key',0,0)}
 else if(e.key==='Enter'){e.preventDefault();if(e.repeat)return;if(caught(k)){padDown(k,'key',0,0);padUp(k)}else{padDown(k,'key',0,0);padLock(k);padUp(k)}}
 else if(o&&o.id==='key'&&(e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();o.moved=true;o.to=clamp(o.to+(e.key==='ArrowUp'?.1:-.1),.08,1);const c=caught(k);if(c)c.a=o.to}});
document.addEventListener('keyup',e=>{if(e.key===' ')for(const k in LV)if(LV[k].id==='key')padUp(k)});
addEventListener('blur',()=>{for(const k in LV)padUp(k,true)});
