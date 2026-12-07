// keeperScenes.js — data tiap ruangan kuil: nama, tujuan, dan hotspot-nya.
// Setiap scene punya tepat 3 hotspot aktif (plus dekorasi), supaya setiap
// screenshot memenuhi checklist juri: 3 hotspot + dialog + inventory.

export const KEEPER_SCENES = {
  cover: {
    title: 'PENJAGA MERCUSUAR',
    tagline: 'Kuil bawah air • arwah penjaga • satu nama yang hilang',
    objective: 'Baca prasasti. Nyalakan lilin. Kembalikan nama arwah.',
    hotspots: [
      { id: 'prasasti', label: 'Prasasti', x: 110, y: 175, w: 210, h: 340,
        hint: 'Batu bertulis kisah penjaga pertama' },
      { id: 'buku', label: 'Buku Kuno', x: 880, y: 380, w: 150, h: 140,
        hint: 'Catatan penjaga: "Api dulu, baru air surut."' },
      { id: 'lilin', label: 'Lilin', x: 1060, y: 350, w: 120, h: 170,
        hint: 'Lilin perunggu yang belum menyala' },
    ],
  },
  hall: {
    title: 'AULA KUIL',
    tagline: '',
    objective: 'Bunyikan lonceng. Arwah akan menjawab — pilih kata-katamu.',
    hotspots: [
      { id: 'lonceng', label: 'Lonceng', x: 150, y: 160, w: 180, h: 200,
        hint: 'Lonceng tembaga pemanggil arwah' },
      { id: 'pintu', label: 'Pintu Tertutup', x: 520, y: 150, w: 240, h: 370,
        hint: 'Pintu batu ke ruang dalam' },
      { id: 'tuas', label: 'Tuas', x: 990, y: 300, w: 140, h: 220,
        hint: 'Tuas perunggu mekanisme air' },
    ],
  },
  recede: {
    title: 'AULA SURUT',
    tagline: '',
    objective: 'Air surut. Peti terbuka. Ambil kunci batu dan abu persembahan.',
    hotspots: [
      { id: 'puing', label: 'Sisa Puing', x: 150, y: 400, w: 200, h: 120,
        hint: 'Puing patung — ada abu persembahan di sini' },
      { id: 'mekanisme', label: 'Mekanisme Air', x: 520, y: 200, w: 240, h: 320,
        hint: 'Roda gigi kuningan yang kini diam' },
      { id: 'peti', label: 'Peti Terbuka', x: 860, y: 370, w: 250, h: 150,
        hint: 'Peti kayu: kunci batu penjaga' },
    ],
  },
  payoff: {
    title: 'MERCUSUAR MENYALA',
    tagline: '',
    objective: 'Kembalikan nama arwah dengan kunci batu.',
    hotspots: [
      { id: 'kunci', label: 'Kunci Batu', x: 150, y: 350, w: 180, h: 170,
        hint: 'Alas batu tempat kunci dipasang' },
      { id: 'arwah', label: 'Arwah', x: 490, y: 90, w: 300, h: 420,
        hint: 'Arwah Penjaga Mercusuar menunggumu' },
      { id: 'mercusuar', label: 'Mercusuar', x: 950, y: 90, w: 200, h: 430,
        hint: 'Menara yang lampunya padam' },
    ],
  },
};

export function keeperHotspotsFor(state) {
  return KEEPER_SCENES[state.scene].hotspots;
}

// V2: posisi awal penyelam per scene (V1.3, terverifikasi tidak menutupi hotspot).
export const KEEPER_DIVER_HOME = {
  cover: { x: 640, h: 300, face: 'left' },
  hall: { x: 400, h: 270, face: 'right' },
  recede: { x: 403, h: 270, face: 'right' },
  payoff: { x: 382, h: 255, face: 'right' },
};

export function keeperDiverHome(state) {
  return KEEPER_DIVER_HOME[state.scene];
}

export function keeperHotspotAt(state, x, y) {
  const list = keeperHotspotsFor(state);
  for (const h of list) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}
