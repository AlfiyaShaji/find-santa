/* The ending, in the real village: Santa opens his house door, walks to his sleigh, rides around the village, then brings the player a gift. */
window.FS = window.FS || {};
FS.REWARDS = {
  legendary: [['star_gold', 'Golden Star of Christmas'], ['reindeer', 'Captain of the Sleigh'], ['sack', "Santa's Magic Sack"]],
  premium:   [['bell', 'Jingle Bell Badge'], ['train', 'Toy Train Master'], ['wreath', 'Village Designer Wreath']],
  standard:  [['snowman', 'Snowman Friend'], ['lantern', 'Lantern Keeper'], ['stocking', 'Stuffed Stocking']],
  basic:     [['cane', 'Candy Cane Badge'], ['ginger', 'Gingerbread Helper'], ['pine', 'Little Pine Tree']]
};
FS.finale = async () => {
  const $ = s => document.querySelector(s), santa = $('#fin-santa'), say = $('#fin-say');

  const { total, areas } = FS.beauty(), tier = FS.tierFor(total);
  const [icon, reward] = FS.REWARDS[tier.id][Math.floor(Math.random() * 3)];
  const got = FS.load('rewards') || [], best = FS.load('best');
  if (!got.includes(reward)) got.push(reward);
  FS.store('rewards', got);
  FS.store('best', Math.max(best || 0, total));
  FS.drop('save');

  document.body.classList.add('ending');
  $('#finale').hidden = false;
  const who = $('#fin-who'), glow = $('#fin-glow'), gift = $('#fin-gift'), slow = FS.calm ? 0.05 : 1;
  const R = e => e.getBoundingClientRect();
  const to = (t, v) => new Promise(r => gsap.to(t, { ...v, duration: (v.duration || .6) * slow, onComplete: r }));
  const speak = async (t, ms) => { say.textContent = t; say.classList.add('on'); await FS.wait(ms * Math.max(slow, .5)); say.classList.remove('on'); };
  // Santa is drawn at one size (Hs) and scaled; put() places his feet at (cx, by).
  const Hs = Math.min(innerHeight * .5, 420);
  who.style.height = Hs + 'px';
  const put = (cx, by, s) => ({ x: cx - who.offsetWidth / 2, y: by - Hs, scale: s });   // his box is wider while he walks with the sack
  new Image().src = 'assets/scene/santa_walk_l.webp';
  const walk = async (cx, by, s, secs) => {
    // One step = a little hop and a rock from foot to foot, so he really looks like he is walking.
    const step = .18 * Math.max(slow, .3), up = { y: -Hs * .045, duration: step, ease: 'sine.out' }, down = { y: 0, rotation: 0, duration: step, ease: 'sine.in' };
    const bob = gsap.timeline({ repeat: -1 }).to(santa, { ...up, rotation: -3.5 }).to(santa, down).to(santa, { ...up, rotation: 3.5 }).to(santa, down);
    await to(who, { ...put(cx, by, s), duration: secs, ease: 'none' });
    bob.kill(); gsap.set(santa, { y: 0, rotation: 0 });
  };

  if (FS.village.missing('sleigh')) { FS.state.units.sleigh = 1; FS.deco.sync(false); }   // Santa needs his sleigh even if it was never matched
  // 1. Santa opens the door of his house (right side of the village)
  const door = R(document.getElementById('house-snow'));
  Object.assign(glow.style, { left: door.left + 'px', top: door.top + 'px', width: door.width + 'px', height: door.height + 'px' });
  const sDoor = door.height * .92 / Hs;
  gsap.set(who, put(door.left + door.width / 2, door.bottom, sDoor));
  await FS.wait(500);
  FS.audio.play('door');
  await to(glow, { scaleX: 1, opacity: 1, duration: .9, ease: 'power2.out' });
  await to(who, { opacity: 1, duration: .4 });
  FS.audio.play('santa'); FS.confetti(60);
  await speak('Ho ho ho! You found me!', 2200);

  // 2. Santa picks up his sack, comes out of the door and turns towards his sleigh
  const sleigh = document.querySelector('#cl-L .lit-sleigh'), sl = R(sleigh);
  const sNear = sl.height * 1.2 / Hs;
  const feet = door.left + door.width / 2;
  await to(who, { scale: sDoor * .9, duration: .25 });
  santa.src = 'assets/scene/santa_walk_l.webp'; who.classList.add('walking');
  gsap.set(who, put(feet, door.bottom, sDoor * .9));
  await to(who, { scale: sDoor, duration: .25, ease: 'back.out(2)' });
  await walk(feet - door.width * .5, sl.bottom - sl.height * .04, sNear, 1.4);   // down to the front of the village, then along the snow
  gsap.to(glow, { opacity: .6, duration: 1 });

  // 3. Santa walks towards the sleigh (left side of the village)
  say.textContent = 'Time to get my sleigh ready!'; say.classList.add('on');
  const beside = sl.left + sl.width * .75;
  await walk(beside, sl.bottom - sl.height * .04, sNear, 3.4);
  say.classList.remove('on');

  // The sleigh and everything on it become one group that can fly.
  const ride = document.createElement('div');
  ride.id = 'fin-ride';
  const parts = [...document.querySelectorAll('#cl-L .lit-sleigh, #cl-L .area-sleigh')];
  const box = parts.map(R).reduce((u, r) => ({ l: Math.min(u.l, r.left), t: Math.min(u.t, r.top), r: Math.max(u.r, r.right), b: Math.max(u.b, r.bottom) }), { l: 1e9, t: 1e9, r: -1e9, b: -1e9 });
  Object.assign(ride.style, { left: box.l + 'px', top: box.t + 'px', width: box.r - box.l + 'px', height: box.b - box.t + 'px' });
  const seatX = sl.left + sl.width * .42, seatB = sl.top + sl.height * .6, rh = Hs * sNear * .78;
  const rider = document.createElement('img');
  rider.src = 'assets/scene/santa_r.webp'; rider.alt = '';
  Object.assign(rider.style, { left: seatX - box.l - rh * .34 + 'px', top: seatB - box.t - rh + 'px', height: rh + 'px', zIndex: 3, opacity: 0 });
  parts.forEach(p => {
    const r = R(p), c = p.cloneNode(true), z = getComputedStyle(p).zIndex;
    const w = p.offsetWidth || r.width, h = p.offsetHeight || r.height;   // SVGs (the reins) have no offset size
    c.removeAttribute('class');
    if (p.id) c.removeAttribute('id');
    // The copy sits by its centre, so it keeps only its tilt: a shift left over from a fly-in animation would move it twice.
    const cs = getComputedStyle(p), m = new DOMMatrix(cs.transform === 'none' ? undefined : cs.transform);
    const tilt = Math.atan2(m.b, m.a) * 180 / Math.PI + (parseFloat(cs.rotate) || 0);
    Object.assign(c.style, { translate: 'none', rotate: 'none', transform: `rotate(${tilt}deg)` });
    Object.assign(c.style, { left: r.left + r.width / 2 - w / 2 - box.l + 'px', top: r.top + r.height / 2 - h / 2 - box.t + 'px', width: w + 'px', zIndex: z, filter: getComputedStyle(p).filter });
    if (p.tagName === 'svg') { c.style.height = h + 'px'; c.style.position = 'absolute'; }
    if (p === sleigh) ride.append(rider);       // Santa sits just behind the front of the sleigh
    ride.append(c);
  });
  document.getElementById('finale').append(ride);

  // 4. Santa climbs into the sleigh
  await to(who, { ...put(seatX, seatB, rh / Hs), duration: .7, ease: 'back.out(1.3)' });
  parts.forEach(p => { p.style.visibility = 'hidden'; });
  gsap.set(who, { opacity: 0 }); gsap.set(rider, { opacity: 1 });

  // 5. Santa sits inside and gets ready
  await to(rider, { y: rh * .05, duration: .25, yoyo: true, repeat: 1 });

  // 6. Santa waves and goes for a ride around the village
  FS.audio.play('santa');
  const wave = gsap.to(rider, { rotation: -8, duration: .3, yoyo: true, repeat: -1, ease: 'sine.inOut', transformOrigin: '50% 90%' });
  await speak('Look how beautiful my village is!', 1600);
  const VW = innerWidth, VH = innerHeight;
  // The sleigh faces right: fly right over the village, turn above the house, come back and land.
  await to(ride, { x: VW * .25, y: -VH * .3, rotation: -6, duration: 1.3, ease: 'power1.in' });
  FS.confetti(40);
  await to(ride, { x: VW * .58, y: -VH * .5, rotation: 0, duration: 1.8, ease: 'sine.inOut' });
  gsap.set(ride, { scaleX: -1 });                                   // turn round to fly back
  await to(ride, { x: VW * .2, y: -VH * .62, duration: 1.8, ease: 'sine.inOut' });
  // It lands beside the far end of the stone path, by the arch, a little smaller because it is further away.
  // (If the middle of the village is not on screen, it lands back in its own place.)
  const midSq = document.getElementById('cl-M'), MR = R(midSq);
  const onPath = MR.width > 0 && getComputedStyle(midSq).visibility !== 'hidden';
  const P = (x, y) => [MR.left + MR.width * x, MR.top + MR.height * y];   // a point of the middle square, as fractions
  const ls = onPath ? .62 : 1, bw = box.r - box.l, bh = box.b - box.t;
  const [lx, ly] = P(.45, .745);                                       // the deer stop just left of the path's far end
  const land = onPath ? { x: lx - bw * ls / 2 - (box.l + bw / 2), y: ly - bh * ls / 2 - (box.t + bh / 2) } : { x: 0, y: 0 };
  await to(ride, { ...land, scaleX: -ls, scaleY: ls, rotation: 0, duration: 1.5, ease: 'power2.out' });
  gsap.set(ride, { scaleX: ls });
  wave.kill();

  const GIVE = Array.from({ length: 13 }, (_, i) => `assets/scene/give${i + 1}.webp`);
  const FRAMES = [1, 2, 3, 4].map(n => `assets/scene/open${n}.webp`);   // the gift opening
  [...GIVE, ...FRAMES].forEach(f => { const im = new Image(); im.src = f; im.decode().catch(() => {}); });   // ready before they are needed, so nothing lags
  // 7. Santa returns and gives the gift
  gift.src = `assets/scene/gift_${tier.id}.webp`;
  gift.className = 'on ' + tier.id;
  santa.src = 'assets/scene/santa_gift.webp'; who.classList.remove('walking');
  const foot = document.querySelector('.g-foot').offsetHeight, seat = R(rider);
  gsap.set(who, { ...put(seat.left + seat.width * .4, seat.bottom, seat.height / Hs), opacity: 1 });
  gsap.set(rider, { opacity: 0 });
  let endX = VW / 2, endY = VH - foot - 12, endS = sNear * 1.25;
  if (onPath) {
    // He hops out at the far end of the stone path, small in the distance, and walks down it towards you, growing as he comes.
    const [fx, fy] = P(.5, .735), [nx, ny] = P(.5, .975);
    await to(who, { ...put(fx, fy, seat.height / Hs * .95), duration: .6, ease: 'bounce.out' });
    endX = nx; endY = Math.min(ny, VH - foot - 12);
    await walk(endX, endY, endS, 2.6);
  } else {
    await to(who, { ...put(beside, sl.bottom - sl.height * .04, sNear), duration: .6, ease: 'bounce.out' });
    await walk(endX, endY, endS, 1.6);
  }
  FS.confetti(60); FS.audio.play('gift');

  // 8. Santa hands the gift to you: a close-up in 13 pictures, Santa walking up to the player and holding out the gift.
  const movie = document.createElement('div'), A = document.createElement('img'), B = document.createElement('img');
  movie.id = 'fin-movie'; A.alt = 'Santa holds out a gift for you'; B.alt = '';
  movie.append(A, B);
  A.src = GIVE[0]; B.src = GIVE[1]; B.style.opacity = 0;   // an image without a picture would show an outline
  $('#finale').append(movie);
  // He stands on the ground just above the score bar, as tall as the village allows; GSAP centres him and zooms him in.
  const MH = Math.min(VH - foot - 40, (VW - 16) * 536 / 605);
  Object.assign(movie.style, { bottom: foot + 'px', height: MH + 'px' });
  // The close-up starts as big as Santa was on the path (in the first picture he is 343 of 536 high) and grows
  // steadily, picture by picture, to full size on the last one.
  const s0 = Math.min(.9, Math.max(.25, Hs * endS * .95 / (MH * 343 / 536)));
  // In the first two pictures his feet are above the bottom edge (by 124 and 35 of 536): lower him onto the ground.
  const FEET = [124, 35], low = i => gsap.set(movie, { y: (FEET[i] || 0) / 536 * MH * gsap.getProperty(movie, 'scale') });
  gsap.set(movie, { xPercent: -50, scale: s0 }); low(0);
  gsap.to([who, glow], { opacity: 0, duration: .4 });
  say.classList.add('side');
  await to(movie, { opacity: 1, duration: .3 });
  gsap.to(movie, { scale: 1, duration: (330 * (GIVE.length - 1) / 1000 + .2) * slow, ease: 'sine.inOut' });
  let front = A, back = B;
  for (let i = 1; i < GIVE.length; i++) {
    await FS.wait(330 * slow);
    back.src = GIVE[i]; low(i);
    gsap.set(back, { opacity: 0, zIndex: 2 }); gsap.set(front, { zIndex: 1 });
    const fade = i === GIVE.length - 1 ? .4 : .18;
    gsap.to(back, { opacity: 1, duration: fade });
    gsap.to(front, { opacity: 0, duration: fade });            // the pictures have no background, so the old one must go too   // a quick cross-fade keeps his steps smooth; the last, close-up picture fades in gently
    [front, back] = [back, front];
    if (i === 7) say.textContent = `Your village scored ${total} out of 100!`, say.classList.add('on');
    if (i === 9) { FS.audio.play('gift'); FS.confetti(50); }
    if (i === 10) say.textContent = 'This gift is for you!';
  }
  // The player opens the gift by tapping it in Santa's hands (the last picture is 536 x 640; the gift fills
  // 26-75% of its width and 52-95% of its height, and the picture is centred at full height in the wider box).
  await FS.wait(700 * Math.max(slow, .5));
  say.textContent = 'Tap the gift to open it!';
  const tap = document.createElement('button'), r = (536 / 640) / (605 / 536);
  tap.id = 'fin-tap'; tap.type = 'button'; tap.setAttribute('aria-label', 'Open your gift');
  Object.assign(tap.style, { left: ((1 - r) / 2 + .26 * r) * 100 + '%', width: .49 * r * 100 + '%', top: '52%', height: '43%' });
  movie.append(tap);
  tap.focus({ preventScroll: true });
  await new Promise(done => { tap.onclick = done; });
  tap.remove();
  FS.audio.play('pick');
  say.classList.remove('on');
  await to(movie, { opacity: 0, scale: 1.08, duration: .3 });
  movie.remove(); say.classList.remove('side');
  parts.forEach(p => { p.style.visibility = ''; });   // the sleigh goes back to its own place in the village
  ride.remove();

  $('#res-score').textContent = total;
  $('#res-tier').textContent = tier.name + ' gift';
  $('#res-look').textContent = tier.look;
  $('#res-best').textContent = best === null || total > best ? 'New best score!' : `Best score: ${best}`;
  $('#res-bars').innerHTML = Object.keys(FS.AREAS).map(a =>
    `<li><span>${FS.AREAS[a].name}</span><b><i style="width:${Math.round(areas[a] * 100)}%"></i></b><em>${Math.round(areas[a] * 100)}%</em></li>`).join('');
  const big = $('#res-gift'), btn = $('#open-gift');
  big.src = `assets/scene/gift_${tier.id}.webp`;
  $('#res-stage').className = 'res-stage ' + tier.id;
  $('#result').hidden = false;
  gsap.from('#result .card', { y: 60, opacity: 0, duration: .5 });
  btn.hidden = true;   // the gift was already opened by tapping it in Santa's hands
  btn.onclick = async () => {
    btn.disabled = true;
    // The opening, in 4 pictures: the closed gift, the lid lifting, light pouring out, then a burst of sparkles.
    // It starts at once and runs quickly; the pictures were loaded and decoded when the ending began.
    const film = $('#res-film');
    film.src = FRAMES[0]; film.hidden = false; big.hidden = true;
    for (let i = 1; i < FRAMES.length; i++) {
      await FS.wait(300 * slow);
      film.src = FRAMES[i];
      FS.audio.play(i === FRAMES.length - 1 ? 'big' : 'pick');
      gsap.fromTo(film, { scale: 1.04 }, { scale: 1, duration: .25, ease: 'power2.out' });
    }
    FS.audio.play('gift');
    FS.confetti({ legendary: 180, premium: 110, standard: 70, basic: 40 }[tier.id]);
    const p = $('#res-prize');
    p.src = FS.icon(icon);
    p.alt = reward;
    p.hidden = false;
    gsap.fromTo(p, { y: 60, scale: .2, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .9, ease: 'back.out(1.8)' });
    $('#res-tier').textContent = reward;
    $('#res-look').textContent = `You unlocked a ${tier.name.toLowerCase()} reward!`;
    btn.hidden = true;
    $('#play-again').hidden = false;
    $('#see-village').hidden = false;
    $('#see-village').focus({ preventScroll: true });
  };
  FS.wait(250).then(btn.onclick);   // the card slides in and the gift opens straight away
  /* Show the whole finished village, with a small bar to get back to the gift or play again. */
  $('#bar-score').textContent = `${total}/100`;
  $('#bar-text').textContent = `${tier.name} gift: ${reward}`;
  $('#see-village').onclick = () => {
    $('#result').hidden = true;
    $('#finale').hidden = true;
    document.body.classList.add('viewing');
    $('#village-bar').hidden = false;
    FS.fit();
    FS.confetti(80);
    gsap.from('.cluster', { scale: .92, opacity: .4, duration: .8, ease: 'power2.out' });
    $('#bar-gift').focus({ preventScroll: true });
  };
  $('#bar-gift').onclick = () => {
    $('#village-bar').hidden = true;
    document.body.classList.remove('viewing');
    FS.fit();
    $('#result').hidden = false;
  };
};
