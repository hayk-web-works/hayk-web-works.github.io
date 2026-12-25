'use strict';
 
if (typeof document !=='undefined'&& document.querySelector('.cursor') && !document.getElementById('cur-dot')) {
const warmScript = document.createElement('script');
warmScript.src = ((document.currentScript && document.currentScript.src) ? new URL('app-warm.js', document.currentScript.src).href :'js/app-warm.js');
document.head.appendChild(warmScript);
}
 
const CLINIC = { 
FORM_ENDPOINT:'',
CURSOR:          true, 
MAGNET_STRENGTH: 0.12, 
MARK_DRIFT:      40, 
SECTION_INDEX:   true, 
TOAST_MS:        4200, 
 
MAP_TAP:'open'};
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE    = window.matchMedia('(pointer: fine)').matches;
const lerp = (a, b, t) => a + (b - a) * t;
 
function splitLines(el){ 
 
 
if (el.querySelector('.ln')) return;
const parts = el.innerHTML.split(/<br\s*\/?>/i);
el.innerHTML = parts
.map((p, i) =>`<span class="ln"><span class="ln__i" style="transition-delay:${i * 0.09}s">${p}</span></span>`)
.join('');
}
function observe(nodes, threshold, rootMargin){
if (!nodes.length) return;
if (REDUCED || !('IntersectionObserver'in window)){
nodes.forEach(el => el.classList.add('is-in'));
return;
}
const io = new IntersectionObserver((entries) => {
entries.forEach(entry => {
if (!entry.isIntersecting) return;
entry.target.classList.add('is-in');
io.unobserve(entry.target);
});
}, { threshold: threshold, rootMargin: rootMargin ||'0px'});
nodes.forEach(el => io.observe(el));
}
function initReveals(){
if (!REDUCED) {
document.querySelectorAll('.hero [data-reveal="lines"]').forEach(splitLines);
const lazyLines = Array.from(document.querySelectorAll('[data-reveal="lines"]')).filter(el => !el.closest('.hero'));
if (lazyLines.length && 'IntersectionObserver' in window) {
const lio = new IntersectionObserver((entries) => {
entries.forEach(en => { if (!en.isIntersecting) return; splitLines(en.target); lio.unobserve(en.target); });
}, { rootMargin: '320px 0px' });
lazyLines.forEach(el => lio.observe(el));
} else {
lazyLines.forEach(splitLines);
}
}
observe(Array.from(document.querySelectorAll('[data-reveal]')), 0.15,'0px 0px -8% 0px');
observe(Array.from(document.querySelectorAll('[data-portrait]')), 0.2);
observe(Array.from(document.querySelectorAll('[data-shade]')), 0.35);
observe(Array.from(document.querySelectorAll('[data-spine]')), 0.2);
observe(Array.from(document.querySelectorAll('[data-plate]')), 0.2);
observe(Array.from(document.querySelectorAll('[data-figmark]')), 0.05);
}
 
function initCursor(){
if (!CLINIC.CURSOR || !FINE || REDUCED) return;
const dot   = document.getElementById('cur-dot');
const ring  = document.getElementById('cur-ring');
const label = document.getElementById('cur-label');
if (!dot || !ring) return;
const root = document.documentElement;
const hide = document.createElement('style');
hide.textContent ='html, html *{cursor:none!important} html [data-cursor-off], html [data-cursor-off] *, html .hs-map.is-live, html .hs-map.is-live *{cursor:auto!important} [data-cursor-off] .map__shield, [data-cursor-off] .map__shield *{cursor:pointer!important} ::-webkit-scrollbar, ::-webkit-scrollbar-track, ::-webkit-scrollbar-thumb, ::-webkit-scrollbar-button, ::-webkit-scrollbar-corner, ::-webkit-resizer{cursor:none!important} html.autoscroll-on #cur-dot, html.autoscroll-on #cur-ring, html.autoscroll-on .cursor{opacity:0!important;visibility:hidden!important}';
document.head.appendChild(hide); 
const disc = document.createElement('div');
disc.className ='autoscroll-disc';
disc.setAttribute('aria-hidden','true');
disc.innerHTML ='<svg viewBox="0 0 24 24"><path class="autoscroll-disc__up" d="M8 7l4-4 4 4"/><circle class="autoscroll-disc__dot" cx="12" cy="12" r="2.2"/><path class="autoscroll-disc__dn" d="M8 17l4 4 4-4"/></svg>';
document.body.appendChild(disc);
let autoScrollActive = false;
let autoOriginX = 0;
let autoOriginY = 0;
let autoCurX = 0;
let autoCurY = 0;
let auto_DownTime = 0;
let autoRaf = null;
let live    = false; 
let off     = false; 
let blocked = false; 
 
const show = (state) => {
const want = (off || blocked || autoScrollActive) ? false : state;
if (want === live) return;
live = want;
root.classList.toggle('cursor-on', want);
};
const stopAutoScroll = (e) => {
if (!autoScrollActive) return;
autoScrollActive = false;
root.classList.remove('autoscroll-on');
root.style.scrollBehavior ='';
disc.classList.remove('is-active','is-up','is-dn');
disc.style.transform =`translate(${autoCurX.toFixed(1)}px, ${autoCurY.toFixed(1)}px) translate(-50%, -50%) scale(0.6)`;
if (autoRaf) {
cancelAnimationFrame(autoRaf);
autoRaf = null;
}
const finalX = (e && typeof e.clientX ==='number') ? e.clientX : autoCurX;
const finalY = (e && typeof e.clientY ==='number') ? e.clientY : autoCurY;
m.x = finalX; m.y = finalY;
d.x = finalX; d.y = finalY;
r.x = finalX; r.y = finalY;
dot.style.transform  =`translate(${finalX.toFixed(2)}px, ${finalY.toFixed(2)}px) translate(-50%,-50%)`;
ring.style.transform =`translate(${finalX.toFixed(2)}px, ${finalY.toFixed(2)}px) translate(-50%,-50%)`;
show(true);
if (!raf) raf = requestAnimationFrame(tick);
};
const tickAutoScroll = () => {
if (!autoScrollActive) return;
const dy = autoCurY - autoOriginY;
const absDy = Math.abs(dy);
const DEADZONE = 8;
if (absDy > DEADZONE) {
const sign = dy > 0 ? 1 : -1;
const speed = Math.min(48, Math.pow((absDy - DEADZONE) / 8.5, 1.35));
window.scrollBy({ top: sign * speed, left: 0, behavior:'instant'});
disc.classList.toggle('is-dn', sign > 0);
disc.classList.toggle('is-up', sign < 0);
} else {
disc.classList.remove('is-up','is-dn');
}
autoRaf = requestAnimationFrame(tickAutoScroll);
};
window.addEventListener('mousedown', (e) => {
if (e.button === 1) {
e.preventDefault();
if (autoScrollActive) {
stopAutoScroll(e);
} else {
autoScrollActive = true;
autoOriginX = e.clientX;
autoOriginY = e.clientY;
autoCurX = e.clientX;
autoCurY = e.clientY;
m.x = e.clientX; m.y = e.clientY;
d.x = e.clientX; d.y = e.clientY;
r.x = e.clientX; r.y = e.clientY;
auto_DownTime = performance.now();
root.classList.add('autoscroll-on');
root.style.scrollBehavior ='auto';
show(false);
disc.style.transform =`translate(${autoCurX.toFixed(1)}px, ${autoCurY.toFixed(1)}px) translate(-50%, -50%) scale(1)`;
disc.classList.add('is-active');
disc.classList.remove('is-up','is-dn');
if (!autoRaf) autoRaf = requestAnimationFrame(tickAutoScroll);
}
} else if (autoScrollActive) {
e.preventDefault();
stopAutoScroll(e);
}
}, { passive: false });
window.addEventListener('mouseup', (e) => {
if (e.button === 1 && autoScrollActive) {
const heldMs = performance.now() - auto_DownTime;
const movedPx = Math.hypot(e.clientX - autoOriginX, e.clientY - autoOriginY);
if (heldMs > 240 && movedPx > 18) {
stopAutoScroll(e);
}
}
}, { passive: true });
window.addEventListener('auxclick', (e) => {
if (e.button === 1) e.preventDefault();
}, { passive: false });
window.addEventListener('wheel', () => {
if (autoScrollActive) stopAutoScroll();
}, { passive: true });
window.addEventListener('keydown', (e) => {
if (autoScrollActive && (e.key ==='Escape'|| e.key ==='ArrowUp'|| e.key ==='ArrowDown')) {
stopAutoScroll();
}
}); 
let edgeX = 0, edgeY = 0;
const measure = () => { edgeX = root.clientWidth; edgeY = root.clientHeight; };
measure();
window.addEventListener('resize', measure);
const EDGE = 3; 
const inGutter = (x, y) =>
(window.innerWidth  > edgeX && x >= edgeX - EDGE) ||
(window.innerHeight > edgeY && y >= edgeY - EDGE);
const m = { x: -100, y: -100 };
const d = { x: -100, y: -100 };
const r = { x: -100, y: -100 };
let raf = null;
const tick = () => {
measure();
d.x = lerp(d.x, m.x, 0.85);  d.y = lerp(d.y, m.y, 0.85);
r.x = lerp(r.x, m.x, 0.14);  r.y = lerp(r.y, m.y, 0.14);
dot.style.transform  =`translate(${d.x.toFixed(2)}px, ${d.y.toFixed(2)}px) translate(-50%,-50%)`;
ring.style.transform =`translate(${r.x.toFixed(2)}px, ${r.y.toFixed(2)}px) translate(-50%,-50%)`;
const settled = Math.abs(m.x - r.x) < 0.1 && Math.abs(m.y - r.y) < 0.1;
raf = settled ? null : requestAnimationFrame(tick);
};
window.addEventListener('mousemove', (e) => {
if (autoScrollActive) {
autoCurX = e.clientX;
autoCurY = e.clientY;
m.x = e.clientX; m.y = e.clientY;
d.x = e.clientX; d.y = e.clientY;
r.x = e.clientX; r.y = e.clientY;
disc.style.transform =`translate(${autoCurX.toFixed(1)}px, ${autoCurY.toFixed(1)}px) translate(-50%, -50%) scale(1)`;
return;
}
if (e.target && e.target.closest && e.target.closest('[data-cursor-off]')) {
blocked = true;
show(false);
return;
}
blocked = false;
if (off) return;
if (inGutter(e.clientX, e.clientY)){ show(false); return; }
m.x = e.clientX; m.y = e.clientY;
show(true);
if (!raf) raf = requestAnimationFrame(tick);
}, { passive: true }); 
const CLICKY ='a, button, [role="radio"], [role="option"], [role="combobox"], label, summary, [data-magnetic], [data-cursor]';
const TEXTY  ='input:not([type="hidden"]), textarea';
const parseRgba = (str) => {
  if (!str || str === 'transparent') return null;
  const m = str.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/);
  if (!m) return null;
  const a = m[4] === undefined ? 1 : parseFloat(m[4]);
  if (a < 0.35) return null;
  return { r: parseFloat(m[1]), g: parseFloat(m[2]), b: parseFloat(m[3]) };
};
const isDarkSurface = (el) => {
  let node = el && el.nodeType === 1 ? el : (el && el.parentElement);
  while (node && node.nodeType === 1) {
    const forced = node.getAttribute && node.getAttribute('data-cursor-surface');
    if (forced === 'dark') return true;
    if (forced === 'light') return false;
    const c = parseRgba(getComputedStyle(node).backgroundColor);
    if (c) {
      const lum = (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
      return lum < 0.48;
    }
    node = node.parentElement;
  }
  return false;
};
const setState = (el) => {
const texty  = el && el.closest ? el.closest(TEXTY) : null;
const clicky = !texty && el && el.closest ? el.closest(CLICKY) : null;
const slim   = !!(clicky && clicky.closest('.crestline-top-note'));
const onDark = !!(el && isDarkSurface(clicky || el));
dot.classList.toggle('is-text', !!texty);
ring.classList.toggle('is-text', !!texty);
dot.classList.toggle('is-over', !!clicky);
ring.classList.toggle('is-over', !!clicky);
ring.classList.toggle('is-active', !!clicky);
dot.classList.toggle('is-slim', slim);
ring.classList.toggle('is-slim', slim);
dot.classList.toggle('on-dark', onDark);
ring.classList.toggle('on-dark', onDark);
let cursorText ='';
if (clicky && !slim) {
  if (clicky.hasAttribute('data-cursor')) {
    cursorText = clicky.getAttribute('data-cursor') || '';
  } else if (clicky.matches('.ai-verify-btn, .warm-ai-btn')) {
    cursorText ='Ask AI';
  } else if (clicky.matches('a[href^="#demo-call:"], a[href*="book-demo"]')) {
    cursorText ='Call';
  } else if (clicky.matches('a[href="#book"], [data-open-booking], .nav__cta, .btn-pill--teal, .btn--book')) {
    cursorText ='Book';
  } else if (clicky.matches('button[type="submit"]')) {
    cursorText ='Send';
  } else if (clicky.matches('[data-c="map.directions"]')) {
    cursorText ='Maps';
  } else if (clicky.matches('.loc-branch-pill')) {
    cursorText ='Office';
  } else if (clicky.matches('.js-linked-shade, [role="radio"], [role="option"], .cselect__opt, .hs-pill')) {
    cursorText ='Choose';
  } else if (clicky.matches('.arch-tooth-group')) {
    cursorText ='Tooth';
  } else if (clicky.matches('.nav a, footer a, .tx, .hs-card, .btn, .btn--filled, .btn--line')) {
    cursorText ='Open';
  }
}
ring.classList.toggle('has-label', !!cursorText);
if (label) label.textContent = cursorText;
};
const resetCursorState = () => {
dot.classList.remove('on-dark', 'is-slim');
ring.classList.remove('on-dark', 'is-slim', 'has-label');
setState(null);
show(false);
};
document.addEventListener('click', (e) => {
if (!live || off || blocked) return;
requestAnimationFrame(() => setState(e.target));
}, { passive: true }); 
document.addEventListener('mouseover', (e) => {
if (e.target && e.target.closest && e.target.closest('[data-cursor-off]')) {
blocked = true;
show(false);
return;
}
blocked = false;
setState(e.target);
show(true);
});
document.addEventListener('mouseout',  (e) => { if (!e.relatedTarget) resetCursorState(); });
document.addEventListener('mouseleave', resetCursorState);
document.addEventListener('pointerleave', resetCursorState);
window.addEventListener('blur', resetCursorState); 
document.querySelectorAll('[data-cursor-off]').forEach(el => {
el.addEventListener('mouseenter', () => { blocked = true;  show(false); });
el.addEventListener('mouseleave', () => { blocked = false; show(true);  });
}); 
window.addEventListener('touchstart', () => {
off = true;
show(false);
hide.remove();
}, { once: true, passive: true });
}
 
function initMark(){
const mark = document.getElementById('mark');
const hero = document.getElementById('top');
if (!mark) return;
requestAnimationFrame(() => requestAnimationFrame(() => mark.classList.add('is-in')));
if (REDUCED || !CLINIC.MARK_DRIFT || !hero) return; 
let heroH = 0;
const measureHero = () => { heroH = hero.offsetHeight || window.innerHeight || 1; };
window.addEventListener('resize', () => { heroH = 0; }, { passive: true });
let ticking = false;
const update = () => {
const sy = window.scrollY;
if (sy <= 0) { mark.style.setProperty('--drift','0px'); ticking = false; return; }
if (!heroH) measureHero();
const progress = Math.min(Math.max(sy / heroH, 0), 1);
mark.style.setProperty('--drift', (progress * CLINIC.MARK_DRIFT).toFixed(1) +'px');
ticking = false;
};
window.addEventListener('scroll', () => {
if (!ticking){ requestAnimationFrame(update); ticking = true; }
}, { passive: true });
requestAnimationFrame(() => { if (window.scrollY > 0) update(); });
}
 
function initShade(){
const group = document.getElementById('shade-ladder');
const label = document.getElementById('shade-selected');
if (!group) return;
const chips = Array.from(group.querySelectorAll('[role="radio"]'));
if (!chips.length) return;
const prefix = (label && label.textContent.split(':')[0]) ||'Selected';
const select = (el, focus) => {
chips.forEach(c => {
const on = c === el;
c.setAttribute('aria-checked', String(on));
c.tabIndex = on ? 0 : -1;
});
if (label) label.textContent =`${prefix}: ${el.dataset.code}`;
if (focus) el.focus();
};
group.addEventListener('click', (e) => {
const chip = e.target.closest('[role="radio"]');
if (chip) select(chip, false);
});
group.addEventListener('keydown', (e) => {
const i = chips.indexOf(document.activeElement);
if (i === -1) return;
let next = null;
if (e.key ==='ArrowRight'|| e.key ==='ArrowDown') next = chips[(i + 1) % chips.length];
else if (e.key ==='ArrowLeft'|| e.key ==='ArrowUp') next = chips[(i - 1 + chips.length) % chips.length];
else if (e.key ==='Home') next = chips[0];
else if (e.key ==='End') next = chips[chips.length - 1];
else if (e.key ===' '|| e.key ==='Enter') next = chips[i];
else return;
e.preventDefault();
select(next, true);
});
}
 
function initSelects(){
document.querySelectorAll('[data-select]').forEach(sel => {
const btn   = sel.querySelector('[role="combobox"]');
const list  = sel.querySelector('[role="listbox"]');
const value = sel.querySelector('.sel__value');
const store = sel.querySelector('input[type="hidden"]');
if (!btn || !list || !value || !store) return;
const opts = Array.from(list.querySelectorAll('[role="option"]'));
if (!opts.length) return;
let open = false;
let active = -1;
let closeTimer = null;
const setActive = (i) => {
active = i;
opts.forEach((o, n) => o.classList.toggle('is-active', n === i));
if (i > -1){
btn.setAttribute('aria-activedescendant', opts[i].id);
opts[i].scrollIntoView({ block:'nearest'});
} else {
btn.removeAttribute('aria-activedescendant');
}
};
const setOpen = (state) => {
open = state;
sel.dataset.open = String(state);
btn.setAttribute('aria-expanded', String(state));
window.clearTimeout(closeTimer);
if (state){
list.hidden = false;
requestAnimationFrame(() => requestAnimationFrame(() => { sel.dataset.open ='true'; }));
setActive(Math.max(0, opts.findIndex(o => o.getAttribute('aria-selected') ==='true'))); 
 
const over = list.getBoundingClientRect().bottom - window.innerHeight + 16;
if (over > 0) window.scrollBy({ top: over, behavior: REDUCED ?'auto':'smooth'});
} else {
setActive(-1);
closeTimer = window.setTimeout(() => { list.hidden = true; }, REDUCED ? 0 : 190);
}
};
const choose = (i) => {
const opt = opts[i];
if (!opt) return;
opts.forEach(o => o.setAttribute('aria-selected', String(o === opt)));
value.textContent = opt.dataset.value;
value.removeAttribute('data-empty');
store.value = opt.dataset.value;
store.dispatchEvent(new Event('input', { bubbles: true }));
setOpen(false);
btn.focus();
};
btn.addEventListener('click', () => setOpen(!open));
btn.addEventListener('keydown', (e) => {
if (!open){
if (['ArrowDown','ArrowUp','Enter',' '].includes(e.key)){ e.preventDefault(); setOpen(true); }
return;
}
if (e.key ==='Escape'){ e.preventDefault(); setOpen(false); return; }
if (e.key ==='Tab'){ setOpen(false); return; }
if (e.key ==='Enter'|| e.key ===' '){ e.preventDefault(); choose(active); return; }
if (e.key ==='ArrowDown'){ e.preventDefault(); setActive((active + 1) % opts.length); return; }
if (e.key ==='ArrowUp'){ e.preventDefault(); setActive((active - 1 + opts.length) % opts.length); return; }
if (e.key ==='Home'){ e.preventDefault(); setActive(0); return; }
if (e.key ==='End'){ e.preventDefault(); setActive(opts.length - 1); return; }
if (e.key.length === 1){
const hit = opts.findIndex(o => o.dataset.value.toLowerCase().startsWith(e.key.toLowerCase()));
if (hit > -1){ e.preventDefault(); setActive(hit); }
}
});
list.addEventListener('click', (e) => {
const opt = e.target.closest('[role="option"]');
if (opt) choose(opts.indexOf(opt));
});
list.addEventListener('mousemove', (e) => {
const opt = e.target.closest('[role="option"]');
if (opt) setActive(opts.indexOf(opt));
});
document.addEventListener('click', (e) => { if (open && !sel.contains(e.target)) setOpen(false); });
document.addEventListener('focusin', (e) => { if (open && !sel.contains(e.target)) setOpen(false); });
});
}
 
function initMap(){
document.querySelectorAll('[data-map]').forEach(map => {
const shield = map.querySelector('[data-map-shield]');
const frame  = map.querySelector('iframe');
if (frame && !(window.location.protocol ==='file:'&& navigator.webdriver)){
let src = frame.getAttribute('data-map-src') || frame.getAttribute('data-embed-src');
if (src && src !=='about:blank'){
if (src.includes('crestline-reference.invalid/map') && !/[?&]hl=/.test(src)) {
src += (src.includes('?') ?'&':'?') +'hl=en&gl=US';
}
frame.removeAttribute('loading');
frame.setAttribute('src', src);
frame.setAttribute('data-map-loaded','true');
}
}
if (!shield) return; 
const arm = (live) => {
map.dataset.armed = String(live);
if (frame) frame.setAttribute('tabindex', live ?'0':'-1');
};
arm(false);
shield.addEventListener('click', (e) => {
if (CLINIC.MAP_TAP ==='open'){
const directHref = shield.getAttribute('href');
if (shield.tagName ==='A'&& directHref && directHref.startsWith('http')){
return; 
}
e.preventDefault();
const link = map.closest('.loc__map, section')?.querySelector('a[data-c="map.directions"]');
const href = link ? link.href : (frame ? (frame.getAttribute('data-map-src') || frame.src) : null);
if (href) window.open(href,'_blank','noopener,noreferrer');
return;
}
e.preventDefault();
arm(true);
});
if (!('IntersectionObserver'in window)) return;
const io = new IntersectionObserver((entries) => {
entries.forEach(e => { if (!e.isIntersecting) arm(false); });
}, { threshold: 0 });
io.observe(map);
});
}
 
const ICON_ALERT ='<svg class="ico toast__ico" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.6 15 14H1Z"/><path d="M8 6.2v3.4M8 11.6v.1"/></svg>';
const ICON_OK    ='<svg class="ico toast__ico" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8.4 6.3 12.2 13.5 4.4"/></svg>';
function showToast(message, type){
const host = document.getElementById('toasts');
if (!host) return;
const el = document.createElement('div');
el.className ='toast'+ (type ==='error'?' toast--error':'');
el.innerHTML = (type ==='error'? ICON_ALERT : ICON_OK) +'<span></span>';
el.querySelector('span').textContent = message;
const close = document.createElement('button');
close.type ='button';
close.className ='toast__x';
close.setAttribute('aria-label','Dismiss');
close.textContent ='\u00D7';
el.appendChild(close);
host.appendChild(el);
requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-in')));
let timer = null;
const dismiss = () => {
window.clearTimeout(timer);
el.classList.remove('is-in');
window.setTimeout(() => el.remove(), 600);
};
close.addEventListener('click', dismiss);
timer = window.setTimeout(dismiss, CLINIC.TOAST_MS);
}
 
function initMagnetic(){
if (!FINE || REDUCED || !CLINIC.MAGNET_STRENGTH) return;
document.querySelectorAll('[data-magnetic]').forEach(el => {
let tx = 0, ty = 0, cx = 0, cy = 0, raf = null, active = false;
const run = () => {
cx = lerp(cx, tx, 0.14);
cy = lerp(cy, ty, 0.14);
el.style.transform =`translate(${cx.toFixed(2)}px, ${cy.toFixed(2)}px)`;
if (active || Math.abs(cx) > 0.1 || Math.abs(cy) > 0.1){
raf = requestAnimationFrame(run);
} else {
el.style.transform ='';
raf = null;
}
};
el.addEventListener('mouseenter', () => { active = true; if (!raf) raf = requestAnimationFrame(run); });
el.addEventListener('mousemove', (e) => {
const r = el.getBoundingClientRect();
tx = (e.clientX - (r.left + r.width / 2)) * CLINIC.MAGNET_STRENGTH;
ty = (e.clientY - (r.top + r.height / 2)) * CLINIC.MAGNET_STRENGTH;
});
el.addEventListener('mouseleave', () => { active = false; tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(run); });
});
}
 
function initNav(){
const nav  = document.getElementById('nav');
const bar  = document.getElementById('progress');
const menu = document.getElementById('menu');
if (!nav) return;
let last = 0, ticking = false;
const update = () => {
const y = window.scrollY;
const menuOpen = menu && menu.dataset.open ==='true';
if (menuOpen) {
ticking = false;
return;
}
nav.classList.toggle('is-stuck', y > 40);
if (performance.now() < (window.__suppressNavHideUntil || 0)) {
nav.classList.remove('is-hidden');
} else {
if (y > last + 8 && y > 260) nav.classList.add('is-hidden');
else if (y < last - 8 || y < 120) nav.classList.remove('is-hidden');
}
if (bar){
const max = y > 0 ? (document.documentElement.scrollHeight - window.innerHeight) : 0;
bar.style.transform =`scaleX(${max > 0 ? (y / max).toFixed(4) : 0})`;
}
last = y;
ticking = false;
};
window.addEventListener('scroll', () => {
if (!ticking){ requestAnimationFrame(update); ticking = true; }
}, { passive: true });
requestAnimationFrame(() => { if (window.scrollY > 0) update(); });
}
 
function initMenu(){
const menu  = document.getElementById('menu');
const open  = document.getElementById('menu-open');
const close = document.getElementById('menu-close');
if (!menu || !open || !close) return;
let lastFocus = null;
let savedScrollY = 0;
const setOpen = (state, opts = {}) => {
const next = Boolean(state);
const wasOpen = menu.dataset.open ==='true';
if (next === wasOpen && !opts.force) return;
menu.dataset.open = String(next);
menu.setAttribute('aria-hidden', String(!next));
open.setAttribute('aria-expanded', String(next));
if (next){
savedScrollY = window.scrollY || window.pageYOffset || 0;
document.documentElement.classList.add('menu-open');
document.body.style.position ='fixed';
document.body.style.top =`-${savedScrollY}px`;
document.body.style.left ='0';
document.body.style.right ='0';
document.body.style.width ='100%';
document.body.style.overflow ='hidden';
menu.scrollTop = 0;
lastFocus = document.activeElement;
window.setTimeout(() => close.focus(), 60);
} else {
window.__suppressNavHideUntil = performance.now() + 260;
document.documentElement.classList.remove('menu-open');
document.body.style.position ='';
document.body.style.top ='';
document.body.style.left ='';
document.body.style.right ='';
document.body.style.width ='';
document.body.style.overflow ='';
window.scrollTo({ top: savedScrollY, behavior:'instant'});
const navEl = document.getElementById('nav');
if (navEl) {
navEl.classList.remove('is-hidden');
navEl.classList.toggle('is-stuck', savedScrollY > 40);
}
if (!opts.skipFocus && lastFocus){
lastFocus.focus();
}
}
};
window.__closeMobileMenuForAnchor = () => {
if (menu.dataset.open ==='true') setOpen(false, { skipFocus: true });
};
open.addEventListener('click', () => setOpen(true));
close.addEventListener('click', () => setOpen(false));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
const href = a.getAttribute('href') ||'';
setOpen(false, { skipFocus: href.startsWith('#') });
}));
document.addEventListener('keydown', (e) => {
if (e.key ==='Escape'&& menu.dataset.open ==='true') setOpen(false);
});
menu.addEventListener('keydown', (e) => {
if (e.key !=='Tab'|| menu.dataset.open !=='true') return;
const f = menu.querySelectorAll('a[href], button');
if (!f.length) return;
const first = f[0], lastEl = f[f.length - 1];
if (e.shiftKey && document.activeElement === first){ e.preventDefault(); lastEl.focus(); }
else if (!e.shiftKey && document.activeElement === lastEl){ e.preventDefault(); first.focus(); }
});
}
 
function initIndex(){
const label = document.getElementById('index');
const brandName = document.querySelector('.brand__name')?.textContent?.trim() ||'Top';
const map = [
['top',        brandName],
['doctor','The Dentist'],
['treatments','Treatments'],
['approach','Approach'],
['words','Patients'],
['trust','Standards'],
['book','Consultation'],
['location','Location']
];
const sections = map
.map(([id, name]) => ({ el: document.getElementById(id), name }))
.filter(s => s.el);
if (!sections.length) return;
const darkEls = Array.from(document.querySelectorAll('[data-dark]')); 
let ticking = false;
const update = () => { 
const vh = window.innerHeight;
const line = window.scrollY + vh * 0.4;
let current = sections[0];
sections.forEach(s => { if (s.el.offsetTop <= line) current = s; });
const dark = darkEls.some(el => {
const r = el.getBoundingClientRect();
return r.top < vh * 0.92 && r.bottom > vh * 0.78;
}); 
if (label && CLINIC.SECTION_INDEX && label.dataset.name !== current.name){
label.dataset.name = current.name;
label.innerHTML ='\u2014 <b></b>';
label.querySelector('b').textContent = current.name;
}
document.body.classList.toggle('dark-active', dark);
ticking = false;
};
window.addEventListener('scroll', () => {
if (!ticking){ requestAnimationFrame(update); ticking = true; }
}, { passive: true });
window.addEventListener('resize', () => { if (!ticking){ requestAnimationFrame(update); ticking = true; } }, { passive: true });
if (label && CLINIC.SECTION_INDEX && !label.dataset.name){
label.dataset.name = sections[0].name;
label.innerHTML ='\u2014 <b></b>';
label.querySelector('b').textContent = sections[0].name;
}
requestAnimationFrame(() => { if (window.scrollY > 0) update(); });
}
 
function initForm(){
const form = document.getElementById('form');
const sent = document.getElementById('sent');
const btn  = document.getElementById('submit');
const lbl  = document.getElementById('submit-label');
if (!form) return;
const EMAIL =/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MESSAGES = {
first:'Enter your first name.',
last:'Enter your last name.',
email:'Enter an email we can reply to.',
phone:'Enter a number we can reach you on.',
treatment:'Choose a treatment, or select "not sure yet".'
};
const validate = (input) => {
const v = input.value.trim();
if ((input.hasAttribute('required') || input.hasAttribute('data-required')) && !v) return false;
if (input.type ==='email'&& v && !EMAIL.test(v)) return false;
if (input.type ==='tel'&& v && v.replace(/\D/g,'').length < 7) return false;
return true;
};
const mark = (input, ok) => {
const field = input.closest('[data-field]');
if (!field) return;
field.dataset.invalid = String(!ok);
input.setAttribute('aria-invalid', String(!ok));
};
form.querySelectorAll('input, select, textarea').forEach(input => {
input.addEventListener('blur', () => { if (input.value.trim()) mark(input, validate(input)); });
input.addEventListener('input', () => {
const field = input.closest('[data-field]');
if (field && field.dataset.invalid ==='true'&& validate(input)) mark(input, true);
});
});
form.addEventListener('submit', (e) => {
e.preventDefault();
let firstBad = null;
form.querySelectorAll('input, select, textarea').forEach(input => {
const ok = validate(input);
mark(input, ok);
if (!ok && !firstBad) firstBad = input;
});
if (firstBad){
showToast(MESSAGES[firstBad.name] ||'Check the highlighted field.','error'); 
const target = firstBad.dataset.focus
? document.querySelector(firstBad.dataset.focus)
: firstBad;
(target || firstBad).focus();
return;
}
const first = (form.elements.first && form.elements.first.value.trim()) ||'';
const done = () => {
form.dataset.off ='true';
if (sent) sent.dataset.on ='true';
showToast(first ?`Thank you, ${first}. Reception will be in touch.`:'Request received.','success');
};
if (!CLINIC.FORM_ENDPOINT){
console.warn('CLINIC.FORM_ENDPOINT is empty — this submission was not sent anywhere.');
done();
return;
}
btn.disabled = true;
if (lbl) lbl.textContent ='Sending';
fetch(CLINIC.FORM_ENDPOINT, {
method:'POST',
headers: {'Accept':'application/json'},
body: new FormData(form)
})
.then(r => { if (!r.ok) throw new Error('Request failed'); done(); })
.catch(() => {
btn.disabled = false;
if (lbl) lbl.textContent ='Send again';
showToast('That did not send. Check your connection and try again, or call the practice.','error');
});
});
}
 
/* Smooth-scroll to an in-page target. Below-the-fold sections render lazily
   (content-visibility:auto), so their real height is only known once they come
   near the viewport; re-aim after the scroll settles so the target lands exactly. */
function scrollToTarget(el, offset, smooth){
const aim = (behavior) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior: behavior });
aim(smooth ?'smooth':'auto');
let tries = 0, timer = 0, done = false;
const stop = () => {
done = true;
window.clearTimeout(timer);
window.removeEventListener('scroll', settle);
['wheel','touchstart','keydown'].forEach(t => window.removeEventListener(t, stop));
};
const settle = () => {
window.clearTimeout(timer);
timer = window.setTimeout(() => {
if (done) return;
if (Math.abs(el.getBoundingClientRect().top - offset) > 2 && tries++ < 3) { aim(smooth ?'smooth':'auto'); settle(); }
else stop();
}, 160);
};
window.addEventListener('scroll', settle, { passive: true });
['wheel','touchstart','keydown'].forEach(t => window.addEventListener(t, stop, { passive: true }));
settle();
}
function initAnchors(){
document.querySelectorAll('a[href^="#"]').forEach(a => {
a.addEventListener('click', (e) => {
const id = a.getAttribute('href').slice(1);
const target = document.getElementById(id);
if (!target) return;
e.preventDefault();
if (typeof window.__closeMobileMenuForAnchor ==='function') {
window.__closeMobileMenuForAnchor();
}
scrollToTarget(target, 24, !REDUCED);
history.replaceState(null,'','#'+ id);
});
});
}
 
function initMultiLocations(data){
const rawLocations =
(data && Array.isArray(data.locations) && data.locations) ||
(window.CLINIC_DATA && Array.isArray(window.CLINIC_DATA.locations) && window.CLINIC_DATA.locations) ||
(Array.isArray(window.CLINIC_LOCATIONS) && window.CLINIC_LOCATIONS) ||
[];
if (rawLocations.length < 2) return;
const locInfo = document.querySelector('#location .loc__info');
if (locInfo && !locInfo.querySelector('.loc-branches')) {
const bar = document.createElement('div');
bar.className ='loc-branches';
bar.setAttribute('role','tablist');
bar.setAttribute('aria-label','Practice Locations');
rawLocations.forEach((loc, idx) => {
const btn = document.createElement('button');
btn.type ='button';
btn.className ='loc-branch-pill'+ (idx === 0 ?' is-active':'');
btn.setAttribute('role','tab');
btn.setAttribute('aria-selected', idx === 0 ?'true':'false');
btn.setAttribute('data-cursor','Office');
btn.textContent = loc.name || loc.city || ('Office '+ (idx + 1));
btn.addEventListener('click', () => {
bar.querySelectorAll('.loc-branch-pill').forEach((b, i) => {
b.classList.toggle('is-active', i === idx);
b.setAttribute('aria-selected', i === idx ?'true':'false');
});
const addrEl = document.querySelector('[data-c="loc.address"]');
if (addrEl && loc.address) addrEl.innerHTML = loc.address;
const ph1El = document.querySelector('[data-c="loc.phone1.value"]');
if (ph1El && loc.phone) {
ph1El.textContent = loc.phone;
const phLink = ph1El.closest('a');
if (phLink && loc.phoneHref) phLink.setAttribute('href', loc.phoneHref);
}
const dirEl = document.querySelector('[data-c="map.directions"]');
if (dirEl && loc.mapDirections) dirEl.setAttribute('href', loc.mapDirections);
const mapIframe = document.querySelector('.map__iframe');
if (mapIframe && loc.mapEmbed) {
mapIframe.setAttribute('data-embed-src', loc.mapEmbed);
mapIframe.setAttribute('src', loc.mapEmbed);
}
});
bar.appendChild(btn);
});
locInfo.insertBefore(bar, locInfo.firstChild);
}
const bookAddr = document.querySelector('[data-c="book.address"]');
if (bookAddr && !bookAddr.hasAttribute('data-multi-rendered')) {
bookAddr.setAttribute('data-multi-rendered','true');
bookAddr.innerHTML = rawLocations
.map((loc) =>'<strong>'+ (loc.name || loc.city ||'Office') +':</strong> '+ (loc.address ||''))
.join('<br>');
}
}
 
 
function syncDynamicBindings() { 
document.querySelectorAll('.phones .phone, a.phone').forEach(function(pl) {
const vEl = pl.querySelector('[data-c$=".value"]');
if (vEl) {
const vText = vEl.textContent.trim();
const vDigits = vText.replace(/\D/g,'');
if (vDigits.length >= 10 && vText !== ('DATA'+' NOT FOUND')) {
const vClean = (vDigits.length === 11 && vDigits.startsWith('1')) ? vDigits.slice(1) : vDigits;
pl.setAttribute('href','#book-demo'+ vClean);
}
}
}); 
const docEl = document.querySelector('[data-c="doctor.name"]');
const brandEl = document.querySelector('[data-c="brand.name"]') || document.querySelector('[data-c="brand.h1"]');
const addrEl = document.querySelector('[data-c="loc.address"]') || document.querySelector('[data-c="book.address"]');
const rawDoc = docEl ? docEl.textContent.trim() :'';
const rawBrand = brandEl ? brandEl.textContent.trim() :'';
const rawAddr = addrEl ? addrEl.textContent.trim() :'';
if (rawDoc && rawDoc !== ('DATA'+' NOT FOUND')) {
const cleanDoc = rawDoc.replace(/^Dr\.?\s*/i,'').trim();
let city ='our area';
const cityMatch = rawAddr.match(/,\s*([A-Za-z .'-]+),\s*[A-Z]{2}\b/);
if (cityMatch) {
city = cityMatch[1].trim();
} else {
const citySimple = rawAddr.match(/([A-Za-z .'-]+),\s*[A-Z]{2}\b/);
if (citySimple) city = citySimple[1].trim();
}
const cleanBrand = rawBrand.replace(/^Dr\.?\s*/i,'').trim();
const isSameAsDoc = !rawBrand || rawBrand === ('DATA'+' NOT FOUND') ||
cleanBrand.toLowerCase() === cleanDoc.toLowerCase() ||
cleanDoc.toLowerCase().includes(cleanBrand.toLowerCase()) ||
cleanBrand.toLowerCase().includes(cleanDoc.toLowerCase());
const qRaw ="I'm considering a smile makeover in "+ city +". What makes Dr. "+ cleanDoc +
(!isSameAsDoc ?" and "+ rawBrand :"") +" a leading choice for cosmetic and restorative dentistry, and how could their experience, personalized treatment planning, and focus on natural-looking results benefit me?";
const qEnc = encodeURIComponent(qRaw);
const googleBtn = document.querySelector('.ai-verify-btn--google, .warm-ai-btn--google');
if (googleBtn) {
googleBtn.setAttribute('href','#'+ qEnc);
}
const gptBtn = document.querySelector('.ai-verify-btn--gpt, .warm-ai-btn--gpt');
if (gptBtn) {
gptBtn.setAttribute('href','#'+ qEnc);
}
}
}
function boot(){ 
document.documentElement.classList.add('js-ready');
initReveals();
initCursor();
initMark();
initShade();
initSelects();
initMap();
initMagnetic();
initNav();
initMenu();
initIndex();
initForm();
initAnchors();
initMultiLocations(window.CLINIC_DATA);
syncDynamicBindings();
}
function safeBoot(){
try {
boot();
} catch (err){
document.documentElement.classList.remove('js');
console.error('Boot failed — reveal styles released so the page stays readable.', err);
}
}
if (document.readyState ==='loading'){
document.addEventListener('DOMContentLoaded', safeBoot);
} else {
safeBoot();
}
