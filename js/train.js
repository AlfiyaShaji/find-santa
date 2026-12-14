/* The village train: matching toy trains builds it (engine, then carriages) and it runs on tracks through the village. */
window.FS = window.FS || {};
FS.train = (() => {
  let el, cars = 0, run, smoke;
  const CAR = `<svg class="car" viewBox="0 0 120 92" aria-hidden="true">
      <path d="M6 22h108v52H6z" fill="#b3172f"/><path d="M6 64h108v10H6z" fill="#7d0c20"/>
      <path d="M2 14q58-14 116 0v10H2z" fill="#eef3ff"/><path d="M2 22h116v4H2z" fill="#c6d3f5"/>
      <g fill="#ffd36b"><rect x="14" y="32" width="18" height="20" rx="3"/><rect x="40" y="32" width="18" height="20" rx="3"/><rect x="66" y="32" width="18" height="20" rx="3"/><rect x="92" y="32" width="14" height="20" rx="3"/></g>
      <path d="M6 58h108" stroke="#f6c453" stroke-width="2"/>
      <g fill="#2a1a12"><circle cx="28" cy="80" r="10"/><circle cx="92" cy="80" r="10"/></g>
      <g fill="#8d8f9c"><circle cx="28" cy="80" r="4"/><circle cx="92" cy="80" r="4"/></g>
      <path d="M114 66h6" stroke="#2a1a12" stroke-width="4"/>
    </svg>`;

  function build() {
    el = document.getElementById('train');
    el.innerHTML = '<img class="engine" src="assets/items/train.webp" alt="">';
    cars = 0;
    el.hidden = true;
  }
  function puff() {
    if (el.hidden || FS.calm || document.hidden) return;
    const e = el.querySelector('.engine').getBoundingClientRect(), s = document.createElement('i');
    s.className = 'smoke';
    s.style.left = e.left + e.width * .2 + 'px';
    s.style.top = e.top + 'px';
    document.body.append(s);
    gsap.fromTo(s, { scale: .4, opacity: .9 }, { y: -50, x: 25, scale: 2.2, opacity: 0, duration: 2.2, ease: 'power1.out', onComplete: () => s.remove() });
  }
  /* Drive from right to left across the screen, again and again. */
  function go() {
    if (run) run.kill();
    if (el.hidden) return;
    const w = el.offsetWidth;
    if (FS.calm) { gsap.set(el, { x: (innerWidth - w) / 2 }); return; }
    run = gsap.fromTo(el, { x: innerWidth + 20 }, { x: -w - 20, duration: (innerWidth + w) / 75, ease: 'none', repeat: -1, repeatDelay: 3 });
    clearInterval(smoke);
    smoke = setInterval(puff, 700);
  }
  /* Stage 0 shows the engine, 1 and 2 add a carriage each. */
  function show(stage, animate) {
    el.hidden = false;
    while (cars < stage) { el.insertAdjacentHTML('beforeend', CAR); cars++; }
    if (animate) {
      FS.audio.play('place');
      const last = el.lastElementChild;
      gsap.from(last, { scale: 0, duration: .5, ease: 'back.out(2)' });
    }
    go();
  }
  /* Where flying trains land: on the train if it is on screen, else the middle of the track. */
  function target() {
    const t = document.getElementById('track').getBoundingClientRect();
    if (!el.hidden) {
      const r = el.getBoundingClientRect(), x = r.left + r.width / 2;
      if (x > 0 && x < innerWidth) return { x, y: r.top + r.height / 2, w: r.height };
    }
    return { x: t.left + t.width / 2, y: t.top - t.height, w: t.height * 2 };
  }
  addEventListener('resize', () => { if (el) go(); });
  return { build, show, target };
})();

FS.ITEMS.train.show = (i, animate) => FS.train.show(i, animate);
FS.ITEMS.train.target = () => FS.train.target();
