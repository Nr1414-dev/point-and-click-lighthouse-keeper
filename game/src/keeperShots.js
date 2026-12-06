// keeperShots.js — preset deterministik untuk ?shot=, supaya tiap screenshot
// adalah render asli dari kode game pada keadaan yang sama setiap kali.
// cover | play | recede | payoff — sama urutannya dengan shots.json.

import { setKeeperDialog, updateInventoryState } from './keeperState.js';

export function applyKeeperShotPreset(state, shot) {
  state.choices = [];
  state.hovered = null;
  if (shot === 'cover') {
    state.scene = 'cover';
    state.readPrasasti = true;
    state.readBukuKuno = true;
    state.hasTorch = true;
    updateInventoryState(state, 'Obor', true);
    updateInventoryState(state, 'Kunci Batu', true);
    state.hasStoneKey = true;
    setKeeperDialog(state, 'Arwah Penjaga',
      'Seratus pasang surut tak ada yang menyapa. Kau menyapa pelan.\ndan aku akan mengingatnya.', []);
  } else if (shot === 'play') {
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
    state.scene = 'recede';
    state.readPrasasti = true;
    state.candleLit = true;
    state.waterDrained = true;
    state.chestOpen = true;
    state.hasStoneKey = true;
    updateInventoryState(state, 'Obor', true);
    updateInventoryState(state, 'Kunci Batu', true);
    setKeeperDialog(state, 'Narator',
      'Air surut dengan gemuruh! Lantai aula muncul — dan sebuah peti terbuka.', []);
  } else if (shot === 'payoff') {
    state.scene = 'payoff';
    state.readPrasasti = true;
    state.candleLit = true;
    state.waterDrained = true;
    state.hasStoneKey = true;
    state.nameReturned = true;
    state.helpedKeeper = true;
    state.lighthouseLit = true;
    state.won = true;
    updateInventoryState(state, 'Obor', true);
    updateInventoryState(state, 'Kunci Batu', true);
    updateInventoryState(state, 'Abu Persembahan', true);
    setKeeperDialog(state, 'Arwah Penjaga',
      '"Terima kasih telah mengembalikan namaku."', []);
  }
  return state.scene;
}
