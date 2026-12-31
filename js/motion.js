/* PocketDither PD-1: LOOP: the picture moves, round and round. AUTO movements, and SQUEEZE pads recorded with REC. */

/* ================= loop ================= */
/* The loop is a fixed number of frames. Each frame depends only on its number and the look, so what plays is
   what gets saved. Frames are kept once drawn (mC), so after the first lap it plays smoothly on any device. */
let mRec=false,mT0=performance.now(),mStop=null,mRun=0,mC=[],mVer=0,mShown='',mShownVer=-1,mBarI=-1;
const mN=()=>S.mo.len*FPS;
const mAt=()=>Math.floor(((mStop===null?performance.now():mStop)-mT0)/1000*FPS)%mN();
/* on, and with something to move */
const mLive=()=>S.mo.on&&!mxCut&&!!src()&&(mRec||sqLive()||S.sq.length>0||Object.keys(S.mo.auto).length>0||Object.keys(S.mo.ln).length>0);
const mLate=()=>mLive()&&mShownVer!==mVer;
/* settings changed: forget the kept frames */
function mGo(){mVer++;mC=[];if(!mRun)mRun=requestAnimationFrame(mTick)}
/* a pad's own clock, bent so it ends where it began */
const mClock=(k,p)=>k==='DIVE'?p*Math.max(1,Math.round(S.mo.len*.55))/.55:k==='TEAR'?p*S.mo.len:2+Math.sin(p*Math.PI*2)*1.3;
/* pads in frame i: a finger wins over a recording, a recording over a lock */
function mPads(i){const p=i/mN(),o=[];for(const[k]of SQZ){const v=LV[k],l=S.mo.ln[k],c=caught(k),z=v?v:l?{a:l.a[i],x:l.x[i]}:c;if(z&&z.a>.004)o.push({k,a:clamp(z.a,0,1),x:z.x,t:mClock(k,p)})}return o}
const mLook=i=>{const L=look();delete L.mo;L.sq=mPads(i);L.fr={p:i/mN(),T:S.mo.len,amt:S.v.mamt/100,auto:S.mo.auto};return L};
/* loops are at most 800 dots on the long side, to stay smooth and keep files small */
function mW(){const[w,h]=sizeFor(src(),{v:S.v}),k=Math.min(1,800/Math.max(w,h));return Math.max(8,Math.round(w*k))}
function mCanvas(f){const lut=new Uint32Array(f.pal.map(c=>(255<<24|(c&255)<<16|(c>>8&255)<<8|c>>16)>>>0)),o=new Uint32Array(f.ix.length);for(let i=0;i<o.length;i++)o[i]=lut[f.ix[i]];return toCanvas(new Uint8ClampedArray(o.buffer),f.w,f.h)}
function mPut(f,i,ver){lastOut=mCanvas(f);mShown=ver+':'+i;mShownVer=ver;paint()}
function mAsk(i,see){const s=src(),ver=mVer,live=sqLive(),t0=performance.now();job=s;working(true);
 frameBg(s,mLook(i),Math.max(8,Math.round(mW()/(live?sqCoarse:1))),f=>{job=null;if(live)sqPace(performance.now()-t0,f.w);
  if(s===src()){if(!live&&ver===mVer)mC[i]=f;if(see){if(mShownVer!==ver&&!live){infoLine();prevQ()}mPut(f,i,ver)}}
  working(false);if(again){again=false;draw()}settle()})}
function mTick(){mRun=0;if(!mLive()){mBar(-1);return}mRun=requestAnimationFrame(mTick);const i=mAt(),live=sqLive();if(i!==mBarI||mRec)mBar(i);if(job)return;
 if(mShown!==mVer+':'+i){if(!live&&mC[i]){mPut(mC[i],i,mVer);settle()}else mAsk(i,true);return}
 if(!live){const n=mN();for(let s=1;s<n;s++){const j=(i+s)%n;if(!mC[j]){mAsk(j,false);return}}}}
/* the strip along the bottom of the screen: where the loop is, and what's recorded */
function mBar(i){const c=$('#lp');mBarI=i;document.body.classList.toggle('looping',i>=0);if(i<0)return;const w=c.width=c.clientWidth*2,h=c.height=c.clientHeight*2,x=c.getContext('2d'),n=mN(),ls=Object.values(S.mo.ln);x.fillStyle=getComputedStyle(c).color;for(let f=0;f<n;f++){let a=0;for(const l of ls)a=Math.max(a,l.a[f]);if(a>.01)x.fillRect(f*w/n,h-a*h,w/n+.5,a*h)}x.fillStyle='rgba(255,255,255,.3)';for(let b=1;b<8;b++)x.fillRect(b*w/8-1,h-6,2,6);x.fillStyle='#fff';x.fillRect(Math.round(i*w/n),0,5,h)}
/* hold the loop still while the EXPORT sheet is open */
function mHold(on){if(on){if(mStop===null)mStop=performance.now()}else if(mStop!==null){mT0+=performance.now()-mStop;mStop=null}}

/* ================= recording ================= */
/* A take is one press while REC is on. It writes the pad's level into every frame the loop passes. */
const r2=v=>Math.round(v*100)/100;
function takeStart(o){o.rec=true;o.n=0;o.w=[];o.li=mAt()}
function takeWrite(k,o){const n=mN(),i=mAt(),l=S.mo.ln[k]||(S.mo.ln[k]={a:Array(n).fill(0),x:Array(n).fill(.5)});let s=o.n?(i-o.li+n)%n:1,j=o.n?o.li:(i-1+n)%n;while(s-->0){j=(j+1)%n;l.a[j]=r2(clamp(o.a,0,1));l.x[j]=r2(o.x);if(++o.n>10)o.w[j]=1}o.li=i}
/* Held for most of the loop: join its end to its start, so it runs all the way round with no gap.
   Shorter: it's a hit, and springs back to normal. */
function takeEnd(k,o){const n=mN(),l=S.mo.ln[k];if(!l)return;const at=s=>(o.li+s)%n;
 if(o.n<n*.6){if(o.id!==null){for(let s=1;s<=6;s++){l.a[at(s)]=r2(o.a*(1-s/6));l.x[at(s)]=r2(o.x)}o.rec=false}return}
 o.rec=false;o.loop=true;let b=1;while(b<n&&(b<7||!o.w[at(b)]))b++;const A=l.a[o.li],X=l.x[o.li],a=l.a[at(b)],x=l.x[at(b)];for(let s=1;s<b;s++){const u=s/b,m=u*u*(3-2*u);l.a[at(s)]=r2(A+(a-A)*m);l.x[at(s)]=r2(X+(x-X)*m)}}
function recOff(){if(!mRec)return;mRec=false;for(const k in LV){const o=LV[k];if(o.id!==null&&o.rec)takeEnd(k,o)}commit()}
/* REC lives by the pads; pressing it on LOOP takes you there */
function recKey(){if(!src())return;if(mRec){recOff();renderPanel();req();return}S.tab='SQZ';S.locks.sqz=false;S.mo.on=true;mRec=true;commit();renderPanel();req();for(const k in LV)if(LV[k].id!==null&&!caught(k))takeStart(LV[k])}
function loopKey(){if(S.mo.on)recOff();S.mo.on=!S.mo.on;commit();renderPanel();if(S.mo.on&&!mLive())toast('NOTHING\nMOVES YET');req()}
function autoKey(k){if(S.mo.auto[k])delete S.mo.auto[k];else{S.mo.auto[k]=1;S.mo.on=true}commit();renderPanel();req()}
/* a new length stretches what's recorded to fit */
function loopLen(v){v=+v;if(v===S.mo.len)return;recOff();const m=mN();S.mo.len=v;const n=mN();for(const k in S.mo.ln){const l=S.mo.ln[k],f=z=>Array.from({length:n},(_,i)=>z[Math.floor(i*m/n)]);S.mo.ln[k]={a:f(l.a),x:f(l.x)}}mT0=performance.now();if(mStop!==null)mStop=mT0;commit();renderPanel();req()}
function laneOff(k){delete S.mo.ln[k];commit();renderPanel();req()}
