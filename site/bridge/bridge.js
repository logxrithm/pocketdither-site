// The bridge between logxrithm.com and pocketdither.com. Both sites carry this same file and the same Blood engine.
//
//   <html data-hand="sand">  or  "grid"    how this site lays its dots
//   <a data-bridge="grid" ...>              a link to the other site, and how that one lays its dots
//   #from-sand / #from-grid                 added to the address on the way over, and removed again on arrival
//
// Without Blood, or for anyone who asked for less motion, every link is just a link.
const SITES = { sand: { paint: 0x0a0a0c, ink: 0xffffff, dot: 3 }, grid: { paint: 0xd6d3cc, ink: 0xff5a1f, dot: 4 } };
const page = document.documentElement, here = page.dataset.hand, calm = matchMedia('(prefers-reduced-motion: reduce)');
const DOTS = 4096, LEAVE = 860, ARRIVE = 780;

const blood = (async () => {
  const bytes = await (await fetch(new URL('bridge.wasm', import.meta.url))).arrayBuffer();
  const e = (await WebAssembly.instantiate(bytes, {})).instance.exports;
  e.__wasm_call_ctors?.();
  const room = (n) => { const at = e.blood_alloc(n, 16) >>> 0; if (!at) throw new Error('out of memory'); new Uint8Array(e.memory.buffer, at, n).fill(0); return at; };
  const dots = room(DOTS), crowd = room(DOTS * 8);
  e.bridge_sand(dots, DOTS, crowd, DOTS * 2, 64);
  e.blood_free(crowd, DOTS * 8);
  // Runs `work` on a fresh picture and puts it on the canvas.
  const paint = (canvas, w, h, work) => {
    const n = w * h * 4, at = room(n);
    work(e, at, n, dots);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(e.memory.buffer, at, n).slice(), w, h), 0, 0);
    e.blood_free(at, n);
  };
  return { paint };
})().catch((why) => { console.info('Blood engine unavailable:', why.message); return null; });

export { blood };   // the dripping menu uses it too

/* ---- the pour */
let sheet = null;
const clear = () => { sheet?.remove(); sheet = null; page.classList.remove('arriving'); };
// `kind` is the site whose paint and dots to use, `next` the one it turns into on the way.
async function pour(kind, next, from, to, time, own = {}) {
  const engine = await blood; if (!engine) return false;
  const { paint, ink, dot, into = SITES[next].paint } = { ...SITES[kind], ...own }, dpr = devicePixelRatio || 1, px = Math.max(1, Math.round(dot * dpr)) / dpr; // one dot is a whole number of screen pixels
  const w = Math.max(16, Math.ceil(innerWidth / px)), h = Math.max(16, Math.ceil(innerHeight / px)), seed = Math.random() * 9999 | 0;
  sheet?.remove(); sheet = document.createElement('canvas');
  sheet.setAttribute('aria-hidden', 'true');
  sheet.style.cssText = `position:fixed;left:0;top:0;width:${w * px}px;height:${h * px}px;max-width:none;z-index:99;pointer-events:none;image-rendering:pixelated`;
  const draw = (t) => engine.paint(sheet, w, h, (e, at, n, dots) => e.bridge_pour(at, n, dots, DOTS, w, h, t, seed, kind === 'grid' ? 1 : 0, paint, ink, into));
  draw(from); document.body.append(sheet);
  page.classList.remove('arriving');
  await new Promise((done) => {
    let began = 0; const stop = setTimeout(done, time + 600); // a hidden tab doesn't get frames, so don't wait for them
    const step = (now) => { began ||= now; const t = Math.min(1, (now - began) / time); draw(from + (to - from) * t); if (t < 1) requestAnimationFrame(step); else { clearTimeout(stop); done(); } };
    requestAnimationFrame(step);
  });
  return true;
}

if (page.classList.contains('arriving')) {
  history.replaceState(history.state, '', location.pathname + location.search);
  if (calm.matches || !here) clear(); else pour(here, here, 1, 2, ARRIVE).finally(clear);
}
// The same pour without going anywhere: new paint comes down, `change` happens under it, and it runs off again.
// Pour again before it's done, or ask for less motion, and it just changes.
let dipping = false;
export async function dip(paint, ink, change) {
  if (dipping || leaving || calm.matches || !await blood || dipping) { change(); return; }
  dipping = true;
  const own = { paint, ink, into: paint };
  try { await pour(here, here, 0, 1, 430, own); change(); await pour(here, here, 1, 2, 520, own); } finally { dipping = false; if (!leaving) clear(); }
}

let leaving = false;
document.addEventListener('click', async (ev) => {
  const link = ev.target.closest?.('a[data-bridge]');
  if (!link || ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || link.target || calm.matches) return;
  ev.preventDefault(); if (leaving) return; leaving = true;
  const to = new URL(link.href), ok = await pour(here, link.dataset.bridge, 0, 1, LEAVE);
  if (ok && !to.hash) to.hash = `from-${here}`;
  location.href = to.href;
  setTimeout(() => { leaving = false; clear(); }, 6000); // the other site didn't answer: give the page back
});
addEventListener('pageshow', (ev) => { if (ev.persisted) { leaving = false; clear(); } });

/* ---- dotted edges: where two colors meet, one crumbles into the other */
const color = (el) => { for (; el; el = el.parentElement) { const c = getComputedStyle(el).backgroundColor; if (c && c !== 'transparent' && !/, 0\)$/.test(c)) return c; } return 'rgb(0, 0, 0)'; };
const number = (c) => { const [r, g, b] = c.match(/[\d.]+/g).map(Number); return (r << 16) | (g << 8) | b; };
const joins = [...document.querySelectorAll('[data-seam]')];
async function crumble() {
  const engine = joins.length && await blood; if (!engine) return;
  const dot = SITES[here].dot, dpr = devicePixelRatio || 1, px = Math.max(1, Math.round(dot * dpr)) / dpr;
  joins.forEach((lower, i) => {
    let c = lower.querySelector(':scope > canvas.seam');
    if (!c) { c = document.createElement('canvas'); c.className = 'seam'; c.setAttribute('aria-hidden', 'true'); lower.prepend(c); }
    const above = color(lower.previousElementSibling ?? lower.parentElement), below = color(lower);
    c.hidden = above === below; if (c.hidden) return;
    const w = Math.ceil(lower.clientWidth / px), h = here === 'grid' ? 8 : 16;
    c.style.cssText = `position:absolute;left:0;top:0;width:${w * px}px;height:${h * px}px;max-width:none;image-rendering:pixelated;pointer-events:none`;
    engine.paint(c, w, h, (e, at, n, dots) => e.bridge_seam(at, n, dots, DOTS, w, h, i * 7 + 3, here === 'grid' ? 1 : 0, number(above)));
  });
}
if (joins.length) {
  crumble();
  let soon = 0; const again = () => { clearTimeout(soon); soon = setTimeout(crumble, 120); };
  addEventListener('resize', again);
  new MutationObserver(() => { crumble(); clearTimeout(soon); soon = setTimeout(crumble, 420); }).observe(page, { attributes: true, attributeFilter: ['data-cart'] }); // a new cartridge fades in, so look again after
}
