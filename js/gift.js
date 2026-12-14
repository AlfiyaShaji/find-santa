/* The ending: Santa opens his door, rides his sleigh around the village, then brings the player a gift. */
window.FS = window.FS || {};
FS.REWARDS = {
  legendary: [['star_gold', 'Golden Star of Christmas'], ['reindeer', 'Captain of the Sleigh'], ['sack', "Santa's Magic Sack"]],
  premium:   [['bell', 'Jingle Bell Badge'], ['train', 'Toy Train Master'], ['wreath', 'Village Designer Wreath']],
  standard:  [['snowman', 'Snowman Friend'], ['lantern', 'Lantern Keeper'], ['stocking', 'Stuffed Stocking']],
  basic:     [['cane', 'Candy Cane Badge'], ['ginger', 'Gingerbread Helper'], ['pinecone', 'Lucky Pine Cone']]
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
  const stage = $('.stage'), who = $('#fin-who'), ride = $('#fin-ride'), rider = $('#fin-rider'), gift = $('#fin-gift');
  const W = stage.clientWidth, H = stage.clientHeight, slow = FS.calm ? 0.05 : 1;
  const to = (t, v) => new Promise(r => gsap.to(t, { ...v, duration: (v.duration || .6) * slow, onComplete: r }));
  const speak = async (t, ms) => { say.textContent = t; say.classList.add('on'); await FS.wait(ms * Math.max(slow, .5)); say.classList.remove('on'); };
  const doors = open => {
    FS.audio.play('door');
    return Promise.all(['.leaf.l', '.leaf.r'].map((l, i) => to(l, { rotationY: open ? (i ? 105 : -105) : 0, transformPerspective: 900, duration: 1, ease: 'power2.inOut' })));
  };
  /* Walk with a little bounce in each step. */
  const walk = async (x, secs) => {
    const bob = gsap.to(santa, { y: -H * .025, rotation: 3, duration: .2, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    await to(who, { x, duration: secs, ease: 'none' });
    bob.kill(); gsap.set(santa, { y: 0, rotation: 0 });
  };
  const doorX = W * .17 - who.offsetWidth / 2;

  // 1. Santa opens the house door (his picture is flipped so he faces the sleigh)
  gsap.set(santa, { scaleX: -1 });
  gsap.set(who, { x: doorX, scale: .82, zIndex: 2 });
  gsap.from(stage, { opacity: 0, y: 40, duration: .6 });
  await FS.wait(700);
  await doors(true);
  FS.audio.play('santa'); FS.confetti(60);
  await speak('Ho ho ho! You found me!', 2200);
  // 2. Santa comes out and starts walking
  gsap.set(who, { zIndex: 6 });
  await to(who, { scale: 1, y: H * .02, duration: .5, ease: 'back.out(1.6)' });
  // 3. Santa walks towards the sleigh
  say.textContent = 'Time to get my sleigh ready!'; say.classList.add('on');
  const seat = rider.getBoundingClientRect(), box = stage.getBoundingClientRect(), me = who.getBoundingClientRect();
  await walk(seat.left - box.left - me.width * .55, 2.2);
  say.classList.remove('on');
  // 4. Santa climbs into the sleigh
  const s2 = seat.height / me.height;
  await to(who, { x: seat.left - box.left + (seat.width - me.width) / 2, y: -(box.bottom - seat.bottom) + H * .02 - me.height * .12, scale: s2, duration: .7, ease: 'back.out(1.2)' });
  // 5. Santa sits inside and gets ready
  gsap.set(who, { opacity: 0 }); gsap.set(rider, { opacity: 1 });
  await to(rider, { y: '6%', duration: .25, yoyo: true, repeat: 1 });
  // 6. Santa waves and moves around: the sleigh flies a loop over the village
  FS.audio.play('santa');
  const wave = gsap.to(rider, { rotation: -8, duration: .3, yoyo: true, repeat: -1, ease: 'sine.inOut', transformOrigin: '50% 90%' });
  await speak('Look how beautiful my village is!', 1600);
  const span = innerWidth;
  await to(ride, { x: span * .7, y: -H * .9, rotation: -8, duration: 1.6, ease: 'power1.in' });
  gsap.set(ride, { x: -span * 1.1, y: -H * 1.2, rotation: 8 });
  FS.confetti(40);
  await to(ride, { x: -span * .2, y: -H * 1.05, rotation: 0, duration: 1.2, ease: 'none' });
  await to(ride, { x: 0, y: 0, duration: 1.4, ease: 'power2.out' });
  wave.kill(); gsap.set(rider, { rotation: 0 });
  // 7. Santa returns with the gift
  gift.src = `assets/scene/gift_${tier.id}.webp`;
  gift.className = 'on ' + tier.id;
  santa.src = 'assets/scene/santa_gift.webp';
  gsap.set(santa, { scaleX: 1 });
  gsap.set(rider, { opacity: 0 });
  gsap.set(who, { opacity: 1, scale: s2, x: seat.left - box.left + (seat.width - me.width) / 2, y: -(box.bottom - seat.bottom) });
  await to(who, { y: H * .02, scale: 1, duration: .6, ease: 'bounce.out' });
  await walk(W * .5 - me.width / 2, 1.2);
  FS.confetti(60); FS.audio.play('gift');
  // 8. Santa hands the gift to you
  await to(who, { scale: 1.35, duration: .8, ease: 'back.out(1.5)' });
  await to(gift, { scale: 1.25, y: '-8%', duration: .4, yoyo: true, repeat: 1 });
  await speak(`Your village scored ${total} out of 100. This gift is for you!`, 2800);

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
  btn.focus({ preventScroll: true });
  btn.onclick = async () => {
    btn.disabled = true;
    await new Promise(r => gsap.to(big, { rotation: 7, duration: .08, yoyo: true, repeat: 11, onComplete: r }));
    gsap.set(big, { rotation: 0 });
    big.src = 'assets/scene/gift_open.webp';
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
