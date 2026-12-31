/* PocketDither PD-1: the dithering engine: photo + look in, finished picture out.
   makeCore() is pure number work with no page elements: it runs on the page for small
   previews and in a background worker for the main picture. The worker is built from
   makeCore's own text, so there is one engine, and it also works from a double-clicked
   file (where loading a worker script is blocked). So makeCore may only use what it
   defines itself, its arguments, and the names listed in workerCode(). */

/* ================= engine core ================= */
function makeCore(glyph){
const RAMP=' .:-=+*#%@';
const BAY={};
function bayer(n){if(BAY[n])return BAY[n];let m=[[0]];while(m.length<n){const s=m.length,o=[];for(let y=0;y<s*2;y++){o[y]=[];for(let x=0;x<s*2;x++)o[y][x]=m[y%s][x%s]*4+[[0,2],[3,1]][(y/s)|0][(x/s)|0]}m=o}const N=n*n;return BAY[n]=m.map(r=>r.map(v=>(v+.5)/N))}
const CLDM=[[12,5,6,13],[4,0,1,7],[11,3,2,8],[15,10,9,14]].map(r=>r.map(v=>(v+.5)/16));
function near(P,r,g,b){let bi=0,bd=1e18;for(let i=0;i<P.length;i++){const p=P[i],dr=r-p[0],dg=g-p[1],db=b-p[2],d=dr*dr*.3+dg*dg*.59+db*db*.11;if(d<bd){bd=d;bi=i}}return bi}
const lumAt=(f,i)=>(f[i*3]*.299+f[i*3+1]*.587+f[i*3+2]*.114)/255;
function diffuse(f,o,w,h,P,K,s,serp){const e=Float32Array.from(f),ks=K[0],dv=K[1];for(let y=0;y<h;y++){const rev=serp&&(y&1),x0=rev?w-1:0,x1=rev?-1:w,dx=rev?-1:1;for(let x=x0;x!==x1;x+=dx){const i=y*w+x,j=i*3,r=e[j],g=e[j+1],b=e[j+2],ni=near(P,r,g,b),p=P[ni];o[i]=ni;const er=(r-p[0])*s/dv,eg=(g-p[1])*s/dv,eb=(b-p[2])*s/dv;for(let t=0;t<ks.length;t++){const q=ks[t],xx=x+q[0]*dx,yy=y+q[1];if(xx<0||xx>=w||yy>=h)continue;const k=(yy*w+xx)*3,wt=q[2];e[k]+=er*wt;e[k+1]+=eg*wt;e[k+2]+=eb*wt}}}}
function pxsort(f,w,h,v,dir){const V=dir==='V',lines=V?w:h,len=V?h:w,th=v.gthr/100,maxRun=Math.max(4,Math.round(len*v.amount/100));for(let l=0;l<lines;l++){const idx=k=>V?k*w+l:l*w+k;let s=0;while(s<len){while(s<len&&lumAt(f,idx(s))<th)s++;let e=s;while(e<len&&e-s<maxRun&&lumAt(f,idx(e))>=th)e++;if(e-s>1){const arr=[];for(let k=s;k<e;k++){const j=idx(k)*3;arr.push([f[j],f[j+1],f[j+2]])}arr.sort((A,B)=>lum(A[0],A[1],A[2])-lum(B[0],B[1],B[2]));for(let k=s;k<e;k++){const j=idx(k)*3,p=arr[k-s];f[j]=p[0];f[j+1]=p[1];f[j+2]=p[2]}}s=e+1}}}
function tiles(f,w,h,v,R){const T=Math.max(4,Math.round(Math.min(w,h)/10)),cx=Math.floor(w/T),cy=Math.floor(h/T),n=cx*cy,sw=Math.round(n*v.amount/100*.5);for(let s=0;s<sw;s++){const a=Math.floor(R()*n),b=Math.floor(R()*n);if(a===b)continue;const ax=(a%cx)*T,ay=((a/cx)|0)*T,bx=(b%cx)*T,by=((b/cx)|0)*T;for(let y=0;y<T;y++)for(let x=0;x<T;x++){const i=((ay+y)*w+ax+x)*3,j=((by+y)*w+bx+x)*3;for(let c=0;c<3;c++){const t=f[i+c];f[i+c]=f[j+c];f[j+c]=t}}}}
function rowshift(o,w,h,v,dir,R){const V=dir==='V',lines=V?w:h,len=V?h:w,tmp=new Uint8Array(len);let l=0;while(l<lines){const band=1+Math.floor(R()*6);if(R()<v.amount/100){const sh=Math.round((R()-.5)*len*v.amount/100*.6);for(let b=l;b<Math.min(lines,l+band);b++){for(let k=0;k<len;k++)tmp[k]=o[V?k*w+b:b*w+k];for(let k=0;k<len;k++){const src=((k-sh)%len+len)%len;o[V?k*w+b:b*w+k]=tmp[src]}}}l+=band}}
/* ---- SQUEEZE: effects held by a finger. Each is {k:name, a:how hard 0..1, x:sideways 0..1, t:seconds} ---- */
const NT=(()=>{const R=rng(9);return Array.from({length:512},R)})();
const wob=x=>{const i=Math.floor(x),f=x-i,s=f*f*(3-2*f);return NT[i&511]*(1-s)+NT[(i+1)&511]*s};
let RN=null;const rnd=n=>{if(!RN||RN.length<n){const R=rng(4);RN=new Float32Array(n);for(let i=0;i<n;i++)RN[i]=R()}return RN};
function warp(d,w,h,fn){const o=new Uint8ClampedArray(d.length),p=[0,0];for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){fn(x,y,p);const j=(clamp(Math.round(p[1]),0,h-1)*w+clamp(Math.round(p[0]),0,w-1))*4;o[i]=d[j];o[i+1]=d[j+1];o[i+2]=d[j+2];o[i+3]=d[j+3]}return o}
function boxblur(s,w,h,r){const t=new Float32Array(s.length),o=new Float32Array(s.length),n=2*r+1;for(let y=0;y<h;y++){let a=0;for(let k=-r;k<=r;k++)a+=s[y*w+clamp(k,0,w-1)];for(let x=0;x<w;x++){t[y*w+x]=a/n;a+=s[y*w+Math.min(w-1,x+r+1)]-s[y*w+Math.max(0,x-r)]}}for(let x=0;x<w;x++){let a=0;for(let k=-r;k<=r;k++)a+=t[clamp(k,0,h-1)*w+x];for(let y=0;y<h;y++){o[y*w+x]=a/n;a+=t[Math.min(h-1,y+r+1)*w+x]-t[Math.max(0,y-r)*w+x]}}return o}
/* these change the photo before it is dithered; u keeps them the same size at any resolution */
const PRE={
 MELT(d,w,h,a,x0,t){const u=w/200,n=new Float32Array(w);for(let x=0;x<w;x++)n[x]=Math.min(1,(wob(x/u*.13+3)*.7+wob(x/u*.41+40)*.3)*(1+.12*Math.sin(t*1.7+x/u*.05)));const lean=(x0-.5)*a*w*.5;return warp(d,w,h,(x,y,p)=>{p[0]=x+Math.sin(y/u*.09+t*2)*a*2*u-lean*y/h;p[1]=y*(1-a*.92*n[x])})},
 FLIP(d,w,h,a,x0){const o=d.slice(),R=a*Math.hypot(w,h)*.95,cx=x0*w,cy=h*.45,b=w*.13;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){const r=Math.hypot(x-cx,y-cy);if(r<R&&!(Math.floor((R-r)/b)&1)){o[i]=255-d[i];o[i+1]=255-d[i+1];o[i+2]=255-d[i+2]}}return o},
 MAGNET(d,w,h,a,x0){const mx=x0*w,my=h*.45,R=Math.max(w,h)*.62;return warp(d,w,h,(x,y,p)=>{const X=x-mx,Y=y-my,r=Math.hypot(X,Y);if(r>R){p[0]=x;p[1]=y;return}const k=1-r/R,th=a*4.6*k*k,z=1-a*.35*k,c=Math.cos(th),s=Math.sin(th);p[0]=mx+(X*c-Y*s)*z;p[1]=my+(X*s+Y*c)*z})},
 TEAR(d,w,h,a,x0,t){const R=rng(Math.floor(t*7)*13+5),sh=new Float32Array(h+w),u=h/150;let y0=0;while(y0<h){const n=Math.max(1,Math.round((3+Math.floor(R()*18))*u)),s=R()<.35+a*.5?(R()-1+x0)*w*a*.9:0;for(let i=0;i<n;i++)sh[y0+i]=s;y0+=n}return warp(d,w,h,(x,y,p)=>{p[0]=((x-Math.round(sh[y]))%w+w)%w;p[1]=y})},
 /* flat areas swell into blocks, busy areas keep their detail */
 CRUSH(d,w,h,a){const o=d.slice(),B=2**Math.max(2,Math.round(Math.log2(w/6.25))),lo=Math.max(2,B/16),thr=a*a*.045,ln=Math.max(1,Math.round(w/500));
  const go=(x0,y0,s)=>{if(x0>=w||y0>=h)return;const x1=Math.min(w,x0+s),y1=Math.min(h,y0+s);let n=0,l=0,l2=0,r=0,g=0,b=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*w+x)*4,q=(d[i]*.299+d[i+1]*.587+d[i+2]*.114)/255;n++;l+=q;l2+=q*q;r+=d[i];g+=d[i+1];b+=d[i+2]}
   if(s>lo&&l2/n-(l/n)**2>thr){const z=s/2;go(x0,y0,z);go(x0+z,y0,z);go(x0,y0+z,z);go(x0+z,y0+z,z);return}
   for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*w+x)*4,e=s>lo*2&&(x<x0+ln||y<y0+ln)?.55:1;o[i]=r/n*e;o[i+1]=g/n*e;o[i+2]=b/n*e}};
  for(let y=0;y<h;y+=B)for(let x=0;x<w;x+=B)go(x,y,B);return o},
 /* coral grows out of the photo's own edges. Worked out small, then laid over the photo's tones so it stays recognizable */
 GROW(d,w,h,a){const W=Math.min(w,260),H=Math.max(2,Math.round(h*W/w)),n=W*H,s=new Float32Array(n);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(Math.min(h-1,Math.round((y+.5)*h/H-.5))*w+Math.min(w-1,Math.round((x+.5)*w/W-.5)))*4;s[y*W+x]=(d[i]*.299+d[i+1]*.587+d[i+2]*.114)/255}
  let v=s.slice();const it=3+Math.round(a*9);for(let k=0;k<it;k++){const b1=boxblur(v,W,H,1),b2=boxblur(v,W,H,3);for(let i=0;i<n;i++)v[i]=clamp(v[i]+(b1[i]-b2[i])*1.5+(s[i]-b2[i])*.1,0,1)}
  const m=boxblur(v,W,H,3),o=new Uint8ClampedArray(d.length);for(let i=0;i<n;i++)v[i]-=m[i];
  for(let y=0,i=0;y<h;y++){const fy=clamp((y+.5)*H/h-.5,0,H-1),y0=fy|0,y1=Math.min(H-1,y0+1),ty=fy-y0;for(let x=0;x<w;x++,i+=4){const fx=clamp((x+.5)*W/w-.5,0,W-1),q=fx|0,x1=Math.min(W-1,q+1),tx=fx-q,z=(v[y0*W+q]*(1-tx)+v[y0*W+x1]*tx)*(1-ty)+(v[y1*W+q]*(1-tx)+v[y1*W+x1]*tx)*ty,g=z*a*300;o[i]=d[i]+g;o[i+1]=d[i+1]+g;o[i+2]=d[i+2]+g;o[i+3]=d[i+3]}}return o}
};
/* these replace the dithering: test(x,y,darkness) says ink or paper */
const SCREEN={
 DIVE(w,h,a,x0,t){const f=(t*.55)%1,c=(4+a*4)*clamp(w/320,1,3)*Math.pow(2,f),cx=w*x0,cy=h/2,k=1.12/(Math.PI*(1+3*f));return(x,y,D)=>{const u=(x-cx)/c,v=(y-cy)/c,r=D*k,p=u-Math.round(u),q=v-Math.round(v),p2=u-.5-Math.round(u-.5),q2=v-.5-Math.round(v-.5);return p*p+q*q<r||p2*p2+q*q<r*f||p*p+q2*q2<r*f||p2*p2+q2*q2<r*f}},
 MOIRE(w,h,a,x0,t){const z=clamp(w/320,1,3),s=Math.PI*2/(4.6*z),g=a*.2*(1+.35*Math.sin(t*.9))*Math.min(1,200*z/w)*(x0<.5?-1:1)*(.6+Math.abs(x0-.5)*2),c=Math.cos(g),n=Math.sin(g);return(x,y,D)=>{const X=x-w/2,Y=y-h/2;return D>.5+.24*(Math.sin(Y*s)+Math.sin(((X*n+Y*c)*(1+a*.05)+t*2*z)*s))}}
};
/* loose dots fall and pile up */
function spill(o,w,h,a,lt){const R=rnd(w*h),q=o.slice();o.fill(lt);for(let x=0;x<w;x++){let pile=0;for(let y=h-1;y>=0;y--){const i=y*w+x;if(q[i]===lt)continue;const u=clamp(a*1.9-R[i]*.55-(1-y/h)*.35,0,1);o[Math.round(y+(h-1-pile-y)*u*u)*w+x]=q[i];pile++}}}
/* PATCHES, how a home computer did it: only four colors fit in each small square, the darkest one and three more, and dots are twice as wide as tall */
const Q4=bayer(4).map(r=>r.map(v=>v-.5)),Y=(r,g,b)=>r*.299+g*.587+b*.114;
/* how different two colors look: light and dark counts most */
const dist=(r,g,b,p)=>{const y=Y(r,g,b)-p[3],u=(b-p[2])*.5,v=(r-p[0])*.5;return y*y*1.5+(u-y*.5)*(u-y*.5)+(v-y*.5)*(v-y*.5)};
/* stretch the light so dull photos still use every shade, then push the colors */
function vivid(d,n,sat){const H=new Uint32Array(256),o=new Uint8ClampedArray(d.length);for(let i=0;i<n;i++)H[Y(d[i*4],d[i*4+1],d[i*4+2])|0]++;let lo=0,hi=255,t=0;while(lo<120&&(t+=H[lo])<n*.015)lo++;t=0;while(hi>135&&(t+=H[hi])<n*.015)hi--;lo*=.8;hi=255-(255-hi)*.8;
 for(let j=0;j<d.length;j+=4){const y0=Y(d[j],d[j+1],d[j+2]),y1=clamp((y0-lo)/(hi-lo),0,1)*255,k=Math.min(3,y0>1?y1/y0:1);for(let q=0;q<3;q++)o[j+q]=y1+(d[j+q]*k-y1)*sat;o[j+3]=d[j+3]}return o}
/* every way to pick three of the seven most useful colors */
const TRIO=[];for(let a=0;a<7;a++)for(let b=a+1;b<7;b++)for(let c=b+1;c<7;c++)TRIO.push([a,b,c]);
function patches(f,o,w,h,P,PL,ps,bias){const n=P.length,W=Math.ceil(w/2),A=P.map(p=>[...p,Y(...p)]),amp=clamp(230/Math.max(1,n-1),72,230),dk=PL.indexOf(Math.min(...PL)),rest=PL.map((_,i)=>i).filter(i=>i!==dk),k=Math.min(3,n-1),sets=TRIO.filter(t=>t[k-1]<n-1&&t.slice(k).every((v,i)=>v===t[k-1]+i+1)).map(t=>t.slice(0,k)),E=new Float32Array(32*n),US=new Float32Array(n);
 for(let y0=0;y0<h;y0+=8)for(let x0=0;x0<W;x0+=4){let q=0;for(let y=y0;y<y0+8;y++)for(let x=x0;x<x0+4;x++,q++){const r=Math.min(h-1,y)*w,i=(r+Math.min(w-1,x*2))*3,j=(r+Math.min(w-1,x*2+1))*3,t=Q4[(y/ps|0)&3][(x/ps|0)&3]*amp-bias;for(let c=0;c<n;c++)E[q*n+c]=dist((f[i]+f[j])/2+t,(f[i+1]+f[j+1])/2+t,(f[i+2]+f[j+2])/2+t,A[c])}
  /* the colors this square wants most, then the best three of those */
  US.fill(0);for(let p=0;p<32;p++){let a=0,b=0,m=1e12,m2=1e12;for(let c=0;c<n;c++){const e=E[p*n+c];if(e<m){m2=m;b=a;m=e;a=c}else if(e<m2){m2=e;b=c}}US[a]+=1;US[b]+=.35}const T=rest.slice().sort((a,b)=>US[b]-US[a]);
  let best=null,bs=1e15;for(const z of sets){const S=[dk,...z.map(i=>T[i])];let t=0;for(let p=0;p<32&&t<bs;p++){let m=1e12;for(const c of S){const e=E[p*n+c];if(e<m)m=e}t+=m}if(t<bs){bs=t;best=S}}
  q=0;for(let y=y0;y<y0+8;y++)for(let x=x0;x<x0+4;x++,q++){if(y>=h||x>=W)continue;let m=1e12,g=dk;for(const c of best){const e=E[q*n+c];if(e<m){m=e;g=c}}const i=y*w+x*2;o[i]=g;if(x*2+1<w)o[i+1]=g}}}
/* PAINT: fill patterns from an early paint program, from solid ink to bare paper */
const FILL=['ffffffffffffffff','ff77ffddff77ffdd','dd77dd77dd77dd77','aa77aaddaa77aadd','aa55aa55aa55aa55','ff808080ff080808','8844221188442211','8800220088002200','8000000008000000','0000000000000000'].map(t=>t.match(/../g).map(v=>parseInt(v,16)));
function fills(f,o,w,h,ps,th,ink,lt,dk){const g=new Float32Array(w*h),n=FILL.length-1;for(let i=0;i<g.length;i++)g[i]=lumAt(f,i)*255;const b=boxblur(boxblur(g,w,h,2),w,h,2);
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const k=clamp(Math.round((1-(1-b[i]/255)*(.4+th*1.2))*n),0,n),e=g[i]-b[i];o[i]=e<-30?dk:e>30?lt:FILL[k][(y/ps|0)&7]>>(7-((x/ps|0)&7))&1?ink(f[i*3],f[i*3+1],f[i*3+2]):lt}}
/* after the dots: CHROMA and SCAN */
function fx(q,w,h,v){
 if(v.chroma){const kk=Math.round(v.chroma),cp=Uint8ClampedArray.from(q);for(let y=0;y<h;y++)for(let x2=0;x2<w;x2++){const j=(y*w+x2)*4;q[j]=cp[(y*w+clamp(x2+kk,0,w-1))*4];q[j+2]=cp[(y*w+clamp(x2-kk,0,w-1))*4+2]}}
 if(v.scan){const mul=1-v.scan/100*.55;for(let y=1;y<h;y+=2)for(let x2=0;x2<w;x2++){const j=(y*w+x2)*4;q[j]*=mul;q[j+1]*=mul;q[j+2]*=mul}}
 return q}
const run=(d,w,h,L,stats)=>L.mx?mix(d,w,h,L,stats):one(d,w,h,L,stats);
/* COLLAGE: L.mx={d:[dots of each photo: null for the ALGO tab's, [category, style], or a rolled one (mix.js)], ink, turn}. The alpha of each dot in d says
   whose it is: 255 first photo, 254 second, and so on; 250 = bare paper, 249 = a dark line */
function mix(d,w,h,L,stats){const M=L.mx,n=w*h,sq=(L.sq||[]).filter(z=>z.a>.004);for(const z of sq)if(PRE[z.k])d=PRE[z.k](d,w,h,z.a,z.x,z.t);
 const v0={...L.v,chroma:0,scan:0},sub=k=>{const s=M.d[k];return{...L,mx:null,sq:sq.filter(z=>!PRE[z.k]),...(s&&!Array.isArray(s)?{...(s.f?{}:{cat:s.cat,algo:s.algo,dir:s.dir}),inv:L.inv!==!!s.inv,v:{...v0,...s.v,bri:clamp(v0.bri+s.t[0],-100,100),con:clamp(v0.con+s.t[1],-100,100),gam:clamp(v0.gam*s.t[2],.2,3)}}:s?{cat:s[0],algo:s[1],dir:'V',v:{...v0,diffuse:100,thr:128,pscale:1,cell:6,angle:45,spacing:5,thick:50,amount:55,gthr:45}}:{v:v0})}};
 const P=L.pal.map(hex2),l=P.map(p=>lum(p[0],p[1],p[2])),q=new Uint8ClampedArray(n*4),cy=L.cyc||0;let dk=0,lt=0,st=null;l.forEach((x,i)=>{if(x<l[dk])dk=i;if(x>l[lt])lt=i});
 if(M.ink){/* one ink for each photo: the most colorful first, then the one least like it. Inks are see-through, so they darken each other */
  const gap=p=>Math.max(...p)-Math.min(...p),mid=P.filter((p,i)=>i!==dk&&i!==lt).sort((a,b)=>gap(b)-gap(a)),c=mid.filter((p,i)=>!i||gap(p)>60);if(c.length<2)c.push(P[dk]);const A=c[(M.turn+cy)%c.length];let B=P[dk],far=-1;for(const p of c)if(p!==A){const e=Math.hypot(p[0]-A[0],p[1]-A[1],p[2]-A[2]);if(e>far){far=e;B=p}}
  const T=[A,B].map((ink,k)=>{const g=new Uint8ClampedArray(n*4);for(let i=0;i<g.length;i+=4){g[i]=g[i+1]=g[i+2]=d[i+k];g[i+3]=255}const s=sub(k);s.pal=['#000000','#ffffff'];s.cyc=0;s.tcol='2C';s.v={...s.v,bri:Math.min(100,s.v.bri+10),con:Math.min(100,s.v.con+14)};const r=one(g,w,h,s,stats);if(!k)st=r.st;return[r.q,ink]});
  for(let i=0;i<q.length;i+=4){for(let z=0;z<3;z++){let c=P[lt][z];for(const[t,ink]of T)if(t[i]<128)c=c*(ink[z]*.94+15)/255;q[i+z]=c}q[i+3]=255}
  return{q:fx(q,w,h,L.v),st}}
 const Q=[],m=P.length,pa=P[((L.inv?dk:lt)+cy)%m],da=P[((L.inv?lt:dk)+cy)%m];if(stats){const r=one(d,w,h,sub(0),stats);Q[0]=r.q;st=r.st}
 for(let i=0,j=0;i<n;i++,j+=4){const a=d[j+3];if(a<251){const p=a===250?pa:da;q[j]=p[0];q[j+1]=p[1];q[j+2]=p[2]}else{const k=255-a,t=Q[k]||(Q[k]=one(d,w,h,sub(k)).q);q[j]=t[j];q[j+1]=t[j+1];q[j+2]=t[j+2]}q[j+3]=255}
 return{q:fx(q,w,h,L.v),st}}
function one(d,w,h,L,stats){
 const sq=(L.sq||[]).filter(z=>z.a>.004);for(const z of sq)if(PRE[z.k])d=PRE[z.k](d,w,h,z.a,z.x,z.t);
 if(L.algo==='PCH')d=vivid(d,w*h,1.55);
 const v=L.v,n=w*h,f=new Float32Array(n*3);
 const C=v.con*2,k=(259*(C+255))/(255*(259-C)),g=1/v.gam,B=v.bri*1.28,lut=new Float32Array(256);
 for(let i=0;i<256;i++){const u=Math.pow(i/255,g)*255+B;lut[i]=clamp((u-128)*k+128,0,255)}
 const R=rng(1234),gr=v.grain*1.2,sL=stats?new Float32Array(n):null;
 for(let i=0,j=0;i<n;i++,j+=4){const z=gr?(R()-.5)*gr:0;let r=lut[d[j]]+z,G=lut[d[j+1]]+z,b=lut[d[j+2]]+z;if(L.inv){r=255-r;G=255-G;b=255-b}f[i*3]=r;f[i*3+1]=G;f[i*3+2]=b;if(sL)sL[i]=lum(d[j],d[j+1],d[j+2])}
 const P=L.pal.map(hex2),m=P.length,PL=P.map(p=>lum(p[0],p[1],p[2]));let dk=0,lt=0;PL.forEach((l,i)=>{if(l<PL[dk])dk=i;if(l>PL[lt])lt=i});
 const o=new Uint8Array(n),a=L.algo,cat=L.cat;
 const inkOf=(r,g2,b)=>{if(m<3)return dk;const i=near(P,r*.7,g2*.7,b*.7);return i===lt?dk:i};
 if(cat==='GLT'&&a==='PXS')pxsort(f,w,h,v,L.dir);
 if(cat==='GLT'&&a==='TIL')tiles(f,w,h,v,R);
 if(cat==='DIFF'||(cat==='GLT'&&a!=='BIT'))diffuse(f,o,w,h,P,cat==='DIFF'?KER[a]:KER.FS,cat==='DIFF'?v.diffuse/100:1,L.serp);
 else if(a==='PCH')patches(f,o,w,h,P,PL,v.pscale,(v.thr-128)*.6);
 else if(a==='PNT')fills(f,o,w,h,Math.max(1,Math.round(v.spacing/5)),v.thick/100,inkOf,lt,dk);
 else if(cat==='ORD'){const ps=v.pscale,sp=255/Math.max(1,m-1)*.9,bias=(v.thr-128)*.6;let M=null,N=0;if(a[0]==='B'&&a!=='BN'){N=+a[1];M=bayer(N)}else if(a==='CLD'){N=4;M=CLDM}
  for(let y=0;y<h;y++)for(let x2=0;x2<w;x2++){const i=y*w+x2,X=(x2/ps)|0,Y=(y/ps)|0;let t;if(M)t=M[Y%N][X%N];else if(a==='BN'){const q=(.06711056*X+.00583715*Y)%1;t=(52.9829189*q)%1}else if(a==='WN')t=R();else t=.5;const dd=(t-.5)*sp-bias;o[i]=near(P,f[i*3]+dd,f[i*3+1]+dd,f[i*3+2]+dd)}}
 else if(cat==='HALF'){const Sc=v.cell,an=v.angle*Math.PI/180,co=Math.cos(an),si=Math.sin(an);
  for(let y=0;y<h;y++)for(let x2=0;x2<w;x2++){const i=y*w+x2,u=x2*co+y*si,vv=-x2*si+y*co,cu=(Math.floor(u/Sc)+.5)*Sc,cv=(Math.floor(vv/Sc)+.5)*Sc,px=clamp(Math.round(cu*co-cv*si),0,w-1),py=clamp(Math.round(cu*si+cv*co),0,h-1),ci=py*w+px,D=1-lumAt(f,ci),A=(u-cu)/Sc,Bb=(vv-cv)/Sc,sd=Math.sqrt(clamp(D,0,1));let ink;
   switch(a){case'HDT':ink=Math.hypot(A,Bb)<sd*.71;break;case'HSQ':ink=Math.max(Math.abs(A),Math.abs(Bb))<sd*.5;break;case'HDM':ink=Math.abs(A)+Math.abs(Bb)<sd*.71;break;case'HEL':ink=Math.hypot(A*.75,Bb*1.35)<sd*.71;break;case'HLN':ink=Math.abs(Bb)<D*.5;break;default:ink=Math.min(Math.abs(A),Math.abs(Bb))<D*.32}
   o[i]=ink?inkOf(f[ci*3],f[ci*3+1],f[ci*3+2]):lt}}
 else if(cat==='PAT'){const Sp=v.spacing,th=v.thick/100,an=v.angle*Math.PI/180,cx0=w/2,cy0=h/2,angs=[an,an+Math.PI/2,an+Math.PI/4,an-Math.PI/4].map(t=>[Math.cos(t),Math.sin(t)]),TH=[.15,.38,.6,.8],fr=q=>((q%1)+1)%1;
  for(let y=0;y<h;y++)for(let x2=0;x2<w;x2++){const i=y*w+x2,D=1-lumAt(f,i),c0=angs[0][0],s0=angs[0][1],u=x2*c0+y*s0,vv=-x2*s0+y*c0,wd=Math.min(1,D*th*1.6);let ink=false;
   if(a==='LIN')ink=fr(vv/Sp)<wd;else if(a==='WAV')ink=fr((vv+Math.sin(u/Sp*.8)*Sp*.9)/Sp)<wd;else if(a==='RNG')ink=fr(Math.hypot(x2-cx0,y-cy0)/Sp)<wd;
   else for(let l=0;l<4&&!ink;l++){if(D>TH[l]){const cc=angs[l][0],ss=angs[l][1];ink=fr((-x2*ss+y*cc)/Sp)<th*.5}}
   o[i]=ink?inkOf(f[i*3],f[i*3+1],f[i*3+2]):lt}}
 else if(cat==='TXT'){const T=Math.max(4,v.tcell),cols=Math.ceil(w/T),rows=Math.ceil(h/T),ramp=RAMP,word=(L.word||'PD-1').toUpperCase().replace(/\s+/g,'')||'PD-1',B4=bayer(4);
  for(let cy=0;cy<rows;cy++)for(let cx=0;cx<cols;cx++){let sr=0,sg=0,sb=0,cnt=0;const y0=cy*T,x0=cx*T,y1=Math.min(h,y0+T),x1=Math.min(w,x0+T);for(let y=y0;y<y1;y++)for(let x2=x0;x2<x1;x2++){const j=(y*w+x2)*3;sr+=f[j];sg+=f[j+1];sb+=f[j+2];cnt++}
   sr/=cnt;sg/=cnt;sb/=cnt;const D=1-lum(sr,sg,sb),fg=L.tcol==='FULL'?inkOf(sr,sg,sb):dk;let gm=null,lv=0;
   if(a==='BLK')lv=Math.round(clamp(D,0,1)*4);else{const ch=a==='ASC'?ramp[Math.round(clamp(D,0,1)*(ramp.length-1))]:(D>.22?word[(cy*cols+cx)%word.length]:' ');gm=glyph(ch,T)}
   for(let y=y0;y<y1;y++)for(let x2=x0;x2<x1;x2++){const lx=x2-x0,ly=y-y0,on=gm?gm[ly*T+lx]:(lv>=4||(lv>0&&B4[ly%4][lx%4]<lv/4));o[y*w+x2]=on?fg:lt}}}
 else if(a==='BIT'){const lv=Math.max(2,Math.round(6-v.amount/25)),bs=1+Math.round(v.amount/25),st=255/(lv-1);
  for(let by=0;by<h;by+=bs)for(let bx=0;bx<w;bx+=bs){let sr=0,sg=0,sb=0,cnt=0;const y1=Math.min(h,by+bs),x1=Math.min(w,bx+bs);for(let y=by;y<y1;y++)for(let x2=bx;x2<x1;x2++){const j=(y*w+x2)*3;sr+=f[j];sg+=f[j+1];sb+=f[j+2];cnt++}const ni=near(P,Math.round(sr/cnt/st)*st,Math.round(sg/cnt/st)*st,Math.round(sb/cnt/st)*st);for(let y=by;y<y1;y++)for(let x2=bx;x2<x1;x2++)o[y*w+x2]=ni}}
 if(cat==='GLT'&&a==='RSH')rowshift(o,w,h,v,L.dir,R);
 for(const z of sq){if(SCREEN[z.k]){const test=SCREEN[z.k](w,h,z.a,z.x,z.t),mix=z.a*6,N=rnd(n);for(let y=0,i=0;y<h;y++)for(let x2=0;x2<w;x2++,i++)if(mix>=1||N[i]<mix)o[i]=test(x2,y,1-lumAt(f,i))?inkOf(f[i*3],f[i*3+1],f[i*3+2]):lt}else if(z.k==='SPILL')spill(o,w,h,z.a,lt)}
 const q=new Uint8ClampedArray(n*4);let st=null;for(let i=0,j=0;i<n;i++,j+=4){const p=P[L.cyc?(o[i]+L.cyc)%m:o[i]];q[j]=p[0];q[j+1]=p[1];q[j+2]=p[2];q[j+3]=255}
 fx(q,w,h,v);
 if(stats){let s=0,s2=0,aa=0,a2=0,ab=0;const cnt=new Uint32Array(m);for(let i=0;i<n;i++){const yv=PL[o[i]],xv=sL[i];s+=yv;s2+=yv*yv;aa+=xv;a2+=xv*xv;ab+=xv*yv;cnt[o[i]]++}const mean=s/n,sd=Math.sqrt(Math.max(0,s2/n-mean*mean)),ma=aa/n,sa=Math.sqrt(Math.max(0,a2/n-ma*ma)),corr=sd&&sa?(ab/n-ma*mean)/(sd*sa):0;let cv=0;cnt.forEach(z=>{if(z/n>=.08)cv++});st={mean,sd,corr,cv}}
 return{q,st}}
/* ---- LOOP: one frame of a loop. L.fr = {p:how far round 0..1, T:seconds, amt:0..1, auto:{NAME:1}}.
   Every movement ends where it began, so the loop never jumps. Sizes follow u, so all resolutions look alike. ---- */
function shrink(d,W,H,w,h){const o=new Uint8ClampedArray(w*h*4);for(let y=0,i=0;y<h;y++){const y0=Math.floor(y*H/h),y1=Math.max(y0+1,Math.floor((y+1)*H/h));for(let x=0;x<w;x++,i+=4){const x0=Math.floor(x*W/w),x1=Math.max(x0+1,Math.floor((x+1)*W/w));let r=0,g=0,b=0,n=0;for(let Y=y0;Y<y1;Y++)for(let X=x0;X<x1;X++){const j=(Y*W+X)*4;r+=d[j];g+=d[j+1];b+=d[j+2];n++}o[i]=r/n;o[i+1]=g/n;o[i+2]=b/n;o[i+3]=d[(((y0+y1)>>1)*W+((x0+x1)>>1))*4+3]}}return o}
function roll(a,w,h,X,Y){const o=new Uint8ClampedArray(a.length);for(let y=0,i=0;y<h;y++){const r=((y+Y)%h+h)%h*w;for(let x=0;x<w;x++,i+=4){const j=(r+((x+X)%w+w)%w)*4;o[i]=a[j];o[i+1]=a[j+1];o[i+2]=a[j+2];o[i+3]=a[j+3]}}return o}
let SM={};const soft=(d,w,h)=>{if(SM.d===d&&SM.w===w)return SM.l;let l=new Float32Array(w*h);for(let i=0;i<l.length;i++)l[i]=lum(d[i*4],d[i*4+1],d[i*4+2]);const r=Math.max(1,Math.round(w/60));l=boxblur(boxblur(l,w,h,r),w,h,r);SM={d,w,l};return l};
/* smooth random bumps, about -.5 to .5; the same shape at any size */
function bumps(w,h,sd,sc){const R=rng(sd),g=Float32Array.from({length:4225},R),o=new Float32Array(w*h),k=sc/w;let a=.6;for(let f=k;a>.1;f*=2,a*=.5)for(let y=0,i=0;y<h;y++){const v=y*f%64,j=v|0,q=v-j,r=q*q*(3-2*q);for(let x=0;x<w;x++,i++){const t=x*f%64,b=t|0,z=t-b,e=z*z*(3-2*z),m=j*65+b;o[i]+=a*((g[m]*(1-e)+g[m+1]*e)*(1-r)+(g[m+65]*(1-e)+g[m+66]*e)*r-.5)}}return o}
const ends=L=>{const c=L.pal.map(z=>{const n=parseInt(z.slice(1),16);return[n>>16,n>>8&255,n&255]}).sort((a,b)=>lum(...a)-lum(...b));return[c[0],c[c.length-1]]};
/* TORN: ripped into strips that slide past each other, torn paper showing at the edges */
function torn(q,w,h,c,s,amt,L){const u=w/240,[dk,lt]=ends(L),R=rng(77),N=3+Math.round(amt*4),cs=Math.cos(.2),sn=Math.sin(.2),ext=w*cs+h*sn,len=Math.ceil(Math.hypot(w,h))+4,E=[],off=[],o=new Uint8ClampedArray(q.length);
 for(let k=0;k<N;k++)off.push((k%2?1:-1)*s*amt*h*(.09+R()*.08));
 for(let k=1;k<N;k++){const g=Float32Array.from({length:128},()=>R()-.5),e=new Float32Array(len),r=new Float32Array(len),n1=(v,z)=>{const b=v|0,t=v-b;return g[(b+z)&127]*(1-t)+g[(b+z+1)&127]*t},big=Math.min(26*u,ext/N*.45),at=ext*((k+(R()-.5)*.35)/N-.5)+c*amt*ext/N*.3;for(let i=0;i<len;i++){const v=i/u;e[i]=at+n1(v/46,0)*big+n1(v/11,40)*7*u+n1(v/2.5,80)*2.4*u;r[i]=Math.max(1,(3+n1(v/9,20)*4+n1(v/2,60)*2)*u)}E.push([e,r])}
 const mir=(a,n)=>{if(a<0)a=-a-1;if(a>=n)a=2*n-1-a;return clamp(a,0,n-1)};
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){const U=(x-w/2)*cs+(y-h/2)*sn,V=clamp(Math.round((y-h/2)*cs-(x-w/2)*sn+len/2),0,len-1);let k=0,z=0;for(;k<N-1;k++){const t=U-E[k][0][V];if(t<=0){if(t>-3.5*u&&(x+y)%2)z=2;break}z=t<E[k][1][V]?1:0}
  if(z){const p=z===1?lt:dk;o[i]=p[0];o[i+1]=p[1];o[i+2]=p[2]}else{const j=(mir(Math.round(y-cs*off[k]),h)*w+mir(Math.round(x+sn*off[k]),w))*4;o[i]=q[j];o[i+1]=q[j+1];o[i+2]=q[j+2]}o[i+3]=255}return o}
/* SHADOW: bright parts stand up, dark parts lie low, and a light goes once round the picture */
function sundial(d,w,h,p,amt){const l=soft(d,w,h),u=w/240,A=p*Math.PI*2-2.2,dx=Math.cos(A),dy=Math.sin(A),o=new Uint8ClampedArray(d.length),e=2.5*u,at=(x,y)=>l[clamp(Math.round(y),0,h-1)*w+clamp(Math.round(x),0,w-1)];
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const me=l[i];let cast=0;for(let j=1;j<7;j++)cast=Math.max(cast,at(x+dx*j*6*u,y+dy*j*6*u)-me-j*.05);const sl=at(x+dx*e,y+dy*e)-at(x-dx*e,y-dy*e),m=1-clamp(cast*5,0,.85)*Math.min(1,amt*1.5),g=clamp(-sl*520*amt,-90,110),j=i*4;o[j]=d[j]*m+g;o[j+1]=d[j+1]*m+g;o[j+2]=d[j+2]*m+g;o[j+3]=d[j+3]}return o}
/* INK DROP: drops land and the negative soaks through the paper, dark parts first; then clean drops bring the picture back */
let IK={};
function soak(w,h,k,half){const key=[w,h,k,half].join();if(!IK[key]){if(Object.keys(IK).length>3)IK={};const R=rng(half?53:19),a=bumps(w,h,21,3),b=bumps(w,h,78,9),D=Array.from({length:k},(_,i)=>i?[(.12+R()*.76)*w,(.12+R()*.76)*h]:half?[.64*w,.62*h]:[.4*w,.38*h]),o=new Float32Array(w*h),u=w/240;let m=0;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){let q=1e9;for(const z of D)q=Math.min(q,Math.hypot(x-z[0]+a[i]*60*u,y-z[1]-b[i]*50*u));o[i]=Math.max(0,q*(1+a[i])+b[i]*40*u);if(o[i]>m)m=o[i]}for(let i=0;i<o.length;i++)o[i]/=m;IK[key]=o}return IK[key]}
function inkdrop(d,w,h,p,amt,L,go){const half=p>=.5?1:0,v=1-Math.pow(1-Math.min(1,(p*2-half)*1.08),1.35),A=go({...L,inv:half?!L.inv:L.inv});if(v<=0)return A;const B=go({...L,inv:half?L.inv:!L.inv});if(v>=1)return B;
 const F=soak(w,h,1+Math.round(amt*3),half),l=soft(d,w,h),[dk]=ends(L),R=rng(5),nz=Float32Array.from({length:4096},R),fr=v*1.2-.04;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const t=fr-F[i]-l[i]*.1,j=i*4;if(t-(nz[(x*7+y*131)&4095]-.5)*.05>0){if(t>0&&t<.013&&(x+y)%2){A[j]=dk[0];A[j+1]=dk[1];A[j+2]=dk[2]}else{A[j]=B[j];A[j+1]=B[j+1];A[j+2]=B[j+2]}}}return A}
function frame(d,w,h,L){const{p,T,amt,auto}=L.fr,W=w,H=h,D0=d,c=Math.cos(p*Math.PI*2),s=Math.sin(p*Math.PI*2);L={...L,v:{...L.v}};
 if(auto.FOCUS){const e=Math.round((.5-.5*c)*10)/10*(.25+amt*.75);w=Math.max(8,Math.round(W/Math.pow(W/14,e)));if(w<W){h=Math.max(6,Math.round(H*w/W));d=shrink(d,W,H,w,h)}}
 const u=w/240;
 if(auto.WIGGLE){const l=soft(d,w,h),ax=c*amt*w*.075,ay=s*amt*w*.02;d=warp(d,w,h,(x,y,q)=>{const z=l[y*w+x]-.45;q[0]=x+z*ax;q[1]=y+z*ay})}
 if(auto.BOIL){const R=rng(31+Math.floor(p*Math.round(T*6)+1e-6)%4*977),g=Math.max(3,26*u),cw=Math.ceil(w/g)+2,ch=Math.ceil(h/g)+2,G=new Float32Array(cw*ch*2);for(let i=0;i<G.length;i++)G[i]=(R()-.5)*amt*22*u;
  d=warp(d,w,h,(x,y,q)=>{const X=x/g,Y=y/g,a=X|0,b=Y|0,fx=X-a,fy=Y-b,k=(b*cw+a)*2,m=k+cw*2;q[0]=x+(G[k]*(1-fx)+G[k+2]*fx)*(1-fy)+(G[m]*(1-fx)+G[m+2]*fx)*fy;q[1]=y+(G[k+1]*(1-fx)+G[k+3]*fx)*(1-fy)+(G[m+1]*(1-fx)+G[m+3]*fx)*fy})}
 if(auto.BREATHE){L.v.bri=clamp(L.v.bri+Math.round(s*amt*42),-100,100);L.v.con=clamp(L.v.con+Math.round(amt*18),-100,100)}
 /* never more than five color steps a second: fast flashing can hurt people */
 if(auto.CYCLE){const n=L.pal.length,K=Math.min(n,Math.max(1,Math.floor(5*T)));L.cyc=Math.round(Math.floor(p*K+1e-6)*n/K)%n}
 if(auto.SHADOW)d=sundial(d,w,h,p,amt);
 const go=L=>{if(!auto.DRIFT)return run(d,w,h,L).q;const r=(1+amt*6)*u,X=Math.round(c*r),Y=Math.round(s*r);return roll(run(roll(d,w,h,X,Y),w,h,L).q,w,h,-X,-Y)};
 let q=auto['INK DROP']?inkdrop(d,w,h,p,amt,L,go):go(L);if(auto.TORN)q=torn(q,w,h,c,s,amt,L);
 if(w===W)return q;const o=new Uint8ClampedArray(W*H*4);for(let y=0,i=0;y<H;y++){const r=Math.min(h-1,Math.floor(y*h/H))*w;for(let x=0;x<W;x++,i+=4){const j=(r+Math.min(w-1,Math.floor(x*w/W)))*4;o[i]=q[j];o[i+1]=q[j+1];o[i+2]=q[j+2];o[i+3]=255}}return o}
/* a frame as one byte per dot plus its colors, so a whole loop fits in memory */
function pack(q){const n=q.length/4,ix=new Uint8Array(n),M=new Map(),pal=[];let lc=-1,li=0;for(let i=0,j=0;i<n;i++,j+=4){const c=q[j]<<16|q[j+1]<<8|q[j+2];if(c!==lc){lc=c;let k=M.get(c);if(k===undefined){if(pal.length<256){k=pal.length;pal.push(c)}else{let b=1e9;for(let z=0;z<256;z++){const e=pal[z],d=Math.abs((e>>16)-q[j])+Math.abs((e>>8&255)-q[j+1])+Math.abs((e&255)-q[j+2]);if(d<b){b=d;k=z}}}M.set(c,k)}li=k}ix[i]=li}return{ix,pal}}
return{run,frame,pack,near,RAMP}}

/* ================= page side ================= */
const GC={};
function glyph(ch,T){const key=ch+T;if(GC[key])return GC[key];const m=new Uint8Array(T*T);if(ch!==' '){const c=mk(T,T),x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.font=`800 ${Math.round(T*1.1)}px "JetBrains Mono",monospace`;x.textAlign='center';x.textBaseline='middle';x.fillText(ch,T/2,T/2+T*.05);const d=x.getImageData(0,0,T,T).data;for(let i=0;i<T*T;i++)m[i]=d[i*4+3]>110?1:0}return GC[key]=m}
const core=makeCore(glyph),near=core.near;
/* the photo shrunk to dot size, as raw pixels */
function sizeFor(srcCv,L,ww){const w=Math.min(ww||Math.max(8,Math.round(srcCv.width/L.v.px)),2400);return[w,Math.max(6,Math.round(srcCv.height*w/srcCv.width))]}
function pixels(srcCv,w,h){if(srcCv.mix)return mixPixels(w,h);const x=mk(w,h).getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(srcCv,0,0,w,h);return x.getImageData(0,0,w,h).data}
function toCanvas(q,w,h){const c=mk(w,h);c.getContext('2d',{willReadFrequently:true}).putImageData(new ImageData(q,w,h),0,0);return c}
/* right now, on the page: previews, scoring, and the fallback */
/* a collage tells the engine which dots each photo gets (mix.js) */
const withMix=(srcCv,L)=>srcCv.mix?{...L,mx:mixLook()}:L;
function render(srcCv,L,ww,stats){L=withMix(srcCv,L);const[w,h]=sizeFor(srcCv,L,ww),o=core.run(pixels(srcCv,w,h),w,h,L,stats),c=toCanvas(o.q,w,h);c.st=o.st;return c}

/* ================= background worker ================= */
function workerCode(){return`const clamp=${clamp},rng=${rng},hex2=${hex2},lum=${lum},KER=${JSON.stringify(KER)};let D=null,G={};const core=(${makeCore})((ch,T)=>G[ch+T]);onmessage=e=>{const m=e.data;if(m.px)D=m.px;Object.assign(G,m.glyphs);if(m.L.fr){const f=core.pack(core.frame(D,m.w,m.h,m.L));postMessage({id:m.id,ix:f.ix,pal:f.pal},[f.ix.buffer]);return}const o=core.run(D,m.w,m.h,m.L);postMessage({id:m.id,q:o.q},[o.q.buffer])}`}
let WK=null,wkDone=null,wkId=0,wkSrc=null,wkW=0,wkV;
try{const u=URL.createObjectURL(new Blob([workerCode()],{type:'text/javascript'}));WK=new Worker(u);WK.onmessage=e=>{const f=wkDone;if(f&&e.data.id===wkId){wkDone=null;f(e.data)}};WK.onerror=WK.onmessageerror=wkFail}catch(e){WK=null}
/* if the worker ever breaks, carry on without it */
function wkFail(e){if(e&&e.preventDefault)e.preventDefault();if(WK)WK.terminate();WK=null;wkSrc=null;const f=wkDone;wkDone=null;if(f)f(null)}
/* one picture at a time (screen.js queues); done(canvas) */
function renderBg(srcCv,L,done){L=withMix(srcCv,L);const[w,h]=sizeFor(srcCv,L);send(srcCv,L,w,h,m=>done(m?toCanvas(m.q,w,h):render(srcCv,L)))}
/* one frame of a loop; done({ix,pal,w,h}) */
let fpx={};
function frameBg(srcCv,L,ww,done){L=withMix(srcCv,L);const[w,h]=sizeFor(srcCv,L,ww);send(srcCv,L,w,h,m=>{if(!m){if(fpx.s!==srcCv||fpx.w!==w||fpx.v!==srcCv.ver)fpx={s:srcCv,w,v:srcCv.ver,d:pixels(srcCv,w,h)};m=core.pack(core.frame(fpx.d,w,h,L))}done({ix:m.ix,pal:m.pal,w,h})})}
function send(srcCv,L,w,h,done){if(!WK){done(null);return}
 const msg={id:++wkId,w,h,L},move=[];
 if(wkSrc!==srcCv||wkW!==w||wkV!==srcCv.ver){msg.px=pixels(srcCv,w,h);move.push(msg.px.buffer);wkSrc=srcCv;wkW=w;wkV=srcCv.ver}
 for(const z of [L,...(L.mx?L.mx.d.filter(d=>d&&d.cat):[])])if(z.cat==='TXT'&&z.algo!=='BLK'){const T=Math.max(4,z.v.tcell);msg.glyphs=msg.glyphs||{};for(const ch of new Set((z.algo==='ASC'?core.RAMP:(L.word||'PD-1').toUpperCase()+'PD-1 ').split('')))msg.glyphs[ch+T]=glyph(ch,T)}
 wkDone=done;
 try{WK.postMessage(msg,move)}catch(e){wkFail()}}
