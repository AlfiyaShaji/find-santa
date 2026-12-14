/* Catalogue of every puzzle object: where it goes and where it appears in the village.
   Positions are [cluster, x, y, width, rotation] on a 700 x 1000 drawing area.
   Cluster "L" = tree and sleigh side, "R" = house and dining table side,
   "M" = the middle of the village (1000 x 1000, centred between them; see #cl-M).
   An optional 6th value is a picture for that one spot. */
window.FS = window.FS || {};

FS.AREAS = {
  tree:    { name: 'Tree',    max: 40 },
  sleigh:  { name: 'Sleigh',  max: 25 },
  house:   { name: 'House',   max: 20 },
  village: { name: 'Village', max: 15 }
};

FS.NEED = 8;          // objects needed to complete one decoration type
FS.ROUNDS = 8;        // puzzle rounds of 6 swaps
FS.SWAPS = 6;         // valid swaps in each round
FS.CELLS = 50;
FS.CLEAR = 2;         // door cells cleared by the opening question (each matching swap clears 1 more)

FS.ITEMS = {
  // --- Christmas tree (positions are generated below)
  ball_red:    { name: 'Red bauble',     area: 'tree', tone: 'red', hang: 7, w: 34 },
  ball_gold:   { name: 'Gold bauble',    area: 'tree', hang: 7, w: 34 },
  ball_blue:   { name: 'Blue bauble',    area: 'tree', hang: 7, w: 34 },
  bow:         { name: 'Red ribbon',     area: 'tree', tone: 'red', hang: 5, w: 46 },
  star_gold:   { name: 'Gold star',      area: 'tree', hang: 4, w: 38 },
  cane:        { name: 'Candy cane',     area: 'tree', hang: 5, w: 28 },
  snowflake:   { name: 'Snowflake',      area: 'tree', hang: 5, w: 38 },
  garland:     { name: 'Garland',        area: 'tree', slots: [['L',215,315,160],['L',215,440,250],['L',215,565,335]] },

  // --- Santa's sleigh. The sleigh itself is a puzzle object: it comes to the village when first matched,
  //     and its decorations appear only once it is there (see decorations.js).
  sleigh:      { name: 'Sleigh',         area: 'sleigh', base: true, slots: [0] },
  reindeer:    { name: 'Reindeer',       area: 'sleigh', img: 'scene/deer', slots: [['L',205,862,135],['L',118,876,135],['L',36,890,135]] },
  bell:        { name: 'Jingle bell',    area: 'sleigh', slots: [['L',405,905,44],['L',490,908,44],['L',575,905,44]] },
  sack:        { name: "Santa's sack",   area: 'sleigh', tone: 'red', under: 1, slots: [['L',530,790,120],['L',455,800,100],['L',590,775,100]] },
  hat:         { name: 'Santa hat',      area: 'sleigh', tone: 'red', slots: [['L',318,768,66,-12],['L',652,748,66,10],['L',425,822,54]] },
  parcels:     { name: 'Parcels',        area: 'sleigh', under: 1, slots: [['L',420,800,86],['L',560,770,96],['L',485,760,86]] },
  reins:       { name: 'Harness',        area: 'sleigh', slots: [['L',285,845,110],['L',190,858,110],['L',105,870,110]] },
  holly:       { name: 'Holly',          area: 'sleigh', slots: [['L',400,850,50],['L',560,862,54],['L',635,832,48]] },

  // --- Santa's house
  wreath:      { name: 'Wreath',         area: 'house', slots: [['R',457,465,88],['R',308,432,54],['R',585,434,50]] },
  stocking:    { name: 'Stocking',       area: 'house', tone: 'red', slots: [['R',355,398,42],['R',565,398,42],['R',235,405,42]] },
  candle:      { name: 'Candle',         area: 'house', slots: [['R',308,486,26],['R',585,486,24],['R',179,490,24]] },
  lantern:     { name: 'Lantern',        area: 'house', tone: 'lamp', slots: [['R',378,585,50],['R',540,585,50],['R',262,612,46]] },
  firewood:    { name: 'Firewood',       area: 'house', slots: [['R',62,850,92],['R',150,858,92],['R',104,822,84]] },
  lights:      { name: 'Fairy lights',   area: 'house', slots: [['R',350,290,130,-40],['R',588,288,130,40],['R',460,365,150,0]] },
  doorbells:   { name: 'Door bells',     area: 'house', slots: [['R',457,378,60],['R',250,350,46],['R',655,372,46]] },
  poinsettia:  { name: 'Poinsettia',     area: 'house', tone: 'red', slots: [['R',330,628,48],['R',600,620,50],['R',190,622,46]] },

  // --- Village and Christmas table
  snowman:     { name: 'Snowman',        area: 'village', slots: [['L',560,690,118],['M',150,700,104]] },
  lamp:        { name: 'Street lamp',    area: 'village', tone: 'lamp', slots: [['M',362,760,52],['M',642,760,52],['M',330,930,60]] },   // along the path
  gift:        { name: 'Gift box',       area: 'village', slots: [['L',215,705,124,0,'scene/gifts'],['L',100,700,64],['L',330,700,64]] },
  pine:        { name: 'Little Christmas tree', area: 'village', img: 'scene/xtree', icon: 'xtree', slots: [['M',110,890,140],['M',935,640,118],['M',250,610,104]] },
  train:       { name: 'Toy train',      area: 'village', slots: [0, 1, 2] },   // drawn by train.js: engine, then 2 carriages
  sign:        { name: 'Signboard',      area: 'village', slots: [['R',255,705,96],['L',40,680,72]] },
  arch:        { name: 'Village arch',   area: 'village', slots: [['M',500,575,330,0,'scene/arch']] },
  carousel:    { name: 'Carousel',       area: 'village', slots: [['M',790,560,230,0,'scene/carousel']] },
  pond:        { name: 'Ice pond',       area: 'village', slots: [['M',760,790,290,0,'scene/pond'],['M',905,740,92,0,'scene/deer_stand']] },
  bench:       { name: 'Bench',          area: 'village', slots: [['M',230,835,170,0,'scene/bench'],['M',790,940,160,0,'scene/bench']] },
  table:       { name: 'Christmas table', area: 'village', base: true, slots: [0] },   // the treats wait for it
  // The cake fills the table: one big cake, then 5 cake slices around it (see FS.TABLE)
  cake:        { name: 'Christmas cake', area: 'village', table: true, slots: [] },
};

/* The Christmas table: [cluster, x, y, width, picture]. The big cake comes first. */
FS.TABLE = [
  ['R', 495, 716, 124, 'items/cake'],
  ['R', 372, 752, 50, 'scene/slice'], ['R', 618, 752, 50, 'scene/slice'],
  ['R', 416, 778, 50, 'scene/slice'], ['R', 574, 778, 50, 'scene/slice'], ['R', 495, 786, 50, 'scene/slice']
];

/* The sleigh faces right, towards the village, so its decorations are mirrored and the reindeer lead on the right. */
for (const it of Object.values(FS.ITEMS)) {
  if (it.area === 'sleigh' && !it.base) it.slots = it.slots.map(([c, x, y, w, r]) => [c, 690 - x, y, w, -(r || 0)]);
}
FS.ITEMS.reindeer.img = 'scene/deer_r';
// At most 2 reindeer and 2 harness threads; each thread runs from the sleigh front to its reindeer (drawn in village.js).
FS.ITEMS.reindeer.slots = [['L', 520, 885, 124], ['L', 632, 882, 124]];
FS.REINS = [[398, 852, 535, 880], [398, 846, 647, 877]];   // [from x, from y, to x, to y]
FS.ITEMS.reins.slots = [0, 1];

/* Spread the hanging ornaments evenly over the tree. */
(function hangOnTree() {
  const pts = [], rows = [2, 2, 3, 4, 5, 5, 6, 7, 8];
  rows.forEach((n, k) => {
    const y = 178 + k * 51, half = 178 * (y - 70) / 520;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n * 2 - 1, j = ((k * 7 + i * 13) % 10 - 5);
      pts.push([215 + t * half + j, y + ((k * 3 + i * 5) % 9 - 4) * 2.2]);
    }
  });
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = pts.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pts[i], pts[j]] = [pts[j], pts[i]]; }
  for (const it of Object.values(FS.ITEMS)) {
    if (!it.hang) continue;
    it.slots = pts.splice(0, it.hang).map(([x, y]) => ['L', x, y, it.w]);
  }
  FS.ITEMS.star_gold.slots[3] = ['L', 215, 82, 78];   // the tree topper goes on last
})();

FS.USEFUL = Object.keys(FS.ITEMS).filter(k => FS.ITEMS[k].area);
FS.icon = k => `assets/items/${(FS.ITEMS[k] && FS.ITEMS[k].icon) || k}.webp`;

FS.shuffle = a => {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

/* Every useful object appears at least once, 12 of them twice. Look-alikes are kept apart.
   The sleigh and the table are always in the first round, because their decorations wait for them. */
FS.makePlan = () => {
  const BASES = FS.USEFUL.filter(k => FS.ITEMS[k].base);
  const half = first => {
    for (;;) {
      const a = first ? [...BASES, ...FS.shuffle(FS.USEFUL.filter(k => !FS.ITEMS[k].base))] : FS.shuffle(FS.USEFUL.slice()), rounds = [];
      for (let i = 0; i < 6; i++) rounds.push(a.slice(i * 6, i * 6 + 6));
      const ok = rounds.every(r => {
        const n = {};
        r.forEach(k => { const t = FS.ITEMS[k].tone; if (t) n[t] = (n[t] || 0) + 1; });
        return Object.values(n).every(v => v <= 2);
      });
      if (ok) return rounds;
    }
  };
  return [...half(true), ...half(false).slice(0, FS.ROUNDS - 6)];   // 6 useful objects per round, no fillers
};
