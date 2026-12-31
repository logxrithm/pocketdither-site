// The way out of the app, for the website's copy only. The installed app doesn't show it.
// Beside the machine when there's room. On a phone the machine fills the screen, so its nameplate is the door.
if (!matchMedia('(display-mode: standalone)').matches && !navigator.standalone) {
  const plate = document.querySelector('.hd .tt'), out = document.createElement('nav');
  out.className = 'out'; out.setAttribute('aria-label', 'Leave the app');
  out.innerHTML = '<a href="about/">About PD-1</a><a href="https://logxrithm.com/" data-bridge="sand">Logxrithm</a>';
  document.body.append(out);

  const door = document.createElement('a');
  door.className = `${plate.className} wayout`; door.href = 'about/'; door.innerHTML = plate.innerHTML;
  door.setAttribute('aria-label', 'PD-1 POCKETDITHER. Opens the about page');
  door.dataset.i = 'PD-1|The nameplate. Tap it to leave the app and read about PD-1.';
  plate.replaceWith(door);

  // Photos aren't kept when you leave, so if there are some on the tape the page opens in its own tab.
  let own = false; document.addEventListener('change', (ev) => { if (ev.target.type === 'file' && ev.target.files?.length) own = true; }, true);
  document.addEventListener('click', (ev) => {
    const a = ev.target.closest?.('.out a, a.wayout'); if (!a) return;
    if (own) { a.target = '_blank'; a.rel = 'noopener'; } else { a.removeAttribute('target'); }
  }, true);
}
