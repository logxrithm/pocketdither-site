/* PocketDither PD-1: SHARE LOOK: a look written as a short code, the link that carries it, and opening one.
   A code reads like this: 1.STD.ATK.TCD.px2.con10.gam10.diffuse100.z4k2
   format number, cartridge, style, colors, then settings, then a check that nothing got cut off.
   It sits after the # in a link, which browsers never send to any server. Photos are never in it.
   OLD LINKS MUST KEEP WORKING: never reuse or rename a code for a cartridge, style, palette, pad or setting,
   and never change the colors of a palette that's already out. Add a new one instead. */

/* ================= look to code ================= */
const b64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),
 un64=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const lkCheck=t=>{let h=7;for(let i=0;i<t.length;i++)h=Math.imul(h,31)+t.charCodeAt(i)|0;return'z'+((h>>>0)%46656).toString(36).padStart(3,'0')};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),catOf=a=>Object.keys(ALG).find(c=>ALG[c].some(z=>z[0]===a));
/* GAMMA has tenths, everything else is whole */
const lkX=k=>k==='gam'?10:1,LKNOB=c=>['px','bri','con','gam','grain','chroma','scan',...PRM[c].map(p=>p[0]),'mamt'],LKZERO=['bri','grain','chroma','scan'];
const moName=k=>k.replace(/\s/g,'');
function lookCode(L=look(),cart=S.cart){const o=['1',cart,L.algo],p=PALS[L.palK],n=v=>Math.round(v*1000),moves=Object.keys(L.mo.auto),lanes=Object.keys(L.mo.ln);
 o.push(p&&p.c.join().toLowerCase()===L.pal.join().toLowerCase()?L.palK:'x'+L.pal.map(c=>c.slice(1).toLowerCase()).join(''));
 LKNOB(L.cat).forEach(k=>{const v=Math.round(L.v[k]*lkX(k));if(k==='mamt'?moves.length:v||!LKZERO.includes(k))o.push(k+v)});
 if(L.inv)o.push('inv');if(!L.serp)o.push('straight');if(L.cat==='GLT'&&L.dir==='V')o.push('vert');
 if(L.cat==='TXT'){if(L.tcol==='FULL')o.push('full');if(L.algo==='TXT')o.push('w-'+b64(new TextEncoder().encode(L.word)))}
 L.sq.forEach(z=>o.push(`sq-${z.k}-${n(z.a)}-${n(z.x)}-${n(z.t||0)}`));
 if(moves.length||lanes.length||L.mo.on)o.push('len'+L.mo.len);if(L.mo.on)o.push('play');moves.forEach(k=>o.push('mv-'+moName(k)));
 /* recorded pads: one letter-pair or so for each frame */
 const row=a=>{const u=a.map(v=>clamp(Math.round(v*100),0,100));return b64(u.every(v=>v===u[0])?[u[0]]:u)};
 lanes.forEach(k=>o.push(`rec-${k}~${row(L.mo.ln[k].a)}~${row(L.mo.ln[k].x)}`));
 const c=o.join('.');return c+'.'+lkCheck(c)}

/* ================= code to look ================= */
/* Codes come from strangers, so every piece is checked, and anything unknown is left out */
const LKRE=/(\d{1,3}\.[A-Z][A-Z0-9]{2}\.[A-Z0-9]{2,3}\.[\w~.-]+)/;
function readCode(t){t=String(t).slice(0,20000);const m=t.match(/look=([\w~.-]+)/)||t.match(LKRE);if(!m)return null;const c=m[1].replace(/\.+$/,''),cut=c.lastIndexOf('.z'),whole=cut>0&&lkCheck(c.slice(0,cut))===c.slice(cut+1),[ver,cart,algo,pal,...rest]=c.split('.'),cat=catOf(algo);
 if(!own(CARTS,cart)||!cat||!pal)return null;
 const d=DEF(),L={cat,algo,v:d.v,inv:false,serp:true,dir:'H',tcol:'2C',word:S.word,sq:[],mo:MO0()};
 if(own(PALS,pal)){L.pal=[...PALS[pal].c];L.palK=pal}else{const h=/^x((?:[0-9a-f]{6}){2,16})/.exec(pal);if(!h)return null;L.pal=h[1].match(/.{6}/g).map(x=>'#'+x);L.palK='CST'}
 const lanes=[];
 for(const p of rest){const k=(/^[a-z]+/.exec(p)||[''])[0],r=p.slice(k.length);
  if(LKNOB(cat).includes(k)&&/^-?\d{1,4}$/.test(r))L.v[k]=clamp(+r/lkX(k),PM[k].min,PM[k].max);
  else if(p==='inv')L.inv=true;else if(p==='straight')L.serp=false;else if(p==='vert')L.dir='V';else if(p==='full')L.tcol='FULL';else if(p==='play')L.mo.on=true;
  else if(k==='len'&&['1','2','4'].includes(r))L.mo.len=+r;
  else if(k==='w'){try{L.word=new TextDecoder().decode(un64(r.slice(1))).slice(0,16)}catch(e){}}
  else if(k==='sq'){const[,n,a,x,s]=r.split('-');if(L.sq.length<4&&SQZ.some(q=>q[0]===n)&&!L.sq.some(z=>z.k===n)&&[a,x,s].every(v=>/^\d{1,8}$/.test(v)))L.sq.push({k:n,a:clamp(a/1000,.08,1),x:clamp(x/1000,0,1),t:s/1000,s:L.sq.length})}
  else if(k==='mv'){const q=AUTO.find(z=>moName(z[0])===r.slice(1));if(q)L.mo.auto[q[0]]=1}
  else if(k==='rec')lanes.push(r.slice(1).split('~'))}
 const n=L.mo.len*FPS;
 lanes.forEach(([k,a,x])=>{if(!SQZ.some(q=>q[0]===k)||!a||!x)return;try{const row=t=>{const u=[...un64(t)].map(v=>clamp(v,0,100)/100);return u.length===1?Array(n).fill(u[0]):u},l={a:row(a),x:row(x)};if(l.a.length===n&&l.x.length===n){if(k==='FLIP')l.a=slowFlash(l.a,L.mo.len);L.mo.ln[k]=l}}catch(e){}});
 return{cart,L,whole,newer:+ver>1}}
/* FLIP swaps light and dark, so a recording made to strobe could hurt someone. Never more than 3 flashes a second:
   a busier one is smoothed until it's calm enough */
function slowFlash(a,secs){const n=a.length,flashes=b=>{let c=0,lo=b[0],hi=b[0],up=false;for(let i=1;i<=n;i++){const v=b[i%n];if(up){hi=Math.max(hi,v);if(hi-v>.2){up=false;lo=v}}else{lo=Math.min(lo,v);if(v-lo>.2){up=true;hi=v;c++}}}return c};
 for(let w=1;w<n&&flashes(a)>3*secs;w++)a=a.map((_,i)=>{let s=0;for(let j=-w;j<=w;j++)s+=a[(i+j+n*w)%n];return Math.round(s/(2*w+1)*100)/100});return a}

/* ================= putting it on ================= */
/* boot: opened from a link, so PD-1 starts on TAPE, where the + LOAD key is */
function wearLook(d,boot){recOff();let had=!boot;try{had=had||!!localStorage.getItem('pd1')}catch(e){}const swap=d.cart!==S.cart;if(had)pushHist(look());S.cart=d.cart;applyL(d.L);if(calm())S.mo.on=false;S.tab=boot?'TAPE':S.mo.on?'LOOP':'ALGO';applyTheme();commit();if(!boot){renderPanel();req();if(swap)turnLocks()}
 return d.newer?'MADE ON A NEWER PD-1 · THIS IS AS CLOSE AS IT GETS':!d.whole?'PART OF THE LINK IS MISSING · THE LOOK MAY BE A BIT OFF':had?'SHARED LOOK IS ON · UNDO BRINGS YOURS BACK':'SOMEONE SENT YOU THIS LOOK · TAP + LOAD TO PUT YOUR PHOTO IN IT'}
/* a link in the address bar. It's taken out again, so a reload keeps what you've done since */
function linkIn(boot){if(!/look=/.test(location.hash))return'';const d=readCode(location.hash);try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}return d?wearLook(d,boot):'THAT LINK DID NOT WORK · ASK FOR A NEW ONE'}
addEventListener('hashchange',()=>{const m=linkIn(false);if(!m)return;hide();home();showInfo(m);say(m);snd('conf')});

/* ================= the sheet ================= */
/* where links point. A copy with no web address of its own can only make a code, to paste in GOT ONE? */
const linkHome=()=>LINK_HOME||(window.top===window&&/^https?:$/.test(location.protocol)?location.origin+location.pathname.replace(/index\.html$/,''):'');
const LM=t=>{$('#lkm').textContent=t};
function openShare(){const h=linkHome(),c=lookCode(),w=h?'LINK':'CODE';$('#lko').value=h?h+'#look='+c:c;$('#lko').setAttribute('aria-label','Your '+w.toLowerCase());$('#lkcopy').textContent='COPY '+w;$('#lksend').hidden=!navigator.share;$('#lki').value='';
 const p=PALS[S.palK];$('#lkn').textContent=ALG[S.cat].find(a=>a[0]===S.algo)[1]+' · '+(p?p.n:'OWN COLORS');
 LM((h?'Opens PD-1 with this look on, ready for their photo.':'They paste it under GOT ONE? and this look goes on.')+(mixOn()?' The collage stays here.':' Your photos are never in it.'));names($('#ovl'));show('#ovl');lkStrip(c)}
/* the code itself, in binary: one column for each letter */
function lkStrip(t){const c=$('#lkc'),W=c.clientWidth*2,n=Math.min(t.length,W>>2),z=Math.max(4,Math.min(14,Math.floor(W/n))),x=c.getContext('2d');c.width=W;c.height=z*7;c.style.height=z*3.5+'px';x.fillStyle=getComputedStyle(c).color;const l=(W-n*z)>>1;for(let i=0;i<n;i++)for(let b=0;b<7;b++)if(t.charCodeAt(i)>>(6-b)&1)x.fillRect(l+i*z,b*z,z-Math.max(1,z>>2),z-Math.max(1,z>>2))}
async function lkCopy(){const f=$('#lko'),w=linkHome()?'Link':'Code';let ok=false;try{await navigator.clipboard.writeText(f.value);ok=true}catch(e){f.focus();f.select();f.setSelectionRange(0,f.value.length);try{ok=document.execCommand('copy')}catch(_){}}
 if(ok){LM(w+' copied. Paste it to someone.');snd('conf');go($('#lkcopy'))}else LM('Copying is blocked here. It is selected above, so press and hold it to copy.')}
async function lkSend(){const v=$('#lko').value;try{await navigator.share(linkHome()?{title:'PocketDither PD-1',url:v}:{text:v});LM('Sent.');snd('conf')}catch(e){if(!e||e.name!=='AbortError')LM('Sending is blocked here. Use COPY.')}}
function lkOpen(){const v=$('#lki').value.trim(),d=v&&readCode(v);if(!d){LM(v?'That is not a PD-1 link. Copy the whole thing and try again.':'Paste a link or a code first.');go($('#lki'));return}hide();const m=wearLook(d,false);showInfo(m);say(m);snd('conf')}
$('#lki').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();lkOpen()}});
$('#lko').addEventListener('focus',e=>e.target.select());
