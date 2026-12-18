// ─── Hero lane: Pixel, the robot from After Hours, drives about, stops, waves and says hi ───
// Drawn as pixel art (one sprite cell = S screen pixels) so it sits with the dot-matrix name.
// Wide screens: the lane is a strip beside the text at the bottom of the first screen (CSS makes it absolute); Pixel keeps
// off the text side and now and then drives out past the right edge and back. Narrow screens: a full-width lane under the hero.
// Click it, or the "New" box, to jump to its card in After Hours.
(function () {
  const canvas = document.getElementById('rover-lane');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const root = document.documentElement;
  const still = typeof reduceMotion !== 'undefined' ? reduceMotion : matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, S = 4, raf = 0, last = 0, running = false, side = false;
  const C = {track: '#3b4048', tread: '#6b7380', wheel: '#9aa3b0', deck: '#8e97a5', deckD: '#6c7482', bezel: '#d9dee5',
             screen: '#10151d', eye: '#e8f4ff', arm: '#f2b928', armD: '#c99415'};
  const bot = {x: 0, dir: 1, state: 'drive', t: 0, goal: 0, phase: 0, look: 0, blink: 0, say: '', stops: 0};
  const css = v => getComputedStyle(root).getPropertyValue(v).trim();
  const goTo = () => { if (window.goToProject) window.goToProject('rover'); else location.hash = '#lab'; };

  function resize() {
    const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    if (!r.width) return;
    const wasSide = side;
    side = getComputedStyle(canvas.parentElement).position === 'absolute';
    W = r.width; H = r.height; S = side ? (W < 330 ? 3 : 4) : W < 600 ? 3 : W < 1100 ? 4 : 5;
    canvas.width = Math.round(W * d); canvas.height = Math.round(H * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    if (!bot.x || side !== wasSide) {                                     // first hello within a couple of seconds
      if (side) { bot.x = W * 0.8; bot.dir = -1; bot.goal = W * 0.4; }
      else { bot.x = W * 0.12; bot.dir = 1; bot.goal = W * (0.3 + Math.random() * 0.15); }
      bot.state = 'drive'; bot.say = '';
    }
    if (still) { bot.state = 'greet'; bot.say = 'hi!'; bot.x = W / 2; }
    draw();
  }
  const lo = () => (side ? 18 : 30) * S, hi = () => W - (side ? 18 : 30) * S;
  const pick = () => side ? lo() + Math.random() * (hi() - lo()) : Math.max(lo(), Math.min(hi(), W * (0.2 + Math.random() * 0.6)));

  function step(dt) {
    bot.t += dt; bot.phase += dt;
    bot.blink = Math.max(0, bot.blink - dt);
    if (Math.random() < dt / 3500) bot.blink = 140;
    if (bot.state === 'drive') {
      bot.x += bot.dir * (side ? 0.07 : 0.08) * dt;
      bot.look = 0;
      if (bot.goal > W && bot.x >= bot.goal) { bot.dir = -1; bot.goal = pick(); }   // out past the edge: come back in
      else if ((bot.dir > 0 && bot.x >= bot.goal) || (bot.dir < 0 && bot.x <= bot.goal)) {
        bot.stops++;
        bot.state = bot.stops % 2 === 1 ? 'greet' : 'look'; bot.t = 0;
        bot.say = bot.state === 'greet' ? (bot.stops % 4 === 1 ? 'hi!' : "hi, I'm Pixel") : '';
      }
      if (bot.x > W + 40 * S) { bot.dir = -1; bot.goal = pick(); }
      if (bot.x < -40 * S) { bot.dir = 1; bot.goal = pick(); }
    } else if (bot.state === 'look') {
      bot.look = bot.t < 700 ? -1 : bot.t < 1400 ? 1 : 0;
      if (bot.t > 1900) next();
    } else if (bot.state === 'greet') {
      if (bot.t > 2600) next();
    }
  }
  function next() {
    bot.state = 'drive'; bot.t = 0; bot.say = '';
    if (side) {
      if (Math.random() < 0.25) { bot.dir = 1; bot.goal = W + 24 * S; return; }   // drive out of view on the right
      let g = pick();
      for (let i = 0; i < 6 && Math.abs(g - bot.x) < 12 * S; i++) g = pick();
      bot.goal = g; bot.dir = g >= bot.x ? 1 : -1;
      return;
    }
    if (Math.random() < 0.45) bot.dir *= -1;
    bot.goal = bot.dir > 0 ? Math.min(hi(), bot.x + W * (0.2 + Math.random() * 0.35)) : Math.max(lo(), bot.x - W * (0.2 + Math.random() * 0.35));
    if (Math.abs(bot.goal - bot.x) < 40 * S) bot.dir *= -1, bot.goal = pick();
  }

  // sprite cells are 32 wide x 28 tall; (0, 0) is the top-left of the sprite, facing right
  function sprite(ox, oy, dir) {
    const px = (x, y, w, h, c) => {
      const X = dir > 0 ? x : 32 - x - w;
      ctx.fillStyle = c; ctx.fillRect(ox + X * S, oy + y * S, w * S, h * S);
    };
    const moving = bot.state === 'drive';
    // tracks: a long rounded loop with treads that run while it drives
    px(2, 20, 28, 8, C.track); px(1, 21, 1, 6, C.track); px(30, 21, 1, 6, C.track);
    const shift = moving ? Math.floor(bot.phase / 70) % 3 : 0;
    for (let i = 0; i < 9; i++) { const tx = 3 + i * 3 + (dir > 0 ? shift : 2 - shift); if (tx < 29) { px(tx, 20, 1, 1, C.tread); px(tx, 27, 1, 1, C.tread); } }
    [6, 16, 26].forEach(wx => px(wx - 1, 22, 3, 4, C.wheel));
    // deck
    px(4, 15, 24, 5, C.deck); px(4, 19, 24, 1, C.deckD);
    // the phone, standing at the front, screen toward us
    px(17, 1, 10, 14, C.bezel); px(18, 2, 8, 12, C.screen);
    const eyeH = bot.blink > 0 ? 1 : (bot.state === 'greet' ? 3 : 2);
    const ey = bot.blink > 0 ? 7 : (bot.state === 'greet' ? 5 : 6);
    const lx = bot.look * (dir > 0 ? 1 : -1);
    px(19 + lx, ey, 2, eyeH, C.eye); px(23 + lx, ey, 2, eyeH, C.eye);
    if (bot.state === 'greet') px(21, 11, 2, 1, C.eye);                 // a small smile
    // the arm, at the back: a chunky yellow shoulder on its base disc, the upper arm, and a forearm with a two-claw
    // gripper. Resting, the forearm leans back; greeting, it swings up and waves, the claws opening and closing.
    px(5, 13, 7, 2, C.armD); px(6, 10, 5, 3, C.arm); px(7, 9, 3, 1, C.armD);          // base disc, shoulder
    px(7, 4, 3, 6, C.arm); px(7, 6, 3, 1, C.armD);                                        // upper arm
    const wave = bot.state === 'greet' ? Math.floor(bot.phase / 240) % 2 : -1;
    if (wave === -1) {                                                                     // resting: forearm back
      px(3, 3, 5, 2, C.arm); px(1, 2, 2, 1, C.armD); px(1, 5, 2, 1, C.armD);
    } else if (wave === 0) {                                                               // waving, left
      px(5, 0, 3, 4, C.arm); px(4, -2, 1, 2, C.armD); px(7, -2, 1, 2, C.armD);
    } else {                                                                               // waving, right
      px(9, 0, 3, 4, C.arm); px(9, -2, 1, 2, C.armD); px(12, -2, 1, 2, C.armD);
    }
  }

  function bubble(cx, top, text) {
    const ink = css('--ink') || '#1e1e1e', paper = css('--paper') || '#fefefe';
    ctx.font = (S > 3 ? 24 : 20) + 'px VT323, "JetBrains Mono", monospace';
    const tw = ctx.measureText(text).width, bw = tw + 22, bh = S > 3 ? 30 : 26;
    const bx = Math.max(4, Math.min(W - bw - 4, cx - bw / 2)), by = top - bh - 12;
    ctx.fillStyle = paper; ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = ink; ctx.lineWidth = 1; ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
    ctx.fillStyle = paper; ctx.beginPath(); ctx.moveTo(cx - 6, by + bh - 1); ctx.lineTo(cx, by + bh + 9); ctx.lineTo(cx + 6, by + bh - 1); ctx.fill();
    ctx.strokeStyle = ink; ctx.beginPath(); ctx.moveTo(cx - 6, by + bh); ctx.lineTo(cx, by + bh + 9); ctx.lineTo(cx + 6, by + bh); ctx.stroke();
    ctx.fillStyle = ink; ctx.textBaseline = 'middle'; ctx.fillText(text, bx + 11, by + bh / 2 + 1);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    if (!W) return;
    const ground = H - 6;
    ctx.strokeStyle = css('--rule') || 'rgba(30,30,30,0.22)'; ctx.setLineDash([2, 6]); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, ground + 0.5); ctx.lineTo(W, ground + 0.5); ctx.stroke(); ctx.setLineDash([]);
    const ox = Math.round(bot.x - 16 * S), oy = ground - 28 * S;
    sprite(ox, oy, bot.dir);
    if (bot.say) bubble(bot.x + (bot.dir > 0 ? 6 : -6) * S, oy, bot.say);
  }

  function frame(now) {
    const dt = last ? Math.min(now - last, 50) : 16.7; last = now;
    step(dt); draw();
    if (running) raf = requestAnimationFrame(frame);
  }
  canvas.addEventListener('click', e => {
    const r = canvas.getBoundingClientRect(), x = e.clientX - r.left;
    if (Math.abs(x - bot.x) < 20 * S) goTo();
  });
  canvas.addEventListener('mousemove', e => {
    const r = canvas.getBoundingClientRect(), near = Math.abs(e.clientX - r.left - bot.x) < 20 * S;
    canvas.style.cursor = near ? 'pointer' : 'default';
    if (near && bot.state === 'drive' && !still) { bot.state = 'greet'; bot.t = 0; bot.say = 'hi!'; }
  });
  document.querySelectorAll('[data-go="rover"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); goTo(); }));
  new ResizeObserver(resize).observe(canvas);
  new MutationObserver(() => { if (!running) draw(); }).observe(root, {attributes: true, attributeFilter: ['data-theme']});
  if (still) return;
  new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && !running) { running = true; last = 0; raf = requestAnimationFrame(frame); }
    else if (!e.isIntersecting && running) { running = false; cancelAnimationFrame(raf); }
  })).observe(canvas);
})();
