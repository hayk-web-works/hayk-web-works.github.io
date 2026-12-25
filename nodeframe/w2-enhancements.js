(function () {
  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  ready(function () {
    const nf = window.__NF__;
    if (!nf) return;

    const sidebar = document.getElementById('nf-ws-sidebar');
    const sidebarList = document.getElementById('nf-ws-sidebar-list');
    const toggleBtn = document.getElementById('nf-ws-toggle');
    const hintEl = document.getElementById('nf-starter-hint');
    const hintDismiss = document.getElementById('nf-hint-dismiss');
    const load500Btn = document.getElementById('btn-load-500');
    const fpsBadge = document.getElementById('fps-badge');
    const reader = document.getElementById('nf-mobile-reader');
    const mrTitle = document.getElementById('nf-mr-title');
    const mrMini = document.getElementById('nf-mr-minimap');
    const mrList = document.getElementById('nf-mr-list');
    const mrCanvasBtn = document.getElementById('nf-mr-canvas-btn');
    const mrHubBtn = document.getElementById('nf-mr-hub-btn');

    const guideCard = document.getElementById('nf-guide-card');
    const guideClose = document.getElementById('nf-guide-close');
    const guideHubBtn = document.getElementById('btn-guide-hub');
    const guideCanvasBtn = document.getElementById('btn-guide-canvas');
    const guideModal = document.getElementById('nf-guide-modal');
    const guideModalClose = document.getElementById('nf-guide-modal-close');

    // Toggleable Quick Guide (Hub card + Canvas modal)
    const esc = (v) => String(v).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
    const GUIDE_KEY = 'nf_guide_hidden_v2';
    if (guideCard) {
      try {
        const pref = localStorage.getItem(GUIDE_KEY);
        // On a phone the guide starts closed, so the workspaces come first.
        if (pref === '1' || (pref === null && window.innerWidth < 768)) guideCard.hidden = true;
      } catch (e) {}
    }
    if (guideClose && guideCard) {
      guideClose.addEventListener('click', () => {
        guideCard.hidden = true;
        try { localStorage.setItem(GUIDE_KEY, '1'); } catch (e) {}
      });
    }
    if (guideHubBtn && guideCard) {
      guideHubBtn.addEventListener('click', () => {
        guideCard.hidden = !guideCard.hidden;
        try { localStorage.setItem(GUIDE_KEY, guideCard.hidden ? '1' : '0'); } catch (e) {}
      });
    }
    function closeGuideModal() {
      if (!guideModal) return;
      guideModal.hidden = true;
      guideModal.style.display = 'none';
    }
    if (guideCanvasBtn && guideModal) {
      guideCanvasBtn.addEventListener('click', () => {
        guideModal.hidden = false;
        guideModal.style.display = 'flex';
      });
    }
    if (guideModalClose) guideModalClose.addEventListener('click', closeGuideModal);
    if (guideModal) {
      guideModal.addEventListener('click', (e) => { if (e.target === guideModal) closeGuideModal(); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !guideModal.hidden) closeGuideModal(); });
    }

    let is500Loaded = false;
    let savedNormalWsId = null;
    let userDismissedHint = false;
    let userForcedCanvasMobile = false;

    // 1. Live FPS Counter (real requestAnimationFrame sampling)
    let frames = 0;
    let lastT = performance.now();
    function tickFps(now) {
      frames++;
      if (now - lastT >= 500) {
        const fps = Math.min(120, Math.round((frames * 1000) / (now - lastT)));
        if (fpsBadge) fpsBadge.textContent = fps + ' fps';
        frames = 0;
        lastT = now;
      }
      requestAnimationFrame(tickFps);
    }
    requestAnimationFrame(tickFps);

    // 2. Sync Workspaces Sidebar & Mobile Reading View visibility with Canvas view
    function renderSidebar() {
      if (!sidebarList) return;
      const ids = nf.app.topLevelWorkspaceIds || [];
      sidebarList.innerHTML = '';
      const headSpan = sidebar && sidebar.querySelector('.nf-ws-sidebar-head span');
      if (headSpan) {
        headSpan.textContent = 'Workspaces (' + ids.length + ')';
      }
      if (is500Loaded && nf.state && nf.state.id === 'ws-bench-500') {
        const bBtn = document.createElement('button');
        bBtn.type = 'button';
        bBtn.className = 'nf-ws-item is-active';
        bBtn.innerHTML = '<span>&#9889; 500-Node Stress Test</span><small>' + (nf.state.nodes ? nf.state.nodes.length : 500) + ' nodes</small>';
        sidebarList.appendChild(bBtn);
      }
      ids.forEach((id) => {
        const ws = nf.app.workspaceStore[id];
        if (!ws) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'nf-ws-item' + (nf.state.id === id ? ' is-active' : '');
        const count = (nf.state.id === id && nf.state.nodes) ? nf.state.nodes.length : (ws.nodes ? ws.nodes.length : 0);
        btn.innerHTML = '<span>' + esc(ws.name) + '</span><small>' + count + ' nodes</small>';
        btn.addEventListener('click', () => {
          is500Loaded = false;
          if (load500Btn) load500Btn.querySelector('span:last-child').textContent = 'Load 500 nodes';
          nf.openWorkspace(id);
          syncChrome();
        });
        sidebarList.appendChild(btn);
      });
    }

    function renderMobileReader() {
      if (!reader || !mrList || !mrMini) return;
      const ws = nf.app.workspaceStore[nf.state.id];
      if (!ws) return;
      mrTitle.textContent = ws.name || 'Workspace';
      mrMini.innerHTML = '';
      mrMini.appendChild(nf.renderMiniMap(ws));

      // Order nodes topologically following wire edges
      const nodes = (ws.nodes || []).slice();
      const edges = ws.edges || [];
      const inDeg = {};
      nodes.forEach((n) => { inDeg[n.id] = 0; });
      edges.forEach((e) => { if (inDeg[e.toNode] !== undefined) inDeg[e.toNode]++; });
      const ordered = [];
      const visited = new Set();
      function visit(id) {
        if (visited.has(id)) return;
        visited.add(id);
        const found = nodes.find((n) => n.id === id);
        if (found) ordered.push(found);
        edges.filter((e) => e.fromNode === id).forEach((e) => visit(e.toNode));
      }
      nodes.filter((n) => inDeg[n.id] === 0).forEach((n) => visit(n.id));
      nodes.forEach((n) => visit(n.id));

      mrList.innerHTML = ordered.slice(0, 40).map((n, idx) => {
        let body = '';
        if (n.type === 'checklist') {
          try {
            const parsed = JSON.parse(n.content || '{}');
            body = (parsed.items || []).map((it) => (it.done ? '\u2713 ' : '\u25CB ') + it.text).join('\n');
          } catch (e) { body = n.content || ''; }
        } else if (n.type === 'table') {
          try {
            const parsed = JSON.parse(n.content || '{}');
            body = (parsed.cells || []).map((r) => r.join(' · ')).join('\n');
          } catch (e) { body = n.content || ''; }
        } else if (n.type === 'codesnippet') {
          try {
            const parsed = JSON.parse(n.content || '{}');
            body = parsed.code || '';
          } catch (e) { body = n.content || ''; }
        } else {
          body = String(n.content || 'Opens another workspace. Tap Canvas, then this block.');
        }
        return '<article class="nf-mr-card">' +
          '<div class="nf-mr-step">' + (idx + 1) + ' of ' + Math.min(40, ordered.length) + ', ' + esc(({ codesnippet: 'code', markdown: 'note', aiprompt: 'AI prompt' })[n.type] || n.type || 'note') + '</div>' +
          '<h3>' + esc(n.title || 'Block') + '</h3>' +
          '<p>' + esc(body.slice(0, 260)) + '</p>' +
        '</article>';
      }).join('');
    }

    function syncChrome() {
      const tb = document.getElementById('toolbar');
      const onCanvas = tb && tb.style.display !== 'none';
      const isDesktop = window.innerWidth >= 768;
      if (sidebar) sidebar.style.display = onCanvas && isDesktop ? 'block' : 'none';
      document.body.classList.toggle('nf-sidebar-open', Boolean(onCanvas && isDesktop && sidebar && !sidebar.classList.contains('is-collapsed')));
      document.body.classList.toggle('nf-sidebar-collapsed', Boolean(onCanvas && isDesktop && sidebar && sidebar.classList.contains('is-collapsed')));
      if (hintEl) hintEl.style.display = onCanvas && !userDismissedHint && isDesktop ? 'flex' : 'none';
      if (onCanvas) renderSidebar();
      if (reader) {
        if (onCanvas && window.innerWidth <= 767 && !userForcedCanvasMobile) {
          reader.hidden = false;
          renderMobileReader();
        } else {
          reader.hidden = true;
        }
      }
    }

    if (toggleBtn && sidebar) {
      toggleBtn.addEventListener('click', () => {
        const collapsed = sidebar.classList.toggle('is-collapsed');
        toggleBtn.textContent = collapsed ? '»' : '«';
        toggleBtn.setAttribute('aria-expanded', String(!collapsed));
        syncChrome();
      });
    }
    if (hintDismiss && hintEl) {
      hintDismiss.addEventListener('click', () => {
        userDismissedHint = true;
        hintEl.style.display = 'none';
      });
    }
    if (mrCanvasBtn) {
      mrCanvasBtn.addEventListener('click', () => {
        userForcedCanvasMobile = true;
        reader.hidden = true;
      });
    }
    if (mrHubBtn) {
      mrHubBtn.addEventListener('click', () => {
        reader.hidden = true;
        nf.showView('dashboard');
      });
    }

    // 3. Load 500 Nodes Benchmark Button!
    if (load500Btn) {
      load500Btn.addEventListener('click', () => {
        if (!is500Loaded) {
          savedNormalWsId = nf.state.id || nf.app.topLevelWorkspaceIds[0];
          const benchId = 'ws-bench-500';
          const nodes = [];
          const edges = [];
          const cols = 25;
          for (let i = 0; i < 500; i++) {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const nid = 'b500-' + i;
            nodes.push({
              id: nid,
              type: 'markdown',
              x: col * 240,
              y: row * 150,
              width: 200,
              height: 112,
              minimized: false,
              title: 'Node #' + (i + 1),
              z: i + 1,
              taskId: null,
              content: 'Stress-test block ' + (i + 1) + ' of 500. Pan & zoom live.'
            });
            if (col > 0) {
              edges.push({ id: 'e500-h-' + i, fromNode: 'b500-' + (i - 1), fromSide: 'right', toNode: nid, toSide: 'left' });
            }
          }
          nf.app.workspaceStore[benchId] = {
            id: benchId,
            name: '500-Node Stress Test',
            isTopLevel: false,
            entryPortal: null,
            folderId: null,
            camera: { x: 80, y: 110, scale: 0.55 },
            themeKey: 'core',
            nextZ: 501,
            nodes: nodes,
            edges: edges
          };
          nf.openWorkspace(benchId);
          nf.state.camera.scale = 0.52;
          nf.state.camera.x = 260;
          nf.state.camera.y = 110;
          nf.applyCamera();
          is500Loaded = true;
          load500Btn.querySelector('span:last-child').textContent = 'Restore 6 nodes';
          nf.showToast('500 wired nodes loaded — drag background to test live FPS.', 'success');
        } else {
          is500Loaded = false;
          load500Btn.querySelector('span:last-child').textContent = 'Load 500 nodes';
          nf.openWorkspace(savedNormalWsId || nf.app.topLevelWorkspaceIds[0]);
        }
        syncChrome();
      });
    }

    // 4. Keyboard Node Navigation: Tab cycles nodes, Arrow keys move selected node, Enter focuses editor!
    let kbdIdx = -1;
    document.addEventListener('keydown', (e) => {
      const tb = document.getElementById('toolbar');
      if (!tb || tb.style.display === 'none') return;
      const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || document.activeElement.isContentEditable) return;
      const nodes = nf.state.nodes || [];
      if (!nodes.length) return;

      if (e.key === 'Tab') {
        e.preventDefault();
        kbdIdx = (kbdIdx + (e.shiftKey ? -1 : 1) + nodes.length) % nodes.length;
        document.querySelectorAll('.node.nf-kbd-focus').forEach((n) => n.classList.remove('nf-kbd-focus'));
        const cur = nodes[kbdIdx];
        const el = document.querySelector('.node[data-id="' + cur.id + '"]');
        if (el) el.classList.add('nf-kbd-focus');
        return;
      }
      if (kbdIdx >= 0 && nodes[kbdIdx]) {
        const cur = nodes[kbdIdx];
        const el = document.querySelector('.node[data-id="' + cur.id + '"]');
        let moved = false;
        if (e.key === 'ArrowLeft') { cur.x -= 20; moved = true; }
        if (e.key === 'ArrowRight') { cur.x += 20; moved = true; }
        if (e.key === 'ArrowUp') { cur.y -= 20; moved = true; }
        if (e.key === 'ArrowDown') { cur.y += 20; moved = true; }
        if (moved && el) {
          e.preventDefault();
          el.style.left = cur.x + 'px';
          el.style.top = cur.y + 'px';
        } else if (e.key === 'Enter' && el) {
          e.preventDefault();
          const editable = el.querySelector('textarea, input, [contenteditable="true"]');
          if (editable) editable.focus();
        }
      }
    });

    // Observe toolbar visibility to keep sidebar/reader synced
    const tb = document.getElementById('toolbar');
    if (tb) {
      new MutationObserver(syncChrome).observe(tb, { attributes: true, attributeFilter: ['style'] });
    }
    window.addEventListener('resize', syncChrome);
    syncChrome();
  });
})();
