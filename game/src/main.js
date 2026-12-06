// main.js — loop game "Penjaga Mercusuar": input mouse/keyboard, klik hotspot,
// pilihan dialog, dan render tiap frame. Satu canvas 1280x720 yang diskalakan
// ke jendela; semua koordinat klik dipetakan kembali ke ruang logis itu.

import { createKeeperState, keeperHasItem, keeperProgressCount, setKeeperDialog } from './keeperState.js';
import { keeperHotspotAt, keeperHotspotsFor } from './keeperScenes.js';
import {
  processBukuKunoInteraction, processBellRinging, processCandleLighting,
  processChestOpening, processDebrisSearch, processKeeperChoice,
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
if (shot) applyKeeperShotPreset(state, shot);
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
    ' Inventory: ' + (state.inventory.join(', ') || 'kosong') + '.';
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
  const choice = keeperChoiceAt(p.x, p.y);
  if (choice) {
    playKeeperBlip(740, 0.1, 'triangle');
    processKeeperChoice(state, choice);
    announceKeeperStatus();
    return;
  }
  const hotspot = keeperHotspotAt(state, p.x, p.y);
  if (hotspot) {
    playKeeperBlip(660, 0.1, 'triangle');
    handleKeeperHotspot(state, hotspot.id);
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
    if (h) handleKeeperHotspot(state, h.id);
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
function keeperFrame(now) {
  const t = (now - keeperStart) / 1000;
  renderKeeperGame(ctx, state, t);
  requestAnimationFrame(keeperFrame);
}
requestAnimationFrame(keeperFrame);
window.__keeperProgress = () => keeperProgressCount(state);
