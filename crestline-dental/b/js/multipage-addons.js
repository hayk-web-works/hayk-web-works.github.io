(function () {'use strict';
var VERSION ='2026.11-stage1.1';
var win = window;
var doc = document;
var root = doc.documentElement;
if (win.HS && win.HS.__booted) return;
var REDUCED = !!(win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches);
var FINE = !!(win.matchMedia && win.matchMedia('(hover: hover) and (pointer: fine)').matches);
var MOBILE_MQ = win.matchMedia ? win.matchMedia('(max-width: 768px)') : null;
var PLAN_KEY ='hs-smile-plan';
var FOCUSABLE ='a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), iframe, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]'; 
function warn(name, err) {
if (win.console && typeof win.console.warn ==='function') {
win.console.warn('[hs-addons] '+ name +': '+ (err && err.message ? err.message : String(err)));
}
}
function safe(name, fn) { try { fn(); } catch (err) { warn(name, err); } }
function qs(sel, ctx) { if (!sel) return null; try { return (ctx || doc).querySelector(sel); } catch (e) { return null; } }
function qsa(sel, ctx) { if (!sel) return []; try { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); } catch (e) { return []; } }
function on(el, type, fn, opts) { if (el && el.addEventListener) el.addEventListener(type, fn, opts || false); }
function closest(el, sel) { return el && el.closest ? el.closest(sel) : null; }
function attr(el, name, fallback) { var v = el && el.getAttribute ? el.getAttribute(name) : null; return (v === null || v === undefined) ? fallback : v; }
function toInt(v, fallback) { var n = parseInt(v, 10); return isNaN(n) ? fallback : n; }
function toNum(v, fallback) { var n = parseFloat(v); return isNaN(n) ? fallback : n; }
function trim(s) { return String(s === null || s === undefined ?'': s).replace(/^\s+|\s+$/g,''); }
function money(n) { return'$'+ Math.round(n || 0).toLocaleString('en-US'); }
function moneyRange(lo, hi) { return money(lo) +' – '+ money(hi); }
function pad2(n) { return (n < 10 ?'0':'') + n; }
function parseJSON(text, fallback) { if (!text) return fallback; try { return JSON.parse(text); } catch (e) { return fallback; } }
function setText(nodes, text) { (nodes || []).forEach(function (n) { if (n) n.textContent = text; }); }
function reveal(el) {
if (!el) return;
el.hidden = false;
if (el.hasAttribute('hidden')) el.removeAttribute('hidden');
try { el.inert = false; } catch (e) { }
if (el.hasAttribute('inert')) el.removeAttribute('inert');
}
function conceal(el) { if (el) el.hidden = true; }
function isVisible(el) { return !!(el && el.getClientRects && el.getClientRects().length); }
function focusEl(el) { if (!el || !el.focus) return; try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }
function emit(name, detail) { try { doc.dispatchEvent(new CustomEvent(name, { detail: detail || {} })); } catch (e) { } }
function fire(el, type) { if (!el) return; try { el.dispatchEvent(new Event(type, { bubbles: true })); } catch (e) { } }
function store(key, value) { try { if (value === null) win.sessionStorage.removeItem(key); else win.sessionStorage.setItem(key, JSON.stringify(value)); } catch (e) { } }
function recall(key) { try { return parseJSON(win.sessionStorage.getItem(key), null); } catch (e) { return null; } }
function flash(el) {
if (!el) return;
el.classList.remove('hs-carry-flash');
void el.offsetWidth;
el.classList.add('hs-carry-flash');
win.setTimeout(function () { el.classList.remove('hs-carry-flash'); }, 1500);
}
function smoothTo(el, offset) {
if (!el) return;
var top = el.getBoundingClientRect().top + (win.scrollY || win.pageYOffset || 0) - (offset || 88);
try { win.scrollTo({ top: top, behavior: REDUCED ?'auto':'smooth'}); } catch (e) { win.scrollTo(0, top); }
}
function tabbables(scope) {
return qsa(FOCUSABLE, scope).filter(function (el) {
return attr(el,'tabindex','0') !=='-1'&& !closest(el,'[hidden]') && isVisible(el);
});
} 
var lock = { on: false, y: 0 };
function lockScroll() {
if (lock.on || !doc.body) return;
lock.on = true;
lock.y = win.scrollY || win.pageYOffset || 0;
root.classList.add('hs-modal-open');
var s = doc.body.style;
s.position ='fixed'; s.top = (-lock.y) +'px'; s.left ='0'; s.right ='0'; s.width ='100%'; s.overflow ='hidden';
}
function unlockScroll() {
if (!lock.on || !doc.body) return;
lock.on = false;
root.classList.remove('hs-modal-open');
var s = doc.body.style;
s.position =''; s.top =''; s.left =''; s.right =''; s.width =''; s.overflow ='';
try { win.scrollTo({ top: lock.y, left: 0, behavior:'instant'}); } catch (e) { win.scrollTo(0, lock.y); }
} 
var legacyOpen = false;
function menuIsOpen() {
if (root.classList.contains('menu-open')) return true;
var a = doc.getElementById('menu');
if (a && a.getAttribute('data-open') ==='true') return true;
var b = doc.getElementById('mobile-menu');
if (b && b.classList.contains('is-open')) return true;
return legacyOpen;
}
function closeMenu() {
var a = doc.getElementById('menu');
if (a && a.getAttribute('data-open') ==='true') { var c1 = doc.getElementById('menu-close'); if (c1) c1.click(); }
var b = doc.getElementById('mobile-menu');
if (b && b.classList.contains('is-open')) { var c2 = qs('[data-menu-close]', b); if (c2) c2.click(); }
if (legacyOpen) legacyDrawer(false);
}
function syncMenuLock() {
var open = menuIsOpen();
if (doc.body) doc.body.classList.toggle('menu-locked', open);
var a = doc.getElementById('menu');
if (a) {
var aOpen = a.getAttribute('data-open') ==='true';
try { a.inert = !aOpen; } catch (e) { }
if (aOpen) a.removeAttribute('inert'); else a.setAttribute('inert','');
}
var dr = doc.getElementById('mobile-drawer');
if (dr) {
try { dr.inert = !legacyOpen; } catch (e) { }
if (legacyOpen) dr.removeAttribute('inert'); else dr.setAttribute('inert','');
}
}
function legacyDrawer(open) {
var dr = doc.getElementById('mobile-drawer');
var bt = doc.getElementById('burger-toggle');
if (!dr) return;
legacyOpen = !!open;
dr.classList.toggle('is-open', legacyOpen);
dr.setAttribute('aria-hidden', legacyOpen ?'false':'true');
if (legacyOpen) reveal(dr);
if (bt) bt.setAttribute('aria-expanded', legacyOpen ?'true':'false');
root.classList.toggle('menu-open', legacyOpen);
syncMenuLock();
}
function initMenuSync() {
syncMenuLock();
if (win.MutationObserver) {
var mo = new MutationObserver(syncMenuLock);
mo.observe(root, { attributes: true, attributeFilter: ['class'] });
['menu','mobile-menu','mobile-drawer'].forEach(function (id) {
var el = doc.getElementById(id);
if (el) mo.observe(el, { attributes: true, attributeFilter: ['class','data-open'] });
});
}
on(doc,'keydown', function (e) {
if ((e.key !=='Escape'&& e.key !=='Esc') || booking.open || !menuIsOpen()) return;
win.setTimeout(function () { if (menuIsOpen()) closeMenu(); syncMenuLock(); }, 0);
});
if (!doc.getElementById('menu') && !doc.getElementById('mobile-menu')) {
var dr = doc.getElementById('mobile-drawer');
var bt = doc.getElementById('burger-toggle');
if (dr && bt) {
on(bt,'click', function () { legacyDrawer(!legacyOpen); });
qsa('[data-drawer-close], a[href]', dr).forEach(function (el) { on(el,'click', function () { legacyDrawer(false); }); });
}
}
} 
function initMobileBar() {
var bar = doc.getElementById('mobile-bottom-bar');
if (!bar || !bar.classList.contains('hs-mbar')) return;
function narrow() { return !MOBILE_MQ || MOBILE_MQ.matches; }
function heal() {
if (bar.hasAttribute('inert')) bar.removeAttribute('inert');
var want = narrow() ?'false':'true';
if (bar.getAttribute('aria-hidden') !== want) bar.setAttribute('aria-hidden', want);
}
try { bar.inert = false; } catch (e) { }
try { Object.defineProperty(bar,'inert', { configurable: true, get: function () { return false; }, set: function () {} }); } catch (e) { }
heal();
if (win.MutationObserver) new MutationObserver(heal).observe(bar, { attributes: true, attributeFilter: ['aria-hidden','inert'] });
if (MOBILE_MQ) {
if (MOBILE_MQ.addEventListener) MOBILE_MQ.addEventListener('change', heal);
else if (MOBILE_MQ.addListener) MOBILE_MQ.addListener(heal);
}
} 
var MODE_WORDS = {
veneers: ['veneer','cosmetic','smile','restorative'],
bonding: ['bonding','cosmetic','restorative'],
implants: ['implant'],
aligners: ['aligner','invisalign','orthodont','clear'],
tmj: ['tmj','airway','sleep','neuromuscular']
};
function bestOption(labels, label, mode) {
var l = trim(label).toLowerCase();
var i, k, x;
if (l) {
for (i = 0; i < labels.length; i++) if (trim(labels[i]).toLowerCase() === l) return i;
for (i = 0; i < labels.length; i++) {
x = trim(labels[i]).toLowerCase();
if (x && (x.indexOf(l) !== -1 || l.indexOf(x) !== -1)) return i;
}
}
var words = MODE_WORDS[mode] || [];
for (k = 0; k < words.length; k++) {
for (i = 0; i < labels.length; i++) if (trim(labels[i]).toLowerCase().indexOf(words[k]) !== -1) return i;
}
return -1;
}
function applySel(sel, label, mode) {
var opts = qsa('[role="option"]', sel);
if (!opts.length) return false;
var labels = opts.map(function (o) { return attr(o,'data-value', trim(o.textContent)); });
var idx = bestOption(labels, label, mode);
if (idx < 0) return false;
var value = qs('.sel__value', sel);
var hidden = qs('input[type="hidden"]', sel);
opts.forEach(function (o, n) { o.setAttribute('aria-selected', n === idx ?'true':'false'); });
if (value) { value.textContent = labels[idx]; value.removeAttribute('data-empty'); }
if (hidden) { hidden.value = labels[idx]; fire(hidden,'input'); }
var field = closest(sel,'.field');
if (field) field.setAttribute('data-invalid','false');
return true;
}
function applyNativeSelect(select, label, mode) {
var opts = Array.prototype.slice.call(select.options || []);
var labels = opts.map(function (o) { return trim(o.textContent || o.value); });
var idx = bestOption(labels, label, mode);
if (idx < 0) {
if (!label) return false;
var o = doc.createElement('option');
o.value = label; o.textContent = label;
select.appendChild(o);
idx = select.options.length - 1;
}
select.selectedIndex = idx;
fire(select,'change');
var field = closest(select,'.field') || select.parentElement;
var cval = field ? qs('.cselect__val', field) : null;
if (cval) cval.textContent = select.options[idx].textContent;
qsa('.cselect__opt', field || doc).forEach(function (li, n) {
var isOn = n === idx;
li.classList.toggle('is-selected', isOn);
li.setAttribute('aria-selected', isOn ?'true':'false');
});
return true;
}
function selectTreatment(scope, label, mode, skipModal) {
if (!label && !mode) return;
qsa('[data-select]', scope).forEach(function (sel) {
if (skipModal && closest(sel,'#booking-modal')) return;
applySel(sel, label, mode);
});
qsa('#f-treat, select[data-carry-select]', scope).forEach(function (s) {
if (skipModal && closest(s,'#booking-modal')) return;
applyNativeSelect(s, label, mode);
});
}
var PLAN_LINE =/^(Smile Plan:|Consultation scope:|TMJ & Airway self-check:|Membership:)[^\n]*\n?/;
function prefillConsultation(text, label, mode) {
qsa('#f-msg, #f-notes, textarea[data-carry-target], input[data-carry-target]').forEach(function (f) {
if (closest(f,'#booking-modal')) return;
var rest = trim(String(f.value ||'').replace(PLAN_LINE,''));
f.value = text + (rest ?'\n'+ rest :'');
fire(f,'input');
flash(closest(f,'.field') || f);
});
qsa('input[data-plan-field]').forEach(function (h) { if (!closest(h,'#booking-modal')) h.value = text; });
selectTreatment(doc, label, mode, true);
} 
function initSelectFallback() {
if (typeof win.initSelects ==='function') return;
qsa('[data-select]').forEach(function (sel) {
if (sel.__hsSel) return;
sel.__hsSel = true;
var btn = qs('[role="combobox"]', sel);
var list = qs('[role="listbox"]', sel);
var value = qs('.sel__value', sel);
var hidden = qs('input[type="hidden"]', sel);
if (!btn || !list || !value || !hidden) return;
var opts = qsa('[role="option"]', list);
if (!opts.length) return;
var open = false;
var active = -1;
function setActive(i) {
active = i;
opts.forEach(function (o, n) { o.classList.toggle('is-active', n === i); });
if (i > -1) {
btn.setAttribute('aria-activedescendant', opts[i].id);
try { opts[i].scrollIntoView({ block:'nearest'}); } catch (e) { }
} else {
btn.removeAttribute('aria-activedescendant');
}
}
function setOpen(state) {
open = state;
sel.setAttribute('data-open', state ?'true':'false');
btn.setAttribute('aria-expanded', state ?'true':'false');
if (state) {
reveal(list);
var cur = -1;
opts.forEach(function (o, n) { if (o.getAttribute('aria-selected') ==='true') cur = n; });
setActive(Math.max(0, cur));
} else {
setActive(-1);
conceal(list);
}
}
function choose(i) {
var o = opts[i];
if (!o) return;
var v = attr(o,'data-value', trim(o.textContent));
opts.forEach(function (x) { x.setAttribute('aria-selected', x === o ?'true':'false'); });
value.textContent = v;
value.removeAttribute('data-empty');
hidden.value = v;
fire(hidden,'input');
fire(hidden,'change');
var field = closest(sel,'.field');
if (field) field.setAttribute('data-invalid','false');
setOpen(false);
focusEl(btn);
}
on(btn,'click', function () { setOpen(!open); });
on(btn,'keydown', function (e) {
if (!open) {
if (['ArrowDown','ArrowUp','Enter',' '].indexOf(e.key) !== -1) { e.preventDefault(); setOpen(true); }
return;
}
if (e.key ==='Escape'|| e.key ==='Esc') { e.preventDefault(); setOpen(false); return; }
if (e.key ==='Tab') { setOpen(false); return; }
if (e.key ==='Enter'|| e.key ===' ') { e.preventDefault(); choose(active); return; }
if (e.key ==='ArrowDown') { e.preventDefault(); setActive((active + 1) % opts.length); return; }
if (e.key ==='ArrowUp') { e.preventDefault(); setActive((active - 1 + opts.length) % opts.length); return; }
if (e.key ==='Home') { e.preventDefault(); setActive(0); return; }
if (e.key ==='End') { e.preventDefault(); setActive(opts.length - 1); }
});
on(list,'click', function (e) { var o = closest(e.target,'[role="option"]'); if (o) choose(opts.indexOf(o)); });
on(list,'mousemove', function (e) { var o = closest(e.target,'[role="option"]'); if (o) setActive(opts.indexOf(o)); });
on(doc,'click', function (e) { if (open && !sel.contains(e.target)) setOpen(false); });
on(doc,'focusin', function (e) { if (open && !sel.contains(e.target)) setOpen(false); });
});
} 
var booking = { open: false, last: null };
var EMAIL_RE =/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function bookingParts() {
var m = doc.getElementById('booking-modal');
if (!m) return null;
return {
modal: m,
banner: doc.getElementById('booking-carry-banner'),
plan: doc.getElementById('booking-plan-input'),
form: qs('form', m),
done: doc.getElementById('booking-confirmation'),
close: doc.getElementById('booking-modal-close')
};
}
function openBooking(opts) {
var p = bookingParts();
if (!p) return false;
opts = opts || {};
if (menuIsOpen()) closeMenu();
if (!booking.open) booking.last = doc.activeElement;
var note = trim(opts.note ||'');
if (p.banner) {
if (note) { p.banner.textContent = note; reveal(p.banner); }
else { p.banner.textContent =''; conceal(p.banner); }
}
if (p.plan) p.plan.value = note;
if (opts.label || opts.mode) selectTreatment(p.modal, opts.label ||'', opts.mode ||'', false);
if (p.form && p.done && !p.done.hidden) { reveal(p.form); conceal(p.done); }
reveal(p.modal);
p.modal.removeAttribute('aria-hidden');
booking.open = true;
lockScroll();
focusEl((FINE && qs('[data-autofocus]', p.modal)) || p.close || tabbables(p.modal)[0]);
emit('hs:booking-open', { note: note });
return true;
}
function closeBooking() {
var p = bookingParts();
if (!p || !booking.open) return;
p.modal.hidden = true;
try { p.modal.inert = true; } catch (e) { }
booking.open = false;
unlockScroll();
var back = booking.last;
booking.last = null;
if (back && doc.contains(back)) focusEl(back);
emit('hs:booking-close', {});
}
function trapTab(e, scope) {
var items = tabbables(scope);
if (!items.length) { e.preventDefault(); return; }
var first = items[0];
var last = items[items.length - 1];
var active = doc.activeElement;
if (!scope.contains(active)) { e.preventDefault(); focusEl(first); return; }
if (e.shiftKey && active === first) { e.preventDefault(); focusEl(last); }
else if (!e.shiftKey && active === last) { e.preventDefault(); focusEl(first); }
}
function fieldOf(input) { return closest(input,'[data-field]') || closest(input,'.field') || closest(input,'.hs-field'); }
function validateInput(input) {
var v = trim(input.value);
var ok = true;
if (input.hasAttribute('required') || input.hasAttribute('data-required')) ok = v.length > 0;
if (ok && v && input.type ==='email') ok = EMAIL_RE.test(v);
if (ok && v && input.type ==='tel') ok = v.replace(/\D/g,'').length >= 7;
var f = fieldOf(input);
if (f) f.setAttribute('data-invalid', ok ?'false':'true');
if (input.type !=='hidden') input.setAttribute('aria-invalid', ok ?'false':'true');
return ok;
}
function initSlots(scope) {
qsa('[data-slots]', scope).forEach(function (group) {
var input = doc.getElementById(attr(group,'data-input','')) || qs('input[type="hidden"]', group);
var btns = qsa('[data-slot]', group);
btns.forEach(function (b) {
on(b,'click', function () {
var was = b.getAttribute('aria-pressed') ==='true';
btns.forEach(function (x) { x.setAttribute('aria-pressed','false'); });
b.setAttribute('aria-pressed', was ?'false':'true');
if (input) { input.value = was ?'': attr(b,'data-slot', trim(b.textContent)); fire(input,'change'); }
});
});
});
}
function initBookingForm(p) {
var form = p.form;
if (!form || form.__hsForm) return;
form.__hsForm = true;
function fields() {
return qsa('input, textarea, select', form).filter(function (i) { return i.type !=='hidden'|| i.hasAttribute('data-required'); });
}
fields().forEach(function (i) {
on(i,'blur', function () { if (trim(i.value)) validateInput(i); });
on(i,'input', function () { var f = fieldOf(i); if (f && f.getAttribute('data-invalid') ==='true') validateInput(i); });
});
var status = qs('[data-booking-status]', form);
on(form,'submit', function (e) {
e.preventDefault();
var bad = null;
fields().forEach(function (i) { var ok = validateInput(i); if (!ok && !bad) bad = i; });
if (bad) {
var target = (bad.type ==='hidden'&& qs(attr(bad,'data-focus',''), p.modal)) || bad;
focusEl(target);
if (status) status.textContent ='Please complete the highlighted fields.';
return;
}
var submit = qs('[type="submit"]', form);
var data = null;
try { data = new FormData(form); } catch (x) { data = null; }
var isPreviewOnly = form.hasAttribute('data-preview-only');
var endpoint = isPreviewOnly ?'': attr(form,'data-endpoint','');
if (!isPreviewOnly && !endpoint && typeof CLINIC !=='undefined'&& CLINIC && CLINIC.FORM_ENDPOINT) endpoint = CLINIC.FORM_ENDPOINT;
function finish() {
var nameEl = qs('[name="first_name"], [name="name"]', form);
var first = nameEl ? trim(nameEl.value).split(/\s+/)[0] :'';
var outEl = qs('[data-cal-out]', form);
var dateLabel = outEl ? trim(outEl.textContent) :'';
var slot = qs('[data-slot][aria-pressed="true"]', form);
var when = dateLabel ? dateLabel + (slot ?', '+ trim(slot.textContent).toLowerCase() :'') :'';
var msg = isPreviewOnly
?'Preview only: nothing was sent or saved. On the live website, reception receives your '+ (when ? when +' ':'') +'request directly.'
: ((first ?'Thank you, '+ first +'. ':'Thank you. ') +'Reception will call to confirm '+ (when ?'your '+ when +' request':'a time') +', usually within one working day.');
setText(qsa('[data-done-text]', p.done || form), msg);
if (status) status.textContent ='';
conceal(form);
reveal(p.done);
focusEl(qs('[data-done-focus]', p.done) || p.close);
if (typeof win.showToast ==='function') {
try { win.showToast(first ?'Thank you, '+ first +'. Request received.':'Request received.','success'); } catch (x) { }
}
if (submit) submit.disabled = false;
emit('hs:booking-sent', {});
}
if (!endpoint || !data || typeof win.fetch !=='function') { finish(); return; }
if (submit) submit.disabled = true;
if (status) status.textContent ='Sending your request.';
win.fetch(endpoint, { method:'POST', headers: { Accept:'application/json'}, body: data }).then(function (r) {
if (!r.ok) throw new Error('HTTP '+ r.status);
finish();
}).catch(function () {
if (submit) submit.disabled = false;
if (status) status.textContent ='That did not send. Please call the practice, or try again in a moment.';
});
});
}
function initBooking() {
on(doc,'click', function (e) {
var t = closest(e.target,'[data-open-booking]');
if (!t || !doc.getElementById('booking-modal')) return;
e.preventDefault();
openBooking({ note: attr(t,'data-booking-note',''), label: attr(t,'data-booking-treatment',''), mode: attr(t,'data-booking-mode','') });
});
var p = bookingParts();
if (!p) return;
p.modal.setAttribute('aria-modal','true');
if (!p.modal.getAttribute('role')) p.modal.setAttribute('role','dialog');
on(p.close,'click', function (e) { e.preventDefault(); closeBooking(); });
qsa('[data-booking-dismiss]', p.modal).forEach(function (el) { on(el,'click', function (e) { e.preventDefault(); closeBooking(); }); });
on(doc,'keydown', function (e) {
if (!booking.open) return;
if (e.key ==='Escape'|| e.key ==='Esc') {
if (e.defaultPrevented) return;
e.preventDefault();
closeBooking();
return;
}
if (e.key ==='Tab') trapTab(e, p.modal);
});
initSlots(p.modal);
initBookingForm(p);
} 
var DEFAULT_PRICING = {
veneers: { label:'Porcelain Veneers', short:'Veneers', unit:'tooth', low: 1650, high: 2350 },
bonding: { label:'Micro-Layered Bonding', short:'Bonding', unit:'tooth', low: 550, high: 920 },
implants: { label:'Dental Implants', short:'Implants', unit:'site', low: 3900, high: 5200 },
aligners: { label:'Clear Aligners', short:'Aligners', unit:'case', low: 4800, high: 6400 }
};
var SMILE = { estimate: null, note:''};
function unitWord(unit, n) {
if (unit ==='site') return n === 1 ?'implant site':'implant sites';
return n === 1 ?'tooth':'teeth';
}
function basisText(p, showPricing) {
if (!showPricing) {
return p.unit ==='case'?'Full arch scope': (p.unit ==='site'?'Individual implant site':'Individual tooth scope');
}
var per = p.unit ==='case'?' per case': (p.unit ==='site'?' per site':' per tooth');
return moneyRange(p.low || 0, p.high || 0) + per;
}
function planNote(est, showPricing) {
if (!showPricing) {
return'Consultation scope: '+ est.label +' | Teeth '+ est.teeth.map(function (t) { return'#'+ t; }).join(', ') +' ('+ est.n +' '+ unitWord(est.unit, est.n) +')';
}
return'Smile Plan: '+ est.label +' | Teeth '+ est.teeth.map(function (t) { return'#'+ t; }).join(', ') +' | Est. '+ moneyRange(est.low, est.high) +' (from '+ money(est.monthly) +'/mo)';
}
function carryPlan() {
var est = SMILE.estimate;
if (!est) return;
var text = SMILE.note;
prefillConsultation(text, est.label, est.mode);
if (openBooking({ note: text, label: est.label, mode: est.mode })) return;
var target = doc.getElementById('book') || qs('[data-consultation]');
if (target) { smoothTo(target, 88); return; }
var href = attr(doc.getElementById('arch-carry-btn'),'data-fallback-href','');
if (href) {
store(PLAN_KEY, { note: text, mode: est.mode, label: est.label, short: est.short, teeth: est.teeth, oneShot: true, ts: Date.now() });
win.location.href = href;
}
}
function initSmileMath() {
var host = doc.getElementById('smile-math');
if (!host || host.__hsSmile) return;
host.__hsSmile = true;
var showPricing = attr(host,'data-show-pricing','') ==='true';
var pricing = parseJSON(attr(host,'data-pricing',''), null) || DEFAULT_PRICING;
var months = Math.max(1, toInt(attr(host,'data-months','24'), 24));
var groups = qsa('.arch-tooth-group[data-tooth]', host);
if (!groups.length) return;
var order = groups.map(function (g) { return g.getAttribute('data-tooth'); });
var selected = {};
groups.forEach(function (g) { if (g.getAttribute('aria-pressed') ==='true') selected[g.getAttribute('data-tooth')] = true; });
if (!Object.keys(selected).length) {
String(attr(host,'data-initial','7,8,9,10')).split(',').forEach(function (t) {
t = trim(t);
if (t && order.indexOf(t) !== -1) selected[t] = true;
});
}
if (!Object.keys(selected).length) selected[order[Math.floor(order.length / 2)]] = true;
var modeBtns = qsa('[data-smile-mode]', host);
var mode = attr(host,'data-mode','veneers');
modeBtns.forEach(function (b) { if (b.getAttribute('aria-checked') ==='true') mode = b.getAttribute('data-smile-mode'); });
if (!pricing[mode]) mode = Object.keys(pricing)[0];
var chips = qsa('[data-chip]', host);
var presets = qsa('[data-arch-preset]', host);
var out = {
price: [doc.getElementById('arch-price-range')],
monthly: [doc.getElementById('arch-monthly-est')],
count: [doc.getElementById('arch-teeth-count')].concat(qsa('[data-arch-units]', host)),
list: qsa('[data-arch-list]', host),
basis: qsa('[data-arch-basis]', host),
mode: qsa('[data-arch-mode-label]', host),
readout: qsa('[data-arch-readout]', host),
mbar: [doc.getElementById('mobile-bar-estimate')]
};
var carryBtn = doc.getElementById('arch-carry-btn');
var focusIdx = 0;
order.some(function (t, i) { if (selected[t]) { focusIdx = i; return true; } return false; });
function list() { return order.filter(function (t) { return selected[t]; }); }
function estimate() {
var p = pricing[mode] || {};
var teeth = list();
var n = teeth.length;
var mult = p.unit ==='case'? 1 : n;
var low = (p.low || 0) * mult;
var high = (p.high || 0) * mult;
return {
mode: mode, label: p.label || mode, short: p.short || p.label || mode, unit: p.unit ||'tooth',
teeth: teeth, n: n, low: low, high: high, months: months, monthly: Math.round(low / months), basis: basisText(p, showPricing)
};
}
var mbarOnInteract = attr(host,'data-mbar-on-interact','') ==='true';
function render(userAction) {
var est = estimate();
groups.forEach(function (g, i) {
var isOn = !!selected[g.getAttribute('data-tooth')];
g.setAttribute('aria-pressed', isOn ?'true':'false');
g.classList.toggle('is-selected', isOn);
g.setAttribute('tabindex', i === focusIdx ?'0':'-1');
});
chips.forEach(function (c) { c.classList.toggle('is-on', !!selected[c.getAttribute('data-chip')]); });
modeBtns.forEach(function (b) {
var isOn = b.getAttribute('data-smile-mode') === mode;
b.setAttribute('aria-checked', isOn ?'true':'false');
b.setAttribute('tabindex', isOn ?'0':'-1');
});
host.setAttribute('data-mode', mode);
if (showPricing) {
setText(out.price, moneyRange(est.low, est.high));
setText(out.monthly,'From '+ money(est.monthly) +'/mo · '+ months +' months');
} else {
setText(out.price, est.n +' '+ unitWord(est.unit, est.n) +' selected');
setText(out.monthly,'Written estimate provided after examination');
}
setText(out.count, est.n +' '+ unitWord(est.unit, est.n));
setText(out.list, est.teeth.map(function (t) { return'#'+ t; }).join(', '));
setText(out.basis, est.basis);
setText(out.mode, est.label);
setText(out.readout,'Scope · '+ est.n + (est.n === 1 ?' unit':' units') +' · '+ est.short);
if (!mbarOnInteract || userAction) {
setText(out.mbar, showPricing ? (est.short +' ×'+ est.n +' · '+ moneyRange(est.low, est.high)) : (est.short +' · '+ est.n +' '+ unitWord(est.unit, est.n)));
}
SMILE.estimate = est;
SMILE.note = planNote(est, showPricing);
if (carryBtn) carryBtn.setAttribute('data-booking-note', SMILE.note);
emit('hs:smile-update', { estimate: est, note: SMILE.note });
}
function nudge(g) {
if (!g) return;
g.classList.remove('is-blocked');
void g.getBoundingClientRect();
g.classList.add('is-blocked');
win.setTimeout(function () { g.classList.remove('is-blocked'); }, 420);
}
function toggle(t) {
if (selected[t]) {
if (list().length <= 1) { nudge(groups[order.indexOf(t)]); return; }
delete selected[t];
} else {
selected[t] = true;
}
render(true);
}
groups.forEach(function (g, i) {
on(g,'click', function () { focusIdx = i; toggle(g.getAttribute('data-tooth')); });
on(g,'keydown', function (e) {
var k = e.key;
var next = -1;
if (k ==='Enter'|| k ===' '|| k ==='Spacebar') { e.preventDefault(); focusIdx = i; toggle(g.getAttribute('data-tooth')); return; }
if (k ==='ArrowRight'|| k ==='ArrowDown') next = (i + 1) % groups.length;
else if (k ==='ArrowLeft'|| k ==='ArrowUp') next = (i - 1 + groups.length) % groups.length;
else if (k ==='Home') next = 0;
else if (k ==='End') next = groups.length - 1;
if (next < 0) return;
e.preventDefault();
focusIdx = next;
render(false);
focusEl(groups[next]);
});
});
chips.forEach(function (c) {
on(c,'click', function (e) {
e.preventDefault();
var t = c.getAttribute('data-chip');
var idx = order.indexOf(t);
if (idx > -1) focusIdx = idx;
toggle(t);
});
});
modeBtns.forEach(function (b, i) {
on(b,'click', function () { mode = b.getAttribute('data-smile-mode'); render(true); });
on(b,'keydown', function (e) {
var next = -1;
if (e.key ==='ArrowRight'|| e.key ==='ArrowDown') next = (i + 1) % modeBtns.length;
else if (e.key ==='ArrowLeft'|| e.key ==='ArrowUp') next = (i - 1 + modeBtns.length) % modeBtns.length;
if (next < 0) return;
e.preventDefault();
mode = modeBtns[next].getAttribute('data-smile-mode');
render(true);
focusEl(modeBtns[next]);
});
});
var NAMED = {'single': ['8'],'front-2': ['8','9'],'front-4': ['7','8','9','10'],'social-6': ['6','7','8','9','10','11'],'smile-8': ['5','6','7','8','9','10','11','12'],'full-10': order.slice()
};
presets.forEach(function (b) {
on(b,'click', function () {
var v = trim(b.getAttribute('data-arch-preset'));
var teeth =/^[0-9,\s]+$/.test(v) ? v.split(',').map(trim) : (NAMED[v] || []);
teeth = teeth.filter(function (t) { return order.indexOf(t) !== -1; });
if (!teeth.length) return;
selected = {};
teeth.forEach(function (t) { selected[t] = true; });
var pm = attr(b,'data-preset-mode','');
if (pm && pricing[pm]) mode = pm;
focusIdx = order.indexOf(teeth[0]);
render(true);
});
});
if (carryBtn) on(carryBtn,'click', function (e) { e.preventDefault(); carryPlan(); });
render(false);
} 
var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
var MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
var DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
var DAYS_SHORT = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function isoOf(d) { return d.getFullYear() +'-'+ pad2(d.getMonth() + 1) +'-'+ pad2(d.getDate()); }
function fromIso(s) { var m =/^(\d{4})-(\d{2})-(\d{2})$/.exec(trim(s)); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
function dayStart(d) { var x = new Date(d.getTime()); x.setHours(0, 0, 0, 0); return x; }
function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
function monthStart(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }
function sameDay(a, b) { return !!(a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()); }
function longLabel(d) { return DAYS[d.getDay()] +', '+ MONTHS[d.getMonth()] +' '+ d.getDate() +', '+ d.getFullYear(); }
function shortLabel(d) { return DAYS_SHORT[d.getDay()] +', '+ MONTHS_SHORT[d.getMonth()] +' '+ d.getDate() +', '+ d.getFullYear(); }
function initCalendars() {
qsa('[data-calendar]').forEach(function (cal) {
if (cal.__hsCal) return;
cal.__hsCal = true;
safe('calendar', function () { setupCalendar(cal); });
});
}
function setupCalendar(cal) {
var daysEl = qs('[data-cal-days]', cal);
if (!daysEl) return;
var btn = qs('.cal__btn', cal);
var panel = qs('.cal__panel', cal);
var inline = cal.classList.contains('cal--inline') || !btn;
var monthEl = qs('[data-cal-month]', cal);
var prev = qs('[data-cal-prev]', cal);
var next = qs('[data-cal-next]', cal);
var valueEl = qs('.cal__value', cal);
var input = qs(attr(cal,'data-input','')) || qs('input[type="hidden"]', cal);
var outs = qsa('[data-cal-out]', cal).concat(qsa(attr(cal,'data-out','')));
var closed = String(attr(cal,'data-closed-days','0')).split(',').map(function (x) { return toInt(x, -1); }).filter(function (x) { return x >= 0 && x <= 6; });
var lead = Math.max(0, toInt(attr(cal,'data-lead-days','1'), 1));
var maxMonths = Math.max(1, toInt(attr(cal,'data-max-months','6'), 6));
var today = dayStart(new Date());
var minDate = addDays(today, lead);
var maxDate = new Date(today.getFullYear(), today.getMonth() + maxMonths + 1, 0);
function isUsHoliday(d) {
var m = d.getMonth(), dt = d.getDate(), dow = d.getDay();
if ((m === 0 && dt === 1) || (m === 6 && dt === 4) || (m === 11 && dt === 25)) return true;
if (m === 4 && dow === 1 && dt >= 25) return true;
if (m === 8 && dow === 1 && dt <= 7) return true;
if (m === 10 && dow === 4 && dt >= 22 && dt <= 28) return true;
return false;
}
function enabled(d) { return d >= minDate && d <= maxDate && closed.indexOf(d.getDay()) === -1 && !isUsHoliday(d); }
function firstEnabledFrom(d) {
var x = new Date(d.getTime());
for (var i = 0; i < 420; i++) {
if (enabled(x)) return x;
x = addDays(x, 1);
if (x > maxDate) break;
}
return null;
}
var selected = input ? fromIso(input.value) : null;
if (selected && !enabled(selected)) selected = null;
var focusDate = selected || firstEnabledFrom(minDate) || minDate;
var view = monthStart(focusDate);
var minView = monthStart(minDate);
var maxView = monthStart(maxDate);
var isOpen = false;
if (!daysEl.hasAttribute('aria-label')) daysEl.setAttribute('aria-label','Choose a date');
function render() {
if (monthEl) monthEl.textContent = MONTHS[view.getMonth()] +' '+ view.getFullYear();
while (daysEl.firstChild) daysEl.removeChild(daysEl.firstChild);
var first = new Date(view.getFullYear(), view.getMonth(), 1);
var lastDay = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
var frag = doc.createDocumentFragment();
var i;
for (i = 0; i < first.getDay(); i++) {
var padEl = doc.createElement('span');
padEl.className ='cal__day cal__day--pad';
padEl.setAttribute('aria-hidden','true');
frag.appendChild(padEl);
}
for (i = 1; i <= lastDay; i++) {
var d = new Date(view.getFullYear(), view.getMonth(), i);
var b = doc.createElement('button');
var ok = enabled(d);
b.type ='button';
b.className ='cal__day';
b.textContent = String(i);
b.setAttribute('data-date', isoOf(d));
b.setAttribute('aria-label', longLabel(d));
if (!ok) b.disabled = true;
if (sameDay(d, today)) b.classList.add('is-today');
if (sameDay(d, selected)) { b.classList.add('is-selected'); b.setAttribute('aria-pressed','true'); }
else b.setAttribute('aria-pressed','false');
b.setAttribute('tabindex', ok && sameDay(d, focusDate) ?'0':'-1');
frag.appendChild(b);
}
daysEl.appendChild(frag);
if (!qs('.cal__day[tabindex="0"]', daysEl)) {
var fe = qs('button.cal__day:not([disabled])', daysEl);
if (fe) fe.setAttribute('tabindex','0');
}
if (prev) prev.disabled = view.getTime() <= minView.getTime();
if (next) next.disabled = view.getTime() >= maxView.getTime();
}
function focusDay(d) { focusEl(qs('.cal__day[data-date="'+ isoOf(d) +'"]', daysEl)); }
function moveFocus(d) {
focusDate = d;
var vm = monthStart(d);
if (vm.getTime() !== view.getTime()) view = vm;
render();
focusDay(d);
}
function moveBy(delta) {
var step = delta > 0 ? 1 : -1;
var d = addDays(focusDate, delta);
var guard = 0;
while (!enabled(d) && guard < 21) { d = addDays(d, step); guard++; }
if (enabled(d)) moveFocus(d);
}
function moveMonth(delta, keepFocus) {
var nv = new Date(view.getFullYear(), view.getMonth() + delta, 1);
if (nv.getTime() < minView.getTime() || nv.getTime() > maxView.getTime()) return;
view = nv;
var dim = new Date(nv.getFullYear(), nv.getMonth() + 1, 0).getDate();
var cand = new Date(nv.getFullYear(), nv.getMonth(), Math.min(focusDate.getDate(), dim));
var fe = enabled(cand) ? cand : firstEnabledFrom(cand.getTime() < minDate.getTime() ? minDate : nv);
if (fe && fe.getMonth() === nv.getMonth()) focusDate = fe;
render();
if (keepFocus) focusEl(qs('.cal__day[tabindex="0"]', daysEl));
}
function close(returnFocus) {
if (inline || !panel || !isOpen) return;
isOpen = false;
conceal(panel);
cal.setAttribute('data-open','false');
if (btn) btn.setAttribute('aria-expanded','false');
if (returnFocus && btn) focusEl(btn);
}
function open() {
if (inline || !panel) return;
isOpen = true;
reveal(panel);
cal.setAttribute('data-open','true');
if (btn) btn.setAttribute('aria-expanded','true');
render();
focusEl(qs('.cal__day[tabindex="0"]', daysEl));
}
function choose(d) {
selected = d;
focusDate = d;
var label = shortLabel(d);
if (input) { input.value = isoOf(d); fire(input,'change'); }
if (valueEl) { valueEl.textContent = label; valueEl.removeAttribute('data-empty'); }
setText(outs, label);
cal.setAttribute('data-value', isoOf(d));
var f = closest(cal,'.field');
if (f) f.setAttribute('data-invalid','false');
render();
if (inline) focusDay(d);
else close(true);
emit('hs:date', { iso: isoOf(d), label: label, id: cal.id ||''});
}
on(daysEl,'click', function (e) {
var b = closest(e.target,'button.cal__day');
if (!b || b.disabled) return;
var d = fromIso(b.getAttribute('data-date'));
if (d) choose(d);
});
on(daysEl,'keydown', function (e) {
var k = e.key;
if (k ==='ArrowRight') { e.preventDefault(); moveBy(1); }
else if (k ==='ArrowLeft') { e.preventDefault(); moveBy(-1); }
else if (k ==='ArrowDown') { e.preventDefault(); moveBy(7); }
else if (k ==='ArrowUp') { e.preventDefault(); moveBy(-7); }
else if (k ==='PageDown') { e.preventDefault(); moveMonth(1, true); }
else if (k ==='PageUp') { e.preventDefault(); moveMonth(-1, true); }
});
on(prev,'click', function (e) { e.preventDefault(); moveMonth(-1, false); });
on(next,'click', function (e) { e.preventDefault(); moveMonth(1, false); });
if (!inline && btn) {
btn.setAttribute('aria-expanded','false');
on(btn,'click', function (e) { e.preventDefault(); if (isOpen) close(false); else open(); });
on(doc,'click', function (e) { if (isOpen && !cal.contains(e.target)) close(false); });
on(cal,'keydown', function (e) {
if ((e.key ==='Escape'|| e.key ==='Esc') && isOpen) { e.preventDefault(); e.stopPropagation(); close(true); }
});
}
if (selected) {
var lbl = shortLabel(selected);
if (valueEl) { valueEl.textContent = lbl; valueEl.removeAttribute('data-empty'); }
setText(outs, lbl);
}
render();
} 
var DEFAULT_LEVELS = [
{ min: 0, text:'Select anything you notice. It takes under a minute.'},
{ min: 1, text:'A few indicators. Worth mentioning at your next visit.'},
{ min: 3, text:'Several indicators. A focused evaluation is a sensible next step.'},
{ min: 5, text:'Many indicators. Please mention these when you book.'}
];
function setupStages(m) {
var steps = qsa('[data-stage]', m);
var range = qs('[data-stage-range]', m);
if (!steps.length && !range) return;
var stages = parseJSON(attr(m,'data-stages',''), []) || [];
var max = steps.length || toInt(attr(range,'max','4'), 4);
var phased = qsa('[data-phase-min], [data-phase-only]', m);
var movers = qsa('[data-s1]', m);
var outT = qsa('[data-stage-text]', m);
var outD = qsa('[data-stage-desc]', m);
var outM = qsa('[data-stage-meta]', m);
var outI = qsa('[data-stage-index]', m);
function go(n, focusIt) {
n = Math.max(1, Math.min(max, n));
m.setAttribute('data-stage-current', String(n));
steps.forEach(function (b) {
var k = toInt(b.getAttribute('data-stage'), 0);
b.setAttribute('aria-pressed', k === n ?'true':'false');
b.classList.toggle('is-done', k < n);
if (focusIt && k === n) focusEl(b);
});
var s = stages[n - 1] || {};
if (range) {
if (toInt(range.value, 0) !== n) range.value = String(n);
range.setAttribute('aria-valuetext','Stage '+ n +' of '+ max + (s.title ?': '+ s.title :''));
var pct = max > 1 ? (((n - 1) / (max - 1)) * 100) : 0;
range.style.background ='linear-gradient(to right, var(--hs-c-accent) 0%, var(--hs-c-accent) '+ pct +'%, var(--hs-c-rule-strong) '+ pct +'%, var(--hs-c-rule-strong) 100%)';
range.style.backgroundSize ='100% 2px';
range.style.backgroundRepeat ='no-repeat';
range.style.backgroundPosition ='center';
}
phased.forEach(function (el) {
var only = toInt(attr(el,'data-phase-only',''), 0);
var min = toInt(attr(el,'data-phase-min',''), 0);
el.classList.toggle('is-on', only ? n === only : n >= min);
});
movers.forEach(function (el) {
var v = String(attr(el,'data-s'+ n,'0,0,0')).split(',');
el.style.setProperty('--tx', toNum(v[0], 0) +'px');
el.style.setProperty('--ty', toNum(v[1], 0) +'px');
el.style.setProperty('--tr', toNum(v[2], 0) +'deg');
});
if (s.title) setText(outT, s.title);
if (s.desc) setText(outD, s.desc);
if (s.meta) setText(outM, s.meta);
setText(outI, pad2(n) +' / '+ pad2(max));
}
steps.forEach(function (b, i) {
on(b,'click', function () { go(toInt(b.getAttribute('data-stage'), 1), false); });
on(b,'keydown', function (e) {
var nx = -1;
if (e.key ==='ArrowRight') nx = i + 1;
else if (e.key ==='ArrowLeft') nx = i - 1;
if (nx < 0 || nx >= steps.length) return;
e.preventDefault();
go(toInt(steps[nx].getAttribute('data-stage'), 1), true);
});
});
if (range) {
range.setAttribute('data-cursor-dot','true');
on(range,'input', function () { go(toInt(range.value, 1), false); });
on(range,'change', function () { go(toInt(range.value, 1), false); });
}
go(toInt(attr(m,'data-stage-start','1'), 1), false);
}
function setupShades(m) {
var prep = qs('[data-prep-toggle]', m);
if (prep) {
on(prep,'click', function () {
var v = prep.getAttribute('aria-pressed') !=='true';
prep.setAttribute('aria-pressed', v ?'true':'false');
m.classList.toggle('is-prep', v);
});
}
var chips = qsa('[data-shade]', m);
if (!chips.length) return;
var outC = qsa('[data-shade-code]', m);
var outN = qsa('[data-shade-note]', m);
function pick(c, focusIt) {
chips.forEach(function (x) {
var isOn = x === c;
x.setAttribute('aria-checked', isOn ?'true':'false');
x.setAttribute('tabindex', isOn ?'0':'-1');
});
m.style.setProperty('--hs-shade', attr(c,'data-hex','#F2EADB'));
setText(outC, attr(c,'data-shade',''));
setText(outN, attr(c,'data-note',''));
if (focusIt) focusEl(c);
}
chips.forEach(function (c, i) {
on(c,'click', function () { pick(c, false); });
on(c,'keydown', function (e) {
var nx = -1;
if (e.key ==='ArrowRight'|| e.key ==='ArrowDown') nx = (i + 1) % chips.length;
else if (e.key ==='ArrowLeft'|| e.key ==='ArrowUp') nx = (i - 1 + chips.length) % chips.length;
if (nx < 0) return;
e.preventDefault();
pick(chips[nx], true);
});
});
pick(chips.filter(function (c) { return c.getAttribute('aria-checked') ==='true'; })[0] || chips[0], false);
}
function setupSpecs(m) {
var tabs = qsa('[data-spec]', m);
if (!tabs.length) return;
var panels = qsa('[data-spec-panel]', m);
var layers = qsa('[data-spec-layer]', m);
function show(key, focusIt) {
tabs.forEach(function (t) {
var isOn = t.getAttribute('data-spec') === key;
t.setAttribute('aria-selected', isOn ?'true':'false');
t.setAttribute('tabindex', isOn ?'0':'-1');
if (isOn && focusIt) focusEl(t);
});
panels.forEach(function (p) { if (p.getAttribute('data-spec-panel') === key) reveal(p); else conceal(p); });
layers.forEach(function (l) {
var isOn = l.getAttribute('data-spec-layer') === key;
l.classList.toggle('is-dim', !isOn);
l.classList.toggle('is-hot', isOn);
});
m.setAttribute('data-spec-current', key);
}
tabs.forEach(function (t, i) {
on(t,'click', function () { show(t.getAttribute('data-spec'), false); });
on(t,'keydown', function (e) {
var nx = -1;
if (e.key ==='ArrowRight') nx = (i + 1) % tabs.length;
else if (e.key ==='ArrowLeft') nx = (i - 1 + tabs.length) % tabs.length;
if (nx < 0) return;
e.preventDefault();
show(tabs[nx].getAttribute('data-spec'), true);
});
});
var start = tabs.filter(function (t) { return t.getAttribute('aria-selected') ==='true'; })[0] || tabs[0];
show(start.getAttribute('data-spec'), false);
}
function setupSymptoms(m) {
var boxes = qsa('input[type="checkbox"][data-symptom]', m);
if (!boxes.length) return;
var gauge = qs('[data-gauge]', m);
var attach = qs('[data-symptom-attach]', m);
var outCount = qsa('[data-symptom-count]', m);
var outLevel = qsa('[data-symptom-level]', m);
var levels = parseJSON(attr(m,'data-levels',''), null) || DEFAULT_LEVELS;
var total = boxes.length;
function picked() { return boxes.filter(function (b) { return b.checked; }); }
function update() {
var n = picked().length;
var text = levels[0].text;
levels.forEach(function (l) { if (n >= l.min) text = l.text; });
setText(outCount, n +' of '+ total);
setText(outLevel, text);
if (gauge) gauge.style.strokeDashoffset = String(Math.round(100 - (100 * n) / total));
m.setAttribute('data-level', n === 0 ?'0': (n < 3 ?'1': (n < 5 ?'2':'3')));
if (attach) { attach.disabled = n === 0; attach.setAttribute('aria-disabled', n === 0 ?'true':'false'); }
}
boxes.forEach(function (b) { on(b,'change', update); });
if (attach) {
on(attach,'click', function (e) {
e.preventDefault();
var names = picked().map(function (b) { return attr(b,'data-symptom', b.value); });
if (!names.length) return;
var label = attr(m,'data-booking-treatment','TMJ & Sleep Airway Evaluation');
var text ='TMJ & Airway self-check: '+ names.length +' of '+ total +' indicators ('+ names.join(', ') +')';
prefillConsultation(text, label,'tmj');
if (!openBooking({ note: text, label: label, mode:'tmj'})) smoothTo(doc.getElementById('book'), 88);
});
}
update();
}
function initModules() {
qsa('[data-hs-module], [data-timeline-module], [data-shade-module], [data-symptom-module]').forEach(function (m) {
if (m.__hsMod) return;
m.__hsMod = true;
safe('module stages', function () { setupStages(m); });
safe('module shades', function () { setupShades(m); });
safe('module specs', function () { setupSpecs(m); });
safe('module symptoms', function () { setupSymptoms(m); });
});
} 
function initBeforeAfter() {
qsa('.ba-slider').forEach(function (s) {
if (s.__hsBa) return;
s.__hsBa = true;
var stage = qs('.ba-slider__stage', s) || s;
var range = qs('.ba-range', s);
var dragging = false;
function set(pct) {
pct = Math.max(0, Math.min(100, pct));
s.style.setProperty('--split', pct.toFixed(2) +'%');
if (range) {
var r = Math.round(pct);
if (toInt(range.value, -1) !== r) range.value = String(r);
range.setAttribute('aria-valuetext', r +' percent after');
}
}
function fromEvent(e) {
var r = stage.getBoundingClientRect();
if (!r.width) return;
set(((e.clientX - r.left) / r.width) * 100);
}
on(stage,'pointerdown', function (e) {
if (e.button !== undefined && e.button !== 0) return;
if (e.target === range) return;
dragging = true;
s.classList.add('is-dragging');
try { stage.setPointerCapture(e.pointerId); } catch (x) { }
fromEvent(e);
});
on(stage,'pointermove', function (e) { if (dragging) fromEvent(e); });
['pointerup','pointercancel','lostpointercapture'].forEach(function (t) {
on(stage, t, function () { dragging = false; s.classList.remove('is-dragging'); });
});
on(range,'input', function () { set(toNum(range.value, 50)); });
set(toNum(attr(s,'data-start', range ? range.value :'50'), 50));
});
} 
function initReviewFilters() {
qsa('[data-review-filters]').forEach(function (bar) {
if (bar.__hsFilter) return;
bar.__hsFilter = true;
var scope = qs(attr(bar,'data-target','')) || closest(bar,'section') || doc;
var items = qsa('[data-review-cat]', scope);
var btns = qsa('[data-filter-cat]', bar);
var counts = qsa('[data-review-count]', scope);
qsa('[data-review-count]', bar).forEach(function (c) { if (counts.indexOf(c) === -1) counts.push(c); });
if (!btns.length) return;
var sing = attr(bar,'data-unit-singular','story');
var plur = attr(bar,'data-unit-plural','stories');
function apply(cat) {
var n = 0;
items.forEach(function (it) {
var cats = String(attr(it,'data-review-cat','')).split(/\s+/);
var show = cat ==='all'|| cats.indexOf(cat) !== -1;
if (show) { reveal(it); n++; } else conceal(it);
});
btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-filter-cat') === cat ?'true':'false'); });
setText(counts, n +' '+ (n === 1 ? sing : plur));
}
btns.forEach(function (b) { on(b,'click', function () { apply(b.getAttribute('data-filter-cat')); }); });
var start = btns.filter(function (b) { return b.getAttribute('aria-pressed') ==='true'; })[0] || btns[0];
apply(start.getAttribute('data-filter-cat'));
});
}
function initMembership() {
qsa('[data-membership-switcher]').forEach(function (sw) {
if (sw.__hsTier) return;
sw.__hsTier = true;
var plans = parseJSON(attr(sw,'data-plans',''), {}) || {};
var tabs = qsa('[data-plan]', sw);
if (!tabs.length) return;
function outs(name) { return qsa('[data-plan-out="'+ name +'"]', sw); }
function show(key, focusIt) {
var tab = tabs.filter(function (t) { return t.getAttribute('data-plan') === key; })[0] || tabs[0];
var p = plans[key] || {};
tabs.forEach(function (t) {
var isOn = t === tab;
t.setAttribute('aria-pressed', isOn ?'true':'false');
if (isOn && focusIt) focusEl(t);
});
var nameEl = qs('.hs-tiers__tab-name', tab);
var name = p.name || attr(tab,'data-plan-name','') || trim((nameEl || tab).textContent);
var price = p.price !== undefined ? String(p.price) : attr(tab,'data-plan-price','');
var period = p.period || attr(tab,'data-plan-period','/month');
setText(outs('name'), name);
setText(outs('price').concat(qsa('#membership-price-val', sw)), price);
setText(outs('period'), period);
setText(outs('save'), p.save || attr(tab,'data-plan-save',''));
setText(outs('note'), p.note ||'');
outs('includes').forEach(function (ul) {
var items = p.includes || String(attr(tab,'data-plan-includes','')).split('|').filter(Boolean);
while (ul.firstChild) ul.removeChild(ul.firstChild);
items.forEach(function (it) { var li = doc.createElement('li'); li.textContent = trim(it); ul.appendChild(li); });
});
qsa('[data-open-booking]', sw).forEach(function (b) { b.setAttribute('data-booking-note','Membership: '+ name +' ($'+ price + period +')'); });
sw.setAttribute('data-plan-current', tab.getAttribute('data-plan'));
}
tabs.forEach(function (t, i) {
on(t,'click', function () { show(t.getAttribute('data-plan'), false); });
on(t,'keydown', function (e) {
var nx = -1;
if (e.key ==='ArrowDown'|| e.key ==='ArrowRight') nx = (i + 1) % tabs.length;
else if (e.key ==='ArrowUp'|| e.key ==='ArrowLeft') nx = (i - 1 + tabs.length) % tabs.length;
if (nx < 0) return;
e.preventDefault();
show(tabs[nx].getAttribute('data-plan'), true);
});
});
var start = tabs.filter(function (t) { return t.getAttribute('aria-pressed') ==='true'; })[0] || tabs[0];
show(start.getAttribute('data-plan'), false);
});
}
function syncCursorLabel(el, text) {
if (el && text !== undefined && text !== null) el.setAttribute('data-cursor', text);
var curL = doc.getElementById('cur-label') || qs('.cursor__label');
if (curL && el && el.matches && el.matches(':hover')) curL.textContent = text ||'';
}
function initFaq() {
qsa('.hs-faq__q, .faq-btn').forEach(function (b) {
if (b.__hsFaq) return;
b.__hsFaq = true;
var panel = doc.getElementById(attr(b,'aria-controls',''));
if (!panel) {
var item = closest(b,'.hs-faq__item, .faq-item');
panel = item ? qs('.hs-faq__a, .faq-panel, .faq-a', item) : null;
}
if (!panel) panel = b.nextElementSibling;
if (!panel) return;
var initOpen = !panel.hidden;
b.setAttribute('aria-expanded', initOpen ?'true':'false');
b.setAttribute('data-cursor', initOpen ?'Close':'Open');
on(b,'click', function () {
var willOpen = b.getAttribute('aria-expanded') !=='true';
var group = closest(b,'[data-faq-single]');
if (willOpen && group) {
qsa('.hs-faq__q[aria-expanded="true"], .faq-btn[aria-expanded="true"]', group).forEach(function (o) {
if (o !== b) {
o.setAttribute('aria-expanded','false');
o.setAttribute('data-cursor','Open');
var op = doc.getElementById(attr(o,'aria-controls','')) || o.nextElementSibling;
if (op) conceal(op);
}
});
}
b.setAttribute('aria-expanded', willOpen ?'true':'false');
syncCursorLabel(b, willOpen ?'Close':'Open');
if (willOpen) reveal(panel); else conceal(panel);
});
});
}
function initToc() {
if (!('IntersectionObserver'in win)) return;
qsa('[data-hs-toc]').forEach(function (toc) {
if (toc.__hsToc) return;
toc.__hsToc = true;
var links = qsa('a[href^="#"]', toc);
var map = {};
var targets = [];
links.forEach(function (a) {
var id = String(attr(a,'href','')).slice(1);
var t = id ? doc.getElementById(id) : null;
if (t) { map[id] = a; targets.push(t); }
});
if (!targets.length) return;
var current ='';
function set(id) {
if (id === current) return;
current = id;
links.forEach(function (a) {
var isOn = a === map[id];
a.classList.toggle('is-active', isOn);
if (isOn) a.setAttribute('aria-current','true'); else a.removeAttribute('aria-current');
});
}
var io = new IntersectionObserver(function (entries) {
entries.forEach(function (en) { if (en.isIntersecting) set(en.target.id); });
}, { rootMargin:'-18% 0px -70% 0px', threshold: 0 });
targets.forEach(function (t) { io.observe(t); });
set(targets[0].id);
});
} 
function initMapFacade() {
qsa('[data-hs-map]').forEach(function (box) {
if (box.__hsMap) return;
box.__hsMap = true;
var btn = qs('[data-hs-map-load]', box);
var frame = qs('[data-hs-map-frame]', box);
var src = trim(attr(box,'data-src',''));
if (!btn || !frame || !/^https:\/\//i.test(src)) return;
on(btn,'click', function (e) {
e.preventDefault();
if (box.getAttribute('data-loaded') ==='true') return;
var f = doc.createElement('iframe');
f.className ='hs-map__iframe';
f.title = attr(box,'data-title','Map');
f.setAttribute('loading','lazy');
f.setAttribute('referrerpolicy','no-referrer-when-downgrade');
f.setAttribute('allowfullscreen','');
f.src = src;
frame.appendChild(f);
reveal(frame);
box.setAttribute('data-loaded','true');
box.setAttribute('data-cursor-off','true');
frame.setAttribute('data-cursor-off','true');
box.classList.add('is-live');
root.classList.remove('cursor-on');
var wc = qs('.cursor');
if (wc) wc.style.opacity ='0';
});
});
} 
function stampCursorLabels(scope) {
var rootEl = scope || doc;
qsa('a[href], button, label.cad-check, [role="radio"], [role="option"], [role="combobox"], .tx__row', rootEl).forEach(function (el) {
if (el.hasAttribute('data-cursor') || closest(el,'.cal, [data-cursor-dot="true"]')) return;
var href = attr(el,'href','');
var lbl ='';
if (el.matches('label.cad-check')) lbl ='Choose';
else if (el.matches('#menu-close, .menu__close, [data-menu-close], [data-booking-dismiss]')) lbl ='Close';
else if (el.matches('.menu-btn, .burger')) lbl ='Menu';
else if (el.matches('.brand, .footer-brand')) lbl ='Home';
else if (el.matches('.nav__link, .menu__link')) lbl ='Explore';
else if (el.matches('.hs-crumbs a')) lbl ='Back';
else if (href.indexOf('#demo-call:') === 0) lbl ='Call';
else if (href.indexOf('#demo-mail:') === 0) lbl ='Email';
else if (el.matches('[data-open-booking]') || href ==='#book'|| href.indexOf('#book') !== -1) lbl ='Book';
else if (el.matches('button[type="submit"]')) lbl ='Send';
else if (el.matches('.sel__btn, .sel__opt, .cselect__btn, .cselect__opt')) lbl ='Select';
else if (el.matches('.tx__row')) lbl ='Explore';
else if (el.matches('a[target="_blank"]')) lbl ='Visit';
else if (el.tagName ==='A') lbl ='Open';
else lbl ='Select';
if (lbl) el.setAttribute('data-cursor', lbl);
});
}
function initCursorAssist() {
stampCursorLabels(doc);
var els = [doc.getElementById('cur-ring'), doc.getElementById('cur-dot')].concat(qsa('.cursor')).filter(Boolean);
var curL = doc.getElementById('cur-label') || qs('.cursor__label');
var warmCur = qs('.cursor');
var dot = false;
function setDot(v) {
if (v === dot) return;
dot = v;
els.forEach(function (el) { el.classList.toggle('is-dot-only', v); });
}
function hideInstant() {
dot = false;
root.classList.remove('cursor-on');
els.forEach(function (el) { el.classList.remove('is-dot-only','is-over','is-text','is-active'); });
if (warmCur) warmCur.style.opacity ='0';
}
on(doc,'mouseover', function (e) {
if (closest(e.target,'[data-cursor-off], .hs-map.is-live')) {
hideInstant();
return;
}
if (warmCur && warmCur.style.opacity ==='0') warmCur.style.opacity ='';
var isDot = !!closest(e.target,'.cal, [data-cursor-dot="true"], input[type="range"], .cad-range, .ba-range');
setDot(isDot);
if (isDot) {
els.forEach(function (el) { el.classList.remove('is-text','is-over','is-active'); });
if (curL) curL.textContent ='';
} else if (curL) {
var hit = closest(e.target,'[data-cursor]');
if (hit) curL.textContent = hit.getAttribute('data-cursor') ||'';
}
}, { passive: true });
on(doc,'click', function (e) {
var drawer = doc.getElementById('menu') || doc.getElementById('mobile-menu');
if (!drawer) return;
var open = drawer.getAttribute('data-open') ==='true'|| drawer.classList.contains('is-open');
if (!open) return;
if (closest(e.target,'#menu, #mobile-menu, #burger-toggle, #menu-open, .burger')) return;
var closeBtn = doc.getElementById('menu-close') || qs('[data-menu-close]', drawer);
if (closeBtn) closeBtn.click();
});
function reset() {
dot = false;
els.forEach(function (el) { el.classList.remove('is-dot-only','is-over','is-text','is-active'); });
}
on(doc,'pointerleave', reset);
on(doc,'mouseleave', reset);
on(win,'blur', reset);
} 
function initAnimPause() {
if (!('IntersectionObserver'in win)) return;
var els = qsa('[data-hs-anim]');
if (!els.length) return;
var io = new IntersectionObserver(function (entries) {
entries.forEach(function (en) { en.target.classList.toggle('is-offscreen', !en.isIntersecting); });
}, { rootMargin:'160px 0px'});
els.forEach(function (el) { io.observe(el); });
} 
function restorePlan() {
var plan = recall(PLAN_KEY);
if (!plan) return;
store(PLAN_KEY, null);
if (!plan.note || !plan.oneShot) return;
if (Date.now() - (plan.ts || 0) > 1000 * 60 * 5) return;
if (doc.getElementById('smile-math')) return;
var banner = doc.getElementById('booking-carry-banner');
if (banner && !trim(banner.textContent)) { banner.textContent = plan.note; reveal(banner); }
var hidden = doc.getElementById('booking-plan-input');
if (hidden && !hidden.value) hidden.value = plan.note;
qsa('#f-msg, #f-notes, textarea[data-carry-target]').forEach(function (f) {
if (closest(f,'#booking-modal')) return;
if (!trim(f.value)) f.value = plan.note;
});
selectTreatment(doc, plan.label ||'', plan.mode ||'', true);
} 
function initLiveReviewsSync() {
var meta = qs('meta[name="hs-reviews-feed"]');
var url = meta ? trim(meta.getAttribute('content') ||'') :'';
if (!url || typeof win.fetch !=='function') return;
win.fetch(url, { headers: { Accept:'application/json'} }).then(function (r) {
return r.ok ? r.json() : null;
}).then(function (d) {
if (!d || (!d.rating && !d.count)) return;
var rating = d.rating ? String(d.rating) :'';
var count = d.count ? String(d.count) :'';
if (rating) {
qsa('[data-c="loc.score"], [data-live-rating]').forEach(function (el) { el.textContent = rating; });
}
if (count) {
qsa('[data-c="loc.source"], [data-live-reviews-count]').forEach(function (el) {
el.textContent = count +' sample reviews';
});
var htr = doc.getElementById('hero-trust-rating');
if (htr && rating) htr.textContent = rating +' · '+ count +' sample reviews';
var hpr = doc.getElementById('hero-proof-rating');
if (hpr && rating) hpr.textContent ='\u2605 '+ rating +' sample rating · '+ count +' sample reviews';
qsa('.gmaps-reviews-cta span').forEach(function (sp) {
var t = sp.textContent ||'';
if (t.indexOf('Rated ') !== -1 && rating) sp.textContent ='Rated '+ rating +' · '+ count +' Sample Reviews';
else if (t.indexOf('Sample reviews (') !== -1) sp.textContent ='Sample reviews ('+ count +')';
});
}
}).catch(function () { });
} 
function initGalleryViews() {
qsa('[data-gal-tabs]').forEach(function (bar) {
if (bar.__hsGal) return;
bar.__hsGal = true;
var card = closest(bar,'.hs-gal-card') || bar.parentNode;
var tabs = qsa('[data-gal-tab]', bar);
var views = qsa('[data-gal-view]', card);
if (!tabs.length || !views.length) return;
function show(key) {
tabs.forEach(function (t) { t.setAttribute('aria-pressed', t.getAttribute('data-gal-tab') === key ?'true':'false'); });
views.forEach(function (v) { if (v.getAttribute('data-gal-view') === key) reveal(v); else conceal(v); });
safe('before after', initBeforeAfter);
}
tabs.forEach(function (t) {
on(t,'click', function () { show(t.getAttribute('data-gal-tab')); });
});
});
} 
function initMenuSearchAndSub() {
var drawers = [doc.getElementById('menu'), doc.getElementById('mobile-menu')].filter(Boolean);
drawers.forEach(function (drawer) {
if (drawer.__hsMS) return;
drawer.__hsMS = true; 
qsa('[data-hs-msub]', drawer).forEach(function (box) {
var btn = qs('.hs-msub__toggle', box);
var panel = qs('.hs-msub__panel', box);
if (!btn || !panel) return;
on(btn,'click', function (e) {
e.preventDefault();
e.stopPropagation();
var next = btn.getAttribute('aria-expanded') !=='true';
btn.setAttribute('aria-expanded', next ?'true':'false');
panel.hidden = !next;
});
}); 
var wrap = qs('[data-hs-msearch]', drawer);
if (!wrap) return;
var input = qs('.hs-msearch__input', wrap);
var clearBtn = qs('.hs-msearch__clear', wrap);
var results = qs('.hs-msearch__results', wrap);
var dataEl = qs('.hs-msearch__data', wrap);
var linksNav = qs('.menu__links', drawer);
if (!input || !results || !dataEl) return;
var items = [];
try { items = JSON.parse(dataEl.textContent ||'[]') || []; } catch (err) { items = []; }
function escHtml(s) {
return String(s ||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function renderQuery(raw) {
var q = trim(raw).toLowerCase();
if (clearBtn) clearBtn.hidden = !q;
if (!q) {
results.hidden = true;
results.innerHTML ='';
if (linksNav) linksNav.hidden = false;
return;
}
var tokens = q.split(/\s+/).filter(Boolean);
var scored = [];
items.forEach(function (it) {
var hay = ((it.title ||'') +' '+ (it.category ||'') +' '+ (it.keywords ||'')).toLowerCase();
var allOk = tokens.every(function (tk) { return hay.indexOf(tk) !== -1; });
if (!allOk) return;
var tLow = (it.title ||'').toLowerCase();
var score = tLow.indexOf(q) === 0 ? 3 : (tLow.indexOf(q) !== -1 ? 2 : 1);
scored.push({ it: it, score: score });
});
scored.sort(function (a, b) { return b.score - a.score; });
var top = scored.slice(0, 14);
if (linksNav) linksNav.hidden = true;
results.hidden = false;
if (!top.length) {
results.innerHTML ='<div class="hs-msearch__empty">No matching pages found. Try a treatment name, doctor, or &ldquo;contact&rdquo;.</div>';
return;
}
results.innerHTML = top.map(function (entry) {
var it = entry.it;
return ('<a class="hs-msearch__item" href="'+ escHtml(it.href) +'">'+'<span class="hs-msearch__meta">'+'<span class="hs-msearch__cat">'+ escHtml(it.category ||'Page') +'</span>'+'<span class="hs-msearch__title">'+ escHtml(it.title) +'</span>'+'</span>'+'<span class="hs-msearch__arr" aria-hidden="true">&#8594;</span>'+'</a>'
);
}).join('');
}
on(input,'input', function () { renderQuery(input.value); });
on(input,'keydown', function (e) {
if (e.key ==='Escape'&& trim(input.value)) {
e.preventDefault();
e.stopPropagation();
input.value ='';
renderQuery('');
} else if (e.key ==='Enter') {
var first = qs('.hs-msearch__item', results);
if (first) {
e.preventDefault();
win.location.href = first.getAttribute('href') ||'#';
}
}
});
if (clearBtn) {
on(clearBtn,'click', function (e) {
e.preventDefault();
e.stopPropagation();
input.value ='';
renderQuery('');
input.focus();
});
} 
if ('MutationObserver'in win) {
new MutationObserver(function () {
var open = drawer.getAttribute('data-open') ==='true'|| drawer.classList.contains('is-open');
if (!open) {
if (input.value) { input.value =''; renderQuery(''); }
qsa('[data-hs-msub]', drawer).forEach(function (box) {
var btn = qs('.hs-msub__toggle', box);
var panel = qs('.hs-msub__panel', box);
if (btn) btn.setAttribute('aria-expanded','false');
if (panel) panel.hidden = true;
});
}
}).observe(drawer, { attributes: true, attributeFilter: ['data-open','class','aria-hidden'] });
}
});
} 
function boot() {
if (win.HS && win.HS.__booted) return;
root.classList.add('hs-js');
safe('mobile bar', initMobileBar);
safe('menu sync', initMenuSync);
safe('menu search & sub', initMenuSearchAndSub);
safe('listbox', initSelectFallback);
safe('calendars', initCalendars);
safe('booking', initBooking);
safe('smile math', initSmileMath);
safe('modules', initModules);
safe('before after', initBeforeAfter);
safe('gallery views', initGalleryViews);
safe('review filters', initReviewFilters);
safe('membership', initMembership);
safe('faq', initFaq);
safe('toc', initToc);
safe('map facade', initMapFacade);
safe('cursor', initCursorAssist);
safe('animation', initAnimPause);
safe('plan restore', restorePlan);
safe('live reviews sync', initLiveReviewsSync);
win.HS.__booted = true;
}
win.HS = win.HS || {};
win.HS.version = VERSION;
win.HS.openBooking = function (o) { return openBooking(typeof o ==='string'? { note: o } : (o || {})); };
win.HS.closeBooking = closeBooking;
win.HS.carry = carryPlan;
win.HS.refresh = function () {
safe('calendars', initCalendars);
safe('modules', initModules);
safe('faq', initFaq);
safe('before after', initBeforeAfter);
};
win.HSOpenBooking = function (note) { return openBooking({ note: note ||''}); };
if (doc.readyState ==='loading') doc.addEventListener('DOMContentLoaded', boot);
else boot();
})();


/* === 2026-12-19 UPGRADES: INTERACTIVE LOCAL MAP EXPLORER + CARZ3 LEGAL TOC + MENU SCROLL RESET === */
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    // 1. Reset horizontal scroll on drawer open so left text is never clipped
    var menuEl = document.getElementById('menu') || document.getElementById('mobile-menu');
    if (menuEl) {
      var obs = new MutationObserver(function () {
        if (menuEl.getAttribute('data-open') === 'true' || menuEl.classList.contains('is-open')) {
          menuEl.scrollLeft = 0;
          requestAnimationFrame(function () { menuEl.scrollLeft = 0; });
        }
      });
      obs.observe(menuEl, { attributes: true, attributeFilter: ['data-open', 'class'] });
    }

    // 2. CarZ3-style Legal Sticky TOC Scroll-Spy
    var toc = document.querySelector('[data-cz-toc]');
    if (toc) {
      var links = Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]'));
      var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
      var setActive = function (id) {
        links.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + id);
        });
      };
      if ('IntersectionObserver' in window && sections.length) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) setActive(entry.target.id);
          });
        }, { rootMargin: '-18% 0px -65% 0px', threshold: 0.05 });
        sections.forEach(function (sec) { io.observe(sec); });
      }
      links.forEach(function (a) {
        a.addEventListener('click', function () {
          setActive(a.getAttribute('href').slice(1));
        });
      });
    }

    // 3. Interactive Dual-Office Architectural Map Explorer (replaces dead Google iframe button)
    var OFFICES = {
      northbrook: {
        name: 'Northbrook · Suite 210',
        addr: '420 Crestline Commons, Suite 210, Northbrook, IL 60062',
        hours: 'Mon–Fri 8–5 · Sat 8–1',
        roads: ['CRESTLINE COMMONS DR', 'NORTHBROOK PKWY', 'DUNDEE RD'],
        pins: [
          { id: 'main', x: 205, y: 112, label: 'P1', title: 'Suite 210 Main Entrance', note: '420 Crestline Commons · Ground-level accessible lobby, elevator to Suite 210.' },
          { id: 'park', x: 118, y: 162, label: 'P',  title: 'Complimentary Patient Parking', note: '38 dedicated front-lot patient bays directly beside the west canopy.' },
          { id: 'ada',  x: 274, y: 158, label: 'A',  title: 'Step-Free Drop-Off & Ramp', note: 'Covered drop-off lane with zero-threshold entry doors.' },
          { id: 'rail', x: 332, y: 76,  label: 'M',  title: 'Northbrook Metra Station', note: '4-minute drive east via Dundee Rd · Ride-share pickup at west canopy.' }
        ]
      },
      oakridge: {
        name: 'Oakridge · Suite 104',
        addr: '185 Oakridge Avenue, Suite 104, Oakridge, IL 60065',
        hours: 'Mon–Fri 8–5 · Sat 8–1',
        roads: ['OAKRIDGE AVENUE', 'MEADOW LANE', 'CENTRAL BLVD'],
        pins: [
          { id: 'main', x: 212, y: 116, label: 'P2', title: 'Suite 104 Practice Entry', note: '185 Oakridge Ave · First-floor clinical wing with private check-in.' },
          { id: 'park', x: 132, y: 168, label: 'P',  title: 'Rear Courtyard Parking', note: '24 complimentary surface spaces with direct rear entrance access.' },
          { id: 'ada',  x: 288, y: 156, label: 'A',  title: 'Accessible Front Walkway', note: 'Wide heated sidewalk directly from Oakridge Ave patient drop-off.' }
        ]
      }
    };

    document.querySelectorAll('[data-hs-map]').forEach(function (box) {
      if (box.__hsInteractiveMap) return;
      box.__hsInteractiveMap = true;
      var btn = box.querySelector('[data-hs-map-load]');
      var frame = box.querySelector('[data-hs-map-frame]');
      if (!btn || !frame) return;
      btn.textContent = 'Explore interactive map';
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        if (box.getAttribute('data-loaded') === 'true') return;
        var activeKey = 'northbrook';
        var zoom = 1;
        var selectedPin = OFFICES[activeKey].pins[0];

        function renderMap() {
          var off = OFFICES[activeKey];
          if (!selectedPin || off.pins.indexOf(selectedPin) === -1) selectedPin = off.pins[0];
          var pinsSvg = off.pins.map(function (p) {
            var act = p.id === selectedPin.id;
            return (
              '<g class="hs-imap__pin" data-pin="' + p.id + '" role="button" tabindex="0" aria-label="' + p.title + '">' +
              (act ? '<circle cx="' + p.x + '" cy="' + p.y + '" r="18" fill="currentColor" fill-opacity="0.14"/>' : '') +
              '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + (act ? 11 : 9) + '" fill="' + (act ? '#7D561F' : '#1B1713') + '" stroke="#FFFFFF" stroke-width="2"/>' +
              '<text x="' + p.x + '" y="' + (p.y + 3.5) + '" text-anchor="middle" fill="#FFFFFF" font-size="8.5" font-weight="700" font-family="ui-monospace,monospace">' + p.label + '</text>' +
              '</g>'
            );
          }).join('');

          frame.innerHTML =
            '<div class="hs-imap">' +
              '<div class="hs-imap__bar">' +
                '<div class="hs-imap__tabs">' +
                  '<button type="button" class="hs-imap__tab ' + (activeKey === 'northbrook' ? 'is-active' : '') + '" data-off="northbrook">Northbrook · 210</button>' +
                  '<button type="button" class="hs-imap__tab ' + (activeKey === 'oakridge' ? 'is-active' : '') + '" data-off="oakridge">Oakridge · 104</button>' +
                '</div>' +
                '<div class="hs-imap__ctrls">' +
                  '<button type="button" class="hs-imap__btn" data-zoom="in" aria-label="Zoom in">+</button>' +
                  '<button type="button" class="hs-imap__btn" data-zoom="out" aria-label="Zoom out">&minus;</button>' +
                  '<button type="button" class="hs-imap__btn" data-zoom="reset" aria-label="Reset zoom">1x</button>' +
                '</div>' +
              '</div>' +
              '<div class="hs-imap__stage">' +
                '<div class="hs-imap__canvas" style="transform:scale(' + zoom.toFixed(2) + ')">' +
                  '<svg viewBox="0 0 400 220" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">' +
                    '<rect width="400" height="220" fill="transparent"/>' +
                    '<path d="M0 78 H400 M0 156 H400 M122 0 V220 M276 0 V220" stroke="rgba(27,23,19,0.12)" stroke-width="14"/>' +
                    '<path d="M0 78 H400 M0 156 H400 M122 0 V220 M276 0 V220" stroke="rgba(125,86,31,0.32)" stroke-width="1" stroke-dasharray="4 4"/>' +
                    '<rect x="148" y="92" width="106" height="48" rx="6" fill="rgba(125,86,31,0.12)" stroke="rgba(125,86,31,0.55)" stroke-width="1.2"/>' +
                    '<text x="16" y="70" fill="rgba(27,23,19,0.55)" font-size="7.5" font-family="ui-monospace,monospace" letter-spacing="1.2">' + off.roads[0] + '</text>' +
                    '<text x="16" y="148" fill="rgba(27,23,19,0.55)" font-size="7.5" font-family="ui-monospace,monospace" letter-spacing="1.2">' + off.roads[2] + '</text>' +
                    '<text x="284" y="24" fill="rgba(27,23,19,0.55)" font-size="7.5" font-family="ui-monospace,monospace" letter-spacing="1.2">' + off.roads[1] + '</text>' +
                    pinsSvg +
                  '</svg>' +
                '</div>' +
              '</div>' +
              '<div class="hs-imap__foot">' +
                '<div><strong>' + selectedPin.title + '</strong> &middot; ' + selectedPin.note + '</div>' +
              '</div>' +
            '</div>';

          frame.querySelectorAll('[data-off]').forEach(function (t) {
            t.addEventListener('click', function () {
              activeKey = t.getAttribute('data-off');
              selectedPin = OFFICES[activeKey].pins[0];
              zoom = 1;
              renderMap();
            });
          });
          frame.querySelectorAll('[data-zoom]').forEach(function (z) {
            z.addEventListener('click', function () {
              var a = z.getAttribute('data-zoom');
              if (a === 'in') zoom = Math.min(1.6, zoom + 0.2);
              else if (a === 'out') zoom = Math.max(1.0, zoom - 0.2);
              else zoom = 1.0;
              var cv = frame.querySelector('.hs-imap__canvas');
              if (cv) cv.style.transform = 'scale(' + zoom.toFixed(2) + ')';
            });
          });
          frame.querySelectorAll('[data-pin]').forEach(function (g) {
            var pick = function () {
              var pid = g.getAttribute('data-pin');
              selectedPin = OFFICES[activeKey].pins.filter(function (x) { return x.id === pid; })[0] || selectedPin;
              renderMap();
            };
            g.addEventListener('click', pick);
            g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(); } });
          });
        }

        frame.removeAttribute('hidden');
        box.setAttribute('data-loaded', 'true');
        box.classList.add('is-live');
        renderMap();
      });
    });
  });
})();
