// main.js — loop game "Penjaga Mercusuar": input mouse/keyboard, klik hotspot,
// pilihan dialog, dan render tiap frame. Satu canvas 1280x720 yang diskalakan
// ke jendela; semua koordinat klik dipetakan kembali ke ruang logis itu.

import { createKeeperState, keeperHasItem, keeperProgressCount, setKeeperDialog } from './keeperState.js';
import { KEEPER_DIVER_HOME, keeperHotspotAt, keeperHotspotsFor } from './keeperScenes.js';
import {
  processBukuKunoInteraction, processBellRinging, processCandleLighting,
  processChestOpening, processDebrisSearch, processKeeperChoice,
  processKeeperLook, processKeeperTalk,
  processPrasastiInteraction, processSpiritNaming, processWaterDrainLever,
} from './keeperDialogue.js';
import { VIEW_W, VIEW_H, renderKeeperGame } from './keeperRender.js';
import { playKeeperBell, playKeeperBlip, playKeeperChime, keeperToggleMute } from './keeperAudio.js';
import { applyKeeperShotPreset } from './keeperShots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const state = createKeeperState();
window.__keeperState = state; // dibaca play-test otomatis, bukan bagian game.

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '1');
if (shot) { state.shotMode = true; applyKeeperShotPreset(state, shot); }
state._walkScene = state.scene; // lacak ganti scene untuk reset jalan
window.__keeperReady = true;

function resizeKeeperCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = VIEW_W * dpr;
  canvas.height = VIEW_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function keeperLogicalPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW_W / rect.width),
    y: (event.clientY - rect.top) * (VIEW_H / rect.height),
  };
}

function announceKeeperStatus() {
  const scene = state.scene;
  statusEl.textContent = 'Penjaga Mercusuar, ruangan ' + scene +
    '. ' + state.dialogSpeaker + ': ' + state.dialog +
    ' Inventory: ' + (state.inventory.join(', ') || 'kosong') + '.' +
    (state.walking ? ' Berjalan ke ' + state.walkLabel + '.' : '');
}

// Klik pada tombol verb (Look/Talk/Use) di band y 504..540.
function keeperVerbAt(x, y) {
  for (const r of state.verbRects || []) {
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r.id;
  }
  return null;
}

// V2 (Arah 1): eksekusi verb pada hotspot yang sudah dituju.
function executeKeeperVerb(state, verb, hotspotId) {
  const hotspot = keeperHotspotsFor(state).find((h) => h.id === hotspotId);
  if (!hotspot) return 'tidak-ada';
  if (verb === 'look') return processKeeperLook(state, hotspot);
  if (verb === 'talk') return processKeeperTalk(state, hotspot);
  return handleKeeperHotspot(state, hotspotId);
}

// V2 (Arah 1): klik hotspot = berjalan ke sana dulu; aksi verb dieksekusi
// saat tiba. Verb yang dipakai = verb aktif saat klik (ditangkap di sini).
// Berhenti 70px sebelum tepi hotspot terdekat (badan ~±50px, tetap di luar kotak).
function startKeeperWalk(state, hotspot) {
  const home = KEEPER_DIVER_HOME[state.scene];
  if (state.diverX === null || state.diverX === undefined) state.diverX = home.x;
  let target = state.diverX;
  if (state.diverX < hotspot.x) target = hotspot.x - 70;
  else if (state.diverX > hotspot.x + hotspot.w) target = hotspot.x + hotspot.w + 70;
  state.walkTargetX = target;
  state.walkLabel = hotspot.label;
  state.pendingVerb = state.activeVerb;
  state.pendingHotspot = hotspot.id;
  state.walking = Math.abs(target - state.diverX) > 6;
  if (!state.walking) {
    // Sudah di tempat — aksi langsung, tanpa jalan.
    const v = state.pendingVerb; const h = state.pendingHotspot;
    state.pendingVerb = null; state.pendingHotspot = null; state.walkLabel = '';
    executeKeeperVerb(state, v, h);
  }
  announceKeeperStatus();
}

// V2: gerak jalan — 380 px/dtk; saat tiba, eksekusi verb yang tertunda.
// Ganti scene (via pilihan dialog) me-reset posisi jalan ke awal scene.
function updateKeeperWalk(state, dt) {
  if (state.scene !== state._walkScene) {
    state._walkScene = state.scene;
    state.diverX = null;
    state.walking = false;
    state.pendingVerb = null;
    state.pendingHotspot = null;
    state.walkLabel = '';
    return;
  }
  if (!state.walking || state.shotMode) return;
  const home = KEEPER_DIVER_HOME[state.scene];
  if (state.diverX === null || state.diverX === undefined) state.diverX = home.x;
  const speed = 380;
  const dx = state.walkTargetX - state.diverX;
  const step = speed * dt;
  if (Math.abs(dx) <= Math.max(6, step)) {
    state.diverX = state.walkTargetX;
    state.walking = false;
    state.walkLabel = '';
    const v = state.pendingVerb; const h = state.pendingHotspot;
    state.pendingVerb = null; state.pendingHotspot = null;
    if (v && h) executeKeeperVerb(state, v, h);
    announceKeeperStatus();
  } else {
    state.diverX += Math.sign(dx) * step;
  }
}

// Klik pada pilihan dialog di atas kotak dialog.
function keeperChoiceAt(x, y) {
  for (const r of state.choiceRects || []) {
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r.id;
  }
  return null;
}

export function handleKeeperHotspot(state, id) {
  let result = 'tidak-ada';
  if (id === 'prasasti') result = processPrasastiInteraction(state);
  else if (id === 'buku') result = processBukuKunoInteraction(state);
  else if (id === 'lilin') {
    result = processCandleLighting(state);
    if (result === 'lilin-menyala') playKeeperChime();
  } else if (id === 'lonceng') {
    result = processBellRinging(state);
    playKeeperBell();
  } else if (id === 'pintu') {
    if (state.candleLit) {
      state.doorOpen = true;
      setKeeperDialog(state, 'Pintu', 'Pintu terbuka — cahaya lilin sudah membukanya.', []);
      result = 'pintu-terbuka';
    } else {
      setKeeperDialog(state, 'Pintu', 'Pintu batu ini terkunci. Butuh cahaya lilin dulu.', []);
      result = 'pintu-terkunci';
    }
  } else if (id === 'tuas') {
    result = processWaterDrainLever(state);
    if (result === 'air-surut') playKeeperChime();
  } else if (id === 'peti') result = processChestOpening(state);
  else if (id === 'puing') result = processDebrisSearch(state);
  else if (id === 'mekanisme') {
    setKeeperDialog(state, 'Mekanisme Air', 'Roda gigi kuningan berhenti tepat saat air surut.', []);
    result = 'mekanisme-dilihat';
  } else if (id === 'arwah') result = processSpiritNaming(state);
  else if (id === 'kunci') result = processSpiritNaming(state);
  else if (id === 'mercusuar') {
    if (state.lighthouseLit) {
      setKeeperDialog(state, 'Mercusuar', 'Cahaya mercusuar menyapu laut — kuil selamat.', []);
      result = 'mercusuar-menyala';
    } else {
      setKeeperDialog(state, 'Mercusuar', 'Lampunya padam. Arwah menunggu namanya kembali.', []);
      result = 'mercusuar-padam';
    }
  }
  if (state.won) playKeeperChime();
  announceKeeperStatus();
  return result;
}

function onKeeperClick(event) {
  const p = keeperLogicalPoint(event);
  const verb = keeperVerbAt(p.x, p.y);
  if (verb) {
    state.activeVerb = verb;
    playKeeperBlip(740, 0.1, 'triangle');
    announceKeeperStatus();
    return;
  }
  const choice = keeperChoiceAt(p.x, p.y);
  if (choice) {
    // Pilihan dialog dieksekusi langsung — batalkan jalan yang sedang berlangsung.
    state.walking = false; state.walkLabel = '';
    state.pendingVerb = null; state.pendingHotspot = null;
    playKeeperBlip(740, 0.1, 'triangle');
    processKeeperChoice(state, choice);
    announceKeeperStatus();
    return;
  }
  const hotspot = keeperHotspotAt(state, p.x, p.y);
  if (hotspot) {
    playKeeperBlip(660, 0.1, 'triangle');
    startKeeperWalk(state, hotspot);
  }
}

function onKeeperMove(event) {
  const p = keeperLogicalPoint(event);
  state.mouseX = p.x; // V1.1: parallax lapis jauh ikut mouse
  state.mouseY = p.y;
  const hotspot = keeperHotspotAt(state, p.x, p.y);
  const next = hotspot ? hotspot.id : null;
  if (next !== state.hovered) {
    state.hovered = next;
    canvas.style.cursor = next || (state.choiceRects || []).some((r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) ? 'pointer' : 'default';
    if (next) canvas.title = hotspot.hint;
  }
}

function onKeeperKey(event) {
  if (event.key >= '1' && event.key <= '3') {
    const list = keeperHotspotsFor(state);
    const h = list[Number(event.key) - 1];
    if (h) startKeeperWalk(state, h);
  } else if (event.key === 'l' || event.key === 'L') {
    state.activeVerb = 'look';
    announceKeeperStatus();
  } else if (event.key === 't' || event.key === 'T') {
    state.activeVerb = 'talk';
    announceKeeperStatus();
  } else if (event.key === 'u' || event.key === 'U') {
    state.activeVerb = 'use';
    announceKeeperStatus();
  } else if (event.key === 'm' || event.key === 'M') {
    const muted = keeperToggleMute();
    setKeeperDialog(state, 'Narator', muted ? 'Suara dimatikan.' : 'Suara dinyalakan.', []);
  } else if (event.key === 'Enter') {
    const first = (state.choiceRects || [])[0];
    if (first) processKeeperChoice(state, first.id);
  }
}

canvas.addEventListener('click', onKeeperClick);
canvas.addEventListener('mousemove', onKeeperMove);
window.addEventListener('keydown', onKeeperKey);
window.addEventListener('resize', resizeKeeperCanvas);
resizeKeeperCanvas();
announceKeeperStatus();

// Loop: gambar ulang tiap frame; waktu dipakai untuk denyut glow + gelembung.
let keeperStart = performance.now();
let keeperLast = keeperStart;
function keeperFrame(now) {
  const t = (now - keeperStart) / 1000;
  const dt = Math.min(0.05, Math.max(0, (now - keeperLast) / 1000));
  keeperLast = now;
  updateKeeperWalk(state, dt);
  renderKeeperGame(ctx, state, t);
  requestAnimationFrame(keeperFrame);
}
requestAnimationFrame(keeperFrame);
window.__keeperProgress = () => keeperProgressCount(state);
