// keeperDialogue.js — semua kata yang diucapkan di kuil, dan semua pilihan
// yang arwah ingat. Dialog bukan hiasan: pilihan sopan/kasar mengubah flag
// wasRude, dan flag itu mengubah dialog sampai pemain menebusnya.

import {
  checkKeeperMemory, evalSpiritTrustLevel, keeperHasItem,
  setKeeperDialog, updateInventoryState,
} from './keeperState.js';

export function processPrasastiInteraction(state) {
  state.readPrasasti = true;
  setKeeperDialog(state, 'Prasasti',
    '"...penjaga pertama menyalakan lilin, lalu air surut, lalu nama kembali..."',
    [{ label: 'Catat urutan itu', id: 'prasasti-ok' }]);
  return 'prasasti-dibaca';
}

export function processBukuKunoInteraction(state) {
  state.readBukuKuno = true;
  if (!state.hasTorch) {
    state.hasTorch = true;
    updateInventoryState(state, 'Obor', true);
  }
  setKeeperDialog(state, 'Buku Kuno',
    '"Obor penjaga terselip di balik buku ini. Api dulu, baru air surut."',
    [{ label: 'Ambil obornya', id: 'buku-ok' }]);
  return 'buku-dibaca';
}

export function processCandleLighting(state) {
  if (state.candleLit) {
    setKeeperDialog(state, 'Lilin', 'Lilin sudah menyala. Cahayanya menunjuk ke aula.', []);
    return 'lilin-sudah';
  }
  if (!keeperHasItem(state, 'Obor')) {
    setKeeperDialog(state, 'Lilin',
      'Lilin ini butuh api. Obor pasti tersembunyi di ruangan ini...',
      [{ label: 'Cari obor dulu', id: 'lilin-butuh-obor' }]);
    return 'lilin-butuh-obor';
  }
  state.candleLit = true;
  setKeeperDialog(state, 'Lilin',
    'Api menyala! Cahaya cyan merambat ke pintu aula. Jalan terbuka.',
    [{ label: 'Masuk ke aula', id: 'ke-aula' }]);
  return 'lilin-menyala';
}

export function processBellRinging(state) {
  state.bellRung = true;
  state.metKeeper = true;
  setKeeperDialog(state, 'Arwah Penjaga',
    '"Siapa yang membunyikan loncengku... setelah seratus tahun?"',
    [
      { label: '"Maaf membangunkanmu, Penjaga." (sopan)', id: 'sapa-sopan' },
      { label: '"Hei! Kau yang jaga mercusuar ini?" (kasar)', id: 'sapa-kasar' },
    ]);
  return 'lonceng-dibunyikan';
}

export function processKeeperGreetingChoice(state, choiceId) {
  if (choiceId === 'sapa-sopan') {
    state.wasRude = false;
    setKeeperDialog(state, 'Arwah Penjaga',
      '"Sopan... sudah lama tak ada yang menyapaku begitu. Bantu aku, dan kubantu kau."',
      [{ label: 'Tanyakan soal air yang menggenang', id: 'tanya-air' }]);
    return 'sapa-sopan';
  }
  state.wasRude = true;
  setKeeperDialog(state, 'Arwah Penjaga',
    '"KASAR! Pergi! Aku tak bicara dengan orang yang tak tahu sopan santun."',
    [{ label: 'Minta maaf dengan tulus', id: 'minta-maaf' }]);
  return 'sapa-kasar';
}

export function processKeeperApology(state) {
  state.apologised = true;
  setKeeperDialog(state, 'Arwah Penjaga',
    '"...Baiklah. Maafmu kuterima. Tarik tuas itu — air akan surut."',
    [{ label: 'Tarik tuas mekanisme air', id: 'tarik-tuas' }]);
  return 'minta-maaf';
}

export function processWaterDrainLever(state) {
  if (!state.candleLit) {
    setKeeperDialog(state, 'Tuas', 'Tuasnya macet. Mekanisme ini butuh cahaya lilin dulu.', []);
    return 'tuas-macet';
  }
  if (checkKeeperMemory(state) === 'ditolak-kasar') {
    setKeeperDialog(state, 'Arwah Penjaga',
      '"Jangan sentuh tuasku sebelum kau minta maaf."',
      [{ label: 'Minta maaf dengan tulus', id: 'minta-maaf' }]);
    return 'tuas-ditolak';
  }
  state.waterDrained = true;
  state.scene = 'recede';
  setKeeperDialog(state, 'Narator',
    'Air surut dengan gemuruh! Lantai aula muncul — dan sebuah peti terbuka.',
    [{ label: 'Periksa peti itu', id: 'ke-peti' }]);
  return 'air-surut';
}

export function processChestOpening(state) {
  state.chestOpen = true;
  if (!state.hasStoneKey) {
    state.hasStoneKey = true;
    updateInventoryState(state, 'Kunci Batu', true);
  }
  setKeeperDialog(state, 'Peti',
    'Di dalam peti: Kunci Batu penjaga, dan secarik kain bertuliskan nama arwah.',
    [{ label: 'Ambil kunci batu', id: 'peti-ok' }]);
  return 'peti-dibuka';
}

export function processDebrisSearch(state) {
  if (!state.hasAsh) {
    state.hasAsh = true;
    updateInventoryState(state, 'Abu Persembahan', true);
  }
  setKeeperDialog(state, 'Sisa Puing',
    'Di balik puing: Abu Persembahan — sesuai urutan prasasti, abu ditabur terakhir.',
    [{ label: 'Lanjut ke arwah', id: 'ke-arwah' }]);
  return 'abu-ditemukan';
}

// V2 (Arah 1): Look = periksa hotspot — teksnya = hint hotspot yang sudah ada.
export function processKeeperLook(state, hotspot) {
  setKeeperDialog(state, hotspot.label, hotspot.hint, []);
  return 'lihat-' + hotspot.id;
}

// V2 (Arah 1): Talk = bicara ke Wara. Lonceng memanggil arwah; Arwah menjawab
// dengan kalimat yang sudah ada di game; hotspot lain tidak menjawab.
export function processKeeperTalk(state, hotspot) {
  if (hotspot.id === 'lonceng') return processBellRinging(state);
  if (hotspot.id === 'arwah') {
    if (state.nameReturned) {
      setKeeperDialog(state, 'Wara', 'Namaku Wara. Kau mengembalikannya.', []);
      return 'bicara-arwah-menang';
    }
    if (!keeperHasItem(state, 'Kunci Batu')) {
      setKeeperDialog(state, 'Arwah Penjaga',
        '"Namaku terkunci... Kunci Batu penjaga ada di peti aula yang surut."', []);
      return 'bicara-arwah-terkunci';
    }
    setKeeperDialog(state, 'Arwah Penjaga',
      '"Kau membawa kunci itu... Sebut namaku, dan mercusuar menyala."', []);
    return 'bicara-arwah';
  }
  setKeeperDialog(state, 'Narator', 'Tidak ada yang menjawab di sini.', []);
  return 'bicara-tidak-ada';
}

export function processSpiritNaming(state) {
  const trust = evalSpiritTrustLevel(state);
  if (checkKeeperMemory(state) === 'ditolak-kasar') {
    setKeeperDialog(state, 'Arwah Penjaga',
      '"Namaku bukan untuk orang kasar. Minta maaf dulu."',
      [{ label: 'Minta maaf dengan tulus', id: 'minta-maaf' }]);
    return 'nama-ditolak';
  }
  if (!keeperHasItem(state, 'Kunci Batu')) {
    setKeeperDialog(state, 'Arwah Penjaga',
      '"Namaku terkunci... Kunci Batu penjaga ada di peti aula yang surut."',
      [{ label: 'Cari kunci batu dulu', id: 'nama-butuh-kunci' }]);
    return 'nama-butuh-kunci';
  }
  if (trust < 2) {
    setKeeperDialog(state, 'Arwah Penjaga',
      '"Kau belum membaca kisahku. Baca prasasti, nyalakan lilin — baru namaku kembali."',
      []);
    return 'nama-butuh-kepercayaan';
  }
  state.nameReturned = true;
  state.helpedKeeper = true;
  state.lighthouseLit = true;
  state.won = true;
  state.scene = 'payoff';
  setKeeperDialog(state, 'Arwah Penjaga',
    '"Terima kasih telah mengembalikan namaku."',
    [{ label: 'Lihat mercusuar menyala', id: 'menang' }]);
  return 'nama-kembali';
}

// Pilihan dialog yang diklik pemain: arahkan ke handler yang tepat.
export function processKeeperChoice(state, choiceId) {
  switch (choiceId) {
    case 'sapa-sopan': case 'sapa-kasar': return processKeeperGreetingChoice(state, choiceId);
    case 'minta-maaf': return processKeeperApology(state);
    case 'ke-aula': state.scene = 'hall'; setKeeperDialog(state, 'Narator', 'Aula kuil. Lonceng tembaga tergantung di dinding kiri.', []); return 'pindah-aula';
    case 'tarik-tuas': return processWaterDrainLever(state);
    case 'ke-peti': return processChestOpening(state);
    case 'ke-arwah': state.scene = 'payoff'; setKeeperDialog(state, 'Arwah Penjaga', '"Kau membawa kunci itu... Sebut namaku, dan mercusuar menyala."', []); return 'pindah-payoff';
    case 'tanya-air': setKeeperDialog(state, 'Arwah Penjaga', '"Air naik karena lilin padam. Nyalakan lilin, tarik tuas, air surut."', [{ label: 'Tarik tuas mekanisme air', id: 'tarik-tuas' }]); return 'tanya-air';
    case 'prasasti-ok': case 'buku-ok': case 'peti-ok': case 'menang': return choiceId;
    default: state.choices = []; return 'pilihan-selesai';
  }
}
