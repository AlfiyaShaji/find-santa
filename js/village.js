/* Pop an object into the village. The browser's own animation of the CSS "scale" property is used, because a GSAP
   transform would take over the object's centring and, if the picture has not loaded yet, measure it wrongly. */
FS.pop = (e, ms) => e.animate([{ scale: 0, opacity: 0 }, { scale: 1, opacity: 1 }], { duration: FS.calm ? 1 : ms, easing: 'cubic-bezier(.34, 1.7, .64, 1)' });

/* The village drawing: two clusters placed left and right of the puzzle. */
window.FS = window.FS || {};
FS.village = (() => {
  const mid = (src, x, y, w, z) => `<img class="v" src="assets/scene/${src}.webp" alt="" style="left:${x / 10}%;top:${y / 10}%;width:${w / 10}%;z-index:${z}">`;
  const img = (src, x, y, w, cls) => `<img class="v ${cls}" src="assets/scene/${src}.webp" alt="" style="left:${x / 7}%;top:${y / 10}%;width:${w / 7}%">`;
  // The light string: bulbs along a sagging line between the heads of the first two street lamps.
  function lights() {
    const [x1, x2, y, sag] = [362, 642, 704, 46], cols = ['#ff4d5e', '#ffd24a', '#4ade80', '#5ab4ff', '#ff7ad9'];
    const pt = t => [x1 + (x2 - x1) * t, y + 4 * sag * t * (1 - t)];
    let bulbs = '';
    for (let i = 1; i < 14; i++) {
      const [x, yy] = pt(i / 14), c = cols[i % cols.length];
      bulbs += `<circle cx="${x.toFixed(1)}" cy="${(yy + 5).toFixed(1)}" r="7" fill="${c}" color="${c}" style="animation-delay:-${(i * .37 % 1.6).toFixed(2)}s"/>`;
    }
    return `<svg id="lights" viewBox="0 0 1000 1000" preserveAspectRatio="none"><path d="M${x1} ${y}Q${(x1 + x2) / 2} ${y + 2 * sag} ${x2} ${y}"/>${bulbs}</svg>`;
  }
  function build() {
    // The path through the arch and its snowy bushes are always there; everything else in the middle is won in the puzzle.
    document.getElementById('cl-M').innerHTML = mid('path', 500, 845, 300, 1) + mid('bushes', 340, 900, 130, 90) + mid('bushes', 668, 905, 120, 90) +
      mid('fir', 40, 540, 170, 30) + mid('fir', 975, 520, 150, 30) + mid('fir', 300, 470, 96, 20) + mid('fir', 660, 450, 84, 20) + lights();
    document.getElementById('cl-L').innerHTML =
      img('fir', 655, 520, 150, 'z0') + img('fence', 575, 640, 250, 'z0') + img('tree', 215, 385, 430, 'z1 lit-tree') + img('sleigh_r', 210, 850, 420, 'z3 lit-sleigh pending" id="v-sleigh') +
      `<svg id="reins" class="area-sleigh" viewBox="380 800 300 120" style="left:${380 / 7}%;top:80%;width:${300 / 7}%">${FS.REINS.map(([a, b, c, d]) =>
        `<path d="M${a} ${b}Q${(a + c) / 2} ${Math.max(b, d) + 22} ${c} ${d}"/>`).join('')}</svg>`;
    document.getElementById('cl-R').innerHTML =
      img('fir', 30, 540, 150, 'z0') + img('house', 385, 366, 620, 'z1 lit-house') +
      `<div id="house-snow" style="left:${392 / 7}%;top:41%;width:${130 / 7}%;height:18%"></div>` +
      img('hearth', 104, 755, 185, 'z1 lit-hearth') +
      `<svg id="v-table" class="v z2 pending" style="left:${495 / 7}%;top:84%;width:${410 / 7}%" viewBox="0 0 410 230">
        <path d="M60 70h16v150H60zM334 70h16v150h-16z" fill="#4a2b18"/>
        <path d="M22 60h18v165H22zM370 60h18v165h-18z" fill="#6b4022"/>
        <path d="M50 4h310l48 74H2z" fill="#b3172f"/>
        <path d="M95 4h220l16 74H79z" fill="#f4ecdf"/>
        <path d="M2 78h406v14q-14 22-29 0-14 22-29 0-14 22-29 0-14 22-29 0-14 22-29 0-14 22-29 0-14 22-29 0-14 22-29 0-14 22-29 0-14 22-29 0-14 22-29 0-14 22-29 0-14 22-29 0-14 22-29 0z" fill="#8d1024"/>
      </svg>`;
  }
  /* Colours warm up as each area is finished. */
  function glow() {
    const { areas } = FS.beauty(), st = document.documentElement.style;
    for (const a in areas) st.setProperty('--' + a, areas[a].toFixed(3));
    const lamps = document.querySelectorAll('#cl-M img[src*="items/lamp"]').length;
    document.getElementById('lights')?.classList.toggle('on', lamps >= 2);
    st.setProperty('--fire', Math.min(1, (FS.state.units.firewood || 0) / FS.NEED).toFixed(2));
  }
  /* The sleigh and the table are not in the village at first: each appears with its first matched item. */
  function reveal(id, animate) {
    const e = document.getElementById('v-' + id);
    if (!e || !e.classList.contains('pending')) return;
    e.classList.remove('pending');
    if (animate) { FS.pop(e, 700); FS.puff(e, 14, 'gold'); }
  }
  const missing = id => !!document.querySelector('#v-' + id + '.pending');
  return { build, glow, reveal, missing };
})();

/* The sleigh and the table are puzzle objects too: matching one brings it to the village. */
for (const [k, c, x, y, w] of [['sleigh', 'L', 210, 850, 420], ['table', 'R', 495, 840, 410]]) {
  FS.ITEMS[k].show = (i, animate) => FS.village.reveal(k, animate);
  FS.ITEMS[k].target = () => {
    const r = document.getElementById('cl-' + c).getBoundingClientRect();
    return { x: r.left + x / 700 * r.width, y: r.top + y / 1000 * r.height, w: w / 700 * r.width };
  };
}

/* Harness threads: shown one at a time, drawn from the sleigh to the reindeer. */
FS.ITEMS.reins.show = (i, animate) => {
  const p = document.querySelectorAll('#reins path')[i];
  if (!p) return;
  p.classList.add('on');
  if (animate) {
    const n = p.getTotalLength();
    gsap.fromTo(p, { strokeDasharray: n, strokeDashoffset: n }, { strokeDashoffset: 0, duration: .8, ease: 'power1.out' });
    FS.audio.play('place');
  }
};
FS.ITEMS.reins.target = () => {
  const ps = document.querySelectorAll('#reins path'), p = [...ps].find(x => !x.classList.contains('on')) || ps[ps.length - 1], r = p.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height, w: r.height * 2 };
};
