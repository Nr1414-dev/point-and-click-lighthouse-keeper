// keeperShots.js — preset deterministik untuk ?shot=, supaya tiap screenshot
// adalah render asli dari kode game pada keadaan yang sama setiap kali.
// cover | play | recede | payoff — sama urutannya dengan shots.json.

import { setKeeperDialog, updateInventoryState } from './keeperState.js';

export function applyKeeperShotPreset(state, shot) {
  state.choices = [];
  state.hovered = null;
  // V2 (Arah 1): tampilkan tombol verb (Use aktif) + status jalan di semua shot.
  // Jalan dibekukan di posisi awal scene (shotMode di main.js) — penyelam tetap
  // di posisi V1.3 yang terverifikasi aman, hanya statusnya yang terlihat.
  state.activeVerb = 'use';
  state.walking = true;
  state.diverX = null;
  state.pendingVerb = null;
  state.pendingHotspot = null;
  if (shot === 'cover') {
    state.walkLabel = 'Prasasti';
    state.scene = 'cover';
    state.readPrasasti = true;
    state.readBukuKuno = true;
    state.hasTorch = true;
    updateInventoryState(state, 'Obor', true);
    updateInventoryState(state, 'Kunci Batu', true);
    state.hasStoneKey = true;
    setKeeperDialog(state, 'Arwah Penjaga',
      'Seratus pasang surut tak ada yang menyapa. Kau menyapa pelan.', []);
  } else if (shot === 'play') {
    state.walkLabel = 'Lonceng';
    state.scene = 'hall';
    state.readPrasasti = true;
    state.readBukuKuno = true;
    state.hasTorch = true;
    state.candleLit = true;
    updateInventoryState(state, 'Obor', true);
    updateInventoryState(state, 'Kunci Batu', true);
    state.hasStoneKey = true;
    setKeeperDialog(state, 'Arwah Penjaga',
      '"Siapa yang membunyikan loncengku... setelah seratus tahun?"', []);
  } else if (shot === 'recede') {
    state.walkLabel = 'Peti Terbuka';
    state.scene = 'recede';
    state.readPrasasti = true;
    state.candleLit = true;
    state.waterDrained = true;
    state.chestOpen = true;
    state.hasStoneKey = true;
    state.hasAsh = true;
    // P1: inventori PERSIS 2 objek — yang baru diambil: Kunci Batu + Abu.
    updateInventoryState(state, 'Kunci Batu', true);
    updateInventoryState(state, 'Abu Persembahan', true);
    setKeeperDialog(state, 'Arwah Penjaga',
      'Airnya surut karena kau tak memaksa. Ambillah yang kusimpan.', []);
  } else if (shot === 'payoff') {
    state.walkLabel = 'Arwah';
    state.scene = 'payoff';
    state.readPrasasti = true;
    state.candleLit = true;
    state.waterDrained = true;
    state.hasStoneKey = true;
    state.nameReturned = true;
    state.helpedKeeper = true;
    state.lighthouseLit = true;
    state.won = true;
    // P1: kunci sudah terpakai di altar — inventori PERSIS 2: Obor + Abu.
    updateInventoryState(state, 'Obor', true);
    updateInventoryState(state, 'Abu Persembahan', true);
    setKeeperDialog(state, 'Wara',
      'Namaku Wara. Kau mengembalikannya.', []);
  }
  return state.scene;
}
