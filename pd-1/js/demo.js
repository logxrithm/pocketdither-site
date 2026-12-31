/* PocketDither PD-1: The DEMO TAPE: pictures drawn by code, so there's something to play with before
   any photo is loaded. Same language as the test card: pure forms, one light, lots of quiet space, and only
   its colors. (Four cartoony ones came first. Too playful for this machine, but kept in lab/cartoons.html.)
   Each is a formula: give it a spot on a 960 x 720 page and it answers with a color, 0 to 255. */

/* ================= drawing tools ================= */
const dMix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const dDim=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
const dStep=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
/* a color somewhere along a list of colors */
const dRamp=(L,t)=>{t=clamp(t,0,1)*(L.length-1);const i=Math.min(L.length-2,t|0);return dMix(L[i],L[i+1],t-i)};
const D={paper:hex2('#f4f2ec'),paper2:hex2('#d5d0c5'),ink:hex2('#111111'),coal:hex2('#3a3631'),white:hex2('#fbf9f3'),red:hex2('#e53b2c'),orange:hex2('#ff8a1f'),green:hex2('#2fa84f'),blue:hex2('#2a5bd7')};
/* light from the upper left on a surface facing (x, y, z), with a little glow from below and a soft shine */
const dLit=(c,x,y,z,shine=.5)=>{const l=Math.max(0,-.5*x-.6*y+.624*z),v=.06+l*1.02+.13*Math.max(0,y)*(1-z),s=Math.pow(Math.max(0,2*l*z-.624),18)*shine;return[c[0]*v+255*s,c[1]*v+255*s,c[2]*v+255*s]};
/* a ball: nothing if the spot misses it */
const dBall=(X,Y,cx,cy,r,c,shine)=>{const x=(X-cx)/r,y=(Y-cy)/r,q=x*x+y*y;return q<1?dLit(c,x,y,Math.sqrt(1-q),shine):null};
const dSpot=(X,Y,cx,cy,rx,ry)=>Math.exp(-(((X-cx)/rx)**2+((Y-cy)/ry)**2));

const DEMOS={
/* a dark ball, thin rings, four small ones going round it */
ORBIT:(()=>{const c=Math.cos(-.32),s=Math.sin(-.32),cx=480,cy=338,rings=[[366,92],[268,66]],at=(k,a)=>{const x=rings[k][0]*Math.cos(a),y=rings[k][1]*Math.sin(a);return[cx+x*c-y*s,cy+x*s+y*c]};
 const balls=[[0,.95,46,D.red],[0,3.75,26,D.blue],[1,2.5,20,D.orange],[1,5.6,14,D.green]].map(([k,a,r,col])=>[...at(k,a),r,col,Math.sin(a)>0]);
 return(X,Y)=>{let o=dMix(D.paper,D.paper2,Y/720);o=dDim(o,(1-.5*dSpot(X,Y,520,640,190,20))*(1-.22*dSpot(X,Y,540,642,330,46)));
  const x=(X-cx)*c+(Y-cy)*s,y=-(X-cx)*s+(Y-cy)*c;let hit=false;for(const[a,b]of rings){const e=Math.hypot(x/a,y/b),g=Math.hypot(x/a/a,y/b/b)/e;if(Math.abs(e-1)/g<1.9)hit=true}
  const small=f=>{for(const[bx,by,r,col,near]of balls)if(near===f){const q=dBall(X,Y,bx,by,r,col);if(q)return q}};
  const front=small(true);if(front)return front;if(hit&&y>0)return D.ink;const big=dBall(X,Y,cx,cy,176,[215,208,197],.55);if(big)return big.map(v=>v*v/255*.55+v*.45);return small(false)||(hit?D.coal:o)}})(),

/* the moment the light comes round the edge, over still water */
ECLIPSE:(()=>{const R=[hex2('#06070c'),hex2('#1d1016'),hex2('#6e1f14'),hex2('#e2501d'),hex2('#ffb057'),hex2('#fff3da'),hex2('#ffffff')],cx=480,cy=286,r=158;
 const sky=(X,Y)=>{const dx=X-cx,dy=Y-cy,d=Math.hypot(dx,dy)-r,a=(dx*.62-dy*.78)/(d+r);if(d<0)return .015+.05*Math.max(0,(-dx*.62+dy*.78)/r)*(1+d/r);const side=.34+.66*Math.pow(.5+.5*a,2.2),gem=Math.hypot(dx-r*.62,dy+r*.78);return Math.min(1,side*(.95*Math.exp(-d/20)+.5*Math.exp(-d/95))+.1*Math.exp(-d/260)+1.1*Math.exp(-gem/17)+.3*Math.exp(-gem/70))};
 return(X,Y)=>{const H=548;if(Y<H)return dRamp(R,sky(X,Y)+.12*Math.exp(-(H-Y)/16)*Math.exp(-(((X-560)/330)**2)));const t=Y-H,w=Math.sin(t*(.62-t*.0014)+Math.sin(X*.006+t*.05)*1.6),v=sky(X+w*(2+t*.16),H-t*1.55-w*t*.05);return dRamp(R,(v*.78+.05*Math.exp(-t/20))*(.72+.28*w)+.012)}})(),

/* one archway behind another, a hard sun, somebody small at the end */
ARCHES:(()=>{const V=[500,452],arch=(X,Y,s)=>{const x=(X-V[0])/s+V[0]-470,y=(Y-V[1])/s+V[1];return(y<330?Math.hypot(x,y-330)-300:Math.max(Math.abs(x)-300,y-700))*s},wall=[hex2('#f6f1e6'),hex2('#f3dcc0'),hex2('#f2a765'),hex2('#ec6a30'),hex2('#b33520')];
 return(X,Y)=>{for(let k=0;k<6;k++){const s=.735**k,b=s*.87,c=dRamp(wall,k/5);if(arch(X,Y,s)>0){let v=.99-.1*(Y/720);if(k){const p=.735**(k-1)*.87;v*=1-.52*dStep(-5*s,5*s,arch(X-74*s,Y-58*s,p))}return dDim(c,v)}if(arch(X,Y,b)>0){const x=X-V[0],y=(Y-V[1])/s+V[1],fl=y>676-(676-452)*.0&&Math.abs(x)/s<268;if(fl)return dDim(c,.78);const n=y<330?Math.atan2(y-330,(X-V[0])/s+30)/Math.PI:(x<0?-1:0);return dDim(c,y<330?.36+.34*Math.cos(n*Math.PI)**1*.5+.17:x<0?.3:.88)}}
  const ball=dBall(X,Y,506,470,17,D.coal,.6);return ball||dMix(hex2('#2a5bd7'),hex2('#bcd6ee'),dStep(330,500,Y))}})(),

/* raked sand around a stone */
STONE:(()=>{const S=[[560,322,168,116,-.35],[214,520,64,46,.5]].map(([x,y,a,b,r])=>[x,y,a,b,Math.cos(r),Math.sin(r)]),dist=(X,Y,s)=>{const x=(X-s[0])*s[4]+(Y-s[1])*s[5],y=-(X-s[0])*s[5]+(Y-s[1])*s[4],e=Math.hypot(x/s[2],y/s[3]);return[(e-1)*Math.min(s[2],s[3])*(1+.25*Math.min(1,e-1)),x/s[2],y/s[3],e]},G=23;
 const h=(X,Y)=>{const a=dist(X,Y,S[0])[0],b=dist(X,Y,S[1])[0],na=G*6,nb=G*4;const w=p=>.5-.5*Math.cos(p/G*Math.PI*2),t=Math.min(a-na,b-nb);return t<0?w(a-na<b-nb?a:b)*dStep(0,14,-t):w(Y+7*Math.sin(X*.004+1))*dStep(0,14,t)};
 return(X,Y)=>{for(const s of S){const[,x,y,e]=dist(X,Y,s);if(e<1){const nx=(X-s[0])/s[2],ny=(Y-s[1])/s[3],q=Math.pow(e,3.2),z=Math.sqrt(1-q*.98),k=Math.sqrt(1-z*z)/Math.max(.001,Math.hypot(nx,ny));return dLit([96,92,88],nx*k,ny*k,z,.42)}}
  const o=dBall(X,Y,808,588,27,D.orange);if(o)return o;const g=h(X,Y),gx=h(X+1.5,Y)-g,gy=h(X,Y+1.5)-g;let v=.84+(gx*.8+gy*1.1)*.78;v*=1-.62*dSpot(X,Y,622,392,196,122)*dStep(-10,30,dist(X,Y,S[0])[0]+22);v*=1-.55*dSpot(X,Y,238,548,76,50);v*=1-.6*dSpot(X,Y,822,604,34,24);return dDim(D.white,clamp(v*(1.04-Y/720*.12),.05,1))}})(),

/* sheets of paper, stacked in waves */
FOLDS:(()=>{const C=['#fbf8f0','#efe8da','#f7cf9c','#ff9a45','#f2592a','#b92f22','#5a1f22','#231a1c','#0e0d0e'].map(hex2),y=(k,X)=>-70+k*90+64*Math.sin(X*.0056+k*.52+.4)+24*Math.sin(X*.0118-k*.9);
 return(X,Y)=>{let k=0;while(k<8&&Y>y(k+1,X))k++;const up=Y-y(k,X),down=k<8?y(k+1,X)-Y:200,tilt=.5+.5*Math.sin(X*.0056+k*.52+1.6);let v=(.8+.2*tilt)*(1-.62*Math.exp(-down/24))*(1-.16*Math.exp(-down/80));const c=dDim(C[k],v),rim=k?Math.exp(-up/3)*.45:0;return dMix(c,D.white,rim*(k<7?1:.5))}})(),

/* tall tubes, all the greys and four colors */
TUBES:(()=>{const H=[250,336,410,462,486,470,420,352,286,236,214],C=[D.ink,hex2('#35312d'),D.blue,hex2('#6d675f'),D.green,hex2('#958f86'),D.orange,hex2('#bdb7ad'),D.red,hex2('#dcd7cd'),D.white],G=604,w=62;
 const tube=(X,Y)=>{const i=Math.floor((X-139)/w);if(i<0||i>10)return null;const x=(X-139-i*w-w/2)/27,top=G-H[i]+27;if(Math.abs(x)>1||Y>G)return null;const y=Y<top?(Y-top)/27:0,q=x*x+y*y;if(q>1)return null;return dDim(dLit(C[i],x*.96,y,Math.sqrt(1-q*.92),.35),1-.4*Math.exp(-(G-Y)/70))};
 return(X,Y)=>{const o=tube(X,Y);if(o)return o;let b=Y<G?dMix(D.paper,D.paper2,Y/G*.8):dMix(D.white,D.paper2,(Y-G)/140);if(Y>=G){const m=tube(X,2*G-Y-.5);if(m)b=dMix(m,b,.45+.55*dStep(0,110,Y-G))}else{const s=tube(X-26,Y+18);if(s)b=dDim(b,.84)}return b}})()
};
/* draw one, any width. Then look again, closer, wherever there's an edge, so edges come out smooth */
function demoPic(n,w=960){const f=DEMOS[n],h=Math.round(w*.75),z=960/w,c=mk(w,h),x=c.getContext('2d'),I=x.createImageData(w,h),d=I.data;
 for(let j=0,i=0;j<h;j++)for(let k=0;k<w;k++,i+=4){const p=f((k+.5)*z,(j+.5)*z);d[i]=p[0];d[i+1]=p[1];d[i+2]=p[2];d[i+3]=255}
 const o=d.slice(),far=(a,b)=>Math.abs(o[a]-o[b])+Math.abs(o[a+1]-o[b+1])+Math.abs(o[a+2]-o[b+2])>42;
 for(let j=1,i;j<h-1;j++)for(let k=1;k<w-1;k++){i=(j*w+k)*4;if(!(far(i,i-4)||far(i,i+4)||far(i,i-w*4)||far(i,i+w*4)))continue;let r=0,g=0,b=0;for(let q=0;q<9;q++){const p=f((k+(q%3+.5)/3)*z,(j+((q/3|0)+.5)/3)*z);r+=clamp(p[0],0,255);g+=clamp(p[1],0,255);b+=clamp(p[2],0,255)}d[i]=r/9;d[i+1]=g/9;d[i+2]=b/9}
 x.putImageData(I,0,0);return c}

/* SHOW OFF: every picture has a look made for it: style, palette, knobs, pads left on (sq), loop (mo) */
const SHOWS={
 ORBIT:{cat:'ORD',algo:'B8',pal:'TCD',v:{px:2,con:10,mamt:28},mo:{on:true,len:4,auto:{SHADOW:1}}},
 ECLIPSE:{cat:'DIFF',algo:'ATK',pal:'SUN',v:{px:2,con:0,gam:1.5},mo:{on:true,len:4,auto:{DRIFT:1}}},
 ARCHES:{cat:'HALF',algo:'HDT',pal:'TCD',v:{px:1,cell:5,con:10,gam:1.4},sq:[{k:'DIVE',a:.8,x:.5,t:1}],mo:{on:true,len:4,auto:{}}},
 STONE:{cat:'DIFF',algo:'ATK',pal:'NWS',v:{px:2,con:15,gam:.8},sq:[{k:'MOIRE',a:.35,x:.5,t:1}],mo:{on:true,len:4,auto:{}}},
 FOLDS:{cat:'ORD',algo:'B4',pal:'NEO',v:{px:2,con:10},mo:{on:true,len:4,auto:{WIGGLE:1,CYCLE:1}}},
 TUBES:{cat:'ORD',algo:'B4',pal:'PGR',v:{px:3,con:15},mo:{on:true,len:4,auto:{'INK DROP':1}}}
};
/* where a demo picture is on the tape; put there if it isn't yet. -1 = the tape is full */
function demoLoad(n){let i=tape.findIndex(t=>t.demo===n);if(i<0){if(tape.length>=12){toast('TAPE FULL\n12 MAX');return -1}addTape(n,demoPic(n));i=tape.length-1;tape[i].demo=n}return i}
function demoPick(n){mixCutOff();if(mixOn()){const p=mixIds(),h=tape.find(t=>t.demo===n);if(p.length>3&&!(h&&p.includes(h.id))){toast('COLLAGE FULL\n4 MAX');return}}
 const i=demoLoad(n);if(i<0)return;shown='';snd('snap');say(n+' is on the screen');if(mixOn()){mixPick(tape[i].id);return}act=i;renderPanel();req()}
/* the chosen picture gets its look first, the next tap brings the next picture and its look */
let shown='';
function showOff(){mixCutOff();recOff();const N=Object.keys(SHOWS),at=N.indexOf(tape[act].demo),n=at<0||shown===N[at]?N[(N.indexOf(shown)+1)%N.length]:N[at],i=demoLoad(n);if(i<0)return;pushHist(look());S.mix.on=false;act=i;shown=n;const L=lookOf(SHOWS[n]);if(calm())L.mo.on=false;applyL(L);commit();renderPanel();req();snd('conf');toast('DEMO '+(N.indexOf(n)+1)+'/'+N.length+'\n'+n)}
/* the little pictures, drawn once */
const dTh={};
const demoRow=()=>`<div class="hr dh"><span class="st">DEMO TAPE</span><button class="k sm" data-a="showoff" data-i="SHOW OFF|A demo picture with a look made for it. Tap again for the next. UNDO brings your look back.">SHOW OFF</button></div><div class="demos">${Object.keys(DEMOS).map(n=>{const t=mixOn()?tape.find(t=>t.id===S.mix.sel):tape[act],on=t&&t.demo===n;return `<button class="dm${on?' sel':''}" data-a="demo" data-v="${n}" aria-label="Demo picture, ${n}" data-i="${n}|A picture to play with, no photo needed."><img src="${dTh[n]||(dTh[n]=demoPic(n,192).toDataURL('image/jpeg',.8))}" alt=""></button>`}).join('')}</div>`;
