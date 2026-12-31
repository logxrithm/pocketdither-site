/* PocketDither PD-1: On the home screen: working with no internet (sw.js), and how to put it there. */

/* ================= on the home screen ================= */
/* only a real web address can do this: not a double-clicked file, and not a page shown inside another site */
const canKeep=window.top===window&&/^https?:$/.test(location.protocol)&&'serviceWorker'in navigator;
const asApp=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
if(canKeep)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
/* once it's an app, ask the browser never to clear saved looks to make room */
if(canKeep&&asApp()&&navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});

/* Android and desktop browsers can offer it themselves. Keep the offer for the key in the manual, instead of a pop-up */
let addAsk=null;
const manualUp=()=>dev.classList.contains('menu')&&!!$('.soft .k.sel[data-v=START]');
addEventListener('beforeinstallprompt',e=>{e.preventDefault();addAsk=e;if(manualUp())openMan('START',true)});
addEventListener('appinstalled',()=>{addAsk=null;if(manualUp())openMan('START',true);toast('PD-1 IS ON\nYOUR DEVICE')});
async function addApp(){const a=addAsk;if(!a)return;addAsk=null;try{await a.prompt();await a.userChoice}catch(e){}if(manualUp())openMan('START',true)}

/* the part of START that says how. Gone once it's there */
const iOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
function homeHow(){if(!canKeep||asApp())return'';
 return`<h4>KEEP IT CLOSE</h4><p>Put PD-1 on your home screen. It opens full screen and works with no internet.</p>${addAsk?'<div class="mx" style="padding-left:0;border:0"><button data-a="addapp">ADD PD-1</button></div>':iOS?"<p>→ Tap your browser's share key, then Add to Home Screen.</p><p>It starts fresh there. SHARE LOOK can bring a look across.</p>":"<p>→ Open your browser's menu and pick Install, or Add to Home screen.</p>"}`}
