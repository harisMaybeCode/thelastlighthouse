/* The evening's work. One thing at a time, and each goes better slowly. */
(function () {
  const { TAU, clamp, lerp, smooth } = LH.math, rgb = LH.rgb, mixc = LH.mixc;
  let wall = null, wallKey = '';

  function room(c, L, lx, ly, power, reach, ox, oy) {
    const key = L.W + 'x' + L.H;
    if (key !== wallKey) {
      wallKey = key; const cv = document.createElement('canvas'), r = LH.rng(77), W = Math.ceil(Math.max(L.W, 700)), rows = 2 * Math.max(6, Math.round(L.H / Math.max(34, L.H * .075) / 2)), bh = Math.ceil(L.H / rows); cv.width = W; cv.height = bh * rows; const w = cv.getContext('2d');
      w.fillStyle = '#707076'; w.fillRect(0, 0, W, cv.height);
      const brick = (x, y, bw, cc, seed) => { // most of the wall is plain; a few stones show through, softly
        const q = LH.rng(seed); if (q() > .36) return; w.fillStyle = rgb(mixc([.44, .44, .46], cc, .55)); w.beginPath(); w.roundRect(x + 5, y + 5, bw - 10, bh - 10, bh * .34); w.fill();
      };
      for (let row = 0; row < rows; row++) {
        const sizes = []; let sum = 0; while (sum < W) { const b = bh * r.range(1.4, 2.7); sizes.push(b); sum += b; } let x = r() * W;
        for (const b of sizes) { const bw = b * W / sum, k = r.range(-.07, .07), cc = mixc([.45, .45, .47], k > 0 ? [.74, .69, .62] : [.1, .1, .14], Math.abs(k) * 4), sd = Math.floor(r() * 1e9), x0 = x % W; brick(x0, row * bh, bw, cc, sd); if (x0 + bw > W) brick(x0 - W, row * bh, bw, cc, sd); x += bw; }
      }
      wall = cv;
    }
    const wx = -Math.round((((ox || 0) % wall.width) + wall.width) % wall.width), wy = Math.round((((oy || 0) % wall.height) + wall.height) % wall.height) - wall.height;
    for (let y = wy; y < L.H; y += wall.height) for (let x = wx; x < L.W; x += wall.width) c.drawImage(wall, x, y);
    c.save(); c.globalCompositeOperation = 'multiply';
    const R = Math.max(L.W, L.H) * (reach || .8), g = c.createRadialGradient(lx, ly, 0, lx, ly, R), p = clamp(power, 0, 1.2);
    g.addColorStop(0, rgb([1 * p, .80 * p, .54 * p])); g.addColorStop(.25, rgb([.80 * p, .60 * p, .43 * p])); g.addColorStop(.6, rgb([.26 + .12 * p, .23 + .08 * p, .28])); g.addColorStop(1, rgb([.10, .11, .18]));
    c.fillStyle = g; c.fillRect(0, 0, L.W, L.H); c.restore();
  }
  function glow(c, x, y, R, a, col) {
    col = col || [255, 200, 120]; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 0, x, y, R);
    g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(.3, `rgba(${col},${a * .35})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2); c.restore();
  }
  function flame(c, x, y, h, t, a) {
    c.save(); c.globalAlpha = a; const s = Math.sin(t * 7) * .04 + Math.sin(t * 3.1) * .06;
    [[1, '#e2822e'], [.72, '#ffc569'], [.42, '#fff3cf']].forEach(k => { const H = h * k[0], w = h * .24 * k[0]; c.fillStyle = k[1]; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - w * 1.5, y - H * .25, x - w * .7, y - H * .62, x + s * h, y - H); c.bezierCurveTo(x + w * .8, y - H * .6, x + w * 1.5, y - H * .25, x, y); c.fill(); }); c.restore();
  }
  function motes(c, L, t, x, y, R) { for (let i = 0; i < 26; i++) { const a = i * 2.399 + t * .02, d = R * (.2 + ((i * 37) % 80) / 100), px = x + Math.cos(a) * d + Math.sin(t * .2 + i) * 12, py = y + Math.sin(a * 1.3) * d * .8 + Math.sin(t * .13 + i * 2) * 16; c.fillStyle = `rgba(255,220,165,${.10 + .10 * Math.sin(t * .5 + i)})`; c.beginPath(); c.arc(px, py, 1 + (i % 3) * .5, 0, TAU); c.fill(); } }
  /* The lantern that lights the room, hung where the light comes from. */
  function lantern(c, x, y, s, t) { c.strokeStyle = '#15110e'; c.lineWidth = 3 * s; c.beginPath(); c.moveTo(x - 26 * s, y - 58 * s); c.lineTo(x, y - 58 * s); c.lineTo(x, y - 40 * s); c.stroke(); c.beginPath(); c.arc(x, y - 30 * s, 11 * s, Math.PI, TAU); c.stroke(); c.fillStyle = '#231a13'; c.fillRect(x - 15 * s, y - 29 * s, 30 * s, 6 * s); c.fillRect(x - 15 * s, y + 24 * s, 30 * s, 7 * s); c.fillStyle = 'rgba(255,214,140,.55)'; c.fillRect(x - 12 * s, y - 23 * s, 24 * s, 47 * s); flame(c, x, y + 20 * s, 32 * s, t, .95); c.strokeStyle = '#231a13'; c.lineWidth = 2 * s; [-12, 12].forEach(k => { c.beginPath(); c.moveTo(x + k * s, y - 24 * s); c.lineTo(x + k * s, y + 25 * s); c.stroke(); }); glow(c, x, y, 150 * s, .5); }
  /* A table top across the foot of the picture. */
  function table(c, L, y) { c.fillStyle = '#2b2019'; c.fillRect(0, y, L.W, L.H - y); c.fillStyle = 'rgba(255,205,140,.14)'; c.fillRect(0, y, L.W, 3); c.fillStyle = 'rgba(0,0,0,.22)'; for (let i = 1; i < 4; i++) c.fillRect(0, y + i * (L.H - y) / 3.4, L.W, 2); }
  const brass = (c, x0, y0, x1, y1) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#4b3315'); g.addColorStop(.25, '#b98b45'); g.addColorStop(.42, '#f0cf8d'); g.addColorStop(.6, '#a87a38'); g.addColorStop(1, '#3a2710'); return g; };

  /* Shared: a nudge appears when the player rushes, then goes away. */
  class Chore {
    constructor(o) { this.t = 0; this.done = false; this.finish = 0; this.nudge = ''; this.nt = 0; this.r = LH.rng(o.seed); this.n = o.n; this.quick = o.quick || 1; }
    say(m) { this.nudge = m; this.nt = 3.2; }
    tick(dt, inp) { this.t += dt; this.nt -= dt; if (this.nt < 0) this.nudge = ''; if (this.done) this.finish += dt; else this.update(dt, inp); }
    end() { if (!this.done) { this.done = true; LH.audio.settle(); } }
    slip() { }
  }

  class Stairs extends Chore {
    constructor(o) { super(o); this.sky = o.sky; this.total = Math.round((36 + this.r() * 12) / this.quick); this.i = 0; this.pos = 0; this.last = -9; this.wind = 0; this.title = 'Climb the stairs'; this.hint = 'Press Space, click or tap for each step. Slowly.'; }
    press() {
      if (this.done || this.wind > 0 || this.i >= this.total) return;
      if (this.t - this.last < .55) { this.wind = 2.2; this.say('Out of breath. Stand a moment.'); LH.audio.huff(); return; }
      this.last = this.t; this.i++; LH.audio.step(this.i);
    }
    slip() { this.i = Math.max(0, this.i - 4); }
    update(dt) { this.wind -= dt; if (this.i >= this.total && this.t - this.last > .8) this.end(); }
    /* Where the keeper stands on screen. The view turns with the climb, so this never goes behind anything. */
    keeperAt(L) { const R = Math.min(L.W * .40, L.H * .40), a = Math.PI * .5 + .32; return { R, a, x: L.W / 2 + Math.cos(a) * R * .66, y: L.H * .60 + Math.sin(a) * R * .66 * .30, s: R / 285 }; }
    draw(c, L) {
      this.pos += (this.i - this.pos) * .085;
      const W = L.W, H = L.H, K = this.keeperAt(L), R = K.R, cx = W / 2, rise = H * .046, da = .38, asp = .30, cur = this.pos;
      const Y = i => H * .60 - (i - cur) * rise, A = i => K.a + (i - cur - .5) * da, slide = R * 1.12 * da;
      const s = K.s, kx = K.x, ky = K.y, stride = this.i - cur, bob = Math.abs(Math.sin(stride * Math.PI)) * 5 * s, lampX = kx - 25 * s, lampY = ky - 50 * s - bob;
      room(c, L, lampX, lampY, .95 + .04 * Math.sin(this.t * 6), .72, cur * slide, cur * rise);
      // windows and scratched letters are fixed to the wall and slide by with it
      const onWall = (st, dx, up) => [cx + dx + (st - cur) * slide, Y(st) - up];
      for (let k = -2; k < 9; k++) {
        const w = onWall(this.total - 21 + 4 + (k - 5) * 8, W * .16, H * .16), wx = w[0], wy = w[1], ww = H * .055, wh = H * .13; if (wx < -ww || wx > W + ww || wy < -wh || wy > H + wh) continue;
        c.fillStyle = '#0c0d13'; c.beginPath(); c.roundRect(wx - ww / 2 - 7, wy - wh / 2 - 7, ww + 14, wh + 14, ww); c.fill();
        const g = c.createLinearGradient(0, wy - wh / 2, 0, wy + wh / 2); g.addColorStop(0, '#17243d'); g.addColorStop(.62, '#4a5b7a'); g.addColorStop(.64, '#1b2b40'); g.addColorStop(1, '#101a2a'); c.fillStyle = g; c.beginPath(); c.roundRect(wx - ww / 2, wy - wh / 2, ww, wh, ww * .5); c.fill();
        if (this.sky === 'clear') { c.fillStyle = 'rgba(230,236,255,.8)'; c.beginPath(); c.arc(wx - ww * .15, wy - wh * .25, 1.4, 0, TAU); c.arc(wx + ww * .2, wy - wh * .1, 1, 0, TAU); c.fill(); }
        else { c.save(); c.beginPath(); c.roundRect(wx - ww / 2, wy - wh / 2, ww, wh, ww * .5); c.clip(); c.fillStyle = 'rgba(120,132,155,.30)'; c.fillRect(wx - ww, wy - wh, ww * 2, wh * 2); for (let i = 0; i < 12; i++) { const qx = wx - ww / 2 + ((i * 47) % 100) / 100 * ww, q = (i * .137 + this.t * (this.sky === 'rain' ? .5 : .08)) % 1, qy = wy - wh / 2 + q * wh; if (this.sky === 'rain') { c.strokeStyle = 'rgba(200,216,238,.45)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(qx, qy); c.lineTo(qx - 1, qy + H * .016); c.stroke(); } else { c.fillStyle = 'rgba(236,242,252,.85)'; c.beginPath(); c.arc(qx + Math.sin(this.t + i) * 3, qy, H * .0021, 0, TAU); c.fill(); } } c.restore(); }
      }
      if (this.n >= 12 && this.n !== 15) { // scratched by a knife beside the ninety-first stair: a dark cut with a lit lower edge
        const q = onWall(this.total - 21, W * .16, H * .13), u = H * .042; c.save(); c.translate(q[0], q[1]); c.rotate(-.05); c.lineCap = 'round'; const cut = () => { c.beginPath(); [[-1.02, .52, -.66, -.55], [-.64, -.52, -.34, .55], [-.90, .16, -.44, .10], [.22, -.50, .26, .56], [.86, -.56, .82, .50], [.24, .04, .85, -.04]].forEach(l => { c.moveTo(l[0] * u, l[1] * u); c.lineTo(l[2] * u, l[3] * u); }); c.moveTo(-.10 * u, .52 * u); c.lineTo(-.08 * u, .54 * u); c.moveTo(1.08 * u, .48 * u); c.lineTo(1.10 * u, .50 * u); c.stroke(); }; c.translate(1.2, 1.8); c.strokeStyle = 'rgba(255,226,176,.50)'; c.lineWidth = H * .0042; cut(); c.translate(-1.2, -1.8); c.strokeStyle = 'rgba(18,12,10,.88)'; c.lineWidth = H * .0046; cut(); c.restore(); }
      const kz = Math.sin(K.a), lit = (x, y, z) => { const dx = x - lampX, dy = y - lampY, dz = (z - kz) * R; return Math.exp(-Math.sqrt(dx * dx + dy * dy + dz * dz) / (H * .34)); };
      /* A step with a round edge, soft corners and a gentle roll of light. */
      const step = i => {
        const a0 = A(i), a1 = A(i + 1), y = Y(i), am = (a0 + a1) / 2, r0 = R * .13, th = rise * .98, X = (r, a) => cx + Math.cos(a) * r, Z = (a, r, yy) => yy + Math.sin(a) * r * asp, l = lit(cx + Math.cos(am) * R * .6, y, Math.sin(am));
        const top = mixc([.085, .09, .14], [.93, .72, .49], clamp(l * 1.05, 0, 1)), side = mixc([.045, .05, .09], [.55, .37, .25], clamp(l * .95, 0, 1)), arc = (yy, back) => { for (let k = 0; k <= 8; k++) { const a = back ? lerp(a1, a0, k / 8) : lerp(a0, a1, k / 8); c.lineTo(X(R, a), Z(a, R, yy)); } };
        c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = rise * .34; const blob = (col, f) => { c.beginPath(); f(); c.closePath(); c.fillStyle = c.strokeStyle = col; c.fill(); c.stroke(); };
        if (Math.sin(am) > .02) blob(rgb(side), () => { arc(y + rise * .1); arc(y + th, true); });
        if (Math.cos(a0) < 0) blob(rgb(mixc(side, [0, 0, 0], .13)), () => { c.moveTo(X(r0, a0), Z(a0, r0, y + rise * .1)); c.lineTo(X(R, a0), Z(a0, R, y + rise * .1)); c.lineTo(X(R, a0), Z(a0, R, y + th)); c.lineTo(X(r0, a0), Z(a0, r0, y + th)); });
        const g = c.createLinearGradient(X(R, a0), Z(a0, R, y), X(R, a1), Z(a1, R, y)); g.addColorStop(0, rgb(mixc(top, [1, .92, .76], .12 * l))); g.addColorStop(1, rgb(mixc(top, side, .28))); blob(g, () => { c.moveTo(X(r0, a0), Z(a0, r0, y)); arc(y); c.lineTo(X(r0, a1), Z(a1, r0, y)); });
      };
      // far to near, as seen from slightly above
      const all = []; for (let i = Math.floor(cur) - 14; i <= Math.floor(cur) + 17; i++) all.push([i, Math.sin(A(i + .5)) * R * .95 + i * rise * asp]); all.sort((a, b) => a[1] - b[1]);
      for (const q of all) if (Math.sin(A(q[0] + .5)) < 0) step(q[0]);
      const cr = R * .135, cg = c.createLinearGradient(cx - cr, 0, cx + cr, 0); cg.addColorStop(0, rgb([.40, .29, .20])); cg.addColorStop(.35, rgb([.44, .32, .23])); cg.addColorStop(1, rgb([.09, .08, .11])); c.fillStyle = cg; c.fillRect(cx - cr, 0, cr * 2, H);
      const fd = c.createLinearGradient(0, 0, 0, H); fd.addColorStop(0, 'rgba(5,6,14,.92)'); fd.addColorStop(.45, 'rgba(5,6,14,.05)'); fd.addColorStop(.7, 'rgba(5,6,14,.1)'); fd.addColorStop(1, 'rgba(5,6,14,.92)'); c.fillStyle = fd; c.fillRect(cx - cr, 0, cr * 2, H);
      for (const q of all) if (Math.sin(A(q[0] + .5)) >= 0) step(q[0]);
      if (!this.hideKeeper) { // always last: nothing on the stairs may cover them
        glow(c, lampX, lampY, R * .9, .30); c.save(); c.translate(kx, ky - bob); c.scale(-s, s);
        const leg = Math.sin(stride * Math.PI) * 9; c.fillStyle = '#0b0e16'; c.fillRect(-11 - leg * .6, -14, 9, 17); c.fillRect(2 + leg, -14 - Math.abs(leg) * .5, 9, 17);
        c.fillStyle = '#10141f'; c.beginPath(); c.moveTo(-19, -4); c.quadraticCurveTo(-25, -50, -13, -86); c.quadraticCurveTo(0, -96, 13, -86); c.quadraticCurveTo(24, -50, 19, -4); c.closePath(); c.fill();
        c.fillStyle = '#1c2231'; c.beginPath(); c.moveTo(4, -84); c.quadraticCurveTo(20, -50, 15, -5); c.lineTo(6, -5); c.quadraticCurveTo(10, -44, 0, -84); c.fill();
        c.fillStyle = '#c79a77'; c.beginPath(); c.arc(1, -102, 10.5, 0, TAU); c.fill(); c.fillStyle = '#131824'; c.beginPath(); c.arc(0, -106, 11.5, Math.PI, TAU); c.lineTo(17, -104); c.lineTo(-11, -103); c.fill(); c.fillStyle = '#8f8573'; c.fillRect(-14, -93, 27, 8); c.restore();
        c.strokeStyle = '#10141f'; c.lineWidth = 7 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(kx - 6 * s, ky - bob - 74 * s); c.lineTo(lampX, lampY - 15 * s); c.stroke();
        c.fillStyle = '#2b2117'; c.fillRect(lampX - 8 * s, lampY - 14 * s, 16 * s, 4 * s); c.fillRect(lampX - 8 * s, lampY + 10 * s, 16 * s, 4 * s); c.fillStyle = '#ffe2a6'; c.fillRect(lampX - 6 * s, lampY - 10 * s, 12 * s, 20 * s); glow(c, lampX, lampY, 62 * s, .85);
      }
      const v = c.createLinearGradient(0, 0, 0, H); v.addColorStop(0, 'rgba(5,6,14,.85)'); v.addColorStop(.3, 'rgba(5,6,14,0)'); v.addColorStop(.74, 'rgba(5,6,14,0)'); v.addColorStop(1, 'rgba(5,6,14,.92)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
    }
  }

  class Wick extends Chore {
    constructor(o) { super(o); this.title = 'Trim the wick'; this.hint = 'Move the scissors slowly along the burnt edge.'; this.N = 90; this.passes = Math.max(1, Math.round((4 + (this.r() > .5 ? 1 : 0)) / this.quick)); this.cut = new Array(this.N).fill(0); this.pass = 0; this.jag = this.cut.map(() => this.r()); this.bits = []; this.lastK = null; this.acc = 0; this.light = 0; }
    geo(L) { const w = Math.min(L.W * .62, L.H * .72); return { w, x0: L.W / 2 - w / 2, y: L.H * .44, layer: L.H * .028 }; }
    update(dt, inp) {
      const G = this.geo(LH.lay), k = (inp.x - G.x0) / G.w * this.N, topY = G.y - (this.passes - this.pass) * G.layer, near = Math.abs(inp.y - topY) < LH.lay.H * .13; if (inp.jump) this.lastK = null;
      if (this.lastK != null && near) {
        if (inp.speed > (LH.lay.tall ? .5 : .32)) { if (this.nt <= 0 && k > 0 && k < this.N) this.say('Slower.'); }
        else { const a = Math.floor(Math.min(k, this.lastK)), b = Math.ceil(Math.max(k, this.lastK)); for (let i = Math.max(0, a); i <= Math.min(this.N - 1, b); i++) if (this.cut[i] === this.pass) { this.cut[i]++; this.acc++; if (this.acc % 7 === 0) LH.audio.snip(); if (this.r() > .6) this.bits.push({ x: G.x0 + i / this.N * G.w, y: topY, vx: (this.r() - .5) * 26, vy: -8, a: 1 }); } }
      }
      this.lastK = k;
      if (this.cut.filter(v => v > this.pass).length > this.N * .97) { this.cut.fill(this.pass + 1); this.pass++; if (this.pass >= this.passes) this.end(); else LH.audio.chime(this.pass, .03); }
    }
    draw(c, L, inp) {
      const G = this.geo(L), t = this.t; if (this.done) this.light = Math.min(1, this.light + .012);
      room(c, L, L.W / 2, G.y - L.H * .06, .72 + .33 * this.light, .75);
      const bot = G.y + L.H * .16, bw = G.w * .60; table(c, L, L.H * .81);
      c.fillStyle = brass(c, L.W / 2 - bw, 0, L.W / 2 + bw, 0); c.beginPath(); c.moveTo(L.W / 2 - bw, bot); c.lineTo(L.W / 2 + bw, bot); c.lineTo(L.W / 2 + bw * 1.16, L.H * .78); c.quadraticCurveTo(L.W / 2, L.H * .84, L.W / 2 - bw * 1.16, L.H * .78); c.fill();
      c.fillStyle = brass(c, L.W / 2 - bw * 1.3, 0, L.W / 2 + bw * 1.3, 0); c.beginPath(); c.roundRect(L.W / 2 - bw * 1.2, L.H * .775, bw * 2.4, L.H * .05, 12); c.fill(); c.fillStyle = 'rgba(20,10,0,.55)'; for (let i = 0; i < 23; i++) { c.beginPath(); c.arc(L.W / 2 - bw + (i + .5) * bw * 2 / 23, bot + L.H * .035, L.H * .0055, 0, TAU); c.fill(); }
      // wick cloth
      const hAt = i => (this.passes - this.cut[i]) * G.layer + (this.cut[i] < this.passes ? this.jag[i] * G.layer * .7 : 0);
      c.fillStyle = '#d9c8a6'; c.beginPath(); c.moveTo(G.x0, bot + 6); for (let i = 0; i < this.N; i++) c.lineTo(G.x0 + (i + .5) / this.N * G.w, G.y - Math.min(hAt(i), 2)); c.lineTo(G.x0 + G.w, bot + 6); c.fill();
      c.strokeStyle = 'rgba(110,84,52,.35)'; c.lineWidth = 1; for (let i = 0; i < this.N; i += 2) { const x = G.x0 + (i + .5) / this.N * G.w; c.beginPath(); c.moveTo(x, G.y); c.lineTo(x, bot + 4); c.stroke(); } for (let y = G.y + 6; y < bot; y += 7) { c.beginPath(); c.moveTo(G.x0, y); c.lineTo(G.x0 + G.w, y); c.stroke(); }
      const sd = c.createLinearGradient(0, G.y, 0, bot); sd.addColorStop(0, 'rgba(40,20,5,.30)'); sd.addColorStop(.3, 'rgba(40,20,5,.03)'); sd.addColorStop(1, 'rgba(30,14,0,.6)'); c.fillStyle = sd; c.fillRect(G.x0, G.y, G.w, bot - G.y + 6);
      for (let i = 0; i < this.N; i++) { const h = hAt(i); if (h < 1) continue; const x = G.x0 + i / this.N * G.w; c.fillStyle = i % 3 ? '#15110f' : '#241a15'; c.fillRect(x, G.y - h, G.w / this.N + .8, h + 2); if (this.jag[i] > .8) { c.fillStyle = 'rgba(210,90,30,.5)'; c.fillRect(x, G.y - h, 2, 2); } }
      c.fillStyle = '#6e4a2a'; c.globalAlpha = .55; c.fillRect(G.x0, G.y, G.w, 4); c.globalAlpha = 1;
      if (this.light > 0) for (let i = 0; i < 13; i++) { const k = i / 12, a = clamp(this.light * 2.2 - Math.abs(k - .5) * 1.6, 0, 1); flame(c, G.x0 + k * G.w, G.y + 2, L.H * (.11 + .05 * Math.sin(k * Math.PI)), t + i * 1.7, a * .8); } if (this.light) glow(c, L.W / 2, G.y - 30, L.H * .7, .4 * this.light);
      for (const b of this.bits) { b.vy += 2.2; b.x += b.vx / 60; b.y += b.vy / 60; b.a -= .008; if (b.a > 0) { c.fillStyle = `rgba(16,12,10,${b.a})`; c.fillRect(b.x, b.y, 4, 3); } }
      if (!this.done) { const s = L.H / 900, open = .07 + .09 * Math.abs(Math.sin(this.acc * .45)), vx = inp.x - (this.sx == null ? inp.x : this.sx); this.sx = inp.x; if (Math.abs(vx) > .4) this.want = vx > 0 ? -1 : 1; this.face = (this.face || -1) + ((this.want || -1) - (this.face || -1)) * .12; const f = Math.abs(this.face) < .12 ? (this.want < 0 ? -.12 : .12) : this.face; c.save(); c.translate(inp.x, inp.y); c.scale(f, 1); c.translate(52 * s, -9 * s); c.rotate(-.17); for (const d of [-1, 1]) { c.save(); c.rotate(d * open); c.fillStyle = brass(c, -8 * s, 0, 8 * s, 0); c.fillStyle = '#b9bfca'; c.beginPath(); c.moveTo(0, -5 * s); c.lineTo(-96 * s, d * 1.5 * s); c.lineTo(0, 6 * s); c.fill(); c.strokeStyle = '#8f7040'; c.lineWidth = 7 * s; c.beginPath(); c.moveTo(0, 0); c.lineTo(64 * s, d * 7 * s); c.stroke(); c.beginPath(); c.ellipse(88 * s, d * 13 * s, 25 * s, 16 * s, 0, 0, TAU); c.stroke(); c.restore(); } c.fillStyle = '#d9b978'; c.beginPath(); c.arc(0, 0, 5 * s, 0, TAU); c.fill(); c.restore(); }
      motes(c, L, t, L.W / 2, L.H * .4, L.H * .5);
    }
  }

  class Clock extends Chore {
    constructor(o) { super(o); this.dir = this.r() > .5 ? 1 : -1; this.title = 'Wind the clockwork'; this.hint = `Slow circles, ${this.dir > 0 ? 'clockwise' : 'anticlockwise'}.`; this.goal = (10 + this.r() * 4) / this.quick * TAU; this.a = -1; this.turn = 0; this.prev = null; this.tooth = 0; this.v = 0; }
    geo(L) { const tall = L.W < L.H * .8; return { x: L.W * (tall ? .54 : .5), y: L.H * (tall ? .52 : .575), r: Math.min(L.W * .8, L.H) * (tall ? .21 : .19) }; }
    slip() { this.turn = Math.max(0, this.turn - 4); }
    update(dt, inp) {
      const G = this.geo(LH.lay); let d = 0; if (inp.jump) this.prev = null;
      if (inp.space || inp.keyTurn) { d = this.dir * dt * 2.2; this.prev = null; }
      else { const dx = inp.x - G.x, dy = inp.y - G.y; if (Math.hypot(dx, dy) > G.r * .3) { const an = Math.atan2(dy, dx); if (this.prev != null) { d = an - this.prev; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; } this.prev = an; } else this.prev = null; }
      const v = d / Math.max(dt, .001); this.v += (v - this.v) * Math.min(1, dt * 5);
      if (Math.abs(this.v) > 6.4) { if (this.nt <= 0) { this.say('Slower.'); LH.audio.clunk(); } return; }
      if (d * this.dir > 0) { this.turn += Math.abs(d); this.a += d; const k = Math.floor(this.turn / (TAU / 14)); if (k !== this.tooth) { this.tooth = k; LH.audio.click(k % 14 === 0); } }
      if (this.turn >= this.goal) { LH.audio.clunk(); this.end(); }
    }
    gear(c, x, y, r, n, a, fill) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); for (let i = 0; i < n; i++) { const s = TAU / n, q = i * s; c.arc(0, 0, r, q, q + s * .42); c.arc(0, 0, r * (1 + 2.6 / n), q + s * .52, q + s * .90); } c.closePath(); const h = r * .74; c.moveTo(h, 0); c.arc(0, 0, h, 0, TAU, true); c.fillStyle = fill; c.fill('evenodd'); c.lineWidth = r * .11; c.strokeStyle = fill; for (let i = 0; i < 5; i++) { const q = i * TAU / 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(q) * h, Math.sin(q) * h); c.stroke(); } c.beginPath(); c.arc(0, 0, r * .18, 0, TAU); c.fill(); c.restore(); }
    draw(c, L) {
      const G = this.geo(L), p = clamp(this.turn / this.goal, 0, 1), t = this.t; const lpx = Math.max(34, G.x - G.r * 2.3 - L.W * .09), lpy = L.H * .30; room(c, L, lpx, lpy, .86 + .02 * Math.sin(t * 5), .85); lantern(c, lpx, lpy, L.H / 900 * (L.tall ? .8 : 1.15), t);
      const g1 = brass(c, -G.r * 1.6, -G.r, G.r * 1.6, G.r), run = this.done ? this.finish * .5 : 0;
      c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 26; c.shadowOffsetY = 14;
      c.fillStyle = '#231b16'; c.beginPath(); c.roundRect(G.x - G.r * 2.3, G.y - G.r * 1.75, G.r * 4.0, G.r * 3.45, 16); c.fill(); c.restore();
      c.strokeStyle = 'rgba(222,178,104,.28)'; c.lineWidth = 2; c.beginPath(); c.roundRect(G.x - G.r * 2.22, G.y - G.r * 1.67, G.r * 3.84, G.r * 3.29, 12); c.stroke();
      const a = this.a + run, s1 = TAU / 36, mesh = (th, n, fill) => { // a small wheel whose teeth sit in the gaps of the big one
        const pitch = n * 1.036 / 36, d = (1.036 + pitch) * G.r, s2 = TAU / n; this.gear(c, G.x + Math.cos(th) * d, G.y + Math.sin(th) * d, (pitch - .036) * G.r, n, th + Math.PI - s2 * (.92 - (th - a) / s1), fill); };
      mesh(-2.73, 22, g1); mesh(2.55, 18, brass(c, -G.r, G.r, G.r, -G.r)); mesh(-.82, 14, g1); this.gear(c, G.x, G.y, G.r * 1.0, 36, a, g1);
      // weight on its chain
      const wx = G.x + G.r * (L.W < L.H * .8 ? 1.98 : 2.2), wy = lerp(L.H * .86, G.y - G.r * 1.0, p); c.strokeStyle = '#8f7b58'; c.lineWidth = 3; c.setLineDash([7, 4]); c.beginPath(); c.moveTo(wx, 0); c.lineTo(wx, wy); c.stroke(); c.setLineDash([]); const wW = G.r * .30; c.fillStyle = brass(c, wx - wW, 0, wx + wW, 0); c.beginPath(); c.roundRect(wx - wW * .7, wy, wW * 1.4, G.r * .72, 8); c.fill(); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(wx - wW * .7, wy + G.r * .16, wW * 1.4, 3); c.fillRect(wx - wW * .7, wy + G.r * .54, wW * 1.4, 3);
      // crank
      const hx = G.x + Math.cos(this.a) * G.r * 1.18, hy = G.y + Math.sin(this.a) * G.r * 1.18; c.lineCap = 'round'; c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 14; c.shadowOffsetY = 9; c.strokeStyle = '#59616e'; c.lineWidth = G.r * .15; c.beginPath(); c.moveTo(G.x, G.y); c.lineTo(hx, hy); c.stroke(); c.restore(); c.strokeStyle = 'rgba(214,224,240,.45)'; c.lineWidth = G.r * .035; c.beginPath(); c.moveTo(G.x, G.y - 3); c.lineTo(hx, hy - 3); c.stroke(); c.fillStyle = '#7b4a28'; c.beginPath(); c.arc(hx, hy, G.r * .165, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,220,170,.35)'; c.beginPath(); c.arc(hx - G.r * .04, hy - G.r * .05, G.r * .07, 0, TAU); c.fill(); c.fillStyle = '#d9b978'; c.beginPath(); c.arc(G.x, G.y, G.r * .11, 0, TAU); c.fill();
      motes(c, L, t, L.W * .4, L.H * .35, L.H * .5);
    }
  }

  class Lens extends Chore {
    constructor(o) { super(o); this.title = 'Polish the lens'; this.hint = 'Long, slow strokes.'; this.M = 26; this.grid = new Float32Array(this.M * this.M); this.r1 = []; this.clear = 0; this.last = null; this.key = ''; }
    geo(L) { return { x: L.W / 2, y: L.H * .54, r: Math.min(L.W * .42, L.H * .315) }; }
    make(L) { const G = this.geo(L), s = Math.ceil(G.r * 2), cv = document.createElement('canvas'); cv.width = cv.height = s; const c = cv.getContext('2d'), r = LH.rng(9 + this.n); c.beginPath(); c.arc(s / 2, s / 2, s / 2, 0, TAU); c.clip(); c.fillStyle = 'rgba(122,124,128,.90)'; c.fillRect(0, 0, s, s); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${r() > .5 ? '196,196,192' : '70,72,80'},${r.range(.03, .16)})`; c.beginPath(); c.ellipse(r() * s, r() * s, r.range(3, 34), r.range(2, 13), r() * 3, 0, TAU); c.fill(); } for (let i = 0; i < 40; i++) { c.strokeStyle = 'rgba(215,215,210,.13)'; c.lineWidth = r.range(1, 4); const x = r() * s; c.beginPath(); c.moveTo(x, r() * s * .4); c.quadraticCurveTo(x + r.range(-12, 12), s * .5, x + r.range(-8, 8), r.range(.5, 1) * s); c.stroke(); } this.dust = cv; this.key = s; }
    update(dt, inp) {
      const G = this.geo(LH.lay); if (this.key !== Math.ceil(G.r * 2)) this.make(LH.lay);
      if (inp.jump) this.last = null;
      const x = inp.x - G.x + G.r, y = inp.y - G.y + G.r, inside = Math.hypot(inp.x - G.x, inp.y - G.y) < G.r * 1.08; let w = 0;
      if (this.last && inside) {
        const dist = Math.hypot(x - this.last[0], y - this.last[1]);
        if (dist > .5) {
          const slow = smooth(1.05, .30, inp.speed); w = Math.min(1, inp.speed * 2.2); if (inp.speed > .95 && this.nt <= 0) this.say('Slower.');
          const br = G.r * .17, n = Math.max(1, Math.ceil(dist / (br * .25))), c = this.dust.getContext('2d'); c.globalCompositeOperation = 'destination-out'; const amt = .070 * slow * this.quick;
          for (let i = 1; i <= n; i++) { const px = lerp(this.last[0], x, i / n), py = lerp(this.last[1], y, i / n), g = c.createRadialGradient(px, py, 0, px, py, br); g.addColorStop(0, `rgba(0,0,0,${Math.min(1, amt)})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(px - br, py - br, br * 2, br * 2);
            const s = G.r * 2 / this.M; for (let gy = Math.max(0, Math.floor((py - br) / s)); gy < Math.min(this.M, (py + br) / s); gy++) for (let gx = Math.max(0, Math.floor((px - br) / s)); gx < Math.min(this.M, (px + br) / s); gx++) { const q = 1 - Math.hypot((gx + .5) * s - px, (gy + .5) * s - py) / br; if (q > 0) this.grid[gy * this.M + gx] = Math.min(1, this.grid[gy * this.M + gx] + amt * q * 1.1); } }
          c.globalCompositeOperation = 'source-over';
        }
      }
      this.last = [x, y]; LH.audio.level('wipe', w * .035, .12);
      let s = 0, n = 0; for (let gy = 0; gy < this.M; gy++) for (let gx = 0; gx < this.M; gx++) if (Math.hypot(gx + .5 - this.M / 2, gy + .5 - this.M / 2) < this.M * .47) { n++; s += smooth(.15, .75, this.grid[gy * this.M + gx]); }
      this.clear = s / n; if (this.clear > .90) { LH.audio.level('wipe', 0); this.end(); }
    }
    draw(c, L, inp) {
      const G = this.geo(L), t = this.t; if (this.key !== Math.ceil(G.r * 2)) this.make(L); const k = this.done ? Math.min(1, .9 + this.finish) : this.clear;
      room(c, L, G.x, G.y, .45 + .5 * k, .8);
      c.fillStyle = brass(c, G.x - G.r * 1.1, G.y - G.r, G.x + G.r * 1.1, G.y + G.r); c.beginPath(); c.arc(G.x, G.y, G.r * 1.075, 0, TAU); c.fill(); const lt = L.H * .925; c.fillRect(G.x - G.r * .10, G.y + G.r, G.r * .20, lt - G.y - G.r); c.beginPath(); c.moveTo(G.x - G.r * .18, lt - G.r * .10); c.lineTo(G.x + G.r * .18, lt - G.r * .10); c.lineTo(G.x + G.r * .62, lt + 4); c.lineTo(G.x - G.r * .62, lt + 4); c.fill(); [-1, 1].forEach(k => { c.beginPath(); c.arc(G.x + k * G.r * 1.09, G.y, G.r * .075, 0, TAU); c.fill(); }); table(c, L, lt);
      c.save(); c.beginPath(); c.arc(G.x, G.y, G.r, 0, TAU); c.clip(); const bg = c.createRadialGradient(G.x, G.y, 0, G.x, G.y, G.r); bg.addColorStop(0, '#fff0c8'); bg.addColorStop(.16, '#f3c27a'); bg.addColorStop(.5, '#7c6652'); bg.addColorStop(1, '#22303d'); c.fillStyle = bg; c.fillRect(G.x - G.r, G.y - G.r, G.r * 2, G.r * 2);
      for (let i = 1; i <= 13; i++) { const r = G.r * (.18 + i * .063), sh = Math.sin(t * .35 + i * .8); c.strokeStyle = `rgba(230,246,255,${.18 + .10 * sh})`; c.lineWidth = G.r * .012; c.beginPath(); c.arc(G.x, G.y, r, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(10,18,30,.42)'; c.lineWidth = G.r * .018; c.beginPath(); c.arc(G.x, G.y, r + G.r * .018, 0, TAU); c.stroke(); const hue = i * 24 + t * 4; c.strokeStyle = `hsla(${hue},70%,70%,.30)`; c.lineWidth = G.r * .022; c.beginPath(); c.arc(G.x, G.y, r - G.r * .016, -2.4 + sh * .2, -1.5 + sh * .2); c.stroke(); c.beginPath(); c.arc(G.x, G.y, r - G.r * .016, .7 - sh * .2, 1.3 - sh * .2); c.stroke(); }
      if (!this.done || this.finish < 1) { c.globalAlpha = this.done ? 1 - this.finish : 1; c.drawImage(this.dust, G.x - G.r, G.y - G.r, G.r * 2, G.r * 2); c.globalAlpha = 1; } c.restore();
      glow(c, G.x, G.y, G.r * 2.2, .30 * k);
      if (!this.done) { const s = L.H / 900; c.save(); c.translate(inp.x, inp.y); c.rotate(Math.sin(t * 1.3) * .05 - .2); c.fillStyle = '#cfc3ad'; c.beginPath(); c.moveTo(-46 * s, -24 * s); c.bezierCurveTo(-18 * s, -44 * s, 22 * s, -30 * s, 48 * s, -26 * s); c.bezierCurveTo(38 * s, -4 * s, 54 * s, 18 * s, 40 * s, 34 * s); c.bezierCurveTo(10 * s, 24 * s, -18 * s, 42 * s, -48 * s, 28 * s); c.bezierCurveTo(-38 * s, 8 * s, -54 * s, -6 * s, -46 * s, -24 * s); c.fill(); c.strokeStyle = 'rgba(90,76,56,.45)'; c.lineWidth = 2 * s; c.beginPath(); c.moveTo(-34 * s, -12 * s); c.quadraticCurveTo(0, 6 * s, 32 * s, -14 * s); c.moveTo(-30 * s, 18 * s); c.quadraticCurveTo(-2 * s, 2 * s, 28 * s, 20 * s); c.stroke(); c.restore(); }
      motes(c, L, t, G.x, G.y, G.r * 1.6);
    }
  }

  class Oil extends Chore {
    constructor(o) { super(o); this.title = 'Fill the lamp'; this.hint = 'Hold Space, the mouse or your finger to pour. Keep it thin.'; this.tilt = 0; this.fill = .06; this.flow = 0; this.settle = 0; this.spill = 0; this.len = 33 + this.r() * 8; }
    slip() { this.fill = Math.max(.06, this.fill - .06); }
    update(dt, inp) {
      const hold = (inp.down || inp.space) && this.settle <= 0; this.settle -= dt; this.tilt = clamp(this.tilt + (hold ? .24 : -.42) * dt, 0, 1);
      this.flow = smooth(.30, 1, this.tilt); if (this.flow > .72 && this.settle <= 0) { this.settle = 2.6; this.spill = 1; this.say('Too much. Let it settle.'); LH.audio.drip(); }
      this.spill = Math.max(0, this.spill - dt * .25); this.fill += this.flow * dt / this.len * this.quick * 1.9; LH.audio.level('pour', this.flow * .05, .15); if (this.fill >= .97) { this.fill = .97; LH.audio.level('pour', 0, .3); this.flow = 0; this.end(); }
    }
    draw(c, L) {
      const t = this.t, H = L.H, x = L.W * .5, s = L.tall ? Math.min(H / 900, L.W / 600) : H / 900; if (this.done) { this.tilt *= .95; this.flow = 0; } const lpx = L.tall ? L.W * .86 : x - 470 * s, lpy = H * (L.tall ? .24 : .33); room(c, L, lpx, lpy, .86 + .02 * Math.sin(t * 5), .85); lantern(c, lpx, lpy, s * (L.tall ? .8 : 1.15), t); table(c, L, H * .80);
      const gx = L.tall ? L.W * .70 : x + 60 * s, gw = 150 * s, gb = H * .80 - 54 * s, gt = gb - 279 * s, lvl = lerp(gb - 6 * s, gt + 26 * s, this.fill), sl = Math.sin(t * 2) * 2 * (this.flow + this.spill) * s;
      // the lamp's glass font
      const body = () => { c.beginPath(); c.moveTo(gx - 34 * s, gt); c.lineTo(gx + 34 * s, gt); c.bezierCurveTo(gx + 40 * s, gt + 46 * s, gx + gw, gt + 52 * s, gx + gw, gt + 150 * s); c.bezierCurveTo(gx + gw, gb - 10 * s, gx + 70 * s, gb, gx + 50 * s, gb); c.lineTo(gx - 50 * s, gb); c.bezierCurveTo(gx - 70 * s, gb, gx - gw, gb - 10 * s, gx - gw, gt + 150 * s); c.bezierCurveTo(gx - gw, gt + 52 * s, gx - 40 * s, gt + 46 * s, gx - 34 * s, gt); c.closePath(); };
      c.fillStyle = brass(c, gx - 100 * s, 0, gx + 100 * s, 0); c.beginPath(); c.moveTo(gx - 46 * s, gb - 3); c.lineTo(gx + 46 * s, gb - 3); c.lineTo(gx + 104 * s, H * .805); c.lineTo(gx - 104 * s, H * .805); c.fill();
      c.save(); body(); c.clip(); c.fillStyle = 'rgba(160,186,205,.13)'; c.fillRect(gx - gw, gt, gw * 2, gb - gt); const og = c.createLinearGradient(gx - gw, 0, gx + gw, 0); og.addColorStop(0, '#8a5312'); og.addColorStop(.35, '#e8a53c'); og.addColorStop(.6, '#c67f22'); og.addColorStop(1, '#6b3c0b'); c.fillStyle = og; c.beginPath(); c.moveTo(gx - gw, lvl + sl); c.quadraticCurveTo(gx, lvl - sl * 2 + 3, gx + gw, lvl - sl); c.lineTo(gx + gw, gb); c.lineTo(gx - gw, gb); c.fill(); c.fillStyle = 'rgba(255,226,160,.5)'; c.beginPath(); c.ellipse(gx, lvl, gw * .92, 5 * s, 0, 0, TAU); c.fill();
      if (this.flow > .01) { c.fillStyle = '#e2a040'; const w = (1.5 + this.flow * 9) * s; c.fillRect(gx - w / 2 + Math.sin(t * 9) * .8, gt - 4, w, lvl - gt + 6); } c.restore();
      body(); c.strokeStyle = 'rgba(214,232,244,.42)'; c.lineWidth = 3 * s; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.32)'; c.lineWidth = 7 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(gx - gw * .74, gt + 120 * s); c.quadraticCurveTo(gx - gw * .82, gt + 170 * s, gx - gw * .66, gb - 62 * s); c.stroke();
      c.fillStyle = brass(c, gx - 40 * s, 0, gx + 40 * s, 0); c.fillRect(gx - 40 * s, gt - 12 * s, 80 * s, 16 * s); c.fillStyle = '#100a05'; c.beginPath(); c.ellipse(gx, gt - 11 * s, 28 * s, 4 * s, 0, 0, TAU); c.fill();
      if (this.spill > 0) { c.fillStyle = `rgba(214,146,52,${this.spill * .7})`; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(gx + (i - 2) * 22 * s, gt + (8 + (1 - this.spill) * 60 * (1 + i % 2)) * s, 4 * s, 9 * s, 0, 0, TAU); c.fill(); } }
      // the can: its spout tip stays over the lamp and the body tips around it
      const tx = gx - 2 * s, ty = gt - 62 * s; c.save(); c.translate(tx, ty); c.rotate(-.24 + this.tilt * .62); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 18; c.shadowOffsetY = 10; const m = c.createLinearGradient(-330 * s, 0, -180 * s, 0); m.addColorStop(0, '#2f3b45'); m.addColorStop(.35, '#8fa0ab'); m.addColorStop(.6, '#5a6a76'); m.addColorStop(1, '#27313a');
      c.fillStyle = m; c.beginPath(); c.moveTo(0, -4 * s); c.lineTo(0, 5 * s); c.lineTo(-186 * s, 62 * s); c.lineTo(-186 * s, 26 * s); c.fill(); c.beginPath(); c.moveTo(-330 * s, 96 * s); c.lineTo(-180 * s, 96 * s); c.lineTo(-184 * s, -20 * s); c.lineTo(-236 * s, -78 * s); c.lineTo(-276 * s, -78 * s); c.lineTo(-326 * s, -20 * s); c.fill(); c.strokeStyle = m; c.lineWidth = 11 * s; c.beginPath(); c.moveTo(-322 * s, -8 * s); c.bezierCurveTo(-412 * s, -20 * s, -404 * s, 80 * s, -328 * s, 78 * s); c.stroke(); c.restore();
      if (this.flow > .01) { c.fillStyle = '#e2a040'; const w = (1.5 + this.flow * 9) * s; c.beginPath(); c.moveTo(tx - 1.5 * s, ty + 3 * s); c.quadraticCurveTo(gx + this.flow * 5 * s, ty + 12 * s, gx + w / 2, gt - 10 * s); c.lineTo(gx - w / 2, gt - 10 * s); c.lineTo(gx - w / 2, ty + 5 * s); c.fill(); c.fillRect(gx - w / 2, ty + 16 * s, w, gt - ty - 26 * s); }
      c.fillStyle = brass(c, gx - 40 * s, 0, gx + 40 * s, 0); c.beginPath(); c.moveTo(gx - 40 * s, gt - 11 * s); c.ellipse(gx, gt - 11 * s, 28 * s, 4 * s, 0, Math.PI, 0, true); c.lineTo(gx + 40 * s, gt - 11 * s); c.lineTo(gx + 40 * s, gt + 4 * s); c.lineTo(gx - 40 * s, gt + 4 * s); c.fill();
      motes(c, L, t, x, H * .4, H * .5);
    }
  }

  class Kettle extends Chore {
    constructor(o) { super(o); this.title = 'Wait for the kettle'; this.hint = 'Nothing to do. Take your hands away.'; this.p = 0; this.still = 0; this.len = (42 + this.r() * 14) / this.quick; this.said = -1; this.sky = o.sky; this.steam = []; this.lines = this.r.shuffle([o.sky === 'rain' ? 'Rain, on two different kinds of roof.' : o.sky === 'snow' ? 'Snow, touching the glass.' : 'The sea, a long way down.', 'The stove ticks as it warms.', 'Your own breath, going in and out.', 'A floorboard makes up its mind.', 'The water starts to talk to itself.']); }
    update(dt, inp) {
      if (inp.moved > 2.5 || inp.down || inp.space) { if (this.still > .9 && this.nt <= 0 && this.t > 5) this.say('Hands away.'); this.still = 0; } else this.still = Math.min(1, this.still + dt * .4);
      this.p += dt / this.len * smooth(.2, 1, this.still); const k = Math.floor(this.p * 5.2); if (k > this.said && k > 0 && k <= 5) { this.said = k; this.nudge = this.lines[k - 1]; this.nt = 5; }
      LH.audio.level('fire', .20, 1); LH.audio.level('steam', .012 * smooth(.4, 1, this.p), .5); if (this.p >= 1) this.end();
    }
    draw(c, L) {
      const t = this.t, H = L.H, s = L.tall ? Math.min(H / 900, L.W / 560) : H / 900, x = L.W * .46, fy = H * .74; if (this.done) { LH.audio.level('steam', 0, 1.5); }
      room(c, L, x, fy, .82 + .05 * Math.sin(t * 4.3) + .03 * Math.sin(t * 9.1), .8);
      // window
      const wx = L.W * (L.tall ? .87 : .74), wy = H * .32, ww = 118 * s, wh = 160 * s; c.fillStyle = '#1b130e'; c.fillRect(wx - ww / 2 - 12 * s, wy - wh / 2 - 12 * s, ww + 24 * s, wh + 24 * s); const g = c.createLinearGradient(0, wy - wh / 2, 0, wy + wh / 2); g.addColorStop(0, '#101a2f'); g.addColorStop(.7, '#3a4c69'); g.addColorStop(.72, '#17263a'); g.addColorStop(1, '#0e1826'); c.fillStyle = g; c.fillRect(wx - ww / 2, wy - wh / 2, ww, wh);
      c.save(); c.beginPath(); c.rect(wx - ww / 2, wy - wh / 2, ww, wh); c.clip(); for (let i = 0; i < 26; i++) { const qx = wx - ww / 2 + ((i * 47) % 100) / 100 * ww, q = ((i * .137 + t * (this.sky === 'rain' ? .16 : .05)) % 1); if (this.sky === 'rain') { c.strokeStyle = 'rgba(190,210,235,.35)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(qx, wy - wh / 2 + q * wh); c.lineTo(qx - 1, wy - wh / 2 + q * wh + 12 * s); c.stroke(); } else if (this.sky === 'snow') { c.fillStyle = 'rgba(230,238,250,.75)'; c.beginPath(); c.arc(qx + Math.sin(t + i) * 5, wy - wh / 2 + q * wh, 1.7 * s, 0, TAU); c.fill(); } else if (i < 12) { c.fillStyle = `rgba(235,240,255,${.4 + .3 * Math.sin(t * .8 + i)})`; c.beginPath(); c.arc(qx, wy - wh / 2 + ((i * 29) % 62) / 100 * wh, 1.1 * s, 0, TAU); c.fill(); } } c.restore(); c.fillStyle = '#1b130e'; c.fillRect(wx - 3 * s, wy - wh / 2, 6 * s, wh); c.fillRect(wx - ww / 2, wy - 3 * s, ww, 6 * s);
      // shelf with cups; a second arrives late in the story
      const sx = L.W * .10; c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(sx + 4, H * .36 + 10 * s, 190 * s, 10 * s); c.fillStyle = '#6b4a30'; c.fillRect(sx, H * .36, 190 * s, 11 * s); c.fillStyle = '#a87c50'; c.fillRect(sx, H * .36, 190 * s, 2.5 * s); c.fillStyle = '#4a3220'; [24, 158].forEach(k => { c.beginPath(); c.moveTo(sx + k * s, H * .36 + 11 * s); c.lineTo(sx + (k + 9) * s, H * .36 + 11 * s); c.lineTo(sx + (k + 9) * s, H * .36 + 38 * s); c.fill(); }); const cup = (px, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(px - 17 * s, H * .36 - 32 * s); c.lineTo(px + 17 * s, H * .36 - 32 * s); c.lineTo(px + 13 * s, H * .36); c.lineTo(px - 13 * s, H * .36); c.fill(); c.strokeStyle = col; c.lineWidth = 4 * s; c.beginPath(); c.arc(px + 19 * s, H * .36 - 17 * s, 8 * s, -1.3, 1.3); c.stroke(); }; cup(L.W * .10 + 52 * s, '#8f8a80'); if (this.n > 28) cup(L.W * .10 + 122 * s, '#5d7f92');
      // stove
      c.fillStyle = '#1d1712'; c.fillRect(0, H * .91, L.W, H * .09); c.fillStyle = 'rgba(255,190,120,.14)'; c.fillRect(0, H * .91, L.W, 2); c.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 14; i++) c.fillRect((i + .3) * L.W / 14, H * .91, 2, H * .09); c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(x, H * .948, 236 * s, 13 * s, 0, 0, TAU); c.fill(); glow(c, x, H * .95, H * .3, .22, [255, 140, 60]);
      c.fillStyle = '#101014'; [-168, 132].forEach(k => c.fillRect(x + k * s, H * .92, 36 * s, H * .028)); c.fillStyle = '#15151a'; c.beginPath(); c.roundRect(x - 190 * s, H * .60, 380 * s, H * .33, 14); c.fill(); c.fillStyle = '#24242b'; c.fillRect(x - 214 * s, H * .585, 428 * s, 20 * s); c.fillStyle = '#121217'; c.fillRect(x + 92 * s, 0, 58 * s, H * .59); c.fillStyle = 'rgba(255,190,120,.10)'; c.fillRect(x + 92 * s, 0, 5 * s, H * .59);
      const fl = .75 + .13 * Math.sin(t * 5.1) + .1 * Math.sin(t * 8.7 + 1); c.fillStyle = '#0a0808'; c.beginPath(); c.roundRect(x - 108 * s, H * .665, 216 * s, 128 * s, 10); c.fill(); c.save(); c.beginPath(); c.roundRect(x - 98 * s, H * .665 + 10 * s, 196 * s, 108 * s, 6); c.clip(); const eg = c.createLinearGradient(0, H * .66, 0, H * .81); eg.addColorStop(0, `rgba(90,24,6,${fl})`); eg.addColorStop(1, `rgba(255,136,42,${fl})`); c.fillStyle = eg; c.fillRect(x - 100 * s, H * .66, 200 * s, 150 * s); for (let i = 0; i < 7; i++) flame(c, x + (i - 3) * 27 * s, H * .665 + 122 * s, (56 + 24 * Math.sin(t * 2.4 + i * 1.9)) * s, t * .8 + i, .75); c.restore(); c.fillStyle = '#0d0c10'; for (let i = 1; i < 6; i++) c.fillRect(x - 98 * s + i * 32 * s, H * .665 + 10 * s, 5 * s, 108 * s); glow(c, x, H * .74, H * .42, .30 * fl, [255, 140, 60]);
      // kettle
      const kx = x - 26 * s, ky = H * .585, jig = this.p > .8 ? Math.sin(t * 38) * 1.2 * (this.p - .8) * 5 : 0; c.save(); c.translate(kx + jig, ky); const kg = c.createLinearGradient(-86 * s, 0, 86 * s, 0); kg.addColorStop(0, '#3f2113'); kg.addColorStop(.3, '#b36a3c'); kg.addColorStop(.42, '#efb078'); kg.addColorStop(.62, '#8c4c29'); kg.addColorStop(1, '#2d160b'); c.fillStyle = kg; c.beginPath(); c.moveTo(-78 * s, 0); c.bezierCurveTo(-98 * s, -70 * s, -58 * s, -112 * s, -34 * s, -114 * s); c.lineTo(34 * s, -114 * s); c.bezierCurveTo(58 * s, -112 * s, 98 * s, -70 * s, 78 * s, 0); c.fill(); c.beginPath(); c.moveTo(-74 * s, -34 * s); c.quadraticCurveTo(-112 * s, -56 * s, -122 * s, -98 * s); c.lineTo(-104 * s, -101 * s); c.quadraticCurveTo(-94 * s, -76 * s, -70 * s, -70 * s); c.fill(); c.fillStyle = '#2a150b'; c.beginPath(); c.arc(0, -120 * s, 8 * s, 0, TAU); c.fill(); c.strokeStyle = '#231711'; c.lineWidth = 9 * s; c.beginPath(); c.moveTo(-60 * s, -88 * s); c.bezierCurveTo(-66 * s, -186 * s, 66 * s, -186 * s, 60 * s, -88 * s); c.stroke(); c.fillStyle = '#7a4326'; [-60, 60].forEach(k => { c.beginPath(); c.ellipse(k * s, -86 * s, 9 * s, 7 * s, 0, 0, TAU); c.fill(); }); c.restore();
      const rate = .05 + .5 * smooth(.15, 1, this.p); if (Math.random() < rate) this.steam.push({ x: kx - 114 * s, y: ky - 104 * s, a: .28 * smooth(.05, .7, this.p) * (.4 + .6 * this.still), r: 6 * s, w: Math.random() * 9 }); for (const q of this.steam) { q.y -= 1.05 * s; q.x += Math.sin(t * .9 + q.w) * .35 - .3 * s; q.r += .28 * s; q.a -= .0016; if (q.a > 0) { const gg = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r); gg.addColorStop(0, `rgba(238,228,214,${q.a})`); gg.addColorStop(1, 'rgba(238,228,214,0)'); c.fillStyle = gg; c.fillRect(q.x - q.r, q.y - q.r, q.r * 2, q.r * 2); } } this.steam = this.steam.filter(q => q.a > 0);
    }
  }

  LH.CHORES = { stairs: Stairs, wick: Wick, clock: Clock, lens: Lens, oil: Oil, kettle: Kettle };
  LH.quietTools = () => ['wipe', 'pour', 'fire', 'steam'].forEach(k => LH.audio.level(k, 0, .6));
})();
