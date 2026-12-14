/* Puts matched objects into the village and flies them there. */
window.FS = window.FS || {};
FS.deco = (() => {
  let placed = {}, flights = [];
  const cl = id => document.getElementById('cl-' + id);
  const units = k => FS.state.units[k] || 0;
  const waiting = it => !it.base && (it.area === 'sleigh' ? FS.village.missing('sleigh') : it.table ? FS.village.missing('table') : false);
  const wanted = k => FS.ITEMS[k].base ? +(units(k) > 0) : waiting(FS.ITEMS[k]) ? 0 : Math.ceil(Math.min(1, units(k) / FS.NEED) * FS.ITEMS[k].slots.length - 1e-6);   // the first match already shows something

  // The table shows one big cake as soon as any treat is matched, then a slice for each fifth of the treats completed.
  const TREATS = FS.USEFUL.filter(k => FS.ITEMS[k].table);
  const tableWanted = () => {
    const got = TREATS.reduce((t, k) => t + Math.min(units(k), FS.NEED), 0), all = TREATS.length * FS.NEED;
    return got ? Math.min(FS.TABLE.length, 1 + Math.floor(got / all * (FS.TABLE.length - 1) + 1e-6)) : 0;
  };
  function show(slot, src, cls, animate) {
    const [c, x, y, w, rot, pic] = slot, e = document.createElement('img'), W = c === 'M' ? 10 : 7;
    e.src = pic ? `assets/${pic}.webp` : src;
    e.alt = '';
    e.className = cls;
    e.style.cssText = `left:${x / W}%;top:${y / 10}%;width:${w / W}%;rotate:${rot || 0}deg` + (c === 'M' ? `;z-index:${Math.round(y / 10)}` : '');
    cl(c).append(e);
    if (animate) {
      gsap.from(e, { scale: 0, duration: .55, ease: 'back.out(2.2)' });
      FS.puff(e, 8, 'gold');
      FS.audio.play('place');
    }
  }
  function place(k, i, animate) {
    const it = FS.ITEMS[k];
    if (it.show) return it.show(i, animate);   // e.g. the train draws itself
    show(it.slots[i], it.img ? `assets/${it.img}.webp` : FS.icon(k), 'v area-' + it.area + ' ' + (it.under ? 'z' + (it.under + 1) : 'z4'), animate);
  }
  const ORDER = [...FS.USEFUL].sort((a, b) => !!FS.ITEMS[b].base - !!FS.ITEMS[a].base);   // sleigh and table first
  function sync(animate) {
    for (const k of ORDER) {
      while ((placed[k] || 0) < wanted(k)) { place(k, placed[k] || 0, animate); placed[k] = (placed[k] || 0) + 1; }
    }
    while (!FS.village.missing('table') && (placed.treats || 0) < tableWanted()) {
      const s = FS.TABLE[placed.treats || 0];
      show(s, `assets/${s[4]}.webp`, 'v z4', animate);
      placed.treats = (placed.treats || 0) + 1;
    }
    FS.village.glow();
  }
  function reset() { placed = {}; FS.village.build(); FS.train.build(); sync(false); }

  function targetOf(k) {
    const it = FS.ITEMS[k];
    if (it.target) return it.target();
    if (it.table) {
      return at(FS.TABLE[Math.min(placed.treats || 0, FS.TABLE.length - 1)]);
    }
    return at(it.slots[Math.min(placed[k] || 0, it.slots.length - 1)]);
  }
  function at([c, x, y, w]) {
    const r = cl(c).getBoundingClientRect(), W = c === 'M' ? 1000 : 700;
    return { x: r.left + x / W * r.width, y: r.top + y / 1000 * r.height, w: w / W * r.width };
  }
  function flyOne(k, from, delay, then) {
    const to = targetOf(k), e = document.createElement('img'), s = from.width, d = FS.calm ? .01 : .95;
    e.src = FS.icon(k);
    e.alt = '';
    e.className = 'flyer';
    e.style.cssText = `left:${from.left}px;top:${from.top}px;width:${s}px;height:${s}px`;
    document.body.append(e);
    const p = new Promise(res => {
      const t = gsap.timeline({ delay, onComplete: () => { e.remove(); then(); res(); } });
      t.to(e, { scale: 1.25, duration: d * .18, ease: 'power2.out' })
        .to(e, { x: to.x - from.left - s / 2, duration: d, ease: 'power1.in' }, '>')
        .to(e, { y: to.y - from.top - s / 2, duration: d, ease: 'back.in(1.4)' }, '<')
        .to(e, { scale: Math.max(.25, Math.min(1.2, to.w / s)), rotation: 360, duration: d, ease: 'none' }, '<');
    });
    flights.push(p);
    p.then(() => { flights = flights.filter(x => x !== p); });
  }
  /* n: how much decoration this adds. Counted at once, shown when the objects land. */
  function send(k, rects, n) {
    FS.state.units[k] = Math.min(FS.NEED, units(k) + n);
    if (waiting(FS.ITEMS[k])) FS.ui.toast(FS.ITEMS[k].table ? 'Match a table to bring it to the village!' : 'Match the sleigh to bring it to the village!');
    rects.forEach((r, i) => flyOne(k, r, i * .07, () => sync(true)));
  }
  return { reset, send, sync, settled: async () => { while (flights.length) await Promise.all(flights); } };
})();
