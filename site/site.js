// The pages around PD-1. Everything here is extra: the words and links work without it.
import { dip } from './bridge/bridge.js';

const root = document.documentElement, $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const app = new URL('../pd-1/', import.meta.url).href;   // the app has its own folder
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* ---- the cartridge you picked stays in while you look around */
const keep = (v) => { try { v ? sessionStorage.setItem('pd1-page-cart', v) : 0; return sessionStorage.getItem('pd1-page-cart'); } catch { return v; } };
const carts = $$('[data-insert]');
function insert(id) {
  const b = carts.find((c) => c.dataset.insert === id);
  root.dataset.cart = id; keep(id);
  if (!b) return;
  carts.forEach((c) => c.setAttribute('aria-pressed', c === b));
  $('#cart').textContent = b.dataset.line;
  $('#open-cart').href = `${app}#look=${b.dataset.look}`; $('#open-cart').textContent = `OPEN ${b.dataset.name}`;
}
// A new cartridge pours its own color in. The first tap borrows the new colors for a moment to see what they are.
carts.forEach((b) => b.addEventListener('click', () => {
  const id = wanted = b.dataset.insert, was = root.dataset.cart;
  if (id === (was || 'STD')) return insert(id);
  carts.forEach((c) => c.setAttribute('aria-pressed', c === b));
  root.dataset.cart = id; const look = getComputedStyle(root), num = (n) => parseInt(look.getPropertyValue(n).trim().slice(1).padEnd(6, '0'), 16), shell = num('--sh'), ink = num('--ac');
  if (was) root.dataset.cart = was; else delete root.dataset.cart;
  root.classList.add('dipping'); clearTimeout(settle);
  dip(shell, ink, () => insert(wanted)).finally(() => { settle = setTimeout(() => root.classList.remove('dipping'), 60); });
}));
let settle = 0, wanted = '';
if (keep()) insert(keep());

/* ---- dots stay sharp: every dot is a whole number of screen pixels */
function fit() {
  const dpr = devicePixelRatio || 1;
  for (const el of $$('[data-dots]')) {
    const n = +el.dataset.dots, room = (el.dataset.room ? innerWidth - +el.dataset.room : el.closest('li').clientWidth) * dpr, most = Math.min(+el.dataset.most || 1e4, el.dataset.share && innerWidth > 1000 ? innerWidth * el.dataset.share : 1e4) * dpr; // beside the words, the photo takes its share and no more
    const k = el.dataset.fill !== undefined ? Math.max(1, Math.ceil(room * 0.9 / n)) : Math.max(1, Math.floor(Math.min(room, most) / n));
    for (const e of el.dataset.fill !== undefined ? [el, el.parentElement] : [el]) e.style.setProperty('--w', `${n * k / dpr}px`);
  }
}
fit(); addEventListener('resize', fit);

/* ---- photo on the left, dots on the right */
const split = $('.split');
if (split) {
  const knob = $('input', split), dots = $('.after', split);
  const set = (v) => { split.style.setProperty('--at', v); knob.setAttribute('aria-valuetext', `${Math.round(100 - v)}% dots`); };
  let sweep = 0;
  knob.addEventListener('input', () => { cancelAnimationFrame(sweep); set(+knob.value); });
  $$('.pad').forEach((b) => b.addEventListener('click', () => {
    $$('.pad').forEach((c) => c.setAttribute('aria-pressed', c === b));
    dots.src = b.dataset.src; $('#look').textContent = b.dataset.name; $('#wearing').textContent = b.dataset.name;
    $('#open').href = `${app}#look=${b.dataset.look}`;
  }));
  set(50);
  if (!calm.matches) { // the line crosses once and leaves dots behind it
    const start = performance.now() + 350;
    const step = (now) => { const t = Math.min(1, Math.max(0, (now - start) / 1300)), v = 100 - 50 * (1 - (1 - t) ** 3); set(v); knob.value = v; if (t < 1) sweep = requestAnimationFrame(step); };
    set(100); sweep = requestAnimationFrame(step);
  }
}

/* ---- films play only while you can see them, and only if you want them to */
const films = $$('video[data-film]'), hold = $('#hold');
if (films.length) {
  let on = !calm.matches; const seen = new Set();
  const run = () => { for (const f of films) on && seen.has(f) ? f.play().catch(() => {}) : f.pause(); hold.textContent = on ? 'HOLD' : 'PLAY'; };
  const io = new IntersectionObserver((es) => { for (const e of es) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); run(); });
  films.forEach((f) => io.observe(f));
  hold.hidden = false; hold.addEventListener('click', () => { on = !on; run(); });
  calm.addEventListener('change', () => { on = !calm.matches; run(); });
}

/* ---- lean in */
const near = $('#near');
near?.addEventListener('click', () => { const z = $('.zoom').classList.toggle('near'); near.textContent = z ? 'STEP BACK' : 'LOOK CLOSER'; });

/* ---- they did it */
const dare = $('#dared');
if (dare) {
  const plain = dare.textContent;
  addEventListener('offline', () => { dare.textContent = "You did it! And you're still here. Now open PD-1."; });
  addEventListener('online', () => { dare.textContent = plain; });
}
