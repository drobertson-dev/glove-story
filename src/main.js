import * as THREE from 'three';
import { Game, MODES } from './game.js';
import { Input } from './input.js';
import { Hud, controlsHelp } from './hud.js';
import { Sound } from './audio.js';
import { LEVELS } from './levels/index.js';
import { THEMES } from './themes.js';

const canvas = document.getElementById('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
let scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 900);

const $ = (id) => document.getElementById(id);
const settings = loadSettings();
let retro = settings.retro ?? false;
let mode = MODES[settings.mode] ? settings.mode : 'relaxed';
let dprCap = 2; // lowered automatically if the device can't keep up

function loadSettings() {
  try { return JSON.parse(localStorage.getItem('glove-story') || '{}'); } catch { return {}; }
}
function saveSettings() {
  try { localStorage.setItem('glove-story', JSON.stringify({ music: sound.musicOn, retro, mode })); } catch { /* private mode */ }
}

// ---------------------------------------------------------------- progress
let progress = {};
try { progress = JSON.parse(localStorage.getItem('glove-story-progress') || '{}'); } catch { progress = {}; }
function saveProgress() {
  try { localStorage.setItem('glove-story-progress', JSON.stringify(progress)); } catch { /* private mode */ }
}
const unlockAll = new URLSearchParams(location.search).has('unlock');
const levelAt = (world, act) => LEVELS.find((L) => L.world === world && L.act === act);
const done = (L) => !!(L && progress[L.id]?.done);
// Act 1 of a world opens when the previous world's Act 1 is beaten; Act 2 opens
// when its own Act 1 is beaten. Anything already finished stays open.
function unlocked(i) {
  const L = LEVELS[i];
  if (unlockAll || done(L)) return true;
  if (L.act === 1) return L.world === 1 || done(levelAt(L.world - 1, 1));
  return done(levelAt(L.world, 1));
}

// Four medals per level, worked out from the best results saved so far.
const MEDALS = [
  { key: 'finish', label: 'Finished', icon: '<path d="M4.5 2v12.5" stroke-width="1.8" stroke-linecap="round"/><path d="M5.2 2.6h7.6l-2 2.6 2 2.6H5.2z" stroke-width="1.2" stroke-linejoin="round" fill="currentColor"/>' },
  { key: 'garibs', label: 'All garibs', icon: '<path d="M8 1.6 13 8l-5 6.4L3 8z" fill="currentColor" stroke-width="1" stroke-linejoin="round"/>' },
  { key: 'crystal', label: 'Crystal ball', icon: '<circle cx="8" cy="8" r="5.6" fill="none" stroke-width="1.8"/><circle cx="6" cy="6" r="1.5" fill="currentColor" stroke="none"/>' },
  { key: 'par', label: 'Par time', icon: '<circle cx="8" cy="9" r="5" fill="none" stroke-width="1.8"/><path d="M8 9V6M6.4 1.8h3.2" stroke-width="1.8" stroke-linecap="round"/>' },
];
const CROWN = '<path d="M2.5 12.5h11l1-7.5-3.6 3L8 3 5.1 8 1.5 5z" fill="currentColor" stroke-width="1" stroke-linejoin="round"/>';
const medalSvg = (icon, on, extra = '') => `<span class="medal${on ? ' on' : ''}${extra}"><svg viewBox="0 0 16 16" stroke="currentColor">${icon}</svg></span>`;
function medalsFor(L) {
  const p = progress[L.id] || {};
  return {
    finish: !!p.done,
    garibs: (p.garibs || 0) >= L.garibs.length,
    crystal: !!p.crystal,
    par: !!p.done && p.best <= L.par,
    classic: !!p.classic,
  };
}
const clock = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

function resize() {
  const w = innerWidth, h = innerHeight;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  renderer.setPixelRatio(retro ? Math.max(0.25, 300 / h) : Math.min(dpr, dprCap));
  renderer.setSize(w, h, false);
  canvas.classList.toggle('retro', retro);
  camera.aspect = w / h;
  camera.fov = h > w ? 72 : 60;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
addEventListener('orientationchange', () => setTimeout(resize, 200));
resize();

const input = new Input(canvas);
const hud = new Hud();
const sound = new Sound();
sound.musicOn = settings.music ?? true;

// keep the sound awake: iOS can suspend it after app switches, calls or the lock screen
for (const ev of ['touchend', 'click', 'keydown']) addEventListener(ev, () => sound.wake(), { passive: true, capture: true });

const ui = {
  fade(on) { $('fade').classList.toggle('on', on); },
  showComplete(st) {
    const L = LEVELS[levelIndex];
    const before = medalsFor(L);
    const prev = progress[st.id] || {};
    progress[st.id] = {
      done: true,
      garibs: Math.max(prev.garibs || 0, st.garibs),
      crystal: !!(prev.crystal || st.crystal),
      best: prev.best ? Math.min(prev.best, st.seconds) : st.seconds,
      classic: !!(prev.classic || st.mode === 'classic'),
    };
    saveProgress();
    const after = medalsFor(L);
    // what this run earned, and what it would take to earn the rest
    const run = { finish: true, garibs: st.garibs >= st.total, crystal: st.crystal, par: st.seconds <= L.par };
    const detail = {
      finish: st.mode === 'classic' ? 'Classic' : '',
      garibs: `${st.garibs} / ${st.total}`,
      crystal: st.crystal ? 'delivered' : 'not this time',
      par: `${st.time} <small>(par ${clock(L.par)})</small>`,
    };
    const last = levelIndex === LEVELS.length - 1;
    const allDone = LEVELS.every((x) => done(x));
    $('complete-title').textContent = last ? 'You did it!' : 'Level Complete!';
    $('complete-sub').textContent = `World ${L.world} · Act ${L.act} · ${L.title}`;
    $('complete-stats').innerHTML = MEDALS.map((m) => `
      <div class="medal-row${run[m.key] ? ' got' : ''}">
        ${medalSvg(m.icon, after[m.key])}
        <span class="m-label">${m.label}</span>
        <span class="m-val">${detail[m.key]}</span>
        ${after[m.key] && !before[m.key] ? '<span class="m-new">NEW</span>' : ''}
      </div>`).join('');
    $('complete-note').textContent = last && allDone ? 'Every level cleared. The wizard is very proud of you!'
      : after.classic && !before.classic ? 'Classic clear! You earned the crown.' : '';
    const next = levelIndex + 1;
    $('next-btn').classList.toggle('hidden', next >= LEVELS.length || !unlocked(next));
    show('complete');
    hud.show(false);
    setTouch(false);
  },
  showGameOver() { show('gameover'); hud.show(false); setTouch(false); },
};

// ---------------------------------------------------------------- levels
let game = null;
let levelIndex = 0;

function disposeScene(sc) {
  sc.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    for (const m of ms) {
      for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose();
      m.dispose();
    }
  });
}

function loadLevel(i) {
  if (game) disposeScene(scene);
  scene = new THREE.Scene();
  levelIndex = i;
  const L = LEVELS[i];
  const theme = THEMES[L.theme];
  game = new Game({ scene, camera, input, hud, sound, level: L, ui, theme, mode });
  sound.setSong(theme.music);
  window.__game = game;
  if (onLevelLoaded) onLevelLoaded(game);
}
let onLevelLoaded = null;
loadLevel(0);

// ---------------------------------------------------------------- screens
const screens = ['title', 'select', 'pause', 'complete', 'gameover'];
function show(name) {
  for (const s of screens) $(s).classList.toggle('hidden', s !== name);
}
function setTouch(on) {
  $('touch').classList.toggle('hidden', !(on && input.device === 'touch'));
}
function refreshHelp() {
  $('controls-help').innerHTML = controlsHelp(input.device);
  $('pause-controls').innerHTML = controlsHelp(input.device);
}
input.onDeviceChange = () => {
  refreshHelp();
  setTouch(game.state === 'playing' || game.state === 'dying' || game.state === 'rescue');
};
document.body.classList.toggle('touch-mode', input.device === 'touch');
refreshHelp();

function updateMenuLabels() {
  $('music-btn').textContent = 'Music: ' + (sound.musicOn ? 'on' : 'off');
  $('retro-btn').textContent = 'Retro pixels: ' + (retro ? 'on' : 'off');
  const fsOk = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
  $('fullscreen-btn').classList.toggle('hidden', !fsOk);
}
updateMenuLabels();

function tryFullscreen() {
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!req || document.fullscreenElement) return;
  try {
    const p = req.call(el, { navigationUI: 'hide' });
    if (p && p.then) p.then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {});
  } catch { /* not allowed */ }
}

// world map: one card per world, with a button for each act
function renderSelect() {
  const wrap = $('level-cards');
  wrap.innerHTML = '';
  let earned = 0;
  const worlds = [...new Set(LEVELS.map((L) => L.world))];
  for (const w of worlds) {
    const acts = LEVELS.filter((L) => L.world === w);
    const head = acts[0];
    const card = document.createElement('div');
    const anyOpen = acts.some((L) => unlocked(LEVELS.indexOf(L)));
    card.className = 'world-card' + (anyOpen ? '' : ' locked');
    card.style.setProperty('--card', head.color);
    card.innerHTML = `
      <div class="world-head">
        <span class="card-icon">${anyOpen ? head.icon : '🔒'}</span>
        <span class="world-names"><span class="card-num">World ${w}</span><span class="card-name">${head.name}</span></span>
      </div>`;
    for (const L of acts) {
      const i = LEVELS.indexOf(L);
      const open = unlocked(i);
      const m = medalsFor(L);
      const p = progress[L.id];
      earned += MEDALS.filter((x) => m[x.key]).length;
      const btn = document.createElement('button');
      btn.className = 'act-btn' + (open ? '' : ' locked') + (m.finish ? ' done' : '');
      btn.disabled = !open;
      btn.innerHTML = `
        <span class="act-top">
          <span class="act-name">Act ${L.act}<small>${L.title}</small></span>
          <span class="act-time">${!open ? '🔒' : p?.done ? clock(p.best) : 'New!'}</span>
        </span>
        <span class="medals">${MEDALS.map((x) => medalSvg(x.icon, m[x.key])).join('')}${m.classic ? medalSvg(CROWN, true, ' crown') : ''}</span>`;
      if (open) btn.addEventListener('click', (e) => { e.preventDefault(); playLevel(i); });
      card.appendChild(btn);
    }
    wrap.appendChild(card);
  }
  $('medal-total').innerHTML = `${medalSvg(MEDALS[1].icon, true)} ${earned} / ${LEVELS.length * MEDALS.length} medals`;
  for (const b of document.querySelectorAll('#mode-toggle button')) b.classList.toggle('on', b.dataset.mode === mode);
  $('mode-note').textContent = mode === 'classic'
    ? 'Classic: 3 lives, a fall costs a life, faster enemies, no ledge help.'
    : 'Relaxed: 5 lives, and a fall only costs a heart.';
}

function openSelect() {
  sound.unlock();
  sound.setMusic(sound.musicOn);
  sound.play('ui');
  if (game.state !== 'title') {
    game.state = 'title';
    game.ui.fade(false);
  }
  input.releaseAll();
  hud.show(false);
  setTouch(false);
  renderSelect();
  show('select');
}

function playLevel(i) {
  sound.unlock();
  sound.play('ui');
  if (input.device === 'touch') tryFullscreen();
  if (i !== levelIndex || game.state !== 'title' || game.modeName !== mode) loadLevel(i);
  else game.reset(true);
  show(null);
  input.releaseAll();
  input.enabled = true;
  game.start();
  setTouch(true);
}

function pause() {
  if (game.state !== 'playing') return;
  const L = LEVELS[levelIndex];
  $('pause-sub').textContent = `World ${L.world} · Act ${L.act} · ${L.title} · ${MODES[game.modeName].label}`;
  game.state = 'paused';
  input.releaseAll();
  show('pause');
  setTouch(false);
  sound.play('ui');
}
function resume() {
  if (game.state !== 'paused') return;
  game.state = 'playing';
  show(null);
  setTouch(true);
  sound.play('ui');
}
function restart() {
  game.reset(true);
  game.state = 'playing';
  show(null);
  hud.show(true);
  setTouch(true);
  sound.play('ui');
}

const tap = (id, fn) => $(id).addEventListener('click', (e) => { e.preventDefault(); fn(); });
tap('start-btn', openSelect);
tap('select-back', () => { show('title'); sound.play('ui'); });
for (const b of document.querySelectorAll('#mode-toggle button')) {
  b.addEventListener('click', (e) => {
    e.preventDefault();
    mode = b.dataset.mode;
    saveSettings();
    sound.play('ui');
    renderSelect();
  });
}
tap('pause-btn', pause);
tap('resume-btn', resume);
tap('restart-btn', restart);
tap('map-btn', openSelect);
tap('checkpoint-btn', () => {
  // escape hatch if the ball ever gets stuck somewhere silly
  game.respawn();
  game.state = 'playing';
  show(null);
  setTouch(true);
  sound.play('ui');
});
tap('again-btn', restart);
tap('next-btn', () => playLevel(Math.min(LEVELS.length - 1, levelIndex + 1)));
tap('complete-map-btn', openSelect);
tap('retry-btn', restart);
tap('gameover-map-btn', openSelect);
tap('music-btn', () => { sound.setMusic(!sound.musicOn); updateMenuLabels(); saveSettings(); });
tap('retro-btn', () => { retro = !retro; resize(); updateMenuLabels(); saveSettings(); });
tap('fullscreen-btn', () => {
  if (document.fullscreenElement) document.exitFullscreen?.();
  else tryFullscreen();
});

// keyboard/gamepad shortcuts for menus
function menuKeys() {
  if (!input.pressed.pause && !input.pressed.jump) return;
  const titleOpen = !$('title').classList.contains('hidden');
  const selectOpen = !$('select').classList.contains('hidden');
  if (titleOpen && input.pressed.jump && input.device !== 'touch') openSelect();
  else if (selectOpen && input.pressed.jump && input.device !== 'touch') {
    // jump on the world map plays the first open level you haven't finished
    let i = LEVELS.findIndex((L, k) => unlocked(k) && !done(L));
    if (i < 0) i = LEVELS.length - 1;
    playLevel(i);
  } else if (game.state === 'playing' && input.pressed.pause) pause();
  else if (game.state === 'paused' && (input.pressed.pause || input.pressed.jump)) resume();
  else if (game.state === 'complete' && input.pressed.jump) {
    if (levelIndex < LEVELS.length - 1 && unlocked(levelIndex + 1)) playLevel(levelIndex + 1); else openSelect();
  } else if (game.state === 'gameover' && input.pressed.jump) restart();
}

// pause automatically when the app is backgrounded
const debugMode = new URLSearchParams(location.search).has('debug');
document.addEventListener('visibilitychange', () => { if (document.hidden && !debugMode) pause(); });

// ---------------------------------------------------------------- loop
let last = performance.now();
let perfT = 0, perfFrames = 0;
function adaptQuality(dt) {
  if (game.state !== 'playing' || retro) return;
  perfT += dt; perfFrames++;
  if (perfT < 3) return;
  const fps = perfFrames / perfT;
  perfT = 0; perfFrames = 0;
  if (fps < 45 && dprCap > 1) {
    dprCap = Math.max(1, dprCap - 0.5);
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, dprCap));
    renderer.setSize(innerWidth, innerHeight, false);
  }
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  adaptQuality(dt);
  input.enabled = game.state === 'playing' || game.state === 'dying' || game.state === 'rescue';
  input.update();
  menuKeys();
  if (game.state !== 'paused') game.update(dt);
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);

// handy for debugging from the console
if (debugMode) {
  import('./debug.js').then((m) => {
    m.installDebug(() => game, () => renderer.render(scene, camera), () => renderer, (i) => { loadLevel(i); return game; });
  });
}
