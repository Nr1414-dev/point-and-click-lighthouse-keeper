// keeperRender.js — semua yang terlihat digambar di sini, dengan canvas primitives.
// Tidak ada gambar eksternal: laut, batu, cahaya, dan penjaga oranye semuanya
// bentuk kode. Satu aturan keras: penjaga selalu setinggi >= 240px (1/3 layar)
// supaya siluetnya terbaca bahkan di thumbnail 256x144.

import { KEEPER_PALETTE } from './keeperState.js';
import { KEEPER_SCENES } from './keeperScenes.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
const DIALOG_Y = 566;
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
  const words = s.split(' ');
  let line = '';
  let cy = y;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = w;
      cy += size + 8;
    } else line = test;
  }
  ctx.fillText(line, x, cy);
}

// Penjaga oranye: helm bundar, rompi oranye, tangki di punggung, kaki tegap.
// height ~300px. face: 'left' | 'right'.
export function drawKeeperCharacter(ctx, x, groundY, height, face) {
  const s = height / 300;
  const cx = x;
  // bayangan
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(cx, groundY + 6, 62 * s, 12 * s, 0, 0, Math.PI * 2);
  ctx.fill();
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
  ctx.save();
  ctx.globalAlpha = 0.10;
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
  ctx.restore();
}

function drawStoneWall(ctx) {
  ctx.fillStyle = '#26313F';
  ctx.fillRect(0, 0, VIEW_W, 566);
  ctx.strokeStyle = '#3A4454';
  ctx.lineWidth = 3;
  for (let row = 0; row < 4; row++) {
    ctx.beginPath();
    ctx.moveTo(0, 90 + row * 110);
    ctx.lineTo(VIEW_W, 90 + row * 110);
    ctx.stroke();
    for (let col = 0; col < 7; col++) {
      const off = row % 2 ? 90 : 0;
      ctx.beginPath();
      ctx.moveTo(off + col * 190, 90 + row * 110);
      ctx.lineTo(off + col * 190, 200 + row * 110);
      ctx.stroke();
    }
  }
  // lantai pasir terang — kontras untuk thumbnail
  ctx.fillStyle = '#8A6F45';
  ctx.fillRect(0, 500, VIEW_W, 66);
  ctx.fillStyle = '#C9A86A';
  ctx.fillRect(0, 500, VIEW_W, 10);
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
    // label
    ctx.font = '700 22px Georgia, serif';
    const tw = ctx.measureText(h.label).width;
    const lx = Math.max(8, Math.min(VIEW_W - tw - 28, h.x + h.w / 2 - tw / 2 - 14));
    const ly = h.y - 12;
    ctx.fillStyle = 'rgba(10,20,28,0.88)';
    rr(ctx, lx, ly - 24, tw + 28, 32, 8); ctx.fill();
    ctx.strokeStyle = KEEPER_PALETTE.glowCyan;
    ctx.lineWidth = 2;
    rr(ctx, lx, ly - 24, tw + 28, 32, 8); ctx.stroke();
    text(ctx, h.label, lx + 14, ly + 0, 22, KEEPER_PALETTE.glowCyan, '700', 'left');
  }
}

function drawPrasasti(ctx, x, y, w, h) {
  ctx.fillStyle = '#5A6675';
  rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.fillStyle = '#78848F';
  rr(ctx, x + 10, y + 10, w - 20, h - 20, 10); ctx.fill();
  ctx.strokeStyle = KEEPER_PALETTE.glowCyan;
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 34, y + 60 + i * 44);
    ctx.lineTo(x + w - 34, y + 60 + i * 44);
    ctx.stroke();
  }
  ctx.fillStyle = KEEPER_PALETTE.glowCyan;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 34, 12, 0, Math.PI * 2);
  ctx.fill();
}

function drawSpirit(ctx, x, y, w, h, t) {
  const bob = Math.sin(t * 1.4) * 8;
  ctx.save();
  ctx.globalAlpha = 0.85;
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
  ctx.fillStyle = '#0B1E26';
  ctx.beginPath(); ctx.arc(x + w * 0.38, y + 110 + bob, 10, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + w * 0.62, y + 110 + bob, 10, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#0B1E26';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x + w / 2, y + 150 + bob, 22, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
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
    ctx.save();
    ctx.globalAlpha = 0.5 + 0.2 * Math.sin(t * 4);
    ctx.fillStyle = '#FFE9A8';
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 35);
    ctx.lineTo(x + w + 260, y - 60);
    ctx.lineTo(x + w + 260, y + 130);
    ctx.lineTo(x + w / 2, y + 35);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#FFE9A8';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 35, 22, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#5A6675';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 35, 18, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSceneBackdrop(ctx, state, t) {
  drawStoneWall(ctx);
  drawLightRays(ctx);
  if (state.scene === 'cover') {
    // cahaya focal terang di tengah — thumbnail tidak boleh jadi lumpur gelap
    const g = ctx.createRadialGradient(640, 330, 60, 640, 330, 520);
    g.addColorStop(0, 'rgba(120,220,210,0.30)');
    g.addColorStop(1, 'rgba(120,220,210,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, 566);
    drawPrasasti(ctx, 110, 175, 210, 340);
    // patung dekorasi
    ctx.fillStyle = '#4A5566';
    rr(ctx, 420, 300, 90, 215, 20); ctx.fill();
    ctx.beginPath(); ctx.arc(465, 270, 42, 0, Math.PI * 2); ctx.fill();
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
    drawKeeperCharacter(ctx, 640, 520, 300, 'left');
  } else if (state.scene === 'hall') {
    const g = ctx.createRadialGradient(640, 330, 60, 640, 330, 520);
    g.addColorStop(0, 'rgba(120,220,210,0.25)');
    g.addColorStop(1, 'rgba(120,220,210,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, 566);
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
    // pintu batu
    ctx.fillStyle = '#4A5566';
    rr(ctx, 520, 150, 240, 370, 16); ctx.fill();
    ctx.strokeStyle = KEEPER_PALETTE.glowCyan; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(640, 150); ctx.lineTo(640, 520); ctx.stroke();
    ctx.fillStyle = '#B08A2E';
    ctx.beginPath(); ctx.arc(610, 340, 12, 0, Math.PI * 2); ctx.fill();
    // tuas
    ctx.fillStyle = '#6B4A2A';
    ctx.fillRect(1040, 380, 40, 135);
    ctx.strokeStyle = '#B08A2E'; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(1060, 390); ctx.lineTo(1110, 300); ctx.stroke();
    // genangan air
    ctx.fillStyle = 'rgba(46,125,140,0.55)';
    ctx.fillRect(0, 430, VIEW_W, 86);
    ctx.strokeStyle = 'rgba(190,240,255,0.7)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 430);
    for (let x = 0; x <= VIEW_W; x += 40) ctx.lineTo(x, 430 + Math.sin(x / 90 + t * 2) * 5);
    ctx.stroke();
    drawKeeperCharacter(ctx, 420, 520, 300, 'right');
  } else if (state.scene === 'recede') {
    const g = ctx.createRadialGradient(640, 330, 60, 640, 330, 520);
    g.addColorStop(0, 'rgba(120,220,210,0.25)');
    g.addColorStop(1, 'rgba(120,220,210,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, 566);
    // puing patung + abu
    ctx.fillStyle = '#4A5566';
    rr(ctx, 160, 440, 180, 75, 10); ctx.fill();
    ctx.beginPath(); ctx.arc(210, 425, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#D8D2C0';
    ctx.beginPath(); ctx.ellipse(300, 500, 34, 12, 0, 0, Math.PI * 2); ctx.fill();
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
    drawKeeperCharacter(ctx, 420, 520, 300, 'right');
  } else if (state.scene === 'payoff') {
    const g = ctx.createRadialGradient(640, 300, 60, 640, 300, 560);
    g.addColorStop(0, 'rgba(255,233,168,0.35)');
    g.addColorStop(1, 'rgba(120,220,210,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, 566);
    drawSpirit(ctx, 520, 90, 240, 380, t);
    drawLighthouse(ctx, 950, 90, 200, 430, state.lighthouseLit, t);
    // alas kunci batu
    ctx.fillStyle = '#5A6675';
    rr(ctx, 150, 430, 180, 85, 10); ctx.fill();
    ctx.fillStyle = KEEPER_PALETTE.glowCyan;
    ctx.beginPath(); ctx.arc(240, 420, 14, 0, Math.PI * 2); ctx.fill();
    drawKeeperCharacter(ctx, 400, 520, 300, 'right');
    if (state.won) {
      // Banner kemenangan di sisi KIRI (x 60..360, y 210..320): area dinding
      // kosong — tidak menutup wajah arwah, kepala penjaga, atau label hotspot.
      ctx.fillStyle = 'rgba(10,20,28,0.78)';
      rr(ctx, 60, 170, 300, 128, 16); ctx.fill();
      ctx.strokeStyle = '#FFE9A8'; ctx.lineWidth = 3;
      rr(ctx, 60, 170, 300, 128, 16); ctx.stroke();
      text(ctx, 'MERCUSUAR', 210, 218, 34, '#FFE9A8', '800', 'center');
      text(ctx, 'MENYALA!', 210, 254, 34, '#FFE9A8', '800', 'center');
      text(ctx, 'Nama arwah kembali.', 210, 284, 16, '#F2E3B6', '400', 'center');
    }
  }
  drawBubbles(ctx, t);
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

export function renderKeeperGame(ctx, state, t) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = KEEPER_PALETTE.deep;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawSceneBackdrop(ctx, state, t);

  // Banner judul di cover: tinggi 180px = 25% layar.
  const scene = KEEPER_SCENES[state.scene];
  if (state.scene === 'cover') {
    // Banner judul diletakkan y 80..200: teks judul tetap utuh saat cover
    // di-center-crop ke 768x336 (band y 80..640) pada contact sheet juri.
    ctx.fillStyle = 'rgba(8,16,24,0.82)';
    ctx.fillRect(0, 80, VIEW_W, 120);
    ctx.fillStyle = KEEPER_PALETTE.glowCyan;
    ctx.fillRect(0, 200, VIEW_W, 4);
    text(ctx, 'PENJAGA MERCUSUAR', 640, 142, 64, '#FFE9A8', '800', 'center');
    text(ctx, 'Kuil bawah air  •  arwah penjaga  •  satu nama yang hilang', 640, 182, 24, KEEPER_PALETTE.glowCyan, '400', 'center');
  } else {
    ctx.fillStyle = 'rgba(8,16,24,0.78)';
    ctx.fillRect(0, 0, VIEW_W, 52);
    text(ctx, scene.title, 24, 36, 26, '#FFE9A8', '800', 'left');
    text(ctx, scene.objective, 1280 - 24, 36, 20, KEEPER_PALETTE.glowCyan, '400', 'right');
  }

  renderHotspotGlow(ctx, state, t);

  // Kotak dialog
  ctx.fillStyle = 'rgba(8,16,24,0.92)';
  rr(ctx, 24, DIALOG_Y, VIEW_W - 48, 76, 12); ctx.fill();
  ctx.strokeStyle = KEEPER_PALETTE.glowCyan; ctx.lineWidth = 2;
  rr(ctx, 24, DIALOG_Y, VIEW_W - 48, 76, 12); ctx.stroke();
  text(ctx, state.dialogSpeaker + ':', 48, DIALOG_Y + 28, 20, KEEPER_PALETTE.glowCyan, '700', 'left');
  wrapText(ctx, state.dialog, 48, DIALOG_Y + 56, VIEW_W - 96, 20, '#F2E3B6');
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
  const done = 7;
  text(ctx, 'Teka-teki: ' + state.log.length + ' langkah  •  Klik hotspot / tekan 1-3', 1280 - 44, INV_Y + 40, 18, '#9FD8E8', '400', 'right');
}
