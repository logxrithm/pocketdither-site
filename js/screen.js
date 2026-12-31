/* PocketDither PD-1: Test card, photo tape, main display and preview cards. */

/* ================= test card ================= */
function testCard(){const W=960,H=720,c=mk(W,H),x=c.getContext('2d');let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#f4f2ec');g.addColorStop(1,'#d9d5cc');x.fillStyle=g;x.fillRect(0,0,W,H);
 g=x.createLinearGradient(0,0,W,0);g.addColorStop(0,'#000');g.addColorStop(1,'#fff');x.fillStyle=g;x.fillRect(0,0,W,110);
 x.fillStyle='rgba(0,0,0,.28)';x.beginPath();x.ellipse(410,612,250,34,0,0,7);x.fill();
 g=x.createRadialGradient(320,250,16,390,350,250);g.addColorStop(0,'#ffffff');g.addColorStop(.3,'#bdb7ad');g.addColorStop(.75,'#3a3631');g.addColorStop(1,'#0e0d0c');x.fillStyle=g;x.beginPath();x.arc(390,350,230,0,7);x.fill();
 x.fillStyle='#111';for(let i=0;i<6;i++)x.fillRect(700+i*38,170,20,260);
 ['#e53b2c','#ff8a1f','#2fa84f','#2a5bd7','#888'].forEach((cl,i)=>{x.fillStyle=cl;x.fillRect(700+i*42,460,42,70)});
 x.fillStyle='#111';x.font='800 150px "JetBrains Mono",monospace';x.textBaseline='alphabetic';x.fillText('PD-1',60,680);
 x.font='700 30px "JetBrains Mono",monospace';x.fillText('TEST CARD',700,585);return c}

/* ================= tape ================= */
const tape=[];let act=0;/* the picture being worked on: one photo, or the collage (mix.js) */
const src=()=>mixOn()?mixSrc():tape[act]&&tape[act].cv;let tapeId=0;
function addTape(name,cv){const k=96/Math.max(cv.width,cv.height),t=mk(Math.max(1,Math.round(cv.width*k)),Math.max(1,Math.round(cv.height*k)));t.getContext('2d').drawImage(cv,0,0,t.width,t.height);tape.push({id:++tapeId,name,cv,th:t.toDataURL('image/jpeg',.75)})}
async function loadFiles(files){for(const fl of files){if(tape.length>=12){toast('TAPE FULL\n12 MAX');break}try{let bmp;try{bmp=await createImageBitmap(fl,{imageOrientation:'from-image'})}catch(e){bmp=await new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src=URL.createObjectURL(fl)})}const kk=Math.min(1,1600/Math.max(bmp.width,bmp.height)),c=mk(Math.max(1,Math.round(bmp.width*kk)),Math.max(1,Math.round(bmp.height*kk)));c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);addTape((fl.name||'PHOTO').replace(/\.[^.]+$/,'').slice(0,16).toUpperCase(),c);act=tape.length-1;if(S.mix.on&&mixAdd(tape[act].id)){S.mix.sel=tape[act].id;mixTouch()}}catch(e){toast('COULD NOT\nLOAD FILE')}}renderPanel();req();snd('conf')}

/* ================= display ================= */
let raf=0,lastOut=null,peek=false;const scr=$('#scr'),sctx=scr.getContext('2d');
function req(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;draw()})}
/* one picture at a time: settings changed meanwhile are drawn next, only the newest */
let job=null,again=false,idle=[];
function draw(){const s=src();if(!s){settle();return}if(mLive()){mGo();return}if(job){again=true;return}again=false;job=s;working(true);
 const L=look(),live=sqLive()||mxP.size>0,t0=performance.now();L.sq=sqNow();if(live)L.v.px*=sqCoarse;renderBg(s,L,out=>{job=null;if(live)sqPace(performance.now()-t0,out.width);if(s===src()){lastOut=out;paint();infoLine();prevQ()}working(false);if(again)draw();else settle()})}
function settle(){if(!job&&!raf&&!sqLive()&&!mLate())idle.splice(0).forEach(f=>f())}
/* resolves once the screen shows the current settings */
const whenDrawn=()=>new Promise(r=>{idle.push(r);settle()});
/* power-on: the first picture builds up from chunky dots to fine ones */
function powerOn(){const full=lastOut;if(!full||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const ws=[8,16,32,64,128].filter(w=>w<full.width);
 const step=()=>{if(lastOut!==full)return;if(peek||!ws.length){paint();return}const c=render(src(),look(),ws.shift());sctx.imageSmoothingEnabled=false;sctx.drawImage(c,0,0,scr.width,scr.height);setTimeout(step,110)};step()}
function paint(){if(!lastOut)return;scr.width=lastOut.width;scr.height=lastOut.height;sctx.imageSmoothingEnabled=!!peek;if(peek)sctx.drawImage(mixPic(),0,0,scr.width,scr.height);else sctx.drawImage(lastOut,0,0);mixLine();fit()}
/* clientWidth, not getBoundingClientRect: the size must be right even while the device is turning over */
function fit(){const b=$('#lw'),w=b.clientWidth,h=b.clientHeight;if(!w||!scr.width)return;const kk=Math.min((w-16)/scr.width,(h-16)/scr.height);scr.style.width=Math.max(1,scr.width*kk)+'px';scr.style.height=Math.max(1,scr.height*kk)+'px'}
const lwObs=new ResizeObserver(()=>{fit();if(toastMsg)setIl(toastMsg);else infoLine()});
let toastT=0,toastMsg='';
function setIl(t){const el=$('#il');el.textContent=t;let fz=S.big?14:11.5;el.style.fontSize=fz+'px';while(el.scrollWidth>el.clientWidth+1&&fz>8.5){fz-=.5;el.style.fontSize=fz+'px'}}
function infoLine(){if(!document.body.classList.contains('mixing'))scr.setAttribute('aria-label','Dithered picture. '+lookName());if(toastMsg)return;const fx=['grain','chroma','scan'].filter(k=>S.v[k]>0).length+S.sq.length+(S.mo.on?Object.keys(S.mo.auto).length+Object.keys(S.mo.ln).length:0);setIl(`${S.algo} · ${S.v.px}PX\n${S.palK}${fx?' · '+fx+'FX':''}`)}
function toast(m){toastMsg=m;setIl(m);say(m.replace('\n',' '));clearTimeout(toastT);toastT=setTimeout(()=>{toastMsg='';infoLine()},1600)}
function busy(on){$('#led').classList.toggle('busy',on);$('#cartBtn').classList.toggle('busy',on)}
let workT=0,goodT=0;
function working(on){const l=$('#led');clearTimeout(workT);if(on)l.classList.add('work');else workT=setTimeout(()=>l.classList.remove('work'),240)}
function goodBlink(){const l=$('#led');clearTimeout(workT);l.classList.remove('work','good');void l.offsetWidth;l.classList.add('good');clearTimeout(goodT);goodT=setTimeout(()=>l.classList.remove('good'),600)}
const ab=$('#ab');ab.addEventListener('pointerdown',e=>{peek=true;paint()});['pointerup','pointerleave','pointercancel'].forEach(t=>ab.addEventListener(t,()=>{if(peek){peek=false;paint()}}));
/* the ? bar grows to fit its words and stays up long enough to read them */
let ibT=0;function showInfo(t){const ib=$('#ib');ib.textContent=t;ib.classList.add('show');$('#lw').style.setProperty('--ib',ib.offsetHeight+'px');clearTimeout(ibT);ibT=setTimeout(()=>ib.classList.remove('show'),Math.max(4000,1500+t.length*60))}

/* ================= previews ================= */
let pvT=0;function prevQ(){clearTimeout(pvT);pvT=setTimeout(previews,220)}
function crop(s,ar){ar=ar||16/9;let cw=s.width*.62,ch=cw/ar;if(ch>s.height*.62){ch=s.height*.62;cw=ch*ar}const c=mk(192,Math.round(192/ar));c.getContext('2d').drawImage(s,(s.width-cw)/2,(s.height-ch)/2,cw,ch,0,0,c.width,c.height);return c}
function previews(){if(!['ALGO','SQZ','RND'].includes(S.tab))return;const s=mixPic();if(!s)return;if(S.tab==='ALGO'){const cr=crop(s);ALG[S.cat].forEach(([code])=>{const el=document.getElementById('pv_'+code);if(!el)return;const L=look();L.sq=[];L.cat=S.cat;L.algo=code;if(S.cat==='GLT')L.v.amount=Math.max(60,L.v.amount);const c=render(cr,L,64);el.width=c.width;el.height=c.height;el.getContext('2d').drawImage(c,0,0)})}
 if(S.tab==='SQZ'){const cr=crop(s,2);SQZ.forEach(([k])=>{const el=document.getElementById('sq_'+k);if(!el)return;const L=look();L.sq=[{k,a:k==='SPILL'?.55:.7,x:.5,t:1.3}];const c=render(cr,L,96);el.width=c.width;el.height=c.height;el.getContext('2d').drawImage(c,0,0)})}
 if(S.tab==='RND'){const cr=crop(s,4/3);S.hist.forEach((hh,i)=>{const el=document.getElementById('hs_'+i);if(!el)return;const c=render(cr,hh.L,48);el.width=c.width;el.height=c.height;el.getContext('2d').drawImage(c,0,0)})}}
