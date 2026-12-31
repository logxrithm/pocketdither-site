/* PocketDither PD-1: Clicks, thuds and vibration. */

/* ================= sound + haptics ================= */
let AC=null,NZ=null;
function unlock(){if(!S.snd)return;try{if(!AC){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;AC=new A();NZ=AC.createBuffer(1,AC.sampleRate*.1,AC.sampleRate);const d=NZ.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(AC.state!=='running')AC.resume();const b=AC.createBuffer(1,1,22050),s=AC.createBufferSource();s.buffer=b;s.connect(AC.destination);s.start(0)}catch(e){}}
['pointerup','touchend','click','keydown'].forEach(t=>addEventListener(t,unlock,{capture:true,passive:true}));
const SND={tick:[140,.025,.12,5],tap:[180,.035,.2,10],snap:[150,.05,.28,18]};
function thud(f,d,g,t0){const o=AC.createOscillator(),G=AC.createGain(),n=AC.createBufferSource(),F=AC.createBiquadFilter(),NG=AC.createGain();o.type='sine';o.frequency.setValueAtTime(f,t0);o.frequency.exponentialRampToValueAtTime(f*.6,t0+d);G.gain.setValueAtTime(0,t0);G.gain.linearRampToValueAtTime(g,t0+.002);G.gain.exponentialRampToValueAtTime(.0001,t0+d);n.buffer=NZ;F.type='lowpass';F.frequency.value=900;NG.gain.setValueAtTime(g*.35,t0);NG.gain.exponentialRampToValueAtTime(.0001,t0+d*.6);o.connect(G).connect(AC.destination);n.connect(F).connect(NG).connect(AC.destination);o.start(t0);o.stop(t0+d+.02);n.start(t0);n.stop(t0+d)}
let lastTick=0;
function snd(t){const now=performance.now();if(t==='tick'){if(now-lastTick<35)return;lastTick=now}
 if(S.hap){try{navigator.vibrate&&navigator.vibrate(t==='conf'?[10,60,10]:SND[t][3])}catch(e){}}
 if(!S.snd||!AC||AC.state!=='running')return;
 try{const t0=AC.currentTime;if(t==='conf'){thud(180,.035,.18,t0);thud(240,.035,.18,t0+.07)}else{const s=SND[t];thud(s[0],s[1],s[2],t0)}}catch(e){}}
