/* PocketDither PD-1: Access: screen readers, keyboard, and the BIG switch.
   Anything new needs a name (aria-label or its words), and works without a mouse or a second finger. */

/* ================= saying things out loud ================= */
let sayT=0;
function say(t){const el=$('#say');clearTimeout(sayT);el.textContent='';sayT=setTimeout(()=>{el.textContent=t},60)}
/* what the picture looks like right now, in words */
const lookName=()=>{const p=PALS[S.palK];return ALG[S.cat].find(a=>a[0]===S.algo)[1]+' dots, '+(p?p.n+' colors':'your own colors')};
/* keys that are a choice or a switch: say which one is on. With INFO on, the ? words are read out too */
const CHOICE=new Set(['cat','algo','lock','dir','tcol','pal','llen','scale','kind','pick','man','insert','demo','snd','info','rec']);
function names(box){box.querySelectorAll('button[data-a]').forEach(b=>{if(CHOICE.has(b.dataset.a))b.setAttribute('aria-pressed',b.matches('.sel,.on,.in')||b.parentElement.matches('.th.sel,.mp.sel'))});
 box.querySelectorAll('button[data-i],.row[data-i]>.sl').forEach(b=>{const t=(b.dataset.i||b.parentElement.dataset.i).split('|')[1];if(S.info&&t)b.setAttribute('aria-description',t);else b.removeAttribute('aria-description')})}

/* ================= not losing your place ================= */
/* panels are drawn afresh after every tap, so find the same key again. A key that's gone hands over to the panel */
const keySel=el=>!el||el===document.body?'':el.id?'#'+el.id:['a','k','v'].filter(k=>el.dataset[k]!==undefined).map(k=>`[data-${k}="${CSS.escape(el.dataset[k])}"]`).join('');
const go=el=>{if(el)el.focus({preventScroll:true})};
function keepPlace(box,draw){const a=document.activeElement,was=a!==box&&box.contains(a)&&a.tagName!=='INPUT',q=was&&keySel(a);draw();if(!was||box.contains(document.activeElement))return;const n=q&&box.querySelector(q);go(n&&!n.disabled?n:box)}

/* ================= keyboard ================= */
/* with INFO on, moving to a key explains it, like touching it does */
document.addEventListener('focusin',e=>{if(!S.info||!e.target.matches(':focus-visible'))return;const el=e.target.closest('[data-i]');if(el&&el.dataset.i){const p=el.dataset.i.split('|');showInfo(p[0]+' · '+(p[1]||''))}});
document.addEventListener('keydown',e=>{const t=e.target,k=e.key.toLowerCase();
 /* undo and redo, as everywhere else */
 if((e.ctrlKey||e.metaKey)&&!e.altKey&&t.tagName!=='INPUT'&&(k==='z'||k==='y')&&!document.querySelector('.ov.show')&&!onBack()){e.preventDefault();if(k==='y'||e.shiftKey)redo();else undo();return}
 if(t.id==='ovc'&&(k==='enter'||k===' ')){e.preventDefault();A.cleanx();return}
 /* hold SPACE or ENTER on the half-moon key to peek */
 if(t.id==='ab'&&(k==='enter'||k===' ')){e.preventDefault();if(!e.repeat){peek=true;paint()}return}
 /* the collage: arrows move the chosen photo, + and - size it, SHIFT goes further */
 if(t.id==='scr'&&mixHands()&&!mxCut){const d=e.shiftKey?40:10,m={arrowleft:[-d,0,1],arrowright:[d,0,1],arrowup:[0,-d,1],arrowdown:[0,d,1],'+':[0,0,1.08],'=':[0,0,1.08],'-':[0,0,1/1.08],_:[0,0,1/1.08]}[k];if(!m)return;e.preventDefault();mixMove(...m);clearTimeout(mxT);mxT=setTimeout(()=>{commit();renderPanel()},400)}});
const unPeek=()=>{if(peek){peek=false;paint()}};
$('#ab').addEventListener('keyup',unPeek);$('#ab').addEventListener('blur',unPeek);

/* ================= BIG: the easy-to-read mode. Its sizes and colors are in styles.css ================= */
function setBig(){document.documentElement.classList.toggle('big',!!S.big)}
