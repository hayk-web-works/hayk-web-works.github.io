/**
 * ============================================================
 * AURELIA SMILE ATELIER — engine.js
 * Site scripts for the Aurelia concept site (vanilla JS)
 *
 * Modules:
 *  1.  Noise Overlay
 *  2.  Custom Cursor (Lerp)
 *  3.  Magnetic Buttons
 *  4.  SPA Router
 *  5.  Navigation
 *  6.  Scroll Reveals (IntersectionObserver + kinetic typography)
 *  7.  Marquee
 *  8.  Treatment Calculator (rAF number animation)
 *  9.  Multi-Step Booking Form
 * 10.  Video Modal
 * 11.  Sticky-Scroll Studio
 * 12.  Init Orchestrator
 * ============================================================
 */

'use strict';

/* ── CONSTANTS ─────────────────────────────────────────── */
const MAGNET_RANGE  = 96;      // px radius for magnetic pull
const MAGNET_PULL   = 0.38;    // shell displacement factor
const MAGNET_TEXT   = 0.18;    // inner text parallax factor
const STAGGER_WORD  = 30;      // ms delay per word in reveal
const STAGGER_CHAR  = 18;      // ms delay per char in reveal
const CALC_DURATION = 600;     // ms for price counter animation
const WIPE_DURATION = 190;     // ms for full page wipe in+out

/* ── REDUCED MOTION & POINTER GATES ─────────────────────── */
const prefersReducedMotion = window.matchMedia(
  '(prefers-reduced-motion: reduce)'
).matches;
const finePointer = window.matchMedia(
  '(hover: hover) and (pointer: fine)'
).matches;

function lerp(a, b, t) { return a + (b - a) * t; }

/* ═══════════════════════════════════════════════════════════
   1. NOISE OVERLAY
   Injects an SVG feTurbulence filter as a background on the
   fixed .noise-overlay element for tactile paper texture.
   ═══════════════════════════════════════════════════════════ */
function initNoise() {
  let el = document.querySelector('.noise-overlay');
  if (!el) {
    el = document.createElement('div');
    el.className = 'noise-overlay';
    document.body.insertAdjacentElement('afterbegin', el);
  }

  // Encode the SVG as a data URI so no external fetch is needed
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'>
    <filter id='noise'>
      <feTurbulence type='fractalNoise' baseFrequency='0.72' numOctaves='4'
                    stitchTiles='stitch' result='noiseOut'/>
      <feColorMatrix type='saturate' values='0' in='noiseOut'/>
    </filter>
    <rect width='300' height='300' filter='url(#noise)' opacity='1'/>
  </svg>`;

  const encoded = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  el.style.backgroundImage = `url("${encoded}")`;
  el.style.backgroundRepeat = 'repeat';
  el.style.backgroundSize = '300px 300px';
}

/* ═══════════════════════════════════════════════════════════
   2. LUXURY CUSTOM CURSOR (Ported from Agoura Hills / Warren)
   Dot (0.85) + Ring (0.14) with contextual #cur-label,
   mix-blend-mode: difference, text I-beam morph, scrollbar
   gutter stand-down, [data-cursor-off] boundary, and custom
   middle-click autoscroll disc.
   ═══════════════════════════════════════════════════════════ */
const Cursor = (() => {
  let dot, ring, label, setStateFn, showFn, bindCursorOffFn;
  let initialized = false;

  const CLICKY = 'a, button, [role="radio"], [role="checkbox"], [role="option"], [role="combobox"], label, summary, .treatment-card, .gallery-item, .goal-chip, .luxury-select-trigger, .luxury-select-option, .btn-magnetic, [data-modal-trigger], [data-cursor]';
  const TEXTY  = 'input:not([type="hidden"]), textarea';

  function resolveCursorLabel(clicky) {
    if (!clicky) return '';
    if (clicky.hasAttribute('data-cursor')) {
      const val = clicky.getAttribute('data-cursor');
      if (val === '') return '';
      if (val && val !== 'hover') return val;
    }
    if (clicky.matches('.treatment-card')) {
      return clicky.classList.contains('is-selected') ? 'Added' : 'Select';
    }
    if (clicky.matches('.ba-stage, .ba-divider')) return 'Drag';
    if (clicky.matches('.plan-print-btn')) return 'Print';
    if (clicky.matches('.luxury-select-trigger')) return 'Select';
    if (clicky.matches('.luxury-select-option, [role="option"]')) return 'Pick';
    if (clicky.matches('.goal-chip, [role="checkbox"], [role="radio"]')) return 'Choose';
    if (clicky.matches('.nav-links a, .menu__link, .footer-links a')) return 'Open';
    if (clicky.matches('.nav-wordmark')) return 'Home';
    if (clicky.matches('[data-modal-trigger], .play-btn')) return 'Film';
    if (clicky.matches('.gallery-item')) return 'View';
    if (clicky.matches('a[data-upwork-profile-link]')) return 'Upwork';
    if (clicky.matches('button[type="submit"], #submit-btn')) return 'Send';
    if (clicky.matches('[data-form-next]')) return 'Next';
    if (clicky.matches('[data-form-back]')) return 'Back';
    if (clicky.matches('.nav-cta, a.btn-primary[href*="booking"], a.btn-gold[href*="booking"]')) return 'Book';
    if (clicky.matches('a.btn-primary[href*="studio"], a.btn-gold[href*="studio"]')) return 'Tour';
    if (clicky.matches('a.btn-primary[href*="treatments"], a.btn-gold[href*="treatments"], a.btn-outline-lux[href*="treatments"], #new-services-grid > a')) return 'Explore';
    if (clicky.matches('a.btn-primary, a.btn-gold, a.btn-outline-lux, a.btn-ghost')) return 'Open';
    return '';
  }

  function parseRgba(str) {
    if (!str || str === 'transparent') return null;
    const m = str.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/);
    if (!m) return null;
    const a = m[4] === undefined ? 1 : parseFloat(m[4]);
    if (a < 0.35) return null;
    return { r: parseFloat(m[1]), g: parseFloat(m[2]), b: parseFloat(m[3]) };
  }

  function isDarkSurface(el) {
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
      if (node.matches && node.matches('.gallery-item, .video-card, .ba-stage')) {
        return true;
      }
      node = node.parentElement;
    }
    return false;
  }

  return {
    init() {
      if (initialized) return;
      initialized = true;

      // Clean up any legacy Aurelia cursor nodes if present
      document.querySelectorAll('.cursor-dot, .cursor-ring').forEach(n => n.remove());

      if (!finePointer || prefersReducedMotion) return;

      dot   = document.getElementById('cur-dot');
      ring  = document.getElementById('cur-ring');
      label = document.getElementById('cur-label');

      if (!ring) {
        ring = document.createElement('span');
        ring.id = 'cur-ring';
        ring.setAttribute('aria-hidden', 'true');
        label = document.createElement('span');
        label.id = 'cur-label';
        ring.appendChild(label);
        document.body.appendChild(ring);
      } else if (!label) {
        label = document.createElement('span');
        label.id = 'cur-label';
        ring.appendChild(label);
      }

      if (!dot) {
        dot = document.createElement('span');
        dot.id = 'cur-dot';
        dot.setAttribute('aria-hidden', 'true');
        document.body.appendChild(dot);
      }

      const root = document.documentElement;
      const hide = document.createElement('style');
      hide.textContent = 'html, html *{cursor:none!important} [data-cursor-off], [data-cursor-off] *, :fullscreen, :fullscreen *, :-webkit-full-screen, :-webkit-full-screen *{cursor:auto!important} ::-webkit-scrollbar, ::-webkit-scrollbar-track, ::-webkit-scrollbar-thumb, ::-webkit-scrollbar-button, ::-webkit-scrollbar-corner, ::-webkit-resizer, textarea::-webkit-resizer{cursor:none!important} html.autoscroll-on #cur-dot, html.autoscroll-on #cur-ring{opacity:0!important;visibility:hidden!important}';
      document.head.appendChild(hide);

      /* Custom Luxury Middle-Click Autoscroll Disc with Up/Down Arrows */
      const disc = document.createElement('div');
      disc.className = 'autoscroll-disc';
      disc.setAttribute('aria-hidden', 'true');
      disc.innerHTML = '<svg viewBox="0 0 24 24"><path class="autoscroll-disc__up" d="M8 7l4-4 4 4"/><circle class="autoscroll-disc__dot" cx="12" cy="12" r="2.2"/><path class="autoscroll-disc__dn" d="M8 17l4 4 4-4"/></svg>';
      document.body.appendChild(disc);

      let autoScrollActive = false;
      let autoOriginX = 0;
      let autoOriginY = 0;
      let autoCurX = 0;
      let autoCurY = 0;
      let autoDownTime = 0;
      let autoRaf = null;

      let live    = false;
      let off     = false;
      let blocked = false;

      const m = { x: -100, y: -100 };
      const d = { x: -100, y: -100 };
      const r = { x: -100, y: -100 };
      let raf = null;

      const show = (state) => {
        const want = (off || blocked || autoScrollActive) ? false : state;
        if (want === live) return;
        live = want;
        root.classList.toggle('cursor-on', want);
      };
      showFn = show;

      let edgeX = 0, edgeY = 0;
      const measure = () => { edgeX = root.clientWidth; edgeY = root.clientHeight; };
      measure();
      window.addEventListener('resize', measure, { passive: true });

      const EDGE = 4;
      const inGutter = (x, y) => {
        const hasVertScrollbar = root.scrollHeight > window.innerHeight;
        return (
          (window.innerWidth > edgeX && x >= edgeX - EDGE) ||
          (hasVertScrollbar && x >= window.innerWidth - 15) ||
          (window.innerHeight > edgeY && y >= edgeY - EDGE)
        );
      };

      const tick = () => {
        measure();
        d.x = lerp(d.x, m.x, 0.85);  d.y = lerp(d.y, m.y, 0.85);
        r.x = lerp(r.x, m.x, 0.14);  r.y = lerp(r.y, m.y, 0.14);

        dot.style.transform  = `translate(${d.x.toFixed(2)}px, ${d.y.toFixed(2)}px) translate(-50%,-50%)`;
        ring.style.transform = `translate(${r.x.toFixed(2)}px, ${r.y.toFixed(2)}px) translate(-50%,-50%)`;

        const settled = Math.abs(m.x - r.x) < 0.1 && Math.abs(m.y - r.y) < 0.1;
        raf = settled ? null : requestAnimationFrame(tick);
      };

      const stopAutoScroll = (e) => {
        if (!autoScrollActive) return;
        autoScrollActive = false;
        root.classList.remove('autoscroll-on');
        root.style.scrollBehavior = '';
        disc.classList.remove('is-active', 'is-up', 'is-dn');
        disc.style.transform = `translate(${autoCurX.toFixed(1)}px, ${autoCurY.toFixed(1)}px) translate(-50%, -50%) scale(0.6)`;
        if (autoRaf) {
          cancelAnimationFrame(autoRaf);
          autoRaf = null;
        }
        const finalX = (e && typeof e.clientX === 'number') ? e.clientX : autoCurX;
        const finalY = (e && typeof e.clientY === 'number') ? e.clientY : autoCurY;
        m.x = finalX; m.y = finalY;
        d.x = finalX; d.y = finalY;
        r.x = finalX; r.y = finalY;
        dot.style.transform  = `translate(${finalX.toFixed(2)}px, ${finalY.toFixed(2)}px) translate(-50%,-50%)`;
        ring.style.transform = `translate(${finalX.toFixed(2)}px, ${finalY.toFixed(2)}px) translate(-50%,-50%)`;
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
          window.scrollBy({ top: sign * speed, left: 0, behavior: 'instant' });
          disc.classList.toggle('is-dn', sign > 0);
          disc.classList.toggle('is-up', sign < 0);
        } else {
          disc.classList.remove('is-up', 'is-dn');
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
            autoDownTime = performance.now();
            root.classList.add('autoscroll-on');
            root.style.scrollBehavior = 'auto';
            show(false);
            disc.style.transform = `translate(${autoCurX.toFixed(1)}px, ${autoCurY.toFixed(1)}px) translate(-50%, -50%) scale(1)`;
            disc.classList.add('is-active');
            disc.classList.remove('is-up', 'is-dn');
            if (!autoRaf) autoRaf = requestAnimationFrame(tickAutoScroll);
          }
        } else if (autoScrollActive) {
          e.preventDefault();
          stopAutoScroll(e);
        }
      }, { passive: false });

      window.addEventListener('mouseup', (e) => {
        if (e.button === 1 && autoScrollActive) {
          const heldMs = performance.now() - autoDownTime;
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
        if (autoScrollActive && (e.key === 'Escape' || e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
          stopAutoScroll();
        }
      });

      window.addEventListener('mousemove', (e) => {
        if (autoScrollActive) {
          autoCurX = e.clientX;
          autoCurY = e.clientY;
          m.x = e.clientX; m.y = e.clientY;
          d.x = e.clientX; d.y = e.clientY;
          r.x = e.clientX; r.y = e.clientY;
          disc.style.transform = `translate(${autoCurX.toFixed(1)}px, ${autoCurY.toFixed(1)}px) translate(-50%, -50%) scale(1)`;
          return;
        }
        if (e.target && e.target.closest && e.target.closest('[data-cursor-off]')) {
          blocked = true;
          show(false);
          return;
        }
        blocked = false;
        if (off) return;
        if (inGutter(e.clientX, e.clientY)) { show(false); return; }
        m.x = e.clientX; m.y = e.clientY;
        show(true);
        if (!raf) raf = requestAnimationFrame(tick);
      }, { passive: true });

      const setState = (el) => {
        const texty  = el && el.closest ? el.closest(TEXTY) : null;
        const clicky = !texty && el && el.closest ? el.closest(CLICKY) : null;
        const slim   = !!(clicky && clicky.closest('.concept-bar, .ref-concept-bar'));
        const onDark = !!(el && isDarkSurface(clicky || el));
        const txt    = (clicky && !slim) ? resolveCursorLabel(clicky) : '';
        dot.classList.toggle('is-text', !!texty);
        ring.classList.toggle('is-text', !!texty);
        dot.classList.toggle('is-over', !!clicky);
        ring.classList.toggle('is-over', !!clicky);
        ring.classList.toggle('is-active', !!clicky);
        dot.classList.toggle('is-slim', slim);
        ring.classList.toggle('is-slim', slim);
        dot.classList.toggle('on-dark', onDark);
        ring.classList.toggle('on-dark', onDark);
        ring.classList.toggle('has-label', !!txt);

        if (label) label.textContent = txt;
      };
      setStateFn = setState;

      document.addEventListener('click', (e) => {
        if (!live || off || blocked) return;
        requestAnimationFrame(() => setState(e.target));
      }, { passive: true });

      const resetCursorState = () => {
        setState(null);
        show(false);
      };

      document.addEventListener('mouseover', (e) => {
        if (inGutter(e.clientX, e.clientY)) {
          show(false);
          return;
        }
        if (e.target && e.target.closest && e.target.closest('[data-cursor-off]')) {
          blocked = true;
          show(false);
          return;
        }
        blocked = false;
        setState(e.target);
        show(true);
      });
      document.addEventListener('mouseout', (e) => { if (!e.relatedTarget) resetCursorState(); });
      document.addEventListener('mouseleave', resetCursorState);
      document.addEventListener('pointerleave', resetCursorState);
      window.addEventListener('blur', resetCursorState);

      bindCursorOffFn = () => {
        document.querySelectorAll('[data-cursor-off]').forEach(el => {
          if (el._cursorOffBound) return;
          el._cursorOffBound = true;
          el.addEventListener('mouseenter', () => { blocked = true; show(false); });
          el.addEventListener('mouseleave', () => { blocked = false; show(true); });
        });
      };
      bindCursorOffFn();

      window.addEventListener('touchstart', () => {
        off = true;
        resetCursorState();
        hide.remove();
      }, { once: true, passive: true });
    },

    rebindHovers() {
      if (bindCursorOffFn) bindCursorOffFn();
    },

    refreshTarget(el) {
      if (setStateFn && el) setStateFn(el);
    },

    resetState() {
      if (!dot || !ring) return;
      dot.classList.remove('is-over', 'is-text', 'is-slim', 'on-dark');
      ring.classList.remove('is-over', 'is-text', 'is-active', 'is-slim', 'on-dark', 'has-label');
      if (label) label.textContent = '';
    }
  };
})();

/* ═══════════════════════════════════════════════════════════
   3. MAGNETIC BUTTONS
   On mousemove within MAGNET_RANGE, translate the button shell
   toward the cursor. Inner .btn-magnetic__text moves at a
   reduced factor for parallax depth. Resets on mouseleave.
   ═══════════════════════════════════════════════════════════ */
const MagneticButtons = (() => {
  if (prefersReducedMotion || !finePointer) return { init() {}, rebind() {} };

  const STRENGTH = 0.14;
  const MAX_X = 6;
  const MAX_Y = 4;
  const clamp = (v, lim) => Math.max(-lim, Math.min(lim, v));

  function bind(el) {
    if (el._magnetBound) return;
    el._magnetBound = true;

    const textEl = el.querySelector('.btn-magnetic__text');
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = null, active = false;

    const run = () => {
      cx = lerp(cx, tx, 0.14);
      cy = lerp(cy, ty, 0.14);
      el.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
      if (textEl) {
        textEl.style.transform = `translate3d(${(cx * 0.35).toFixed(2)}px, ${(cy * 0.35).toFixed(2)}px, 0)`;
      }
      if (active || Math.abs(cx) > 0.08 || Math.abs(cy) > 0.08) {
        raf = requestAnimationFrame(run);
      } else {
        el.style.transform = '';
        if (textEl) textEl.style.transform = '';
        raf = null;
      }
    };

    el.addEventListener('mouseenter', () => {
      active = true;
      if (!raf) raf = requestAnimationFrame(run);
    });

    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      tx = clamp((e.clientX - (r.left + r.width / 2)) * STRENGTH, MAX_X);
      ty = clamp((e.clientY - (r.top + r.height / 2)) * STRENGTH, MAX_Y);
    });

    el.addEventListener('mouseleave', () => {
      active = false;
      tx = 0;
      ty = 0;
      if (!raf) raf = requestAnimationFrame(run);
    });
  }

  return {
    init()   { document.querySelectorAll('.btn-magnetic').forEach(bind); },
    rebind() { document.querySelectorAll('.btn-magnetic').forEach(bind); }
  };
})();

/* ═══════════════════════════════════════════════════════════
   4. SPA ROUTER
   - Intercept internal <a> clicks
   - Trigger espresso/gold 5-panel wipe animation (wipe-in)
   - Fetch the HTML of the target page
   - Parse with DOMParser, swap <main> content
   - Update pushState, set <title>
   - Reverse wipe (wipe-out)
   - Re-initialize all observers on new content
   ═══════════════════════════════════════════════════════════ */
const Router = (() => {
  let wipeEl = null;

  function buildWipe() {
    const existing = document.querySelector('.page-wipe');
    if (existing) {
      wipeEl = existing;
      return;
    }
    const wrap = document.createElement('div');
    wrap.className = 'page-wipe';
    for (let i = 0; i < 5; i++) {
      const p = document.createElement('div');
      p.className = 'page-wipe__panel';
      wrap.appendChild(p);
    }
    const accent = document.createElement('div');
    accent.className = 'page-wipe__accent';
    document.body.appendChild(wrap);
    document.body.appendChild(accent);
    wipeEl = wrap;
  }

  function wipeIn() {
    return new Promise(resolve => {
      if (prefersReducedMotion) return resolve();
      buildWipe();
      wipeEl.classList.remove('wipe-out');
      // Force reflow
      void wipeEl.offsetHeight;
      wipeEl.classList.add('wipe-in');
      document.querySelector('.page-wipe__accent')?.classList.add('wipe-in');
      setTimeout(resolve, WIPE_DURATION);
    });
  }

  function wipeOut() {
    return new Promise(resolve => {
      if (prefersReducedMotion) return resolve();
      if (!wipeEl) return resolve();
      wipeEl.classList.remove('wipe-in');
      wipeEl.classList.add('wipe-out');
      document.querySelector('.page-wipe__accent')?.classList.remove('wipe-in');
      document.querySelector('.page-wipe__accent')?.classList.add('wipe-out');
      setTimeout(resolve, WIPE_DURATION);
    });
  }

  async function navigate(href, opts = {}) {
    const push = opts.push !== false;
    try {
      await wipeIn();

      const res  = await fetch(href);
      const html = await res.text();
      const doc  = new DOMParser().parseFromString(html, 'text/html');

      // Swap <main>
      const newMain = doc.querySelector('main');
      const curMain = document.querySelector('main');
      if (newMain && curMain) {
        curMain.innerHTML = newMain.innerHTML;
      }

      // Sync page-specific overlays outside <main> (#calculator-bar, #video-modal)
      document.querySelectorAll('#calculator-bar, #video-modal').forEach(el => el.remove());
      document.body.classList.remove('has-calc-bar');
      const newCalc = doc.querySelector('#calculator-bar');
      const newModal = doc.querySelector('#video-modal');
      if (curMain) {
        if (newModal) curMain.insertAdjacentElement('afterend', newModal.cloneNode(true));
        if (newCalc)  curMain.insertAdjacentElement('afterend', newCalc.cloneNode(true));
      }

      // Swap <title>
      document.title = doc.title || document.title;

      // Update URL
      if (push) {
        history.pushState({ href }, '', href);
      }

      // Update active nav link (desktop + mobile drawer) — strip query string when matching
      const cleanHref = href.split('?')[0].split('#')[0].split('/').pop() || 'index.html';
      document.querySelectorAll('.nav-links a, .menu__link').forEach(link => {
        link.classList.remove('is-active');
        if (link.getAttribute('href') === cleanHref) {
          link.classList.add('is-active');
        }
      });

      // Reset hover cursor state from clicked link
      Cursor.resetState();

      // Re-init all page observers on fresh content
      initPageModules();

      // Scroll to top
      window.scrollTo(0, 0);

      await wipeOut();
    } catch (err) {
      // Graceful fallback: hard navigate
      window.location.href = href;
    }
  }

  const AURELIA_PAGES = /^(?:index|treatments|results|studio|booking)\.html$/;

  function isInternal(href, anchor) {
    try {
      if (anchor && (anchor.hasAttribute('data-no-spa') || anchor.closest('.concept-bar, .ref-concept-bar'))) {
        return false;
      }
      const raw = anchor ? (anchor.getAttribute('href') || '') : String(href || '');
      if (!raw || raw === '/' || raw.startsWith('../') || raw.startsWith('#')) {
        return false;
      }
      const curUrl = new URL(window.location.href);
      const url = new URL(href, curUrl);
      if (url.origin !== curUrl.origin) return false;
      const baseDir = curUrl.pathname.replace(/[^/]*$/, '');
      if (!url.pathname.startsWith(baseDir)) return false;
      const tail = url.pathname.slice(baseDir.length);
      return AURELIA_PAGES.test(tail);
    } catch { return false; }
  }

  function bindLinks() {
    document.addEventListener('click', e => {
      const a = e.target.closest('a');
      if (!a || !a.href) return;
      if (a.target === '_blank') return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (!isInternal(a.href, a)) return;
      const href = a.getAttribute('href');
      if (href && href !== '#') { if (window.innerWidth <= 900) return;
        e.preventDefault();
        navigate(href);
      }
    });
  }

  function bindPopState() {
    window.addEventListener('popstate', e => {
      const href = e.state?.href || window.location.pathname;
      if (!isInternal(href)) {
        window.location.reload();
        return;
      }
      navigate(href, { push: false });
    });
  }

  return {
    init() {
      buildWipe();
      bindLinks();
      bindPopState();
    }
  };
})();

/* ═══════════════════════════════════════════════════════════
   5. NAVIGATION
   - Adds .is-scrolled class after 20px scroll
   - Marks active nav link based on current pathname
   ═══════════════════════════════════════════════════════════ */
function initNav() {
  const nav = document.querySelector('.site-nav');
  if (!nav) return;
  // --concept-h comes from a ResizeObserver, which reports after layout,
  // so start-up never forces a synchronous layout.
  const setConceptH = (h) => {
    const ch = Math.round(h);
    if (ch === window.__conceptH) return;
    window.__conceptH = ch;
    document.documentElement.style.setProperty('--concept-h', ch + 'px');
  };
  const syncConceptBar = () => {
    const bar = document.querySelector('.concept-bar');
    if (!bar) { setConceptH(0); return; }
    if ('ResizeObserver' in window) {
      if (!window.__conceptRO) {
        window.__conceptRO = new ResizeObserver((entries) => {
          const e = entries[entries.length - 1];
          const box = e.borderBoxSize && e.borderBoxSize[0];
          setConceptH(box ? box.blockSize : e.target.getBoundingClientRect().height);
        });
      }
      window.__conceptRO.disconnect();
      window.__conceptRO.observe(bar);
    } else {
      requestAnimationFrame(() => setConceptH(bar.getBoundingClientRect().height));
    }
  };
  syncConceptBar();
  let lastScroll = 0;
  if (!window._navInitialized) {
    if (!('ResizeObserver' in window)) window.addEventListener('resize', syncConceptBar, { passive: true });
    window.addEventListener('scroll', () => {
      const menu = document.getElementById('mobile-menu');
      if (menu && menu.dataset.open === 'true') return;
      const currentScroll = window.pageYOffset;
      nav.classList.toggle('is-scrolled', currentScroll > 20);
      if (performance.now() < (window.__suppressNavHideUntil || 0)) {
        nav.classList.remove('is-hidden');
      } else {
        if (currentScroll <= 0) { nav.classList.remove('is-hidden'); }
        else if (currentScroll > lastScroll && currentScroll > 100) { nav.classList.add('is-hidden'); }
        else if (currentScroll < lastScroll) { nav.classList.remove('is-hidden'); }
      }
      lastScroll = currentScroll;
    }, { passive: true });
    window._navInitialized = true;
  }
}

/* ═══════════════════════════════════════════════════════════
   6. SCROLL REVEALS — Kinetic Typography + Fade-ups
   Elements with [data-reveal="words"] get each word wrapped
   in .reveal-mask > .reveal-word with staggered delays.
   Elements with .fade-up / .scale-up get IntersectionObserver.
   ═══════════════════════════════════════════════════════════ */
function initScrollReveals() {
  if (prefersReducedMotion) {
    // Instantly reveal everything
    document.querySelectorAll(
      '.reveal-word, .reveal-char, .fade-up, .fade-in, .scale-up, [data-reveal]'
    ).forEach(el => el.classList.add('is-revealed'));
    return;
  }

  /* ── Kinetic Typography (W1-06: preserve <br> tags so adjacent words never glue together) ── */
  document.querySelectorAll('[data-reveal="words"]').forEach(el => {
    if (el._revealBound) return;
    el._revealBound = true;

    const lines = el.innerHTML.split(/<br\s*\/?>/i);
    let idx = 0;
    el.innerHTML = lines.map(line => {
      const tmp = document.createElement('div');
      tmp.innerHTML = line;
      const words = tmp.textContent.trim().split(/\s+/).filter(Boolean);
      return words.map(w => {
        const delay = idx++ * STAGGER_WORD;
        return `<span class="reveal-mask" style="display:inline-block;overflow:hidden;vertical-align:bottom;">` +
               `<span class="reveal-word" style="transition-delay:${delay}ms">${w}</span>` +
               `</span>`;
      }).join(' ');
    }).join('<br/>');
  });

  document.querySelectorAll('[data-reveal="chars"]').forEach(el => {
    if (el._revealBound) return;
    el._revealBound = true;

    const text = el.textContent.trim();
    el.innerHTML = [...text].map((ch, i) => {
      if (ch === ' ') return ' ';
      return `<span class="reveal-mask" style="display:inline-block;overflow:hidden;vertical-align:bottom;">` +
             `<span class="reveal-char" style="transition-delay:${i * STAGGER_CHAR}ms">${ch}</span>` +
             `</span>`;
    }).join('');
  });

  /* ── Auto-stagger: children inside [data-stagger] ── */
  document.querySelectorAll('[data-stagger]').forEach(parent => {
    const base   = parseInt(parent.dataset.stagger) || 80;
    const rawTarget = parent.dataset.staggerTarget;
    // Use Array.from(children) for default case — avoids invalid '> *' selector
    const children = rawTarget
      ? Array.from(parent.querySelectorAll(rawTarget))
      : Array.from(parent.children);

    children.forEach((child, i) => {
      // Only add reveal class if not already animated
      if (!child.classList.contains('fade-up') &&
          !child.classList.contains('fade-in') &&
          !child.classList.contains('scale-up') &&
          !child.dataset.reveal) {
        child.classList.add('fade-up');
      }
      // Only set delay if not already defined inline
      if (!child.style.transitionDelay) {
        child.style.transitionDelay = `${i * base}ms`;
      }
    });
  });

  /* ── IntersectionObserver ── */
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      // Reveal words/chars inside
      el.querySelectorAll('.reveal-word, .reveal-char').forEach(s => {
        s.classList.add('is-revealed');
      });
      // Reveal the element itself
      el.classList.add('is-revealed');
      io.unobserve(el);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -56px 0px' });

  document.querySelectorAll(
    '[data-reveal], .fade-up, .fade-in, .scale-up'
  ).forEach(el => io.observe(el));
}

/* ═══════════════════════════════════════════════════════════
   7. MARQUEE
   Duplicates the .marquee-track so the marquee loops
   seamlessly without a visible reset jump.
   ═══════════════════════════════════════════════════════════ */
function initMarquee() {
  const inner = document.querySelector('.marquee-inner');
  if (!inner) return;
  // Already duplicated on previous init
  if (inner.children.length > 1) return;
  const track = inner.querySelector('.marquee-track');
  if (!track) return;
  const clone = track.cloneNode(true);
  inner.appendChild(clone);
}

/* ═══════════════════════════════════════════════════════════
   8. TREATMENT CALCULATOR (W1-04: URL ?plan= handoff to booking.html)
   ═══════════════════════════════════════════════════════════ */
const AURELIA_CATALOG = {
  design:         { code: '01', slug: 'design',         name: 'Digital Smile Design',          price: 3500,  weeks: 1,  visits: 1, goal: 'design',   scope: 'Golden-ratio facial mapping, 3D smile preview rendering, and wax mock-up trial fitting.' },
  whitening:      { code: '02', slug: 'whitening',      name: 'Holistic Whitening Experience', price: 5000,  weeks: 3,  visits: 6, goal: 'brighter', scope: 'Six bio-compatible whitening sessions with nano-hydroxyapatite enamel remineralization.' },
  veneers:        { code: '03', slug: 'veneers',        name: 'Mastercrafted Veneers',         price: 28000, weeks: 3,  visits: 2, goal: 'veneers',  scope: 'Full set of 10 hand-layered 0.3mm feldspathic porcelain veneers fired in our in-house lab.' },
  reconstruction: { code: '04', slug: 'reconstruction', name: 'Full-Mouth Reconstruction',     price: 60000, weeks: 12, visits: 6, goal: 'full',     scope: 'Complete occlusal and aesthetic re-engineering over a 90-day private Atelier program.' }
};

function summarizeAureliaTimeline(items) {
  if (!items || !items.length) return '';
  const totalWeeks = items.reduce((s, it) => s + (it.weeks || 1), 0);
  const totalVisits = items.reduce((s, it) => s + (it.visits || 1), 0);
  return `Est. ${totalWeeks} ${totalWeeks === 1 ? 'week' : 'weeks'} · ${totalVisits} ${totalVisits === 1 ? 'visit' : 'visits'}`;
}

function getActiveAureliaPlanItems() {
  const selectedCards = Array.from(document.querySelectorAll('.treatment-card.is-selected'));
  if (selectedCards.length) {
    return selectedCards.map(c => AURELIA_CATALOG[c.dataset.slug]).filter(Boolean);
  }
  const param = new URLSearchParams(window.location.search).get('plan');
  if (param) {
    const parsed = param.split(',').map(s => AURELIA_CATALOG[s.trim().toLowerCase()]).filter(Boolean);
    if (parsed.length) return parsed;
  }
  return Object.values(AURELIA_CATALOG);
}

function buildAureliaPrintSheet() {
  const items = getActiveAureliaPlanItems();
  const total = items.reduce((s, it) => s + it.price, 0);
  const timeline = summarizeAureliaTimeline(items);
  const first = (document.getElementById('first-name')?.value || '').trim();
  const last  = (document.getElementById('last-name')?.value || '').trim();
  const preparedFor = (first || last) ? `${first} ${last}`.trim() : 'Private Consultation Guest';
  const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const isCustomSelection = document.querySelectorAll('.treatment-card.is-selected').length > 0 || !!new URLSearchParams(window.location.search).get('plan');

  let sheet = document.getElementById('aurelia-print-sheet');
  if (!sheet) {
    sheet = document.createElement('section');
    sheet.id = 'aurelia-print-sheet';
    sheet.className = 'aurelia-print-sheet';
    sheet.setAttribute('aria-hidden', 'true');
    document.body.appendChild(sheet);
  }

  const rows = items.map(it => `
    <tr>
      <td class="ps-code">${it.code}</td>
      <td>
        <div class="ps-name">${it.name}</div>
        <div class="ps-scope">${it.scope}</div>
      </td>
      <td class="ps-sched">${it.weeks} ${it.weeks === 1 ? 'week' : 'weeks'}<br/><span>${it.visits} ${it.visits === 1 ? 'visit' : 'visits'}</span></td>
      <td class="ps-fee">$${it.price.toLocaleString('en-US')}</td>
    </tr>
  `).join('');

  sheet.innerHTML = `
    <header class="ps-head">
      <div>
        <div class="ps-brand">AURELIA</div>
        <div class="ps-sub">Smile Atelier &middot; Beverly Hills, California</div>
      </div>
      <div class="ps-meta">
        <div class="ps-doc-title">${isCustomSelection ? 'Selected Treatment Plan' : 'Atelier Protocol Overview'}</div>
        <div class="ps-doc-date">Prepared ${dateStr}</div>
      </div>
    </header>
    <div class="ps-rule"></div>
    <div class="ps-client-row">
      <div><span class="ps-lbl">Prepared for</span><strong>${preparedFor.replace(/[<>&"]/g, '')}</strong></div>
      <div><span class="ps-lbl">Selected Protocols</span><strong>${items.length} of 4</strong></div>
      <div><span class="ps-lbl">Estimated Schedule</span><strong>${timeline}</strong></div>
    </div>
    <table class="ps-table">
      <thead>
        <tr>
          <th style="width:42px;">No.</th>
          <th>Protocol &amp; Clinical Scope</th>
          <th style="width:110px;">Timeline</th>
          <th style="width:110px;text-align:right;">Sample Fee</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="ps-total-box">
      <div>
        <div class="ps-total-kicker">Estimated Atelier Investment</div>
        <div class="ps-total-note">${timeline} &middot; Written treatment sequence confirmed after 3D facial &amp; intraoral scan.</div>
      </div>
      <div class="ps-total-val">$${total.toLocaleString('en-US')}</div>
    </div>
    <div class="ps-steps">
      <div class="ps-step"><span>01</span><strong>Private Consultation</strong><p>90-minute facial analysis, 3D scan, and natural-light shade calibration.</p></div>
      <div class="ps-step"><span>02</span><strong>Digital Smile Design</strong><p>Photorealistic preview and wax mock-up approved before preparation.</p></div>
      <div class="ps-step"><span>03</span><strong>In-House Ceramics Lab</strong><p>Hand-layered 0.3mm porcelain fired at 960&deg;C within &plusmn;1&deg;C tolerance.</p></div>
    </div>
    <footer class="ps-foot">
      <span>Aurelia Smile Atelier &middot; Beverly Hills, CA &middot; Mon&ndash;Thu 9:00 AM&ndash;6:00 PM &middot; Fri 9:00 AM&ndash;4:00 PM</span>
      <span>Fictional studio concept &amp; sample pricing &mdash; not a medical quote.</span>
    </footer>
  `;
}

window.printAureliaPlan = function () {
  buildAureliaPrintSheet();
  window.print();
};

if (!window._aureliaPrintBound) {
  window._aureliaPrintBound = true;
  window.addEventListener('beforeprint', buildAureliaPrintSheet);
}

function initCalculator() {
  const cards = document.querySelectorAll('.treatment-card');
  const bar   = document.querySelector('.calculator-bar');
  const amountEl = document.querySelector('.calculator-bar__amount');
  const ctaLink  = document.querySelector('.calculator-bar__cta');
  const finLink  = document.getElementById('calc-financing-cta');

  if (!cards.length || !bar || !amountEl) return;

  let currentTotal = 0;
  let animRafId    = null;

  function easeOutQuart(t) { return 1 - Math.pow(1 - t, 4); }
  function formatCurrency(n) { return '$' + n.toLocaleString('en-US'); }

  function animateTo(from, to) {
    if (animRafId) cancelAnimationFrame(animRafId);
    const startTime = performance.now();
    function tick(now) {
      const elapsed  = Math.max(0, now - startTime);
      const progress = Math.min(elapsed / CALC_DURATION, 1);
      const value    = Math.round(from + (to - from) * easeOutQuart(progress));
      amountEl.textContent = formatCurrency(value);
      if (progress < 1) {
        animRafId = requestAnimationFrame(tick);
      } else {
        currentTotal = to;
      }
    }
    animRafId = requestAnimationFrame(tick);
  }

  function recalculate(instant = false) {
    let total = 0;
    const slugs = [];
    const chosenItems = [];
    cards.forEach(card => {
      if (card.classList.contains('is-selected')) {
        total += Number(card.dataset.price || 0);
        if (card.dataset.slug) {
          slugs.push(card.dataset.slug);
          if (AURELIA_CATALOG[card.dataset.slug]) chosenItems.push(AURELIA_CATALOG[card.dataset.slug]);
        }
      }
    });
    const scheduleMeta = document.getElementById('calc-schedule-meta');
    if (scheduleMeta) {
      scheduleMeta.textContent = chosenItems.length
        ? summarizeAureliaTimeline(chosenItems)
        : 'Select protocols above to see duration & visits';
    }
    const nextHref = slugs.length ? `booking.html?plan=${slugs.join(',')}` : 'booking.html';
    if (ctaLink) ctaLink.setAttribute('href', nextHref);
    if (finLink) finLink.setAttribute('href', nextHref);

    const oldTotal = currentTotal;
    const isVisible = total > 0;
    bar.classList.toggle('is-visible', isVisible);
    document.body.classList.toggle('has-calc-bar', isVisible);
    if (instant) {
      currentTotal = total;
      amountEl.textContent = formatCurrency(total);
    } else if (total !== oldTotal) {
      animateTo(oldTotal, total);
    }
  }

  // Restore selections if returning via ?plan=... (Change selection / Back)
  const initialPlan = new URLSearchParams(window.location.search).get('plan');
  if (initialPlan) {
    const wanted = new Set(initialPlan.split(',').map(s => s.trim().toLowerCase()));
    cards.forEach(card => {
      if (card.dataset.slug && wanted.has(card.dataset.slug)) {
        card.classList.add('is-selected');
        card.setAttribute('aria-checked', 'true');
      }
    });
    recalculate(true);
  }

  cards.forEach(card => {
    const toggle = () => {
      card.classList.toggle('is-selected');
      card.setAttribute('aria-checked', String(card.classList.contains('is-selected')));
      Cursor.refreshTarget(card);
      recalculate();
    };
    card.addEventListener('click', toggle);
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });
}

/* ═══════════════════════════════════════════════════════════
   8b. LUXURY CUSTOM SELECT DROPDOWNS
   Replaces native <select> with fully custom, cursor-clean
   accessible dropdown components.
   ═══════════════════════════════════════════════════════════ */
function initLuxurySelects() {
  document.querySelectorAll('.luxury-select-wrap').forEach(wrap => {
    const trigger  = wrap.querySelector('.luxury-select-trigger');
    const dropdown = wrap.querySelector('.luxury-select-dropdown');
    const options  = wrap.querySelectorAll('.luxury-select-option');
    const hidden   = wrap.querySelector('select.luxury-select-hidden');
    if (!trigger || !dropdown) return;

    let isOpen = false;
    let focusedIdx = -1;

    function openDropdown() {
      isOpen = true;
      trigger.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      dropdown.classList.add('is-open');
      focusedIdx = -1;
    }

    function closeDropdown() {
      isOpen = false;
      trigger.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
      dropdown.classList.remove('is-open');
      options.forEach(o => o.classList.remove('is-focused'));
    }

    function selectOption(opt) {
      const value = opt.dataset.value;
      const label = opt.textContent;
      trigger.querySelector('.luxury-select-trigger__text').textContent = label;
      trigger.classList.add('has-value');
      if (hidden) hidden.value = value;
      options.forEach(o => {
        o.classList.remove('is-selected');
        o.setAttribute('aria-selected', 'false');
      });
      opt.classList.add('is-selected');
      opt.setAttribute('aria-selected', 'true');
      closeDropdown();
    }

    trigger.addEventListener('click', e => {
      e.stopPropagation();
      isOpen ? closeDropdown() : openDropdown();
    });

    options.forEach((opt, i) => {
      opt.addEventListener('click', e => {
        e.stopPropagation();
        selectOption(opt);
      });
      opt.addEventListener('mouseenter', () => {
        options.forEach(o => o.classList.remove('is-focused'));
        opt.classList.add('is-focused');
        focusedIdx = i;
      });
      opt.addEventListener('mouseleave', () => {
        opt.classList.remove('is-focused');
      });
    });

    trigger.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        isOpen ? closeDropdown() : openDropdown();
      } else if (e.key === 'Escape') {
        closeDropdown();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!isOpen) openDropdown();
        focusedIdx = Math.min(focusedIdx + 1, options.length - 1);
        options.forEach(o => o.classList.remove('is-focused'));
        if (options[focusedIdx]) options[focusedIdx].classList.add('is-focused');
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        focusedIdx = Math.max(focusedIdx - 1, 0);
        options.forEach(o => o.classList.remove('is-focused'));
        if (options[focusedIdx]) options[focusedIdx].classList.add('is-focused');
      } else if (e.key === 'Tab') {
        closeDropdown();
      }
    });

    document.addEventListener('click', e => {
      if (!wrap.contains(e.target)) closeDropdown();
    });
  });
}

/* ═══════════════════════════════════════════════════════════
   9. MULTI-STEP BOOKING FORM
   State machine: step 1 → 2 → 3 with slide transitions.
   Progress indicators animate in sync.
   ═══════════════════════════════════════════════════════════ */
function initBookingForm() {
  const form = document.querySelector('#booking-form');
  if (!form) return;

  const panels   = form.querySelectorAll('.form-panel');
  const dots     = document.querySelectorAll('.progress-step__dot');
  const labels   = document.querySelectorAll('.progress-step');
  const fills    = document.querySelectorAll('.progress-line__fill');
  const btnNext  = form.querySelectorAll('[data-form-next]');
  const btnBack  = form.querySelectorAll('[data-form-back]');
  const goalChips = form.querySelectorAll('.goal-chip');

  let currentStep = 0; // 0-indexed

  function goTo(step, direction = 'forward') {
    if (step < 0 || step >= panels.length) return;

    const prev = currentStep;
    currentStep = step;

    // Animate out old panel
    panels[prev].classList.remove('is-active');
    panels[prev].classList.add(direction === 'forward' ? 'is-exiting-left' : 'is-exiting-right');

    setTimeout(() => {
      panels[prev].classList.remove('is-exiting-left', 'is-exiting-right');
    }, 450);

    // Slide in new panel
    panels[step].style.transform = direction === 'forward' ? 'translateX(60px)' : 'translateX(-60px)';
    // force reflow
    void panels[step].offsetHeight;
    panels[step].classList.add('is-active');
    panels[step].style.transform = '';

    updateProgress(step);
  }

  function updateProgress(step) {
    dots.forEach((dot, i) => {
      dot.classList.remove('is-active', 'is-done');
      if (i < step)  dot.classList.add('is-done');
      if (i === step) dot.classList.add('is-active');
    });

    labels.forEach((lbl, i) => {
      lbl.classList.toggle('is-active', i === step);
    });

    fills.forEach((fill, i) => {
      fill.style.width = i < step ? '100%' : '0%';
    });
  }

  btnNext.forEach(btn => {
    btn.addEventListener('click', () => {
      if (validate(currentStep)) goTo(currentStep + 1, 'forward');
    });
  });

  btnBack.forEach(btn => {
    btn.addEventListener('click', () => {
      goTo(currentStep - 1, 'backward');
    });
  });

  // Goal chips toggle
  goalChips.forEach(chip => {
    chip.addEventListener('click', () => {
      chip.classList.toggle('is-selected');
      // Check icon SVG
      const icon = chip.querySelector('.goal-chip__icon');
      if (icon) {
        if (chip.classList.contains('is-selected')) {
          icon.innerHTML = `<svg width="12" height="9" viewBox="0 0 12 9" fill="none">
            <path d="M1 4l3.5 3.5L11 1" stroke="#FDFCF8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>`;
        } else {
          icon.innerHTML = '';
        }
      }
    });
  });

  function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    
    // trigger reflow
    void toast.offsetHeight;
    toast.classList.add('is-visible');

    setTimeout(() => {
      toast.classList.remove('is-visible');
      toast.addEventListener('transitionend', () => toast.remove());
    }, 4000);
  }

  // Basic validation
  function validate(step) {
    const panel = panels[step];
    if (!panel) return true;
    let valid = true;

    if (step === 0) {
      const emailInput = panel.querySelector('input[type="email"]');
      const textInputs = panel.querySelectorAll('input[type="text"]');
      
      let allFilled = true;
      textInputs.forEach(input => {
        if (!input.value.trim()) allFilled = false;
      });
      if (emailInput && !emailInput.value.trim()) allFilled = false;
      
      if (!allFilled) {
        showToast("Please complete all required fields.");
        valid = false;
      } else if (emailInput) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailInput.value.trim())) {
          showToast("Please enter a valid email address.");
          valid = false;
        }
      }
    }

    if (!valid) {
      panel.querySelectorAll('input, select').forEach(input => {
        if (!input.value.trim()) {
          input.style.borderColor = '#c0392b';
          input.style.boxShadow   = '0 0 0 3px rgba(192,57,43,0.15)';
          setTimeout(() => {
            input.style.borderColor = '';
            input.style.boxShadow   = '';
          }, 2400);
        }
      });
    }

    return valid;
  }

  // Intercept form submission
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (validate(currentStep)) {
      const formPanels = document.querySelector('.form-panels');
      const formSuccess = document.getElementById('form-success');
      if (formPanels) formPanels.style.display = 'none';
      if (formSuccess) formSuccess.style.display = 'block';
    }
  });

  // Init first panel
  if (panels.length) {
    panels[0].classList.add('is-active');
    updateProgress(0);
  }

  // W1-04: Hydrate carried-over plan from ?plan=design,whitening
  const planParam = new URLSearchParams(window.location.search).get('plan');
  const items = planParam
    ? planParam.split(',').map(s => AURELIA_CATALOG[s.trim().toLowerCase()]).filter(Boolean)
    : [];
  const planBox     = document.getElementById('selected-plan-box');
  const planReview  = document.getElementById('selected-plan-review');
  const planSuccess = document.getElementById('selected-plan-success');

  if (items.length) {
    const total = items.reduce((sum, it) => sum + it.price, 0);
    const totalFmt = '$' + total.toLocaleString('en-US');
    const timelineStr = summarizeAureliaTimeline(items);
    const slugsStr = items.map(it => it.slug).join(',');
    const rowsHtml = items.map(it =>
      `<li class="plan-summary-card__row"><span>${it.name}</span><strong>$${it.price.toLocaleString('en-US')}</strong></li>`
    ).join('');
    const cardHtml = (showEdit) => `
      <div class="plan-summary-card__head">
        <div>
          <span class="plan-summary-card__title">Your plan</span>
          <div style="font-size:12.5px;color:#57504A;margin-top:2px;">${timelineStr}</div>
        </div>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <button type="button" class="plan-print-btn" style="min-height:36px;padding:5px 13px;font-size:12px;" onclick="window.printAureliaPlan()">Print plan</button>
          ${showEdit ? `<a class="plan-summary-card__edit" href="treatments.html?plan=${encodeURIComponent(slugsStr)}">Change selection</a>` : ''}
        </div>
      </div>
      <ul class="plan-summary-card__list">${rowsHtml}</ul>
      <div class="plan-summary-card__total"><span>Estimated total</span><span>${totalFmt}</span></div>
    `;
    if (planBox)     { planBox.innerHTML = cardHtml(true);  planBox.hidden = false; }
    if (planReview)  { planReview.innerHTML = cardHtml(true); planReview.hidden = false; }
    if (planSuccess) { planSuccess.innerHTML = cardHtml(false); planSuccess.hidden = false; }

    // Pre-check matching goals on Step 2
    const goalSet = new Set(items.map(it => it.goal));
    goalChips.forEach(chip => {
      if (goalSet.has(chip.dataset.goal) && !chip.classList.contains('is-selected')) {
        chip.classList.add('is-selected');
        chip.setAttribute('aria-checked', 'true');
        const icon = chip.querySelector('.goal-chip__icon');
        if (icon) {
          icon.innerHTML = `<svg width="12" height="9" viewBox="0 0 12 9" fill="none"><path d="M1 4l3.5 3.5L11 1" stroke="#FDFCF8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
        }
      }
    });

    // Pre-select matching Investment Range on Step 3
    let budgetVal = '3500-10000';
    if (total >= 60000) budgetVal = '60000+';
    else if (total >= 30000) budgetVal = '30000-60000';
    else if (total >= 10000) budgetVal = '10000-30000';
    const budgetWrap = form.querySelector('.luxury-select-wrap[data-select-name="budget"]');
    if (budgetWrap) {
      const opt = budgetWrap.querySelector(`.luxury-select-option[data-value="${budgetVal}"]`);
      const triggerText = budgetWrap.querySelector('.luxury-select-trigger__text');
      const triggerBtn  = budgetWrap.querySelector('.luxury-select-trigger');
      const hiddenSel   = budgetWrap.querySelector('select.luxury-select-hidden');
      if (opt && triggerText && triggerBtn) {
        triggerText.textContent = opt.textContent;
        triggerBtn.classList.add('has-value');
        if (hiddenSel) hiddenSel.value = budgetVal;
        budgetWrap.querySelectorAll('.luxury-select-option').forEach(o => {
          const isMatch = o === opt;
          o.classList.toggle('is-selected', isMatch);
          o.setAttribute('aria-selected', String(isMatch));
        });
      }
    }
  }
}

/* ═══════════════════════════════════════════════════════════
   11. VIDEO MODAL
   Triggers on any [data-modal-trigger] click.
   Opens .modal-backdrop with frosted glass.
   Closes on backdrop click or .modal-close button.
   ═══════════════════════════════════════════════════════════ */
function initModal() {
  const backdrop = document.querySelector('.modal-backdrop');
  if (!backdrop) return;

  const closeBtn = backdrop.querySelector('.modal-close');
  const triggers = document.querySelectorAll('[data-modal-trigger]');

  function open() {
    backdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    // Autoplay any video inside the modal
    backdrop.querySelectorAll('video').forEach(v => {
      v.play().catch(e => console.warn('Autoplay prevented:', e));
    });
    // Restore iframe src
    backdrop.querySelectorAll('iframe').forEach(f => {
      f.src = f._cachedSrc || f.src;
    });
  }

  function close() {
    backdrop.classList.remove('is-open');
    document.body.style.overflow = '';
    // Pause any video inside
    backdrop.querySelectorAll('video').forEach(v => v.pause());
    // Remove src from iframe to stop playback
    backdrop.querySelectorAll('iframe').forEach(f => {
      f._cachedSrc = f.cachedSrc || f.src;
      f.src = '';
    });
  }

  triggers.forEach(t => t.addEventListener('click', open));
  closeBtn && closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', e => {
    if (e.target === backdrop) close();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') close();
  });
}

/* ═══════════════════════════════════════════════════════════
   11. STICKY SCROLL — Studio page
   The left .sticky-col has position:sticky via CSS.
   This module adds a subtle parallax fade to right-column
   items as they scroll into view, making them feel cinematic.
   ═══════════════════════════════════════════════════════════ */
function initStickyScroll() {
  const section = document.querySelector('.sticky-scroll-section');
  if (!section || prefersReducedMotion) return;

  const scrollItems = section.querySelectorAll('.scroll-item');
  if (!scrollItems.length) return;

  const isMobile = window.innerWidth <= 900;
  if (isMobile) {
    scrollItems.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(18px)';
      el.style.transition = 'opacity 0.55s ease, transform 0.55s ease';
    });
    const mobileIo = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'none';
        mobileIo.unobserve(entry.target);
      });
    }, { threshold: 0.08 });
    scrollItems.forEach(el => mobileIo.observe(el));
    return;
  }

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      entry.target.style.opacity    = entry.isIntersecting ? '1' : '0.4';
      entry.target.style.transform  = entry.isIntersecting
        ? 'translateY(0) scale(1)'
        : 'translateY(20px) scale(0.98)';
      entry.target.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    });
  }, { threshold: 0.15 });

  scrollItems.forEach(el => io.observe(el));
}

/* ═══════════════════════════════════════════════════════════
   12. LUXURY MOBILE MENU DRAWER (Ported from Agoura Hills)
   - Locks background page scroll via position:fixed + savedScrollY
   - Allows internal drawer scrolling on short/landscape screens
   - Focus trap + Escape + desktop-resize close + SPA nav safe
   ═══════════════════════════════════════════════════════════ */
function initMobileMenu() {
  const menu     = document.getElementById('mobile-menu');
  const openBtn  = document.getElementById('mobile-menu-btn');
  const closeBtn = document.getElementById('mobile-close');
  if (!menu || !openBtn || !closeBtn) return;
  if (menu._menuBound) return;
  menu._menuBound = true;

  let lastFocus = null;
  let savedScrollY = 0;

  menu.inert = menu.dataset.open !== 'true';

  const setOpen = (state, opts = {}) => {
    const next = Boolean(state);
    const wasOpen = menu.dataset.open === 'true';
    if (next === wasOpen && !opts.force) return;

    menu.dataset.open = String(next);
    menu.setAttribute('aria-hidden', String(!next));
    menu.inert = !next;
    openBtn.classList.toggle('is-open', next);
    openBtn.setAttribute('aria-expanded', String(next));
    openBtn.setAttribute('aria-label', next ? 'Close menu' : 'Open menu');

    if (next) {
      savedScrollY = window.scrollY || window.pageYOffset || 0;
      document.documentElement.classList.add('menu-open');
      document.body.style.position = 'fixed';
      document.body.style.top = `-${savedScrollY}px`;
      document.body.style.left = '0';
      document.body.style.right = '0';
      document.body.style.width = '100%';
      document.body.style.overflow = 'hidden';
      menu.scrollTop = 0;
      lastFocus = document.activeElement;
      window.setTimeout(() => closeBtn.focus(), 60);
    } else {
      window.__suppressNavHideUntil = performance.now() + 260;
      document.documentElement.classList.remove('menu-open');
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.left = '';
      document.body.style.right = '';
      document.body.style.width = '';
      document.body.style.overflow = '';
      if (!opts.skipRestore) {
        window.scrollTo({ top: savedScrollY, behavior: 'instant' });
      }
      const navEl = document.querySelector('.site-nav');
      if (navEl) {
        navEl.classList.remove('is-hidden');
        navEl.classList.toggle('is-scrolled', (opts.skipRestore ? 0 : savedScrollY) > 20);
      }
      if (!opts.skipFocus && lastFocus) {
        lastFocus.focus();
      }
    }
  };

  openBtn.addEventListener('click', () => setOpen(menu.dataset.open !== 'true'));
  closeBtn.addEventListener('click', () => setOpen(false));

  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      setOpen(false, { skipFocus: true, skipRestore: true });
    });
  });

  document.addEventListener('touchmove', (e) => {
    if (menu.dataset.open !== 'true') return;
    if (!menu.contains(e.target) || menu.scrollHeight <= menu.clientHeight) {
      e.preventDefault();
    }
  }, { passive: false });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.dataset.open === 'true') setOpen(false);
  });

  menu.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || menu.dataset.open !== 'true') return;
    const focusables = menu.querySelectorAll('a[href], button');
    if (!focusables.length) return;
    const first = focusables[0];
    const lastEl = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      lastEl.focus();
    } else if (!e.shiftKey && document.activeElement === lastEl) {
      e.preventDefault();
      first.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 900 && menu.dataset.open === 'true') {
      setOpen(false, { skipFocus: true });
    }
  }, { passive: true });
}

/* ═══════════════════════════════════════════════════════════
   13. INIT ORCHESTRATOR
   Runs all modules. Called on DOMContentLoaded and after
   every SPA navigation to re-wire the new DOM content.
   ═══════════════════════════════════════════════════════════ */
function initBeforeAfterSliders() {
  const cards = document.querySelectorAll('.ba-card');
  if (!cards.length) return;

  function setBaPos(card, pct) {
    const v = Math.max(0, Math.min(100, Math.round(pct)));
    const after = card.querySelector('.ba-after');
    const div = card.querySelector('.ba-divider');
    const range = card.querySelector('.js-ba-range');
    if (after) after.style.clipPath = 'inset(0 0 0 ' + v + '%)';
    if (div) div.style.left = v + '%';
    if (range && Number(range.value) !== v) range.value = String(v);
  }

  cards.forEach((card) => {
    if (card._baBound) return;
    card._baBound = true;

    const range = card.querySelector('.js-ba-range');
    const stage = card.querySelector('.ba-stage');
    if (range) {
      range.min = '0';
      range.max = '100';
      range.addEventListener('input', () => setBaPos(card, Number(range.value)));
      range.addEventListener('change', () => setBaPos(card, Number(range.value)));
    }
    if (!stage) return;

    stage.style.cursor = 'ew-resize';
    stage.style.touchAction = 'none';
    let dragging = false;

    const updateFromClientX = (clientX) => {
      const rect = stage.getBoundingClientRect();
      if (!rect.width) return;
      setBaPos(card, ((clientX - rect.left) / rect.width) * 100);
    };

    stage.addEventListener('pointerdown', (ev) => {
      dragging = true;
      try { stage.setPointerCapture(ev.pointerId); } catch (_) {}
      updateFromClientX(ev.clientX);
    });
    stage.addEventListener('pointermove', (ev) => {
      if (dragging) updateFromClientX(ev.clientX);
    });
    const stop = () => { dragging = false; };
    stage.addEventListener('pointerup', stop);
    stage.addEventListener('pointercancel', stop);
  });
}

function initPageModules() {
  initNoise();
  initNav();
  initScrollReveals();
  initMarquee();
  initCalculator();
  initBeforeAfterSliders();
  initLuxurySelects();
  initBookingForm();
  initModal();
  initStickyScroll();
  initMobileMenu();
  MagneticButtons.rebind();
  Cursor.rebindHovers();
  initTouchEffects();
}

/* ═══════════════════════════════════════════════════════════
   14. TOUCH EFFECTS
   On pointer:coarse (mobile/tablet) devices, the native
   :hover state "sticks" after a tap. This module adds
   .is-touched instantly on touchstart and removes it after
   a 1.5 s timeout (reset on new touch).

   CSS pattern — combine hover and touch state:
     .card:hover, .card.is-touched { ... }
   ═══════════════════════════════════════════════════════════ */
function initTouchEffects() {
  if (window._touchEffectsBound) return;
  window._touchEffectsBound = true;
  // Only run on real touch devices — skip desktop
  if (!window.matchMedia('(pointer: coarse)').matches) return;

  const TOUCH_SELECTORS = [
    '.treatment-card',
    '.gallery-item',
    '.goal-chip',
    '.info-card',
    '.btn-primary',
    '.btn-ghost',
    '.btn-gold',
    '.nav-cta',
    '.luxury-select-trigger',
    '.luxury-select-option',
    '[data-touch]',
  ].join(', ');

  // Map: element → timeout id
  const timers = new WeakMap();

  function applyTouch(el) {
    // Clear existing timer
    if (timers.has(el)) clearTimeout(timers.get(el));

    el.classList.add('is-touched');

    const id = setTimeout(() => {
      el.classList.remove('is-touched');
      timers.delete(el);
    }, 1500);

    timers.set(el, id);
  }

  // Use event delegation on document — catches dynamically added elements
  document.addEventListener('touchstart', e => {
    const target = e.target.closest(TOUCH_SELECTORS);
    if (target) applyTouch(target);
  }, { passive: true });

  // Also remove on touchend for quick taps (feels crisper)
  document.addEventListener('touchend', e => {
    // Only clear immediately if it's a very quick tap (< 200ms)
    const target = e.target.closest(TOUCH_SELECTORS);
    if (!target) return;
    // Let the timeout handle cleanup — don't force-remove here
    // so ripple/lift effects stay visible long enough to feel good
  }, { passive: true });
}

/* ── BOOTSTRAP ──────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  // Global singletons (only once)
  Cursor.init();
  Router.init();

  // Page-specific modules (re-run on SPA nav)
  initPageModules();
});
