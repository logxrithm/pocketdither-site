/* PocketDither PD-1: COLLAGE: up to four photos from the tape in one picture. Each photo has its own dots,
   and they all share the palette. To the rest of the app the collage is one more photo: src() hands it over,
   and pixels() asks mixPixels() for its dots. Which photo a dot belongs to travels in its alpha value
   (255 = first photo, 254 = second...), so pads and loops can bend the picture and the dots still match. */

/* ================= the recipe (S.mix) ================= */
const MX={cv:null,ver:0,kept:{},own:null,pic:-1};
/* while CUT is on: the line drawn so far */
let mxCut=null;
const mixIds=()=>S.mix.ph.filter(id=>tape.some(t=>t.id===id));
const mixOn=()=>S.mix.on&&mixIds().length>1;
const mixSel=()=>{const p=mixIds();return p.includes(S.mix.sel)?S.mix.sel:p[0]};
/* SHADOW and INKS use two photos: the first, and the one you tap */
const mixUse=()=>{const p=mixIds(),s=mixSel();return mxCut?[s]:S.mix.m==='SHADOW'||S.mix.m==='INKS'?[p[0],s===p[0]?p[1]:s]:p};
const mixUnit=()=>MIXSHAPE[S.mix.shape].slice(1);
/* the collage as a photo. Always the same canvas; ver says when it changed */
function mixSrc(){const[u,v]=mixUnit(),w=Math.round(u*3.2),h=Math.round(v*3.2);if(!MX.cv){MX.cv=mk(w,h);MX.cv.mix=true;MX.cv.ver=0}if(MX.cv.width!==w||MX.cv.height!==h){MX.cv.width=w;MX.cv.height=h;MX.pic=-1}return MX.cv}
function mixTouch(){MX.kept={};MX.cv&&(MX.cv.ver=++MX.ver);if(!MX.cv)MX.ver++}
/* what the engine needs to know to draw it */
const mixLook=()=>({ink:S.mix.m==='INKS'&&!mxCut,turn:S.mix.turn,d:mixUse().map(id=>{const d=S.mix.d[id]||0;if(typeof d==='object')return d;const p=MIXDOTS[d].slice(1);return p.length?p:null})});
/* a photo's dots (S.mix.d) are a number (its place in MIXDOTS, 0 = follows ALGO) or, once SHUFFLE has rolled that photo,
   {f:1 if it still follows ALGO, cat, algo, dir, v:its knobs, t:[brighter, more contrast, gamma times], inv} */
const mixFollows=id=>{const d=S.mix.d[id];return!d||!!d.f};
const mixDotName=id=>{const d=S.mix.d[id]||0;return typeof d==='number'?MIXDOTS[d][0]:d.f?'ALGO':ALG[d.cat].find(a=>a[0]===d.algo)[1].toUpperCase()};

/* ================= where things go. Measured in units, so it's the same at any size ================= */
const MIXPAGE={2:[['h',.5,0,1],['v',.5,0,1],['h',.36,0,1]],3:[['h',.52,0,['v',.5,1,2]],['v',.55,0,['h',.5,1,2]],['h',.42,['v',.42,0,1],2],['h',.33,0,['h',.5,1,2]]],4:[['h',.5,['v',.55,0,1],['v',.4,2,3]],['v',.56,0,['h',.33,1,['h',.5,2,3]]],['h',.55,0,['v',.33,1,['v',.5,2,3]]]]};
function mixPage(n){const[W,H]=mixUnit(),P=MIXPAGE[n],R=rng(S.mix.seed+40),boxes=[];
 const cut=(t,x,y,w,h)=>{if(typeof t==='number'){boxes[t]=[x,y,w,h];return t}const[ax,at,a,b]=t,v=ax==='v',m=(R()<.5?-1:1)*(.55+R()*.45)*S.mix.amt.PANELS/100*.5,z=v?m:Math.PI/2+m;return{x:v?x+w*at:x+w/2,y:v?y+h/2:y+h*at,nx:Math.cos(z),ny:Math.sin(z),a:v?cut(a,x,y,w*at,h):cut(a,x,y,w,h*at),b:v?cut(b,x+w*at,y,w*(1-at),h):cut(b,x,y+h*at,w,h*(1-at))}};
 return{tree:cut(P[S.mix.seed%P.length],0,0,W,H),boxes}}
/* each photo remembers where you put it, separately for each kind of collage */
const mixSpot=id=>S.mix.t[S.mix.m+id]||[0,0,1];
function mixPlace(id,k,n){const cv=tape.find(t=>t.id===id).cv,[W,H]=mixUnit(),[tx,ty,tz]=mxCut?[0,0,1]:mixSpot(id);let b=[0,0,W,H],z=1;
 if(!mxCut&&S.mix.m==='PANELS'){const q=mixPage(n).boxes[k],g=45;b=[q[0]-g/2,q[1]-g/2,q[2]+g,q[3]+g]}
 if(!mxCut&&S.mix.m==='CUTOUT'&&k){const o=[0,[.12,.14],[-.2,-.22],[.22,-.24]][k];z=.78;b=[o[0]*W,o[1]*H,W,H]}
 const s=Math.max(b[2]/cv.width,b[3]/cv.height)*z*tz;return{cv,s,x:b[0]+b[2]/2+tx-cv.width*s/2,y:b[1]+b[3]/2+ty-cv.height*s/2}}
/* until you cut one out yourself: a wobbly oval */
const MIXOVAL=Array.from({length:28},(_,i)=>{const a=i/28*Math.PI*2,r=.36+.035*Math.sin(a*3+1)+.02*Math.sin(a*7);return[.5+Math.cos(a)*r*.86,.46+Math.sin(a)*r]});
/* a ripped edge, one value for each unit along it */
const mixRip=(sd,n,big,fine)=>{const R=rng(sd),g=Array.from({length:80},()=>R()-.5),o=new Float32Array(n),l=(z,v)=>{const k=v|0,e=v-k;return g[(z+k)%80]*(1-e)+g[(z+k+1)%80]*e};for(let i=0;i<n;i++)o[i]=l(0,i/46)*big+l(37,i/11)*fine+(R()-.5)*1.6;return o};
const PAPER=250,INKLINE=249;

/* ================= put together, at any size ================= */
function mixPixels(w,h){const key=w+'x'+h;let d=MX.kept[key];if(!d){if(Object.keys(MX.kept).length>3)MX.kept={};d=MX.kept[key]=mixMake(w,h)}MX.own={w,h,d,use:mixUse()};return d.slice()}
function mixMake(w,h){const m=S.mix,k0=m.m,use=mixUse(),n=use.length,[W,H]=mixUnit(),z=w/W,amt=m.amt[k0]/100,d=new Uint8ClampedArray(w*h*4),duo=!mxCut&&(k0==='SHADOW'||k0==='INKS');
 const at=use.map((id,k)=>mixPlace(id,k,n)),lay=at.map(p=>{const x=mk(w,h).getContext('2d',{willReadFrequently:true});x.fillStyle=duo?'#fff':'#888';x.fillRect(0,0,w,h);x.imageSmoothingQuality='high';x.drawImage(p.cv,p.x*z,p.y*z,p.cv.width*p.s*z,p.cv.height*p.s*z);return x.getImageData(0,0,w,h).data});
 const put=(i,k)=>{const j=i*4,q=lay[k];d[j]=q[j];d[j+1]=q[j+1];d[j+2]=q[j+2];d[j+3]=255-k},mark=(i,c,k)=>{put(i,k);d[i*4+3]=c},L=(q,j)=>q[j]*.299+q[j+1]*.587+q[j+2]*.114;
 if(mxCut){for(let i=0;i<w*h;i++)put(i,0);return d}
 if(k0==='PANELS'){const{tree}=mixPage(n);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const X=(x+.5)/z,Y=(y+.5)/z;let t=tree,g=X<3||Y<3||X>W-3||Y>H-3;while(typeof t!=='number'){const e=(X-t.x)*t.nx+(Y-t.y)*t.ny;if(Math.abs(e)<2.6)g=true;t=e<0?t.a:t.b}if(g)mark(i,PAPER,t);else put(i,t)}}
 if(k0==='TORN'){const R=rng(m.seed),N=Math.max(2,n+amt**1.3*(16-n)),a=[0,Math.PI/2,.35,-.35,1.2][m.seed%5],c=Math.cos(a),q=Math.sin(a),ext=Math.abs(W*c)+Math.abs(H*q),len=Math.ceil(Math.hypot(W,H))+4,E=[];for(let k=1;k<N;k++)E.push([ext*(k/N+(R()-.5)*.35/N)-ext/2,mixRip(m.seed*31+k,len,Math.min(26,ext/N*.5),7),mixRip(m.seed*57+k,len,5,3)]);
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const X=x/z-W/2,Y=y/z-H/2,u=X*c+Y*q,v=clamp(-X*q+Y*c+len/2,0,len-2),V=v|0,f=v-V;let k=0,rim=0,sh=0;for(const e of E){const b=u-e[0]-(e[1][V]*(1-f)+e[1][V+1]*f);if(b>0){k++;rim=b<Math.max(1.2,3.4+e[2][V])}else{sh=b>-3.5;break}}k%=n;if(rim)mark(i,PAPER,k);else if(sh&&(x+y)%2)mark(i,INKLINE,k);else put(i,k)}}
 if(k0==='SHADOW'){const q=lay[0],R=rng(7),nz=Float32Array.from({length:4096},R),lo=amt*.95,r=Math.max(1,Math.round(2*z));for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const j=i*4,l=(L(q,j)*.4+(L(q,(y*w+Math.max(0,x-r))*4)+L(q,(y*w+Math.min(w-1,x+r))*4)+L(q,(Math.max(0,y-r)*w+x)*4)+L(q,(Math.min(h-1,y+r)*w+x)*4))*.15)/255;put(i,l+(m.hard?0:(nz[(x*7+y*131)&4095]-.5)*.2)<lo?1:0)}}
 /* INKS: red holds how light the first photo is, green the second, printed a little out of place */
 if(k0==='INKS'){const a=rng(m.seed)()*7,X=Math.round(Math.cos(a)*amt*30*z),Y=Math.round(Math.sin(a)*amt*30*z);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const j=i*4,p=x-X,o=y-Y;d[j]=L(lay[0],j);d[j+1]=p>=0&&o>=0&&p<w&&o<h?L(lay[1],(o*w+p)*4):255;d[j+2]=(d[j]+d[j+1])/2;d[j+3]=255}}
 if(k0==='CUTOUT'){for(let i=0;i<w*h;i++)put(i,0);const e=amt*11,sx=Math.round(3*z),sy=Math.round(4*z);
  for(let k=1;k<n;k++){const mask=g=>{const x=mk(w,h).getContext('2d',{willReadFrequently:true}),p=at[k];x.beginPath();(m.cut[use[k]]||MIXOVAL).forEach(([u,v],i)=>x[i?'lineTo':'moveTo']((p.x+u*p.cv.width*p.s)*z,(p.y+v*p.cv.height*p.s)*z));x.closePath();x.fill();if(g){x.lineWidth=g*2*z;x.lineJoin='round';x.stroke()}return x.getImageData(0,0,w,h).data},A=mask(0),B=e>.4?mask(e):A;
   for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){if(B[i*4+3]>120){if(A[i*4+3]>120)put(i,k);else mark(i,PAPER,k)}else if(x>=sx&&y>=sy&&B[((y-sy)*w+x-sx)*4+3]>120&&(x+y)%2)d[i*4+3]=INKLINE}}}
 return d}
/* the collage without dots, for peeking at the original, the little previews and FROM IMAGE. Only made when asked for */
function mixPic(){const s=src();if(!s||!s.mix||MX.pic===MX.ver)return s;MX.pic=MX.ver;const x=s.getContext('2d');x.globalCompositeOperation='source-over';
 if(mixLook().ink){x.fillStyle='#fff';x.fillRect(0,0,s.width,s.height);const z=s.width/mixUnit()[0];mixUse().forEach((id,k)=>{const p=mixPlace(id,k,2);x.globalCompositeOperation=k?'multiply':'source-over';x.drawImage(p.cv,p.x*z,p.y*z,p.cv.width*p.s*z,p.cv.height*p.s*z)});x.globalCompositeOperation='source-over';return s}
 const w=Math.min(480,s.width),h=Math.round(s.height*w/s.width),d=mixPixels(w,h);for(let i=0;i<d.length;i+=4){const a=d[i+3];if(a===PAPER||a===INKLINE)d[i]=d[i+1]=d[i+2]=a===PAPER?242:20;d[i+3]=255}x.imageSmoothingQuality='high';x.drawImage(toCanvas(d,w,h),0,0,s.width,s.height);return s}

/* ================= keys ================= */
const mixGo=()=>{mixTouch();commit();renderPanel();req()};
function mixAdd(id){if(S.mix.ph.includes(id))return true;const p=mixIds();if(p.length>3)return false;S.mix.ph=[...p,id];if(S.mix.d[id]===undefined)S.mix.d[id]=[0,1,7,4][p.length];return true}
function mixKey(){mixCutOff();if(mixOn()){const s=mixSel();S.mix.on=false;act=Math.max(0,tape.findIndex(t=>t.id===s));mixGo();return}
 if(tape.length<2){toast('LOAD ONE\nMORE PHOTO');return}
 S.mix.on=true;if(mixIds().length<2){S.mix.ph=[];const real=tape.filter(t=>t.name!=='TEST CARD'),l=real.length>1?real:[...tape],a=tape[act];(l.includes(a)?[a,...l.filter(t=>t!==a)]:l).slice(0,4).forEach(t=>mixAdd(t.id));S.mix.sel=S.mix.ph[1]}
 snd('snap');mixGo()}
/* a photo on the tape was tapped: put it in, or choose it */
function mixPick(id){mixCutOff();if(!mixAdd(id)){toast('COLLAGE FULL\n4 MAX');return}S.mix.sel=id;mixGo()}
function mixOut(id){if(mixIds().length<3)return;S.mix.ph=mixIds().filter(p=>p!==id);S.mix.sel=S.mix.ph[S.mix.ph.length-1];snd('snap');mixGo()}
function mixMode(v){mixCutOff();S.mix.m=v;if(v!=='PANELS'&&v!=='TORN'&&mixSel()===mixIds()[0])S.mix.sel=mixIds()[1];mixGo()}
const mixDots=()=>{const s=mixSel();const d=S.mix.d[s]||0;S.mix.d[s]=typeof d==='number'?(d+1)%MIXDOTS.length:d.f?1:0;mixGo()};
/* a style picked in ALGO always shows: if no photo follows ALGO, the chosen one starts to */
function mixAlgo(){if(!mixOn()||mixUse().some(mixFollows))return;S.mix.d[mixSel()]=0;mixTouch()}
const mixSwap=()=>{const p=mixIds();S.mix.ph=[...p.slice(1),p[0]];mixGo()};
const mixShape=()=>{S.mix.shape=(S.mix.shape+1)%MIXSHAPE.length;S.mix.t={};mixGo()};
const mixCenter=()=>{delete S.mix.t[S.mix.m+mixSel()];mixGo()};
function mixVary(){const m=S.mix;if(m.m==='CUTOUT'){if(mxCut)mixCutOff();else{if(mixSel()===mixIds()[0])m.sel=mixIds()[1];mxCut=[];toast('DRAW AROUND\nIT')}mixTouch();renderPanel();req();return}if(m.m==='SHADOW')m.hard=!m.hard;else if(m.m==='INKS')m.turn++;else m.seed++;mixGo()}
function mixCutOff(){if(!mxCut)return;mxCut=null;mixTouch();req()}
function mixPanel(){const m=S.mix,M=MIXES[m.m];PM.mxa.n=M[0];PM.mxa.def=M[2];INFO.mxa=M[3];
 return `<div class="k5">${Object.entries(MIXES).map(([k,v])=>`<button class="k sm${m.m===k?' sel':''}" data-a="mixmode" data-v="${k}" aria-pressed="${m.m===k}" data-i="${k}|${v[4]}">${k}</button>`).join('')}</div>${sl('mxa')}`}
function mixKeys(){const m=S.mix,M=MIXES[m.m],ids=mixIds(),s=mixSel(),dot=mixDotName(s),vary=m.m==='CUTOUT'?(mxCut?'CANCEL':'CUT'):m.m==='SHADOW'?(m.hard?'HARD EDGE':'SOFT EDGE'):M[1];
 return `<div class="k3"><button class="k sm" data-a="mixdots" aria-label="${dot}, dots for the chosen photo" data-i="DOTS|How the chosen photo is drawn. ALGO = same as the ALGO tab.">${dot}</button><button class="k sm${mxCut?' sel':''}" data-a="mixvary" data-i="${M[1]}|${M[5]}">${vary}</button><button class="k sm" data-a="mixshape" aria-label="${MIXSHAPE[m.shape][0]}, shape of the collage" data-i="SHAPE|How tall or wide the collage is.">${MIXSHAPE[m.shape][0]}</button><button class="k sm" data-a="mixswap" data-i="SWAP|The photos trade places.">SWAP</button><button class="k sm" data-a="mixcenter" data-i="CENTER|Puts the chosen photo back in the middle."${m.t[m.m+s]?'':' disabled'}>CENTER</button><button class="k sm" data-a="mixout" data-i="TAKE OUT|Takes the chosen photo out of the collage. It stays on the tape."${ids.length<3?' disabled':''}>TAKE OUT</button></div>${sl('mxz')}`}

/* ================= SHUFFLE: every photo, or only the chosen one ================= */
const mixOne=()=>mixOn()&&S.mix.one;
const mixWho=()=>`<div class="row who" data-i="PHOTOS|SHUFFLE every photo, or only the one you tap. They always share their colors."><span class="lb">PHOTOS</span><div class="kr span"><button class="k sm${S.mix.one?'':' sel'}" data-a="mixwho" data-v="0" aria-pressed="${!S.mix.one}">ALL</button>${mixIds().map((id,i)=>{const on=S.mix.one&&id===mixSel();return `<button class="k sm wt${on?' sel':''}" data-a="mixwho" data-v="${id}" aria-pressed="${on}" aria-label="Only photo ${i+1}"><img src="${tape.find(t=>t.id===id).th}" alt=""></button>`}).join('')}</div></div>`;
function mixWhoKey(v){S.mix.one=+v>0;if(S.mix.one)S.mix.sel=+v;mixGo()}
/* roll one photo's dots and tones over the look L; used = styles already taken by the others */
function mixRoll(id,L,I,R,used){const cv=tape.find(t=>t.id===id).cv,d=S.mix.d[id]||0,own=typeof d==='object',p=own?d:{},pre=!own&&d?MIXDOTS[d]:0,t=p.t||[0,0,1],G=S.guard;
 const base={...L,sq:[],cat:p.cat||(pre?pre[1]:L.cat),algo:p.algo||(pre?pre[2]:L.algo),dir:p.dir||L.dir,inv:L.inv!==!!p.inv,v:{...L.v,...p.v,bri:clamp(L.v.bri+t[0],-100,100),con:clamp(L.v.con+t[1],-100,100),gam:clamp(L.v.gam*t[2],.2,3)}};
 let best=null,bs=-1;for(let n=0;n<(G?6:1);n++){const N=mutate(base,I,R);N.pal=L.pal;N.v={...N.v,px:L.v.px,grain:L.v.grain,chroma:L.v.chroma,scan:L.v.scan};const s=(G?score(N,cv):1)-(used.includes(N.algo)?.3:0);if(s>bs){bs=s;best=N}if(s>=1)break}
 const v=Object.fromEntries(PRM[best.cat].map(q=>[q[0],best.v[q[0]]])),r=x=>Math.round(x*100)/100;
 return{cat:best.cat,algo:best.algo,dir:best.dir,v,t:[best.v.bri-L.v.bri,best.v.con-L.v.con,r(best.v.gam/L.v.gam)],inv:best.inv!==L.inv,good:bs>=1}}
/* only the chosen photo. If it's the one that follows ALGO, the ALGO tab moves along with it */
function mixShuffleOne(I,R){const id=mixSel(),use=mixUse().filter(k=>k!==id),L=look(),x=mixRoll(id,L,I,R,use.map(k=>mixLook().d[mixUse().indexOf(k)]).map(d=>d?d.algo||d[1]:S.algo)),g=x.good;delete x.good;
 if(mixFollows(id)&&!use.some(mixFollows)){S.cat=x.cat;S.algo=x.algo;S.dir=x.dir;Object.assign(S.v,x.v);S.mix.d[id]={f:1,t:x.t,inv:x.inv}}else S.mix.d[id]=x;mixTouch();return g}
/* every photo with dots of its own gets a fresh roll too, each a different style if it can */
function mixShuffleAll(I,R){const used=[S.algo],L=look();mixIds().forEach(id=>{if(mixFollows(id)){S.mix.d[id]=0;return}const x=mixRoll(id,L,I,R,used);delete x.good;used.push(x.algo);S.mix.d[id]=x});mixTouch()}

/* ================= fingers on the screen: one moves a photo, two zoom it ================= */
const mxP=new Map();let mxT=0;
const mixHands=()=>mixOn()&&S.tab==='TAPE'&&!peek;
const mixAt=e=>{const r=scr.getBoundingClientRect(),[W,H]=mixUnit();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
const mixMove=(dx,dy,z)=>{const k=S.mix.m+mixSel(),t=mixSpot(mixSel());S.mix.t[k]=[Math.round((t[0]+dx)*10)/10,Math.round((t[1]+dy)*10)/10,clamp(t[2]*z,.3,6)];mixTouch();req()};
scr.addEventListener('pointerdown',e=>{if(!mixHands())return;e.preventDefault();try{scr.setPointerCapture(e.pointerId)}catch(_){}const p=mixAt(e);mxP.set(e.pointerId,p);if(mxCut){if(mxP.size===1)mxCut=[p];return}
 if(mxP.size===1&&S.mix.m!=='INKS'&&MX.own){const o=MX.own,[W,H]=mixUnit(),i=clamp(Math.floor(p[1]/H*o.h),0,o.h-1)*o.w+clamp(Math.floor(p[0]/W*o.w),0,o.w-1),id=o.use[255-o.d[i*4+3]];if(id&&id!==S.mix.sel){S.mix.sel=id;renderPanel()}}});
scr.addEventListener('pointermove',e=>{const o=mxP.get(e.pointerId);if(!o)return;const p=mixAt(e);if(mxCut){mxP.set(e.pointerId,p);if(mxP.keys().next().value===e.pointerId){mxCut.push(p.map(v=>Math.round(v*10)/10));paint()}return}
 if(Math.hypot(p[0]-o[0],p[1]-o[1])<.5)return;let z=1;if(mxP.size===2){const q=[...mxP].find(([i])=>i!==e.pointerId)[1],a=Math.hypot(o[0]-q[0],o[1]-q[1]);if(a>4)z=Math.hypot(p[0]-q[0],p[1]-q[1])/a}mixMove((p[0]-o[0])/mxP.size,(p[1]-o[1])/mxP.size,z);mxP.set(e.pointerId,p)});
function mixUp(e){if(!mxP.delete(e.pointerId)||mxP.size)return;if(!mxCut){if(snap()!==last){commit();renderPanel();req()}return}
 const c=mxCut,X=c.map(p=>p[0]),Y=c.map(p=>p[1]);if(e.type!=='pointerup'||Math.max(...X)-Math.min(...X)<20||Math.max(...Y)-Math.min(...Y)<20){mxCut=[];paint();if(e.type==='pointerup')toast('DRAW A\nBIGGER LOOP');return}
 const id=mixSel(),p=mixPlace(id,0,1),st=Math.max(1,Math.ceil(c.length/90));S.mix.cut[id]=c.filter((_,i)=>i%st===0).map(([x,y])=>[+((x-p.x)/(p.cv.width*p.s)).toFixed(3),+((y-p.y)/(p.cv.height*p.s)).toFixed(3)]);mxCut=null;snd('snap');mixGo()}
['pointerup','pointercancel'].forEach(t=>scr.addEventListener(t,mixUp));
scr.addEventListener('wheel',e=>{if(!mixHands()||mxCut)return;e.preventDefault();mixMove(0,0,e.deltaY<0?1.08:1/1.08);clearTimeout(mxT);mxT=setTimeout(()=>{commit();renderPanel()},400)},{passive:false});
/* the scissors' line, drawn over the picture */
function mixLine(){if(!mxCut||mxCut.length<2)return;const k=scr.width/mixUnit()[0];sctx.lineJoin='round';for(const[w,c]of[[5,'#111'],[2.4,'#fff']]){sctx.strokeStyle=c;sctx.lineWidth=w*k;sctx.beginPath();mxCut.forEach((p,i)=>sctx[i?'lineTo':'moveTo'](p[0]*k,p[1]*k));sctx.stroke()}}
