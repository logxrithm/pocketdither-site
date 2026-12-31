// The way out of the app, for the website's copy only. The installed app doesn't show it.
// With room, it's a small module docked to the machine's left side. On a phone the machine fills the screen, so its nameplate
// is the door. New links (itch.io, the phone version) go in the list.
if (!matchMedia('(display-mode: standalone)').matches && !navigator.standalone) {
  const LINKS = [['../', 'HOME', ''], ['https://logxrithm.com/', 'LOGXRITHM', 'sand']];
  const plate = document.querySelector('.hd .tt'), machine = document.getElementById('dev'), dock = document.createElement('nav');
  dock.className = 'dock'; dock.setAttribute('aria-label', 'Leave the app');
  dock.innerHTML = '<span class="dl" aria-hidden="true">EXIT</span>' + LINKS.map(([to, name, site]) => `<a href="${to}"${site ? ` data-bridge="${site}"` : ''}>${name}</a>`).join('');
  machine.before(dock);

  const door = document.createElement('a');
  door.className = `${plate.className} wayout`; door.href = '../'; door.innerHTML = plate.innerHTML;
  door.setAttribute('aria-label', 'PD-1 POCKETDITHER. Opens the main page');
  door.dataset.i = 'PD-1|The nameplate. Tap it to leave the app and go to the main page.';
  plate.replaceWith(door);

  // Photos aren't kept when you leave, so if there are some on the tape the page opens in its own tab.
  let own = false; document.addEventListener('change', (ev) => { if (ev.target.type === 'file' && ev.target.files?.length) own = true; }, true);
  document.addEventListener('click', (ev) => {
    const a = ev.target.closest?.('.dock a, a.wayout'); if (!a) return;
    if (own) { a.target = '_blank'; a.rel = 'noopener'; } else { a.removeAttribute('target'); }
  }, true);
}
