// keeperRender.js — semua yang terlihat digambar di sini, dengan canvas primitives.
// Tidak ada gambar eksternal: laut, batu, cahaya, dan penjaga oranye semuanya
// bentuk kode. Satu aturan keras: penjaga selalu setinggi >= 240px (1/3 layar)
// supaya siluetnya terbaca bahkan di thumbnail 256x144.

import { KEEPER_PALETTE } from './keeperState.js';
import { KEEPER_DIVER_HOME, KEEPER_SCENES } from './keeperScenes.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
const DIALOG_Y = 548;
const INV_Y = 648;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight, align) {
  ctx.font = (weight || '700') + ' ' + size + 'px Georgia, "Times New Roman", serif';
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function wrapText(ctx, s, x, y, maxW, size, color) {
  ctx.font = '400 ' + size + 'px Georgia, "Times New Roman", serif';
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  // '\n' = ganti baris paksa (mis. baris kedua dialog Wara di cover).
  const paras = s.split('\n');
  let cy = y;
  for (const para of paras) {
    const words = para.split(' ');
    let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, cy);
        line = w;
        cy += size + 9;
      } else line = test;
    }
    ctx.fillText(line, x, cy);
    cy += size + 9;
  }
}

// V2 (Arah 1): posisi penyelam — diverX dari state saat berjalan, kalau tidak
// posisi awal scene (V1.3). Saat berjalan, wajah menghadap arah jalan.
function keeperDiverX(state) {
  const home = KEEPER_DIVER_HOME[state.scene];
  return (state.diverX === null || state.diverX === undefined) ? home.x : state.diverX;
}

function keeperDiverFace(state, homeFace) {
  if (state.walking) return state.walkTargetX >= keeperDiverX(state) ? 'right' : 'left';
  return homeFace;
}

// Penjaga oranye: helm bundar, rompi oranye, tangki di punggung, kaki tegap.
// height ~300px. face: 'left' | 'right'. t = detik (V1.1: naik-turun halus).
export function drawKeeperCharacter(ctx, x, groundY, height, face, t) {
  const s = height / 300;
  const cx = x;
  // Napas/bobbing (V1.2): tubuh naik-turun pelan (±5px, periode ~5 dtk);
  // bayangan tetap menapak di lantai supaya geraknya terbaca sebagai napas,
  // bukan melayang. Visual saja — posisi, kaki, dan hotspot tidak berubah.
  const bob = (t !== undefined) ? Math.sin(t * 1.2 + x * 0.013) * 5 : 0;
  // bayangan — di groundY asli, sebelum bob
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(cx, groundY + 6, 62 * s, 12 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  groundY += bob;
  // kaki
  ctx.fillStyle = '#8A4A12';
  rr(ctx, cx - 34 * s, groundY - 78 * s, 28 * s, 78 * s, 8 * s); ctx.fill();
  rr(ctx, cx + 6 * s, groundY - 78 * s, 28 * s, 78 * s, 8 * s); ctx.fill();
  // sepatu
  ctx.fillStyle = '#5C2E08';
  rr(ctx, cx - 40 * s, groundY - 12 * s, 40 * s, 14 * s, 6 * s); ctx.fill();
  rr(ctx, cx + 2 * s, groundY - 12 * s, 40 * s, 14 * s, 6 * s); ctx.fill();
  // tangki punggung
  ctx.fillStyle = '#B9C4CC';
  rr(ctx, cx + (face === 'left' ? 26 : -52) * s, groundY - 215 * s, 26 * s, 84 * s, 12 * s); ctx.fill();
  ctx.fillStyle = '#7E8B96';
  ctx.fillRect(cx + (face === 'left' ? 26 : -52) * s, groundY - 200 * s, 26 * s, 8 * s);
  // badan oranye
  ctx.fillStyle = KEEPER_PALETTE.keeperOrange;
  rr(ctx, cx - 46 * s, groundY - 200 * s, 92 * s, 128 * s, 26 * s); ctx.fill();
  // sabuk + saku
  ctx.fillStyle = '#5C2E08';
  ctx.fillRect(cx - 46 * s, groundY - 118 * s, 92 * s, 12 * s);
  ctx.fillStyle = '#E8A54B';
  rr(ctx, cx - 30 * s, groundY - 105 * s, 60 * s, 22 * s, 6 * s); ctx.fill();
  // lengan menunjuk
  ctx.strokeStyle = KEEPER_PALETTE.keeperOrange;
  ctx.lineWidth = 22 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + (face === 'left' ? -30 : 30) * s, groundY - 175 * s);
  ctx.lineTo(cx + (face === 'left' ? -108 : 108) * s, groundY - 150 * s);
  ctx.stroke();
  ctx.fillStyle = '#FFDFB5';
  ctx.beginPath();
  ctx.arc(cx + (face === 'left' ? -112 : 112) * s, groundY - 149 * s, 13 * s, 0, Math.PI * 2);
  ctx.fill();
  // lengan satunya di pinggang
  ctx.beginPath();
  ctx.moveTo(cx + (face === 'left' ? 30 : -30) * s, groundY - 175 * s);
  ctx.lineTo(cx + (face === 'left' ? 44 : -44) * s, groundY - 118 * s);
  ctx.stroke();
  // helm
  ctx.fillStyle = '#E8A54B';
  ctx.beginPath();
  ctx.arc(cx, groundY - 232 * s, 42 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2B3A4A';
  ctx.beginPath();
  ctx.arc(cx + (face === 'left' ? -12 : 12) * s, groundY - 232 * s, 28 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9FD8E8';
  ctx.beginPath();
  ctx.arc(cx + (face === 'left' ? -16 : 8) * s, groundY - 240 * s, 12 * s, 0, Math.PI * 2);
  ctx.fill();
  // lampu helm
  ctx.fillStyle = KEEPER_PALETTE.glowCyan;
  ctx.beginPath();
  ctx.arc(cx, groundY - 278 * s, 7 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawLightRays(ctx) {
  // God rays miring dari atas (V1.1: lebih terang + lapis kedua yang sempit).
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#BFEFFF';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(180 + i * 260, 0);
    ctx.lineTo(300 + i * 260, 0);
    ctx.lineTo(520 + i * 200, 560);
    ctx.lineTo(360 + i * 200, 560);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 0.08;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(420 + i * 320, 0);
    ctx.lineTo(460 + i * 320, 0);
    ctx.lineTo(640 + i * 260, 560);
    ctx.lineTo(580 + i * 260, 560);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// Hash deterministik 0..1 untuk wobble tepi batu (stabil tiap frame).
function hash01(n) {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

function drawStoneWall(ctx) {
  // Margin -16 supaya parallax tidak membuka celah di tepi (V1.1).
  ctx.fillStyle = '#26313F';
  ctx.fillRect(-16, 0, VIEW_W + 32, 566);
  ctx.strokeStyle = '#3A4454';
  ctx.lineWidth = 3;
  for (let row = 0; row < 4; row++) {
    const y0 = 90 + row * 110;
    // Garis horizontal dipecah per segmen + wobble +-2px: tepi batu tidak
    // lurus sempurna (V1.1 tekstur), deterministik via hash01.
    ctx.beginPath();
    ctx.moveTo(-16, y0 + (hash01(row * 7) - 0.5) * 4);
    for (let seg = 0; seg < 8; seg++) {
      ctx.lineTo(seg * 160, y0 + (hash01(row * 7 + seg + 1) - 0.5) * 4);
    }
    ctx.lineTo(VIEW_W + 16, y0 + (hash01(row * 7 + 9) - 0.5) * 4);
    ctx.stroke();
    for (let col = 0; col < 7; col++) {
      const off = row % 2 ? 90 : 0;
      ctx.beginPath();
      ctx.moveTo(off + col * 190, 90 + row * 110);
      ctx.lineTo(off + col * 190, 200 + row * 110);
      ctx.stroke();
    }
  }
  // lantai batu basah — caustics air + tekstur batu, bukan gurun (P6)
  ctx.fillStyle = '#3A4454';
  ctx.fillRect(-16, 500, VIEW_W + 32, 66);
  ctx.fillStyle = '#5A6675';
  ctx.fillRect(-16, 500, VIEW_W + 32, 10);
  ctx.strokeStyle = 'rgba(78,228,203,0.16)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 522 + i * 14);
    for (let x = 0; x <= VIEW_W; x += 40) ctx.lineTo(x, 522 + i * 14 + Math.sin(x / 110 + i * 2) * 4);
    ctx.stroke();
  }
}

function drawBubbles(ctx, t) {
  ctx.fillStyle = 'rgba(190,240,255,0.5)';
  for (let i = 0; i < 14; i++) {
    const bx = (i * 97 + 40) % VIEW_W;
    const by = 540 - ((t * 22 + i * 53) % 520);
    ctx.beginPath();
    ctx.arc(bx, by, 3 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
}

// Partikel debu cyan yang melayang pelan (V1.1 gerak halus).
function drawDust(ctx, t) {
  ctx.fillStyle = 'rgba(78,228,203,0.28)';
  for (let i = 0; i < 18; i++) {
    const dx = (i * 167 + 37 + t * 9) % VIEW_W;
    const dy = 120 + ((i * 89) % 380) + Math.sin(t * 0.5 + i) * 8;
    ctx.beginPath();
    ctx.arc(dx, dy, 1.5 + (i % 2), 0, Math.PI * 2);
    ctx.fill();
  }
}

// Bloom murah: lingkaran radial dengan blend 'lighter' (V1.1 glow).
// color = string rgba dari warna palet yang sudah ada (cyan/oranye).
function glowSpot(ctx, x, y, r, color, alpha) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Grain tipis di atas scene (V1.1 tekstur). Tile dibuat sekali saja.
let noiseTile = null;
function drawGrain(ctx) {
  if (!noiseTile) {
    noiseTile = document.createElement('canvas');
    noiseTile.width = 128;
    noiseTile.height = 128;
    const nctx = noiseTile.getContext('2d');
    for (let i = 0; i < 500; i++) {
      const v = Math.floor(Math.random() * 255);
      nctx.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',0.05)';
      nctx.fillRect(Math.floor(Math.random() * 128), Math.floor(Math.random() * 128), 1, 1);
    }
  }
  ctx.save();
  ctx.globalAlpha = 0.6;
  ctx.fillStyle = ctx.createPattern(noiseTile, 'repeat');
  ctx.fillRect(0, 0, VIEW_W, 566);
  ctx.restore();
}

// Vignette: tepi layar gelap supaya focal tengah menonjol (V1.1 cahaya).
function drawVignette(ctx) {
  const g = ctx.createRadialGradient(640, 300, 260, 640, 300, 720);
  g.addColorStop(0, 'rgba(4,10,14,0)');
  g.addColorStop(0.7, 'rgba(4,10,14,0.12)');
  g.addColorStop(1, 'rgba(4,10,14,0.45)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, 566);
}

// Glow + label di atas tiap hotspot: harus KELIHATAN bisa dipakai.
export function renderHotspotGlow(ctx, state, t) {
  const list = KEEPER_SCENES[state.scene].hotspots;
  for (const h of list) {
    const hovered = state.hovered === h.id;
    const pulse = 0.55 + 0.25 * Math.sin(t * 3 + h.x);
    ctx.save();
    ctx.strokeStyle = KEEPER_PALETTE.glowCyan;
    ctx.globalAlpha = hovered ? 1 : pulse;
    ctx.lineWidth = hovered ? 5 : 3;
    ctx.shadowColor = KEEPER_PALETTE.glowCyan;
    ctx.shadowBlur = hovered ? 26 : 14;
    rr(ctx, h.x, h.y, h.w, h.h, 12);
    ctx.stroke();
    ctx.restore();
    // label — P1: hotspot 'kunci' jadi 'Altar' setelah nama kembali.
    const label = (state.scene === 'payoff' && h.id === 'kunci' && state.nameReturned) ? 'Altar' : h.label;
    ctx.font = '700 22px Georgia, serif';
    const tw = ctx.measureText(label).width;
    const lx = Math.max(8, Math.min(VIEW_W - tw - 28, h.x + h.w / 2 - tw / 2 - 14));
    const ly = h.y - 12;
    ctx.fillStyle = 'rgba(10,20,28,0.88)';
    rr(ctx, lx, ly - 24, tw + 28, 32, 8); ctx.fill();
    ctx.strokeStyle = KEEPER_PALETTE.glowCyan;
    ctx.lineWidth = 2;
    rr(ctx, lx, ly - 24, tw + 28, 32, 8); ctx.stroke();
    text(ctx, label, lx + 14, ly + 0, 22, KEEPER_PALETTE.glowCyan, '700', 'left');
  }
}

// Satu glyph ukiran prasasti: 'ombak' | 'api' | 'tangan'. Samar (alpha rendah)
// sebelum dibersihkan, terbaca penuh + tepi cyan sesudah dibersihkan.
function drawPrasastiGlyph(ctx, kind, cx, cy, cleaned) {
  ctx.save();
  ctx.globalAlpha = cleaned ? 0.95 : 0.38;
  ctx.strokeStyle = cleaned ? KEEPER_PALETTE.glowCyan : '#78848F';
  ctx.fillStyle = cleaned ? KEEPER_PALETTE.glowCyan : '#78848F';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (kind === 'ombak') {
    for (let row = 0; row < 2; row++) {
      ctx.beginPath();
      ctx.moveTo(cx - 44, cy + row * 16);
      for (let i = 0; i <= 8; i++) {
        ctx.lineTo(cx - 44 + i * 11, cy + row * 16 + Math.sin(i * Math.PI / 2) * -9);
      }
      ctx.stroke();
    }
  } else if (kind === 'api') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 26);
    ctx.bezierCurveTo(cx + 22, cy - 2, cx + 16, cy + 18, cx, cy + 18);
    ctx.bezierCurveTo(cx - 16, cy + 18, cx - 22, cy - 2, cx, cy - 26);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy - 8);
    ctx.bezierCurveTo(cx + 9, cy + 4, cx + 6, cy + 14, cx, cy + 14);
    ctx.bezierCurveTo(cx - 6, cy + 14, cx - 9, cy + 4, cx, cy - 8);
    ctx.stroke();
  } else { // tangan: telapak + 4 jari + ibu jari
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy + 22);
    ctx.lineTo(cx - 16, cy - 2);
    ctx.quadraticCurveTo(cx - 16, cy - 10, cx - 8, cy - 10);
    ctx.lineTo(cx + 8, cy - 10);
    ctx.quadraticCurveTo(cx + 16, cy - 10, cx + 16, cy - 2);
    ctx.lineTo(cx + 16, cy + 22);
    ctx.quadraticCurveTo(cx + 16, cy + 28, cx + 8, cy + 28);
    ctx.lineTo(cx - 8, cy + 28);
    ctx.quadraticCurveTo(cx - 16, cy + 28, cx - 16, cy + 22);
    ctx.stroke();
    for (let f = -1.5; f <= 1.5; f++) {
      ctx.beginPath();
      ctx.moveTo(cx + f * 9, cy - 10);
      ctx.lineTo(cx + f * 9, cy - 28 - (f === 0 ? 5 : 0));
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy + 8);
    ctx.lineTo(cx - 28, cy - 4);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPrasasti(ctx, x, y, w, h, cleaned) {
  ctx.fillStyle = '#5A6675';
  rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.fillStyle = '#78848F';
  rr(ctx, x + 10, y + 10, w - 20, h - 20, 10); ctx.fill();
  ctx.fillStyle = KEEPER_PALETTE.glowCyan;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 34, 12, 0, Math.PI * 2);
  ctx.fill();
  // 3 baris glyph aus: Ombak — Api — Tangan (urutan teka-teki prasasti).
  drawPrasastiGlyph(ctx, 'ombak', x + w / 2, y + 100, cleaned);
  drawPrasastiGlyph(ctx, 'api', x + w / 2, y + 185, cleaned);
  drawPrasastiGlyph(ctx, 'tangan', x + w / 2, y + 268, cleaned);
}

// Arwah Wara: tubuh semi-transparan cyan, jubah mengalir, mata kosong lembut,
// TANPA senyum kartun (P4). alpha: 0.45 penampakan samar (shot 1-3),
// 0.9 terang (shot 4, nama kembali).
function drawSpirit(ctx, x, y, w, h, t, alpha) {
  const bob = Math.sin(t * 1.4) * 8;
  ctx.save();
  ctx.globalAlpha = alpha === undefined ? 0.85 : alpha;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, 'rgba(78,228,203,0.95)');
  g.addColorStop(1, 'rgba(78,228,203,0.15)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + bob);
  ctx.bezierCurveTo(x + w, y + 60 + bob, x + w, y + h * 0.6, x + w * 0.75, y + h);
  ctx.lineTo(x + w * 0.25, y + h);
  ctx.bezierCurveTo(x, y + h * 0.6, x, y + 60 + bob, x + w / 2, y + bob);
  ctx.fill();
  // Lipatan jubah mengalir — 2 garis gelombang dalam.
  ctx.strokeStyle = 'rgba(11,30,38,0.35)';
  ctx.lineWidth = 3;
  for (let f = -1; f <= 1; f++) {
    ctx.beginPath();
    ctx.moveTo(x + w / 2 + f * w * 0.22, y + 120 + bob);
    ctx.bezierCurveTo(
      x + w / 2 + f * w * 0.3, y + h * 0.5,
      x + w / 2 + f * w * 0.14, y + h * 0.75,
      x + w / 2 + f * w * 0.26, y + h - 12);
    ctx.stroke();
  }
  // Mata kosong lembut — dua titik gelap, tanpa senyum.
  ctx.fillStyle = '#0B1E26';
  ctx.beginPath(); ctx.arc(x + w * 0.38, y + 110 + bob, 10, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + w * 0.62, y + 110 + bob, 10, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawLighthouse(ctx, x, y, w, h, lit, t) {
  ctx.fillStyle = '#E8E2D2';
  ctx.beginPath();
  ctx.moveTo(x + 30, y + h);
  ctx.lineTo(x + 55, y + 60);
  ctx.lineTo(x + w - 55, y + 60);
  ctx.lineTo(x + w - 30, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#C0392B';
  ctx.fillRect(x + 42, y + 150, w - 84, 44);
  ctx.fillRect(x + 48, y + 260, w - 96, 44);
  ctx.fillStyle = '#2B3A4A';
  rr(ctx, x + 30, y, w - 60, 70, 10); ctx.fill();
  if (lit) {
    // Sorot bergradasi, berakhir di dalam layar (P6) — tidak terpotong.
    // V1.2: lebih terang (alpha dasar 0.62, stop awal 0.95, lampu r 26).
    ctx.save();
    ctx.globalAlpha = 0.62 + 0.15 * Math.sin(t * 4);
    const beam = ctx.createLinearGradient(x + w / 2, 0, 1240, 0);
    beam.addColorStop(0, 'rgba(255,233,168,0.95)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 35);
    ctx.lineTo(1240, 70);
    ctx.lineTo(1240, 180);
    ctx.lineTo(x + w / 2, y + 35);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#FFE9A8';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 35, 26, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#5A6675';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 35, 18, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSceneBackdrop(ctx, state, t) {
  // Parallax V1.1: lapis jauh ikut mouse +-8px, tengah diam, gelembung lawan.
  const px = ((state.mouseX || 640) - 640) * 0.012;
  ctx.save();
  ctx.translate(px, 0);
  drawStoneWall(ctx);
  drawLightRays(ctx);
  ctx.restore();
  // Kabut gradasi di kejauhan (V1.1 cahaya): band terang tipis y 100..300.
  const fog = ctx.createLinearGradient(0, 100, 0, 300);
  fog.addColorStop(0, 'rgba(191,239,255,0.10)');
  fog.addColorStop(1, 'rgba(191,239,255,0)');
  ctx.fillStyle = fog;
  ctx.fillRect(0, 100, VIEW_W, 200);
  if (state.scene === 'cover') {
    // cahaya focal terang di tengah — thumbnail tidak boleh jadi lumpur gelap
    const g = ctx.createRadialGradient(640, 330, 60, 640, 330, 520);
    g.addColorStop(0, 'rgba(120,220,210,0.30)');
    g.addColorStop(1, 'rgba(120,220,210,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, 566);
    drawPrasasti(ctx, 110, 175, 210, 340, state.readPrasasti);
    // P4: penampakan samar Wara dekat prasasti (ganti Arca Wara yang batal).
    drawSpirit(ctx, 330, 185, 150, 300, t, 0.45);
    // buku kuno di podium
    ctx.fillStyle = '#6B4A2A';
    ctx.fillRect(905, 470, 100, 45);
    ctx.fillStyle = '#8A2F2F';
    rr(ctx, 885, 415, 140, 60, 8); ctx.fill();
    ctx.fillStyle = KEEPER_PALETTE.parchment;
    ctx.fillRect(900, 425, 110, 40);
    ctx.strokeStyle = '#8A2F2F'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(955, 425); ctx.lineTo(955, 465); ctx.stroke();
    // lilin perunggu
    ctx.fillStyle = '#B08A2E';
    ctx.fillRect(1105, 470, 30, 45);
    ctx.fillStyle = '#F2E3B6';
    rr(ctx, 1100, 400, 40, 72, 8); ctx.fill();
    if (state.candleLit) {
      ctx.fillStyle = '#FFC94D';
      ctx.beginPath();
      ctx.ellipse(1120, 385, 12, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    drawKeeperCharacter(ctx, keeperDiverX(state), 520, 300, keeperDiverFace(state, 'left'), t);
  } else if (state.scene === 'hall') {
    const g = ctx.createRadialGradient(640, 330, 60, 640, 330, 520);
    g.addColorStop(0, 'rgba(120,220,210,0.25)');
    g.addColorStop(1, 'rgba(120,220,210,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, 566);
    // V1.3: penampakan Wara di kiri lonceng — masuk ke dalam frame (x 60,
    // dulu 30, terpotong vignette tepi kiri), lebih besar (140x270, dulu
    // 110x230) + lebih terang (alpha 0.6, dulu 0.45). Sisi kanan terselip
    // di belakang lonceng (digambar sesudahnya) — terbaca sebagai kedalaman.
    drawSpirit(ctx, 60, 160, 140, 270, t, 0.6);
    // lonceng tembaga — kubah membulat + rok melebar + bandul
    ctx.fillStyle = '#B08A2E';
    ctx.beginPath();
    ctx.moveTo(240, 160);
    ctx.bezierCurveTo(200, 170, 185, 220, 185, 270);
    ctx.lineTo(178, 310);
    ctx.quadraticCurveTo(240, 335, 302, 310);
    ctx.lineTo(295, 270);
    ctx.bezierCurveTo(295, 220, 280, 170, 240, 160);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8A6A1E';
    ctx.fillRect(178, 305, 124, 12);
    ctx.beginPath(); ctx.arc(240, 335, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5C4510';
    ctx.fillRect(232, 148, 16, 16);
    // pintu batu — bingkai berukir + baut + celah cyan (P6)
    ctx.fillStyle = '#4A5566';
    rr(ctx, 520, 150, 240, 370, 16); ctx.fill();
    ctx.strokeStyle = '#2B3A4A'; ctx.lineWidth = 3;
    rr(ctx, 534, 164, 212, 342, 12); ctx.stroke();
    ctx.fillStyle = '#B08A2E';
    for (const [bx, by] of [[548, 178], [712, 178], [548, 478], [712, 478]]) {
      ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = KEEPER_PALETTE.glowCyan; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(640, 150); ctx.lineTo(640, 520); ctx.stroke();
    ctx.fillStyle = '#B08A2E';
    ctx.beginPath(); ctx.arc(610, 340, 12, 0, Math.PI * 2); ctx.fill();
    // tuas — gagang logam (P6)
    ctx.fillStyle = '#6B4A2A';
    ctx.fillRect(1040, 380, 40, 135);
    ctx.fillStyle = '#B08A2E';
    ctx.beginPath(); ctx.arc(1060, 390, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#B9C4CC'; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(1060, 390); ctx.lineTo(1110, 300); ctx.stroke();
    // genangan air
    ctx.fillStyle = 'rgba(46,125,140,0.55)';
    ctx.fillRect(0, 430, VIEW_W, 86);
    ctx.strokeStyle = 'rgba(190,240,255,0.7)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 430);
    for (let x = 0; x <= VIEW_W; x += 40) ctx.lineTo(x, 430 + Math.sin(x / 90 + t * 2) * 5);
    ctx.stroke();
    // V1.3: penyelam geser kanan dari Lonceng (cx 380 -> 400) + perkecil
    // (300 -> 270): tangki kiri 353 (lonceng berakhir 330), ujung tangan
    // 513 (pintu mulai 520) — tidak menutupi hotspot mana pun.
    drawKeeperCharacter(ctx, keeperDiverX(state), 520, 270, keeperDiverFace(state, 'right'), t);
  } else if (state.scene === 'recede') {
    const g = ctx.createRadialGradient(640, 330, 60, 640, 330, 520);
    g.addColorStop(0, 'rgba(120,220,210,0.25)');
    g.addColorStop(1, 'rgba(120,220,210,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, 566);
    // P4: penampakan samar Wara di atas Sisa Puing (hotspot utama aula surut).
    drawSpirit(ctx, 180, 140, 130, 240, t, 0.45);
    // Sisa Puing — tumpukan batu retak berlumut + mangkuk persembahan (P6).
    ctx.fillStyle = '#4A5566';
    ctx.beginPath();
    ctx.moveTo(165, 515); ctx.lineTo(185, 445); ctx.lineTo(255, 430);
    ctx.lineTo(310, 460); ctx.lineTo(330, 515); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5A6675';
    ctx.beginPath();
    ctx.moveTo(200, 445); ctx.lineTo(215, 410); ctx.lineTo(260, 405);
    ctx.lineTo(275, 445); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#26313F'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(215, 430); ctx.lineTo(240, 470); ctx.lineTo(230, 505); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(270, 445); ctx.lineTo(295, 480); ctx.stroke();
    ctx.fillStyle = '#2E7D8C';
    ctx.beginPath(); ctx.arc(200, 455, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(290, 500, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(240, 420, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#B08A2E';
    ctx.beginPath(); ctx.arc(300, 495, 22, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#D8D2C0';
    ctx.beginPath(); ctx.ellipse(300, 493, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
    // mekanisme roda gigi
    ctx.strokeStyle = '#B08A2E'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(640, 330, 90, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(640, 330, 55, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + t * 0.1;
      ctx.beginPath();
      ctx.moveTo(640 + Math.cos(a) * 90, 330 + Math.sin(a) * 90);
      ctx.lineTo(640 + Math.cos(a) * 115, 330 + Math.sin(a) * 115);
      ctx.stroke();
    }
    // peti terbuka
    ctx.fillStyle = '#6B4A2A';
    rr(ctx, 860, 430, 250, 85, 10); ctx.fill();
    ctx.save();
    ctx.translate(860, 430); ctx.rotate(-0.5);
    ctx.fillStyle = '#8A5A34';
    ctx.fillRect(0, -70, 250, 70);
    ctx.restore();
    ctx.fillStyle = KEEPER_PALETTE.glowCyan;
    ctx.beginPath(); ctx.arc(985, 415, 16, 0, Math.PI * 2); ctx.fill();
    // Genangan sisa + tetes dari langit-langit + lantai basah (P6 shot 3).
    ctx.fillStyle = 'rgba(46,125,140,0.5)';
    ctx.beginPath(); ctx.ellipse(300, 545, 90, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(700, 548, 120, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(1080, 545, 80, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(190,240,255,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(300, 545, 90, 10, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(700, 548, 120, 10, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(190,240,255,0.7)';
    for (let i = 0; i < 4; i++) {
      const dx = 240 + i * 260;
      const dy = 80 + ((t * 60 + i * 130) % 380);
      ctx.beginPath(); ctx.arc(dx, dy, 3, 0, Math.PI * 2); ctx.fill();
    }
    const sheen = ctx.createLinearGradient(0, 500, 0, 566);
    sheen.addColorStop(0, 'rgba(191,239,255,0.14)');
    sheen.addColorStop(1, 'rgba(191,239,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 500, VIEW_W, 66);
    // V1.3: penyelam ke celah antar hotspot x 350-520 (cx 380 -> 403) +
    // perkecil (300 -> 270): tangki kiri 356 (puing berakhir 350),
    // ujung tangan 516 (mekanisme mulai 520).
    drawKeeperCharacter(ctx, keeperDiverX(state), 520, 270, keeperDiverFace(state, 'right'), t);
  } else if (state.scene === 'payoff') {
    const g = ctx.createRadialGradient(640, 300, 60, 640, 300, 560);
    g.addColorStop(0, 'rgba(255,233,168,0.45)');
    g.addColorStop(1, 'rgba(120,220,210,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, 566);
    // V1.2: Wara lebih besar + lebih terang (alpha 1.0) — pusat tetap x 640.
    drawSpirit(ctx, 490, 90, 300, 420, t, 1.0);
    drawLighthouse(ctx, 950, 90, 200, 430, state.lighthouseLit, t);
    // alas kunci batu
    ctx.fillStyle = '#5A6675';
    rr(ctx, 150, 430, 180, 85, 10); ctx.fill();
    ctx.fillStyle = KEEPER_PALETTE.glowCyan;
    ctx.beginPath(); ctx.arc(240, 420, 14, 0, Math.PI * 2); ctx.fill();
    // V1.3: penyelam ke celah antar hotspot x 330-490 (cx 370 -> 382) +
    // perkecil (300 -> 255): tangki kiri 338 (altar berakhir 330),
    // ujung tangan 488 (arwah mulai 490).
    drawKeeperCharacter(ctx, keeperDiverX(state), 520, 255, keeperDiverFace(state, 'right'), t);
    if (state.won) {
      // P5: banner kecil pojok kiri atas — tidak menutupi karakter.
      ctx.fillStyle = 'rgba(10,20,28,0.78)';
      rr(ctx, 24, 60, 240, 96, 14); ctx.fill();
      ctx.strokeStyle = '#FFE9A8'; ctx.lineWidth = 2;
      rr(ctx, 24, 60, 240, 96, 14); ctx.stroke();
      text(ctx, 'MERCUSUAR', 144, 96, 26, '#FFE9A8', '800', 'center');
      text(ctx, 'MENYALA!', 144, 124, 26, '#FFE9A8', '800', 'center');
      text(ctx, 'Nama arwah kembali.', 144, 146, 13, '#F2E3B6', '400', 'center');
    }
  }
  // Bloom per scene (V1.1 glow) — semua warna dari palet yang sudah ada.
  if (state.scene === 'cover') {
    glowSpot(ctx, 1120, 385, 90, 'rgba(255,201,77,0.5)', state.candleLit ? 0.35 : 0.18);
    glowSpot(ctx, 215, 209, 70, 'rgba(78,228,203,0.5)', 0.22);
  } else if (state.scene === 'hall') {
    glowSpot(ctx, 240, 240, 110, 'rgba(176,138,46,0.4)', 0.2);
  } else if (state.scene === 'recede') {
    glowSpot(ctx, 985, 415, 80, 'rgba(78,228,203,0.5)', 0.3);
  } else if (state.scene === 'payoff') {
    // V1.2: sorot mercusuar + aura Wara lebih terang (tetap berakhir di layar).
    glowSpot(ctx, 1050, 125, 160, 'rgba(255,233,168,0.55)', 0.55);
    glowSpot(ctx, 640, 250, 150, 'rgba(78,228,203,0.5)', 0.38);
  }
  ctx.save();
  ctx.translate(-px * 0.7, 0);
  drawBubbles(ctx, t);
  ctx.restore();
  drawDust(ctx, t);
  drawGrain(ctx);
  drawVignette(ctx);
}

function drawInventoryIcon(ctx, item, x, y) {
  ctx.fillStyle = 'rgba(10,20,28,0.9)';
  rr(ctx, x, y, 64, 56, 10); ctx.fill();
  ctx.strokeStyle = KEEPER_PALETTE.glowCyan; ctx.lineWidth = 2;
  rr(ctx, x, y, 64, 56, 10); ctx.stroke();
  if (item === 'Obor') {
    ctx.strokeStyle = '#8A5A34'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 32, y + 48); ctx.lineTo(x + 32, y + 22); ctx.stroke();
    ctx.fillStyle = '#FFC94D';
    ctx.beginPath(); ctx.ellipse(x + 32, y + 14, 9, 14, 0, 0, Math.PI * 2); ctx.fill();
  } else if (item === 'Kunci Batu') {
    ctx.strokeStyle = KEEPER_PALETTE.glowCyan; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x + 32, y + 20, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 32, y + 30); ctx.lineTo(x + 32, y + 48); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 32, y + 38); ctx.lineTo(x + 44, y + 38); ctx.stroke();
  } else if (item === 'Abu Persembahan') {
    ctx.fillStyle = '#D8D2C0';
    ctx.beginPath(); ctx.ellipse(x + 32, y + 34, 18, 10, 0, 0, Math.PI * 2); ctx.fill();
  } else if (item === 'Lilin') {
    ctx.fillStyle = '#F2E3B6';
    rr(ctx, x + 24, y + 18, 16, 28, 4); ctx.fill();
  }
}

// V1.3: kristal ingatan — segi enam berfaset 52px, terbaca sebagai "ingatan"
// (bukan centang). Cyan = hormat; oranye + retak zigzag gelap = kasar.
// (cx, cy) = tengah kristal, r = setengah tinggi (26 = 52px).
function drawMemoryCrystal(ctx, cx, cy, r, color, cracked) {
  const hw = r * 0.77; // setengah lebar ~20px pada r=26
  const top = [cx, cy - r];
  const ur = [cx + hw, cy - r * 0.45];
  const lr = [cx + hw, cy + r * 0.45];
  const bot = [cx, cy + r];
  const ll = [cx - hw, cy + r * 0.45];
  const ul = [cx - hw, cy - r * 0.45];
  ctx.beginPath();
  ctx.moveTo(top[0], top[1]);
  ctx.lineTo(ur[0], ur[1]); ctx.lineTo(lr[0], lr[1]);
  ctx.lineTo(bot[0], bot[1]); ctx.lineTo(ll[0], ll[1]); ctx.lineTo(ul[0], ul[1]);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = 'rgba(8,16,24,0.9)'; ctx.lineWidth = 2; ctx.stroke();
  // faset kiri lebih terang (kilau), faset kanan lebih gelap
  ctx.beginPath();
  ctx.moveTo(top[0], top[1]); ctx.lineTo(ul[0], ul[1]); ctx.lineTo(ll[0], ll[1]); ctx.lineTo(bot[0], bot[1]);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(top[0], top[1]); ctx.lineTo(ur[0], ur[1]); ctx.lineTo(lr[0], lr[1]); ctx.lineTo(bot[0], bot[1]);
  ctx.closePath();
  ctx.fillStyle = 'rgba(8,16,24,0.25)';
  ctx.fill();
  // garis faset: sabuk horizontal + sumbu vertikal
  ctx.strokeStyle = 'rgba(8,16,24,0.45)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(ul[0], ul[1]); ctx.lineTo(ur[0], ur[1]); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.lineTo(bot[0], bot[1]); ctx.stroke();
  if (cracked) {
    // retak zigzag gelap melintasi kristal
    ctx.strokeStyle = '#5C2E08'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy - 18); ctx.lineTo(cx - 4, cy - 6);
    ctx.lineTo(cx - 12, cy + 4); ctx.lineTo(cx + 2, cy + 12); ctx.lineTo(cx + 12, cy + 20);
    ctx.stroke();
  }
}

export function renderKeeperGame(ctx, state, t) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = KEEPER_PALETTE.deep;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawSceneBackdrop(ctx, state, t);

  // Banner judul di cover: tinggi 180px = 25% layar.
  const scene = KEEPER_SCENES[state.scene];
  if (state.scene === 'cover') {
    // P5: judul kecil di pojok kiri atas, tanpa pita gelap; tagline pojok kanan.
    // Bayangan teks tipis (bukan pita) supaya terbaca di atas god rays.
    text(ctx, 'PENJAGA MERCUSUAR', 26, 124, 40, 'rgba(8,16,24,0.55)', '800', 'left');
    text(ctx, 'PENJAGA MERCUSUAR', 24, 122, 40, '#FFE9A8', '800', 'left');
    text(ctx, 'Kuil bawah air  •  arwah penjaga  •  satu nama yang hilang', 1254, 124, 18, 'rgba(8,16,24,0.55)', '400', 'right');
    text(ctx, 'Kuil bawah air  •  arwah penjaga  •  satu nama yang hilang', 1256, 122, 18, KEEPER_PALETTE.glowCyan, '400', 'right');
  } else {
    // P1: petunjuk atas dirender dari state — cocok dengan progres saat itu.
    let objective = scene.objective;
    if (state.scene === 'recede' && state.hasStoneKey && state.hasAsh) objective = 'Kembalikan nama arwah';
    if (state.scene === 'payoff' && state.won) objective = 'Nama Wara kembali — mercusuar menyala.';
    ctx.fillStyle = 'rgba(8,16,24,0.78)';
    ctx.fillRect(0, 0, VIEW_W, 52);
    text(ctx, scene.title, 24, 36, 26, '#FFE9A8', '800', 'left');
    text(ctx, objective, 1280 - 24, 36, 20, KEEPER_PALETTE.glowCyan, '400', 'right');
  }

  renderHotspotGlow(ctx, state, t);

  // Kotak dialog — diperbesar (V1.1): teks 23px + kontras naik supaya
  // terbaca di thumbnail 256x144; kotak 92px menampung 2 baris.
  ctx.fillStyle = 'rgba(8,16,24,0.92)';
  rr(ctx, 24, DIALOG_Y, VIEW_W - 48, 92, 12); ctx.fill();
  ctx.strokeStyle = KEEPER_PALETTE.glowCyan; ctx.lineWidth = 2;
  rr(ctx, 24, DIALOG_Y, VIEW_W - 48, 92, 12); ctx.stroke();
  // V1.2: label pembicara "Wara" lebih besar (28px) — pembicara lain tetap 22px.
  const spkSize = state.dialogSpeaker === 'Wara' ? 28 : 22;
  text(ctx, state.dialogSpeaker + ':', 48, DIALOG_Y + 28, spkSize, KEEPER_PALETTE.glowCyan, '700', 'left');
  // V1.3: teks dialog berhenti di pemisah lencana (x=940): dialog
  // terpanjang game 802px, jadi maxW 876px tetap 1 baris, tidak menabrak lencana.
  wrapText(ctx, state.dialog, 48, DIALOG_Y + 56, 876, 23, '#F2E3B6');
  // V1.3: lencana "Ingatan Wara" BESAR di dalam kotak dialog, sisi kanan —
  // kristal ingatan 52px + teks status, terbaca di thumbnail maupun penuh.
  // Cyan = hormat; oranye retak = kasar (dari wasRude/apologised).
  const rude = state.wasRude && !state.apologised;
  const memColor = rude ? KEEPER_PALETTE.keeperOrange : KEEPER_PALETTE.glowCyan;
  const memLabel = rude ? 'Ingatan Wara: Kasar' : 'Ingatan Wara: Hormat';
  ctx.strokeStyle = 'rgba(78,228,203,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(940, DIALOG_Y + 12); ctx.lineTo(940, DIALOG_Y + 80); ctx.stroke();
  drawMemoryCrystal(ctx, 982, DIALOG_Y + 46, 26, memColor, rude);
  text(ctx, memLabel, 1018, DIALOG_Y + 53, 18, memColor, '700', 'left');
  // Pilihan dialog (klik)
  if (state.choices.length > 0) {
    let cx = 48;
    state.choiceRects = [];
    for (const c of state.choices) {
      ctx.font = '700 18px Georgia, serif';
      const tw = ctx.measureText(c.label).width;
      const w = tw + 28;
      const y = DIALOG_Y - 44;
      ctx.fillStyle = 'rgba(78,228,203,0.16)';
      rr(ctx, cx, y, w, 34, 9); ctx.fill();
      ctx.strokeStyle = KEEPER_PALETTE.glowCyan; ctx.lineWidth = 2;
      rr(ctx, cx, y, w, 34, 9); ctx.stroke();
      text(ctx, c.label, cx + 14, y + 23, 18, '#E8FFF9', '700', 'left');
      state.choiceRects.push({ id: c.id, x: cx, y, w, h: 34 });
      cx += w + 12;
      if (cx > VIEW_W - 200) break;
    }
  } else {
    state.choiceRects = [];
  }

  // V2 (Arah 1): status jalan — baris kedua di kotak dialog, hanya saat berjalan.
  // Dialog game selalu 1 baris (maks 802px), jadi baris ini tidak pernah bertabrakan.
  if (state.walking && state.walkLabel) {
    text(ctx, 'Walking to ' + state.walkLabel + '…', 48, DIALOG_Y + 84, 20, '#9FD8E8', 'italic 400', 'left');
  }

  // Strip inventory — selalu terlihat, minimal 2 objek di semua shot.
  ctx.fillStyle = 'rgba(8,16,24,0.92)';
  rr(ctx, 24, INV_Y, VIEW_W - 48, 64, 12); ctx.fill();
  ctx.strokeStyle = KEEPER_PALETTE.glowCyan; ctx.lineWidth = 2;
  rr(ctx, 24, INV_Y, VIEW_W - 48, 64, 12); ctx.stroke();
  text(ctx, 'INVENTORY', 44, INV_Y + 40, 20, KEEPER_PALETTE.glowCyan, '800', 'left');
  const items = state.inventory.length > 0 ? state.inventory : ['Obor', 'Kunci Batu'];
  state.inventoryRects = [];
  items.slice(0, 4).forEach((item, i) => {
    const x = 190 + i * 178;
    drawInventoryIcon(ctx, item, x, INV_Y + 4);
    text(ctx, item, x + 72, INV_Y + 40, 17, '#F2E3B6', '700', 'left');
    state.inventoryRects.push({ item, x, y: INV_Y + 4, w: 170, h: 56 });
  });
  // P5: tujuan singkat per scene (ganti 'Teka-teki: N langkah • ...').
  const shortGoal = { cover: 'Bangunkan penjaga', hall: 'Bunyikan lonceng', recede: 'Kembalikan nama arwah', payoff: 'Nama Wara kembali' }[state.scene];
  text(ctx, shortGoal, 1280 - 44, INV_Y + 40, 18, '#9FD8E8', '400', 'right');

  // V2 (Arah 1): tombol verb Look/Talk/Use — selalu terlihat, di strip inventory
  // (y 662..698), rata kanan sampai x 1004. Verb aktif terisi cyan supaya
  // terbaca di thumbnail. Posisi ini TIDAK menabrak hotspot mana pun (hotspot
  // berakhir y<=520) dan tidak menutupi karakter/dialog — band y 504..540 di
  // atas kotak dialog DITOLAK karena menabrak bingkai glow hotspot
  // (Lilin/Tuas/Peti/Mercusuar) di keempat shot (temuan audit shot V2).
  // Zona kosong: item inventory terakhir berakhir ~x746 (3 item), teks tujuan
  // terpanjang mulai ~x1056 — tombol di antaranya aman.
  // PENTING: digambar SETELAH latar strip (di atas), kalau tidak latar strip
  // (alpha 0.92) menutupi tombol sampai nyaris tak terlihat.
  const VERBS = [
    { id: 'look', label: 'Look' },
    { id: 'talk', label: 'Talk' },
    { id: 'use', label: 'Use' },
  ];
  ctx.font = '700 20px Georgia, serif';
  const verbWidths = VERBS.map((v) => ctx.measureText(v.label).width + 30);
  const verbGap = 10;
  const verbTotal = verbWidths.reduce((a, b) => a + b, 0) + verbGap * (VERBS.length - 1);
  let vx = 1004 - verbTotal;
  state.verbRects = [];
  VERBS.forEach((v, i) => {
    const w = verbWidths[i];
    const y = INV_Y + 14;
    const active = state.activeVerb === v.id;
    ctx.fillStyle = active ? KEEPER_PALETTE.glowCyan : 'rgba(78,228,203,0.16)';
    rr(ctx, vx, y, w, 36, 9); ctx.fill();
    ctx.strokeStyle = KEEPER_PALETTE.glowCyan; ctx.lineWidth = 2;
    rr(ctx, vx, y, w, 36, 9); ctx.stroke();
    text(ctx, v.label, vx + 15, y + 25, 20, active ? '#0B1E26' : '#E8FFF9', '700', 'left');
    state.verbRects.push({ id: v.id, x: vx, y, w, h: 36 });
    vx += w + verbGap;
  });
}
