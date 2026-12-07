// keeperState.js — satu-satunya tempat kebenaran untuk progres "Penjaga Mercusuar".
// Semua flag memori arwah, isi inventory, dan scene aktif tinggal di sini, supaya
// renderer, dialog, dan puzzle membaca keadaan yang sama dan tidak pernah berdebat.

export const KEEPER_PALETTE = {
  deep: '#1E2229',
  stone: '#3A4454',
  keeperOrange: '#D17A22',
  glowCyan: '#4EE4CB',
  sand: '#C9A86A',
  water: '#1B4F5C',
  lightWater: '#2E7D8C',
  parchment: '#F2E3B6',
};

export function createKeeperState() {
  return {
    scene: 'cover', // cover | hall | recede | payoff
    // Memori arwah: dua boolean sederhana yang mengubah semua dialog sesudahnya.
    metKeeper: false,
    wasRude: false,
    apologised: false,
    helpedKeeper: false,
    // Progres teka-teki, semuanya dari cerita prasasti, bukan tebak-tebakan.
    readPrasasti: false,
    readBukuKuno: false,
    hasTorch: false,
    candleLit: false,
    doorOpen: false,
    bellRung: false,
    waterDrained: false,
    chestOpen: false,
    hasStoneKey: false,
    hasAsh: false,
    nameReturned: false,
    lighthouseLit: false,
    won: false,
    inventory: [], // urutan tampil di strip: ['Obor', 'Kunci Batu', ...]
    dialog: 'Arwah itu terbangun...',
    dialogSpeaker: 'Narator',
    choices: [], // { label, id } — pilihan dialog yang sedang ditawarkan
    hovered: null, // id hotspot yang sedang di-hover
    mouseX: 640, // V1.1: posisi mouse untuk parallax (tengah = 0)
    mouseY: 360,
    selectedItem: null,
    log: [],
    // V2 (Arah 1): verb aktif + jalan. activeVerb: 'look' | 'talk' | 'use'.
    activeVerb: 'use',
    walking: false, // penyelam sedang berjalan ke hotspot
    walkLabel: '', // label hotspot tujuan ("Walking to ...")
    walkTargetX: 0,
    diverX: null, // posisi x penyelam; null = posisi awal scene (V1.3)
    pendingVerb: null, // verb yang dieksekusi saat tiba di hotspot
    pendingHotspot: null, // id hotspot tujuan
    shotMode: false, // true saat ?shot= : jalan dibekukan untuk screenshot
  };
}

export function updateInventoryState(state, item, add) {
  const at = state.inventory.indexOf(item);
  if (add && at === -1) state.inventory.push(item);
  if (!add && at !== -1) state.inventory.splice(at, 1);
  return state.inventory.slice();
}

export function keeperHasItem(state, item) {
  return state.inventory.indexOf(item) !== -1;
}

// Arwah ingat: sopan di awal membuka jalan, kasar menutupnya sampai minta maaf.
export function checkKeeperMemory(state) {
  if (!state.metKeeper) return 'belum-kenal';
  if (state.wasRude && !state.apologised) return 'ditolak-kasar';
  if (state.helpedKeeper) return 'berterima-kasih';
  return 'kenal';
}

// Kepercayaan arwah 0..3: menentukan apakah ia mau menerima namanya kembali.
export function evalSpiritTrustLevel(state) {
  let trust = 0;
  if (state.readPrasasti) trust += 1;
  if (state.candleLit) trust += 1;
  if (state.wasRude && !state.apologised) trust = 0;
  else if (state.apologised) trust += 1;
  return Math.max(0, Math.min(3, trust));
}

export function setKeeperDialog(state, speaker, text, choices) {
  state.dialogSpeaker = speaker;
  state.dialog = text;
  state.choices = choices || [];
  state.log.push(speaker + ': ' + text);
}

export function keeperProgressCount(state) {
  return [
    state.readPrasasti, state.readBukuKuno, state.candleLit,
    state.bellRung, state.waterDrained, state.hasStoneKey, state.nameReturned,
  ].filter(Boolean).length;
}
