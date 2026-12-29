/* A robot player, injected into the page by tools/playtest.mjs. It plays with the same inputs a person has,
   in fast simulated time, and after every step checks that the picture makes sense. */
(function () {
  const D = LH.debug, L = () => LH.lay, $ = s => document.querySelector(s); D.paused = true;
  const B = window.BOT = { issues: [], times: {}, t: 0 }; const seen = new Set();
  const bad = (what, extra) => { const stage = B.stage || D.mode; const k = stage + what; if (seen.has(k)) return; seen.add(k); B.issues.push({ stage, what, extra: extra == null ? '' : String(extra).slice(0, 160) }); };
  addEventListener('error', e => bad('script error', e.message)); addEventListener('unhandledrejection', e => bad('script error', e.reason && e.reason.message));
  const r = LH.rng(99), move = (x, y) => { const i = D.inp; i.dx += Math.hypot(x - i.x, y - i.y); i.x = x; i.y = y; };
  const box = e => { const b = e.getBoundingClientRect(); return { x0: b.left, y0: b.top, x1: b.right, y1: b.bottom }; }, hit = (a, b, m) => a.x0 < b.x1 - (m || 0) && a.x1 > b.x0 + (m || 0) && a.y0 < b.y1 - (m || 0) && a.y1 > b.y0 + (m || 0);
  const shown = e => { for (let p = e; p && p !== document.body; p = p.parentElement) { const c = getComputedStyle(p); if (c.display === 'none' || c.visibility === 'hidden') return false; } return e.textContent.trim() || e.tagName === 'TEXTAREA'; };
  function textBox(e) { const q = document.createRange(); q.selectNodeContents(e); const b = q.getBoundingClientRect(); return { x0: b.left, y0: b.top, x1: b.right, y1: b.bottom }; }

  B.checkText = () => {
    const l = L(), v = D.view, scroll = $('#letter').classList.contains('on'), els = [...document.querySelectorAll('#task.on h2,#task.on p,#line.on,.panel.on p,.panel.on label,.panel.on button')].filter(shown), bs = els.map(e => [e, textBox(e)]);
    for (const [e, b] of bs) { if (b.x1 - b.x0 < 1) continue; if (b.x0 < 6 || b.x1 > l.W - 6) bad('text runs off the side', e.textContent.slice(0, 40)); if (!scroll && (b.y0 < 4 || b.y1 > l.H - 4)) bad('text runs off the top or bottom', e.textContent.slice(0, 40)); }
    const cb = [...document.querySelectorAll('#corner svg, #sound span')].map(box).filter(b => b.x1 > b.x0); for (const [e, b] of bs) if (cb.some(q => hit(b, q))) bad('text under the corner buttons', e.textContent.slice(0, 40));
    for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) if (hit(bs[i][1], bs[j][1], 3)) bad('two texts overlap', bs[i][0].textContent.slice(0, 30) + ' / ' + bs[j][0].textContent.slice(0, 30));
    if (D.mode !== 'chore' && !scroll) { const R = l.H * .037, m = { x0: v.moonX * l.W - R, x1: v.moonX * l.W + R, y0: (1 - v.moonY) * l.H - R, y1: (1 - v.moonY) * l.H + R }; for (const [e, b] of bs) if (v.dawn < .5 && hit(b, m)) bad('text over the moon', e.textContent.slice(0, 40)); const lamp = { x0: l.lamp.x - l.U * .05, x1: l.lamp.x + l.U * .05, y0: l.lamp.y - l.U * .08, y1: l.lamp.y + l.U * .33 }; for (const [e, b] of bs) if (hit(b, lamp)) bad('text over the lighthouse', e.textContent.slice(0, 40)); }
    if (scroll) { const el = $('#letter'), b = box($('#letter button')); if (b.y1 > l.H && el.scrollHeight <= el.clientHeight + 1) bad('letter button cannot be reached'); if (b.y1 > l.H) B.scrolls = true; }
  };

  /* ---------- chores ---------- */
  const PLAY = {
    stairs(a) { if (B.ct - (B.lp || -9) > 1.0 + r() * .25) { B.lp = B.ct; a.press(); } },
    wick(a) { const G = a.geo(L()), m = Math.min(L().W, L().H), sp = .15 * m, len = G.w + 40, k = (B.ct * sp / len) % 2, x = G.x0 - 20 + len * (k < 1 ? k : 2 - k); const y = G.y - (a.passes - a.pass) * G.layer; B.wy = B.ct < .1 || !B.wy ? y : B.wy + (y - B.wy) * .03; move(x, B.wy + Math.sin(B.ct * 2) * 4); },
    clock(a) { const G = a.geo(L()); B.an = (B.an || 0) + a.dir * D.dt * (2.3 + Math.sin(B.ct) * .4); move(G.x + Math.cos(B.an) * G.r * 1.15, G.y + Math.sin(B.an) * G.r * 1.15); },
    lens(a) { const G = a.geo(L()), row = (B.ct * .045) % 2; move(G.x + Math.sin(B.ct * 1.0) * G.r * .97, G.y + ((row < 1 ? row : 2 - row) * 2 - 1) * G.r * .97); },
    oil(a) { D.inp.space = a.tilt < .62; }, kettle() { }
  };
  function choreName(a) { return Object.keys(LH.CHORES).find(k => a instanceof LH.CHORES[k]); }
  function frameOf(name, a) { const G = a.geo && a.geo(L()), l = L(); if (name === 'lens') return { x0: G.x - G.r * 1.08, x1: G.x + G.r * 1.08, y0: G.y - G.r * 1.08, y1: G.y + G.r * 1.08 }; if (name === 'clock') return { x0: G.x - G.r * 2.32, x1: G.x + G.r * 1.75, y0: G.y - G.r * 1.75, y1: G.y + G.r * 1.7, wx: G.x + G.r * 2.5 }; if (name === 'wick') return { x0: G.x0, x1: G.x0 + G.w, y0: G.y - G.layer * a.passes - 10, y1: l.H * .82 }; return null; }
  /* The keeper must be fully visible at every point of the climb: compare the picture with and without them. */
  function keeperCheck(a) {
    const l = L(), K = a.keeperAt(l), c = LH.scene.ctx(), d = c.canvas.width / l.W, bx = Math.round((K.x - 34 * K.s) * d), by = Math.round((K.y - 112 * K.s) * d), w = Math.round(62 * K.s * d), h = Math.round(112 * K.s * d);
    D.draw(); const p1 = c.getImageData(bx, by, w, h).data; a.hideKeeper = true; D.draw(); const p2 = c.getImageData(bx, by, w, h).data; a.hideKeeper = false; let n = 0; for (let i = 0; i < p1.length; i += 4) if (Math.abs(p1[i] - p2[i]) + Math.abs(p1[i + 1] - p2[i + 1]) + Math.abs(p1[i + 2] - p2[i + 2]) > 30) n++;
    const f = n / (w * h); B.keeper = Math.min(B.keeper || 1, f); if (f < .33) bad('keeper is hidden', 'visible share ' + f.toFixed(2) + ' at step ' + a.i); if (by < 0 || bx < 0 || bx + w > l.W * d || by + h > l.H * d) bad('keeper is off screen'); const task = $('#task.on h2'); if (task && hit(textBox(task), { x0: bx / d, y0: by / d, x1: (bx + w) / d, y1: (by + h) / d })) bad('text over the keeper');
  }
  B.chore = sec => {
    const a = D.act; if (!a || D.mode !== 'chore') return { over: true }; const name = choreName(a); B.stage = 'chore ' + name; if (B.cur !== a) { B.cur = a; B.ct = 0; B.lp = -9; B.an = 0; B.nudges = 0; B.pn = ''; const f = frameOf(name, a); if (f) { const l = L(); if (f.x0 < 0 || f.x1 > l.W || f.y1 > l.H || (f.wx || 0) > l.W) bad('chore does not fit the screen', JSON.stringify(f)); const t = textBox($('#task p')); if (t.y1 > f.y0 + 4 && t.x1 > f.x0 && t.x0 < f.x1) bad('instructions cover the chore', Math.round(t.y1 - f.y0) + 'px'); } }
    D.dt = 1 / 30; let k = 0; for (let i = 0; i < sec * 30 && !(a.done && a.finish > 2.2); i++) { B.ct += D.dt; if (!a.done) PLAY[name](a); D.tick(D.dt); if (a.nudge && a.nudge !== B.pn && !/kettle/.test(name)) B.nudges++; B.pn = a.nudge; if (name === 'stairs') { a.pos += (a.i - a.pos) * .16; if (a.i !== B.ki && a.i % 3 === 0) { B.ki = a.i; keeperCheck(a); } } else if (++k % 6 === 0) D.draw(); }
    D.inp.space = false; D.draw(); if (a.done && !a.counted) { a.counted = true; B.times[name] = Math.round(B.ct); if (B.ct < 18) bad('chore is over too soon', B.ct.toFixed(0) + 's'); if (B.ct > 110) bad('chore drags on', B.ct.toFixed(0) + 's'); if (B.nudges > 2) bad('steady play is told off', B.nudges + ' times'); }
    if (!a.done && B.ct > 200) bad('chore cannot be finished'); return { name, done: a.done, t: B.ct, over: a.done || B.ct > 200 };
  };

  /* ---------- the watch ---------- */
  const HALF = { trawler: 36, steamer: 60, schooner: 62, rowboat: 18 }, TALL = { trawler: 46, steamer: 54, schooner: 67, rowboat: 24 };
  const sightBox = q => { const l = L(), u = l.U / 900; if (q.kind === 'whale') { const x = l.W * ((q.x || .75) - .05 * q.p), y = l.hor + l.H * .13; return { x0: x - 46 * u, x1: x + 36 * u, y0: y - 32 * u, y1: y }; } if (q.kind === 'seal') { const x = l.W * (l.tall ? .9 : .52) + q.p * 26 * u, y = l.hor + l.H * (l.tall ? .22 : .30); return { x0: x - 14 * u, x1: x + 14 * u, y0: y - 28 * u, y1: y }; } if (q.kind === 'buoy') { const x = l.W * (q.x || .75), y = l.hor + l.H * .085; return { x0: x - 9 * u, x1: x + 9 * u, y0: y - 30 * u, y1: y }; } return null; };
  B.watch = (sec, mode) => {
    const a = D.act; if (!a || D.mode !== 'watch') return { over: true }; B.stage = 'watch'; if (B.cur !== a) { B.cur = a; B.ct = 0; B.last = null; B.ax = D.inp.x; B.ay = D.inp.y; B.back = 0; } const l = L(), v = D.view, c = LH.now;
    for (let i = 0; i < sec * 30 && !a.done; i++) {
      B.ct += 1 / 30; const p = a.place;
      if (p && mode !== 'lost') { const tx = p.x + Math.sin(B.ct * .7) * 8, ty = p.y - 12 * p.k + Math.sin(B.ct * 1.1) * 7; B.ax += (tx - B.ax) * .03; B.ay += (ty - B.ay) * .03; move(B.ax, B.ay); } else if (mode === 'lost') { B.ax += (l.W * .7 - B.ax) * .03; B.ay += (l.H * .1 - B.ay) * .03; move(B.ax, B.ay); }
      D.inp.space = (a.t % 10) < 4.3; D.tick(1 / 30);
      if (p && a.place && !a.still) {
        const q = a.place, w = HALF[c.kind] * q.k, now = { x: q.x, y: q.y, k: q.k };
        if (B.last && !a.leaving && !B.wasLeaving) { const dx = now.x - B.last.x, dy = now.y - B.last.y; if (Math.hypot(dx, dy) > 4) bad('ship jumps', Math.hypot(dx, dy).toFixed(1) + 'px at ' + a.s.toFixed(2)); if (dx > .02 && a.alpha > .2) { B.back += dx; if (B.back > 12) bad('ship sails backwards', B.back.toFixed(0) + 'px by ' + a.s.toFixed(2)); } if (now.k < B.last.k - .002 && !a.leaving) bad('ship shrinks'); }
        B.wasLeaving = !!a.leaving; B.last = now;
        if (i % 15 === 0 && a.alpha > .1 && !a.leaving) {
          if (now.x + w > l.W + 4 || now.x - w < 0) bad('ship is cut off by the edge', 'at ' + a.s.toFixed(2)); if (now.y < l.hor + 2) bad('ship floats above the horizon');
          for (let k = -1; k <= 1; k += .25) if (LH.scene.onIsland(now.x + k * w, now.y - 3) || LH.scene.onIsland(now.x + k * w, now.y - TALL[c.kind] * .4 * now.k)) { bad('ship is behind or on the island', 'at ' + a.s.toFixed(2) + ' x=' + Math.round(now.x)); break; }
          const sb = { x0: now.x - w, x1: now.x + w, y0: now.y - TALL[c.kind] * now.k, y1: now.y }; for (const g of a.sights) if (g.p > 0 && g.p < 1) { const b = sightBox(g); if (b && hit(b, sb)) bad(g.kind + ' runs into the ship', 'at ' + a.s.toFixed(2)); if (b && LH.scene.onIsland((b.x0 + b.x1) / 2, b.y1)) bad(g.kind + ' is on the island'); if (g.kind === 'meteors' && c.sky !== 'clear') bad('falling stars through ' + c.sky); }
          const need = Math.atan2(now.y - 12 * now.k - l.lamp.y, now.x - l.lamp.x); if (need > 1.28 || need < -.28) bad('beam cannot reach the ship');
          const t = $('#line.on'); if (t && t.textContent && hit(textBox(t), sb)) bad('text over the ship', t.textContent.slice(0, 40)); const h = $('#task.on h2'); if (h && hit(textBox(h), sb)) bad('title over the ship');
        }
        if (a.lit > .6 && B.ct > 20 && !B.found) { B.found = B.ct; if (B.ct > 60) bad('ship is hard to find', B.ct.toFixed(0) + 's'); }
      }
    }
    D.inp.space = false; if (c.sky !== 'clear' && v.aurora > .2) bad('northern lights through ' + c.sky); if (c.sky === 'snow' && c.season !== 'winter') bad('snow outside winter');
    D.draw(); if (a.done) { B.times.watch = Math.round(B.ct); if (mode !== 'lost' && B.ct > 600) bad('watch drags on', B.ct.toFixed(0) + 's'); if (B.ct < 120) bad('watch is over too soon', B.ct.toFixed(0) + 's'); } if (B.ct > 900) bad('watch cannot be finished'); return { s: a.s, t: B.ct, over: a.done || B.ct > 900, lit: a.lit };
  };
  /* Leaving must put the lamp out, cost a little, and be mended by holding Space. */
  B.leave = () => {
    const a = D.act; B.stage = 'leaving'; const was = a.s; a.s = Math.max(a.s, .12); const s0 = a.s; dispatchEvent(new Event('blur')); if (!D.away) bad('leaving does not put the lamp out'); B.settle(3); if (D.view.beamInt > .05) bad('beam still lit while away'); if (a.s > s0 - .01) bad('leaving costs nothing'); if (a.s < was - .13) bad('leaving costs too much');
    dispatchEvent(new Event('focus')); D.inp.space = true; B.settle(4.5); D.inp.space = false; if (D.away) bad('lamp cannot be relit'); B.last = null; B.settle(3); if (D.view.beamInt < .05) bad('beam does not come back');
  };
  B.settle = sec => { for (let i = 0; i < sec * 30; i++) D.tick(1 / 30); D.draw(); };
  B.voices = () => { const c = LH.now, need = [c.open, c.note, c.ask, ...LH.letterParts(c).map(p => p.text)]; for (const t of need) if (!LH.voice.has(t)) bad('line has no recording', t.slice(0, 50)); };
})();
