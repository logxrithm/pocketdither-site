/* PocketDither PD-1: FEEDBACK, the key on the back. It opens the owner's form with the phone already
   filled in, because hardly anyone knows what version they're on. Nothing is sent from here: the
   person sees it first, and sends the form themself. No form link in data.js = no key. */

/* what the browser will say about the device, in words. Only Chrome and its cousins know the model */
async function fbDevice(){const n=navigator,u=n.userAgent,d=n.userAgentData,num=v=>String(v||'').split('.')[0];
 if(d&&d.getHighEntropyValues)try{const h=await d.getHighEntropyValues(['model','platformVersion','fullVersionList']),v=+num(h.platformVersion),os=h.platform||d.platform||'',
   b=(h.fullVersionList||d.brands||[]).filter(b=>!/not.*brand/i.test(b.brand)).sort((a,b)=>(a.brand==='Chromium')-(b.brand==='Chromium'))[0];
  return[h.model,os==='Windows'?(v>=13?'Windows 11':v>0?'Windows 10':'Windows'):[os,v||''].join(' ').trim(),b&&b.brand.replace(/^(Google|Microsoft) /,'')+' '+num(b.version)]}catch(e){}
 const os=/iPhone/.test(u)?'iPhone':/iPad/.test(u)||(/Mac/.test(u)&&n.maxTouchPoints>1)?'iPad':(u.match(/Android \d+/)||[/Windows/.test(u)?'Windows':/Mac/.test(u)?'Mac':/Linux/.test(u)?'Linux':''])[0],
  b=[['CriOS','Chrome'],['FxiOS','Firefox'],['EdgiOS','Edge'],['Firefox','Firefox'],['Chrome','Chrome'],['Version','Safari']].map(([k,w])=>{const m=u.match(new RegExp(k+'/(\\d+)'));return m&&w+' '+m[1]}).find(Boolean);
 return[os,b]}
const fbFacts=async()=>[(await fbDevice()).filter(Boolean).join(', '),`screen ${innerWidth} x ${innerHeight}${S.big?', BIG on':''}`,`PD-1 v1.0, ${asApp()?'on the home screen':'in the browser'}`];

const FBM=()=>{const on=navigator.onLine!==false;$('#fbm').textContent=on?'Opens a web page. You can change any of it before you send. Your photos stay here.':'No internet right now. The form needs it, so try again later.';return on};
async function openFeedback(){const f=await fbFacts();$('#fbf').innerHTML=f.filter(Boolean).map(t=>`<span>${esc(t)}</span>`).join('');$('#fbgo').href=FORM.replace('=PHONE','='+encodeURIComponent(f.filter(Boolean).join(' / ')));FBM();names($('#ovf'));show('#ovf')}
$('#fbgo').addEventListener('click',e=>{if(!FBM()){e.preventDefault();snd('tick');return}snd('conf')});
addEventListener('online',FBM);addEventListener('offline',FBM);
