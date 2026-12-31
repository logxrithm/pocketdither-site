/* PocketDither PD-1: SHUFFLE, its quality guard, and FROM IMAGE palettes. */

/* ================= shuffle ================= */
function hsl(h,s,l){h=((h%360)+360)%360;const f=n=>{const kk=(n+h/30)%12,a=s*Math.min(l,1-l);return l-a*Math.max(-1,Math.min(kk-3,9-kk,1))};return toHex(f(0)*255,f(8)*255,f(4)*255)}
function genPal(R){const h=R()*360,n=2+Math.floor(R()*3),cols=[hsl(h,.35,.07+R()*.07),hsl(h+180*R(),.25+R()*.3,.88+R()*.07)];for(let i=0;i<n-2;i++)cols.splice(1,0,hsl(h+60+R()*240,.55+R()*.4,.4+R()*.22));return cols}
function wpick(pool,R){const t=pool.reduce((a,p)=>a+p[1],0);let x=R()*t;for(const p of pool){if((x-=p[1])<=0)return p[0]}return pool[0][0]}
function mut(L,k,I,R,G){const p=PM[k],r=G?p.gr:[p.min,p.max],tgt=r[0]+R()*(r[1]-r[0]);let v=L.v[k]+(tgt-L.v[k])*Math.max(.15,I);if(G)v=clamp(v,r[0],r[1]);v=Math.round(v/p.st)*p.st;L.v[k]=+v.toFixed(2)}
function mutate(base,I,R){const L=JSON.parse(JSON.stringify(base)),G=S.guard;
 if(!S.locks.algo){if(I>=.35){let cat=L.cat;if(I>=.7)cat=wpick(Object.entries(CARTS[S.cart].w),R);const list=ALG[cat];L.cat=cat;L.algo=list[Math.floor(R()*list.length)][0]}PRM[L.cat].forEach(p=>mut(L,p[0],I,R,G))}
 if(!S.locks.tone){['bri','con','gam'].forEach(k=>mut(L,k,I,R,G));const sw=src().width,big=['HALF','PAT','TXT'].includes(L.cat),lo=big?1:Math.max(1,Math.ceil(sw/480)),hi=big?2:Math.max(lo,Math.floor(sw/160));if(G)L.v.px=clamp(Math.round(L.v.px+(lo+R()*(hi-lo)-L.v.px)*Math.max(.3,I)),lo,hi);else mut(L,'px',I,R,false);if(I>.5&&R()<.15)L.inv=!L.inv}
 if(!S.locks.pal&&I>=.35){if(I>.7&&R()<.4){L.pal=genPal(R);L.palK='GEN'}else{let ks=[...CARTS[S.cart].pk,...LIB];const my=S.pals.map(p=>p.k);/* saved palettes join in, up to about one in three */if(my.length&&R()<Math.min(.35,my.length/(my.length+ks.length)))ks=my;const kk=ks[Math.floor(R()*ks.length)];L.pal=[...palOf(kk)];L.palK=kk}}
 if(!S.locks.fx&&I>=.5){['grain','chroma','scan'].forEach(k=>L.v[k]=0);const cnt=Math.floor(R()*3);for(let i=0;i<cnt;i++){const k=['grain','chroma','scan'][Math.floor(R()*3)],p=PM[k],r=G?p.gr:[p.min,p.max];L.v[k]=Math.round(r[0]+R()*(r[1]-r[0]))}}
 return L}
function score(L,cv){const st=render(cv||src(),{...L,sq:[]},120,true).st;let s=0;if(st.mean>.2&&st.mean<.8)s++;if(st.sd>.18)s++;if(st.cv>=2)s++;if(Math.abs(st.corr)>(L.cat==='GLT'?.2:.35))s++;return s/4}
/* with a collage, HISTORY also keeps each photo's own dots */
function pushHist(L){S.hist.unshift(mixOn()?{L,d:JSON.parse(JSON.stringify(S.mix.d))}:{L});S.hist=S.hist.slice(0,6)}
function shuffle(){if(!src())return;if(mixOne()&&S.locks.algo&&S.locks.tone){toast('UNLOCK ALGO\nOR TONE');return}busy(true);setTimeout(shuffleRun,20)}
function shuffleRun(){const base=look(),Rr=rng((Math.random()*1e9)|0),I=S.int/100;let best=null,bs=-1;if(mixOne())bs=mixShuffleOne(I,Rr)?1:0;else{for(let t=0;t<(S.guard?6:1);t++){const L=mutate(base,I,Rr);if(!S.guard){best=L;break}const sc=score(L);if(sc>bs){bs=sc;best=L}if(sc>=1)break}
 pushHist(base);applyL(best);if(mixOn())mixShuffleAll(I,Rr)}
 commit();renderPanel();req();snd('snap');say('New look. '+lookName());setTimeout(()=>whenDrawn().then(()=>{busy(false);if(S.guard&&bs>=1)goodBlink()}),250)}

/* ================= palette from image ================= */
function fromImg(){const s=mixPic();if(!s)return;const c=mk(48,Math.max(8,Math.round(48*s.height/s.width))),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(s,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height).data,px=[];for(let i=0;i<d.length;i+=4)px.push([d[i],d[i+1],d[i+2]]);px.sort((a,b)=>lum(a[0],a[1],a[2])-lum(b[0],b[1],b[2]));const K=4;let cen=[0,1,2,3].map(i=>px[Math.floor((i+.5)/K*px.length)].slice());
 for(let it=0;it<8;it++){const ac=cen.map(()=>[0,0,0,0]);px.forEach(p=>{const i=near(cen,p[0],p[1],p[2]);ac[i][0]+=p[0];ac[i][1]+=p[1];ac[i][2]+=p[2];ac[i][3]++});cen=cen.map((q,i)=>ac[i][3]?[ac[i][0]/ac[i][3],ac[i][1]/ac[i][3],ac[i][2]/ac[i][3]]:q)}
 cen.sort((a,b)=>lum(a[0],a[1],a[2])-lum(b[0],b[1],b[2]));cen[0]=cen[0].map(v=>v*.55);cen[K-1]=cen[K-1].map(v=>v+(255-v)*.45);S.pal=cen.map(q=>toHex(q[0],q[1],q[2]));S.palK='IMG'}
