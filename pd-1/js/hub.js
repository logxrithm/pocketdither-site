/* PocketDither PD-1: The hub. The ⋯ key turns the device over: news, switches, reset hatch, and
   the manual, which slides up out of its pocket. The words are in data.js. */

/* ================= turning over ================= */
const dev=$('#dev'),onBack=()=>dev.classList.contains('back')||dev.classList.contains('menu');
let turning=false;
function side(back){dev.classList.remove('menu');dev.classList.toggle('back',back);mHold(back);if(back){backHTML();$('#bk').scrollTop=0}else setTimeout(fit,0);go($(back?'#bk [data-a=front]':'#bH'))}
function turn(back){if(turning)return;if(calm()){side(back);return}
 turning=true;snd('tick');dev.style.transition='transform .17s ease-in';dev.style.transform='perspective(1100px) rotateY(88deg)';
 setTimeout(()=>{side(back);dev.style.transition='none';dev.style.transform='perspective(1100px) rotateY(-88deg)';void dev.offsetWidth;dev.style.transition='transform .22s ease-out';dev.style.transform='perspective(1100px) rotateY(0deg)';
  setTimeout(()=>{dev.style.transition=dev.style.transform='';turning=false;snd('snap')},230)},175)}
function openHub(){recOff();hide();turn(true);S.seen=NOTICE.id;save();$('#bH').style.color=''}
/* front side up again, from the back or the manual */
function home(){if(onBack())turn(false)}

/* ================= the back ================= */
const SETS=[['snd','SOUND'],['hap','BUZZ'],['info','INFO'],['big','BIG','Big: bigger words and keys, stronger colors']];
const trans=()=>'TRANSMISSION '+String(NOTICE.id).padStart(3,'0');
function backHTML(){$('#bk').innerHTML=`<div class="bh"><b>PD-1</b>${FORM?'<button class="k sm" data-a="feedback">FEEDBACK</button>':''}<button class="k sm" data-a="front">FLIP OVER</button></div>
 <button class="memo" data-a="man" data-v="NEWS"><div></div><small>Tap to read it all</small></button>
 <div class="duo"><div class="dip">${SETS.map(([k,n,say=n])=>`<button class="dp${S[k]?' on':''}" data-a="dip" data-v="${k}" aria-pressed="${!!S[k]}" aria-label="${say}"><i></i>${n}<small>${S[k]?'ON':'OFF'}</small></button>`).join('')}</div>
 <div class="plate"><div><b>${Object.values(ALG).flat().length} STYLES</b><br>${Object.keys(CARTS).length} cartridges<br>${SQZ.length} pads, ${AUTO.length} moves<br>${S.saved.length} of 8 looks kept</div><u></u></div></div>
 <div class="pocket"><button class="pp" data-a="man" data-v="START">START<small>first steps</small></button><button class="pp" data-a="man" data-v="KEYS">KEYS<small>what's what</small></button><button class="pp" data-a="man" data-v="TRY">TRY<small>${RECIPES.length} looks</small></button><div class="lip">MANUAL</div></div>
 <div class="bay" id="bay"><div class="in"><button class="k" data-a="rall">RESET APP</button></div><button class="door" data-a="door" aria-label="Reset hatch" aria-expanded="false"><span>RESET HATCH<small>Only for starting all over</small></span></button></div>
 ${LINK_HOME?`<a class="abt" href="${ABOUT}" target="_blank" rel="noopener" aria-label="About PD-1. Opens a web page">ABOUT</a>`:''}`;fitNote()}
/* no internet: say so instead of opening a broken page */
function aboutTap(e){const a=e.target.closest('.abt');if(!a)return;if(navigator.onLine!==false){snd('tick');return}e.preventDefault();a.textContent='NO INTERNET';say('No internet right now');setTimeout(()=>{a.textContent='ABOUT'},1800)}
$('#bk').addEventListener('click',aboutTap);
/* only whole lines go on the note, so nothing is ever cut in half */
function fitNote(){const el=$('.memo>div');if(!el||!el.clientHeight)return;el.innerHTML='';
 for(const h of [`<b>${trans()}</b>`,...NOTICE.text.split('\n').map(t=>`<p>${esc(t)}</p>`),"<b>WHAT'S NEW</b>",...CHANGELOG.map(t=>`<p>· ${esc(t)}</p>`)]){el.insertAdjacentHTML('beforeend',h);if(el.scrollHeight>el.clientHeight+1){el.lastChild.remove();break}}
 const l=el.lastChild;if(l&&l.tagName==='B'&&l!==el.firstChild)l.remove()}
new ResizeObserver(()=>{if(dev.classList.contains('back'))fitNote()}).observe($('#bk'));
if(document.fonts)document.fonts.ready.then(fitNote);
/* the switches. The ? key and the sound key on the front do the same thing */
function dip(k,el){S[k]=!S[k];save();if(k==='snd'&&S.snd){unlock();setTimeout(()=>snd('snap'),60)}else snd('snap');if(k==='info'&&!S.info)$('#ib').classList.remove('show');if(k==='big'){setBig();fitNote()}renderPanel();el.classList.toggle('on',S[k]);el.setAttribute('aria-pressed',S[k]);el.querySelector('small').textContent=S[k]?'ON':'OFF'}
function door(){const o=$('#bay').classList.toggle('open');$('.door').setAttribute('aria-expanded',o);snd('snap')}

/* ================= the manual ================= */
let mOpen='';
const canShow=n=>n==='CART'||n==='EXPORT'||n==='SWITCHES'||TABS.some(t=>t[0]===n);
const MAN={
 NEWS:()=>`<h4>${trans()}</h4>${NOTICE.text.split('\n').map(t=>`<p>${esc(t)}</p>`).join('')}<h4>WHAT'S NEW</h4><ul>${CHANGELOG.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>`,
 START:()=>`<h4>FIRST STEPS</h4>${STEPS.map(([n,t])=>`<div class="stp"><b>${n}</b><span>${esc(t)}</span></div>`).join('')}${homeHow()}`,
 KEYS:()=>`<h4>WHAT'S WHAT</h4>${CONTROLS.map(([n,t])=>`<button class="mr${mOpen===n?' hi':''}" data-a="mopen" data-v="${n}" aria-expanded="${mOpen===n}">${n}<em></em>${mOpen===n?'−':'+'}</button>${mOpen===n?`<div class="mx"><p>${esc(t)}</p>${canShow(n)?`<button data-a="showme" data-v="${n}">SHOW ME</button>`:''}</div>`:''}`).join('')}`,
 TRY:()=>`<h4>TRY A LOOK</h4><p>Tap one and it goes straight onto your photo. UNDO brings your old look back.</p><div class="try">${RECIPES.map(([n,d],i)=>`<button class="tc" data-a="recipe" data-v="${i}"><canvas data-rc="${i}" width="96" height="60"></canvas><b>${n}</b><small>${d}</small></button>`).join('')}</div><h4>TIPS</h4><ul>${TIPS.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`
};
function openMan(p,keep){const o=$('.rb'),y=keep&&o?o.scrollTop:0,mn=$('#mn'),up=dev.classList.contains('back');dev.classList.remove('back');dev.classList.add('menu');mn.classList.toggle('up',up);
 keepPlace(mn,()=>{mn.innerHTML=`<div class="rf"><div class="rs"><div class="rb" tabindex="0" role="region" aria-label="Manual, ${p}">${MAN[p]()}</div></div></div><div class="soft">${Object.keys(MAN).map(n=>`<button class="k${n===p?' sel':''}" data-a="man" data-v="${n}">${n}</button>`).join('')}<button class="k" data-a="manx">BACK</button></div>`});names(mn);if(!mn.contains(document.activeElement))go($('.rb'));$('.rb').scrollTop=y;if(p==='TRY')drawTries()}
const closeMan=()=>{side(true);snd('tick')};
function keyOpen(n){mOpen=mOpen===n?'':n;openMan('KEYS',true);const el=$('.mr.hi+.mx');if(el)el.scrollIntoView({block:'nearest'})}
function showMe(n){if(n==='SWITCHES'){closeMan();return}home();if(n==='CART'||n==='EXPORT'){setTimeout(n==='CART'?openCarts:A.export,calm()?0:420);return}A.tab(n);if(S.info)setTimeout(()=>showInfo(n+' · '+TABI[n]),420)}

/* TRY: a clean look plus the recipe's changes */
const lookOf=r=>{const d=DEF();return{cat:r.cat,algo:r.algo,v:{...d.v,...r.v},inv:d.inv,serp:d.serp,dir:r.dir||d.dir,tcol:r.tcol||d.tcol,word:r.word||S.word,pal:[...PALS[r.pal].c],palK:r.pal,sq:(r.sq||[]).map((z,s)=>({...z,s})),mo:cleanMo(r.mo)}};
const recipe=i=>lookOf(RECIPES[i][2]);
function useRecipe(i){home();pushHist(look());applyL(recipe(i));S.tab=S.mo.on?'LOOP':'ALGO';commit();renderPanel();req();snd('conf');toast('TRYING\n'+RECIPES[i][0])}
let rcT=0;
function drawTries(){clearTimeout(rcT);const s=mixPic();if(!s)return;const cr=crop(s,1.6),q=[...document.querySelectorAll('[data-rc]')];
 const one=()=>{const el=q.shift();if(!el||!el.isConnected)return;const L=recipe(+el.dataset.rc),txt=L.cat==='TXT';if(!txt)L.v.px=1;const c=render(cr,L,txt?230:110);if(txt)el.style.imageRendering='auto';el.width=c.width;el.height=c.height;el.getContext('2d').drawImage(c,0,0);rcT=setTimeout(one,0)};one()}
