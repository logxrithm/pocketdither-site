/* PocketDither PD-1: Tabs, panels, sliders, cartridges, export, button actions and startup.
   Loads last: it starts the app. */

/* ================= UI build ================= */
const TABS=[['TAPE'],['ALGO','algo'],['TONE','tone'],['PAL','pal'],['FX','fx'],['SQZ','sqz'],['LOOP'],['RND']];
function buildTabs(){keepPlace($('#tabs'),()=>{$('#tabs').innerHTML=TABS.map(([t,lk])=>`<button class="k tb${S.tab===t?' on':''}"${S.tab===t?' aria-current="true"':''} aria-label="${TABSAY[t]}${lk&&S.locks[lk]?', locked':''}${t==='LOOP'&&S.mo.on?', playing':''}" data-a="tab" data-v="${t}" data-i="${t}|${TABI[t]}"><span class="ind">${t==='RND'?IC.dice10:t==='LOOP'&&S.mo.on?IC.play:lk&&S.locks[lk]?IC.lock:'<span class="dot"></span>'}</span>${t}</button>`).join('')})}
const fmt=(k,v)=>k==='gam'?(+v).toFixed(1):(k==='bri'||k==='con')?(v>0?'+':'')+v:v+PM[k].u;
const getV=k=>k==='int'?S.int:k==='mxa'?S.mix.amt[S.mix.m]:k==='mxz'?clamp(Math.round(mixSpot(mixSel())[2]*100),30,300):S.v[k];
const setV=(k,v)=>{if(k==='int')S.int=v;else if(k==='mxa'){S.mix.amt[S.mix.m]=v;mixTouch()}else if(k==='mxz'){const t=mixSpot(mixSel());S.mix.t[S.mix.m+mixSel()]=[t[0],t[1],v/100];mixTouch()}else S.v[k]=v};
function sl(k){const p=PM[k];return `<div class="row" data-i="${p.n}|${INFO[k]||''}"><span class="lb">${p.n}</span><div class="sl" data-k="${k}" tabindex="0" role="slider" aria-label="${p.n}" aria-valuemin="${p.min}" aria-valuemax="${p.max}"><i class="slot"></i><i class="fill"></i><i class="tks">${'<b></b>'.repeat(11)}</i>${k==='int'?'<i class="ends"><b>SUBTLE</b><b>WILD</b></i>':''}<i class="cap"></i></div><output class="lcd" id="o_${k}"></output></div>`}
function setSl(el){const k=el.dataset.k,p=PM[k],v=getV(k),t=(v-p.min)/(p.max-p.min);el.querySelector('.cap').style.left=t*100+'%';const fl=el.querySelector('.fill');if(p.min<0){fl.style.left=Math.min(t,.5)*100+'%';fl.style.width=Math.abs(t-.5)*100+'%'}else{fl.style.left='0';fl.style.width=t*100+'%'}el.setAttribute('aria-valuenow',v);el.setAttribute('aria-valuetext',fmt(k,v));const o=document.getElementById('o_'+k);if(o){o.textContent=fmt(k,v);o.classList.toggle('df',v===p.def)}}
const sync=()=>document.querySelectorAll('.sl').forEach(setSl);
const tg=(a,on,label,info)=>`<div class="row" data-i="${label}|${info}"><span class="lb">${label}</span><span></span><button class="sw${on?' on':''}" data-a="${a}" aria-label="${label}" aria-pressed="${on}"><i></i></button></div>`;
const palKey=k=>`<button class="k pk${S.palK===k?' sel':''}" data-a="pal" data-v="${k}" data-i="${PALS[k].n}|Use this palette."><span class="strip">${PALS[k].c.map(c=>`<i style="background:${c}"></i>`).join('')}</span>${PALS[k].n}</button>`;
/* saved palettes: SAVE keeps the current colors, tap × twice to remove one */
const palOf=k=>PALS[k]?PALS[k].c:(S.pals.find(p=>p.k===k)||{c:S.pal}).c;
const sameC=(a,b)=>a.join().toLowerCase()===b.join().toLowerCase();
const mineKey=({k,c})=>{const n='MINE '+k.slice(1);return `<div class="mp${S.palK===k&&sameC(c,S.pal)?' sel':''}"><button class="k pk" data-a="pal" data-v="${k}" data-i="${n}|Your own colors. Tap to use them."><span class="strip">${c.map(z=>`<i style="background:${z}"></i>`).join('')}</span>${n}</button><button class="mpx" data-a="paldel" data-v="${k}" aria-label="Remove ${n}" data-i="REMOVE|Tap twice to throw this palette away.">×</button></div>`};
function palSave(){const had=[...S.pals.map(p=>[p.k,p.c]),...Object.entries(PALS).map(([k,p])=>[k,p.c])].find(p=>sameC(p[1],S.pal));let k;
 if(had){k=had[0];toast('ALREADY\nSAVED')}else{if(S.pals.length>=PMAX){toast(PMAX+' SAVED\nMAX');return}let n=1;while(S.pals.some(p=>+p.k.slice(1)===n))n++;k='M'+String(n).padStart(2,'0');S.pals.unshift({k,c:[...S.pal]});snd('conf');toast('SAVED\nMINE '+k.slice(1))}
 S.palK=k;last=snap();save();renderPanel();showPal()}
/* slide the panel so the chosen palette is in view */
function showPal(){const pn=$('#pn'),el=pn.querySelector('.mp.sel,.pk.sel');if(el)pn.scrollTo({top:pn.scrollTop+el.getBoundingClientRect().top-pn.getBoundingClientRect().top-(pn.clientHeight-el.offsetHeight)/2,behavior:calm()?'auto':'smooth'})}
let delK='',delT=0;
function palDel(k,el){clearTimeout(delT);if(delK!==k){document.querySelectorAll('.mpx.sure').forEach(b=>b.classList.remove('sure'));delK=k;el.classList.add('sure');toast('TAP × AGAIN\nTO REMOVE');delT=setTimeout(()=>{delK='';el.classList.remove('sure')},2200);return}
 delK='';S.pals=S.pals.filter(p=>p.k!==k);if(S.palK===k){S.palK='CST';last=snap()}save();snd('snap');toast('REMOVED');renderPanel()}
const P_={
 TAPE:()=>`<div class="hr"><span class="st">TAPE · ${tape.length}/12</span><button class="k sm" data-a="rlook" data-i="RESET LOOK|Back to this cartridge's own look. Your photos stay. UNDO brings yours back.">RESET LOOK</button></div><div class="kr"><button class="k" data-a="load" data-i="LOAD|Pick photos from your phone. Up to 12.">+ LOAD</button><button class="k${mixOn()?' sel':''}" data-a="mix" aria-pressed="${mixOn()}" data-i="COLLAGE|Puts up to 4 photos in one picture.">COLLAGE</button></div>${mixOn()?mixPanel():''}
 <div class="thumbs${mixOn()?' line':''}">${tape.map((t,i)=>{const mx=mixOn(),at=mx?mixIds().indexOf(t.id):-1;return `<div class="th${(mx?t.id===mixSel():i===act)?' sel':''}${mx&&at<0?' out':''}"><button class="pick" data-a="pick" data-v="${i}" aria-label="Photo ${i+1}, ${esc(t.name)}${mx?(at<0?', not in the collage':', number '+(at+1)+' in the collage'):''}" data-i="${mx?'COLLAGE|Tap a photo to put it in, or to choose it.':'TAPE|Tap a photo to work on it.'}"><img src="${t.th}" alt=""></button><span class="no">${mx?(at<0?'+':at+1):String(i+1).padStart(2,'0')}</span>${tape.length>1?`<button class="x" data-a="rm" data-v="${i}" aria-label="Remove photo ${i+1}" data-i="REMOVE|Takes this photo off the tape.">×</button>`:''}</div>`}).join('')}</div>
 ${mixOn()?mixKeys()+demoRow():demoRow()}`,
 ALGO:()=>`<div class="cats">${Object.keys(ALG).map(c=>`<button class="k sm${S.cat===c?' sel':''}" data-a="cat" data-v="${c}" data-i="${c}|${INFO['c'+c]}">${c}</button>`).join('')}</div>
 <div class="cards">${ALG[S.cat].map(([c,nm])=>`<button class="cd${S.algo===c?' sel':''}" data-a="algo" data-v="${c}" data-i="${nm}|${INFO['c'+S.cat]}"><canvas id="pv_${c}" width="64" height="36"></canvas><span>${nm}</span></button>`).join('')}</div>
 <div class="dv">PARAMS</div>${PRM[S.cat].filter(p=>!(NOKNOB[S.algo]||[]).includes(p[0])).map(p=>sl(p[0])).join('')}${S.cat==='DIFF'?tg('serp',S.serp,'SERPENTINE','Scans back and forth for a smoother texture.'):''}
 ${S.cat==='GLT'&&(S.algo==='PXS'||S.algo==='RSH')?`<div class="row" data-i="DIRECTION|Which way the glitch runs."><span class="lb">DIRECTION</span><div class="kr span"><button class="k sm${S.dir==='H'?' sel':''}" data-a="dir" data-v="H">HORZ</button><button class="k sm${S.dir==='V'?' sel':''}" data-a="dir" data-v="V">VERT</button></div></div>`:''}
 ${S.cat==='TXT'?`<div class="row" data-i="COLOR|2 COLOR = darkest on lightest. FULL = letters use the whole palette."><span class="lb">COLOR</span><div class="kr span"><button class="k sm${S.tcol==='2C'?' sel':''}" data-a="tcol" data-v="2C">2 COLOR</button><button class="k sm${S.tcol==='FULL'?' sel':''}" data-a="tcol" data-v="FULL">FULL PAL</button></div></div>`:''}
 ${S.cat==='TXT'&&S.algo==='TXT'?`<div class="row" data-i="WORD|Your word, repeated across the picture."><span class="lb">WORD</span><input class="word span" id="word" maxlength="16" value="${esc(S.word)}" aria-label="Your word" autocomplete="off"></div>`:''}`,
 TONE:()=>TONE.map(t=>sl(t[0])).join('')+tg('inv',S.inv,'INVERT','Swaps light and dark.'),
 PAL:()=>{const pk=CARTS[S.cart].pk;return `<div class="dv first">CURRENT · ${S.pal.length} COLORS</div>
 <div class="sws">${S.pal.map((c,i)=>`<div class="swc"><button class="swb" style="background:${esc(c)}" data-a="sw" data-v="${i}" aria-label="Edit color ${esc(c)}" data-i="CRAYON|Tap to change this color."></button><small>${esc(c.slice(1).toUpperCase())}</small></div>`).join('')}${S.pal.length<8?'<button class="k sq2" data-a="swadd" aria-label="Add color" data-i="ADD|Adds another crayon.">+</button>':''}${S.pal.length>2?'<button class="k sq2" data-a="swdel" aria-label="Remove last color" data-i="REMOVE|Takes away the last crayon.">−</button>':''}</div>
 <div class="kr" style="margin-top:10px"><button class="k" data-a="fromimg" data-i="FROM IMAGE|Steals 4 colors from your photo.">FROM IMAGE</button><button class="k" data-a="palsave" data-i="SAVE|Keeps these colors under YOURS, at the bottom.">+ SAVE</button></div>
 <div class="dv">CARTRIDGE · ${S.cart}</div><div class="pals">${pk.map(palKey).join('')}</div><div class="dv">LIBRARY</div><div class="pals">${LIB.filter(k=>!pk.includes(k)).map(palKey).join('')}</div><div class="dv" data-i="YOURS|Colors you saved. SHUFFLE can pick them too.">YOURS${S.pals.length?` · ${S.pals.length}/${PMAX}`:''}</div>${S.pals.length?`<div class="pals">${S.pals.map(mineKey).join('')}</div>`:'<span class="dimt">+ SAVE KEEPS COLORS HERE</span>'}`},
 FX:()=>`<div class="dv first">PRE · BEFORE THE DOTS</div>${sl('grain')}<div class="dv">POST · AFTER THE DOTS</div>${sl('chroma')}${sl('scan')}`,
 SQZ:()=>`<div class="hr keys"><button class="k sm rk" id="sqrec" data-a="rec" data-i="REC|Records what you play on the pads into a loop, lap after lap. Tap again to stop."><i></i>REC</button><button class="k sm" id="sqoff" data-a="sqoff" data-i="LET GO|Lets go of every locked pad, and wipes what you recorded.">LET GO</button><button class="k sm" id="sqlock" data-a="sqlock" data-i="LOCK|While this is on, pads stay on when you let go. Tap a locked pad to let it go.">${IC.lock} LOCK</button></div><div class="pads">${SQZ.map(([k,d])=>`<button class="cd pad" data-k="${k}" data-i="${k}|${d} Hold it, slide up for harder."><canvas id="sq_${k}" width="96" height="48"></canvas><span>${k}</span></button>`).join('')}</div>`,
 LOOP:()=>`<div class="hr keys"><button class="k sm rk" data-a="rec" data-i="REC|Takes you to the pads and records what you play. Tap again to stop."><i></i>REC PADS</button><button class="k sm${S.mo.on?' sel':''}" data-a="loop" aria-pressed="${S.mo.on}" data-i="PLAY|Starts and stops the loop. Stopped = a normal still picture.">${IC.play} PLAY</button></div>
 <div class="k3">${AUTO.map(([k,d])=>`<button class="k${S.mo.auto[k]?' sel':''}" data-a="auto" data-v="${k}" aria-pressed="${!!S.mo.auto[k]}" data-i="${k}|${d}">${k}</button>`).join('')}</div>
 ${sl('mamt')}<div class="row" data-i="LENGTH|How long one lap takes. Recorded moves stretch to fit."><span class="lb">LENGTH</span><div class="kr span">${[1,2,4].map(n=>`<button class="k sm${S.mo.len===n?' sel':''}" data-a="llen" data-v="${n}">${n} SEC</button>`).join('')}</div></div>
 <div class="dv" data-i="RECORDED|Pads you played into the loop. Tap × to remove one.">RECORDED</div>${Object.keys(S.mo.ln).length?`<div class="saved">${Object.keys(S.mo.ln).map(k=>`<span class="chip"><button data-a="tab" data-v="SQZ">${k}</button><button data-a="lnx" data-v="${k}" aria-label="Remove ${k}">×</button></span>`).join('')}</div>`:'<span class="dimt">REC, THEN PLAY SOME PADS</span>'}`,
 RND:()=>`<div class="rr"><button class="k ac big" data-a="shuffle" data-i="SHUFFLE|Rolls the dice for a new look. Locked parts stay put.">${IC.dice} SHUFFLE</button><span class="lb">GUARD</span><button class="sw${S.guard?' on':''}" data-a="guard" aria-label="Guard" aria-pressed="${S.guard}" data-i="GUARD|Keeps shuffles looking good. Turn it off for pure chaos."><i></i></button></div>${mixOn()?mixWho():''}${sl('int')}
 <div class="dv" data-i="LOCKS|Locked parts stay the same when you shuffle.">LOCKS</div><div class="k4">${['algo','tone','pal','fx'].map(k=>`<button class="k sm${S.locks[k]?' sel':''}" data-a="lock" data-v="${k}" data-i="LOCK ${k.toUpperCase()}|Locked parts stay the same when you shuffle.">${S.locks[k]?IC.lock:''}${k.toUpperCase()}</button>`).join('')}</div>
 <div class="dv" data-i="HISTORY|Your last looks. Tap one to go back.">HISTORY</div>${S.hist.length?`<div class="hist">${S.hist.map((hh,i)=>`<button class="hs" data-a="hist" data-v="${i}" aria-label="Restore look ${i+1}" data-i="HISTORY|Tap to go back to this look."><canvas id="hs_${i}" width="48" height="36"></canvas></button>`).join('')}</div>`:'<span class="dimt">SHUFFLE TO FILL THIS UP</span>'}
 <div class="dv" data-i="SAVED|Looks you kept. Tap to apply.">SAVED</div><div class="saved"><button class="k sm" data-a="save" data-i="SAVE|Keeps this look so you can use it again.">+ SAVE LOOK</button>${S.saved.map((s,i)=>`<span class="chip"><button data-a="sv" data-v="${i}">${esc(s.n)}</button><button data-a="svdel" data-v="${i}" aria-label="Delete ${esc(s.n)}">×</button></span>`).join('')}</div>`
};
let lastTab='';
function renderPanel(){const pn=$('#pn'),ln=pn.querySelector('.line'),lx=ln?ln.scrollLeft:0,mh=mixOn()&&S.tab==='TAPE';document.body.classList.toggle('mixing',mh);$('#lw').dataset.i=mh?(mxCut?'CUT|Draw around the part you want, then lift your finger.':'COLLAGE|Drag a photo to move it. Pinch to make it bigger or smaller.'):'SCREEN|Your dithered picture. Hold the half-moon key to peek at the original.';if(mh){scr.tabIndex=0;scr.setAttribute('role','application');scr.setAttribute('aria-label','Collage. Arrow keys move the chosen photo, plus and minus change its size.')}else{scr.removeAttribute('tabindex');scr.setAttribute('role','img')}keepPlace(pn,()=>{pn.innerHTML=P_[S.tab]()});if(lx){const l=pn.querySelector('.line');if(l)l.scrollLeft=lx}if(lastTab!==S.tab){pn.scrollTop=0;lastTab=S.tab}sync();buildTabs();sqShow();$('#cartCode').textContent=S.cart;$('#bS').classList.toggle('on',S.snd);$('#bI').classList.toggle('on',S.info);names(dev);prevQ()}

/* ================= sliders ================= */
/* keyT: a run of arrow presses is one step for UNDO */
let keyT=0,drag=null,lastTap={k:'',t:0};
function valAt(el,cx){const p=PM[el.dataset.k],r=el.getBoundingClientRect(),t=clamp((cx-r.left)/r.width,0,1);let v=p.min+t*(p.max-p.min);v=Math.round(v/p.st)*p.st;return +v.toFixed(2)}
function setFrom(el,v){const k=el.dataset.k;if(getV(k)===v)return;setV(k,v);setSl(el);snd('tick');if(k!=='int')req()}
document.addEventListener('pointerdown',e=>{const el=e.target.closest('.sl');if(!el)return;drag={el,x:e.clientX,y:e.clientY,id:e.pointerId,on:false}},true);
document.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;if(!drag.on){if(Math.abs(e.clientX-drag.x)>6&&Math.abs(e.clientX-drag.x)>Math.abs(e.clientY-drag.y)){drag.on=true;try{drag.el.setPointerCapture(e.pointerId)}catch(_){}}else return}setFrom(drag.el,valAt(drag.el,e.clientX))});
document.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;const k=d.el.dataset.k;if(d.on){commit();if(k==='mxz')renderPanel();return}const now=performance.now();if(lastTap.k===k&&now-lastTap.t<320){setFrom(d.el,PM[k].def);snd('snap');lastTap={k:'',t:0}}else{setFrom(d.el,valAt(d.el,e.clientX));lastTap={k,t:now}}if(k==='int')save();else commit();if(k==='mxz')renderPanel()});
document.addEventListener('pointercancel',()=>{drag=null});
document.addEventListener('keydown',e=>{const el=e.target.closest&&e.target.closest('.sl');if(!el)return;const p=PM[el.dataset.k],d=e.key==='ArrowRight'||e.key==='ArrowUp'?1:e.key==='ArrowLeft'||e.key==='ArrowDown'?-1:e.key==='PageUp'?10:e.key==='PageDown'?-10:0,to=e.key==='Home'?p.min:e.key==='End'?p.max:e.key==='Delete'||e.key==='Backspace'?p.def:d?getV(el.dataset.k)+d*p.st:null;if(to===null)return;e.preventDefault();setFrom(el,+clamp(to,p.min,p.max).toFixed(2));clearTimeout(keyT);keyT=setTimeout(commit,350)});

/* ================= cartridges ================= */
function applyTheme(){setBig();document.documentElement.dataset.cart=S.cart;$('#cartCode').textContent=S.cart}
function openCarts(){$('#carts').innerHTML=Object.entries(CARTS).map(([c,o])=>`<button class="cc${S.cart===c?' in':''}" data-a="insert" data-v="${c}"><b>${o.n}</b><span class="cd2">${c}</span><span class="strip">${o.sw.map(s=>`<i style="background:${s}"></i>`).join('')}</span><p>${o.d}</p><em>${S.cart===c?'INSERTED':'TAP TO INSERT'}</em></button>`).join('');names($('#carts'));show('#ovk')}
let swapT=0;
function insert(c){clearTimeout(swapT);hide();const b=$('#cartBtn');b.classList.remove('in');b.classList.add('out');snd('tick');swapT=setTimeout(()=>{b.classList.remove('out');b.classList.add('in');setTimeout(()=>b.classList.remove('in'),260);loadCart(c)},170)}
function loadCart(c){const o=CARTS[c],was=CARTS[S.cart].look.px;pushHist(look());S.cart=c;/* HOME 16 brings bigger dots, and takes them along when it leaves */if(o.look.px)S.v.px=o.look.px;else if(was===S.v.px)S.v.px=PM.px.def;S.cat=o.look.cat;S.algo=o.look.algo;S.pal=[...PALS[o.look.pal].c];S.palK=o.look.pal;['grain','chroma','scan'].forEach(k=>S.v[k]=0);Object.assign(S.v,o.look.fx||{});applyTheme();commit();renderPanel();req();setTimeout(()=>snd('snap'),150);setTimeout(()=>snd('conf'),460);
 turnLocks()}
function turnLocks(){document.querySelectorAll('.fs').forEach((f,i)=>{setTimeout(()=>{const r=parseFloat(f.style.getPropertyValue('--r'))||0;f.style.setProperty('--r',(r+90)+'deg');snd('tick')},220+i*45)})}
/* GUARD drives the corner locks: off = loose and crooked, on = snapped straight */
function setLocks(anim){document.querySelectorAll('.fs').forEach((f,i)=>{const go=()=>f.classList.toggle('loose',!S.guard);if(anim)setTimeout(()=>{go();snd('tick')},i*45);else go()});if(anim&&S.guard)setTimeout(()=>snd('snap'),200)}

/* ================= export ================= */
let DL=null,xBlob=null,xURL='';
try{const u=window.claude&&window.claude.use;if(u)window.claude.use('downloads').then(d=>{DL=d}).catch(()=>{})}catch(e){}
/* export sizes: name, saved value, target for the longest side. Always a whole-number multiple so pixels stay square */
const SC=[['NATIVE',0,0],['1080P',1,1920],['2K',2,2560],['4K',4,3840]];
function outSize(sc,wk=lastOut){const s=src();if(!s||!wk)return[0,0];const long=Math.max(wk.width,wk.height),to=(SC.find(z=>z[1]===sc)||SC[0])[2];let k=Math.max(1,Math.round(to/long));while(k>1&&long*k>4096)k--;return[wk.width*k,wk.height*k]}
/* what EXPORT makes. GIF and VIDEO only show up when the loop is playing */
const KINDS={PNG:['PICTURE','png','image/png'],GIF:['GIF','gif','image/gif'],MP4:['VIDEO','mp4','video/mp4']};
let xKind='PNG';
const xOpen=()=>$('#ovx').classList.contains('show')||$('#ovc').classList.contains('show');
const HINT={PNG:'Tap SAVE. If nothing saves where you are, press and hold the image, or use CLEAN VIEW and take a screenshot.',GIF:'Loops by itself. Best for chats and websites.',MP4:'The one most social apps want. Short loops repeat so it lasts at least 6 seconds.'};
function openExport(){if(!src())return;recOff();if(S.tab==='SQZ')sqShow();if(mLive())mHold(true);else{xKind='PNG';draw()}$('#scales').innerHTML=SC.map(([n,v])=>`<button class="k sm${S.scale===v?' sel':''}" data-a="scale" data-v="${v}">${n}</button>`).join('');names($('#ovx'));show('#ovx');setKind(xKind)}
function setKind(k){xKind=k;$('#kinds').innerHTML=Object.entries(KINDS).map(([v,[n]])=>`<button class="k sm${v===k?' sel':''}" data-a="kind" data-v="${v}">${n}</button>`).join('');$('#kindr').hidden=!mLive();$('#scaler').hidden=k!=='PNG';$('#dlBtn').textContent='SAVE '+(k==='MP4'?'VIDEO':k);$('#cvBtn').hidden=k==='MP4';names($('#kindr'));XM(HINT[k]);buildOut()}
/* the picture to save: what's on screen, or this frame of the loop at full detail */
async function shot(){if(!mLive()){await whenDrawn();return lastOut}while(job)await new Promise(r=>setTimeout(r,20));const s=src(),[w]=sizeFor(s,{v:S.v});job=s;return new Promise(r=>frameBg(s,mLook(mAt()),w,f=>{job=null;if(again){again=false;draw()}settle();r(mCanvas(f))}))}
const fmtB=n=>n>1048576?(n/1048576).toFixed(1)+'MB':Math.round(n/1024)+'KB';
/* xId: only the newest request counts, and SAVE waits for it */
let xId=0;
async function buildOut(){const id=++xId,k=xKind,im=$('#xi'),vd=$('#xv'),ok=()=>id===xId&&xOpen();xBlob=null;$('#dlBtn').disabled=true;if(k!=='PNG'){im.removeAttribute('src');vd.removeAttribute('src')}busy(true);
 const done=(b,txt)=>{if(id!==xId)return;xBlob=b;$('#dlBtn').disabled=false;if(xURL)URL.revokeObjectURL(xURL);xURL=URL.createObjectURL(b);const v=k==='MP4';im.hidden=v;vd.hidden=!v;if(v){vd.src=xURL;vd.controls=calm();if(!calm())vd.play().catch(()=>{})}else{vd.pause();im.src=xURL}$('#sz').textContent=txt+' · ~'+fmtB(b.size);say(KINDS[k][0]+' ready to save')};
 try{if(k==='PNG'){const wk=await shot();if(id!==xId)return;const[w,h]=outSize(S.scale,wk);if(!w)return;$('#sz').textContent=`${w}×${h} · PNG`;const c=mk(w,h),x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(wk,0,0,w,h);const b=await new Promise(r=>c.toBlob(r,'image/png'));if(!b)throw Error('big');done(b,`${w}×${h} · PNG`)}
  else{const say=t=>v=>{if(id===xId)$('#sz').textContent=t+' '+Math.round(v*100)+'%'};say('DRAWING')(0);const fr=await loopFrames(ok,say('DRAWING'));if(!fr)return;const long=Math.max(fr[0].w,fr[0].h),g=k==='GIF',z=Math.max(1,Math.floor((g?800:1920)/long)),b=await(g?makeGIF:makeMP4)(fr,z,ok,say('PACKING'));if(!b||id!==xId)return;const w=fr[0].w*z,h=fr[0].h*z;done(b,g?`${w}×${h} · GIF`:`${w&~1}×${h&~1} · VIDEO`)}}
 catch(e){if(id===xId){$('#sz').textContent='';XM(e.message==='novideo'?"This browser can't make videos. GIF works here.":e.message==='big'?'That size is too big for this device. Try a smaller one.':'That did not work. Try again, or pick another kind.')}}
 finally{if(id===xId)busy(false)}}
const XM=t=>{$('#xmsg').textContent=t};
async function doSave(){if(!xBlob)return;const[,ext,type]=KINDS[xKind],blob=xBlob,fn=`pd1_${S.algo}_${S.palK}_${String(Date.now()).slice(-4)}.${ext}`.toLowerCase(),alt=ext==='mp4'?'Open PD-1 in your browser to save it.':'Press and hold the image, or use CLEAN VIEW.';
 if(DL){try{await DL.save({filename:fn,data:blob});XM('SAVED. Nice one.');snd('conf');return}catch(e){const c=e&&e.code;if(c==='declined'){XM('Save cancelled.');return}if(c==='rate_limited'){XM('One moment, then tap SAVE again.');return}if(c==='host_unavailable'){XM('This app view cannot save files. '+alt);return}}}
 try{const file=new File([blob],fn,{type});if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'PD-1'});XM('Shared.');snd('conf');return}}catch(e){if(e&&e.name==='AbortError')return}
 try{const a=document.createElement('a');a.href=xURL;a.download=fn;document.body.appendChild(a);a.click();a.remove();XM('If no download started: '+alt)}catch(e){XM('Saving is blocked here. '+alt)}}

/* ================= RESET APP: tap twice ================= */
let armed='',armT=0;
function arm(a,el,label){if(armed===a){armed='';clearTimeout(armT);setTimeout(()=>{el.textContent=label},1400);return true}armed=a;el.textContent='TAP AGAIN';clearTimeout(armT);armT=setTimeout(()=>{armed='';el.textContent=label},2200);return false}

/* ================= overlays ================= */
/* a sheet takes over the keyboard while it's open, then hands it back to the key that opened it */
let opener='';
function show(s){if(!document.querySelector('.ov.show'))opener=keySel(document.activeElement);document.querySelectorAll('.ov').forEach(o=>o.classList.remove('show'));$(s).classList.add('show');dev.inert=true;go($(s+' [data-a=close]')||$(s))}
function hide(){const was=document.querySelector('.ov.show');dev.inert=false;mHold(false);$('#xv').pause();document.querySelectorAll('.ov').forEach(o=>o.classList.remove('show'));if(was&&opener)go(document.querySelector(opener))}
document.querySelectorAll('.ov:not(.cv)').forEach(o=>{let down=false;o.addEventListener('pointerdown',e=>{down=e.target===o});o.addEventListener('click',e=>{if(down&&e.target===o)hide();down=false})});

/* ================= actions ================= */
let editIdx=-1;
const A={
 undo,redo,
 info:()=>{S.info=!S.info;if(S.info)showInfo('INFO IS ON · TOUCH ANYTHING TO LEARN IT · TAP ? TO HIDE');else $('#ib').classList.remove('show');save();renderPanel()},
 snd:()=>{S.snd=!S.snd;save();renderPanel();if(S.snd){unlock();setTimeout(()=>snd('tap'),60)}},
 hub:openHub,carts:openCarts,export:()=>{mixCutOff();openExport()},close:hide,
 focus:()=>{document.body.classList.toggle('fo');const on=dev.classList.toggle('fo');$('[data-a=focus]').setAttribute('aria-pressed',on);setTimeout(fit,30)},
 tab:v=>{if(v!=='SQZ')recOff();mixCutOff();S.tab=v;save();renderPanel()},
 cat:v=>{S.cat=v;S.algo=ALG[v][0][0];mixAlgo();commit();renderPanel();req()},
 algo:v=>{S.algo=v;mixAlgo();commit();renderPanel();req()},
 lock:v=>{S.locks[v]=!S.locks[v];save();renderPanel()},
 inv:()=>{S.inv=!S.inv;commit();renderPanel();req()},
 serp:()=>{S.serp=!S.serp;commit();renderPanel();req()},
 dir:v=>{S.dir=v;commit();renderPanel();req()},
 tcol:v=>{S.tcol=v;commit();renderPanel();req()},
 demo:demoPick,showoff:showOff,load:()=>$('#fIn').click(),cam:()=>$('#fCam').click(),
 mix:mixKey,mixmode:mixMode,mixdots:mixDots,mixvary:mixVary,mixshape:mixShape,mixswap:mixSwap,mixcenter:mixCenter,mixout:()=>mixOut(mixSel()),mixwho:mixWhoKey,
 pick:v=>{if(mixOn()){mixPick(tape[+v].id);return}act=+v;renderPanel();req()},
 rm:v=>{v=+v;if(tape.length<2)return;mixCutOff();tape.splice(v,1);mixTouch();if(!mixOn())S.mix.on=false;if(act>=tape.length)act=tape.length-1;else if(act>v)act--;renderPanel();req()},
 palsave:palSave,paldel:palDel,
 pal:v=>{S.pal=[...palOf(v)];S.palK=v;commit();renderPanel();req()},
 sw:v=>{editIdx=+v;const cp=$('#cpick');cp.value=S.pal[editIdx];cp.click()},
 swadd:()=>{const P=S.pal.map(hex2),a=P[0],b=P[P.length-1];S.pal.splice(S.pal.length-1,0,toHex((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2));S.palK='CST';commit();renderPanel();req()},
 swdel:()=>{if(S.pal.length>2){S.pal.pop();S.palK='CST';commit();renderPanel();req()}},
 fromimg:()=>{fromImg();commit();renderPanel();req();snd('snap')},
 loop:loopKey,rec:recKey,auto:autoKey,llen:loopLen,lnx:laneOff,kind:setKind,
 sqoff:sqOff,sqlock:sqLock,shuffle,guard:()=>{S.guard=!S.guard;save();renderPanel();setLocks(true)},
 hist:v=>{const{L,d}=S.hist[+v];pushHist(look());applyL(L);if(d&&mixOn()){S.mix.d=JSON.parse(JSON.stringify(d));mixTouch()}commit();renderPanel();req()},
 save:()=>{const n='LOOK '+String(S.saved.length+1).padStart(2,'0');S.saved.unshift({n,L:look()});S.saved=S.saved.slice(0,8);save();renderPanel();snd('conf');toast('SAVED\n'+n)},
 sv:v=>{applyL(S.saved[+v].L);commit();renderPanel();req()},
 svdel:v=>{S.saved.splice(+v,1);save();renderPanel()},
 insert,scale:v=>{S.scale=+v;save();document.querySelectorAll('#scales .k').forEach(b=>b.classList.toggle('sel',+b.dataset.v===S.scale));names($('#scales'));buildOut()},
 dl:doSave,share:openShare,lkcopy:lkCopy,lksend:lkSend,lkopen:lkOpen,addapp:addApp,feedback:openFeedback,clean:()=>{$('#ci').src=xURL;show('#ovc')},cleanx:()=>show('#ovx'),
 front:home,man:v=>openMan(v),manx:closeMan,mopen:keyOpen,showme:showMe,recipe:v=>useRecipe(+v),dip,door,
 rlook:()=>{/* everything back to normal, then the inserted cartridge's own starting look */const d=DEF(),c=CARTS[S.cart].look,was=look();applyL({cat:c.cat,algo:c.algo,v:{...d.v,...c.fx,px:c.px||d.v.px},inv:d.inv,serp:d.serp,dir:d.dir,tcol:d.tcol,word:d.word,pal:[...PALS[c.pal].c],palK:c.pal,sq:[],mo:MO0()});if(JSON.stringify(look())!==JSON.stringify(was)){pushHist(was);snd('snap')}commit();renderPanel();req();toast('LOOK RESET\nUNDO = BACK')},
 rall:(v,el)=>{if(!arm('rall',el,'RESET APP'))return;try{localStorage.removeItem('pd1')}catch(e){}mRec=false;S=DEF();U=[];R=[];last=snap();applyTheme();setLocks();hide();home();renderPanel();req();updUndo();toast('RESET')}
};
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a;if(A[a]){e.stopPropagation();A[a](el.dataset.v,el)}});
document.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b&&!b.disabled)snd('tap');if(S.info){const el=e.target.closest('[data-i]');if(el&&el.dataset.i){const p=el.dataset.i.split('|');showInfo(p[0]+' · '+(p[1]||''))}}},true);
$('#fIn').addEventListener('change',e=>{if(e.target.files.length)loadFiles([...e.target.files]);e.target.value=''});
$('#fCam').addEventListener('change',e=>{if(e.target.files.length)loadFiles([...e.target.files]);e.target.value=''});
$('#cpick').addEventListener('input',e=>{if(editIdx<0)return;S.pal[editIdx]=e.target.value;S.palK='CST';req();const b=document.querySelectorAll('.swb')[editIdx];if(b)b.style.background=e.target.value});
$('#cpick').addEventListener('change',()=>{commit();renderPanel()});
document.addEventListener('input',e=>{if(e.target.id==='word'){S.word=e.target.value;req()}});
document.addEventListener('change',e=>{if(e.target.id==='word')commit()});
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(document.querySelector('.ov.show'))hide();else if(dev.classList.contains('menu'))closeMan();else if(dev.classList.contains('fo'))A.focus();else home()});

/* ================= boot ================= */
async function start(){if(calm())S.mo.on=false;last=snap();const sent=linkIn(true);lwObs.observe($('#lw'));applyTheme();setLocks();renderPanel();updUndo();
 try{await Promise.race([document.fonts.load('800 150px "JetBrains Mono"'),new Promise(r=>setTimeout(r,1500))])}catch(e){}
 addTape('TEST CARD',testCard());renderPanel();draw();await whenDrawn();powerOn();
 if(sent){showInfo(sent);say(sent)}else if(S.info)showInfo('INFO IS ON · TOUCH ANYTHING TO LEARN IT · TAP ? TO HIDE');
 if(S.seen<NOTICE.id)$('#bH').style.color='var(--ac)'}
start();
