(function(){
'use strict';

/* =====================================================================
   Constants
   ===================================================================== */
var MIN_ZOOM = 0.1;
var MAX_ZOOM = 4;
var GRID_BASE_SPACING = 40;
var STORAGE_VERSION = 2;
var THEME_ORDER = ['core','cobalt','aurora'];
var MINIMIZED_WIDTH = 168;
var MINIMIZED_HEIGHT = 40;

var NODE_TYPE_DEFAULTS = {
  basic:      { width:260, height:206, label:'Note' },
  markdown:   { width:260, height:222, label:'Markdown' },
  media:      { width:280, height:230, label:'Media' },
  iframe:     { width:360, height:290, label:'Live Block' },
  terminal:   { width:360, height:270, label:'Terminal' },
  portal:     { width:224, height:198, label:'Portal' },
  table:      { width:340, height:260, label:'Table' },
  checklist:  { width:260, height:240, label:'Checklist' },
  codesnippet:{ width:320, height:240, label:'Code Snippet' },
  countdown:  { width:260, height:180, label:'Countdown' },
  bookmark:   { width:260, height:150, label:'Bookmark' },
  calculator: { width:300, height:260, label:'Calculator' },
  aiprompt:   { width:280, height:220, label:'AI Prompt' },
  colorpalette:{ width:280, height:190, label:'Color Palette' },
  habittracker:{ width:300, height:230, label:'Habit Tracker' },
  randompicker:{ width:280, height:250, label:'Random Picker' },
  rating:     { width:260, height:210, label:'Rating' },
  sketch:     { width:320, height:280, label:'Sketch' },
  flowchart:  { width:360, height:300, label:'Flowchart' },
  poll:       { width:280, height:260, label:'Poll' },
  contactcard:{ width:260, height:230, label:'Contact Card' },
  locationpin:{ width:260, height:170, label:'Location Pin' },
  expensetracker:{ width:280, height:270, label:'Expense Tracker' },
  passwordgen:{ width:280, height:230, label:'Password Generator' },
  weeklyschedule:{ width:340, height:290, label:'Weekly Schedule' }
};

var KANBAN_COLUMNS = [
  { key:'todo', label:'To Do' },
  { key:'inprogress', label:'In Progress' },
  { key:'done', label:'Done' }
];

/* =====================================================================
   Theme definitions — single source of truth for every color.
   DOM styling reads these via CSS custom properties (applyTheme sets
   them); canvas drawing reads the object directly. `laserPulse` is
   featured on Aurora Pulse — a traveling signal pulse along every edge.
   ===================================================================== */
var THEMES = {
  core: {
    name: 'Core', glow: true, laserPulse: false, bgSpotlight: false, bgSpotlightCenter: null,
    kitStripes: false, sparkle: false, edgeGradientStops: null,
    bg: '#0a0a10',
    gridDot: 'rgba(124,92,255,0.38)',
    gridDotStrong: 'rgba(45,226,220,0.30)',
    nodeBg: 'rgba(17,15,27,0.92)',
    nodeBorder: '#8b5cf6',
    nodeGlow: '#35e8e0',
    nodeShadowColor: 'rgba(0,0,0,0.60)',
    nodeBoxShadow: '0 0 22px 1px rgba(53,232,224,0.35), 0 18px 40px rgba(0,0,0,0.60)',
    nodeHeaderText: '#f5f1ff',
    nodeBodyText: '#cfc9e6',
    nodePlaceholder: '#7c769a',
    edgeColor: '#35e8e0',
    edgeGlow: '#8b5cf6',
    portFill: '#13111d',
    portBorder: '#35e8e0',
    portGlow: '#8b5cf6',
    panelBg: 'rgba(15,13,23,0.96)',
    panelBorder: 'rgba(139,92,246,0.55)',
    panelText: '#efe9ff',
    accent: '#8b5cf6',
    accent2: '#35e8e0',
    accentSoft: 'rgba(139,92,246,0.18)',
    selectionRing: '#35e8e0',
    scrollbarThumb: 'rgba(139,92,246,0.5)',
    headerBorder: 'rgba(255,255,255,0.08)',
    chromeBg: 'rgba(20,18,28,0.96)',
    chromeBorder: 'rgba(255,255,255,0.12)',
    chromeBorderHover: 'rgba(255,255,255,0.24)',
    chromeOverlayWeak: 'rgba(255,255,255,0.04)',
    chromeOverlayMid: 'rgba(255,255,255,0.07)',
    chromeOverlayStrong: 'rgba(255,255,255,0.10)'
  },
  cobalt: {
    /* Spectacle dark-stadium palette: deep midnight navy, subtle vertical
       crimson-and-cobalt ambient stripes, drifting gold sparkle particles,
       tri-color gradient edges with traveling laser pulse, and a gold trim
       along the top of every node. */
    name: 'Cobalt Crimson', glow: true, laserPulse: true,
    kitStripes: true, sparkle: true,
    edgeGradientStops: [[0,'#004D98'],[0.5,'#EDBB00'],[1,'#A50044']],
    bg: '#001433',
    bgSpotlight: true,
    bgSpotlightCenter: '#0d2d5c',
    gridDot: 'rgba(165,0,68,0.28)',
    gridDotStrong: 'rgba(0,77,152,0.34)',
    nodeBg: 'rgba(0,20,51,0.92)',
    nodeBorder: '#A50044',
    nodeGlow: '#004D98',
    nodeShadowColor: 'rgba(0,0,0,0.65)',
    nodeBoxShadow: '0 0 24px 1px #004D98, 0 0 58px -10px #EDBB00, 0 20px 46px rgba(0,0,0,0.65)',
    nodeHeaderText: '#fdf3e0',
    nodeBodyText: '#cfe0f5',
    nodePlaceholder: '#7f9cc4',
    edgeColor: '#EDBB00',
    edgeGlow: '#A50044',
    portFill: '#001433',
    portBorder: '#EDBB00',
    portGlow: '#A50044',
    panelBg: 'rgba(0,17,40,0.96)',
    panelBorder: 'rgba(165,0,68,0.52)',
    panelText: '#fdf3e0',
    accent: '#A50044',
    accent2: '#EDBB00',
    accentSoft: 'rgba(165,0,68,0.22)',
    selectionRing: '#EDBB00',
    scrollbarThumb: 'rgba(0,77,152,0.55)',
    headerBorder: 'rgba(255,255,255,0.10)',
    chromeBg: 'rgba(12,18,34,0.96)',
    chromeBorder: 'rgba(255,255,255,0.12)',
    chromeBorderHover: 'rgba(237,187,0,0.42)',
    chromeOverlayWeak: 'rgba(255,255,255,0.04)',
    chromeOverlayMid: 'rgba(255,255,255,0.07)',
    chromeOverlayStrong: 'rgba(255,255,255,0.11)'
  },
  aurora: {
    /* Spectral midnight slate with traveling laser-pulse signals along
       connected edges and subtle ambient drift particles. */
    name: 'Aurora Pulse', glow: true, laserPulse: true,
    kitStripes: false, sparkle: true,
    edgeGradientStops: [[0,'#2DD4BF'],[0.5,'#818CF8'],[1,'#38BDF8']],
    bg: '#070E1C',
    bgSpotlight: true,
    bgSpotlightCenter: '#102242',
    gridDot: 'rgba(56,189,248,0.22)',
    gridDotStrong: 'rgba(45,212,191,0.28)',
    nodeBg: 'rgba(11,20,38,0.92)',
    nodeBorder: '#38BDF8',
    nodeGlow: '#2DD4BF',
    nodeShadowColor: 'rgba(0,0,0,0.65)',
    nodeBoxShadow: '0 0 24px 1px rgba(45,212,191,0.25), 0 0 56px -12px rgba(129,140,248,0.42), 0 20px 46px rgba(0,0,0,0.65)',
    nodeHeaderText: '#F0F9FF',
    nodeBodyText: '#CBD5E1',
    nodePlaceholder: '#64748B',
    edgeColor: '#2DD4BF',
    edgeGlow: '#818CF8',
    portFill: '#070E1C',
    portBorder: '#2DD4BF',
    portGlow: '#818CF8',
    panelBg: 'rgba(9,16,32,0.96)',
    panelBorder: 'rgba(56,189,248,0.40)',
    panelText: '#F0F9FF',
    accent: '#818CF8',
    accent2: '#2DD4BF',
    accentSoft: 'rgba(45,212,191,0.16)',
    selectionRing: '#2DD4BF',
    scrollbarThumb: 'rgba(56,189,248,0.45)',
    headerBorder: 'rgba(255,255,255,0.10)',
    chromeBg: 'rgba(11,20,38,0.96)',
    chromeBorder: 'rgba(148,163,184,0.18)',
    chromeBorderHover: 'rgba(45,212,191,0.42)',
    chromeOverlayWeak: 'rgba(255,255,255,0.04)',
    chromeOverlayMid: 'rgba(255,255,255,0.07)',
    chromeOverlayStrong: 'rgba(255,255,255,0.10)'
  }
};

/* =====================================================================
   App-level state — the Hub, all workspaces, and the global task board.
   `state` (defined below) always holds the CURRENTLY ACTIVE workspace's
   live, editable data (same shape Phase 1 used) so the proven canvas
   engine keeps operating on a single familiar object. Switching
   workspaces snapshots `state` into `app.workspaceStore` and rebuilds
   `state` from whichever workspace is being entered.
   ===================================================================== */
var app = {
  view: 'dashboard',            /* 'dashboard' | 'canvas' */
  dashboardTab: 'workspaces',   /* 'workspaces' | 'tasks' */
  workspaceStore: {},           /* id -> persisted workspace snapshot */
  topLevelWorkspaceIds: [],     /* Hub grid order (portals are NOT listed here) */
  navigationStack: [],          /* workspace ids from root to current, within canvas view */
  tasks: [],                    /* global Kanban tasks */
  idCounter: 0,                 /* single global counter — guarantees no id collisions across workspaces */
  readerMode: false,            /* view-only mode: pan/zoom/portal-navigate only, live UI toggle, never persisted */
  folderStore: {},              /* id -> {id, name} — a flat (single-level) organizational layer over top-level workspaces */
  topLevelFolderIds: [],        /* Hub grid order for folders */
  currentFolderId: null         /* which folder's contents the Dashboard is showing; null = top-level Hub view */
};

var state = {
  id: null, name: '',
  camera: { x: 0, y: 0, scale: 1 },
  nodes: [],
  edges: [],
  themeKey: 'core',
  nextZ: 1,
  selectedNodeId: null
};

var pendingConnection = null; /* { fromNodeId, fromSide, fromWorld:{x,y}, currentScreen:{x,y} } */
var tourActive = false;
var tourTimeoutId = null;
var cameraAnim = null; /* { fromX,fromY,fromScale, toX,toY,toScale, startTime, duration, onComplete } */
var animClock = 0;
var lastDt = 0;
var lastFrameTime = null;
var commandPaletteOpen = false;

/* =====================================================================
   DOM references
   ===================================================================== */
var canvas = document.getElementById('scene');
var ctx = canvas.getContext('2d');
var world = document.getElementById('world');
var toastContainer = document.getElementById('toast-container');
var fileInput = document.getElementById('file-input');
var zoomIndicator = document.getElementById('zoom-indicator');
var themeButtonsContainer = document.getElementById('theme-buttons');
var dashboardEl = document.getElementById('dashboard');
var breadcrumbBar = document.getElementById('breadcrumb-bar');
var toolDock = document.getElementById('tool-dock');
var fullscreenBackdrop = document.getElementById('fullscreen-backdrop');

/* =====================================================================
   Utility
   ===================================================================== */
function genId(prefix){
  app.idCounter += 1;
  return prefix + '_' + Date.now().toString(36) + '_' + app.idCounter.toString(36);
}
function clamp(v, min, max){ return Math.max(min, Math.min(max, v)); }

function nodeById(id){
  for (var i=0;i<state.nodes.length;i++){ if (state.nodes[i].id === id) return state.nodes[i]; }
  return null;
}
function escapeHtml(s){
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

/* =====================================================================
   Camera / coordinate transforms — unchanged from Phase 1
   ===================================================================== */
function screenToWorld(sx, sy){
  return { x: (sx - state.camera.x) / state.camera.scale, y: (sy - state.camera.y) / state.camera.scale };
}
function worldToScreen(wx, wy){
  return { x: wx * state.camera.scale + state.camera.x, y: wy * state.camera.scale + state.camera.y };
}
function applyCameraTransform(){
  world.style.transform = 'translate(' + state.camera.x + 'px, ' + state.camera.y + 'px) scale(' + state.camera.scale + ')';
  if (zoomIndicator) zoomIndicator.textContent = Math.round(state.camera.scale * 100) + '%';
}

/* =====================================================================
   Canvas sizing (DPR-aware) — unchanged from Phase 1
   ===================================================================== */
function resizeCanvas(){
  var dpr = Math.max(1, window.devicePixelRatio || 1);
  var w = window.innerWidth, h = window.innerHeight;
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resizeCanvas);

/* =====================================================================
   Theme engine — unchanged from Phase 1
   ===================================================================== */
function applyTheme(key){
  if (key === 'daylight' || key === 'barca') key = 'cobalt';
  var theme = THEMES[key];
  if (!theme) return;
  state.themeKey = key;
  document.body.dataset.theme = key;
  var root = document.documentElement.style;
  root.setProperty('--bg', theme.bg);
  root.setProperty('--node-bg', theme.nodeBg);
  root.setProperty('--node-border', theme.nodeBorder);
  root.setProperty('--node-glow', theme.nodeGlow);
  root.setProperty('--node-shadow-color', theme.nodeShadowColor);
  root.setProperty('--node-header-text', theme.nodeHeaderText);
  root.setProperty('--node-body-text', theme.nodeBodyText);
  root.setProperty('--node-placeholder', theme.nodePlaceholder);
  root.setProperty('--port-fill', theme.portFill);
  root.setProperty('--port-border', theme.portBorder);
  root.setProperty('--port-glow', theme.portGlow);
  root.setProperty('--panel-bg', theme.panelBg);
  root.setProperty('--panel-border', theme.panelBorder);
  root.setProperty('--panel-text', theme.panelText);
  root.setProperty('--accent', theme.accent);
  root.setProperty('--accent-2', theme.accent2);
  root.setProperty('--accent-soft', theme.accentSoft);
  root.setProperty('--selection-ring', theme.selectionRing);
  root.setProperty('--scrollbar-thumb', theme.scrollbarThumb);
  root.setProperty('--header-border', theme.headerBorder);
  root.setProperty('--bg-spotlight-center', theme.bgSpotlight ? theme.bgSpotlightCenter : theme.bg);
  root.setProperty('--node-box-shadow', theme.nodeBoxShadow);
  root.setProperty('--chrome-bg', theme.chromeBg);
  root.setProperty('--chrome-border', theme.chromeBorder);
  root.setProperty('--chrome-border-hover', theme.chromeBorderHover);
  root.setProperty('--chrome-overlay-weak', theme.chromeOverlayWeak);
  root.setProperty('--chrome-overlay-mid', theme.chromeOverlayMid);
  root.setProperty('--chrome-overlay-strong', theme.chromeOverlayStrong);
  updateThemePanelActiveState();
}

function buildThemePanel(){
  themeButtonsContainer.innerHTML = ''; /* safe to call again (e.g. after a new custom skin is added) — was append-only before */
  THEME_ORDER.forEach(function(key){
    var theme = THEMES[key];
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'theme-btn';
    btn.dataset.theme = key;
    btn.setAttribute('aria-label', theme.name + ' theme');

    var swatch = document.createElement('span');
    swatch.className = 'theme-swatch';
    swatch.style.background = 'linear-gradient(135deg,' + theme.accent + ',' + theme.accent2 + ')';

    var label = document.createElement('span');
    label.textContent = theme.name;

    btn.appendChild(swatch);
    btn.appendChild(label);
    btn.addEventListener('click', function(){ applyTheme(key); });
    themeButtonsContainer.appendChild(btn);
  });
}

/* =====================================================================
   Custom Theme Builder — derives a complete ~30-field theme object from
   just 4 user-picked colors, using relative luminance to choose light
   or dark text/chrome so a custom skin can't accidentally reproduce the
   contrast for light custom skins.
   Persisted to localStorage so custom skins survive a reload.
   ===================================================================== */
var CUSTOM_THEME_STORAGE_KEY = 'nodeframe_custom_themes';

function hexToRgbParts(hex){
  hex = String(hex || '#888888').replace('#', '');
  if (hex.length === 3) hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
  var n = parseInt(hex, 16);
  if (isNaN(n)) n = 0x888888;
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
function hexToRgba(hex, alpha){
  var c = hexToRgbParts(hex);
  return 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + alpha + ')';
}
function relativeLuminance(hex){
  var c = hexToRgbParts(hex);
  return 0.2126 * (c.r/255) + 0.7152 * (c.g/255) + 0.0722 * (c.b/255);
}
function isLightColor(hex){ return relativeLuminance(hex) > 0.5; }

function buildCustomThemeFromInputs(){
  var baseBg = document.getElementById('skin-color-bg').value;
  var nodeBg = document.getElementById('skin-color-nodebg').value;
  var accent = document.getElementById('skin-color-accent').value;
  var glow = document.getElementById('skin-color-glow').value;
  var name = document.getElementById('skin-name-input').value.trim() || 'Custom Skin';

  var baseIsLight = isLightColor(baseBg);
  var nodeIsLight = isLightColor(nodeBg);
  var chromeRgbBase = baseIsLight ? '58,46,34' : '255,255,255';
  var shadowBase = baseIsLight ? 'rgba(40,40,45,' : 'rgba(0,0,0,';

  var key = genId('customtheme');
  var theme = {
    name: name, glow: true, laserPulse: false, bgSpotlight: false, bgSpotlightCenter: null,
    kitStripes: false, sparkle: false, edgeGradientStops: null,
    bg: baseBg,
    gridDot: hexToRgba(accent, 0.14),
    gridDotStrong: hexToRgba(glow, 0.12),
    nodeBg: nodeBg,
    nodeBorder: accent,
    nodeGlow: glow,
    nodeShadowColor: shadowBase + '0.6)',
    nodeBoxShadow: '0 0 22px 1px ' + glow + ', 0 0 55px -10px ' + glow + ', 0 18px 40px ' + shadowBase + '0.55)',
    nodeHeaderText: nodeIsLight ? '#17171a' : '#f5f1ff',
    nodeBodyText: nodeIsLight ? '#3c3c42' : '#cfc9e6',
    nodePlaceholder: nodeIsLight ? '#9c9ca3' : '#6f6a8c',
    edgeColor: glow,
    edgeGlow: accent,
    portFill: baseBg,
    portBorder: glow,
    portGlow: accent,
    panelBg: hexToRgba(nodeBg, 0.96),
    panelBorder: hexToRgba(accent, 0.45),
    panelText: baseIsLight ? '#17171a' : '#efe9ff',
    accent: accent,
    accent2: glow,
    accentSoft: hexToRgba(accent, 0.18),
    selectionRing: glow,
    scrollbarThumb: hexToRgba(accent, 0.5),
    headerBorder: baseIsLight ? 'rgba(0,0,0,0.10)' : 'rgba(255,255,255,0.08)',
    chromeBg: baseIsLight ? 'rgba(255,255,255,0.96)' : 'rgba(20,18,28,0.96)',
    chromeBorder: 'rgba(' + chromeRgbBase + ',0.10)',
    chromeBorderHover: 'rgba(' + chromeRgbBase + ',0.20)',
    chromeOverlayWeak: 'rgba(' + chromeRgbBase + ',0.04)',
    chromeOverlayMid: 'rgba(' + chromeRgbBase + ',0.06)',
    chromeOverlayStrong: 'rgba(' + chromeRgbBase + ',0.09)'
  };
  return { key: key, theme: theme };
}

function persistCustomThemesToLocalStorage(){
  var themes = {};
  var order = [];
  THEME_ORDER.forEach(function(key){
    if (THEMES[key] && THEMES[key]._custom){
      themes[key] = THEMES[key];
      order.push(key);
    }
  });
  try {
    localStorage.setItem(CUSTOM_THEME_STORAGE_KEY, JSON.stringify({ themes: themes, order: order }));
  } catch(e){ /* localStorage unavailable (private mode, quota) — custom skin still works this session */ }
}

function loadCustomThemesFromLocalStorage(){
  try {
    var raw = localStorage.getItem(CUSTOM_THEME_STORAGE_KEY);
    if (!raw) return;
    var parsed = JSON.parse(raw);
    if (!parsed || !parsed.themes || !Array.isArray(parsed.order)) return;
    parsed.order.forEach(function(key){
      var theme = parsed.themes[key];
      if (theme && typeof theme === 'object'){
        THEMES[key] = theme;
        if (THEME_ORDER.indexOf(key) === -1) THEME_ORDER.push(key);
      }
    });
  } catch(e){ /* corrupted localStorage data — ignore rather than crash startup */ }
}

function openSkinBuilder(){ document.getElementById('skin-builder-modal').hidden = false; }
function closeSkinBuilder(){ document.getElementById('skin-builder-modal').hidden = true; }
function saveCustomSkin(){
  var result = buildCustomThemeFromInputs();
  result.theme._custom = true;
  THEMES[result.key] = result.theme;
  THEME_ORDER.push(result.key);
  persistCustomThemesToLocalStorage();
  buildThemePanel();
  applyTheme(result.key);
  closeSkinBuilder();
  showToast('Skin "' + result.theme.name + '" saved.', 'success');
}

document.getElementById('btn-create-skin').addEventListener('click', openSkinBuilder);
document.getElementById('btn-skin-cancel').addEventListener('click', closeSkinBuilder);
document.getElementById('btn-skin-save').addEventListener('click', saveCustomSkin);

function updateThemePanelActiveState(){
  var buttons = themeButtonsContainer.querySelectorAll('.theme-btn');
  for (var i=0;i<buttons.length;i++){
    var b = buttons[i];
    if (b.dataset.theme === state.themeKey) b.classList.add('active');
    else b.classList.remove('active');
  }
}

/* =====================================================================
   Generic camera animator — lerp + easing, shared by Tour Mode and the
   Command Palette's "jump to node" action.
   ===================================================================== */
function easeInOutCubic(t){
  return t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2;
}

function animateCameraTo(targetWorldX, targetWorldY, targetScale, duration, onComplete){
  cameraAnim = {
    fromX: state.camera.x, fromY: state.camera.y, fromScale: state.camera.scale,
    toX: window.innerWidth/2 - targetWorldX*targetScale,
    toY: window.innerHeight/2 - targetWorldY*targetScale,
    toScale: targetScale,
    startTime: null,
    duration: duration || 800,
    onComplete: onComplete || null
  };
}

function stepCameraAnim(timestamp){
  if (!cameraAnim) return;
  if (cameraAnim.startTime === null) cameraAnim.startTime = timestamp;
  var elapsed = timestamp - cameraAnim.startTime;
  var t = clamp(elapsed / cameraAnim.duration, 0, 1);
  var e = easeInOutCubic(t);
  state.camera.x = cameraAnim.fromX + (cameraAnim.toX - cameraAnim.fromX) * e;
  state.camera.y = cameraAnim.fromY + (cameraAnim.toY - cameraAnim.fromY) * e;
  state.camera.scale = cameraAnim.fromScale + (cameraAnim.toScale - cameraAnim.fromScale) * e;
  applyCameraTransform();
  if (t >= 1){
    var cb = cameraAnim.onComplete;
    cameraAnim = null;
    if (cb) cb();
  }
}

function cancelCameraAnim(){ cameraAnim = null; }

/* =====================================================================
   UI Soundscape — native AudioContext, code-generated oscillators only.
   Lazily created on first real user gesture (browsers require this).
   ===================================================================== */
var audioCtx = null;
function getAudioCtx(){
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!audioCtx) audioCtx = new AC();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function playTick(){
  var a = getAudioCtx();
  if (!a) return;
  var now = a.currentTime;
  var osc = a.createOscillator();
  var gain = a.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(1400, now);
  osc.frequency.exponentialRampToValueAtTime(2200, now + 0.06);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.14, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
  osc.connect(gain); gain.connect(a.destination);
  osc.start(now); osc.stop(now + 0.17);
}

function playPortalHum(){
  var a = getAudioCtx();
  if (!a) return;
  var now = a.currentTime;
  var osc1 = a.createOscillator();
  var osc2 = a.createOscillator();
  var gain = a.createGain();
  var filter = a.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(220, now);
  filter.frequency.exponentialRampToValueAtTime(650, now + 0.45);
  filter.frequency.exponentialRampToValueAtTime(70, now + 1.15);
  osc1.type = 'sine'; osc1.frequency.setValueAtTime(55, now);
  osc2.type = 'sine'; osc2.frequency.setValueAtTime(58, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.20, now + 0.15);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
  osc1.connect(filter); osc2.connect(filter); filter.connect(gain); gain.connect(a.destination);
  osc1.start(now); osc2.start(now);
  osc1.stop(now + 1.25); osc2.stop(now + 1.25);
}

function playWhoosh(){
  var a = getAudioCtx();
  if (!a) return;
  var now = a.currentTime;
  var osc = a.createOscillator();
  var gain = a.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(180, now);
  osc.frequency.exponentialRampToValueAtTime(900, now + 0.22);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.08, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
  osc.connect(gain); gain.connect(a.destination);
  osc.start(now); osc.stop(now + 0.27);
}



/* =====================================================================
   Markdown — minimal, safe renderer. HTML-escapes first, then applies
   a whitelist of transforms, so pasted/typed content can never inject
   arbitrary markup.
   ===================================================================== */
function inlineMd(s){
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, function(m, text, url){
    var safe = /^https?:\/\//i.test(url) ? url : '#';
    return '<a href="' + escapeHtml(safe) + '" target="_blank" rel="noopener noreferrer">' + text + '</a>';
  });
  return s;
}
function renderMarkdown(src){
  var lines = escapeHtml(src).split('\n');
  var html = [];
  var inList = false;
  lines.forEach(function(line){
    var headerMatch = line.match(/^(#{1,3})\s+(.*)$/);
    if (headerMatch){
      if (inList){ html.push('</ul>'); inList = false; }
      var level = headerMatch[1].length + 2;
      html.push('<h' + level + '>' + inlineMd(headerMatch[2]) + '</h' + level + '>');
      return;
    }
    var listMatch = line.match(/^[-*]\s+(.*)$/);
    if (listMatch){
      if (!inList){ html.push('<ul>'); inList = true; }
      html.push('<li>' + inlineMd(listMatch[1]) + '</li>');
      return;
    }
    if (inList){ html.push('</ul>'); inList = false; }
    if (line.trim() === ''){ html.push('<br>'); }
    else { html.push('<p>' + inlineMd(line) + '</p>'); }
  });
  if (inList) html.push('</ul>');
  return html.join('');
}

/* =====================================================================
   Terminal execution — indirect eval (runs in global scope, not this
   closure's local scope), with console.log/warn/error captured into
   the node's output pane. Explicit MVP tradeoff per spec: no sandboxing.
   ===================================================================== */
function safeStringify(v){
  if (typeof v === 'string') return v;
  if (v === undefined) return 'undefined';
  try { return JSON.stringify(v, null, 0); } catch(e){ return String(v); }
}
function runTerminalCode(node, codeStr, outputEl){
  var logs = [];
  var originalLog = console.log, originalWarn = console.warn, originalError = console.error;
  console.log = function(){ logs.push(Array.prototype.slice.call(arguments).map(safeStringify).join(' ')); };
  console.warn = function(){ logs.push('[warn] ' + Array.prototype.slice.call(arguments).map(safeStringify).join(' ')); };
  console.error = function(){ logs.push('[error] ' + Array.prototype.slice.call(arguments).map(safeStringify).join(' ')); };
  var result, threw = false;
  try {
    result = window.eval(codeStr);
  } catch(err){
    threw = true;
    logs.push('Uncaught ' + (err && err.message ? err.message : String(err)));
  } finally {
    console.log = originalLog; console.warn = originalWarn; console.error = originalError;
  }
  if (!threw && result !== undefined) logs.push('=> ' + safeStringify(result));
  outputEl.textContent = logs.length ? logs.join('\n') : '(no output)';
  outputEl.classList.toggle('terminal-error', threw);
}

/* =====================================================================
   Node creation — polymorphic across types, but every type shares the
   same header/port/drag chrome so the proven interaction model
   (pointer capture, closest()-based drag exclusion) keeps working
   unmodified for all of them.
   ===================================================================== */
function createNode(type, centerX, centerY, title, content){
  var defaults = NODE_TYPE_DEFAULTS[type] || NODE_TYPE_DEFAULTS.basic;
  if (!NODE_TYPE_DEFAULTS[type]) type = 'basic';
  var node = {
    id: genId('node'),
    type: type,
    x: centerX - defaults.width/2,
    y: centerY - defaults.height/2,
    width: defaults.width,
    height: defaults.height,
    minimized: false, prevWidth: null, prevHeight: null,
    title: title !== undefined && title !== null ? title : defaults.label,
    content: content || '',
    z: ++state.nextZ,
    taskId: null,
    mediaKind: null, mediaSrc: null, mediaDataUrl: null,
    iframeUrl: '',
    terminalOutput: '',
    linkedWorkspaceId: null,
    /* Optional node metadata */
    rotationX: 0,
    rotationY: 0,
    el: null
  };
  state.nodes.push(node);
  node.el = buildNodeElement(node);
  world.appendChild(node.el);
  bringToFront(node);
  selectNode(node.id);
  return node;
}

function buildNodeElement(node){
  var el = document.createElement('div');
  el.className = 'node node-type-' + node.type + (node.minimized ? ' minimized' : '');
  el.dataset.id = node.id;
  el.dataset.type = node.type;
  el.style.width = node.width + 'px';
  el.style.height = node.height + 'px';
  el.style.transform = 'translate(' + node.x + 'px, ' + node.y + 'px)';
  el.style.zIndex = String(node.z);

  var defaults = NODE_TYPE_DEFAULTS[node.type] || NODE_TYPE_DEFAULTS.basic;

  var header = document.createElement('div');
  header.className = 'node-header';

  var titleInput = document.createElement('input');
  titleInput.type = 'text';
  titleInput.className = 'node-title';
  titleInput.value = node.title;
  titleInput.placeholder = defaults.label;
  titleInput.spellcheck = false;
  titleInput.autocomplete = 'off';
  titleInput.addEventListener('input', function(){ node.title = titleInput.value; });
  titleInput.addEventListener('keydown', function(e){ if (e.key === 'Enter'){ e.preventDefault(); titleInput.blur(); } });

  var minimizeBtn = document.createElement('button');
  minimizeBtn.type = 'button';
  minimizeBtn.className = 'node-minimize';
  minimizeBtn.title = 'Minimize';
  minimizeBtn.setAttribute('aria-label', 'Minimize node');
  minimizeBtn.textContent = node.minimized ? '\u25A1' : '\u2212';
  minimizeBtn.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  minimizeBtn.addEventListener('click', function(e){
    e.stopPropagation();
    toggleMinimize(node);
    minimizeBtn.textContent = node.minimized ? '\u25A1' : '\u2212';
    minimizeBtn.title = node.minimized ? 'Restore' : 'Minimize';
  });

  var deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'node-delete';
  deleteBtn.title = 'Delete node';
  deleteBtn.setAttribute('aria-label', 'Delete node');
  deleteBtn.textContent = '\u00D7';
  deleteBtn.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  deleteBtn.addEventListener('click', function(e){ e.stopPropagation(); deleteNode(node.id); });

  header.appendChild(titleInput);

  if (node.type === 'iframe'){
    var expandBtn = document.createElement('button');
    expandBtn.type = 'button';
    expandBtn.className = 'iframe-expand-btn';
    expandBtn.title = 'Expand to fullscreen';
    expandBtn.setAttribute('aria-label', 'Expand to fullscreen');
    expandBtn.textContent = '\u2922';
    expandBtn.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
    expandBtn.addEventListener('click', function(e){
      e.stopPropagation();
      toggleIframeFullscreen(node);
      expandBtn.textContent = node.iframeFullscreen ? '\u2921' : '\u2922';
      expandBtn.title = node.iframeFullscreen ? 'Exit fullscreen' : 'Expand to fullscreen';
    });
    header.appendChild(expandBtn);
  }

  header.appendChild(minimizeBtn);
  header.appendChild(deleteBtn);
  el.appendChild(header);

  var bodyBuilder = BODY_BUILDERS[node.type] || BODY_BUILDERS.basic;
  el.appendChild(bodyBuilder(node));

  if (node.type === 'basic' || node.type === 'markdown'){
    var extra = document.createElement('div');
    extra.className = 'node-extra';
    var ttBtn = buildTurnToTaskButton(node);
    extra.appendChild(ttBtn);
    extra.appendChild(buildTaskBadge(node));
    el.appendChild(extra);
    if (node.taskId){ ttBtn.textContent = 'Tracked as Task'; ttBtn.disabled = true; }
  }

  ['top','right','bottom','left'].forEach(function(side){
    var port = document.createElement('div');
    port.className = 'port port-' + side;
    port.dataset.side = side;
    attachPortHandlers(port, node, side);
    el.appendChild(port);
  });

  var resizeHandle = document.createElement('div');
  resizeHandle.className = 'node-resize-handle';
  resizeHandle.title = 'Drag to resize';
  resizeHandle.innerHTML = '<svg viewBox="0 0 12 12"><path d="M10 2 L2 10 M10 6 L6 10" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" fill="none"/></svg>';
  el.appendChild(resizeHandle);
  attachResizeHandlers(resizeHandle, node);

  attachNodeDragHandlers(el, node);

  if (node.type === 'portal'){
    el.addEventListener('dblclick', function(e){
      if (e.target.closest('.node-title, .node-minimize, .node-delete, .node-resize-handle, .port')) return;
      e.stopPropagation();
      enterLinkedPortal(node);
    });
  }

  applyReaderModeToNode(node, el);

  return el;
}

/* ---------- Body builder: basic ---------- */
function buildBasicBody(node){
  var body = document.createElement('textarea');
  body.className = 'node-body basic-body';
  body.placeholder = 'Type your notes, ideas, or algorithm details\u2026';
  body.value = node.content;
  body.spellcheck = false;
  body.addEventListener('input', function(){ node.content = body.value; });
  return body;
}

/* ---------- Body builder: markdown ---------- */
function buildMarkdownBody(node){
  var wrap = document.createElement('div');
  wrap.className = 'node-body markdown-body';

  var preview = document.createElement('div');
  preview.className = 'markdown-preview';

  var source = document.createElement('textarea');
  source.className = 'markdown-source';
  source.value = node.content || '';
  source.placeholder = 'Markdown: **bold**, *italic*, # heading, - list, [link](url)';
  source.spellcheck = false;
  source.style.display = 'none';

  function showPreview(){
    node.content = source.value;
    preview.innerHTML = node.content.trim() ? renderMarkdown(node.content) : '<p class="markdown-empty">Click to write markdown\u2026</p>';
    preview.style.display = '';
    source.style.display = 'none';
  }
  function showEditor(){
    if (app.readerMode) return;
    preview.style.display = 'none';
    source.style.display = '';
    source.focus();
  }
  preview.addEventListener('click', showEditor);
  source.addEventListener('blur', showPreview);
  source.addEventListener('input', function(){ node.content = source.value; });

  wrap.appendChild(preview);
  wrap.appendChild(source);
  showPreview();
  return wrap;
}

/* ---------- Body builder: media (image / audio via drag-drop or picker) ---------- */
function handleMediaFile(node, file, callback){
  var kind = 'image';
  if (file.type.indexOf('video') === 0) kind = 'video';
  else if (file.type.indexOf('audio') === 0) kind = 'audio';
  node.mediaKind = kind;
  node.mediaSrc = URL.createObjectURL(file);
  callback();
  var reader = new FileReader();
  reader.onload = function(){ node.mediaDataUrl = reader.result; };
  reader.readAsDataURL(file);
}
function openMediaPicker(node, callback){
  var input = document.createElement('input');
  input.type = 'file';
  input.accept = 'video/*,image/*,audio/*';
  input.addEventListener('change', function(){
    var file = input.files && input.files[0];
    if (file) handleMediaFile(node, file, callback);
  });
  input.click();
}
function buildMediaBody(node){
  var wrap = document.createElement('div');
  wrap.className = 'node-body media-body';

  function attachDropZone(el){
    el.addEventListener('dragover', function(e){ e.preventDefault(); el.classList.add('drag-over'); });
    el.addEventListener('dragleave', function(){ el.classList.remove('drag-over'); });
    el.addEventListener('drop', function(e){
      e.preventDefault();
      el.classList.remove('drag-over');
      var file = e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) handleMediaFile(node, file, renderMedia);
    });
    el.addEventListener('click', function(){ openMediaPicker(node, renderMedia); });
  }

  function renderMedia(){
    wrap.innerHTML = '';
    var src = node.mediaSrc || node.mediaDataUrl;
    if (src){
      if (node.mediaKind === 'audio'){
        var audio = document.createElement('audio');
        audio.controls = true;
        audio.src = src;
        audio.className = 'media-audio';
        wrap.appendChild(audio);
      } else if (node.mediaKind === 'video'){
        var video = document.createElement('video');
        video.controls = true;
        video.autoplay = true;
        video.loop = true;
        video.muted = true; /* required for autoplay to actually fire under browser autoplay policy */
        video.playsInline = true;
        video.src = src;
        video.className = 'media-video';
        video.onerror = function(){
          node.mediaSrc = null; node.mediaDataUrl = null;
          renderMedia();
        };
        wrap.appendChild(video);
      } else {
        var img = document.createElement('img');
        img.src = src;
        img.className = 'media-image';
        img.alt = node.title || 'media';
        img.draggable = false;
        img.onerror = function(){
          node.mediaSrc = null; node.mediaDataUrl = null;
          renderMedia();
        };
        wrap.appendChild(img);
      }
      var hint = document.createElement('div');
      hint.className = 'media-replace-hint';
      hint.textContent = 'Click or drop to replace';
      wrap.appendChild(hint);
      attachDropZone(wrap);
    } else {
      var dz = document.createElement('div');
      dz.className = 'media-dropzone mutating-control';
      dz.textContent = 'Drop a video, image, or audio file here, or click to browse';
      wrap.appendChild(dz);
      attachDropZone(dz);
    }
  }

  renderMedia();
  return wrap;
}

/* ---------- Body builder: iframe (Live Block) ---------- */
function buildIframeBody(node){
  var wrap = document.createElement('div');
  wrap.className = 'node-body iframe-body';

  var urlBar = document.createElement('div');
  urlBar.className = 'iframe-urlbar';
  var urlInput = document.createElement('input');
  urlInput.type = 'text';
  urlInput.className = 'iframe-url-input';
  urlInput.placeholder = 'https://example.com';
  urlInput.value = node.iframeUrl || '';
  var goBtn = document.createElement('button');
  goBtn.type = 'button';
  goBtn.className = 'iframe-go-btn mutating-control';
  goBtn.textContent = 'Go';
  urlBar.appendChild(urlInput);
  urlBar.appendChild(goBtn);

  var frameWrap = document.createElement('div');
  frameWrap.className = 'iframe-frame-wrap';
  var iframe = document.createElement('iframe');
  iframe.className = 'node-iframe';
  iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups');
  frameWrap.appendChild(iframe);

  function normalizeUrl(v){
    v = (v || '').trim();
    if (!v) return '';
    if (!/^https?:\/\//i.test(v)) v = 'https://' + v;
    return v;
  }
  function loadUrl(){
    var normalized = normalizeUrl(urlInput.value);
    node.iframeUrl = normalized;
    urlInput.value = normalized;
    iframe.src = normalized || 'about:blank';
  }
  goBtn.addEventListener('click', loadUrl);
  urlInput.addEventListener('keydown', function(e){ if (e.key === 'Enter'){ e.preventDefault(); loadUrl(); } });

  wrap.appendChild(urlBar);
  wrap.appendChild(frameWrap);
  if (node.iframeUrl) iframe.src = node.iframeUrl;
  return wrap;
}

/* ---------- Body builder: terminal ---------- */
function buildTerminalBody(node){
  var wrap = document.createElement('div');
  wrap.className = 'node-body terminal-body';

  var code = document.createElement('textarea');
  code.className = 'terminal-code';
  code.placeholder = "console.log('hello world')";
  code.value = node.content || '';
  code.spellcheck = false;
  code.addEventListener('input', function(){ node.content = code.value; });

  var runRow = document.createElement('div');
  runRow.className = 'terminal-run-row';
  var runBtn = document.createElement('button');
  runBtn.type = 'button';
  runBtn.className = 'terminal-run-btn mutating-control';
  runBtn.textContent = '\u25B6 Run';
  runRow.appendChild(runBtn);

  var output = document.createElement('pre');
  output.className = 'terminal-output';
  output.textContent = node.terminalOutput || '';

  function execute(){
    runTerminalCode(node, code.value, output);
    node.terminalOutput = output.textContent;
  }
  runBtn.addEventListener('click', execute);
  code.addEventListener('keydown', function(e){
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter'){ e.preventDefault(); execute(); }
  });

  wrap.appendChild(code);
  wrap.appendChild(runRow);
  wrap.appendChild(output);
  return wrap;
}

/* ---------- Body builder: portal ---------- */
function buildPortalBody(node){
  var wrap = document.createElement('div');
  wrap.className = 'node-body portal-body';

  function renderLinked(ws){
    var icon = document.createElement('div');
    icon.className = 'portal-icon';
    icon.textContent = '\u25C9';
    var nameEl = document.createElement('div');
    nameEl.className = 'portal-linked-name';
    nameEl.textContent = ws.name;
    var hint = document.createElement('div');
    hint.className = 'portal-hint';
    hint.textContent = 'Double-click to enter';
    var relinkBtn = document.createElement('button');
    relinkBtn.type = 'button';
    relinkBtn.className = 'portal-relink-btn mutating-control';
    relinkBtn.title = 'Change linked workspace';
    relinkBtn.textContent = '\u22EF';
    relinkBtn.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
    relinkBtn.addEventListener('click', function(e){
      e.stopPropagation();
      node.linkedWorkspaceId = null;
      render();
    });
    wrap.appendChild(icon);
    wrap.appendChild(nameEl);
    wrap.appendChild(hint);
    wrap.appendChild(relinkBtn);
  }

  function renderPicker(){
    var label = document.createElement('div');
    label.className = 'portal-picker-label';
    label.textContent = 'Link this portal to:';
    wrap.appendChild(label);

    var dropdown = document.createElement('div');
    dropdown.className = 'portal-dropdown';
    var trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'portal-dropdown-trigger mutating-control';
    trigger.innerHTML = '<span>Choose a workspace\u2026</span><span class="portal-dropdown-chevron">\u2304</span>';
    var list = document.createElement('div');
    list.className = 'portal-dropdown-list';
    list.hidden = true;

    var others = Object.keys(app.workspaceStore).filter(function(id){ return id !== state.id; });
    if (others.length === 0){
      var empty = document.createElement('div');
      empty.className = 'portal-dropdown-empty';
      empty.textContent = 'No other workspaces yet';
      list.appendChild(empty);
    } else {
      others.forEach(function(id){
        var ws = app.workspaceStore[id];
        var item = document.createElement('button');
        item.type = 'button';
        item.className = 'portal-dropdown-item';
        item.textContent = ws.name;
        item.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
        item.addEventListener('click', function(e){
          e.stopPropagation();
          node.linkedWorkspaceId = id;
          list.hidden = true;
          render();
        });
        list.appendChild(item);
      });
    }

    trigger.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
    trigger.addEventListener('click', function(e){
      e.stopPropagation();
      list.hidden = !list.hidden;
    });

    dropdown.appendChild(trigger);
    dropdown.appendChild(list);
    wrap.appendChild(dropdown);

    var divider = document.createElement('div');
    divider.className = 'portal-divider';
    divider.innerHTML = '<span>or</span>';
    wrap.appendChild(divider);

    var createBtn = document.createElement('button');
    createBtn.type = 'button';
    createBtn.className = 'portal-create-btn mutating-control';
    createBtn.textContent = '+ Create New Linked Workspace';
    createBtn.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
    createBtn.addEventListener('click', function(e){
      e.stopPropagation();
      createAndLinkNewPortalWorkspace(node);
    });
    wrap.appendChild(createBtn);
  }

  function render(){
    wrap.innerHTML = '';
    var linkedWs = node.linkedWorkspaceId ? app.workspaceStore[node.linkedWorkspaceId] : null;
    if (node.linkedWorkspaceId && !linkedWs) node.linkedWorkspaceId = null;
    wrap.classList.toggle('portal-linked', !!linkedWs);
    wrap.classList.toggle('portal-unlinked', !linkedWs);
    if (linkedWs) renderLinked(linkedWs); else renderPicker();
  }

  node._refreshPortalBody = render;
  render();
  return wrap;
}

/* ---------- Body builder: table ---------- */
function parseTableData(contentStr){
  if (contentStr){
    try {
      var parsed = JSON.parse(contentStr);
      if (parsed && Array.isArray(parsed.cells) && parsed.cells.length > 0 && Array.isArray(parsed.cells[0])) return parsed;
    } catch(e){ /* fall through to default */ }
  }
  return { cells: [['',''],['','']] };
}
function buildTableBody(node){
  var wrap = document.createElement('div');
  wrap.className = 'node-body table-body';

  var scrollWrap = document.createElement('div');
  scrollWrap.className = 'table-scroll';
  var table = document.createElement('table');
  table.className = 'node-table';
  scrollWrap.appendChild(table);

  var toolbar = document.createElement('div');
  toolbar.className = 'table-toolbar';
  var addRowBtn = document.createElement('button');
  addRowBtn.type = 'button';
  addRowBtn.className = 'table-add-btn mutating-control';
  addRowBtn.textContent = '+ Row';
  var addColBtn = document.createElement('button');
  addColBtn.type = 'button';
  addColBtn.className = 'table-add-btn mutating-control';
  addColBtn.textContent = '+ Col';
  toolbar.appendChild(addRowBtn);
  toolbar.appendChild(addColBtn);

  var data = parseTableData(node.content);
  if (!node.content) node.content = JSON.stringify(data);

  function persist(){ node.content = JSON.stringify(data); }

  function renderTable(){
    table.innerHTML = '';
    data.cells.forEach(function(rowArr, rIdx){
      var tr = document.createElement('tr');
      rowArr.forEach(function(cellText, cIdx){
        var td = document.createElement(rIdx === 0 ? 'th' : 'td');
        if (rIdx === 0) td.scope = 'col';
        td.contentEditable = 'true';
        td.textContent = cellText;
        function sync(){ data.cells[rIdx][cIdx] = td.textContent; persist(); }
        td.addEventListener('input', sync);
        td.addEventListener('blur', sync);
        td.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
        tr.appendChild(td);
      });
      table.appendChild(tr);
    });
  }

  addRowBtn.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  addRowBtn.addEventListener('click', function(e){
    e.stopPropagation();
    if (app.readerMode) return;
    var cols = data.cells[0] ? data.cells[0].length : 1;
    var newRow = [];
    for (var i=0;i<cols;i++) newRow.push('');
    data.cells.push(newRow);
    persist();
    renderTable();
  });
  addColBtn.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  addColBtn.addEventListener('click', function(e){
    e.stopPropagation();
    if (app.readerMode) return;
    data.cells.forEach(function(row){ row.push(''); });
    persist();
    renderTable();
  });

  renderTable();
  wrap.appendChild(scrollWrap);
  wrap.appendChild(toolbar);
  return wrap;
}

/* ---------- Body builder: checklist ---------- */
function parseChecklistData(contentStr){
  if (contentStr){
    try {
      var parsed = JSON.parse(contentStr);
      if (parsed && Array.isArray(parsed.items)) return parsed;
    } catch(e){ /* fall through */ }
  }
  return { items: [{ text:'', done:false }] };
}
function buildChecklistBody(node){
  var wrap = document.createElement('div');
  wrap.className = 'node-body checklist-body';
  var list = document.createElement('div');
  list.className = 'checklist-list';
  var addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'checklist-add-btn mutating-control';
  addBtn.textContent = '+ Item';

  var data = parseChecklistData(node.content);
  if (!node.content) node.content = JSON.stringify(data);
  function persist(){ node.content = JSON.stringify(data); }

  function renderList(){
    list.innerHTML = '';
    data.items.forEach(function(item, idx){
      var row = document.createElement('div');
      row.className = 'checklist-row';
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.className = 'checklist-checkbox mutating-control';
      cb.checked = !!item.done;
      cb.setAttribute('aria-label', item.text || 'Checklist item');
      cb.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
      cb.addEventListener('change', function(){
        if (app.readerMode) { cb.checked = item.done; return; }
        item.done = cb.checked; persist();
        text.classList.toggle('done', item.done);
      });
      var text = document.createElement('input');
      text.type = 'text';
      text.className = 'checklist-text' + (item.done ? ' done' : '');
      text.value = item.text;
      text.placeholder = 'Item\u2026';
      text.addEventListener('input', function(){ item.text = text.value; persist(); });
      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'checklist-del mutating-control';
      del.textContent = '\u00D7';
      del.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
      del.addEventListener('click', function(e){
        e.stopPropagation();
        if (app.readerMode) return;
        data.items.splice(idx, 1);
        if (data.items.length === 0) data.items.push({ text:'', done:false });
        persist(); renderList();
      });
      row.appendChild(cb); row.appendChild(text); row.appendChild(del);
      list.appendChild(row);
    });
  }
  addBtn.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  addBtn.addEventListener('click', function(e){
    e.stopPropagation();
    if (app.readerMode) return;
    data.items.push({ text:'', done:false });
    persist(); renderList();
  });

  renderList();
  wrap.appendChild(list);
  wrap.appendChild(addBtn);
  return wrap;
}

/* ---------- Body builder: code snippet (reference display, not execution) ---------- */
function parseCodeSnippetData(contentStr){
  if (contentStr){
    try {
      var parsed = JSON.parse(contentStr);
      if (parsed && typeof parsed.code === 'string') return parsed;
    } catch(e){ /* fall through */ }
  }
  return { code:'', lang:'' };
}
function buildCodeSnippetBody(node){
  var wrap = document.createElement('div');
  wrap.className = 'node-body codesnippet-body';
  var data = parseCodeSnippetData(node.content);
  if (!node.content) node.content = JSON.stringify(data);
  function persist(){ node.content = JSON.stringify(data); }

  var topRow = document.createElement('div');
  topRow.className = 'codesnippet-toprow';
  var langInput = document.createElement('input');
  langInput.type = 'text';
  langInput.className = 'codesnippet-lang';
  langInput.placeholder = 'language';
  langInput.value = data.lang || '';
  langInput.maxLength = 20;
  langInput.addEventListener('input', function(){ data.lang = langInput.value; persist(); });
  var copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'codesnippet-copy mutating-control';
  copyBtn.textContent = 'Copy';
  copyBtn.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  copyBtn.addEventListener('click', function(e){
    e.stopPropagation();
    if (navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(data.code).then(function(){
        copyBtn.textContent = 'Copied!';
        setTimeout(function(){ copyBtn.textContent = 'Copy'; }, 1200);
      }).catch(function(){ /* clipboard permission denied — silently ignore */ });
    }
  });
  topRow.appendChild(langInput);
  topRow.appendChild(copyBtn);

  var code = document.createElement('textarea');
  code.className = 'codesnippet-code';
  code.placeholder = 'Paste or write code to keep as reference\u2026';
  code.spellcheck = false;
  code.value = data.code || '';
  code.addEventListener('input', function(){ data.code = code.value; persist(); });

  wrap.appendChild(topRow);
  wrap.appendChild(code);
  return wrap;
}

/* ---------- Body builder: countdown ---------- */
function parseCountdownData(contentStr){
  if (contentStr){
    try {
      var parsed = JSON.parse(contentStr);
      if (parsed && typeof parsed === 'object') return { target: parsed.target || '' };
    } catch(e){ /* fall through */ }
  }
  return { target: '' };
}
function buildCountdownBody(node){
  var wrap = document.createElement('div');
  wrap.className = 'node-body countdown-body';
  var data = parseCountdownData(node.content);
  if (!node.content) node.content = JSON.stringify(data);

  var input = document.createElement('input');
  input.type = 'datetime-local';
  input.className = 'countdown-input mutating-control';
  input.value = data.target || '';

  var display = document.createElement('div');
  display.className = 'countdown-display';

  function render(){
    if (!data.target){ display.textContent = 'Set a target date'; return; }
    var targetMs = new Date(data.target).getTime();
    if (isNaN(targetMs)){ display.textContent = 'Invalid date'; return; }
    var diff = targetMs - Date.now();
    if (diff <= 0){ display.textContent = '\u2728 Arrived'; display.classList.add('countdown-done'); return; }
    display.classList.remove('countdown-done');
    var s = Math.floor(diff/1000);
    var d = Math.floor(s/86400); s -= d*86400;
    var h = Math.floor(s/3600); s -= h*3600;
    var m = Math.floor(s/60); s -= m*60;
    display.textContent = d + 'd ' + h + 'h ' + m + 'm ' + s + 's';
  }
  input.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  function commitTarget(){
    data.target = input.value;
    node.content = JSON.stringify(data);
    render();
  }
  input.addEventListener('input', commitTarget);
  input.addEventListener('change', commitTarget); /* some native datetime pickers only fire change on commit */

  render();
  var intervalId = setInterval(function(){
    if (!display.isConnected){ clearInterval(intervalId); return; }
    render();
  }, 1000);

  wrap.appendChild(display);
  wrap.appendChild(input);
  return wrap;
}

/* ---------- Body builder: bookmark / link card ---------- */
function buildBookmarkBody(node){
  var wrap = document.createElement('div');
  wrap.className = 'node-body bookmark-body';

  var urlInput = document.createElement('input');
  urlInput.type = 'text';
  urlInput.className = 'bookmark-url-input mutating-control';
  urlInput.placeholder = 'Paste a URL\u2026';
  urlInput.value = node.content || '';

  var card = document.createElement('a');
  card.className = 'bookmark-card';
  card.target = '_blank';
  card.rel = 'noopener noreferrer';

  function normalize(v){
    v = (v||'').trim();
    if (!v) return '';
    if (!/^https?:\/\//i.test(v)) v = 'https://' + v;
    return v;
  }
  function render(){
    var url = node.content || '';
    if (!url){ card.style.display = 'none'; return; }
    card.style.display = '';
    card.href = url;
    var domain = '';
    try { domain = new URL(url).hostname.replace(/^www\./, ''); } catch(e){ domain = url; }
    card.innerHTML = '';
    var favicon = document.createElement('div');
    favicon.className = 'bookmark-favicon';
    favicon.textContent = domain.charAt(0).toUpperCase();
    var info = document.createElement('div');
    info.className = 'bookmark-info';
    var domainLabel = document.createElement('div');
    domainLabel.className = 'bookmark-domain';
    domainLabel.textContent = domain;
    var openLabel = document.createElement('div');
    openLabel.className = 'bookmark-open';
    openLabel.textContent = 'Open \u2197';
    info.appendChild(domainLabel);
    info.appendChild(openLabel);
    card.appendChild(favicon);
    card.appendChild(info);
  }
  urlInput.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  urlInput.addEventListener('change', function(){
    node.content = normalize(urlInput.value);
    urlInput.value = node.content;
    render();
  });

  render();
  wrap.appendChild(urlInput);
  wrap.appendChild(card);
  return wrap;
}

/* ---------- Body builder: calculator (hand-rolled arithmetic parser — no eval) ---------- */
function evalArithmetic(expr){
  var pos = 0;
  function peek(){ return expr[pos]; }
  function isDigit(c){ return c >= '0' && c <= '9'; }
  function skipSpace(){ while (peek() === ' ') pos++; }
  function parseNumber(){
    skipSpace();
    var start = pos;
    while (pos < expr.length && (isDigit(peek()) || peek() === '.')) pos++;
    if (pos === start) throw new Error('Expected number');
    return parseFloat(expr.slice(start, pos));
  }
  function parseFactor(){
    skipSpace();
    if (peek() === '-'){ pos++; return -parseFactor(); }
    if (peek() === '+'){ pos++; return parseFactor(); }
    if (peek() === '('){
      pos++;
      var v = parseExpr();
      skipSpace();
      if (peek() !== ')') throw new Error('Expected )');
      pos++;
      return v;
    }
    return parseNumber();
  }
  function parseTerm(){
    var v = parseFactor();
    skipSpace();
    while (peek() === '*' || peek() === '/' || peek() === '%'){
      var op = peek(); pos++;
      var rhs = parseFactor();
      if (op === '*') v *= rhs; else if (op === '/') v /= rhs; else v %= rhs;
      skipSpace();
    }
    return v;
  }
  function parseExpr(){
    var v = parseTerm();
    skipSpace();
    while (peek() === '+' || peek() === '-'){
      var op = peek(); pos++;
      var rhs = parseTerm();
      v = op === '+' ? v + rhs : v - rhs;
      skipSpace();
    }
    return v;
  }
  var result = parseExpr();
  skipSpace();
  if (pos < expr.length) throw new Error('Unexpected "' + expr[pos] + '"');
  return result;
}
function buildCalculatorBody(node){
  var wrap = document.createElement('div');
  wrap.className = 'node-body calculator-body';
  var lines = document.createElement('textarea');
  lines.className = 'calculator-lines';
  lines.placeholder = '12 * (3 + 4)\n100 / 8\n2.5 + 1.5';
  lines.spellcheck = false;
  lines.value = node.content || '';
  var results = document.createElement('div');
  results.className = 'calculator-results';

  function render(){
    results.innerHTML = '';
    var rows = lines.value.split('\n');
    rows.forEach(function(row){
      var div = document.createElement('div');
      div.className = 'calculator-result-row';
      if (!row.trim()){ div.innerHTML = '&nbsp;'; results.appendChild(div); return; }
      try {
        var v = evalArithmetic(row);
        div.textContent = '= ' + (Math.round(v*1e6)/1e6);
      } catch(e){
        div.textContent = '\u2014';
        div.classList.add('calculator-error');
      }
      results.appendChild(div);
    });
  }
  lines.addEventListener('input', function(){ node.content = lines.value; render(); });
  lines.addEventListener('scroll', function(){ results.scrollTop = lines.scrollTop; });

  render();
  var row1 = document.createElement('div');
  row1.className = 'calculator-row';
  row1.appendChild(lines);
  row1.appendChild(results);
  wrap.appendChild(row1);
  return wrap;
}

/* ---------- Body builder: AI prompt ---------- */
function buildAiPromptBody(node){
  var wrap = document.createElement('div');
  wrap.className = 'node-body aiprompt-body';
  var textarea = document.createElement('textarea');
  textarea.className = 'aiprompt-text';
  textarea.placeholder = 'A reusable prompt or instruction block\u2026';
  textarea.value = node.content || '';
  textarea.addEventListener('input', function(){ node.content = textarea.value; });
  var copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'aiprompt-copy mutating-control';
  copyBtn.textContent = '\u2726 Copy Prompt';
  copyBtn.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  copyBtn.addEventListener('click', function(e){
    e.stopPropagation();
    if (navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(textarea.value).then(function(){
        copyBtn.textContent = 'Copied!';
        setTimeout(function(){ copyBtn.textContent = '\u2726 Copy Prompt'; }, 1200);
      }).catch(function(){});
    }
  });
  wrap.appendChild(textarea);
  wrap.appendChild(copyBtn);
  return wrap;
}

/* ---------- Body builder: color palette ---------- */
function parsePaletteData(contentStr){
  if (contentStr){
    try {
      var parsed = JSON.parse(contentStr);
      if (parsed && Array.isArray(parsed.colors)) return parsed;
    } catch(e){ /* fall through */ }
  }
  return { colors: ['#8b5cf6', '#35e8e0'] };
}
function buildColorPaletteBody(node){
  var wrap = document.createElement('div');
  wrap.className = 'node-body colorpalette-body';
  var data = parsePaletteData(node.content);
  if (!node.content) node.content = JSON.stringify(data);
  function persist(){ node.content = JSON.stringify(data); }

  var swatchRow = document.createElement('div');
  swatchRow.className = 'palette-swatches';

  function renderSwatches(){
    swatchRow.innerHTML = '';
    data.colors.forEach(function(hex, idx){
      var sw = document.createElement('div');
      sw.className = 'palette-swatch';
      sw.style.background = hex;
      var label = document.createElement('div');
      label.className = 'palette-hex';
      label.textContent = hex;
      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'palette-del mutating-control';
      del.textContent = '\u00D7';
      del.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
      del.addEventListener('click', function(e){
        e.stopPropagation();
        if (app.readerMode) return;
        data.colors.splice(idx, 1);
        persist(); renderSwatches();
      });
      sw.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
      sw.addEventListener('click', function(){
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(hex).catch(function(){});
      });
      sw.appendChild(label);
      sw.appendChild(del);
      swatchRow.appendChild(sw);
    });
  }
  var addRow = document.createElement('div');
  addRow.className = 'palette-add-row';
  var picker = document.createElement('input');
  picker.type = 'color';
  picker.className = 'palette-picker mutating-control';
  picker.value = '#8b5cf6';
  picker.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  var addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'palette-add-btn mutating-control';
  addBtn.textContent = '+ Add Color';
  addBtn.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  addBtn.addEventListener('click', function(e){
    e.stopPropagation();
    if (app.readerMode) return;
    data.colors.push(picker.value);
    persist(); renderSwatches();
  });
  addRow.appendChild(picker);
  addRow.appendChild(addBtn);

  renderSwatches();
  wrap.appendChild(swatchRow);
  wrap.appendChild(addRow);
  return wrap;
}

/* ---------- Body builder: habit tracker ---------- */
function parseHabitData(contentStr){
  if (contentStr){
    try {
      var parsed = JSON.parse(contentStr);
      if (parsed && typeof parsed.days === 'object') return parsed;
    } catch(e){ /* fall through */ }
  }
  return { days: {} };
}
function isoDate(d){ return d.toISOString().slice(0,10); }
function buildHabitTrackerBody(node){
  var wrap = document.createElement('div');
  wrap.className = 'node-body habittracker-body';
  var data = parseHabitData(node.content);
  if (!node.content) node.content = JSON.stringify(data);

  var grid = document.createElement('div');
  grid.className = 'habit-grid';
  var today = new Date();
  var totalDays = 35;
  for (var i = totalDays - 1; i >= 0; i--){
    (function(i){
      var d = new Date(today.getTime() - i*86400000);
      var key = isoDate(d);
      var cell = document.createElement('div');
      cell.className = 'habit-cell mutating-control' + (data.days[key] ? ' done' : '');
      cell.title = key;
      cell.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
      cell.addEventListener('click', function(e){
        e.stopPropagation();
        if (app.readerMode) return;
        data.days[key] = !data.days[key];
        node.content = JSON.stringify(data);
        cell.classList.toggle('done', !!data.days[key]);
      });
      grid.appendChild(cell);
    })(i);
  }
  var caption = document.createElement('div');
  caption.className = 'habit-caption';
  caption.textContent = 'Last 35 days \u2014 click a day to toggle';

  wrap.appendChild(grid);
  wrap.appendChild(caption);
  return wrap;
}

/* ---------- Body builder: random picker ---------- */
function parsePickerData(contentStr){
  if (contentStr){
    try {
      var parsed = JSON.parse(contentStr);
      if (parsed && Array.isArray(parsed.options)) return parsed;
    } catch(e){ /* fall through */ }
  }
  return { options: ['Option A', 'Option B'] };
}
function buildRandomPickerBody(node){
  var wrap = document.createElement('div');
  wrap.className = 'node-body randompicker-body';
  var data = parsePickerData(node.content);
  if (!node.content) node.content = JSON.stringify(data);
  function persist(){ node.content = JSON.stringify(data); }

  var list = document.createElement('div');
  list.className = 'picker-list';
  function renderList(){
    list.innerHTML = '';
    data.options.forEach(function(opt, idx){
      var row = document.createElement('div');
      row.className = 'picker-row';
      var text = document.createElement('input');
      text.type = 'text';
      text.className = 'picker-option-input';
      text.value = opt;
      text.addEventListener('input', function(){ data.options[idx] = text.value; persist(); });
      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'picker-del mutating-control';
      del.textContent = '\u00D7';
      del.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
      del.addEventListener('click', function(e){
        e.stopPropagation();
        if (app.readerMode) return;
        data.options.splice(idx, 1);
        if (data.options.length === 0) data.options.push('Option A');
        persist(); renderList();
      });
      row.appendChild(text); row.appendChild(del);
      list.appendChild(row);
    });
  }
  var addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'picker-add-btn mutating-control';
  addBtn.textContent = '+ Option';
  addBtn.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  addBtn.addEventListener('click', function(e){
    e.stopPropagation();
    if (app.readerMode) return;
    data.options.push('Option ' + (data.options.length + 1));
    persist(); renderList();
  });

  var pickBtn = document.createElement('button');
  pickBtn.type = 'button';
  pickBtn.className = 'picker-pick-btn mutating-control';
  pickBtn.textContent = '\u2682 Pick!';
  var resultEl = document.createElement('div');
  resultEl.className = 'picker-result';
  pickBtn.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  pickBtn.addEventListener('click', function(e){
    e.stopPropagation();
    if (app.readerMode) return;
    var valid = data.options.filter(function(o){ return o.trim(); });
    if (valid.length === 0) return;
    var spins = 12;
    var i = 0;
    var intervalId = setInterval(function(){
      resultEl.textContent = valid[Math.floor(Math.random()*valid.length)];
      i++;
      if (i >= spins){
        clearInterval(intervalId);
        resultEl.classList.add('picker-result-final');
        playTick();
      }
    }, 70);
  });

  renderList();
  wrap.appendChild(list);
  wrap.appendChild(addBtn);
  wrap.appendChild(pickBtn);
  wrap.appendChild(resultEl);
  return wrap;
}

/* ---------- Body builder: rating ---------- */
function parseRatingData(contentStr){
  if (contentStr){
    try {
      var parsed = JSON.parse(contentStr);
      if (parsed && typeof parsed === 'object') return { rating: parsed.rating||0, notes: parsed.notes||'' };
    } catch(e){ /* fall through */ }
  }
  return { rating: 0, notes: '' };
}
function buildRatingBody(node){
  var wrap = document.createElement('div');
  wrap.className = 'node-body rating-body';
  var data = parseRatingData(node.content);
  if (!node.content) node.content = JSON.stringify(data);
  function persist(){ node.content = JSON.stringify(data); }

  var stars = document.createElement('div');
  stars.className = 'rating-stars';
  function renderStars(){
    stars.innerHTML = '';
    for (var i=1;i<=5;i++){
      (function(i){
        var star = document.createElement('span');
        star.className = 'rating-star mutating-control' + (i <= data.rating ? ' filled' : '');
        star.textContent = '\u2605';
        star.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
        star.addEventListener('click', function(e){
          e.stopPropagation();
          if (app.readerMode) return;
          data.rating = (data.rating === i) ? 0 : i;
          persist(); renderStars();
        });
        stars.appendChild(star);
      })(i);
    }
  }
  var notes = document.createElement('textarea');
  notes.className = 'rating-notes';
  notes.placeholder = 'Notes\u2026';
  notes.value = data.notes || '';
  notes.addEventListener('input', function(){ data.notes = notes.value; persist(); });

  renderStars();
  wrap.appendChild(stars);
  wrap.appendChild(notes);
  return wrap;
}

/* ---------- Body builder: sketch / whiteboard ---------- */
function buildSketchBody(node){
  var wrap = document.createElement('div');
  wrap.className = 'node-body sketch-body';
  var canvasWrap = document.createElement('div');
  canvasWrap.className = 'sketch-canvas-wrap';
  var canvas = document.createElement('canvas');
  canvas.className = 'sketch-canvas';
  canvas.width = 600; canvas.height = 420;
  var sctx = canvas.getContext('2d');
  sctx.lineCap = 'round'; sctx.lineJoin = 'round'; sctx.lineWidth = 3; sctx.strokeStyle = '#e8e4f5';

  function persist(){ node.content = canvas.toDataURL('image/png'); }
  if (node.content){
    var img = new Image();
    img.onload = function(){ sctx.drawImage(img, 0, 0, canvas.width, canvas.height); };
    img.src = node.content;
  }

  var drawing = false;
  var last = null;
  function toCanvasPoint(e){
    var rect = canvas.getBoundingClientRect();
    return { x: (e.clientX-rect.left)/rect.width*canvas.width, y: (e.clientY-rect.top)/rect.height*canvas.height };
  }
  canvas.addEventListener('pointerdown', function(e){
    if (app.readerMode) return;
    e.stopPropagation();
    drawing = true;
    last = toCanvasPoint(e);
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', function(e){
    if (!drawing) return;
    e.stopPropagation();
    var pt = toCanvasPoint(e);
    sctx.beginPath(); sctx.moveTo(last.x, last.y); sctx.lineTo(pt.x, pt.y); sctx.stroke();
    last = pt;
  });
  function endStroke(e){
    if (!drawing) return;
    drawing = false;
    try { canvas.releasePointerCapture(e.pointerId); } catch(err){ /* already released */ }
    persist();
  }
  canvas.addEventListener('pointerup', endStroke);
  canvas.addEventListener('pointercancel', endStroke);

  var toolbar = document.createElement('div');
  toolbar.className = 'sketch-toolbar';
  var colorPicker = document.createElement('input');
  colorPicker.type = 'color';
  colorPicker.className = 'sketch-color mutating-control';
  colorPicker.value = '#e8e4f5';
  colorPicker.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  colorPicker.addEventListener('input', function(){ sctx.strokeStyle = colorPicker.value; });
  var clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.className = 'sketch-clear-btn mutating-control';
  clearBtn.textContent = 'Clear';
  clearBtn.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  clearBtn.addEventListener('click', function(e){
    e.stopPropagation();
    if (app.readerMode) return;
    sctx.clearRect(0,0,canvas.width,canvas.height);
    persist();
  });
  toolbar.appendChild(colorPicker);
  toolbar.appendChild(clearBtn);

  canvasWrap.appendChild(canvas);
  wrap.appendChild(canvasWrap);
  wrap.appendChild(toolbar);
  return wrap;
}

/* ---------- Body builder: flowchart (simple "A -> B" syntax, real BFS layered layout, real SVG) ---------- */
function parseFlowchartSyntax(text){
  var lines = text.split('\n').map(function(l){ return l.trim(); }).filter(Boolean);
  var nodeSet = {}; var edges = [];
  lines.forEach(function(line){
    var m = line.match(/^(.+?)\s*->\s*(.+)$/);
    if (m){
      var a = m[1].trim(), b = m[2].trim();
      if (a && b){ nodeSet[a] = true; nodeSet[b] = true; edges.push([a,b]); }
    } else if (line){
      nodeSet[line] = true;
    }
  });
  return { nodes: Object.keys(nodeSet), edges: edges };
}
function layoutFlowchart(nodes, edges){
  var incoming = {};
  nodes.forEach(function(n){ incoming[n] = 0; });
  edges.forEach(function(e){ if (incoming[e[1]] !== undefined) incoming[e[1]]++; });
  var depth = {};
  var queue = nodes.filter(function(n){ return incoming[n] === 0; });
  if (queue.length === 0 && nodes.length > 0) queue = [nodes[0]];
  queue.forEach(function(n){ depth[n] = 0; });
  var qi = 0;
  var guard = 0;
  while (qi < queue.length && guard < 2000){
    guard++;
    var cur = queue[qi++];
    edges.forEach(function(e){
      if (e[0] === cur){
        var nd = (depth[cur]||0) + 1;
        if (depth[e[1]] === undefined || nd > depth[e[1]]) depth[e[1]] = nd;
        if (queue.indexOf(e[1]) === -1) queue.push(e[1]);
      }
    });
  }
  nodes.forEach(function(n){ if (depth[n] === undefined) depth[n] = 0; });
  var rows = {};
  nodes.forEach(function(n){ var d = depth[n]; if (!rows[d]) rows[d] = []; rows[d].push(n); });
  var positions = {};
  Object.keys(rows).map(Number).sort(function(a,b){ return a-b; }).forEach(function(d){
    rows[d].forEach(function(n, i){ positions[n] = { col:i, row:d, count: rows[d].length }; });
  });
  return positions;
}
function buildFlowchartBody(node){
  var wrap = document.createElement('div');
  wrap.className = 'node-body flowchart-body';
  var editBtn = document.createElement('button');
  editBtn.type = 'button';
  editBtn.className = 'flowchart-edit-btn mutating-control';
  editBtn.textContent = 'Edit';

  var source = document.createElement('textarea');
  source.className = 'flowchart-source';
  source.placeholder = 'A -> B\nB -> C\nB -> D';
  source.value = node.content || '';
  source.style.display = 'none';

  var svgWrap = document.createElement('div');
  svgWrap.className = 'flowchart-svg-wrap';

  function render(){
    var parsed = parseFlowchartSyntax(source.value);
    if (parsed.nodes.length === 0){
      svgWrap.innerHTML = '<div class="flowchart-empty">A -&gt; B syntax, one relationship per line</div>';
      return;
    }
    var positions = layoutFlowchart(parsed.nodes, parsed.edges);
    var maxCols = 1, maxRow = 0;
    Object.keys(positions).forEach(function(n){
      var p = positions[n];
      if (p.count > maxCols) maxCols = p.count;
      if (p.row > maxRow) maxRow = p.row;
    });
    var markerId = 'fc-arrow-' + node.id;
    var svg = '';
    var isLinearChain = (maxCols === 1 && parsed.nodes.length >= 3 && parsed.edges.length === parsed.nodes.length - 1);

    if (isLinearChain){
      /* Bold 2-row horizontal pipeline (left-to-right top row, smooth drop, bottom row) */
      var nCount = parsed.nodes.length;
      var topCols = Math.ceil(nCount / 2);
      var boxW = 132, boxH = 44, gapX = 28, gapY = 48, padX = 16, padY = 18;
      var svgW = padX * 2 + topCols * boxW + (topCols - 1) * gapX;
      var rowsUsed = nCount > topCols ? 2 : 1;
      var svgH = padY * 2 + rowsUsed * boxH + (rowsUsed - 1) * gapY;
      var centers = {};
      parsed.nodes.forEach(function(n, idx){
        var row = idx < topCols ? 0 : 1;
        var rowItems = row === 0 ? topCols : (nCount - topCols);
        var colInRow = row === 0 ? idx : (idx - topCols);
        var rowW = rowItems * boxW + (rowItems - 1) * gapX;
        var startX = (svgW - rowW) / 2;
        var bx = startX + colInRow * (boxW + gapX);
        var by = padY + row * (boxH + gapY);
        centers[n] = { x: bx + boxW/2, y: by + boxH/2, boxX: bx, boxY: by, row: row, idx: idx };
      });
      svg = '<svg viewBox="0 0 ' + svgW + ' ' + svgH + '" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">';
      svg += '<defs><marker id="' + markerId + '" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="var(--accent-2)"/></marker></defs>';
      parsed.edges.forEach(function(e){
        var a = centers[e[0]], b = centers[e[1]];
        if (!a || !b) return;
        if (a.row === b.row){
          svg += '<line x1="' + (a.boxX + boxW) + '" y1="' + a.y + '" x2="' + (b.boxX - 4) + '" y2="' + b.y + '" stroke="var(--accent-2)" stroke-width="2" marker-end="url(#' + markerId + ')" opacity="0.88"/>';
        } else {
          var midY = a.boxY + boxH + gapY / 2;
          svg += '<path d="M' + a.x + ',' + (a.boxY + boxH) + ' L' + a.x + ',' + midY + ' L' + b.x + ',' + midY + ' L' + b.x + ',' + (b.boxY - 4) + '" fill="none" stroke="var(--accent-2)" stroke-width="2" stroke-linejoin="round" marker-end="url(#' + markerId + ')" opacity="0.88"/>';
        }
      });
      parsed.nodes.forEach(function(n, idx){
        var c = centers[n];
        svg += '<rect x="' + c.boxX + '" y="' + c.boxY + '" width="' + boxW + '" height="' + boxH + '" rx="9" fill="var(--accent-soft)" stroke="var(--accent-2)" stroke-width="1.6"/>';
        svg += '<text x="' + c.x + '" y="' + (c.y - 5) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--accent-2)" font-family="ui-monospace,monospace">0' + (idx + 1) + '</text>';
        svg += '<text x="' + c.x + '" y="' + (c.y + 11) + '" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--node-header-text)" font-family="var(--font-sans)">' + escapeHtml(n).slice(0,16) + '</text>';
      });
      svg += '</svg>';
    } else {
      var boxW = 128, boxH = 40, colGap = 24, rowGap = 40;
      var svgW = Math.max(280, maxCols * (boxW + colGap) + 16);
      var svgH = (maxRow + 1) * (boxH + rowGap) + 12;
      var centers = {};
      parsed.nodes.forEach(function(n){
        var p = positions[n];
        var rowWidth = p.count * (boxW + colGap) - colGap;
        var startX = (svgW - rowWidth) / 2;
        var x = startX + p.col * (boxW + colGap);
        var y = 14 + p.row * (boxH + rowGap);
        centers[n] = { x: x + boxW/2, y: y + boxH/2, boxX: x, boxY: y };
      });
      svg = '<svg viewBox="0 0 ' + svgW + ' ' + svgH + '" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">';
      svg += '<defs><marker id="' + markerId + '" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="var(--accent-2)"/></marker></defs>';
      parsed.edges.forEach(function(e){
        var a = centers[e[0]], b = centers[e[1]];
        if (!a || !b) return;
        svg += '<line x1="' + a.x + '" y1="' + (a.y+boxH/2) + '" x2="' + b.x + '" y2="' + (b.y-boxH/2-4) + '" stroke="var(--accent-2)" stroke-width="1.8" marker-end="url(#' + markerId + ')" opacity="0.85"/>';
      });
      parsed.nodes.forEach(function(n){
        var c = centers[n];
        svg += '<rect x="' + c.boxX + '" y="' + c.boxY + '" width="' + boxW + '" height="' + boxH + '" rx="8" fill="var(--accent-soft)" stroke="var(--accent-2)" stroke-width="1.5"/>';
        svg += '<text x="' + c.x + '" y="' + (c.y+4.5) + '" text-anchor="middle" font-size="12" font-weight="600" fill="var(--node-header-text)" font-family="var(--font-sans)">' + escapeHtml(n).slice(0,16) + '</text>';
      });
      svg += '</svg>';
    }
    svgWrap.innerHTML = svg;
  }

  editBtn.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  editBtn.addEventListener('click', function(e){
    e.stopPropagation();
    if (app.readerMode) return;
    var editing = source.style.display !== 'none';
    if (editing){
      source.style.display = 'none'; svgWrap.style.display = ''; editBtn.textContent = 'Edit'; render();
    } else {
      svgWrap.style.display = 'none'; source.style.display = ''; editBtn.textContent = 'Done'; source.focus();
    }
  });
  source.addEventListener('input', function(){ node.content = source.value; });

  render();
  wrap.appendChild(editBtn);
  wrap.appendChild(source);
  wrap.appendChild(svgWrap);
  return wrap;
}

/* ---------- Body builder: poll / decision ---------- */
function parsePollData(contentStr){
  if (contentStr){
    try { var parsed = JSON.parse(contentStr); if (parsed && Array.isArray(parsed.options)) return parsed; } catch(e){ /* fall through */ }
  }
  return { options: [{ text:'Option A', votes:0 }, { text:'Option B', votes:0 }] };
}
function buildPollBody(node){
  var wrap = document.createElement('div');
  wrap.className = 'node-body poll-body';
  var data = parsePollData(node.content);
  if (!node.content) node.content = JSON.stringify(data);
  function persist(){ node.content = JSON.stringify(data); }

  var list = document.createElement('div');
  list.className = 'poll-list';
  function renderList(){
    list.innerHTML = '';
    var total = data.options.reduce(function(s,o){ return s+o.votes; }, 0);
    data.options.forEach(function(opt){
      var row = document.createElement('div');
      row.className = 'poll-row';
      var topLine = document.createElement('div');
      topLine.className = 'poll-row-top';
      var text = document.createElement('input');
      text.type = 'text';
      text.className = 'poll-option-input';
      text.value = opt.text;
      text.addEventListener('input', function(){ opt.text = text.value; persist(); });
      var pct = total > 0 ? Math.round(opt.votes/total*100) : 0;
      var pctLabel = document.createElement('span');
      pctLabel.className = 'poll-pct';
      pctLabel.textContent = opt.votes + ' (' + pct + '%)';
      topLine.appendChild(text); topLine.appendChild(pctLabel);
      var barTrack = document.createElement('div');
      barTrack.className = 'poll-bar-track';
      var bar = document.createElement('div');
      bar.className = 'poll-bar-fill';
      bar.style.width = pct + '%';
      barTrack.appendChild(bar);
      var voteBtn = document.createElement('button');
      voteBtn.type = 'button';
      voteBtn.className = 'poll-vote-btn mutating-control';
      voteBtn.textContent = 'Vote';
      voteBtn.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
      voteBtn.addEventListener('click', function(e){
        e.stopPropagation();
        if (app.readerMode) return;
        opt.votes++; persist(); renderList();
      });
      row.appendChild(topLine); row.appendChild(barTrack); row.appendChild(voteBtn);
      list.appendChild(row);
    });
  }
  var addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'poll-add-btn mutating-control';
  addBtn.textContent = '+ Option';
  addBtn.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  addBtn.addEventListener('click', function(e){
    e.stopPropagation();
    if (app.readerMode) return;
    data.options.push({ text: 'Option ' + (data.options.length+1), votes: 0 });
    persist(); renderList();
  });

  renderList();
  wrap.appendChild(list);
  wrap.appendChild(addBtn);
  return wrap;
}

/* ---------- Body builder: contact card ---------- */
function parseContactData(contentStr){
  if (contentStr){
    try { var p = JSON.parse(contentStr); if (p && typeof p === 'object') return p; } catch(e){ /* fall through */ }
  }
  return { role:'', email:'', phone:'', notes:'' };
}
function buildContactCardBody(node){
  var wrap = document.createElement('div');
  wrap.className = 'node-body contactcard-body';
  var data = parseContactData(node.content);
  if (!node.content) node.content = JSON.stringify(data);
  function persist(){ node.content = JSON.stringify(data); }

  function field(key, placeholder, type){
    var f = document.createElement('input');
    f.type = type || 'text';
    f.className = 'contactcard-field';
    f.placeholder = placeholder;
    f.value = data[key] || '';
    f.addEventListener('input', function(){ data[key] = f.value; persist(); });
    return f;
  }
  var notes = document.createElement('textarea');
  notes.className = 'contactcard-notes';
  notes.placeholder = 'Notes\u2026';
  notes.value = data.notes || '';
  notes.addEventListener('input', function(){ data.notes = notes.value; persist(); });

  wrap.appendChild(field('role', 'Role / Company'));
  wrap.appendChild(field('email', 'Email', 'email'));
  wrap.appendChild(field('phone', 'Phone', 'tel'));
  wrap.appendChild(notes);
  return wrap;
}

/* ---------- Body builder: location pin ---------- */
function buildLocationPinBody(node){
  var wrap = document.createElement('div');
  wrap.className = 'node-body locationpin-body';
  var addrInput = document.createElement('input');
  addrInput.type = 'text';
  addrInput.className = 'locationpin-input';
  addrInput.placeholder = 'Address or place name\u2026';
  addrInput.value = node.content || '';

  var openLink = document.createElement('a');
  openLink.className = 'locationpin-open mutating-control';
  openLink.target = '_blank';
  openLink.rel = 'noopener noreferrer';
  openLink.textContent = '\u2691 Open in Maps';
  function updateLink(){
    var q = encodeURIComponent(node.content || '');
    openLink.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
  }
  addrInput.addEventListener('input', function(){ node.content = addrInput.value; updateLink(); });
  updateLink();

  wrap.appendChild(addrInput);
  wrap.appendChild(openLink);
  return wrap;
}

/* ---------- Body builder: expense tracker ---------- */
function parseExpenseData(contentStr){
  if (contentStr){
    try { var p = JSON.parse(contentStr); if (p && Array.isArray(p.entries)) return p; } catch(e){ /* fall through */ }
  }
  return { entries: [] };
}
function buildExpenseTrackerBody(node){
  var wrap = document.createElement('div');
  wrap.className = 'node-body expensetracker-body';
  var data = parseExpenseData(node.content);
  if (!node.content) node.content = JSON.stringify(data);
  function persist(){ node.content = JSON.stringify(data); }

  var list = document.createElement('div');
  list.className = 'expense-list';
  var totalEl = document.createElement('div');
  totalEl.className = 'expense-total';
  function renderTotal(){
    var total = data.entries.reduce(function(s,e){ return s + (parseFloat(e.amount)||0); }, 0);
    totalEl.textContent = 'Total: ' + total.toFixed(2);
  }
  function renderList(){
    list.innerHTML = '';
    data.entries.forEach(function(entry, idx){
      var row = document.createElement('div');
      row.className = 'expense-row';
      var label = document.createElement('input');
      label.type = 'text';
      label.className = 'expense-label';
      label.placeholder = 'Item';
      label.value = entry.label;
      label.addEventListener('input', function(){ entry.label = label.value; persist(); });
      var amount = document.createElement('input');
      amount.type = 'number';
      amount.step = '0.01';
      amount.className = 'expense-amount';
      amount.value = entry.amount;
      amount.addEventListener('input', function(){ entry.amount = parseFloat(amount.value) || 0; persist(); renderTotal(); });
      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'expense-del mutating-control';
      del.textContent = '\u00D7';
      del.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
      del.addEventListener('click', function(e){
        e.stopPropagation();
        if (app.readerMode) return;
        data.entries.splice(idx,1); persist(); renderList();
      });
      row.appendChild(label); row.appendChild(amount); row.appendChild(del);
      list.appendChild(row);
    });
    renderTotal();
  }
  var addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'expense-add-btn mutating-control';
  addBtn.textContent = '+ Entry';
  addBtn.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  addBtn.addEventListener('click', function(e){
    e.stopPropagation();
    if (app.readerMode) return;
    data.entries.push({ label:'', amount:0 });
    persist(); renderList();
  });

  renderList();
  wrap.appendChild(list);
  wrap.appendChild(addBtn);
  wrap.appendChild(totalEl);
  return wrap;
}

/* ---------- Body builder: password generator (Web Crypto, not Math.random) ---------- */
function parsePasswordGenData(contentStr){
  if (contentStr){
    try { var p = JSON.parse(contentStr); if (p && typeof p === 'object') return p; } catch(e){ /* fall through */ }
  }
  return { length: 16, upper:true, lower:true, numbers:true, symbols:true, last:'' };
}
function generateSecureString(opts){
  var chars = '';
  if (opts.upper) chars += 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  if (opts.lower) chars += 'abcdefghijkmnpqrstuvwxyz';
  if (opts.numbers) chars += '23456789';
  if (opts.symbols) chars += '!@#$%^&*-_=+';
  if (!chars) chars = 'abcdefghijkmnpqrstuvwxyz';
  var len = opts.length || 16;
  var arr = new Uint32Array(len);
  if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(arr);
  else for (var i=0;i<len;i++) arr[i] = Math.floor(Math.random()*4294967295);
  var out = '';
  for (var j=0;j<len;j++) out += chars[arr[j] % chars.length];
  return out;
}
function buildPasswordGenBody(node){
  var wrap = document.createElement('div');
  wrap.className = 'node-body passwordgen-body';
  var data = parsePasswordGenData(node.content);
  if (!node.content) node.content = JSON.stringify(data);
  function persist(){ node.content = JSON.stringify(data); }

  var display = document.createElement('div');
  display.className = 'passwordgen-display';
  display.textContent = data.last || '\u2014';

  var lengthRow = document.createElement('div');
  lengthRow.className = 'passwordgen-length-row';
  var lengthLabel = document.createElement('span');
  lengthLabel.className = 'passwordgen-length-label';
  lengthLabel.textContent = 'Length: ' + data.length;
  var lengthSlider = document.createElement('input');
  lengthSlider.type = 'range';
  lengthSlider.min = 8; lengthSlider.max = 32;
  lengthSlider.className = 'passwordgen-slider mutating-control';
  lengthSlider.value = data.length;
  lengthSlider.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  lengthSlider.addEventListener('input', function(){
    data.length = parseInt(lengthSlider.value, 10);
    lengthLabel.textContent = 'Length: ' + data.length;
    persist();
  });
  lengthRow.appendChild(lengthLabel);
  lengthRow.appendChild(lengthSlider);

  var toggleRow = document.createElement('div');
  toggleRow.className = 'passwordgen-toggles';
  function toggle(key, label){
    var t = document.createElement('label');
    t.className = 'passwordgen-toggle';
    var cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.className = 'mutating-control';
    cb.checked = !!data[key];
    cb.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
    cb.addEventListener('change', function(){ data[key] = cb.checked; persist(); });
    t.appendChild(cb);
    t.appendChild(document.createTextNode(label));
    return t;
  }
  toggleRow.appendChild(toggle('upper','A-Z'));
  toggleRow.appendChild(toggle('lower','a-z'));
  toggleRow.appendChild(toggle('numbers','0-9'));
  toggleRow.appendChild(toggle('symbols','!@#'));

  var actionRow = document.createElement('div');
  actionRow.className = 'passwordgen-actions';
  var genBtn = document.createElement('button');
  genBtn.type = 'button';
  genBtn.className = 'passwordgen-gen-btn mutating-control';
  genBtn.textContent = 'Generate';
  genBtn.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  genBtn.addEventListener('click', function(e){
    e.stopPropagation();
    if (app.readerMode) return;
    data.last = generateSecureString(data);
    display.textContent = data.last;
    persist();
  });
  var copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'passwordgen-copy-btn mutating-control';
  copyBtn.textContent = 'Copy';
  copyBtn.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  copyBtn.addEventListener('click', function(e){
    e.stopPropagation();
    if (data.last && navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(data.last).then(function(){
        copyBtn.textContent = 'Copied!';
        setTimeout(function(){ copyBtn.textContent = 'Copy'; }, 1200);
      }).catch(function(){});
    }
  });
  actionRow.appendChild(genBtn);
  actionRow.appendChild(copyBtn);

  wrap.appendChild(display);
  wrap.appendChild(lengthRow);
  wrap.appendChild(toggleRow);
  wrap.appendChild(actionRow);
  return wrap;
}

/* ---------- Body builder: weekly schedule ---------- */
var WEEKDAY_KEYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
function parseWeeklyData(contentStr){
  if (contentStr){
    try { var p = JSON.parse(contentStr); if (p && typeof p.days === 'object') return p; } catch(e){ /* fall through */ }
  }
  var days = {};
  WEEKDAY_KEYS.forEach(function(d){ days[d] = ''; });
  return { days: days };
}
function buildWeeklyScheduleBody(node){
  var wrap = document.createElement('div');
  wrap.className = 'node-body weeklyschedule-body';
  var data = parseWeeklyData(node.content);
  if (!node.content) node.content = JSON.stringify(data);

  var grid = document.createElement('div');
  grid.className = 'weekly-grid';
  WEEKDAY_KEYS.forEach(function(day){
    var cell = document.createElement('div');
    cell.className = 'weekly-cell';
    var label = document.createElement('div');
    label.className = 'weekly-day-label';
    label.textContent = day;
    var text = document.createElement('textarea');
    text.className = 'weekly-day-text';
    text.value = data.days[day] || '';
    text.placeholder = '\u2014';
    text.addEventListener('input', function(){
      data.days[day] = text.value;
      node.content = JSON.stringify(data);
    });
    cell.appendChild(label);
    cell.appendChild(text);
    grid.appendChild(cell);
  });
  wrap.appendChild(grid);
  return wrap;
}

var BODY_BUILDERS = {
  basic: buildBasicBody,
  markdown: buildMarkdownBody,
  media: buildMediaBody,
  iframe: buildIframeBody,
  terminal: buildTerminalBody,
  portal: buildPortalBody,
  table: buildTableBody,
  checklist: buildChecklistBody,
  codesnippet: buildCodeSnippetBody,
  countdown: buildCountdownBody,
  bookmark: buildBookmarkBody,
  calculator: buildCalculatorBody,
  aiprompt: buildAiPromptBody,
  colorpalette: buildColorPaletteBody,
  habittracker: buildHabitTrackerBody,
  randompicker: buildRandomPickerBody,
  rating: buildRatingBody,
  sketch: buildSketchBody,
  flowchart: buildFlowchartBody,
  poll: buildPollBody,
  contactcard: buildContactCardBody,
  locationpin: buildLocationPinBody,
  expensetracker: buildExpenseTrackerBody,
  passwordgen: buildPasswordGenBody,
  weeklyschedule: buildWeeklyScheduleBody
};

/* =====================================================================
   Node drag — unchanged pointer-capture pattern from Phase 1, with the
   exclusion selector extended to the new header/extra controls.
   ===================================================================== */
function attachNodeDragHandlers(el, node){
  var dragging = false;
  var start = { x: 0, y: 0 };
  var origin = { x: 0, y: 0 };

  el.addEventListener('pointerdown', function(e){
    if (e.button !== 0) return;
    if (node.iframeFullscreen) return;
    bringToFront(node);
    selectNode(node.id);
    if (app.readerMode) return;
    if (e.target.closest('.node-title, .node-body, .node-delete, .node-minimize, .node-extra, .node-resize-handle, .port')) return;
    dragging = true;
    start.x = e.clientX; start.y = e.clientY;
    origin.x = node.x; origin.y = node.y;
    el.classList.add('dragging');
    el.setPointerCapture(e.pointerId);
  });

  el.addEventListener('pointermove', function(e){
    if (!dragging) return;
    var dx = (e.clientX - start.x) / state.camera.scale;
    var dy = (e.clientY - start.y) / state.camera.scale;
    node.x = origin.x + dx;
    node.y = origin.y + dy;
    el.style.transform = 'translate(' + node.x + 'px, ' + node.y + 'px)';
  });

  function endDrag(e){
    if (!dragging) return;
    dragging = false;
    el.classList.remove('dragging');
    try { el.releasePointerCapture(e.pointerId); } catch(err){ /* already released */ }
  }
  el.addEventListener('pointerup', endDrag);
  el.addEventListener('pointercancel', endDrag);
}

/* =====================================================================
   Freeform resize — same pointer-capture pattern as node drag. Updates
   node.width/height directly, so the per-frame edge redraw (which
   already reads those fields for the minimize mechanic) snaps
   connections to the new bounds with no edge-specific code.
   ===================================================================== */
var NODE_MIN_WIDTH = 160;
var NODE_MIN_HEIGHT = 90;
function attachResizeHandlers(handleEl, node){
  var resizing = false;
  var start = { x: 0, y: 0 };
  var startSize = { w: 0, h: 0 };

  handleEl.addEventListener('pointerdown', function(e){
    if (e.button !== 0) return;
    e.stopPropagation();
    resizing = true;
    start.x = e.clientX; start.y = e.clientY;
    startSize.w = node.width; startSize.h = node.height;
    node.el.classList.add('resizing');
    handleEl.setPointerCapture(e.pointerId);
  });
  handleEl.addEventListener('pointermove', function(e){
    if (!resizing) return;
    var dx = (e.clientX - start.x) / state.camera.scale;
    var dy = (e.clientY - start.y) / state.camera.scale;
    node.width = Math.max(NODE_MIN_WIDTH, startSize.w + dx);
    node.height = Math.max(NODE_MIN_HEIGHT, startSize.h + dy);
    node.el.style.width = node.width + 'px';
    node.el.style.height = node.height + 'px';
  });
  function endResize(e){
    if (!resizing) return;
    resizing = false;
    node.el.classList.remove('resizing');
    try { handleEl.releasePointerCapture(e.pointerId); } catch(err){ /* already released */ }
    /* A manual resize becomes the node's new "restore" size, so un-minimizing
       later returns to what the user chose rather than the type default. */
    if (!node.minimized){ node.prevWidth = node.width; node.prevHeight = node.height; }
  }
  handleEl.addEventListener('pointerup', endResize);
  handleEl.addEventListener('pointercancel', endResize);
}

function bringToFront(node){
  state.nextZ += 1;
  node.z = state.nextZ;
  if (node.el) node.el.style.zIndex = String(node.z);
}

function selectNode(id){
  if (state.selectedNodeId === id) return;
  deselectAll();
  state.selectedNodeId = id;
  var node = nodeById(id);
  if (node && node.el) node.el.classList.add('selected');
}

function deselectAll(){
  if (state.selectedNodeId){
    var prev = nodeById(state.selectedNodeId);
    if (prev && prev.el) prev.el.classList.remove('selected');
  }
  state.selectedNodeId = null;
}

function deleteNode(id){
  var idx = -1;
  for (var i=0;i<state.nodes.length;i++){ if (state.nodes[i].id === id){ idx = i; break; } }
  if (idx === -1) return;
  var node = state.nodes[idx];
  state.edges = state.edges.filter(function(e){ return e.fromNode !== id && e.toNode !== id; });
  if (node.taskId){
    var task = app.tasks.find(function(t){ return t.id === node.taskId; });
    if (task) task.sourceNodeId = null; /* keep the task; it just stops pointing at a live node */
  }
  if (node.iframeFullscreen) fullscreenBackdrop.classList.remove('show');
  if (node.el && node.el.parentNode) node.el.parentNode.removeChild(node.el);
  state.nodes.splice(idx, 1);
  if (state.selectedNodeId === id) state.selectedNodeId = null;
}

/* =====================================================================
   Minimize — shrinks node.width/height (the single source ports read
   from), so getPortWorldPos + the per-frame edge redraw automatically
   snap connections to the new bounds with no edge-specific code.
   ===================================================================== */
function toggleMinimize(node){
  node.minimized = !node.minimized;
  if (node.minimized){
    node.prevWidth = node.width;
    node.prevHeight = node.height;
    node.width = MINIMIZED_WIDTH;
    node.height = MINIMIZED_HEIGHT;
  } else {
    var defaults = NODE_TYPE_DEFAULTS[node.type] || NODE_TYPE_DEFAULTS.basic;
    node.width = node.prevWidth || defaults.width;
    node.height = node.prevHeight || defaults.height;
  }
  if (node.el){
    node.el.classList.toggle('minimized', node.minimized);
    node.el.style.width = node.width + 'px';
    node.el.style.height = node.height + 'px';
  }
}

/* =====================================================================
   Iframe fullscreen — #world carries a CSS transform for the camera,
   and a transformed ancestor becomes the containing block for any
   position:fixed descendant, so a node can't just go fixed in place.
   Instead the node element is reparented to <body> for the duration
   (same element, same iframe, no reload) and its world-position
   transform is suspended; exiting restores both.
   ===================================================================== */
function toggleIframeFullscreen(node){
  if (!node.el) return;
  node.iframeFullscreen = !node.iframeFullscreen;
  if (node.iframeFullscreen){
    node._preFullscreenTransform = node.el.style.transform;
    node._preFullscreenZIndex = node.el.style.zIndex;
    node.el.style.transform = 'none';
    document.body.appendChild(node.el);
    node.el.classList.add('fullscreen-overlay');
    fullscreenBackdrop.classList.add('show');
    selectNode(node.id);
  } else {
    node.el.classList.remove('fullscreen-overlay');
    node.el.style.transform = node._preFullscreenTransform || ('translate(' + node.x + 'px, ' + node.y + 'px)');
    node.el.style.zIndex = node._preFullscreenZIndex || String(node.z);
    world.appendChild(node.el);
    fullscreenBackdrop.classList.remove('show');
  }
}
fullscreenBackdrop.addEventListener('pointerdown', function(){
  var fsNode = state.nodes.find(function(n){ return n.iframeFullscreen; });
  if (fsNode) toggleIframeFullscreen(fsNode);
});

/* =====================================================================
   Reader Mode — a live, app-level view-only toggle (never persisted:
   it isn't part of any workspace's saved data). Ports/minimize/delete/
   resize are hidden via CSS on a body-level class; textareas, inputs,
   and contenteditable cells get pointer-events:none PLUS an explicit
   readOnly/contentEditable flip (pointer-events:none alone doesn't stop
   a Tab-focused field from still accepting keystrokes). Node dragging
   is the one interaction CSS can't reach (it fires on the header
   background, which stays visible), so it gets a direct JS guard.
   Portal double-click is intentionally left untouched — navigating
   through an already-linked portal is exactly what Reader Mode allows.
   ===================================================================== */
function applyReaderModeToNode(node, elOverride){
  var el = elOverride || node.el;
  if (!el) return;
  var ro = app.readerMode;
  var fields = el.querySelectorAll('input, textarea');
  for (var i=0;i<fields.length;i++){ fields[i].readOnly = ro; }
  var editables = el.querySelectorAll('[contenteditable]');
  for (var j=0;j<editables.length;j++){ editables[j].contentEditable = ro ? 'false' : 'true'; }
}
function updateReaderModeButton(){
  var btn = document.getElementById('btn-reader-mode');
  if (!btn) return;
  btn.classList.toggle('active-state', app.readerMode);
  btn.title = app.readerMode
    ? 'Reader Mode is on \u2014 click to allow editing again'
    : 'Toggle Reader Mode (view-only: pan, zoom, and enter portals)';
  var iconWrap = btn.querySelector('.reader-mode-icon');
  iconWrap.innerHTML = app.readerMode
    ? '<svg viewBox="0 0 16 16" width="13" height="13"><path d="M4 7V5a4 4 0 0 1 8 0v2h1a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h1zm2 0h4V5a2 2 0 0 0-4 0v2z" fill="currentColor"/></svg>'
    : '<svg viewBox="0 0 16 16" width="13" height="13"><path d="M5 7V5a3 3 0 0 1 5.6-1.5.75.75 0 1 1-1.3.75A1.5 1.5 0 0 0 6.5 5v2H12a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h2z" fill="currentColor"/></svg>';
}
function toggleReaderMode(){
  app.readerMode = !app.readerMode;
  document.body.classList.toggle('reader-mode', app.readerMode);
  state.nodes.forEach(function(node){ applyReaderModeToNode(node); });
  updateReaderModeButton();
  if (app.readerMode){
    deselectAll();
    pendingConnection = null;
    if (tourActive) stopTour();
  }
  showToast(app.readerMode ? 'Reader Mode on \u2014 view only.' : 'Reader Mode off.', 'success');
}
document.getElementById('btn-reader-mode').addEventListener('click', toggleReaderMode);

/* =====================================================================
   Task sync — "Turn to Task" promotes a text node into the global
   Kanban board and leaves a live status badge on the node.
   ===================================================================== */
function columnLabel(col){
  return { todo:'To Do', inprogress:'In Progress', done:'Done' }[col] || col;
}
function buildTaskBadge(node){
  var badge = document.createElement('div');
  badge.className = 'node-taskbadge';
  updateTaskBadge(node, badge);
  return badge;
}
function updateTaskBadge(node, badgeEl){
  badgeEl = badgeEl || (node.el ? node.el.querySelector('.node-taskbadge') : null);
  if (!badgeEl) return;
  if (!node.taskId){ badgeEl.style.display = 'none'; return; }
  var task = app.tasks.find(function(t){ return t.id === node.taskId; });
  if (!task){ badgeEl.style.display = 'none'; return; }
  badgeEl.style.display = '';
  badgeEl.textContent = 'Status: ' + columnLabel(task.column);
  badgeEl.className = 'node-taskbadge status-' + task.column;
}
function buildTurnToTaskButton(node){
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'node-turn-to-task mutating-control';
  btn.textContent = 'Turn to Task';
  btn.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  btn.addEventListener('click', function(e){
    e.stopPropagation();
    turnNodeIntoTask(node);
  });
  return btn;
}
function turnNodeIntoTask(node){
  if (node.taskId) return;
  var task = {
    id: genId('task'),
    title: node.title || 'Untitled',
    content: node.content || '',
    column: 'todo',
    tag: 'Idea',
    sourceNodeId: node.id,
    sourceWorkspaceId: state.id
  };
  app.tasks.push(task);
  node.taskId = task.id;
  updateTaskBadge(node);
  var btn = node.el ? node.el.querySelector('.node-turn-to-task') : null;
  if (btn){ btn.textContent = 'Tracked as Task'; btn.disabled = true; }
  playTick();
}

/* =====================================================================
   Ports & edges — unchanged geometry/creation logic from Phase 1, with
   a tick sound on successful connect.
   ===================================================================== */
function getPortWorldPos(node, side){
  switch(side){
    case 'top': return { x: node.x + node.width/2, y: node.y };
    case 'bottom': return { x: node.x + node.width/2, y: node.y + node.height };
    case 'left': return { x: node.x, y: node.y + node.height/2 };
    case 'right': return { x: node.x + node.width, y: node.y + node.height/2 };
    default: return { x: node.x, y: node.y };
  }
}
function oppositeSide(side){
  return { top:'bottom', bottom:'top', left:'right', right:'left' }[side];
}
function createEdge(fromNodeId, fromSide, toNodeId, toSide){
  var exists = state.edges.some(function(ed){
    return (ed.fromNode===fromNodeId && ed.fromSide===fromSide && ed.toNode===toNodeId && ed.toSide===toSide) ||
           (ed.fromNode===toNodeId && ed.fromSide===toSide && ed.toNode===fromNodeId && ed.toSide===fromSide);
  });
  if (exists) return null;
  var edge = { id: genId('edge'), fromNode: fromNodeId, fromSide: fromSide, toNode: toNodeId, toSide: toSide };
  state.edges.push(edge);
  return edge;
}
function attachPortHandlers(portEl, node, side){
  portEl.addEventListener('pointerdown', function(e){
    if (e.button !== 0) return;
    e.stopPropagation();
    bringToFront(node);
    var worldPos = getPortWorldPos(node, side);
    pendingConnection = {
      fromNodeId: node.id, fromSide: side,
      fromWorld: worldPos, currentScreen: { x: e.clientX, y: e.clientY }
    };
    portEl.classList.add('active');
    portEl.setPointerCapture(e.pointerId);
  });
  portEl.addEventListener('pointermove', function(e){
    if (!pendingConnection) return;
    pendingConnection.currentScreen = { x: e.clientX, y: e.clientY };
  });
  function finish(e){
    if (!pendingConnection) return;
    portEl.classList.remove('active');
    try { portEl.releasePointerCapture(e.pointerId); } catch(err){ /* already released */ }
    var dropEl = document.elementFromPoint(e.clientX, e.clientY);
    var dropPort = dropEl ? dropEl.closest('.port') : null;
    if (dropPort && dropPort !== portEl){
      var targetNodeEl = dropPort.closest('.node');
      if (targetNodeEl){
        var toNodeId = targetNodeEl.dataset.id;
        var toSide = dropPort.dataset.side;
        if (toNodeId !== pendingConnection.fromNodeId){
          var created = createEdge(pendingConnection.fromNodeId, pendingConnection.fromSide, toNodeId, toSide);
          if (created) playTick();
        }
      }
    }
    pendingConnection = null;
  }
  portEl.addEventListener('pointerup', finish);
  portEl.addEventListener('pointercancel', finish);
}

/* =====================================================================
   Rendering — grid (unchanged from Phase 1)
   ===================================================================== */
function drawGrid(){
  var theme = THEMES[state.themeKey];
  var w = window.innerWidth, h = window.innerHeight;

  if (theme.bgSpotlight){
    var cx = w/2, cy = h*0.4;
    var radius = Math.max(w, h) * 0.78;
    var grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    grad.addColorStop(0, theme.bgSpotlightCenter);
    grad.addColorStop(1, theme.bg);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = theme.bg;
  }
  ctx.fillRect(0, 0, w, h);

  if (theme.kitStripes) drawCobaltStripes(w, h);

  var spacing = GRID_BASE_SPACING;
  var screenSpacing = spacing * state.camera.scale;
  while (screenSpacing < 18){ spacing *= 2; screenSpacing = spacing * state.camera.scale; }
  while (screenSpacing > 160){ spacing /= 2; screenSpacing = spacing * state.camera.scale; }

  var originX = state.camera.x % screenSpacing; if (originX < 0) originX += screenSpacing;
  var originY = state.camera.y % screenSpacing; if (originY < 0) originY += screenSpacing;
  var cols = Math.ceil(w / screenSpacing) + 2;
  var rows = Math.ceil(h / screenSpacing) + 2;
  var dotR = clamp(1.1 * Math.sqrt(state.camera.scale), 0.6, 1.8);

  ctx.fillStyle = theme.gridDot;
  ctx.beginPath();
  for (var c=-1; c<cols; c++){
    var sx = originX + c*screenSpacing;
    for (var r=-1; r<rows; r++){
      var sy = originY + r*screenSpacing;
      ctx.moveTo(sx + dotR, sy);
      ctx.arc(sx, sy, dotR, 0, Math.PI*2);
    }
  }
  ctx.fill();

  var majorSpacingScreen = screenSpacing * 5;
  var majorOriginX = state.camera.x % majorSpacingScreen; if (majorOriginX < 0) majorOriginX += majorSpacingScreen;
  var majorOriginY = state.camera.y % majorSpacingScreen; if (majorOriginY < 0) majorOriginY += majorSpacingScreen;
  var majorCols = Math.ceil(w / majorSpacingScreen) + 2;
  var majorRows = Math.ceil(h / majorSpacingScreen) + 2;
  var majorDotR = dotR * 1.9;

  ctx.fillStyle = theme.gridDotStrong;
  ctx.beginPath();
  for (var mc=-1; mc<majorCols; mc++){
    var msx = majorOriginX + mc*majorSpacingScreen;
    for (var mr=-1; mr<majorRows; mr++){
      var msy = majorOriginY + mr*majorSpacingScreen;
      ctx.moveTo(msx + majorDotR, msy);
      ctx.arc(msx, msy, majorDotR, 0, Math.PI*2);
    }
  }
  ctx.fill();

  if (theme.sparkle) drawAmbientParticles(w, h, theme);
}

function drawCobaltStripes(w, h){
  var stripeWidth = 52;
  ctx.save();
  ctx.globalAlpha = 0.06;
  for (var x = -stripeWidth; x < w + stripeWidth; x += stripeWidth * 2){
    ctx.fillStyle = '#A50044';
    ctx.fillRect(x, 0, stripeWidth, h);
    ctx.fillStyle = '#004D98';
    ctx.fillRect(x + stripeWidth, 0, stripeWidth, h);
  }
  ctx.restore();
}

/* =====================================================================
   Ambient drift particles — gold motes on Cobalt Crimson, teal on Aurora
   ===================================================================== */
var auroraParticles = null;
function ensureAuroraParticles(w, h){
  if (auroraParticles) return;
  auroraParticles = [];
  for (var i=0;i<24;i++){
    auroraParticles.push({
      x: Math.random()*w, y: Math.random()*h,
      speed: 5 + Math.random()*8,
      size: 1 + Math.random()*1.5,
      phase: Math.random()*Math.PI*2
    });
  }
}
function drawAmbientParticles(w, h, theme){
  ensureAuroraParticles(w, h);
  var dt = lastDt || 0;
  var gold = !!(theme && theme.kitStripes);
  ctx.save();
  auroraParticles.forEach(function(p){
    p.y -= p.speed * dt;
    if (p.y < -8){ p.y = h + 8; p.x = Math.random()*w; }
    var twinkle = (gold ? 0.30 : 0.25) + 0.35 * (0.5 + 0.5*Math.sin(animClock*2 + p.phase));
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = gold ? '#F0C674' : '#2DD4BF';
    ctx.shadowColor = gold ? '#EDBB00' : '#38BDF8';
    ctx.shadowBlur = 7;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
    ctx.fill();
  });
  ctx.restore();
}

/* =====================================================================
   Rendering — bezier edges (unchanged core from Phase 1)
   ===================================================================== */
function computeBezierControlPoints(from, fromSide, to, toSide){
  var dx = Math.abs(to.x - from.x);
  var dy = Math.abs(to.y - from.y);
  var dist = Math.max(dx, dy, 40);
  var offset = Math.min(dist * 0.55, 160);
  var dirs = { top:[0,-1], bottom:[0,1], left:[-1,0], right:[1,0] };
  var fd = dirs[fromSide], td = dirs[toSide];
  return {
    c1: { x: from.x + fd[0]*offset, y: from.y + fd[1]*offset },
    c2: { x: to.x + td[0]*offset, y: to.y + td[1]*offset }
  };
}

function edgeStrokeStyle(theme, from, to){
  if (theme.edgeGradientStops){
    var grad = ctx.createLinearGradient(from.x, from.y, to.x, to.y);
    theme.edgeGradientStops.forEach(function(stop){ grad.addColorStop(stop[0], stop[1]); });
    return grad;
  }
  return theme.edgeColor;
}
/* A blurred shadow on every wire is slow, so big boards get the wide soft stroke only. */
var SOFT_WIRES_MAX = 80;
function drawBezierEdge(from, fromSide, to, toSide, theme, isPending){
  var cps = computeBezierControlPoints(from, fromSide, to, toSide);
  var c1 = cps.c1, c2 = cps.c2;
  var soft = state.edges.length <= SOFT_WIRES_MAX;

  ctx.save();
  if (theme.glow){
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, to.x, to.y);
    ctx.lineWidth = 6;
    ctx.strokeStyle = theme.edgeGlow;
    ctx.shadowColor = theme.edgeGlow;
    ctx.shadowBlur = soft ? 18 : 0;
    ctx.globalAlpha = isPending ? 0.35 : 0.5;
    if (isPending) ctx.setLineDash([8,6]);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, to.x, to.y);
  ctx.lineWidth = theme.glow ? 2.2 : 1.6;
  ctx.strokeStyle = isPending ? theme.edgeColor : edgeStrokeStyle(theme, from, to);
  ctx.shadowColor = theme.glow ? theme.edgeColor : 'transparent';
  ctx.shadowBlur = theme.glow && soft ? 8 : 0;
  ctx.globalAlpha = isPending ? 0.9 : 1;
  if (isPending) ctx.setLineDash([8,6]);
  ctx.stroke();
  ctx.restore();
  return cps;
}

/* ---------- Aurora Pulse: traveling signal pulse along edges ---------- */
function pointOnCubicBezier(p0, c1, c2, p3, t){
  var mt = 1 - t;
  return {
    x: mt*mt*mt*p0.x + 3*mt*mt*t*c1.x + 3*mt*t*t*c2.x + t*t*t*p3.x,
    y: mt*mt*mt*p0.y + 3*mt*mt*t*c1.y + 3*mt*t*t*c2.y + t*t*t*p3.y
  };
}
function hashStringToUnit(str){
  var h = 0;
  for (var i=0;i<str.length;i++){ h = (h*31 + str.charCodeAt(i)) | 0; }
  return ((h % 1000) / 1000 + 1) % 1;
}
function drawLaserPulse(from, c1, c2, to, theme, phase){
  var speed = 0.35;
  var t = ((animClock * speed) + phase) % 1;
  var pt = pointOnCubicBezier(from, c1, c2, to, t);
  var tTrail = ((t - 0.035) + 1) % 1;
  var ptTrail = pointOnCubicBezier(from, c1, c2, to, tTrail);
  ctx.save();
  ctx.shadowColor = theme.edgeColor;
  ctx.shadowBlur = 22;
  ctx.fillStyle = theme.edgeColor;
  ctx.globalAlpha = 0.4;
  ctx.beginPath();
  ctx.arc(ptTrail.x, ptTrail.y, 2.2, 0, Math.PI*2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(pt.x, pt.y, 3.4, 0, Math.PI*2);
  ctx.fill();
  ctx.restore();
}

var hoveredEdgeId = null;

function drawEdgeDeleteBadge(midPt){
  ctx.save();
  ctx.beginPath();
  ctx.arc(midPt.x, midPt.y, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#18141E';
  ctx.shadowColor = 'rgba(251, 113, 133, 0.55)';
  ctx.shadowBlur = 12;
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = '#FB7185';
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(midPt.x - 3.8, midPt.y - 3.8);
  ctx.lineTo(midPt.x + 3.8, midPt.y + 3.8);
  ctx.moveTo(midPt.x + 3.8, midPt.y - 3.8);
  ctx.lineTo(midPt.x - 3.8, midPt.y + 3.8);
  ctx.stroke();
  ctx.restore();
}

function drawEdges(){
  var theme = THEMES[state.themeKey];
  for (var i=0;i<state.edges.length;i++){
    var edge = state.edges[i];
    var fromNode = nodeById(edge.fromNode);
    var toNode = nodeById(edge.toNode);
    if (!fromNode || !toNode) continue;
    var fromWorld = getPortWorldPos(fromNode, edge.fromSide);
    var toWorld = getPortWorldPos(toNode, edge.toSide);
    var fromScreen = worldToScreen(fromWorld.x, fromWorld.y);
    var toScreen = worldToScreen(toWorld.x, toWorld.y);
    /* A wire bends at most 160 px past its ends, so anything further out is off screen. */
    if (Math.max(fromScreen.x, toScreen.x) < -180 || Math.min(fromScreen.x, toScreen.x) > window.innerWidth + 180 ||
        Math.max(fromScreen.y, toScreen.y) < -180 || Math.min(fromScreen.y, toScreen.y) > window.innerHeight + 180) continue;
    var isHovered = (!app.readerMode && hoveredEdgeId === edge.id);
    if (isHovered){
      var cpsH = computeBezierControlPoints(fromScreen, edge.fromSide, toScreen, edge.toSide);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(fromScreen.x, fromScreen.y);
      ctx.bezierCurveTo(cpsH.c1.x, cpsH.c1.y, cpsH.c2.x, cpsH.c2.y, toScreen.x, toScreen.y);
      ctx.lineWidth = 7;
      ctx.strokeStyle = 'rgba(251, 113, 133, 0.32)';
      ctx.shadowColor = '#FB7185';
      ctx.shadowBlur = 16;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(fromScreen.x, fromScreen.y);
      ctx.bezierCurveTo(cpsH.c1.x, cpsH.c1.y, cpsH.c2.x, cpsH.c2.y, toScreen.x, toScreen.y);
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = '#FB7185';
      ctx.shadowBlur = 0;
      ctx.stroke();
      ctx.restore();
      var mid = pointOnCubicBezier(fromScreen, cpsH.c1, cpsH.c2, toScreen, 0.5);
      drawEdgeDeleteBadge(mid);
    } else {
      var cps = drawBezierEdge(fromScreen, edge.fromSide, toScreen, edge.toSide, theme, false);
      if (theme.laserPulse){
        drawLaserPulse(fromScreen, cps.c1, cps.c2, toScreen, theme, hashStringToUnit(edge.id));
      }
    }
  }
  if (pendingConnection){
    var fromScreen2 = worldToScreen(pendingConnection.fromWorld.x, pendingConnection.fromWorld.y);
    drawBezierEdge(fromScreen2, pendingConnection.fromSide, pendingConnection.currentScreen, oppositeSide(pendingConnection.fromSide), theme, true);
  }
}

function findEdgeAtScreenPoint(sx, sy){
  for (var i=state.edges.length-1; i>=0; i--){
    var edge = state.edges[i];
    var fromNode = nodeById(edge.fromNode);
    var toNode = nodeById(edge.toNode);
    if (!fromNode || !toNode) continue;
    var fromWorld = getPortWorldPos(fromNode, edge.fromSide);
    var toWorld = getPortWorldPos(toNode, edge.toSide);
    var fromScreen = worldToScreen(fromWorld.x, fromWorld.y);
    var toScreen = worldToScreen(toWorld.x, toWorld.y);
    var cps = computeBezierControlPoints(fromScreen, edge.fromSide, toScreen, edge.toSide);
    var mid = pointOnCubicBezier(fromScreen, cps.c1, cps.c2, toScreen, 0.5);
    if (Math.hypot(sx - mid.x, sy - mid.y) <= 15) return edge.id;
    var path = new Path2D();
    path.moveTo(fromScreen.x, fromScreen.y);
    path.bezierCurveTo(cps.c1.x, cps.c1.y, cps.c2.x, cps.c2.y, toScreen.x, toScreen.y);
    ctx.save();
    ctx.lineWidth = 18;
    var hit = ctx.isPointInStroke(path, sx, sy);
    ctx.restore();
    if (hit) return edge.id;
  }
  return null;
}

function removeEdgeById(edgeId){
  if (!edgeId || app.readerMode) return false;
  var before = state.edges.length;
  state.edges = state.edges.filter(function(ed){ return ed.id !== edgeId; });
  if (state.edges.length !== before){
    if (hoveredEdgeId === edgeId) hoveredEdgeId = null;
    canvas.style.cursor = '';
    canvas.title = '';
    if (typeof scheduleAutoSave === 'function') scheduleAutoSave();
    else if (typeof persistAppNow === 'function') persistAppNow();
    if (typeof showToast === 'function') showToast('Connection removed.', 'info');
    return true;
  }
  return false;
}

/* =====================================================================
   Render loop — now timestamp-driven (delta time feeds the laser-pulse
   clock and the camera animator), and gated so canvas drawing is
   skipped entirely while the Hub dashboard is showing.
   ===================================================================== */
function frame(timestamp){
  if (lastFrameTime === null) lastFrameTime = timestamp;
  var dt = (timestamp - lastFrameTime) / 1000;
  if (dt > 0.25) dt = 0.25; /* clamp huge gaps (tab backgrounded, etc.) */
  lastFrameTime = timestamp;
  animClock += dt;
  lastDt = dt;

  if (cameraAnim) stepCameraAnim(timestamp);

  if (app.view === 'canvas'){
    drawGrid();
    drawEdges();
  }
  requestAnimationFrame(frame);
}

/* =====================================================================
   Workspace persistence — snapshot the live `state` into
   app.workspaceStore, and rebuild `state`/DOM from a stored snapshot.
   This mirrors Phase 1's serializeState/loadFromData exactly, just
   redirected between an in-memory slot and the live canvas instead of
   a downloaded file (the file Save/Load now wraps the WHOLE app —
   see the Save/Load section further down).
   ===================================================================== */
function serializeNodeForStorage(node){
  return {
    id: node.id, type: node.type, x: node.x, y: node.y,
    width: node.width, height: node.height,
    minimized: !!node.minimized, prevWidth: node.prevWidth, prevHeight: node.prevHeight,
    title: node.title, content: node.content, z: node.z,
    taskId: node.taskId,
    mediaKind: node.mediaKind, mediaDataUrl: node.mediaDataUrl,
    iframeUrl: node.iframeUrl,
    terminalOutput: node.terminalOutput,
    linkedWorkspaceId: node.linkedWorkspaceId
  };
}

function cloneNodeData(raw){
  var defaults = NODE_TYPE_DEFAULTS[raw.type] || NODE_TYPE_DEFAULTS.basic;
  return {
    id: raw.id, type: raw.type || 'basic',
    x: typeof raw.x === 'number' ? raw.x : 0,
    y: typeof raw.y === 'number' ? raw.y : 0,
    width: typeof raw.width === 'number' ? raw.width : defaults.width,
    height: typeof raw.height === 'number' ? raw.height : defaults.height,
    minimized: !!raw.minimized,
    prevWidth: typeof raw.prevWidth === 'number' ? raw.prevWidth : null,
    prevHeight: typeof raw.prevHeight === 'number' ? raw.prevHeight : null,
    title: typeof raw.title === 'string' ? raw.title : defaults.label,
    content: typeof raw.content === 'string' ? raw.content : '',
    z: typeof raw.z === 'number' ? raw.z : 1,
    taskId: raw.taskId || null,
    mediaKind: raw.mediaKind || null,
    mediaDataUrl: raw.mediaDataUrl || null,
    mediaSrc: raw.mediaDataUrl || null,
    iframeUrl: typeof raw.iframeUrl === 'string' ? raw.iframeUrl : '',
    terminalOutput: typeof raw.terminalOutput === 'string' ? raw.terminalOutput : '',
    linkedWorkspaceId: raw.linkedWorkspaceId || null,
    el: null
  };
}

function saveActiveWorkspaceToStore(){
  if (!state.id) return;
  var existing = app.workspaceStore[state.id] || {};
  var ws = {
    id: state.id,
    name: state.name,
    isTopLevel: !!existing.isTopLevel,
    entryPortal: existing.entryPortal || null,
    folderId: existing.folderId || null,
    camera: { x: state.camera.x, y: state.camera.y, scale: state.camera.scale },
    themeKey: state.themeKey,
    nextZ: state.nextZ,
    nodes: state.nodes.map(serializeNodeForStorage),
    edges: state.edges.map(function(e){ return { id:e.id, fromNode:e.fromNode, fromSide:e.fromSide, toNode:e.toNode, toSide:e.toSide }; })
  };
  app.workspaceStore[state.id] = ws;
}

function clearWorkspaceDom(){
  fullscreenBackdrop.classList.remove('show');
  for (var i=0;i<state.nodes.length;i++){
    var node = state.nodes[i];
    if (node.el && node.el.parentNode) node.el.parentNode.removeChild(node.el);
  }
  state.nodes = [];
  state.edges = [];
  state.selectedNodeId = null;
  pendingConnection = null;
  cancelCameraAnim();
  if (tourActive) stopTour();
}

function loadWorkspaceIntoLiveState(ws){
  clearWorkspaceDom();
  state.id = ws.id;
  state.name = ws.name;
  state.camera.x = ws.camera.x; state.camera.y = ws.camera.y; state.camera.scale = ws.camera.scale;
  applyCameraTransform();
  applyTheme(ws.themeKey || 'core');
  state.nextZ = ws.nextZ || 1;
  state.selectedNodeId = null;

  var maxZ = 0;
  ws.nodes.forEach(function(raw){
    var node = cloneNodeData(raw);
    state.nodes.push(node);
    node.el = buildNodeElement(node);
    world.appendChild(node.el);
    if (node.z > maxZ) maxZ = node.z;
  });
  if (maxZ + 1 > state.nextZ) state.nextZ = maxZ + 1;

  var validIds = {};
  state.nodes.forEach(function(n){ validIds[n.id] = true; });
  state.edges = (ws.edges || []).filter(function(e){ return validIds[e.fromNode] && validIds[e.toNode]; })
    .map(function(e){ return { id:e.id, fromNode:e.fromNode, fromSide:e.fromSide, toNode:e.toNode, toSide:e.toSide }; });

  if (state.camera && state.camera.x === 0 && state.camera.y === 0 && state.nodes.length > 0 && typeof fitActiveWorkspaceToViewport === 'function'){
    fitActiveWorkspaceToViewport();
  }

  renderBreadcrumb();
}

/* =====================================================================
   Portals — "true folders". A portal node either links to an EXISTING
   workspace (chosen from a picker in its body) or creates a fresh one.
   Double-clicking a linked portal saves the current canvas and enters
   the linked workspace. A dangling link (its target was deleted from
   the Hub) is detected here and quietly cleared, reverting the node's
   body back to the picker rather than navigating into nothing.
   ===================================================================== */
function enterLinkedPortal(node){
  if (!node.linkedWorkspaceId) return;
  var target = app.workspaceStore[node.linkedWorkspaceId];
  if (!target){
    node.linkedWorkspaceId = null;
    if (node._refreshPortalBody) node._refreshPortalBody();
    showToast('That linked workspace no longer exists.', 'error');
    return;
  }
  playPortalHum();
  saveActiveWorkspaceToStore();
  app.navigationStack.push(node.linkedWorkspaceId);
  loadWorkspaceIntoLiveState(target);
}

function createAndLinkNewPortalWorkspace(node){
  var id = genId('workspace');
  var ws = {
    id: id, name: node.title || 'Untitled Portal', isTopLevel: false, entryPortal: null,
    camera: { x: 0, y: 0, scale: 1 }, themeKey: state.themeKey,
    nextZ: 1, nodes: [], edges: []
  };
  app.workspaceStore[id] = ws;
  node.linkedWorkspaceId = id;
  enterLinkedPortal(node);
}

function goToBreadcrumb(index){
  saveActiveWorkspaceToStore();
  if (index === -1){
    app.navigationStack = [];
    app.currentFolderId = null;
    showView('dashboard');
    return;
  }
  app.navigationStack = app.navigationStack.slice(0, index + 1);
  var targetId = app.navigationStack[app.navigationStack.length - 1];
  loadWorkspaceIntoLiveState(app.workspaceStore[targetId]);
}

function renderBreadcrumb(){
  breadcrumbBar.innerHTML = '';
  var hubCrumb = document.createElement('button');
  hubCrumb.type = 'button';
  hubCrumb.className = 'breadcrumb-item';
  hubCrumb.textContent = 'Hub';
  hubCrumb.addEventListener('click', function(){ goToBreadcrumb(-1); });
  breadcrumbBar.appendChild(hubCrumb);

  app.navigationStack.forEach(function(wsId, idx){
    var sep = document.createElement('span');
    sep.className = 'breadcrumb-sep';
    sep.textContent = '\u203A';
    breadcrumbBar.appendChild(sep);

    var ws = app.workspaceStore[wsId];
    var crumb = document.createElement('button');
    crumb.type = 'button';
    crumb.className = 'breadcrumb-item' + (idx === app.navigationStack.length - 1 ? ' current' : '');
    crumb.textContent = ws ? ws.name : 'Untitled';
    crumb.addEventListener('click', function(){ goToBreadcrumb(idx); });
    breadcrumbBar.appendChild(crumb);
  });
}

/* =====================================================================
   View switching — Hub dashboard vs canvas. Canvas chrome (toolbar,
   theme panel, tool dock, breadcrumb, hint bar) is hidden as a group
   whenever the dashboard is showing.
   ===================================================================== */
function setCanvasChromeVisible(visible){
  ['toolbar','theme-panel','tool-dock','shortcuts-btn','breadcrumb-bar'].forEach(function(id){
    var el = document.getElementById(id);
    if (el) el.style.display = visible ? '' : 'none';
  });
}
function showView(view){
  app.view = view;
  if (view === 'dashboard'){
    dashboardEl.style.display = 'flex';
    canvas.style.display = 'none';
    world.style.display = 'none';
    setCanvasChromeVisible(false);
    closeCommandPalette();
    renderWorkspaceGrid();
    renderKanbanBoard();
  } else {
    dashboardEl.style.display = 'none';
    canvas.style.display = 'block';
    world.style.display = 'block';
    setCanvasChromeVisible(true);
    renderBreadcrumb();
  }
}

/* =====================================================================
   Workspaces tab — Folders are a single (non-nested) organizational
   layer over top-level workspaces. app.currentFolderId selects which
   view renders: null shows folders + unfiled workspaces, a folder id
   shows just that folder's contents.
   ===================================================================== */
function renderDashboardBreadcrumb(){
  var bar = document.getElementById('dashboard-breadcrumb');
  if (!bar) return;
  bar.innerHTML = '';
  var hubCrumb = document.createElement('button');
  hubCrumb.type = 'button';
  hubCrumb.className = 'dash-breadcrumb-item' + (app.currentFolderId ? '' : ' current');
  hubCrumb.textContent = 'Hub';
  hubCrumb.addEventListener('click', function(){
    app.currentFolderId = null;
    renderDashboardBreadcrumb();
    renderWorkspaceGrid();
  });
  bar.appendChild(hubCrumb);
  if (app.currentFolderId){
    var folder = app.folderStore[app.currentFolderId];
    var sep = document.createElement('span');
    sep.className = 'dash-breadcrumb-sep';
    sep.textContent = '\u203A';
    bar.appendChild(sep);
    var folderCrumb = document.createElement('button');
    folderCrumb.type = 'button';
    folderCrumb.className = 'dash-breadcrumb-item current';
    folderCrumb.textContent = folder ? folder.name : 'Untitled Folder';
    bar.appendChild(folderCrumb);
  }
}

function buildFolderCard(folder){
  var card = document.createElement('div');
  card.className = 'folder-card';

  var icon = document.createElement('div');
  icon.className = 'folder-icon';
  icon.textContent = '\u25A2';

  var nameInput = document.createElement('input');
  nameInput.type = 'text';
  nameInput.className = 'folder-name-input';
  nameInput.value = folder.name;
  nameInput.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  nameInput.addEventListener('click', function(e){ e.stopPropagation(); });
  nameInput.addEventListener('input', function(){ folder.name = nameInput.value; renderDashboardBreadcrumb(); });

  var count = app.topLevelWorkspaceIds.filter(function(id){
    var ws = app.workspaceStore[id];
    return ws && ws.folderId === folder.id;
  }).length;
  var meta = document.createElement('div');
  meta.className = 'folder-meta';
  meta.textContent = count + ' workspace' + (count === 1 ? '' : 's');

  var delBtn = document.createElement('button');
  delBtn.type = 'button';
  delBtn.className = 'folder-delete-btn';
  delBtn.textContent = '\u00D7';
  delBtn.title = 'Delete folder (workspaces inside are kept, just unfiled)';
  delBtn.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  delBtn.addEventListener('click', function(e){ e.stopPropagation(); deleteFolder(folder.id); });

  card.appendChild(icon);
  card.appendChild(nameInput);
  card.appendChild(meta);
  card.appendChild(delBtn);
  card.addEventListener('click', function(){ openFolder(folder.id); });
  return card;
}

function renderWorkspaceGrid(){
  var grid = document.getElementById('workspace-grid');
  grid.innerHTML = '';
  renderDashboardBreadcrumb();

  if (!app.currentFolderId){
    // W1-09: Show existing workspaces & folders FIRST before creation buttons
    app.topLevelWorkspaceIds.forEach(function(id){
      var ws = app.workspaceStore[id];
      if (!ws || ws.folderId) return;
      grid.appendChild(buildWorkspaceCard(ws, id));
    });

    app.topLevelFolderIds.forEach(function(id){
      var folder = app.folderStore[id];
      if (folder) grid.appendChild(buildFolderCard(folder));
    });

    var newBtn = document.createElement('button');
    newBtn.type = 'button';
    newBtn.className = 'workspace-card new-workspace-card';
    newBtn.innerHTML = '<span class="new-workspace-icon">&#10010;</span><span>New workspace</span>';
    newBtn.addEventListener('click', function(){ createAndEnterNewWorkspace(null); });
    grid.appendChild(newBtn);

    var newFolderBtn = document.createElement('button');
    newFolderBtn.type = 'button';
    newFolderBtn.className = 'workspace-card new-folder-card';
    newFolderBtn.innerHTML = '<span class="new-workspace-icon">\u25A2</span><span>New folder</span>';
    newFolderBtn.addEventListener('click', createNewFolder);
    grid.appendChild(newFolderBtn);
  } else {
    app.topLevelWorkspaceIds.forEach(function(id){
      var ws = app.workspaceStore[id];
      if (!ws || ws.folderId !== app.currentFolderId) return;
      grid.appendChild(buildWorkspaceCard(ws, id));
    });

    var createInFolderBtn = document.createElement('button');
    createInFolderBtn.type = 'button';
    createInFolderBtn.className = 'workspace-card new-workspace-card';
    createInFolderBtn.innerHTML = '<span class="new-workspace-icon">&#10010;</span><span>New workspace in this folder</span>';
    createInFolderBtn.addEventListener('click', function(){ createAndEnterNewWorkspace(app.currentFolderId); });
    grid.appendChild(createInFolderBtn);
  }
}


var MINIMAP_COLORS = { markdown: '#A78BFA', checklist: '#34D399', table: '#60A5FA', codesnippet: '#FBBF24', portal: '#35E8E0', kanban: '#F472B6' };

function buildWorkspaceMiniMapSvg(ws){
  var ns = 'http://www.w3.org/2000/svg';
  var svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 240 84');
  svg.setAttribute('class', 'ws-minimap-svg');
  svg.setAttribute('aria-hidden', 'true');
  var nodes = (ws && ws.nodes) ? ws.nodes : [];
  if (!nodes.length) return svg;
  var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  nodes.forEach(function(n){
    var w = n.width || 280, h = n.height || 200;
    if (n.x < minX) minX = n.x;
    if (n.y < minY) minY = n.y;
    if (n.x + w > maxX) maxX = n.x + w;
    if (n.y + h > maxY) maxY = n.y + h;
  });
  var spanX = Math.max(120, maxX - minX);
  var spanY = Math.max(120, maxY - minY);
  var s = Math.min(216 / spanX, 64 / spanY);
  var ox = (240 - spanX * s) / 2 - minX * s;
  var oy = (84 - spanY * s) / 2 - minY * s;
  var byId = {};
  nodes.forEach(function(n){ byId[n.id] = n; });
  (ws.edges || []).forEach(function(e){
    var a = byId[e.fromNode], b = byId[e.toNode];
    if (!a || !b) return;
    var line = document.createElementNS(ns, 'line');
    line.setAttribute('x1', String((a.x + (a.width||280)/2) * s + ox));
    line.setAttribute('y1', String((a.y + (a.height||200)/2) * s + oy));
    line.setAttribute('x2', String((b.x + (b.width||280)/2) * s + ox));
    line.setAttribute('y2', String((b.y + (b.height||200)/2) * s + oy));
    line.setAttribute('stroke', '#35E8E0');
    line.setAttribute('stroke-width', '1.4');
    line.setAttribute('opacity', '0.7');
    svg.appendChild(line);
  });
  nodes.forEach(function(n){
    var r = document.createElementNS(ns, 'rect');
    r.setAttribute('x', String(n.x * s + ox));
    r.setAttribute('y', String(n.y * s + oy));
    r.setAttribute('width', String(Math.max(12, (n.width||280) * s)));
    r.setAttribute('height', String(Math.max(8, (n.height||200) * s)));
    r.setAttribute('rx', '3');
    var tone = MINIMAP_COLORS[n.type] || '#A78BFA';
    r.setAttribute('fill', tone);
    r.setAttribute('fill-opacity', '0.24');
    r.setAttribute('stroke', tone);
    r.setAttribute('stroke-width', '1.2');
    svg.appendChild(r);
  });
  return svg;
}

function buildWorkspaceCard(ws, id){
  var card = document.createElement('div');
  card.className = 'workspace-card';

  var nameInput = document.createElement('input');
  nameInput.type = 'text';
  nameInput.className = 'workspace-name-input'; nameInput.setAttribute('aria-label', 'Workspace name');
  nameInput.value = ws.name;
  nameInput.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  nameInput.addEventListener('click', function(e){ e.stopPropagation(); });
  nameInput.addEventListener('input', function(){ ws.name = nameInput.value; });

  var meta = document.createElement('div');
  meta.className = 'workspace-meta';
  var n = ws.nodes ? ws.nodes.length : 0;
  var wires = ws.edges ? ws.edges.length : 0;
  meta.textContent = n ? n + ' node' + (n === 1 ? '' : 's') + (wires ? ', ' + wires + ' wire' + (wires === 1 ? '' : 's') : '') : 'Empty workspace';

  var delBtn = document.createElement('button');
  delBtn.type = 'button';
  delBtn.className = 'workspace-delete-btn';
  delBtn.textContent = '\u00D7';
  delBtn.title = 'Delete workspace';
  delBtn.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  delBtn.addEventListener('click', function(e){ e.stopPropagation(); deleteWorkspace(id); });

  var openBtn = document.createElement('button');
  openBtn.type = 'button';
  openBtn.className = 'workspace-open-btn';
  openBtn.textContent = 'Open \u2192';
  openBtn.setAttribute('aria-label', 'Open ' + ws.name);

  var row = document.createElement('div');
  row.className = 'workspace-row';
  row.appendChild(meta);
  row.appendChild(openBtn);

  if (n) card.appendChild(buildWorkspaceMiniMapSvg(ws));
  card.appendChild(nameInput);
  card.appendChild(row);
  card.appendChild(delBtn);
  card.addEventListener('click', function(){ openWorkspace(id); });
  return card;
}

function createNewFolder(){
  var id = genId('folder');
  var count = app.topLevelFolderIds.length + 1;
  app.folderStore[id] = { id: id, name: 'Folder ' + count };
  app.topLevelFolderIds.push(id);
  renderWorkspaceGrid();
}
function openFolder(id){
  if (!app.folderStore[id]) return;
  app.currentFolderId = id;
  renderWorkspaceGrid();
}
function deleteFolder(id){
  delete app.folderStore[id];
  app.topLevelFolderIds = app.topLevelFolderIds.filter(function(x){ return x !== id; });
  app.topLevelWorkspaceIds.forEach(function(wid){
    var ws = app.workspaceStore[wid];
    if (ws && ws.folderId === id) ws.folderId = null; /* unfile, don't destroy */
  });
  if (app.currentFolderId === id) app.currentFolderId = null;
  renderWorkspaceGrid();
}

function createAndEnterNewWorkspace(folderId){
  var id = genId('workspace');
  var count = app.topLevelWorkspaceIds.length + 1;
  var ws = {
    id: id, name: 'Workspace ' + count, isTopLevel: true, entryPortal: null, folderId: folderId || null,
    camera: { x: 0, y: 0, scale: 1 }, themeKey: state.themeKey || 'core',
    nextZ: 1, nodes: [], edges: []
  };
  app.workspaceStore[id] = ws;
  app.topLevelWorkspaceIds.push(id);
  openWorkspace(id);
}

function openWorkspace(id){
  var ws = app.workspaceStore[id];
  if (!ws) return;
  app.navigationStack = [id];
  loadWorkspaceIntoLiveState(ws);
  showView('canvas');
  playWhoosh();
}

function deleteWorkspace(id){
  delete app.workspaceStore[id];
  app.topLevelWorkspaceIds = app.topLevelWorkspaceIds.filter(function(x){ return x !== id; });
  renderWorkspaceGrid();
}

/* =====================================================================
   Tasks tab — Kanban board (native HTML5 drag-and-drop: simple,
   whole-column drop targets only, well suited to this board's needs)
   ===================================================================== */
function renderKanbanBoard(){
  var board = document.getElementById('kanban-board');
  board.innerHTML = '';
  KANBAN_COLUMNS.forEach(function(col){
    var colEl = document.createElement('div');
    colEl.className = 'kanban-column';
    colEl.dataset.column = col.key;

    var countInCol = app.tasks.filter(function(t){ return t.column === col.key; }).length;
    var header = document.createElement('div');
    header.className = 'kanban-column-header';
    var dot = document.createElement('span');
    dot.className = 'kanban-status-dot dot-' + col.key;
    var headerLabel = document.createElement('span');
    headerLabel.className = 'kanban-col-title';
    headerLabel.textContent = col.label;
    var headerCount = document.createElement('span');
    headerCount.className = 'kanban-count';
    headerCount.textContent = String(countInCol);
    header.appendChild(dot);
    header.appendChild(headerLabel);
    header.appendChild(headerCount);
    colEl.appendChild(header);

    var addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'kanban-add-btn';
    addBtn.textContent = '+ Add Task';
    addBtn.addEventListener('click', function(){ openNewTaskForm(col.key, colEl); });
    colEl.appendChild(addBtn);

    var cardsWrap = document.createElement('div');
    cardsWrap.className = 'kanban-cards';
    app.tasks.filter(function(t){ return t.column === col.key; }).forEach(function(task){
      cardsWrap.appendChild(buildTaskCard(task));
    });
    colEl.appendChild(cardsWrap);

    colEl.addEventListener('dragover', function(e){ e.preventDefault(); colEl.classList.add('drag-over'); });
    colEl.addEventListener('dragleave', function(){ colEl.classList.remove('drag-over'); });
    colEl.addEventListener('drop', function(e){
      e.preventDefault();
      colEl.classList.remove('drag-over');
      var taskId = e.dataTransfer.getData('text/plain');
      moveTaskToColumn(taskId, col.key);
    });

    board.appendChild(colEl);
  });
}

/* Deterministic color for a freeform tag string — same tag always renders
   the same color, without needing a fixed enum of known tag names. */
function hashStringToColor(str){
  var h = 0;
  for (var i=0;i<str.length;i++){ h = (h*31 + str.charCodeAt(i)) | 0; }
  var hue = Math.abs(h) % 360;
  return { bg: 'hsla(' + hue + ', 68%, 55%, 0.18)', text: 'hsl(' + hue + ', 72%, 68%)' };
}
function escText(v){
  return String(v).replace(/[&<>"']/g, function(c){ return '&#' + c.charCodeAt(0) + ';'; });
}
function buildTaskCard(task){
  var card = document.createElement('div');
  card.className = 'kanban-card';
  card.draggable = true;
  card.addEventListener('dragstart', function(e){
    e.dataTransfer.setData('text/plain', task.id);
    e.dataTransfer.effectAllowed = 'move';
    card.classList.add('dragging');
  });
  card.addEventListener('dragend', function(){ card.classList.remove('dragging'); });

  if (task.tag){
    var tagColor = hashStringToColor(task.tag);
    card.style.borderLeftColor = tagColor.text;
    var tag = document.createElement('span');
    tag.className = 'kanban-tag';
    tag.style.background = tagColor.bg;
    tag.style.color = tagColor.text;
    tag.textContent = task.tag;
    card.appendChild(tag);
  }

  var title = document.createElement('div');
  title.className = 'kanban-card-title';
  title.textContent = task.title;

  var delBtn = document.createElement('button');
  delBtn.type = 'button';
  delBtn.className = 'kanban-card-delete';
  delBtn.textContent = '\u00D7';
  delBtn.addEventListener('click', function(e){
    e.stopPropagation();
    app.tasks = app.tasks.filter(function(t){ return t.id !== task.id; });
    renderKanbanBoard();
  });

  card.appendChild(title);
  card.appendChild(delBtn);
  if (task.content){
    var desc = document.createElement('div');
    desc.className = 'kanban-card-desc';
    // W1-09: Truncate cleanly on word boundary (never mid-word)
    var trimmed = task.content.trim();
    if (trimmed.length > 84){
      var cut = trimmed.slice(0, 84);
      var sp = cut.lastIndexOf(' ');
      trimmed = (sp > 40 ? cut.slice(0, sp) : cut) + '\u2026';
    }
    desc.textContent = trimmed;
    card.appendChild(desc);
  }

  var kMeta = document.createElement('div');
  kMeta.className = 'kanban-meta-row';
  var pr = (task.priority || 'Med');
  var prCls = pr === 'High' ? 'high' : pr === 'Low' ? 'low' : 'med';
  kMeta.innerHTML = '<div style="display:flex;gap:6px;align-items:center;"><span class="kanban-prio kanban-prio--' + prCls + '">' + escText(pr) + '</span><span style="opacity:0.75;">Due ' + escText(task.due || 'soon') + '</span></div>' +
    '<div style="display:flex;gap:6px;align-items:center;">' + (task.sourceWorkspaceId ? '<button type="button" class="kanban-jump">Jump &rarr;</button>' : '') + '<span class="kanban-owner">' + escText(task.initials || 'HS') + '</span></div>';
  card.appendChild(kMeta);
  card.style.cursor = 'pointer';
  card.addEventListener('click', function(){
    if (task.sourceWorkspaceId && app.workspaceStore[task.sourceWorkspaceId]){
      openWorkspace(task.sourceWorkspaceId);
      setTimeout(function(){
        if (task.sourceNodeId && typeof nodeById === 'function'){
          var n = nodeById(task.sourceNodeId);
          if (n){
            state.camera.scale = 0.95;
            state.camera.x = Math.round(window.innerWidth/2 - (n.x + (n.width||300)/2) * state.camera.scale);
            state.camera.y = Math.round(window.innerHeight/2 - (n.y + (n.height||220)/2) * state.camera.scale);
            applyCameraTransform();
            var el = document.querySelector('.node[data-id="' + n.id + '"]');
            if (el){ el.classList.add('nf-kbd-focus'); setTimeout(function(){ el.classList.remove('nf-kbd-focus'); }, 2200); }
          }
        }
      }, 120);
    }
  });
  return card;
}

function moveTaskToColumn(taskId, column){
  var task = app.tasks.find(function(t){ return t.id === taskId; });
  if (!task) return;
  task.column = column;
  renderKanbanBoard();
  if (task.sourceNodeId && state.id === task.sourceWorkspaceId){
    var node = nodeById(task.sourceNodeId);
    if (node) updateTaskBadge(node);
  }
}

function openNewTaskForm(columnKey, colEl){
  if (colEl.querySelector('.kanban-new-form')) return;
  var form = document.createElement('div');
  form.className = 'kanban-new-form';

  var titleInput = document.createElement('input');
  titleInput.type = 'text';
  titleInput.placeholder = 'Task title';
  titleInput.className = 'kanban-new-title';

  var descInput = document.createElement('textarea');
  descInput.className = 'kanban-new-desc';
  descInput.placeholder = 'Description (optional)';
  descInput.rows = 2;

  var tagInput = document.createElement('input');
  tagInput.type = 'text';
  tagInput.placeholder = 'Tag (optional) \u2014 e.g. Urgent, Frontend';
  tagInput.className = 'kanban-new-tag-input';
  tagInput.maxLength = 24;

  var actions = document.createElement('div');
  actions.className = 'kanban-new-actions';
  var cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.className = 'kanban-new-cancel';
  cancelBtn.textContent = 'Cancel';
  cancelBtn.addEventListener('click', function(){ form.remove(); });
  var confirmBtn = document.createElement('button');
  confirmBtn.type = 'button';
  confirmBtn.textContent = 'Add task';
  confirmBtn.className = 'kanban-new-confirm';
  confirmBtn.addEventListener('click', function(){
    var title = titleInput.value.trim();
    if (!title){ titleInput.focus(); return; }
    app.tasks.push({
      id: genId('task'), title: title, content: descInput.value.trim(),
      column: columnKey, tag: tagInput.value.trim(), sourceNodeId: null, sourceWorkspaceId: null
    });
    renderKanbanBoard();
  });
  actions.appendChild(cancelBtn);
  actions.appendChild(confirmBtn);

  titleInput.addEventListener('keydown', function(e){
    if (e.key === 'Enter'){ e.preventDefault(); confirmBtn.click(); }
    if (e.key === 'Escape'){ form.remove(); }
  });
  descInput.addEventListener('keydown', function(e){ if (e.key === 'Escape'){ form.remove(); } });
  tagInput.addEventListener('keydown', function(e){
    if (e.key === 'Enter'){ e.preventDefault(); confirmBtn.click(); }
    if (e.key === 'Escape'){ form.remove(); }
  });

  form.appendChild(titleInput);
  form.appendChild(descInput);
  form.appendChild(tagInput);
  form.appendChild(actions);

  var cardsWrap = colEl.querySelector('.kanban-cards');
  colEl.insertBefore(form, cardsWrap);
  titleInput.focus();
}

/* =====================================================================
   Command Palette — Ctrl/Cmd+K. Filters the ACTIVE canvas's nodes and
   flies the camera to the chosen one via the shared animator.
   ===================================================================== */
function openCommandPalette(){
  if (app.view !== 'canvas') return;
  commandPaletteOpen = true;
  var overlay = document.getElementById('command-palette-overlay');
  overlay.hidden = false;
  overlay.style.display = 'flex';
  var input = document.getElementById('cp-input');
  input.value = '';
  renderCommandResults('');
  input.focus();
}
function closeCommandPalette(){
  commandPaletteOpen = false;
  var overlay = document.getElementById('command-palette-overlay');
  if (overlay) {
    overlay.hidden = true;
    overlay.style.display = 'none';
  }
}
function renderCommandResults(query){
  var results = document.getElementById('cp-results');
  results.innerHTML = '';
  var q = query.trim().toLowerCase();
  var matches = state.nodes.filter(function(n){
    if (!q) return true;
    return (n.title||'').toLowerCase().indexOf(q) !== -1 || (n.content||'').toLowerCase().indexOf(q) !== -1;
  }).slice(0, 24);

  if (matches.length === 0){
    var empty = document.createElement('div');
    empty.className = 'cp-empty';
    empty.textContent = 'No matching nodes';
    results.appendChild(empty);
    return;
  }
  matches.forEach(function(node, i){
    var item = document.createElement('div');
    item.className = 'cp-result' + (i === 0 ? ' active' : '');
    var typeLabel = (NODE_TYPE_DEFAULTS[node.type] || NODE_TYPE_DEFAULTS.basic).label;
    var typeSpan = document.createElement('span');
    typeSpan.className = 'cp-result-type';
    typeSpan.textContent = typeLabel;
    var titleSpan = document.createElement('span');
    titleSpan.className = 'cp-result-title';
    titleSpan.textContent = node.title || 'Untitled';
    item.appendChild(typeSpan);
    item.appendChild(titleSpan);
    item.addEventListener('click', function(){ jumpToNode(node); closeCommandPalette(); });
    results.appendChild(item);
  });
}
function moveCommandActiveSelection(dir){
  var items = Array.prototype.slice.call(document.querySelectorAll('.cp-result'));
  if (items.length === 0) return;
  var curIdx = items.findIndex(function(el){ return el.classList.contains('active'); });
  items.forEach(function(el){ el.classList.remove('active'); });
  var nextIdx = curIdx === -1 ? 0 : clamp(curIdx + dir, 0, items.length - 1);
  items[nextIdx].classList.add('active');
  items[nextIdx].scrollIntoView({ block: 'nearest' });
}
function jumpToNode(node){
  var cx = node.x + node.width/2, cy = node.y + node.height/2;
  animateCameraTo(cx, cy, 1.15, 700);
  selectNode(node.id);
}

/* =====================================================================
   Tour / Presentation Mode — visits nodes left-to-right, pausing 2s at
   each with a smooth eased camera move. Cancelable via the toolbar
   button, Escape, or the start of any manual pan/zoom.
   ===================================================================== */
function updateTourButton(){
  var btn = document.getElementById('btn-tour');
  if (!btn) return;
  btn.classList.toggle('active-state', tourActive);
  btn.querySelector('.tool-icon').textContent = tourActive ? '\u25A0' : '\u25B6';
  btn.querySelector('span:last-child').textContent = tourActive ? 'Stop Tour' : 'Play Tour';
}
function startTour(){
  if (tourActive || state.nodes.length === 0) return;
  tourActive = true;
  updateTourButton();
  var sorted = state.nodes.slice().sort(function(a,b){ return a.x - b.x; });
  var idx = 0;
  function stepTo(){
    if (!tourActive || idx >= sorted.length){ stopTour(); return; }
    var node = sorted[idx];
    var cx = node.x + node.width/2, cy = node.y + node.height/2;
    selectNode(node.id);
    animateCameraTo(cx, cy, 1.15, 900, function(){
      if (!tourActive) return;
      tourTimeoutId = setTimeout(function(){ idx++; stepTo(); }, 2000);
    });
  }
  stepTo();
}
function stopTour(){
  tourActive = false;
  if (tourTimeoutId){ clearTimeout(tourTimeoutId); tourTimeoutId = null; }
  updateTourButton();
}

/* =====================================================================
   Canvas interaction — pan, zoom, double-click create, edge click-
   delete. Pattern unchanged from Phase 1; a manual pan/zoom cancels an
   active tour or in-flight camera animation, since the person has
   taken the wheel back.
   ===================================================================== */
var isPanning = false;
var panStart = { x: 0, y: 0 };
var panCameraStart = { x: 0, y: 0 };

canvas.addEventListener('pointerdown', function(e){
  if (e.button !== 0) return;
  if (tourActive) stopTour();
  cancelCameraAnim();
  isPanning = true;
  panStart.x = e.clientX; panStart.y = e.clientY;
  panCameraStart.x = state.camera.x; panCameraStart.y = state.camera.y;
  canvas.classList.add('grabbing');
  canvas.setPointerCapture(e.pointerId);
  deselectAll();
});

canvas.addEventListener('pointermove', function(e){
  if (isPanning){
    state.camera.x = panCameraStart.x + (e.clientX - panStart.x);
    state.camera.y = panCameraStart.y + (e.clientY - panStart.y);
    applyCameraTransform();
    return;
  }
  if (app.readerMode || pendingConnection){
    if (hoveredEdgeId !== null){ hoveredEdgeId = null; canvas.style.cursor = ''; canvas.title = ''; }
    return;
  }
  var rect = canvas.getBoundingClientRect();
  var hit = findEdgeAtScreenPoint(e.clientX - rect.left, e.clientY - rect.top);
  if (hit !== hoveredEdgeId){
    hoveredEdgeId = hit;
    canvas.style.cursor = hit ? 'pointer' : '';
    canvas.title = hit ? 'Click wire (or right-click) to disconnect' : '';
  }
});

canvas.addEventListener('pointerleave', function(){
  if (hoveredEdgeId !== null){
    hoveredEdgeId = null;
    canvas.style.cursor = '';
    canvas.title = '';
  }
});

function endPan(e){
  if (!isPanning) return;
  isPanning = false;
  canvas.classList.remove('grabbing');
  try { canvas.releasePointerCapture(e.pointerId); } catch(err){ /* already released */ }

  var dist = Math.hypot(e.clientX - panStart.x, e.clientY - panStart.y);
  if (dist < 5){
    var rect = canvas.getBoundingClientRect();
    var hitId = findEdgeAtScreenPoint(e.clientX - rect.left, e.clientY - rect.top);
    if (hitId) removeEdgeById(hitId);
  }
}
canvas.addEventListener('pointerup', endPan);
canvas.addEventListener('pointercancel', endPan);

canvas.addEventListener('dblclick', function(e){
  if (app.readerMode) return;
  var rect = canvas.getBoundingClientRect();
  var pos = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
  createNode('basic', pos.x, pos.y);
});

canvas.addEventListener('contextmenu', function(e){
  e.preventDefault();
  if (app.readerMode) return;
  var rect = canvas.getBoundingClientRect();
  var hitId = findEdgeAtScreenPoint(e.clientX - rect.left, e.clientY - rect.top);
  if (hitId) removeEdgeById(hitId);
});

function zoomAt(sx, sy, factor){
  var newScale = clamp(state.camera.scale * factor, MIN_ZOOM, MAX_ZOOM);
  var actualFactor = newScale / state.camera.scale;
  state.camera.x = sx - (sx - state.camera.x) * actualFactor;
  state.camera.y = sy - (sy - state.camera.y) * actualFactor;
  state.camera.scale = newScale;
  applyCameraTransform();
}

canvas.addEventListener('wheel', function(e){
  e.preventDefault();
  if (tourActive) stopTour();
  cancelCameraAnim();
  var rect = canvas.getBoundingClientRect();
  var mx = e.clientX - rect.left, my = e.clientY - rect.top;
  var zoomFactor = Math.exp(-e.deltaY * 0.0018);
  zoomAt(mx, my, zoomFactor);
}, { passive: false });

/* =====================================================================
   Tool Dock — spawns a node of the chosen type at the viewport center
   ===================================================================== */
var DOCK_ITEMS = [
  /* Write */
  { type:'basic',       group:'Write',    icon:'&#9998;',   label:'Note' },
  { type:'markdown',    group:'Write',    icon:'M&darr;',   label:'Markdown' },
  { type:'checklist',   group:'Write',    icon:'&#10003;',  label:'Checklist' },
  /* Organize */
  { type:'table',       group:'Organize', icon:'&#9638;',   label:'Table' },
  { type:'flowchart',   group:'Organize', icon:'&rarr;',    label:'Flowchart' },
  { type:'portal',      group:'Organize', icon:'&#9673;',   label:'Portal' },
  /* Build */
  { type:'codesnippet', group:'Build',    icon:'{ }',       label:'Code Snippet' },
  { type:'terminal',    group:'Build',    icon:'&gt;_',     label:'Terminal' },
  { type:'aiprompt',    group:'Build',    icon:'&#10022;',  label:'AI Prompt' },
  /* Media */
  { type:'sketch',      group:'Media',    icon:'&#9999;',   label:'Sketch' },
  { type:'media',       group:'Media',    icon:'&#9679;',   label:'Media' },
  { type:'bookmark',    group:'Media',    icon:'&#8599;',   label:'Bookmark' }
];
function buildToolDock(){
  toolDock.innerHTML = '';
  var prevGroup = null;
  DOCK_ITEMS.forEach(function(item){
    if (prevGroup && prevGroup !== item.group){
      var div = document.createElement('div');
      div.className = 'dock-divider';
      div.setAttribute('aria-hidden', 'true');
      toolDock.appendChild(div);
    }
    prevGroup = item.group;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dock-btn';
    btn.title = item.group + ': Add ' + item.label;
    btn.setAttribute('aria-label', item.label + ' — ' + item.group);
    var icon = document.createElement('span');
    icon.className = 'dock-icon';
    icon.innerHTML = item.icon;
    var label = document.createElement('span');
    label.className = 'dock-label';
    label.textContent = item.label;
    btn.appendChild(icon);
    btn.appendChild(label);
    btn.addEventListener('click', function(){
      if (app.readerMode) return;
      var center = screenToWorld(window.innerWidth/2, window.innerHeight/2);
      createNode(item.type, center.x, center.y);
      scheduleAutoSave();
    });
    toolDock.appendChild(btn);
  });
}

/* =====================================================================
   Toolbar wiring
   ===================================================================== */
document.getElementById('btn-hub').addEventListener('click', function(){ goToBreadcrumb(-1); });

document.getElementById('btn-add-node').addEventListener('click', function(){
  if (app.readerMode) return;
  var center = screenToWorld(window.innerWidth/2, window.innerHeight/2);
  createNode('basic', center.x, center.y);
});

document.getElementById('btn-reset-view').addEventListener('click', function(){
  if (tourActive) stopTour();
  cancelCameraAnim();
  state.camera.x = window.innerWidth/2;
  state.camera.y = window.innerHeight/2;
  state.camera.scale = 1;
  applyCameraTransform();
});

document.getElementById('btn-tour').addEventListener('click', function(){
  if (tourActive) stopTour(); else startTour();
});

document.getElementById('btn-save').addEventListener('click', saveToFile);
document.getElementById('btn-load').addEventListener('click', function(){
  if (app.readerMode){ showToast('Turn off Reader Mode to load a file.', 'error'); return; }
  fileInput.click();
});
fileInput.addEventListener('change', function(e){
  var file = e.target.files && e.target.files[0];
  if (file) loadFromFile(file);
  fileInput.value = '';
});

/* =====================================================================
   Dashboard tab wiring
   ===================================================================== */
document.querySelectorAll('.dash-tab').forEach(function(tabBtn){
  tabBtn.addEventListener('click', function(){
    var tab = tabBtn.dataset.tab;
    app.dashboardTab = tab;
    document.querySelectorAll('.dash-tab').forEach(function(b){ b.classList.toggle('active', b === tabBtn); b.setAttribute('aria-selected', b === tabBtn ? 'true' : 'false'); });
    document.getElementById('dash-workspaces').hidden = (tab !== 'workspaces');
    document.getElementById('dash-tasks').hidden = (tab !== 'tasks');
    if (tab === 'tasks') renderKanbanBoard();
    else renderWorkspaceGrid();
  });
});

/* =====================================================================
   Command palette wiring
   ===================================================================== */
document.getElementById('cp-input').addEventListener('input', function(e){ renderCommandResults(e.target.value); });
document.getElementById('command-palette-overlay').addEventListener('pointerdown', function(e){
  if (e.target.id === 'command-palette-overlay') closeCommandPalette();
});

/* Close any open portal-link dropdown when clicking outside it. One
   listener for every portal node, registered once, so it never
   accumulates as nodes are created and deleted. */
document.addEventListener('pointerdown', function(e){
  var openLists = document.querySelectorAll('.portal-dropdown-list:not([hidden])');
  openLists.forEach(function(list){
    var dropdown = list.closest('.portal-dropdown');
    if (!dropdown || !dropdown.contains(e.target)) list.hidden = true;
  });
});

/* =====================================================================
   Keyboard shortcuts — layered: Ctrl/Cmd+K always toggles the palette;
   while it's open its own keys are handled and nothing else fires;
   otherwise the Phase 1 node shortcuts apply, canvas-view only.
   ===================================================================== */
window.addEventListener('keydown', function(e){
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'){
    e.preventDefault();
    // Запрещаем открывать командную строку, если мы в Хабе
    if (app.view !== 'canvas') return; 

    if (commandPaletteOpen) closeCommandPalette(); else openCommandPalette();
    return;
  }

  if (commandPaletteOpen){
    if (e.key === 'Escape'){ e.preventDefault(); closeCommandPalette(); return; }
    if (e.key === 'Enter'){
      e.preventDefault();
      var active = document.querySelector('.cp-result.active') || document.querySelector('.cp-result');
      if (active) active.click();
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp'){
      e.preventDefault();
      moveCommandActiveSelection(e.key === 'ArrowDown' ? 1 : -1);
      return;
    }
    return;
  }

  if (app.view !== 'canvas') return;

  var activeTag = document.activeElement ? document.activeElement.tagName : '';
  var isTyping = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';
  if (isTyping) return;

  if ((e.key === 'Delete' || e.key === 'Backspace') && state.selectedNodeId){
    e.preventDefault();
    deleteNode(state.selectedNodeId);
  } else if (e.key === 'Escape'){
    if (tourActive){ stopTour(); return; }
    pendingConnection = null;
    deselectAll();
  }
});

/* =====================================================================
   Save / Load — now whole-app scope (every workspace, top-level order,
   and the global task board), since a portal can reference a workspace
   that lives outside whatever was "currently open." The active
   workspace is snapshotted into the store immediately before
   serializing so the file reflects live edits.
   ===================================================================== */
function serializeApp(){
  saveActiveWorkspaceToStore();
  return {
    version: STORAGE_VERSION,
    topLevelWorkspaceIds: app.topLevelWorkspaceIds.slice(),
    workspaces: app.workspaceStore,
    tasks: app.tasks,
    folders: app.folderStore,
    topLevelFolderIds: app.topLevelFolderIds.slice()
  };
}

function saveToFile(){
  try {
    var data = serializeApp();
    var json = JSON.stringify(data, null, 2);
    var blob = new Blob([json], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    var stamp = new Date().toISOString().slice(0,19).replace(/[:T]/g,'-');
    a.download = 'nodeframe-workspace-' + stamp + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
    showToast('Everything saved.', 'success');
  } catch(err){
    showToast('Could not save.', 'error');
  }
}

function loadAppFromData(data){
  if (!data || typeof data !== 'object') throw new Error('Invalid file format');
  if (!data.workspaces || typeof data.workspaces !== 'object') throw new Error('Invalid file format');

  if (tourActive) stopTour();
  cancelCameraAnim();
  closeCommandPalette();

  var newStore = {};
  Object.keys(data.workspaces).forEach(function(id){
    var raw = data.workspaces[id];
    if (!raw || typeof raw !== 'object') return;
    newStore[id] = {
      id: id,
      name: typeof raw.name === 'string' ? raw.name : 'Untitled',
      isTopLevel: !!raw.isTopLevel,
      entryPortal: raw.entryPortal || null,
      folderId: typeof raw.folderId === 'string' ? raw.folderId : null,
      camera: (raw.camera && typeof raw.camera.x === 'number') ? raw.camera : { x:0, y:0, scale:1 },
      themeKey: THEMES[raw.themeKey] ? raw.themeKey : 'core',
      nextZ: typeof raw.nextZ === 'number' ? raw.nextZ : 1,
      nodes: Array.isArray(raw.nodes) ? raw.nodes : [],
      edges: Array.isArray(raw.edges) ? raw.edges : []
    };
  });

  var newFolderStore = {};
  if (data.folders && typeof data.folders === 'object'){
    Object.keys(data.folders).forEach(function(id){
      var rawFolder = data.folders[id];
      if (!rawFolder || typeof rawFolder !== 'object') return;
      newFolderStore[id] = { id: id, name: typeof rawFolder.name === 'string' ? rawFolder.name : 'Untitled Folder' };
    });
  }
  app.folderStore = newFolderStore;
  app.topLevelFolderIds = Array.isArray(data.topLevelFolderIds)
    ? data.topLevelFolderIds.filter(function(id){ return newFolderStore[id]; })
    : Object.keys(newFolderStore);
  app.currentFolderId = null;

  app.workspaceStore = newStore;
  app.topLevelWorkspaceIds = Array.isArray(data.topLevelWorkspaceIds)
    ? data.topLevelWorkspaceIds.filter(function(id){ return newStore[id]; })
    : Object.keys(newStore).filter(function(id){ return newStore[id].isTopLevel; });
  app.tasks = Array.isArray(data.tasks) ? data.tasks.map(function(t){
    return {
      id: t.id || genId('task'),
      title: typeof t.title === 'string' ? t.title : 'Untitled',
      content: typeof t.content === 'string' ? t.content : '',
      column: ['todo','inprogress','done'].indexOf(t.column) !== -1 ? t.column : 'todo',
      tag: typeof t.tag === 'string' ? t.tag.slice(0, 24) : '',
      sourceNodeId: t.sourceNodeId || null,
      sourceWorkspaceId: t.sourceWorkspaceId || null
    };
  }) : [];

  state.id = null;
  app.navigationStack = [];
  showView('dashboard');
}

function loadFromFile(file){
  var reader = new FileReader();
  reader.onload = function(){
    try {
      var data = JSON.parse(String(reader.result));
      loadAppFromData(data);
      showToast('Workspace file loaded.', 'success');
    } catch(err){
      showToast('Failed to load file: invalid or corrupted JSON.', 'error');
    }
  };
  reader.onerror = function(){ showToast('Failed to read file.', 'error'); };
  reader.readAsText(file);
}

/* =====================================================================
   Toasts — unchanged from Phase 1
   ===================================================================== */
function showToast(message, kind){
  var toast = document.createElement('div');
  toast.className = 'toast' + (kind === 'error' ? ' toast-error' : '');
  toast.textContent = message;
  toastContainer.appendChild(toast);
  requestAnimationFrame(function(){ toast.classList.add('show'); });
  setTimeout(function(){
    toast.classList.remove('show');
    setTimeout(function(){ if (toast.parentNode) toast.parentNode.removeChild(toast); }, 300);
  }, 2600);
}

/* =====================================================================
   Offline-First Persistence — IndexedDB primary + localStorage mirror
   Automatically snapshots workspaces, nodes, edges, folders, and tasks.
   ===================================================================== */
var NF_DB_NAME = 'nodeframe_offline_db';
var NF_DB_STORE = 'snapshots';
var NF_DB_KEY = 'workspace_v1';
var NF_LS_KEY = 'nodeframe_state_v1';
var autoSaveTimer = null;

function setSyncStatus(text){
  var el = document.getElementById('sync-status');
  if (el) el.textContent = text;
}

function openNodeframeDb(){
  return new Promise(function(resolve, reject){
    if (!window.indexedDB){ reject(new Error('IndexedDB unavailable')); return; }
    var req = window.indexedDB.open(NF_DB_NAME, 1);
    req.onupgradeneeded = function(e){
      var db = e.target.result;
      if (!db.objectStoreNames.contains(NF_DB_STORE)){
        db.createObjectStore(NF_DB_STORE);
      }
    };
    req.onsuccess = function(e){ resolve(e.target.result); };
    req.onerror = function(){ reject(req.error || new Error('DB open error')); };
  });
}

function writeSnapshotToIndexedDB(payload){
  return openNodeframeDb().then(function(db){
    return new Promise(function(resolve, reject){
      var tx = db.transaction(NF_DB_STORE, 'readwrite');
      tx.objectStore(NF_DB_STORE).put(payload, NF_DB_KEY);
      tx.oncomplete = function(){ db.close(); resolve(true); };
      tx.onerror = function(){ db.close(); reject(tx.error); };
    });
  });
}

function readSnapshotFromIndexedDB(){
  return openNodeframeDb().then(function(db){
    return new Promise(function(resolve, reject){
      var tx = db.transaction(NF_DB_STORE, 'readonly');
      var req = tx.objectStore(NF_DB_STORE).get(NF_DB_KEY);
      req.onsuccess = function(){ db.close(); resolve(req.result || null); };
      req.onerror = function(){ db.close(); reject(req.error); };
    });
  });
}

function clearPersistedSnapshots(){
  try { localStorage.removeItem(NF_LS_KEY); } catch(e){}
  return openNodeframeDb().then(function(db){
    return new Promise(function(resolve){
      var tx = db.transaction(NF_DB_STORE, 'readwrite');
      tx.objectStore(NF_DB_STORE).delete(NF_DB_KEY);
      tx.oncomplete = function(){ db.close(); resolve(true); };
      tx.onerror = function(){ db.close(); resolve(false); };
    });
  }).catch(function(){ return false; });
}

function persistAppNow(){
  try {
    var payload = serializeApp();
    try { localStorage.setItem(NF_LS_KEY, JSON.stringify(payload)); } catch(e){}
    writeSnapshotToIndexedDB(payload).then(function(){
      setSyncStatus('Saved');
    }).catch(function(){
      setSyncStatus('Saved');
    });
  } catch(err){
    /* keep app responsive if serialization fails */
  }
}

function scheduleAutoSave(){
  setSyncStatus('Saving...');
  if (autoSaveTimer) clearTimeout(autoSaveTimer);
  autoSaveTimer = setTimeout(function(){
    autoSaveTimer = null;
    persistAppNow();
  }, 420);
}

/* Hook live mutations cleanly without touching every single low-level handler */
['input', 'change', 'pointerup', 'drop', 'keyup'].forEach(function(evt){
  document.addEventListener(evt, function(){
    if (app.topLevelWorkspaceIds.length > 0) scheduleAutoSave();
  }, true);
});
window.addEventListener('beforeunload', persistAppNow);
document.addEventListener('visibilitychange', function(){
  if (document.visibilityState === 'hidden') persistAppNow();
});

/* =====================================================================
   Fit View helper — centers the active canvas around its nodes
   ===================================================================== */
function fitActiveWorkspaceToViewport(forceFitAll){
  if (!state.nodes || state.nodes.length === 0){
    state.camera.x = window.innerWidth / 2;
    state.camera.y = window.innerHeight / 2;
    state.camera.scale = 1;
    applyCameraTransform();
    return;
  }
  // W1-09: On mobile (<=768px) initial entry, focus on the FIRST node at readable width (>=14px font)
  // rather than zooming out to 32%; clicking "Fit all" still zooms out to show every node.
  if (window.innerWidth <= 768 && !forceFitAll){
    var first = state.nodes[0];
    var fw = first.minimized ? MINIMIZED_WIDTH : (first.width || 300);
    var availW = Math.max(260, window.innerWidth - 28);
    var s = Math.min(1.05, Math.max(0.92, availW / fw));
    state.camera.scale = s;
    state.camera.x = Math.round((window.innerWidth - fw * s) / 2 - first.x * s);
    state.camera.y = Math.round(92 - first.y * s);
    applyCameraTransform();
    if (!window.__nfMobileHintShown){
      window.__nfMobileHintShown = true;
      if (typeof showToast === 'function'){
        showToast('Drag to move. Pinch to zoom. Tap Fit all to see every block.');
      }
    }
    return;
  }
  var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  state.nodes.forEach(function(n){
    var w = n.minimized ? MINIMIZED_WIDTH : (n.width || 280);
    var h = n.minimized ? MINIMIZED_HEIGHT : (n.height || 220);
    if (n.x < minX) minX = n.x;
    if (n.y < minY) minY = n.y;
    if (n.x + w > maxX) maxX = n.x + w;
    if (n.y + h > maxY) maxY = n.y + h;
  });
  // Keep blocks clear of the workspace list on the left when it is open.
  var side = document.getElementById('nf-ws-sidebar');
  var sideOpen = side && !side.classList.contains('is-collapsed');
  var leftPad = window.innerWidth < 768 ? 20 : (sideOpen ? 244 : 92);
  var rightPad = window.innerWidth < 768 ? 20 : 212;
  var topPad = window.innerWidth < 768 ? 104 : 122;
  var bottomPad = window.innerWidth < 768 ? 82 : 96;
  var availW = Math.max(220, window.innerWidth - leftPad - rightPad);
  var availH = Math.max(220, window.innerHeight - topPad - bottomPad);
  var spanW = Math.max(100, maxX - minX);
  var spanH = Math.max(100, maxY - minY);
  var targetScale = Math.min(1, Math.max(0.32, Math.min(availW / spanW, availH / spanH)));
  var cx = (minX + maxX) / 2;
  var cy = (minY + maxY) / 2;
  var viewCenterX = leftPad + availW / 2;
  var viewCenterY = topPad + availH / 2;
  state.camera.scale = targetScale;
  state.camera.x = viewCenterX - cx * targetScale;
  state.camera.y = viewCenterY - cy * targetScale;
  applyCameraTransform();
}

/* Upgrade Reset View button to smart Fit View */
var resetBtnEl = document.getElementById('btn-reset-view');
if (resetBtnEl){
  resetBtnEl.addEventListener('click', function(){
    fitActiveWorkspaceToViewport(true);
  });
}
var moreBtnEl = document.getElementById('btn-more-tools');
if (moreBtnEl){
  moreBtnEl.addEventListener('click', function(){
    var tb = document.getElementById('toolbar');
    if (!tb) return;
    var open = tb.classList.toggle('is-more-open');
    moreBtnEl.setAttribute('aria-expanded', String(open));
  });
}

/* =====================================================================
   Pre-populated SaaS Product Launch Demo Workspace + Nested Portal
   ===================================================================== */
function seedStarterWorkspace(){
  var portalWsId = genId('workspace');
  var mainWsId = genId('workspace');
  var qaWsId = genId('workspace');

  /* Nested child workspace for the Design Specs portal */
  var nSpec1 = genId('node');
  var nSpec2 = genId('node');
  var portalWs = {
    id: portalWsId,
    name: 'Design Specs',
    isTopLevel: false,
    entryPortal: null,
    folderId: null,
    camera: { x: 0, y: 0, scale: 0.92 },
    themeKey: 'core',
    nextZ: 3,
    nodes: [
      {
        id: nSpec1, type: 'markdown', x: -340, y: -150, width: 310, height: 245, minimized: false,
        title: 'UI System Guidelines', z: 1, taskId: null,
        content: '# Component Standards\n\n- **Grid:** 390px mobile to 1440px desktop\n- **Focus:** visible 2px focus ring + Esc traps\n- **Latency:** zero runtime framework overhead\n- **Export:** portable JSON snapshots + IndexedDB'
      },
      {
        id: nSpec2, type: 'flowchart', x: 50, y: -150, width: 340, height: 255, minimized: false,
        title: 'Design Token Pipeline', z: 2, taskId: null,
        content: 'Tokens JSON -> CSS Vars\nCSS Vars -> Core Theme\nCSS Vars -> Cobalt Crimson\nCSS Vars -> Aurora Pulse'
      }
    ],
    edges: [
      { id: genId('edge'), fromNode: nSpec1, fromSide: 'right', toNode: nSpec2, toSide: 'left' }
    ]
  };

  /* Primary demo workspace: Q1 Product Launch — SaaS Analytics App */
  var nFlow = genId('node');
  var nTable = genId('node');
  var nCode = genId('node');
  var nCheck = genId('node');
  var nPrompt = genId('node');
  var nPortal = genId('node');

  var mainWs = {
    id: mainWsId,
    name: 'Q1 SaaS Launch Plan',
    isTopLevel: true,
    entryPortal: null,
    folderId: null,
    camera: { x: 0, y: 0, scale: 0.78 },
    themeKey: 'core',
    nextZ: 7,
    nodes: [
      {
        id: nFlow, type: 'flowchart', x: -580, y: -275, width: 365, height: 265, minimized: false,
        title: 'Launch Roadmap', z: 1, taskId: null,
        content: 'Architecture -> Beta Build\nBeta Build -> Playwright QA\nPlaywright QA -> Production\nProduction -> Cohort Review'
      },
      {
        id: nTable, type: 'table', x: -165, y: -275, width: 350, height: 265, minimized: false,
        title: 'Q1 SaaS Metrics Target', z: 2, taskId: null,
        content: JSON.stringify({
          cells: [
            ['Metric', 'Baseline', 'Q1 Target'],
            ['MRR', '$42,800', '$65,000'],
            ['Activation', '61.4%', '74.0%'],
            ['Monthly Churn', '2.8%', '1.6%'],
            ['p95 API Latency', '185 ms', '< 110 ms']
          ]
        })
      },
      {
        id: nCode, type: 'codesnippet', x: 240, y: -275, width: 345, height: 265, minimized: false,
        title: 'Metrics API Client', z: 3, taskId: null,
        content: JSON.stringify({
          lang: 'typescript',
          code: "export async function fetchCohortMetrics(range: '30d' | '90d') {\n  const res = await fetch(`/api/v2/metrics?range=${range}`, {\n    headers: { Accept: 'application/json' }\n  });\n  if (!res.ok) throw new Error(`HTTP ${res.status}`);\n  return res.json();\n}"
        })
      },
      {
        id: nCheck, type: 'checklist', x: -560, y: 40, width: 340, height: 235, minimized: false,
        title: 'Release Gate Checklist', z: 4, taskId: null,
        content: JSON.stringify({
          items: [
            { text: 'Ship onboarding funnel & empty states', done: true },
            { text: 'Verify 390px and 1440px Playwright pass', done: true },
            { text: 'Fix OAuth token refresh edge case', done: false },
            { text: 'Publish Q1 changelog & customer notes', done: false }
          ]
        })
      },
      {
        id: nPrompt, type: 'aiprompt', x: -165, y: 40, width: 350, height: 235, minimized: false,
        title: 'AI Prompt: Summarize User Interviews', z: 5, taskId: null,
        content: 'Analyze the attached 12 SaaS onboarding interview transcripts. Extract top 5 activation blockers ranked by frequency, quote one verbatim user sentence per blocker, and map each blocker to a concrete UI fix for Sprint 14.'
      },
      {
        id: nPortal, type: 'portal', x: 240, y: 40, width: 250, height: 215, minimized: false,
        title: 'Design Specs', z: 6, taskId: null,
        linkedWorkspaceId: portalWsId,
        content: ''
      }
    ],
    edges: [
      { id: genId('edge'), fromNode: nFlow, fromSide: 'right', toNode: nTable, toSide: 'left' },
      { id: genId('edge'), fromNode: nTable, fromSide: 'right', toNode: nCode, toSide: 'left' },
      { id: genId('edge'), fromNode: nFlow, fromSide: 'bottom', toNode: nCheck, toSide: 'top' },
      { id: genId('edge'), fromNode: nCheck, fromSide: 'right', toNode: nPrompt, toSide: 'left' },
      { id: genId('edge'), fromNode: nPrompt, fromSide: 'right', toNode: nPortal, toSide: 'left' }
    ]
  };

  /* Secondary workspace so Hub looks rich and realistic */
  var nQa1 = genId('node');
  var nQa2 = genId('node');
  var qaWs = {
    id: qaWsId,
    name: 'Automated QA Pipeline Notes',
    isTopLevel: true,
    entryPortal: null,
    folderId: null,
    camera: { x: 0, y: 0, scale: 0.9 },
    themeKey: 'aurora',
    nextZ: 3,
    nodes: [
      {
        id: nQa1, type: 'markdown', x: -320, y: -130, width: 300, height: 220, minimized: false,
        title: 'Dual-Viewport Gate', z: 1, taskId: null,
        content: '## Release Checks\n\n1. Render every route at **1440x900** and **390x844**\n2. Assert **0 console errors** & **0px overflow**\n3. Verify all images load (`naturalWidth > 0`)'
      },
      {
        id: nQa2, type: 'terminal', x: 40, y: -130, width: 340, height: 230, minimized: false,
        title: 'Sanity Eval Sandbox', z: 2, taskId: null,
        content: "const scores = [98, 99, 100];\nconst avg = scores.reduce((a,b) => a+b, 0) / scores.length;\nconsole.log('Average QA score:', avg + '/100');",
        terminalOutput: 'Average QA score: 99/100'
      }
    ],
    edges: [
      { id: genId('edge'), fromNode: nQa1, fromSide: 'right', toNode: nQa2, toSide: 'left' }
    ]
  };

  app.workspaceStore[portalWsId] = portalWs;
  app.workspaceStore[mainWsId] = mainWs;
  app.workspaceStore[qaWsId] = qaWs;
  app.topLevelWorkspaceIds.push(mainWsId, qaWsId);

  /* Workspace 3: User Interview Map */
  var wsIntId = genId('workspace');
  var i1 = genId('node'), i2 = genId('node'), i3 = genId('node');
  app.workspaceStore[wsIntId] = {
    id: wsIntId, name: 'User Interview Map', isTopLevel: true, entryPortal: null, folderId: null,
    camera: { x: 0, y: 0, scale: 0.9 }, themeKey: 'core', nextZ: 4,
    nodes: [
      { id: i1, type: 'markdown', x: -380, y: -120, width: 290, height: 210, minimized: false, title: '12 Founder Interviews', z: 1, taskId: null, content: 'Top pain point: manual CSV cleanup every Monday before standup.' },
      { id: i2, type: 'markdown', x: -30, y: -120, width: 290, height: 210, minimized: false, title: 'Activation Drop-Off', z: 2, taskId: null, content: '16% drop before connecting Stripe/Postgres — needs 1-click sample dataset.' },
      { id: i3, type: 'checklist', x: 320, y: -120, width: 290, height: 210, minimized: false, title: 'Sprint 15 Fixes', z: 3, taskId: null, content: JSON.stringify({ items: [{ text: 'Add one-click CSV export', done: true }, { text: 'Sync filters to URL query', done: true }, { text: 'Ship interactive onboarding', done: false }] }) }
    ],
    edges: [
      { id: genId('edge'), fromNode: i1, fromSide: 'right', toNode: i2, toSide: 'left' },
      { id: genId('edge'), fromNode: i2, fromSide: 'right', toNode: i3, toSide: 'left' }
    ]
  };

  /* Workspace 4: Weekly Sprint Plan */
  var wsWkId = genId('workspace');
  var w1 = genId('node'), w2 = genId('node'), w3 = genId('node');
  app.workspaceStore[wsWkId] = {
    id: wsWkId, name: 'Weekly Sprint Plan', isTopLevel: true, entryPortal: null, folderId: null,
    camera: { x: 0, y: 0, scale: 0.9 }, themeKey: 'core', nextZ: 4,
    nodes: [
      { id: w1, type: 'markdown', x: -360, y: -140, width: 280, height: 195, minimized: false, title: 'Mon-Tue · Core Scope', z: 1, taskId: null, content: 'Freeze mobile layout at 390px and ship clickable Milestone 1 homepage.' },
      { id: w2, type: 'markdown', x: -10, y: -140, width: 280, height: 195, minimized: false, title: 'Wed-Thu · QA Pass', z: 2, taskId: null, content: 'Run automated Playwright check across 1440px, 390px, and 375px touch.' },
      { id: w3, type: 'markdown', x: 340, y: -140, width: 280, height: 195, minimized: false, title: 'Fri · Release & Handoff', z: 3, taskId: null, content: 'Verify 301 redirect map, Lighthouse 95+ median, and push repo.' }
    ],
    edges: [
      { id: genId('edge'), fromNode: w1, fromSide: 'right', toNode: w2, toSide: 'left' },
      { id: genId('edge'), fromNode: w2, fromSide: 'right', toNode: w3, toSide: 'left' }
    ]
  };

  /* Workspace 5: Architecture Decision Tree */
  var wsDecId = genId('workspace');
  var d1 = genId('node'), d2 = genId('node'), d3 = genId('node');
  app.workspaceStore[wsDecId] = {
    id: wsDecId, name: 'Architecture Decision Tree', isTopLevel: true, entryPortal: null, folderId: null,
    camera: { x: 0, y: 0, scale: 0.9 }, themeKey: 'core', nextZ: 4,
    nodes: [
      { id: d1, type: 'flowchart', x: -360, y: -120, width: 310, height: 215, minimized: false, title: 'Hosting Selection', z: 1, taskId: null, content: 'Static Site -> Cloudflare Pages\nSSR API -> Next.js Server\n301 Rules -> 1-Hop _redirects' },
      { id: d2, type: 'markdown', x: 10, y: -200, width: 290, height: 170, minimized: false, title: 'Path A · Static Export', z: 2, taskId: null, content: 'Sub-2s mobile LCP, zero cold starts, 100 Lighthouse Accessibility.' },
      { id: d3, type: 'markdown', x: 10, y: 10, width: 290, height: 170, minimized: false, title: 'Path B · Hybrid App', z: 3, taskId: null, content: 'Server Components for shell + thin client islands for filters and forms.' }
    ],
    edges: [
      { id: genId('edge'), fromNode: d1, fromSide: 'right', toNode: d2, toSide: 'left' },
      { id: genId('edge'), fromNode: d1, fromSide: 'right', toNode: d3, toSide: 'left' }
    ]
  };

  app.topLevelWorkspaceIds.push(wsIntId, wsWkId, wsDecId);


  /* Global Kanban board tasks */
  app.tasks = [
    {
      id: genId('task'),
      title: 'Write release notes',
      priority: 'Med', due: 'Dec 29', initials: 'HS',
      content: 'Summarize Q1 analytics widgets, keyboard shortcuts, and API latency improvements for customer changelog.',
      column: 'todo',
      tag: 'Launch',
      sourceNodeId: nFlow,
      sourceWorkspaceId: mainWsId
    },
    {
      id: genId('task'),
      title: 'Audit mobile drawer focus trap',
      priority: 'High', due: 'Dec 27', initials: 'GK',
      content: 'Confirm Escape closes panels cleanly and Tab focus cycles inside dialogs at 390px width.',
      column: 'todo',
      tag: 'QA',
      sourceNodeId: nQa1,
      sourceWorkspaceId: qaWsId
    },
    {
      id: genId('task'),
      title: 'Fix auth token refresh',
      priority: 'High', due: 'Dec 28', initials: 'GK',
      content: 'Prevent race condition when concurrent dashboard requests refresh an expired OAuth session token.',
      column: 'inprogress',
      tag: 'Backend',
      sourceNodeId: nCode,
      sourceWorkspaceId: mainWsId
    },
    {
      id: genId('task'),
      title: 'Ship onboarding flow',
      priority: 'Low', due: 'Done', initials: 'HS',
      content: 'Interactive 3-step SaaS workspace setup with sample dataset import and zero-state checklists.',
      column: 'done',
      tag: 'Frontend',
      sourceNodeId: nCheck,
      sourceWorkspaceId: mainWsId
    }
  ];
}

/* Auto-fit camera cleanly whenever entering a workspace with default (0,0) camera */
var _origEnterWorkspace = typeof enterWorkspace === 'function' ? enterWorkspace : null;
if (_origEnterWorkspace){
  enterWorkspace = function(wsId, isPortal){
    _origEnterWorkspace(wsId, isPortal);
    if (state.camera && state.camera.x === 0 && state.camera.y === 0){
      fitActiveWorkspaceToViewport();
    }
  };
}

function restoreFreshDemo(stayOnCanvas){
  if (typeof autoSaveTimer !== 'undefined' && autoSaveTimer){
    clearTimeout(autoSaveTimer);
    autoSaveTimer = null;
  }
  clearPersistedSnapshots().then(function(){
    app.workspaceStore = {};
    app.topLevelWorkspaceIds = [];
    app.folderStore = {};
    app.topLevelFolderIds = [];
    app.tasks = [];
    app.currentFolderId = null;
    app.navigationStack = [];
    state.id = null;
    hoveredEdgeId = null;
    seedStarterWorkspace();
    if (stayOnCanvas && app.topLevelWorkspaceIds.length){
      var wsId = app.topLevelWorkspaceIds[0];
      app.navigationStack = [wsId];
      showView('canvas');
      loadWorkspaceIntoLiveState(app.workspaceStore[wsId]);
    } else {
      showView('dashboard');
    }
    persistAppNow();
    showToast('Clean demo workspace restored.', 'success');
  });
}

var resetDemoBtn = document.getElementById('btn-reset-demo');
if (resetDemoBtn){
  resetDemoBtn.addEventListener('click', function(){ restoreFreshDemo(false); });
}
var resetDemoCanvasBtn = document.getElementById('btn-reset-demo-canvas');
if (resetDemoCanvasBtn){
  resetDemoCanvasBtn.addEventListener('click', function(){ restoreFreshDemo(true); });
}

/* =====================================================================
   Initialization — hydrate from IndexedDB / localStorage or seed demo
   ===================================================================== */
function hydratePersistedState(){
  return readSnapshotFromIndexedDB().catch(function(){ return null; }).then(function(idbData){
    if (idbData && idbData.workspaces && Object.keys(idbData.workspaces).length > 0){
      return idbData;
    }
    try {
      var raw = localStorage.getItem(NF_LS_KEY);
      if (raw){
        var parsed = JSON.parse(raw);
        if (parsed && parsed.workspaces && Object.keys(parsed.workspaces).length > 0){
          return parsed;
        }
      }
    } catch(e){}
    return null;
  });
}

function init(){
  resizeCanvas();
  loadCustomThemesFromLocalStorage();
  buildThemePanel();
  applyTheme('core');
  buildToolDock();
  updateTourButton();

  hydratePersistedState().then(function(saved){
    if (saved){
      try {
        loadAppFromData(saved);
        setSyncStatus('Saved');
        showView('dashboard');
      } catch(e){
        seedStarterWorkspace();
        persistAppNow();
        showView('dashboard');
      }
    } else {
      seedStarterWorkspace();
      persistAppNow();
      showView('dashboard');
    }
    requestAnimationFrame(frame);
  });
}


window.__NF__ = {
  app: app,
  state: state,
  openWorkspace: openWorkspace,
  showView: showView,
  fitView: fitActiveWorkspaceToViewport,
  loadWorkspace: loadWorkspaceIntoLiveState,
  applyCamera: applyCameraTransform,
  renderMiniMap: buildWorkspaceMiniMapSvg,
  restoreFreshDemo: restoreFreshDemo,
  genId: genId,
  showToast: typeof showToast === 'function' ? showToast : function(){}
};

init();

})();
