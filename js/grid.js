/* The puzzle board: drawing, dragging, matching, falling and refilling.
   Special pieces: match 4 makes a Striped piece (clears its row or column when matched),
   match 5 makes a Star piece (swap it with any object to clear every object of that kind). */
window.FS = window.FS || {};
FS.grid = (() => {
  const C = 10;
  let el, g, sp, pieces, types, busy = true, sel = null, finish = null, hintTimer;
  const cell = () => el.clientWidth / C;
  const tween = (els, v) => new Promise(r => els.length ? gsap.to(els, { ...v, onComplete: r }) : r());
  const at = (b, i) => { b.style.left = i % C * 10 + '%'; b.style.top = Math.floor(i / C) * 20 + '%'; };

  function init() {
    el = document.getElementById('board');
    let start = null;
    el.addEventListener('pointerdown', e => {
      const p = e.target.closest('.piece');
      if (!p || busy) return;
      start = { i: pieces.indexOf(p), x: e.clientX, y: e.clientY };
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', e => {
      if (!start || busy) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < cell() * .38) return;
      const i = start.i, j = i + (Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : Math.sign(dy) * C);
      start = null;
      if (j >= 0 && j < FS.CELLS && FS.adjacent(i, j)) { select(null); swap(i, j); }
    });
    el.addEventListener('pointerup', () => { if (start) { tap(start.i); start = null; } });
    el.addEventListener('pointercancel', () => { start = null; });
    // Keyboard: arrows move between objects, Enter or Space selects.
    el.addEventListener('click', e => {
      const p = e.detail === 0 && e.target.closest('.piece');
      if (p) tap(pieces.indexOf(p));
    });
    el.addEventListener('keydown', e => {
      const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -C, ArrowDown: C }[e.key], i = pieces ? pieces.indexOf(document.activeElement) : -1;
      if (!d || i < 0) return;
      e.preventDefault();
      if (i + d >= 0 && i + d < FS.CELLS && FS.adjacent(i, i + d)) pieces[i + d].focus();
    });
  }
  function select(i) {
    if (sel !== null && pieces[sel]) pieces[sel].classList.remove('sel');
    sel = i;
    if (i !== null) { pieces[i].classList.add('sel'); FS.audio.play('pick'); }
  }
  function tap(i) {
    if (busy) return;
    if (sel === null) select(i);
    else if (sel === i) select(null);
    else if (FS.adjacent(sel, i)) { const a = sel; select(null); swap(a, i); }
    else select(i);
  }
  function look(b, k, s) {
    b.className = 'piece' + (s ? ' sp-' + s : '');
    b.setAttribute('aria-label', k === 'star' ? 'Star piece: swap it to clear every object of one kind'
      : FS.ITEMS[k].name + (s ? `, striped: clears its ${s === 'h' ? 'row' : 'column'}` : ''));
    b.innerHTML = k === 'star' ? '<span class="orb"></span>' : `<img src="${FS.icon(k)}" alt="" draggable="false">`;
  }
  function make(k, i, s = null) {
    const b = document.createElement('button');
    b.type = 'button';
    look(b, k, s);
    at(b, i);
    el.append(b);
    return b;
  }
  /* Objects for new pieces: only those the village still needs. Finished ones already on the board stay, but no new
     ones fall in. With fewer than 4 left in this round, other still-needed objects join (then finished ones), so the
     board never runs short of different objects. */
  function pool() {
    const needed = k => (FS.state.units[k] || 0) < FS.NEED, MIN = 4;
    let p = types.filter(needed);
    if (p.length < MIN) p = p.concat(FS.shuffle(FS.USEFUL.filter(k => needed(k) && !p.includes(k))).slice(0, MIN - p.length));
    if (p.length < MIN) p = p.concat(types.filter(k => !p.includes(k)).slice(0, MIN - p.length));
    return p;
  }
  async function deal() {
    el.querySelectorAll('.piece').forEach(p => p.remove());
    // Special pieces left on the board are not lost: each one moves onto a random object of the new board.
    const carry = sp ? sp.filter(Boolean) : [];
    g = FS.newBoard(pool());
    sp = g.map(() => null);
    FS.shuffle(g.map((_, i) => i)).slice(0, carry.length).forEach((i, n) => {
      sp[i] = carry[n];
      if (carry[n] === 'star') g[i] = 'star';
    });
    pieces = g.map((k, i) => make(k, i, sp[i]));
    if (carry.length) FS.ui.toast(carry.length === 1 ? 'Your special piece came with you!' : `Your ${carry.length} special pieces came with you!`);
    await new Promise(r => gsap.from(pieces, { y: -cell() * 5.5, opacity: 0, duration: .5, ease: 'bounce.out', stagger: { each: .012, from: 'end' }, onComplete: r }));
  }
  function arm() {
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => {
      if (busy) return;
      const m = FS.allMoves(g)[0];
      if (m) gsap.fromTo(m.map(i => pieces[i]), { scale: 1 }, { scale: 1.16, duration: .3, yoyo: true, repeat: 3 });
      arm();
    }, 9000);
  }
  async function moveTo(list, dur, ease) {          // list of [piece, newIndex]
    const from = list.map(([p]) => [p.offsetLeft, p.offsetTop]);
    list.forEach(([p, i]) => at(p, i));
    await Promise.all(list.map(([p], n) => new Promise(r =>
      gsap.fromTo(p, { x: from[n][0] - p.offsetLeft, y: from[n][1] - p.offsetTop, scale: 1 }, { x: 0, y: 0, duration: dur, ease, onComplete: r }))));
  }
  async function swap(a, b) {
    if (busy) return;
    busy = true;
    clearTimeout(hintTimer);
    FS.audio.play('swap');
    const flip = () => {
      [g[a], g[b]] = [g[b], g[a]];
      [sp[a], sp[b]] = [sp[b], sp[a]];
      [pieces[a], pieces[b]] = [pieces[b], pieces[a]];
      return moveTo([[pieces[a], a], [pieces[b], b]], .18, 'power2.out');
    };
    await flip();
    if (!FS.findRuns(g).length && g[a] !== 'star' && g[b] !== 'star') {   // no match: swap back, costs nothing
      FS.audio.play('bad');
      await flip();
      busy = false; arm();
      return;
    }
    FS.state.swaps--;
    FS.ui.info();
    await resolve([a, b]);
    // Every matching swap breaks one square of snow on Santa's door.
    if (await FS.door.clear(1)) await FS.ui.santa();
    FS.save();
    if (FS.state.swaps <= 0 || FS.door.cleared() >= FS.CELLS) return end();
    if (!FS.allMoves(g).length) { FS.ui.toast('No moves left. Shuffling!'); await deal(); }
    busy = false; arm();
  }
  /* Cells hit by a special piece, following chains of specials. */
  function blast(dead) {
    let msg = '';
    const queue = [...dead], fired = new Set();
    while (queue.length) {
      const i = queue.pop();
      if (fired.has(i) || !sp[i]) continue;
      fired.add(i);
      let hit;
      if (sp[i] === 'h') { hit = Array.from({ length: C }, (_, x) => Math.floor(i / C) * C + x); msg = 'Striped piece! Row cleared!'; }
      else if (sp[i] === 'v') { hit = Array.from({ length: FS.ROWS }, (_, y) => y * C + i % C); msg = 'Striped piece! Column cleared!'; }
      else {
        const ks = g.filter(k => k !== 'star'), t = ks[Math.floor(Math.random() * ks.length)];
        hit = g.map((k, j) => k === t ? j : -1).filter(j => j >= 0);
        msg = 'Star blast!';
      }
      hit.forEach(j => { if (!dead.has(j)) { dead.add(j); queue.push(j); } });
    }
    return msg;
  }
  async function resolve(pair) {
    for (let combo = 1; ; combo++) {
      const dead = new Set(), born = new Map();
      let msg = '';
      const [a, b] = pair || [];
      if (combo === 1 && pair && (g[a] === 'star' || g[b] === 'star')) {
        const other = g[a] === 'star' ? b : a, star = other === a ? b : a;
        if (g[other] === 'star') { g.forEach((_, i) => dead.add(i)); msg = 'Double star! Whole board cleared!'; }
        else {
          const t = g[other];
          g.forEach((k, i) => { if (k === t) dead.add(i); });
          msg = `Star piece! Every ${FS.ITEMS[t].name.toLowerCase()} cleared!`;
        }
        dead.add(star); sp[star] = null;
      } else {
        const runs = FS.findRuns(g);
        if (!runs.length) return;
        for (const r of runs) {
          r.cells.forEach(i => dead.add(i));
          const n = r.cells.length;
          if (n < 4) continue;
          const pivot = (pair && r.cells.find(i => pair.includes(i))) ?? r.cells[1];   // where the player swapped, else mid-run
          const kind = n >= 5 ? 'star' : r.cells[1] - r.cells[0] === 1 ? 'h' : 'v';
          if (born.get(pivot) !== 'star') born.set(pivot, kind);
          msg = n >= 5 ? 'Match 5! You made a Star piece!' : 'Match 4! You made a Striped piece!';
        }
      }
      msg = blast(dead) || msg;
      born.forEach((_, i) => dead.delete(i));
      if (combo > 1) msg = msg || `Combo x${combo}!`;
      if (msg) FS.ui.toast(msg);

      // Everything cleared counts: useful objects fly to the village, fillers just pop.
      const byType = {};
      dead.forEach(i => { if (g[i] !== 'star') (byType[g[i]] = byType[g[i]] || []).push(i); });
      for (const k in byType) {
        const cells = byType[k], n = cells.length, area = FS.ITEMS[k].area;
        FS.state.score += n * 10 * combo;
        if (area && (FS.state.units[k] || 0) < FS.NEED) FS.deco.send(k, cells.slice(0, 4).map(i => pieces[i].firstChild.getBoundingClientRect()), n);
        else cells.forEach(i => FS.puff(pieces[i], 4));
      }
      born.forEach(kind => { FS.state.score += kind === 'star' ? 150 : 50; });
      FS.audio.play(born.size || dead.size > 5 ? 'big' : 'match', combo);
      FS.ui.info(); FS.ui.meters();
      await tween([...dead].map(i => pieces[i]), { scale: 0, duration: .2, ease: 'power2.in' });
      dead.forEach(i => { pieces[i].remove(); sp[i] = null; });
      born.forEach((kind, i) => {
        sp[i] = kind;
        if (kind === 'star') g[i] = 'star';
        look(pieces[i], g[i], kind);
        gsap.fromTo(pieces[i], { scale: .3 }, { scale: 1, duration: .45, ease: 'back.out(2.5)' });
        FS.puff(pieces[i], 10, 'gold');
      });
      await drop(dead);
      pair = null;
    }
  }
  async function drop(dead) {
    const moves = [], fresh = [], c = cell(), kinds = pool();
    for (let x = 0; x < C; x++) {
      let to = FS.ROWS - 1;
      for (let y = to; y >= 0; y--) {
        const i = y * C + x;
        if (dead.has(i)) continue;
        const j = to-- * C + x;
        if (i !== j) { g[j] = g[i]; sp[j] = sp[i]; pieces[j] = pieces[i]; moves.push([pieces[j], j]); }
      }
      const holes = to + 1;
      for (; to >= 0; to--) {
        const j = to * C + x;
        g[j] = kinds[Math.floor(Math.random() * kinds.length)];
        sp[j] = null;
        pieces[j] = make(g[j], j);
        fresh.push(pieces[j]);
        gsap.set(pieces[j], { y: -c * holes, opacity: 0 });
      }
    }
    await Promise.all([moveTo(moves, .32, 'power2.in'), tween(fresh, { y: 0, opacity: 1, duration: .34, ease: 'power2.in' })]);
  }
  async function end() {
    clearTimeout(hintTimer);
    await FS.deco.settled();
    const r = finish;
    finish = null;
    if (r) r();
  }
  /* Play one round. Resolves when all swaps are used. */
  async function play(list) {
    types = list; busy = true; sel = null;
    await deal();
    if (FS.state.swaps <= 0) return;
    busy = false; arm();
    return new Promise(r => { finish = r; });
  }
  return { init, play, hint: () => FS.allMoves(g)[0], pieces: () => pieces, ready: () => !busy };
})();
