/* PocketDither PD-1: Current settings, saving, undo and redo. */

/* ================= state ================= */
/* the loop: playing or not, seconds, AUTO movements, and recorded pads (a value for every frame) */
const FPS=20,MO0=()=>({on:false,len:2,auto:{},ln:{}});
/* the collage: photos in it (tape ids), which kind, how much, one = SHUFFLE only the chosen photo, and for each photo its dots (d), place (t) and cut-out shape */
const MIX0=()=>({on:false,m:'PANELS',ph:[],sel:0,amt:Object.fromEntries(Object.entries(MIXES).map(([k,v])=>[k,v[2]])),seed:3,turn:0,hard:false,one:false,shape:0,d:{},t:{},cut:{}});
const DEF=()=>({cart:'STD',tab:'TAPE',cat:'DIFF',algo:'ATK',v:Object.fromEntries(Object.values(PM).filter(p=>p.k!=='int').map(p=>[p.k,p.def])),inv:false,serp:true,dir:'H',tcol:'2C',word:'PD-1',pal:[...PALS.TCD.c],palK:'TCD',int:50,guard:true,locks:{algo:false,tone:false,pal:false,fx:false,sqz:false},snd:true,hap:true,info:true,big:false,scale:1,seen:0,hist:[],saved:[],pals:[],sq:[],mo:MO0(),mix:MIX0()});
let S=DEF();
const cleanMo=m=>{const o=MO0();if(!m||typeof m!=='object')return o;o.on=!!m.on;if([1,2,4].includes(m.len))o.len=m.len;AUTO.forEach(([k])=>{if(m.auto&&m.auto[k])o.auto[k]=1});const n=o.len*FPS,ok=z=>Array.isArray(z)&&z.length===n&&z.every(Number.isFinite);SQZ.forEach(([k])=>{const l=m.ln&&m.ln[k];if(l&&ok(l.a)&&ok(l.x))o.ln[k]={a:l.a,x:l.x}});return o};
/* the owner's own palettes: a short code (M01 to M12) and 2 to 16 colors */
const PMAX=12,cleanPals=a=>(Array.isArray(a)?a:[]).filter((p,i,l)=>p&&/^M\d\d$/.test(p.k)&&l.findIndex(q=>q&&q.k===p.k)===i&&Array.isArray(p.c)&&p.c.length>1&&p.c.length<17&&p.c.every(c=>/^#[0-9a-f]{6}$/i.test(c))).slice(0,PMAX);
/* looks saved while cartridges had a SIDE B (one day in December 2026): the machine's nearest normal style takes over */
const OLDB={H16:'PCH',LOU:'PCH',DPT:'PNT',DCR:'ATK'},noB=L=>{if(L&&L.cat==='MCH'){L.algo=OLDB[L.algo]||'B4';L.cat=Object.keys(ALG).find(c=>ALG[c].some(a=>a[0]===L.algo));if(!PALS[L.palK])L.palK='CST'}return L};
/* locked pads keep three decimals, so a shared look comes out dot for dot the same */
const tidySq=a=>a.forEach(z=>['a','x','t'].forEach(k=>z[k]=Math.round((z[k]||0)*1000)/1000));
const merge=j=>{if(j&&typeof j==='object'){const d=DEF();S={...d,...j,v:{...d.v,...(j.v||{})},locks:{...d.locks,...(j.locks||{})}};if(!CARTS[S.cart])S.cart='STD';S.sq=(Array.isArray(S.sq)?S.sq:[]).filter(z=>z&&SQZ.some(q=>q[0]===z.k)).slice(0,4);tidySq(S.sq);S.mo=cleanMo(S.mo);S.mix=MIX0();/* its photos aren't kept, so neither is the collage */S.hist.forEach(z=>delete z.d);S.pals=cleanPals(S.pals);noB(S);S.hist.forEach(z=>noB(z.L));S.saved.forEach(z=>noB(z.L));['other','real','glass'].forEach(k=>delete S[k]);if(!ALG[S.cat])S.cat='DIFF';if(!ALG[S.cat].some(a=>a[0]===S.algo))S.algo=ALG[S.cat][0][0]}};
try{merge(JSON.parse(localStorage.getItem('pd1')||'null'))}catch(e){}
const LK=['cat','algo','v','inv','serp','dir','tcol','word','pal','palK','sq','mo'];
const look=()=>JSON.parse(JSON.stringify(Object.fromEntries(LK.map(k=>[k,S[k]]))));
const applyL=L=>{LK.forEach(k=>{if(L[k]!==undefined)S[k]=JSON.parse(JSON.stringify(L[k]))});S.v={...DEF().v,...S.v};if(!L.sq)S.sq=[];tidySq(S.sq);if(!L.mo)S.mo=MO0()};
const save=()=>{try{localStorage.setItem('pd1',JSON.stringify(S))}catch(e){}};
/* what UNDO goes back to: the look, and the collage */
const snap=()=>JSON.stringify({...look(),mix:S.mix});
const back=j=>{const L=JSON.parse(j);applyL(L);S.mix=L.mix;mxCut=null;mixTouch()};
let U=[],R=[],last=snap();
function commit(){const now=snap();if(now!==last){U.push(last);if(U.length>40)U.shift();R=[];last=now}save();updUndo()}
function undo(){commit();if(!U.length)return;R.push(last);last=U.pop();back(last);changed();say('Undone. '+lookName())}
function redo(){if(!R.length)return;U.push(last);last=R.pop();back(last);changed();say('Redone. '+lookName())}
function changed(){save();updUndo();renderPanel();req()}
function updUndo(){$('#bU').disabled=!U.length;$('#bR').disabled=!R.length}
