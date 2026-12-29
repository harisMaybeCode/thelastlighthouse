/* Everything drawn over the sky: the island, ships, weather and small sights. */
(function () {
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  LH.math = { TAU, clamp, lerp, smooth };
  const rgb = (c, a) => `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${a == null ? 1 : a})`;
  const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  LH.rgb = rgb; LH.mixc = mixc;

  let cv, g, dpr = 1, island = null, islandKey = '';

  LH.lay = { W: 1, H: 1, hor: 1, lamp: { x: 0, y: 0 }, U: 1 };

  function layout() {
    const W = innerWidth, H = innerHeight, L = LH.lay;
    dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const tall = W < H * .8;
    L.W = W; L.H = H; L.tall = tall; L.hor = H * (tall ? .67 : .58);
    L.U = Math.min(H, W * (tall ? 1.05 : 1.35));
    L.lamp = { x: W * (tall ? .25 : .2), y: L.hor + L.U * .10 - L.U * .385 };
    islandKey = '';
  }

  /* Fill the current path with one clean colour that is a little lighter at the top and deeper at the foot. */
  function paint(c, r, base, box) {
    const g = c.createLinearGradient(0, box[1], 0, box[3]); g.addColorStop(0, rgb(mixc(base, [.86, .88, .95], .09))); g.addColorStop(.45, rgb(base)); g.addColorStop(1, rgb(mixc(base, [0, .01, .04], .30))); c.fillStyle = g; c.fill();
  }

  /* One long rounded line through the points, closed at the foot of the picture. */
  function ridge(c, pts, floor) {
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], z = pts[pts.length - 1]; c.beginPath(); c.moveTo(pts[0][0], floor); c.lineTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) { const q = m(pts[i], pts[i + 1]); c.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); } c.lineTo(z[0], z[1]); c.lineTo(z[0], floor); c.closePath();
  }

  function buildIsland(v) {
    const L = LH.lay, U = L.U, W = L.W, H = L.H;
    const r = LH.rng(4242), col = LH.sky.colours(v);
    const c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height;
    const c = c2.getContext('2d'); c.scale(dpr, dpr);
    const lx = L.lamp.x, ly = L.lamp.y, base = ly + U * .335, s = v.season;
    const night = mixc(col.sea, [.02, .03, .06], .45), thaw = v.night === 17;
    const rock = mixc(mixc(night, col.low, .22), [.45, .38, .38], v.dawn * .35);
    const x = k => lx + U * k, y = k => base + U * k;

    // back rocks
    const shore = [[-260, y(.02)], [-120, y(-.02)], [x(-.30), y(-.035)], [x(-.16), y(-.02)], [x(.10), y(.01)], [x(.24), y(.05)], [x(.34), y(.10)], [x(.40), y(.135)], [x(.425), y(.17)], [x(.47), y(.21)], [x(.485), y(.27)], [x(.54), y(.33)], [x(.56), H + 10]]; ridge(c, shore, H + 10);
    paint(c, r, mixc(rock, col.fog, .16), [-10, y(-.06), x(.58), H], { n: 760, len: U * .06, w: U * .009, ang: .25, light: (px, py) => .10 * smooth(y(.1), y(-.04), py) });

    // grass or snow: a smooth blanket along the top of the hill
    const cover = { autumn: [.36, .28, .20], winter: mixc([.70, .77, .88], [.97, .95, .95], v.dawn), spring: [.20, .34, .25], summer: [.27, .39, .27] }[s], blanket = (col, w, fade) => {
      c.save(); ridge(c, shore, H + 10); c.clip(); const cc = mixc(col, night, (s === 'winter' ? .26 : .40) - v.dawn * .22), g = c.createLinearGradient(x(fade), 0, x(fade + .20), 0); g.addColorStop(0, rgb(cc)); g.addColorStop(1, rgb(cc, 0)); c.strokeStyle = g; c.lineWidth = w; c.lineJoin = 'round'; ridge(c, shore, H + 10); c.stroke(); c.restore();
    };
    blanket(cover, U * (s === 'winter' ? .085 : .062), .16); c.lineCap = 'round';
    if (thaw) [[-.27, .006, .045], [-.05, .012, .030], [.075, .020, .034], [.155, .036, .020]].forEach(q => { c.fillStyle = rgb(mixc([.78, .85, .94], night, .24 - v.dawn * .2)); c.beginPath(); c.ellipse(x(q[0]), y(q[1]), U * q[2], U * q[2] * .17, .10, 0, TAU); c.fill(); });
    else if (s !== 'winter') {
      for (let i = 0; i < 9; i++) { const px = lerp(-.33, .17, (i + r() * .7) / 9), top = -.030 + Math.max(0, px + .16) ** 2 * .42 + (px < -.2 ? .006 : 0), h = U * r.range(.009, .016); c.strokeStyle = rgb(mixc(mixc(cover, [.9, .9, .8], .10), night, .30 - v.dawn * .2)); c.lineWidth = U * .0022; [-.35, 0, .35].forEach(k => { c.beginPath(); c.moveTo(x(px) + k * h * .3, y(top + .016)); c.quadraticCurveTo(x(px) + k * h * .5, y(top + .016) - h * .6, x(px) + k * h * 1.5, y(top + .016) - h); c.stroke(); }); }
      if (s !== 'autumn') for (let i = 0; i < 22; i++) { const px = r.range(-.33, .16); c.fillStyle = rgb(mixc(s === 'summer' ? [.90, .58, .66] : [.92, .89, .74], night, .22 - v.dawn * .15)); c.beginPath(); c.arc(x(px), y(-.006 + Math.max(0, px + .16) ** 2 * .42 + r() * .022), U * r.range(.0022, .0034), 0, TAU); c.fill(); }
    }

    // cottage
    const cx = x(-.155), cy = y(-.012), cw = U * .115, ch = U * .046;
    const wall = mixc(mixc([.42, .44, .50], night, .55), [.8, .72, .66], v.dawn * .5);
    c.beginPath(); c.rect(cx - cw / 2, cy - ch, cw, ch + U * .012); paint(c, r, wall, [cx - cw / 2, cy - ch, cx + cw / 2, cy + 8], { n: 80, len: U * .03, w: U * .005 });
    const roof = s === 'winter' ? mixc(mixc([.82, .88, .96], night, .16), [.95, .93, .93], v.dawn * .85) : mixc([.20, .17, .20], night, .35);
    c.beginPath(); c.moveTo(cx - cw * .56, cy - ch * .96); c.lineTo(cx - cw * .44, cy - ch * 1.75); c.lineTo(cx + cw * .44, cy - ch * 1.75); c.lineTo(cx + cw * .56, cy - ch * .96); c.closePath();
    paint(c, r, roof, [cx - cw * .6, cy - ch * 1.8, cx + cw * .6, cy - ch * .9], { n: 70, len: U * .03, w: U * .004 });
    if (s === 'winter') { c.fillStyle = rgb(mixc([.16, .16, .20], night, .4)); c.fillRect(cx - cw * .56, cy - ch * .98, cw * 1.12, ch * .09); }
    if (thaw) { c.fillStyle = rgb(mixc([.68, .74, .84], night, .4)); c.beginPath(); c.moveTo(cx - cw * .44, cy - ch * 1.75); c.lineTo(cx + cw * .1, cy - ch * 1.75); c.quadraticCurveTo(cx - cw * .05, cy - ch * 1.3, cx - cw * .2, cy - ch * 1.45); c.quadraticCurveTo(cx - cw * .35, cy - ch * 1.05, cx - cw * .5, cy - ch * 1.28); c.fill(); }
    c.fillStyle = rgb(mixc(wall, night, .3)); c.fillRect(cx + cw * .2, cy - ch * 2.15, cw * .09, ch * .55);
    const win = (wx, wy, ww, wh) => {
      const gg = c.createRadialGradient(wx, wy, 0, wx, wy, ww * 5); gg.addColorStop(0, 'rgba(255,190,110,.34)'); gg.addColorStop(1, 'rgba(255,170,90,0)');
      c.fillStyle = gg; c.fillRect(wx - ww * 5, wy - ww * 5, ww * 10, ww * 10);
      c.fillStyle = rgb([1, .80, .50], .95); c.fillRect(wx - ww / 2, wy - wh / 2, ww, wh);
    };
    win(cx - cw * .22, cy - ch * .5, U * .013, U * .016);
    c.fillStyle = rgb(mixc([.25, .16, .13], night, .4)); c.fillRect(cx + cw * .12, cy - ch * .72, U * .015, ch * .74);

    // tower
    const topW = U * .026, botW = U * .044, tTop = ly + U * .028, tBot = base + U * .006;
    const stone = mixc(mixc([.60, .63, .70], night, .40), [.96, .86, .78], v.dawn * .55);
    c.beginPath(); c.moveTo(lx - topW, tTop); c.quadraticCurveTo(lx - topW * 1.15, lerp(tTop, tBot, .6), lx - botW, tBot); c.lineTo(lx + botW, tBot); c.quadraticCurveTo(lx + topW * 1.15, lerp(tTop, tBot, .6), lx + topW, tTop); c.closePath();
    paint(c, r, stone, [lx - botW, tTop, lx + botW, tBot], { n: 460, len: U * .02, w: U * .0045, a: .3, spread: .12, light: px => { const k = (px - lx) / botW; return .10 - Math.abs(k - .28) * .42; } });
    c.save(); c.beginPath(); c.moveTo(lx - topW, tTop); c.quadraticCurveTo(lx - topW * 1.15, lerp(tTop, tBot, .6), lx - botW, tBot); c.lineTo(lx + botW, tBot); c.quadraticCurveTo(lx + topW * 1.15, lerp(tTop, tBot, .6), lx + topW, tTop); c.closePath(); c.clip();
    const red = mixc(mixc([.55, .17, .15], night, .42), [.72, .30, .24], v.dawn * .5), b0 = lerp(tTop, tBot, .30), b1 = lerp(tTop, tBot, .56);
    c.beginPath(); c.moveTo(lx - botW, b0); c.quadraticCurveTo(lx, b0 + U * .007, lx + botW, b0); c.lineTo(lx + botW, b1); c.quadraticCurveTo(lx, b1 + U * .009, lx - botW, b1); c.closePath();
    paint(c, r, red, [lx - botW, b0, lx + botW, b1 + 8], { n: 160, len: U * .018, w: U * .004, a: .3, light: px => .08 - Math.abs((px - lx) / botW - .28) * .4 });
    const sh = c.createLinearGradient(lx - botW, 0, lx + botW, 0); sh.addColorStop(0, 'rgba(2,5,14,.62)'); sh.addColorStop(.45, 'rgba(2,5,14,.08)'); sh.addColorStop(.7, 'rgba(2,5,14,0)'); sh.addColorStop(1, 'rgba(2,5,14,.36)');
    c.fillStyle = sh; c.fillRect(lx - botW, tTop, botW * 2, tBot - tTop); c.restore();
    [.2, .44, .68].forEach((k, i) => { const wy = lerp(tTop, tBot, k), wx = lx + (i % 2 ? -1 : 1) * U * .006; c.fillStyle = rgb([1, .76, .45], i === 1 ? .8 : .32); c.beginPath(); c.roundRect(wx - U * .0035, wy - U * .007, U * .007, U * .014, U * .003); c.fill(); });
    c.fillStyle = rgb(mixc(night, [.1, .07, .07], .4)); c.beginPath(); c.roundRect(lx - U * .010, tBot - U * .036, U * .020, U * .036, [U * .01, U * .01, 0, 0]); c.fill();

    // lantern room
    const iron = mixc(mixc(night, [.10, .11, .15], .5), [.32, .28, .30], v.dawn * .4);
    c.fillStyle = rgb(iron);
    c.beginPath(); c.moveTo(lx - topW * 1.0, tTop + U * .008); c.lineTo(lx - topW * 1.55, tTop); c.lineTo(lx + topW * 1.55, tTop); c.lineTo(lx + topW, tTop + U * .008); c.fill();
    c.fillRect(lx - topW * 1.6, tTop - U * .0035, topW * 3.2, U * .005);
    c.strokeStyle = rgb(iron); c.lineWidth = Math.max(.8, U * .0026);
    for (let i = -5; i <= 5; i += 2.5) { c.beginPath(); c.moveTo(lx + i * topW * .3, tTop); c.lineTo(lx + i * topW * .3, tTop - U * .014); c.stroke(); }
    c.beginPath(); c.moveTo(lx - topW * 1.55, tTop - U * .014); c.lineTo(lx + topW * 1.55, tTop - U * .014); c.stroke();
    const gw = topW * .82, gt = ly - U * .024;
    c.fillStyle = 'rgba(255,205,130,.16)'; c.fillRect(lx - gw, gt, gw * 2, tTop - gt);
    c.lineWidth = Math.max(1, U * .002);
    [-1, -.36, .36, 1].forEach(k => { c.beginPath(); c.moveTo(lx + gw * k, tTop); c.lineTo(lx + gw * k, gt); c.stroke(); });
    c.beginPath(); c.moveTo(lx - gw * 1.25, gt); c.quadraticCurveTo(lx - gw * .9, gt - U * .026, lx, gt - U * .032); c.quadraticCurveTo(lx + gw * .9, gt - U * .026, lx + gw * 1.25, gt); c.closePath(); c.fillStyle = rgb(iron); c.fill();
    c.beginPath(); c.arc(lx, gt - U * .034, U * .0045, 0, TAU); c.fill(); c.beginPath(); c.moveTo(lx, gt - U * .034); c.lineTo(lx, gt - U * .056); c.stroke();
    if (s === 'winter') { c.strokeStyle = rgb([.78, .84, .95], .7); c.lineWidth = U * .004; c.beginPath(); c.moveTo(lx - gw * .9, gt - U * .012); c.quadraticCurveTo(lx - gw * .5, gt - U * .028, lx, gt - U * .031); c.stroke(); }

    // front rocks and landing
    const fr = mixc(rock, [0, 0, .02], .30);
    ridge(c, [[-10, y(.075)], [x(-.22), y(.06)], [x(-.10), y(.085)], [x(.04), y(.10)], [x(.16), y(.135)], [x(.25), y(.17)], [x(.285), y(.22)], [x(.35), y(.26)], [x(.37), y(.32)], [x(.43), y(.37)], [x(.45), H + 10]], H + 10);
    paint(c, r, fr, [-10, y(.04), x(.46), H], { n: 700, len: U * .07, w: U * .011, ang: .3, light: (px, py) => .09 * smooth(y(.16), y(.05), py) });
    c.fillStyle = rgb(mixc(iron, [.2, .15, .12], .4));
    c.fillRect(x(.335), y(.143), U * .155, U * .009);
    [.36, .405, .45, .482].forEach((k, i) => c.fillRect(x(k), y(.145), U * .007, U * (.026 + i * .009)));
    island = c2;
  }

  /* ---------- ships ---------- */
  function hull(c, len, h, sheer) {
    c.beginPath(); c.moveTo(-len / 2, -h - sheer); c.quadraticCurveTo(-len * .1, -h * .72, len / 2, -h * .95);
    c.lineTo(len * .46, 0); c.lineTo(-len * .38, 0); c.quadraticCurveTo(-len * .46, -h * .4, -len / 2, -h - sheer); c.closePath(); c.fill();
  }
  const SHIP = {
    trawler(c, dark, mid, lamp) {
      c.fillStyle = dark; hull(c, 70, 11, 6);
      c.fillStyle = mid; c.fillRect(6, -26, 16, 16); c.fillStyle = dark; c.fillRect(4, -28, 20, 3);
      c.strokeStyle = dark; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-14, -10); c.lineTo(-14, -44); c.moveTo(-14, -40); c.lineTo(4, -22); c.moveTo(-14, -42); c.lineTo(-33, -16); c.moveTo(-14, -43); c.lineTo(26, -11); c.stroke();
      lamp(-14, -45, 1.7); lamp(10, -20, 1.4); lamp(17, -20, 1.4);
    },
    steamer(c, dark, mid, lamp) {
      c.fillStyle = dark; hull(c, 116, 13, 6);
      c.fillStyle = mid; c.fillRect(-20, -22, 56, 11); c.fillRect(-14, -31, 26, 10); c.fillStyle = dark; c.fillRect(-22, -23.5, 60, 2); c.fillRect(-16, -32.5, 30, 2);
      c.beginPath(); c.moveTo(16, -23); c.lineTo(18, -50); c.lineTo(27, -50); c.lineTo(28, -23); c.fill();
      c.strokeStyle = dark; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-36, -12); c.lineTo(-36, -52); c.moveTo(44, -12); c.lineTo(44, -46); c.moveTo(-36, -50); c.lineTo(-56, -19); c.stroke();
      lamp(-36, -53, 1.7); for (let i = 0; i < 6; i++) lamp(-15 + i * 9, -16.5, 1.1); lamp(-8, -26, 1.2); lamp(2, -26, 1.2);
    },
    schooner(c, dark, mid, lamp) {
      c.fillStyle = dark; hull(c, 88, 10, 6);
      c.strokeStyle = dark; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-15, -9); c.lineTo(-15, -66); c.moveTo(16, -9); c.lineTo(16, -62); c.moveTo(-44, -16); c.lineTo(-62, -22); c.stroke();
      c.fillStyle = mid;
      c.beginPath(); c.moveTo(-13, -13); c.quadraticCurveTo(-7, -38, -13, -58); c.quadraticCurveTo(4, -46, 12, -40); c.quadraticCurveTo(16, -26, 13, -13); c.fill();
      c.beginPath(); c.moveTo(18, -13); c.quadraticCurveTo(24, -36, 18, -55); c.quadraticCurveTo(32, -46, 40, -40); c.quadraticCurveTo(46, -24, 42, -13); c.fill();
      c.beginPath(); c.moveTo(-17, -60); c.quadraticCurveTo(-28, -38, -58, -21); c.lineTo(-19, -14); c.fill();
      lamp(16, -64, 1.5); lamp(30, -9, 1.3);
    },
    rowboat(c, dark, mid, lamp, k) {
      c.fillStyle = dark; hull(c, 34, 6, 2);
      if (k === -1) { lamp(-15, -12, 1.7); return; }
      c.beginPath(); c.ellipse(5, -11, 3.4, 6.5, .12, 0, TAU); c.fill(); c.beginPath(); c.arc(4.4, -19, 2.7, 0, TAU); c.fill();
      const tint = (a, b) => rgb(mixc(a, b, k || 0)); c.fillStyle = tint([.17, .12, .17], [.52, .22, .20]); c.beginPath(); c.ellipse(-6, -11, 3.6, 6.8, -.05, 0, TAU); c.fill(); c.fillStyle = tint([.30, .26, .28], [.80, .62, .48]); c.beginPath(); c.arc(-6, -18.6, 2.6, 0, TAU); c.fill(); c.fillStyle = tint([.15, .12, .15], [.34, .20, .15]); c.beginPath(); c.arc(-5.5, -19.3, 2.8, Math.PI * 1.05, TAU * 1.02); c.fill(); /* her suitcase */ c.fillStyle = tint([.16, .13, .14], [.46, .31, .19]); c.fillRect(-2.6, -9.5, 4.6, 5);
      c.strokeStyle = dark; c.lineWidth = 1.1; c.beginPath(); c.moveTo(4, -9); c.lineTo(14, 2.5); c.moveTo(5, -8); c.lineTo(20, 0); c.stroke(); c.beginPath(); c.ellipse(15, 3, 2.6, 1, .8, 0, TAU); c.ellipse(21.5, .8, 2.6, 1, .5, 0, TAU); c.fill();
      lamp(-15, -12, 1.7);
    }
  };

  LH.drawShip = function (c, o) {
    // o: x y scale kind lit(0..1) t col alpha
    const col = o.col, k = o.lit;
    const dark = rgb(mixc(mixc(col.fog, col.sea, .62), [.10, .09, .10], k * .8));
    const mid = rgb(mixc(mixc(col.fog, col.sea, .35), [.96, .84, .66], k * .72));
    c.save(); c.translate(o.x, o.y + Math.sin(o.t * .8) * 1.6 * o.scale);
    c.globalAlpha = o.alpha;
    // reflection
    c.save(); c.scale(o.scale, -o.scale * .42); c.globalAlpha = o.alpha * .26; SHIP[o.kind](c, dark, dark, () => { }, o.empty ? -1 : 0); c.restore();
    c.rotate(Math.sin(o.t * .55) * .018); c.scale(o.scale, o.scale);
    const lamps = []; SHIP[o.kind](c, dark, mid, (x, y, r) => lamps.push([x, y, r]), o.empty ? -1 : k);
    if (o.kind === 'steamer') for (let i = 0; i < 9; i++) { const q = (o.t * .09 + i / 9) % 1; c.fillStyle = rgb(mixc(col.fog, [.12, .13, .17], .55), .26 * Math.sin(q * Math.PI)); c.beginPath(); c.arc(22 + q * 62 + Math.sin(i * 3 + o.t * .3) * 4, -53 - q * 30, 4 + q * 13, 0, TAU); c.fill(); }
    c.globalCompositeOperation = 'lighter';
    const la = clamp(.22 + o.lit * .78, 0, 1) * (o.lampA == null ? 1 : o.lampA);
    lamps.forEach(l => {
      const R = l[2] * 7, gr = c.createRadialGradient(l[0], l[1], 0, l[0], l[1], R);
      gr.addColorStop(0, `rgba(255,214,150,${.95 * la})`); gr.addColorStop(.18, `rgba(255,190,110,${.5 * la})`); gr.addColorStop(1, 'rgba(255,170,90,0)');
      c.globalAlpha = 1; c.fillStyle = gr; c.fillRect(l[0] - R, l[1] - R, R * 2, R * 2);
    });
    c.restore();
  };

  /* ---------- small sights at sea ---------- */
  const SIGHT = {
    whale(c, L, p, col, t, at) {
      const x = L.W * at - p * L.W * .05, y = L.hor + L.H * .13, s = L.U / 900 * .56;
      const up = Math.sin(clamp((p * 3) % 1, 0, 1) * Math.PI) * (p < 1 ? 1 : 0), end = p > .67;
      c.save(); c.beginPath(); c.rect(0, 0, L.W, y); c.clip(); const wg = c.createLinearGradient(0, y - 60 * s, 0, y); wg.addColorStop(0, rgb(mixc(col.sea, col.fog, .22), .95)); wg.addColorStop(.75, rgb(mixc(col.sea, col.fog, .34), .9)); wg.addColorStop(1, rgb(mixc(col.sea, col.fog, .5), .15)); c.fillStyle = wg;
      if (!end) { c.beginPath(); c.ellipse(x, y + 26 * s - up * 24 * s, 74 * s, 26 * s, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x + 34 * s, y + 6 * s - up * 22 * s); c.lineTo(x + 50 * s, y - 8 * s - up * 22 * s); c.lineTo(x + 56 * s, y + 8 * s - up * 18 * s); c.fill(); }
      else { const h = up * 56 * s; c.beginPath(); c.moveTo(x - 5 * s, y); c.quadraticCurveTo(x - 4 * s, y - h * .6, x - 32 * s, y - h); c.quadraticCurveTo(x - 8 * s, y - h * .95, x, y - h * .74); c.quadraticCurveTo(x + 8 * s, y - h * .95, x + 32 * s, y - h); c.quadraticCurveTo(x + 4 * s, y - h * .6, x + 5 * s, y); c.fill(); }
      c.restore();
      if (!end) { const q = (p * 3) % 1; if (q > .3 && q < .8) { const a = Math.sin((q - .3) / .5 * Math.PI); for (let i = 0; i < 9; i++) { c.fillStyle = rgb(mixc(col.fog, [1, 1, 1], .4), .07 * a); c.beginPath(); c.arc(x - 44 * s + Math.sin(i * 2.1) * 9 * s, y - (18 + i * 6 * (q + .3)) * s, (5 + i * 1.7) * s, 0, TAU); c.fill(); } } }
      for (let i = 0; i < 3; i++) { c.strokeStyle = rgb(mixc(col.fog, [1, 1, 1], .5), (.5 - i * .14) * up); c.lineWidth = (2.4 - i * .6) * s / .56 * .8; const w = (end ? 22 : 80) + i * 20 + (p * 90 % 14); c.beginPath(); c.ellipse(x, y + 1, w * s, (3.5 + i * 2) * s, 0, 0, TAU); c.stroke(); }
    },
    geese(c, L, p, col) {
      const x0 = lerp(L.W * 1.12, -L.W * .25, p), y0 = L.H * .17 + Math.sin(p * 5) * 9, s = L.U / 900;
      c.strokeStyle = rgb(mixc(col.top, [0, 0, .02], .35), .9); c.lineWidth = 2 * s; c.lineCap = 'round';
      for (let i = 0; i < 13; i++) { const k = i ? Math.ceil(i / 2) : 0, sd = i % 2 ? 1 : -1; const x = x0 + k * 26 * s + Math.sin(i * 9) * 4, y = y0 + sd * k * 11 * s + Math.sin(i * 5 + p * 9) * 3; const f = Math.sin(p * 150 + i * 1.3) * 5 * s; c.beginPath(); c.moveTo(x - 9 * s, y - f); c.quadraticCurveTo(x - 3 * s, y - 2 * s, x, y); c.quadraticCurveTo(x + 3 * s, y - 2 * s, x + 9 * s, y - f); c.stroke(); }
    },
    gulls(c, L, p, col) {
      const s = L.U / 900; c.strokeStyle = rgb(mixc(col.fog, [1, 1, 1], .45), .55 * Math.sin(p * Math.PI)); c.lineWidth = 1.8 * s; c.lineCap = 'round';
      for (let i = 0; i < 4; i++) { const a = p * 9 + i * 1.7, x = L.W * (.42 + i * .05) + Math.cos(a) * 90 * s, y = L.hor - 120 * s + Math.sin(a * 1.3) * 34 * s - i * 14 * s, f = Math.sin(p * 40 + i * 2) * 4 * s; c.beginPath(); c.moveTo(x - 13 * s, y - f); c.quadraticCurveTo(x - 5 * s, y - 5 * s, x, y); c.quadraticCurveTo(x + 5 * s, y - 5 * s, x + 13 * s, y - f); c.stroke(); }
    },
    seal(c, L, p, col) {
      const s = L.U / 900 * .58, x = L.W * (L.tall ? .9 : .52) + p * 26 * s, y = L.hor + L.H * (L.tall ? .22 : .30), up = smooth(0, .12, p) * smooth(1, .85, p);
      c.save(); c.beginPath(); c.rect(0, 0, L.W, y); c.clip(); c.fillStyle = rgb(mixc(col.sea, [.03, .04, .06], .55), .96);
      const h = up * 27 * s; c.beginPath(); c.ellipse(x, y - h + 16 * s, 12 * s, 17 * s, 0, 0, TAU); c.fill(); const tn = Math.sin(p * 7) * 4 * s; c.beginPath(); c.ellipse(x + tn, y - h + 10 * s, 8 * s, 6 * s, 0, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(x + tn + 7 * s, y - h + 11 * s, 7 * s, 4.4 * s, .15, 0, TAU); c.fill(); c.fillStyle = rgb([.8, .84, .88], .5 * up); c.beginPath(); c.arc(x + 4 * s + tn, y - h + 6 * s, 1.1 * s, 0, TAU); c.fill(); c.restore();
      c.strokeStyle = rgb(mixc(col.fog, [1, 1, 1], .3), .3 * up); c.lineWidth = 1; for (let i = 1; i < 3; i++) { c.beginPath(); c.ellipse(x, y, (18 + i * 13 + (p * 60 % 13)) * s, (3 + i * 1.6) * s, 0, 0, TAU); c.stroke(); }
    },
    passing(c, L, p, col, t) {
      const x = L.W * lerp(.50, 1.03, p), y0 = L.hor + L.H * .014, y = y0 - 7, a = Math.sin(p * Math.PI); c.fillStyle = rgb(mixc(col.sea, col.fog, .35), .9 * a); c.beginPath(); c.moveTo(x - 9, y0 - 3); c.lineTo(x + 15, y0 - 4); c.lineTo(x + 12, y0); c.lineTo(x - 7, y0); c.fill(); c.fillRect(x - 1, y0 - 7, 7, 4); c.strokeStyle = `rgba(255,205,150,${.30 * a})`; c.lineWidth = 1.4; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x - 4 + i, y0 + 3 + i * 3); c.lineTo(x + 5 - i, y0 + 3 + i * 3); c.stroke(); }
      const R = 10, gr = c.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, `rgba(255,220,170,${.8 * a})`); gr.addColorStop(1, 'rgba(255,190,120,0)'); c.fillStyle = gr; c.fillRect(x - R, y - R, R * 2, R * 2);
      c.fillStyle = `rgba(200,90,80,${.6 * a})`; c.beginPath(); c.arc(x + 12, y + 2, 1.2, 0, TAU); c.fill();
    },
    meteors(c, L, p) {
      for (let i = 0; i < 5; i++) {
        const st = i * .19 + .02, q = (p - st) / .022; if (q < 0 || q > 1) continue;
        const x = L.W * (.42 + ((i * 37) % 50) / 100), y = L.H * (.07 + ((i * 23) % 17) / 100), l = 170;
        const hx = x + q * l * 1.7, hy = y + q * l * .55, gr = c.createLinearGradient(hx, hy, hx - l, hy - l * .32);
        gr.addColorStop(0, `rgba(240,246,255,${.9 * Math.sin(q * Math.PI)})`); gr.addColorStop(1, 'rgba(200,220,255,0)'); c.strokeStyle = gr; c.lineWidth = 1.6; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx - l, hy - l * .32); c.stroke();
      }
    },
    buoy(c, L, p, col, t, at) {
      const s = L.U / 900, x = L.W * at, y = L.hor + L.H * .085, a = Math.sin(p * Math.PI), tilt = Math.sin(t * .9) * .16;
      c.save(); c.translate(x, y); c.rotate(tilt); c.globalAlpha = Math.min(1, a * 2) * .62; c.fillStyle = rgb(mixc(col.sea, col.fog, .52)); c.beginPath(); c.moveTo(-9 * s, 0); c.lineTo(-4 * s, -24 * s); c.lineTo(4 * s, -24 * s); c.lineTo(9 * s, 0); c.fill();
      const b = Math.pow(Math.max(0, Math.sin(t * 1.4)), 6), gr = c.createRadialGradient(0, -28 * s, 0, 0, -28 * s, 20 * s); gr.addColorStop(0, `rgba(190,255,200,${b})`); gr.addColorStop(1, 'rgba(120,230,150,0)'); c.fillStyle = gr; c.fillRect(-20 * s, -48 * s, 40 * s, 40 * s); c.restore(); c.strokeStyle = rgb(mixc(col.fog, [1, 1, 1], .3), .34 * Math.min(1, a * 2)); c.lineWidth = 1.2; for (let i = 0; i < 2; i++) { c.beginPath(); c.ellipse(x, y + 1, (13 + i * 9) * s, (2 + i * 1.6) * s, 0, 0, TAU); c.stroke(); }
    }
  };
  LH.SIGHT_LEN = { whale: 34, geese: 30, gulls: 40, seal: 26, passing: 75, meteors: 60, buoy: 60 };

  /* ---------- weather ---------- */
  const drops = []; for (let i = 0; i < 260; i++) drops.push([Math.random(), Math.random(), Math.random()]);
  function weather(c, v, L) {
    const a = v.precip; if (a < .01 || v.sky === 'clear') return;
    const lx = L.lamp.x, ly = L.lamp.y, dx = Math.cos(v.beamAng), dy = Math.sin(v.beamAng), tn = Math.tan(v.beamWid * 1.5);
    const snow = v.sky === 'snow'; c.lineCap = 'round';
    for (const d of drops) {
      const z = .35 + d[2] * .65, sp = snow ? .035 + .05 * z : .75 + .6 * z;
      const y = ((d[1] + v.t * sp) % 1.06) * L.H, x = (((d[0] + v.t * (.012 + v.wind * .09) * z + (snow ? Math.sin(v.t * .5 + d[2] * 40) * .012 : 0)) % 1.1) - .05) * L.W;
      const al = (x - lx) * dx + (y - ly) * dy, pe = Math.abs((x - lx) * dy - (y - ly) * dx), lit = al > 0 && pe < al * tn + 6 ? v.beamInt / (1 + al / L.H) : 0;
      if (snow) { c.fillStyle = `rgba(${225 + 30 * lit},${232},${245 - 50 * lit},${a * (.22 + .3 * z + .5 * lit)})`; c.beginPath(); c.arc(x, y, (1 + z * 1.7) * L.U / 850, 0, TAU); c.fill(); }
      else { c.strokeStyle = `rgba(${190 + 65 * lit},${205 + 10 * lit},${225 - 45 * lit},${a * (.13 + .17 * z + .4 * lit)})`; c.lineWidth = .6 + z * .7; c.beginPath(); c.moveTo(x, y); c.lineTo(x - (2 + v.wind * 9) * z, y - 15 * z); c.stroke(); }
    }
  }

  LH.scene = {
    init(c) { cv = c; g = c.getContext('2d'); layout(); },
    resize() { layout(); LH.sky.resize(); LH.paint.resize(); },
    ctx() { return g; },
    begin() { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, LH.lay.W, LH.lay.H); return g; },
    /* Is this point on the island? Used by the playtest. */
    onIsland(x, y) { if (!island) return false; if (!island.mask) island.mask = island.getContext('2d').getImageData(0, 0, island.width, island.height).data; const px = Math.round(x * dpr), py = Math.round(y * dpr); return px >= 0 && py >= 0 && px < island.width && py < island.height && island.mask[(py * island.width + px) * 4 + 3] > 128; },
    drawSea(v, ship, sights) {
      const c = this.begin(), L = LH.lay, col = LH.sky.colours(v);
      if (!LH.sky.ok) { // plain sky for machines without WebGL
        const s = c.createLinearGradient(0, 0, 0, L.hor); s.addColorStop(0, rgb(col.top)); s.addColorStop(1, rgb(col.low)); c.fillStyle = s; c.fillRect(0, 0, L.W, L.hor);
        const w = c.createLinearGradient(0, L.hor, 0, L.H); w.addColorStop(0, rgb(mixc(col.low, col.sea, .55))); w.addColorStop(1, rgb(mixc(col.sea, [0, 0, 0], .4))); c.fillStyle = w; c.fillRect(0, L.hor, L.W, L.H - L.hor);
        c.save(); c.translate(L.lamp.x, L.lamp.y); c.rotate(v.beamAng); const R = L.W, b = c.createLinearGradient(0, 0, R, 0); b.addColorStop(0, `rgba(255,210,140,${.55 * v.beamInt})`); b.addColorStop(1, 'rgba(255,210,140,0)'); c.fillStyle = b; const e = R * Math.tan(v.beamWid * 1.3); c.beginPath(); c.moveTo(0, -3); c.lineTo(R, -e); c.lineTo(R, e); c.lineTo(0, 3); c.fill(); c.restore();
      }
      (sights || []).forEach(s => { if (s.p > 0 && s.p < 1) { c.save(); SIGHT[s.kind](c, L, s.p, col, v.t, s.x || .75); c.restore(); } });
      if (ship && ship.alpha > .005) LH.drawShip(c, Object.assign({ col, t: v.t }, ship));
      const key = [v.season, v.night === 17, v.dawn.toFixed(1), L.W, L.H].join();
      if (key !== islandKey) { islandKey = key; buildIsland(v); }
      c.drawImage(island, 0, 0, L.W, L.H);
      if (v.night === 15) { // the last of the harbour ice, rocking by the jetty
        const r = LH.rng(515); for (let i = 0; i < 26; i++) { const k = r(), px = L.lamp.x + L.U * (.50 + k * .42), py = L.lamp.y + L.U * (.335 + .13 + r() * .30 - k * .10) + Math.sin(v.t * .6 + i) * 1.5, w = L.U * r.range(.014, .046) * (.6 + (py - L.hor) / L.H * 1.6); c.fillStyle = rgb(mixc([.60, .69, .80], col.sea, .38), .82); c.beginPath(); for (let q = 0; q < 7; q++) { const a = q / 7 * TAU, d = r.range(.75, 1.1); c.lineTo(px + Math.cos(a) * w * d, py + Math.sin(a) * w * .22 * d); } c.closePath(); c.fill(); c.strokeStyle = rgb([.80, .87, .95], .35); c.lineWidth = 1; c.stroke(); }
      }
      // foam where the sea meets the rocks
      const fb = L.lamp.y + L.U * .335, fx = [[.405, .150], [.432, .176], [.472, .215], [.490, .275], [.538, .332], [.556, .43]], fc = mixc(col.fog, [1, 1, 1], .45);
      c.lineCap = c.lineJoin = 'round';
      for (let k = 0; k < 2; k++) { const q = .5 + .5 * Math.sin(v.t * .5 - k * 1.3), ox = (.004 + k * .013 + q * .009) * L.U, X = p => L.lamp.x + p[0] * L.U + ox, Y = p => fb + p[1] * L.U; c.strokeStyle = rgb(fc, (.34 - k * .16) * (.45 + .55 * q)); c.lineWidth = (4 - k * 1.5) * L.U / 900; c.beginPath(); c.moveTo(X(fx[0]), Y(fx[0])); for (let i = 1; i < fx.length - 1; i++) c.quadraticCurveTo(X(fx[i]), Y(fx[i]), (X(fx[i]) + X(fx[i + 1])) / 2, (Y(fx[i]) + Y(fx[i + 1])) / 2); c.stroke(); }
      // the lamp itself
      const lx = L.lamp.x, ly = L.lamp.y, U = L.U, gA = v.glow;
      if (gA > .01) {
        c.save(); c.globalCompositeOperation = 'lighter';
        const R = U * .05, gr = c.createRadialGradient(lx, ly, 0, lx, ly, R); gr.addColorStop(0, `rgba(255,240,205,${Math.min(1, gA)})`); gr.addColorStop(.22, `rgba(255,205,130,${.65 * gA})`); gr.addColorStop(1, 'rgba(255,180,90,0)');
        c.fillStyle = gr; c.fillRect(lx - R, ly - R, R * 2, R * 2);
        if (v.beamInt > .02) { const len = U * .13, w0 = U * .007, w1 = w0 + len * Math.tan(v.beamWid) * 1.1; c.translate(lx, ly); c.rotate(v.beamAng); for (let i = 0; i < 4; i++) { const q = 1.25 - i * .3, b = c.createLinearGradient(0, 0, len, 0); b.addColorStop(0, `rgba(255,226,170,${.24 * v.beamInt})`); b.addColorStop(.45, `rgba(255,216,150,${.17 * v.beamInt})`); b.addColorStop(1, 'rgba(255,205,130,0)'); c.fillStyle = b; c.beginPath(); c.moveTo(0, -w0 * q); c.lineTo(len, -w1 * q); c.lineTo(len, w1 * q); c.lineTo(0, w0 * q); c.fill(); } }
        c.restore();
      }
      weather(c, v, L);
      return c;
    }
  };
})();
