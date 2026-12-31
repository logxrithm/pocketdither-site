/* PocketDither PD-1: turns a loop into a GIF or a video file. All our own code, no library. */

/* ================= loop files ================= */
const breathe=()=>new Promise(r=>setTimeout(r));
/* every frame of the loop. The player draws them in the background; this waits. ok() false = given up */
async function loopFrames(ok,step){if(!mRun)mGo();for(;;){if(!ok())return null;const n=mN(),have=mC.filter(Boolean).length;if(mShownVer===mVer&&have===n)return mC.slice();step(have/n);await new Promise(r=>setTimeout(r,60))}}

/* ---- GIF ---- */
function lzw(ix,bits){const C=1<<bits,E=C+1,HK=new Int32Array(9001).fill(-1),HV=new Int16Array(9001);let out=new Uint8Array(ix.length/2+1024|0),n=0,size=bits+1,next=E+1,buf=0,nb=0;const put=c=>{buf|=c<<nb;nb+=size;while(nb>=8){if(n===out.length){const o=new Uint8Array(n*2);o.set(out);out=o}out[n++]=buf&255;buf>>>=8;nb-=8}};
 put(C);let cur=ix[0];for(let i=1;i<ix.length;i++){const c=ix[i],key=cur<<8|c;let s=(key*31+(key>>7))%9001;while(HK[s]!==-1&&HK[s]!==key)s=s===9000?0:s+1;if(HK[s]===key){cur=HV[s];continue}put(cur);if(next<4096){if(next===1<<size)size++;HK[s]=key;HV[s]=next++}else{put(C);HK.fill(-1);size=bits+1;next=E+1}cur=c}
 put(cur);put(E);if(nb){size=8;put(0)}return out.subarray(0,n)}
/* k = how many screen pixels each dot gets */
async function makeGIF(fr,k,ok,step){const W=fr[0].w,H=fr[0].h,w=W*k,h=H*k,le=v=>[v&255,v>>8],all=new Map();
 for(const f of fr)for(const c of f.pal)if(!all.has(c)&&all.size<256)all.set(c,all.size);
 const keys=[...all.keys()],find=c=>{if(all.has(c))return all.get(c);let b=1e9,k2=0;keys.forEach((e,i)=>{const d=Math.abs((e>>16)-(c>>16))+Math.abs((e>>8&255)-(c>>8&255))+Math.abs((e&255)-(c&255));if(d<b){b=d;k2=i}});return k2};
 const bits=Math.max(2,Math.ceil(Math.log2(Math.max(2,all.size)))),ct=new Uint8Array(3<<bits);keys.forEach((c,i)=>ct.set([c>>16,c>>8&255,c&255],i*3));
 const parts=[new Uint8Array([71,73,70,56,57,97,...le(w),...le(h),0xF0|bits-1,0,0]),ct,new Uint8Array([33,255,11,78,69,84,83,67,65,80,69,50,46,48,3,1,0,0,0])],b=new Uint8Array(w*h);
 for(let i=0;i<fr.length;i++){if(!ok())return null;const f=fr[i],m=f.pal.map(find);for(let y=0,o=0;y<H;y++){const r=o;for(let x=0;x<W;x++){const c=m[f.ix[y*W+x]];for(let z=0;z<k;z++)b[o++]=c}for(let z=1;z<k;z++){b.copyWithin(o,r,r+w);o+=w}}
  const d=lzw(b,bits),n=Math.ceil(d.length/255),o=new Uint8Array(19+d.length+n+1);o.set([33,249,4,4,...le(100/FPS),0,0,44,0,0,0,0,...le(w),...le(h),0,bits]);let q=19;for(let z=0;z<d.length;z+=255){const s=d.subarray(z,z+255);o[q++]=s.length;o.set(s,q);q+=s.length}parts.push(o);step((i+1)/fr.length);await breathe()}
 parts.push(new Uint8Array([59]));return new Blob(parts,{type:'image/gif'})}

/* ---- MP4: the browser squeezes the frames, this wraps them in a file ---- */
const u32=n=>[n>>>24,n>>>16&255,n>>>8&255,n&255],u16=n=>[n>>8&255,n&255],zz=n=>Array(n).fill(0),cc4=s=>[...s].map(c=>c.charCodeAt(0)),box=(t,...c)=>{const b=c.flat();return[...u32(b.length+8),...cc4(t),...b]};
/* time is counted in 600ths of a frame, so players land on the right frame when you skip around */
function mp4(ch,desc,cs,w,h){const n=ch.length,cnt=u32(n),dur=u32(n*600),mx=[...u32(65536),...zz(12),...u32(65536),...zz(12),...u32(0x40000000)],size=ch.reduce((a,c)=>a+c.d.length,0),keys=ch.flatMap((c,i)=>c.key?[i+1]:[]);
 const PR={bt709:1,smpte170m:6,bt470bg:5},TR={bt709:1,smpte170m:6,'iec61966-2-1':13},MT={bt709:1,smpte170m:6,bt470bg:5,rgb:0};
 const colr=cs&&cs.matrix?box('colr',cc4('nclx'),u16(PR[cs.primaries]||1),u16(TR[cs.transfer]||1),u16(MT[cs.matrix]??1),[cs.fullRange?128:0]):[];
 const stbl=off=>box('stbl',box('stsd',zz(4),u32(1),box('avc1',zz(6),u16(1),zz(16),u16(w),u16(h),u32(0x480000),u32(0x480000),zz(4),u16(1),zz(32),u16(24),[255,255],box('avcC',[...desc]),colr)),
  box('stts',zz(4),u32(1),cnt,u32(600)),box('stss',zz(4),u32(keys.length),keys.flatMap(u32)),box('stsc',zz(4),u32(1),u32(1),cnt,u32(1)),box('stsz',zz(8),cnt,ch.flatMap(c=>u32(c.d.length))),box('stco',zz(4),u32(1),u32(off)));
 const moov=off=>box('moov',box('mvhd',zz(12),u32(FPS*600),dur,u32(65536),u16(256),zz(10),mx,zz(24),u32(2)),box('trak',box('tkhd',[0,0,0,3],zz(8),u32(1),zz(4),dur,zz(16),mx,u32(w<<16>>>0),u32(h<<16>>>0)),box('mdia',box('mdhd',zz(12),u32(FPS*600),dur,u16(0x55c4),zz(2)),box('hdlr',zz(8),cc4('vide'),zz(12),cc4('video'),[0]),box('minf',box('vmhd',[0,0,0,1],zz(8)),box('dinf',box('dref',zz(4),u32(1),box('url ',[0,0,0,1]))),stbl(off)))));
 const ft=box('ftyp',cc4('isom'),u32(512),cc4('isomiso2avc1mp41')),off=ft.length+moov(0).length+8;return new Blob([new Uint8Array([...ft,...moov(off),...u32(size+8),...cc4('mdat')]),...ch.map(c=>c.d)],{type:'video/mp4'})}
async function encode(cfg,fr,k,laps,ok,step){const w=cfg.width,h=cfg.height,n=fr.length*laps,ch=[],big=mk(w,h),x=big.getContext('2d');let desc=null,cs=null,err=null;
 const en=new VideoEncoder({output:(c,m)=>{const d=new Uint8Array(c.byteLength);c.copyTo(d);ch.push({d,key:c.type==='key',ts:c.timestamp});const dc=m&&m.decoderConfig;if(dc){if(dc.description&&!desc)desc=new Uint8Array(ArrayBuffer.isView(dc.description)?dc.description.buffer.slice(dc.description.byteOffset,dc.description.byteOffset+dc.description.byteLength):dc.description.slice(0));cs=cs||dc.colorSpace}},error:e=>{err=e}});
 try{en.configure(cfg);x.imageSmoothingEnabled=false;
  for(let i=0;i<n;i++){if(!ok())return null;if(err)throw err;x.drawImage(mCanvas(fr[i%fr.length]),0,0,fr[0].w*k,fr[0].h*k);const v=new VideoFrame(big,{timestamp:Math.round(i*1e6/FPS),duration:1e6/FPS});en.encode(v,{keyFrame:i%fr.length===0});v.close();while(!err&&en.encodeQueueSize>4)await new Promise(r=>setTimeout(r,4));if(i%4===3){step(i/n);await breathe()}}
  await en.flush();if(err)throw err;if(!desc||ch.length!==n||ch.some((c,i)=>i&&c.ts<=ch[i-1].ts))throw Error('bad stream');return mp4(ch,desc,cs,w,h)}finally{if(en.state!=='closed')en.close()}}
/* short loops repeat until the video is at least 6 seconds, because social apps refuse very short ones */
async function makeMP4(fr,k,ok,step){if(!window.VideoEncoder)throw Error('novideo');const w=fr[0].w*k&~1,h=fr[0].h*k&~1,big=Math.ceil(w/16)*Math.ceil(h/16)>8192,laps=Math.max(1,Math.ceil(6*FPS/fr.length));
 for(const hw of['no-preference','prefer-software'])for(const p of['42E0','4D40','6400']){const cfg={codec:'avc1.'+p+(big?'33':'28'),width:w,height:h,framerate:FPS,bitrate:Math.round(clamp(w*h*FPS*.7,5e6,20e6)),hardwareAcceleration:hw,avc:{format:'avc'}};
  try{if(!(await VideoEncoder.isConfigSupported(cfg)).supported)continue;return await encode(cfg,fr,k,laps,ok,step)}catch(e){console.warn('video',cfg.codec,hw,e.message)}}
 throw Error('novideo')}
