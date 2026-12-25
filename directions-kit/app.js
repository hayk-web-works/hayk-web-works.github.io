(function () {
  'use strict';

  const STD_SVGS = [
    `<svg viewBox="0 0 280 120" class="arch-svg" role="img" aria-label="Viewport scale grid schematic">
      <rect x="4" y="4" width="272" height="112" rx="8" fill="var(--surface-2)" stroke="var(--border)"/>
      <path d="M14 22 V12 H24 M256 12 H266 V22 M14 98 V108 H24 M256 108 H266 V98" fill="none" stroke="var(--accent)" stroke-width="1.2"/>
      <rect x="30" y="24" width="132" height="72" rx="6" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.3"/>
      <rect x="40" y="38" width="52" height="44" rx="4" fill="var(--accent-soft)" stroke="var(--accent)"/>
      <rect x="100" y="38" width="52" height="18" rx="4" fill="var(--surface-2)" stroke="var(--border-strong)"/>
      <rect x="100" y="64" width="52" height="18" rx="4" fill="var(--surface-2)" stroke="var(--border-strong)"/>
      <line x1="166" y1="60" x2="196" y2="60" stroke="var(--accent)" stroke-dasharray="3 2"/>
      <rect x="200" y="26" width="46" height="68" rx="7" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.4"/>
      <rect x="208" y="38" width="30" height="20" rx="3" fill="var(--accent-soft)" stroke="var(--accent)"/>
      <rect x="208" y="64" width="30" height="10" rx="3" fill="var(--surface-2)" stroke="var(--border-strong)"/>
      <rect x="208" y="78" width="30" height="8" rx="3" fill="var(--surface-2)" stroke="var(--border-strong)"/>
    </svg>`,
    `<svg viewBox="0 0 280 120" class="arch-svg" role="img" aria-label="Modular geometry token schematic">
      <rect x="4" y="4" width="272" height="112" rx="8" fill="var(--surface-2)" stroke="var(--border)"/>
      <path d="M14 22 V12 H24 M256 12 H266 V22 M14 98 V108 H24 M256 108 H266 V98" fill="none" stroke="var(--accent)" stroke-width="1.2"/>
      <circle cx="140" cy="60" r="38" fill="none" stroke="var(--border-strong)" stroke-dasharray="4 4"/>
      <circle cx="140" cy="60" r="22" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.4"/>
      <line x1="40" y1="60" x2="240" y2="60" stroke="var(--border-strong)" stroke-dasharray="3 3"/>
      <circle cx="72" cy="60" r="5" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.4"/>
      <circle cx="140" cy="60" r="5" fill="var(--accent)"/>
      <circle cx="208" cy="60" r="5" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.4"/>
    </svg>`,
    `<svg viewBox="0 0 280 120" class="arch-svg" role="img" aria-label="Zero error automated QA schematic">
      <rect x="4" y="4" width="272" height="112" rx="8" fill="var(--surface-2)" stroke="var(--border)"/>
      <path d="M14 22 V12 H24 M256 12 H266 V22 M14 98 V108 H24 M256 108 H266 V98" fill="none" stroke="var(--accent)" stroke-width="1.2"/>
      <rect x="34" y="28" width="212" height="20" rx="5" fill="var(--surface)" stroke="var(--border-strong)"/>
      <rect x="34" y="54" width="170" height="16" rx="5" fill="var(--accent-soft)" stroke="var(--accent)"/>
      <rect x="34" y="76" width="132" height="16" rx="5" fill="var(--surface)" stroke="var(--border-strong)"/>
      <circle cx="230" cy="62" r="10" fill="var(--accent)"/>
      <path d="M225 62 L228.5 65.5 L235.5 58.5" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`
  ];

  const selectedIds = new Set(['hero', 'qa']);
  let contentData = null;

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('.th-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.setTheme === theme);
    });
  }

  document.querySelectorAll('.th-btn').forEach((b) => {
    b.addEventListener('click', () => setTheme(b.dataset.setTheme));
  });

  function renderEstimator() {
    if (!contentData) return;
    const opts = contentData.estimator.options;
    const wrap = document.getElementById('est-options');
    wrap.innerHTML = '';
    let totalDays = 0;
    const chosen = [];

    opts.forEach((opt) => {
      const isSel = selectedIds.has(opt.id);
      if (isSel) {
        totalDays += opt.days;
        chosen.push(opt.name);
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'est-opt' + (isSel ? ' selected' : '');
      btn.setAttribute('aria-pressed', isSel ? 'true' : 'false');
      btn.innerHTML = `<span class="est-opt-title">${opt.name}</span><span class="est-opt-meta">${opt.tier} &middot; +${opt.days}d</span>`;
      btn.addEventListener('click', () => {
        if (selectedIds.has(opt.id) && selectedIds.size > 1) selectedIds.delete(opt.id);
        else selectedIds.add(opt.id);
        renderEstimator();
      });
      wrap.appendChild(btn);
    });

    document.getElementById('est-days-val').textContent = String(totalDays);
    document.getElementById('mobile-days').textContent = `${totalDays}d`;
    document.getElementById('mobile-count').textContent = `${chosen.length} item${chosen.length === 1 ? '' : 's'}`;
    document.getElementById('est-selected-list').innerHTML = chosen.map((c) => `<li>${c}</li>`).join('');
    document.getElementById('modal-scope-summary').textContent = `Scope (${totalDays}d est.): ${chosen.join(' · ')}`;
  }

  function hydrate(data) {
    contentData = data;
    setTheme(data.theme || 'editorial');
    document.title = `${data.brand.name} — Live Preview Concept`;
    document.getElementById('brand-badge').textContent = data.brand.badge;
    document.getElementById('brand-name').textContent = data.brand.name;
    document.getElementById('brand-eyebrow').textContent = data.brand.eyebrow;
    document.getElementById('hero-title').innerHTML = `${data.hero.titleBefore}<em>${data.hero.titleEmphasis}</em>`;
    document.getElementById('hero-subtitle').textContent = data.hero.subtitle;
    document.getElementById('hero-cta-primary').textContent = data.hero.primaryCta;
    document.getElementById('hero-cta-secondary').textContent = data.hero.secondaryCta;

    document.getElementById('trust-bar').innerHTML = data.trustMetrics
      .map((m) => `<div class="trust-item"><div class="trust-val">${m.value}</div><div class="trust-lbl">${m.label}</div></div>`)
      .join('');

    document.getElementById('standards-grid').innerHTML = data.standards
      .map((s, idx) => `<article class="std-card"><div class="std-top"><span class="std-roman">${s.roman}</span><span class="std-tag">${s.tag}</span></div>${STD_SVGS[idx % STD_SVGS.length]}<h3>${s.title}</h3><p>${s.body}</p></article>`)
      .join('');

    document.getElementById('services-grid').innerHTML = data.services
      .map((sv) => `<article class="svc-card"><div><div class="svc-head"><span>${sv.code}</span><span>${sv.timeline}</span></div><h3>${sv.title}</h3><p>${sv.summary}</p></div></article>`)
      .join('');

    document.getElementById('process-list').innerHTML = data.processSteps
      .map((st) => `<div class="process-row"><strong>${st.num} · ${st.label}</strong><span>${st.detail}</span></div>`)
      .join('');

    document.getElementById('est-eyebrow').textContent = data.estimator.eyebrow;
    document.getElementById('est-title').innerHTML = `${data.estimator.title}<em>${data.estimator.titleEmphasis}</em>`;
    document.getElementById('est-sub').textContent = data.estimator.subtitle;
    renderEstimator();

    const qStack = document.getElementById('quotes-stack');
    if (qStack) {
      qStack.innerHTML = (data.testimonials || [])
        .map((t) => `<blockquote class="quote-card" style="margin:0"><p>&ldquo;${t.quote}&rdquo;</p><span>${t.author}</span></blockquote>`)
        .join('');
    }

    document.getElementById('faq-list').innerHTML = data.faqs
      .map((f, i) => `<details class="faq-item" ${i === 0 ? 'open' : ''}><summary>${f.q}</summary><p>${f.a}</p></details>`)
      .join('');

    document.getElementById('cta-eyebrow').textContent = data.cta.eyebrow;
    document.getElementById('cta-title').textContent = data.cta.title;
    document.getElementById('cta-btn').textContent = data.cta.button;
  }

  // Modal open/close with Escape trap
  const modal = document.getElementById('preview-modal');
  const form = document.getElementById('modal-form');
  const success = document.getElementById('modal-success');

  function openModal() {
    modal.hidden = false;
    success.hidden = true;
    document.getElementById('m-name').focus();
  }
  function closeModal() {
    modal.hidden = true;
  }

  document.querySelectorAll('.js-open-modal').forEach((btn) => btn.addEventListener('click', openModal));
  document.querySelectorAll('[data-close-modal]').forEach((el) => el.addEventListener('click', closeModal));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    success.hidden = false;
  });

  if (window.__INITIAL_CONTENT__) {
    hydrate(window.__INITIAL_CONTENT__);
  } else {
    fetch('content.json')
      .then((r) => r.json())
      .then(hydrate)
      .catch(() => {
        /* fallback keeps static HTML intact */
      });
  }
})();
