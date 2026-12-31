{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const N = APPS.length, wrap = i => ((i % N) + N) % N, view = $('#view');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const HOLD = 750, SLOP = 10;
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
let cur = wrap(+store.get('launcher.app') || 0), ui = null;

// ---------- previews ----------
// A still that is always there, and a muted looping clip on top while the app is the current one.
const clip = (a, o) => `<span class="clip" data-id="${a.id}" data-o="${o}"><img src="media/${a.id}-${o}.jpg" alt="" draggable="false"></span>`;
function play(box) {
  $$('video', view).forEach(v => { if (v.parentNode !== box) v.remove(); });
  if (!box || calm.matches || $('video', box)) return;
  const v = document.createElement('video');
  Object.assign(v, { muted: true, loop: true, playsInline: true, autoplay: true, src: `media/${box.dataset.id}-${box.dataset.o}.mp4` });
  v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
  v.addEventListener('playing', () => v.classList.add('on'), { once: true });
  box.append(v); v.play().catch(() => {});
}
function setCur(i, quiet) {
  i = wrap(i); const moved = i !== cur; cur = i; store.set('launcher.app', i);
  if (moved || !quiet) $('#live').textContent = `${APPS[i].name}. ${APPS[i].line}. ${i + 1} of ${N}. Press Enter to open.`;
  if (moved) navigator.vibrate?.(8);
}

// ---------- press and hold ----------
// Fills --h from 0 to 1 on `el` while the finger is still, then opens the app. Moving or letting go cancels.
let held = null;
function endHold() {
  if (!held) return; const { el, raf } = held; held = null; cancelAnimationFrame(raf);
  el.classList.remove('holding'); el.style.setProperty('--h', 0); $('#ring').classList.remove('on');
}
function startHold(el, x, y, ring) {
  endHold(); const t0 = performance.now(), h = held = { el, x, y, raf: 0 };
  el.classList.add('holding');
  const tick = t => {
    if (held !== h) return; const k = Math.max(0, Math.min(1, (t - t0 - 90) / HOLD));
    el.style.setProperty('--h', k); $('#ring').style.setProperty('--h', k);
    if (ring && k > 0) { $('#ring').style.translate = `${x}px ${y}px`; $('#ring').classList.add('on'); }
    if (k < 1) h.raf = requestAnimationFrame(tick); else { endHold(); open(cur, el); }
  };
  h.raf = requestAnimationFrame(tick);
}
function holdable(el, { ring = false, ready = () => true } = {}) {
  el.addEventListener('pointerdown', e => { if (e.button || !e.isPrimary || !ready(e)) return; startHold(el, e.clientX, e.clientY, ring); });
  el.addEventListener('contextmenu', e => e.preventDefault());
}
addEventListener('pointermove', e => { if (held && Math.hypot(e.clientX - held.x, e.clientY - held.y) > SLOP) endHold(); });
for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, endHold);

// ---------- opening an app ----------
function open(i, from) {
  const a = APPS[i], L = $('#launch'), o = innerWidth > innerHeight ? 'l' : 'p', r = ($('.clip', from) || from).getBoundingClientRect();
  navigator.vibrate?.(30);
  $('img', L).src = `media/${a.id}-${o}.jpg`; $('h2', L).textContent = a.name;
  const link = $('a', L); link.href = a.url; link.textContent = `Open ${a.name}`;
  const framed = self !== top; L.classList.toggle('framed', framed); L.hidden = false;
  const go = () => {
    if (framed) return link.focus();
    location.href = a.url; if (installed()) setTimeout(shut, 1500); // an installed launcher stays open underneath the app
  };
  if (calm.matches) return go();
  const W = innerWidth, H = innerHeight;
  L.animate([{ clipPath: `inset(${Math.max(0, r.top)}px ${Math.max(0, W - r.right)}px ${Math.max(0, H - r.bottom)}px ${Math.max(0, r.left)}px round 24px)` }, { clipPath: 'inset(0 0 0 0 round 0)' }], { duration: 380, easing: 'cubic-bezier(.3,.8,.2,1)' }).finished.then(go, go);
}
const shut = () => { $('#launch').hidden = true; };
$('#back').onclick = shut;
addEventListener('pageshow', e => { if (e.persisted) shut(); }); // coming back with the Back button
document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (self === top) shut(); $$('video', view).forEach(v => v.play().catch(() => {})); } });

// ---------- installing on a phone ----------
const installed = () => navigator.standalone === true || ['standalone', 'fullscreen'].some(m => matchMedia(`(display-mode: ${m})`).matches);
const iPhone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1), android = /Android/.test(navigator.userAgent);
let offer = null; // Android and desktop Chrome hand us their install prompt; iPhones have none, so show the steps
const showInstall = () => { $('#install').hidden = self !== top || installed() || !(offer || iPhone || android); };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; showInstall(); });
addEventListener('appinstalled', () => { offer = null; $('#install').hidden = true; });
$('#install').onclick = async () => {
  if (offer) { const o = offer; offer = null; o.prompt(); await o.userChoice.catch(() => {}); return showInstall(); }
  $('#steps').innerHTML = (iPhone
    ? ['Tap the Share button. In some versions it is inside the ••• menu.', 'Scroll down and tap Add to Home Screen.', 'Tap Add.']
    : ['Open the browser menu.', 'Tap Install app, or Add to Home screen.', 'Tap Install.']).map(s => `<li>${s}</li>`).join('');
  $('#how').showModal();
};
$('#howClose').onclick = () => $('#how').close();
showInstall();

// ---------- staying up to date ----------
// Loading the page always gets the latest version, but a phone often just wakes the launcher where
// it was left. So look for changes on every return, and refresh once nobody is touching it.
if (self === top) {
  const sw = navigator.serviceWorker, had = sw?.controller; let reg = null, seen = null, busy = false, stale = false, touched = 0, timer = 0;
  // Offline, sw.js answers with the saved copy, so nothing looks changed.
  const read = async () => (await Promise.all(['./', 'style.css', 'apps.js', 'app.js'].map(async u => {
    const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw r.status; return r.text();
  }))).join('\0');
  const refresh = () => {
    clearTimeout(timer); if (!stale) return;
    if (!document.hidden && (performance.now() - touched < 2000 || $('.holding') || $('#how').open || !$('#launch').hidden)) { timer = setTimeout(refresh, 500); return; }
    stale = false; location.reload();
  };
  const check = async () => {
    if (busy || document.hidden) return; busy = true; reg?.update().catch(() => {});
    try { const now = await read(); if (seen !== null && now !== seen) stale = true; seen = now; } catch {}
    busy = false; refresh();
  };
  for (const t of ['pointerdown', 'pointermove', 'pointerup', 'touchmove', 'keydown', 'wheel']) addEventListener(t, () => { touched = performance.now(); }, { passive: true, capture: true });
  document.addEventListener('visibilitychange', check);
  addEventListener('pageshow', e => { if (e.persisted) check(); });
  sw?.addEventListener('controllerchange', () => { if (had) { stale = true; refresh(); } }); // a new sw.js: previews were replaced
  addEventListener('load', async () => { check(); try { reg = await sw?.register('sw.js'); } catch {} });
}

// ---------- shared pieces ----------
const arrows = `<button class="arrow prev" aria-label="Previous app"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button class="arrow next" aria-label="Next app"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>`;
const thumbs = `<div class="thumbs">${APPS.map((a, i) => `<button data-i="${i}" aria-label="${a.name}"><img src="media/${a.id}-p.jpg" alt="" draggable="false"></button>`).join('')}</div>`;
const mark = () => { // light the current thumbnail and keep it in the middle of the strip
  const t = $('.thumbs', view); if (!t) return;
  $$('button', t).forEach((b, i) => b.setAttribute('aria-current', i === cur));
  const b = t.children[cur]; t.scrollTo({ left: b.offsetLeft - (t.clientWidth - b.offsetWidth) / 2, behavior: calm.matches ? 'instant' : 'smooth' });
};

// A native sideways scroller with snapping that never ends; mouse users can drag it too.
// The apps are laid out three times over. Whenever it comes to rest outside the middle copy it
// jumps, unseen, to the same app in the middle one. `raw` counts across all three copies.
const LOOP = [...APPS, ...APPS, ...APPS];
const spare = i => (i < N || i >= 2 * N ? 'aria-hidden="true"' : '');
function scroller(sc, onmove, onsettle) {
  const items = [...sc.children], at = i => items[i].offsetLeft + items[i].offsetWidth / 2 - sc.clientWidth / 2;
  let timer = 0, drag = null, touching = false, raw = N + cur;
  const pos = () => (sc.scrollLeft - at(0)) / (at(1) - at(0));
  const to = (i, smooth = true) => sc.scrollTo({ left: at(Math.max(0, Math.min(items.length - 1, i))), behavior: smooth && !calm.matches ? 'smooth' : 'instant' });
  const shift = d => { sc.scrollLeft += d * (at(1) - at(0)); raw += d; onmove?.(pos()); };
  const settle = () => { if (drag || touching) return; if (raw < N) shift(N); else if (raw >= 2 * N) shift(-N); onsettle(raw, true); };
  const rest = () => { clearTimeout(timer); timer = setTimeout(settle, 110); };
  const moved = () => { const p = pos(), n = Math.max(0, Math.min(items.length - 1, Math.round(p))); onmove?.(p); rest(); if (n !== raw) { raw = n; setCur(n); onsettle(n, false); } };
  const by = d => { if (raw + d < 2) shift(N); else if (raw + d > 3 * N - 3) shift(-N); to(raw + d); };
  const go = i => { let d = wrap(i - cur); if (d > N / 2) d -= N; by(d); };
  sc.addEventListener('scroll', moved, { passive: true });
  sc.addEventListener('touchstart', () => { touching = true; }, { passive: true });
  for (const t of ['touchend', 'touchcancel']) sc.addEventListener(t, e => { touching = e.touches.length > 0; rest(); });
  sc.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && !e.button) drag = { x: e.clientX, l: sc.scrollLeft, on: false }; });
  const mm = e => { if (!drag) return; const d = e.clientX - drag.x; if (!drag.on && Math.abs(d) > SLOP) { drag.on = true; sc.style.scrollSnapType = 'none'; } if (drag.on) sc.scrollLeft = drag.l - d; };
  const mu = e => { if (!drag) return; const g = drag, d = e.clientX - g.x; drag = null; if (!g.on) return; sc.dragged = performance.now(); const step = at(1) - at(0), i = Math.round((g.l - at(0)) / step); to(Math.abs(d) > 60 ? i - Math.sign(d) * Math.max(1, Math.round(Math.abs(d) / step)) : i); rest(); setTimeout(() => sc.style.scrollSnapType = '', 450); };
  addEventListener('pointermove', mm); addEventListener('pointerup', mu);
  const ro = new ResizeObserver(() => { to(raw, false); onmove?.(raw); }); ro.observe(sc);
  to(raw, false); onmove?.(raw); onsettle(raw, true);
  return { go, by, raw: () => raw, off() { ro.disconnect(); clearTimeout(timer); removeEventListener('pointermove', mm); removeEventListener('pointerup', mu); } };
}
// Sideways swipes for the interfaces that are not scrollers.
function swipe(el, flip) {
  let s = null;
  el.addEventListener('pointerdown', e => { s = { x: e.clientX, y: e.clientY }; });
  el.addEventListener('pointermove', e => { if (!s) return; const d = e.clientX - s.x; if (Math.abs(d) > 36 && Math.abs(d) > Math.abs(e.clientY - s.y)) { s = null; flip(d < 0 ? 1 : -1); } });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(t, () => s = null);
}
// Turn something round its centre by dragging. `turn(deg)` gets each change, `done(tapped)` the end.
function spin(el, turn, done) {
  let s = null; const ang = e => { const r = el.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
  el.addEventListener('pointerdown', e => { if (e.button) return; el.setPointerCapture(e.pointerId); s = { a: ang(e), x: e.clientX, y: e.clientY, far: false, e }; });
  el.addEventListener('pointermove', e => { if (!s) return; if (!s.far && Math.hypot(e.clientX - s.x, e.clientY - s.y) < SLOP) return; s.far = true; const a = ang(e); let d = a - s.a; if (d > 180) d -= 360; if (d < -180) d += 360; s.a = a; turn(d); });
  const end = e => { if (!s) return; const t = s; s = null; done(!t.far && e.type === 'pointerup', t.e); };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
}

// ---------- the four interfaces ----------
const UIS = {
  // 1. One app fills the screen. Swipe sideways, hold anywhere.
  window() {
    const o = innerWidth > innerHeight ? 'l' : 'p';
    view.innerHTML = `<div class="track" tabindex="0" aria-label="Apps">${LOOP.map((a, i) => `<section ${spare(i)} aria-label="${a.name}">${clip(a, o)}<div class="cap"><h2>${a.name}</h2><p>${a.line}</p></div></section>`).join('')}</div>${arrows}<div class="foot"><p class="tip">Hold anywhere to open</p>${thumbs}</div>`;
    const tr = $('.track'), sc = scroller(tr, null, (i, still) => { mark(); if (still) play($$('.clip', tr)[i]); });
    $$('section', tr).forEach(s => holdable(s, { ring: true }));
    const flipO = () => { if ((innerWidth > innerHeight ? 'l' : 'p') !== o) show(); }; addEventListener('resize', flipO);
    return { go: sc.go, by: sc.by, target: () => $$('section', tr)[sc.raw()], off() { sc.off(); removeEventListener('resize', flipO); } };
  },

  // 2. A carousel of tilted cards on a colour taken from each app.
  cards() {
    view.innerHTML = `<div class="track" tabindex="0" aria-label="Apps">${LOOP.map((a, i) => `<div class="slot" ${spare(i)}><div class="card">${clip(a, 'p')}<svg class="edge" aria-hidden="true"><rect pathLength="1" x="3" y="3" rx="23"/></svg></div></div>`).join('')}</div><div class="cap"><h2></h2><p></p></div><div class="foot">${arrows}<p class="tip">Hold the card to open</p></div>`;
    const tr = $('.track'), cards = $$('.card', tr);
    const lay = p => cards.forEach((c, i) => {
      const d = i - p, m = Math.max(-1, Math.min(1, d)), far = Math.abs(d);
      c.style.transform = `perspective(900px) translateX(${-d * 24 + m * 4}%) translateZ(${-Math.min(far, 3) * 130}px) rotateY(${-m * 42}deg)`;
      c.parentNode.style.zIndex = 20 - Math.round(far * 2); c.style.setProperty('--dim', Math.min(.55, far * .3));
    });
    const sc = scroller(tr, lay, (i, still) => { const a = LOOP[i]; view.style.background = a.color; view.style.color = a.ink; $('.cap h2').textContent = a.name; $('.cap p').textContent = a.line; if (still) play($('.clip', cards[i])); });
    cards.forEach((c, i) => { holdable(c, { ready: () => i === sc.raw() }); c.addEventListener('click', () => { if (i !== sc.raw() && !(performance.now() - tr.dragged < 300)) sc.by(i - sc.raw()); }); });
    return { go: sc.go, by: sc.by, target: () => cards[sc.raw()], off() { sc.off(); view.style.background = view.style.color = ''; } };
  },

  // 3. Picture reels in a toy viewer, up to nine apps to a reel, shared out evenly. Turn the reel or pull the lever.
  reel() {
    const reels = Math.ceil(N / 9), PER = Math.ceil(N / reels), S = 360 / PER;
    view.innerHTML = `<div class="toy"><div class="disc" aria-hidden="true"><div class="wheel"></div><span></span></div><button class="lever" aria-label="Next app"><span></span></button><div class="body"><div class="gate" tabindex="0" role="button"></div><div class="plate"><h2></h2><p></p></div><div class="foot">${arrows}<p class="tip">Hold the picture to open</p></div></div></div>`;
    const wheel = $('.wheel'), gate = $('.gate'); let turn = cur * S, n = cur, on = -1;
    const rot = free => { wheel.style.transition = free ? 'none' : ''; wheel.style.transform = `rotate(${turn}deg)`; };
    const load = () => { // put in the reel that holds the current app
      const k = Math.floor(cur / PER); if (k === on) return; const first = on < 0; on = k;
      wheel.innerHTML = APPS.slice(k * PER, k * PER + PER).map((a, i) => `<i data-i="${k * PER + i}" style="--a:${180 - i * S}deg"><img src="media/${a.id}-p.jpg" alt="" draggable="false"></i>`).join('') + '<b></b>';
      $('.disc span').textContent = reels > 1 ? `Reel ${k + 1} of ${reels}` : '';
      if (!first && !calm.matches) $('.disc').animate([{ transform: 'translateY(-130%)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,.8,.3,1)' });
    };
    const label = () => { const a = APPS[cur]; $('.plate h2').textContent = a.name; $('.plate p').textContent = a.line; gate.setAttribute('aria-label', `Open ${a.name}`); };
    const pic = dir => { // the old picture slides out of the gate as the next one slides in
      const old = [...gate.children]; gate.insertAdjacentHTML('beforeend', clip(APPS[cur], 'l')); const now = gate.lastElementChild; play(now); label();
      if (!dir || calm.matches) return old.forEach(e => e.remove());
      const t = { duration: 380, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'both' };
      now.animate([{ transform: `translateX(${dir * 108}%) rotate(${dir * 9}deg)` }, { transform: 'none' }], t);
      old.forEach(e => e.animate([{ transform: 'none' }, { transform: `translateX(${-dir * 108}%) rotate(${-dir * 9}deg)` }], t).finished.then(() => e.remove(), () => {}));
    };
    const step = (d, free) => {
      n += d; setCur(cur + d); load();
      const off = (((cur - n) % PER) + PER) % PER; n += off; turn += off * S; // keeps the right window in the gate when the last reel is not full
      pic(Math.sign(d)); if (!free) { turn = n * S; rot(); }
    };
    const go = i => { let d = wrap(i - cur); if (d > N / 2) d -= N; if (d) step(d); };
    spin($('.disc'), d => { turn += d; rot(true); const k = Math.round(turn / S); if (k !== n) step(k - n, true); }, (tap, e) => {
      turn = n * S; rot(); if (tap) { const h = document.elementsFromPoint(e.clientX, e.clientY).map(x => x.closest?.('.wheel i')).find(Boolean); if (h) go(+h.dataset.i); } });
    $('.lever').onclick = () => { const l = $('.lever'); l.classList.remove('pull'); void l.offsetWidth; l.classList.add('pull'); step(1); };
    holdable(gate); swipe(gate, step); load(); rot(true); pic(0);
    return { go, step, target: () => gate, off() {} };
  },

  // 4. A television. The dial changes channel through a burst of static. With many channels only some are
  // numbered, with ticks between, so the numbers never run together.
  tv() {
    const S = 360 / N, every = Math.ceil(N / 18), numbered = i => i % every === 0 && (every === 1 || N - i >= every);
    view.innerHTML = `<div class="room"><div class="set"><div class="ears" aria-hidden="true"><i></i><i></i></div><div class="cab"><div class="bezel"><div class="tube" tabindex="0" role="button"><div class="pic"></div><canvas width="96" height="72" aria-hidden="true"></canvas><div class="osd"><b></b><span></span></div><div class="bars" aria-hidden="true"><small>Hold to open</small><div>${'<i></i>'.repeat(16)}</div></div></div></div><div class="panel"><div class="dial" role="slider" tabindex="0" aria-label="Channel" aria-valuemin="1" aria-valuemax="${N}">${APPS.map((a, i) => `<em style="--a:${i * S}deg">${numbered(i) ? i + 1 : '<i></i>'}</em>`).join('')}<div class="knob"></div></div><div class="grille" aria-hidden="true"></div></div></div><div class="legs" aria-hidden="true"></div></div><div class="shelf"><div><h2></h2><p></p></div>${arrows}</div></div>`;
    const tube = $('.tube'), cv = $('canvas', tube), g = cv.getContext('2d'), dial = $('.dial'), knob = $('.knob'); let n = cur, turn = cur * S, noise = 0;
    const rot = free => { knob.style.transition = free ? 'none' : ''; knob.style.transform = `rotate(${turn}deg)`; };
    const snow = until => { cancelAnimationFrame(noise); cv.classList.add('on'); const f = t => { const im = g.createImageData(96, 72); for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 235; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); if (t < until) noise = requestAnimationFrame(f); else cv.classList.remove('on'); }; noise = requestAnimationFrame(f); };
    const pic = first => { const a = APPS[cur]; $('.pic').innerHTML = clip(a, 'l'); play($('.pic .clip')); $('.osd b').textContent = cur + 1; $('.osd span').textContent = a.name; $('.shelf h2').textContent = a.name; $('.shelf p').textContent = a.line; tube.setAttribute('aria-label', `Open ${a.name}`); dial.setAttribute('aria-valuenow', cur + 1); dial.setAttribute('aria-valuetext', a.name); if (!first && !calm.matches) snow(performance.now() + 300); };
    const step = (d, free) => { n += d; setCur(n); pic(); if (!free) { turn = n * S; rot(); } };
    const go = i => { let d = wrap(i - cur); if (d > N / 2) d -= N; if (d) step(d); };
    spin(dial, d => { turn += d; rot(true); const k = Math.round(turn / S); if (k !== n) step(k - n, true); }, tap => { turn = n * S; rot(); if (tap) step(1); });
    holdable(tube); swipe(tube, step); rot(true); pic(true);
    return { go, step, target: () => tube, off() { cancelAnimationFrame(noise); } };
  }
};

// ---------- switching interface ----------
function show() {
  const want = location.hash.slice(1) || store.get('launcher.ui'), id = Object.hasOwn(UIS, want || '') ? want : 'window';
  endHold(); ui?.off(); store.set('launcher.ui', id); document.body.className = view.className = id;
  $$('#modes a').forEach(a => a.setAttribute('aria-current', a.hash === '#' + id));
  ui = UIS[id](); mark();
}
const move = d => ui.step ? ui.step(d) : ui.by(d);
view.addEventListener('click', e => { const t = e.target.closest('.arrow'), b = e.target.closest('.thumbs button'); if (t) move(t.matches('.next') ? 1 : -1); else if (b) ui.go(+b.dataset.i); });
addEventListener('keydown', e => {
  if (!$('#launch').hidden) { if (e.key === 'Escape') shut(); return; }
  if (e.metaKey || e.ctrlKey || e.altKey || $('#how').open) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); move(e.key === 'ArrowRight' ? 1 : -1); }
  else if (e.key === 'Enter' && !e.repeat && !e.target.closest('a,button')) { e.preventDefault(); open(cur, ui.target()); }
});
// Screen readers send a click with no pointer behind it: treat that as open.
view.addEventListener('click', e => { if (e.detail === 0 && e.target.closest('[role=button]')) open(cur, ui.target()); });
addEventListener('hashchange', show);
show();
}
