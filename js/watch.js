/* The watch: keep the beam on one ship, breathe, and bring her in. */
(function () {
  const { TAU, clamp, lerp, smooth } = LH.math;

  LH.Watch = class {
    constructor(cfg, view, o) {
      this.c = cfg; this.v = view; this.r = LH.rng(cfg.seed + 5); this.t = 0; this.s = o.from || 0; this.time = cfg.minutes * 60 / (o.quick || 1);
      this.still = !cfg.ship; this.b = 0; this.hold = false; this.mark = 0; this.inLen = 0; this.steady = .6; this.good = 0; this.scatter = 0; this.power = o.power == null ? 0 : o.power;
      this.lit = 0; this.dark = 0; this.warned = false; this.leaving = 0; this.arrive = 0; this.done = false; this.horns = 0; this.alpha = 0; this.guide = 1; this.reduced = o.reduced;
      this.line = ''; this.lt = 0; this.nextThought = 38; this.thoughts = this.r.shuffle(this.still ? LH.THOUGHTS.quiet : LH.THOUGHTS.any); this.tut = 0; this.n = cfg.n;
      const r = this.r; const f = r.range(1.5, 3); this.w = [[f, r() * TAU, r.range(.4, .8) / (TAU * f)], [r.range(.8, 1.6), r() * TAU, r.range(.012, .028)]]; // [waves, phase, size]
      this.sights = (cfg.sights || []).map(s => ({ kind: s.kind, at: s.at, p: 0, on: false })); if (cfg.event === 'whale' || cfg.event === 'geese' || cfg.event === 'meteors') this.sights.unshift({ kind: cfg.event, at: .12, p: 0, on: false });
      if (cfg.event === 'meteors') this.sights.push({ kind: 'meteors', at: .5, p: 0, on: false }, { kind: 'meteors', at: .8, p: 0, on: false });
      this.nextFlash = 14; view.beamAng = .35;
    }
    say(m, t) { this.line = m; this.lt = t || 7; }
    /* Her course: always inward, never backwards, ending alongside the jetty with clear water between her and the rocks. */
    shipAt(s) {
      const L = LH.lay, q = clamp(s, 0, 1), w = this.w, u = L.U / 900, boat = this.c.kind === 'rowboat' ? 1.5 : 1, half = { trawler: 36, steamer: 60, schooner: 62, rowboat: 18 }[this.c.kind];
      const k = lerp(.85, L.tall ? 1.35 : 2.0, Math.pow(q, 1.25)) * u * boat, k1 = (L.tall ? 1.35 : 2.0) * u * boat, x0 = L.W - half * .85 * u * boat - L.W * .02, x1 = Math.min(x0 - 20, L.lamp.x + L.U * .492 + half * k1 + 10 * u);
      const ease = q - Math.sin(q * w[0][0] * TAU + w[0][1]) * w[0][2] + Math.sin(w[0][1]) * w[0][2], end = 1 - Math.sin(w[0][0] * TAU + w[0][1]) * w[0][2] + Math.sin(w[0][1]) * w[0][2];
      const y0 = L.hor + L.H * .028, y1 = L.hor + L.U * .205, e = Math.sin(q * Math.PI);
      return { x: lerp(x0, x1, ease / end) + Math.sin(this.t * .07) * 3 * u * e, y: lerp(y0, y1, Math.pow(q, 1.3)) + e * Math.sin(q * w[1][0] * TAU + w[1][1]) * w[1][2] * L.H * .5, k };
    }
    /* A spot on the water well away from where the ship is and will be for the next while. */
    clearWater(sec) {
      const L = LH.lay, spots = L.tall ? [.84, .89, .94] : [.56, .64, .72, .80, .88, .94]; if (this.still) return spots[1];
      const xs = [0, .5, 1].map(k => this.shipAt(this.s + k * sec / this.time).x / L.W); const best = spots.map(x => [Math.min(...xs.map(q => Math.abs(q - x))), x]).sort((a, b) => b[0] - a[0])[0]; return best[0] * L.W < 215 * L.U / 900 ? null : best[1];
    }
    slip() { this.s = Math.max(0, this.s - .06); this.power = 0; this.dark = 0; }
    breathe(dt, hold) {
      if (hold !== this.hold) {
        const len = this.t - this.mark; this.mark = this.t;
        if (hold) { if (this.inLen > 2 && len > 2) { this.steady = Math.min(1, this.steady + .17); this.good++; } else if (this.inLen && (this.inLen < .8 || len < .8)) this.steady = Math.max(.25, this.steady - .10); }
        else this.inLen = len; this.hold = hold;
      }
      this.b = clamp(this.b + (hold ? dt / 4.2 : -dt / 5.6), 0, 1); this.steady = Math.max(.3, this.steady - dt * .011);
    }
    update(dt, inp) {
      this.t += dt; const L = LH.lay, v = this.v, c = this.c; this.lt -= dt; if (this.lt <= 0) this.line = '';
      this.power = Math.min(1, this.power + dt * .35); this.breathe(dt, inp.down || inp.space);
      // beam: heavy, and shy of quick hands
      if (inp.speed > 1.15) { this.scatter = Math.min(1, this.scatter + dt * 2.4); if (this.scatter > .8 && this.lt < 2 && this.t > 8) this.say('Slower.', 4); }
      this.scatter = Math.max(0, this.scatter - dt * .38);
      const want = clamp(Math.atan2(inp.y - L.lamp.y, Math.max(20, inp.x - L.lamp.x)), -.30, 1.30), gust = (Math.sin(this.t * .37) * .6 + Math.sin(this.t * .83 + 1) * .4) * c.wind * .055;
      v.beamAng += (want + gust - v.beamAng) * (1 - Math.exp(-dt * 1.7)); const jit = this.reduced ? 0 : this.scatter * .012 * Math.sin(this.t * 31);
      v.beamWid = (.072 - .020 * c.fog + .022 * this.b + .03 * this.scatter); v.beamInt = this.power * (.42 + .58 * this.b) * (.60 + .40 * this.steady) * (1 - .68 * this.scatter); v.beamAng += jit * dt * 8; v.glow = this.power * (.55 + .40 * this.b); v.swell = this.b;
      this.guide += ((this.good < (this.n <= 2 ? 5 : 3) || this.steady < .45 ? 1 : 0) - this.guide) * dt * .5;

      // sky events
      const fade = smooth(.06, .28, this.s) * smooth(1.05, .92, this.s);
      v.aurora += ((c.event === 'aurora' ? fade : 0) - v.aurora) * dt * .3; v.bio += ((c.event === 'glow' ? .25 + .75 * fade : 0) - v.bio) * dt * .3;
      v.flash *= Math.exp(-dt * 2.6); if (c.event === 'lightning') { this.nextFlash -= dt; if (this.nextFlash < 0) { this.nextFlash = this.r.range(13, 30); if (!this.reduced) v.flash = this.r.range(.22, .42); LH.audio.thunder(); } }
      for (const q of this.sights) { if (!q.on && this.s >= q.at) { q.on = true; q.x = this.clearWater(LH.SIGHT_LEN[q.kind]); if (q.x == null && /whale|buoy/.test(q.kind)) { q.p = 1; continue; } if (LH.audio[q.kind === 'gulls' ? 'gull' : q.kind]) LH.audio[q.kind === 'gulls' ? 'gull' : q.kind](); } if (q.on && q.p < 1) { const was = q.p; q.p += dt / LH.SIGHT_LEN[q.kind]; if (q.kind === 'whale' && Math.floor(was * 3 + .7) !== Math.floor(q.p * 3 + .7) && q.p < .7) LH.audio.blow(); if (q.kind === 'buoy' && Math.floor(was * 12) !== Math.floor(q.p * 12)) LH.audio.bell(.5, .012); } }

      if (this.still) return this.quietNight(dt);
      v.fog += (c.fog * (1 - .12 * this.steady) - v.fog) * dt * .12;

      const p = this.shipAt(this.s), an = Math.atan2(p.y - 12 * p.k - L.lamp.y, p.x - L.lamp.x), diff = Math.abs(an - v.beamAng);
      const now = smooth(v.beamWid * 1.75, v.beamWid * .75, diff) * clamp(v.beamInt * 1.9, 0, 1) * smooth(9, 14, this.t) * (this.leaving ? 0 : 1); this.lit += (now - this.lit) * Math.min(1, dt * 1.8);
      const appear = smooth(8, 16, this.t);
      if (this.arrive) { this.arrive += dt; this.alpha = 1; if (this.arrive > 11) this.done = true; this.place = this.shipAt(1); this.shipLit = .9; return; }
      if (this.leaving) { // she turns for open water, and comes round again
        this.leaving += dt; this.alpha = Math.max(0, 1 - this.leaving / 7); if (this.leaving > 16) { this.leaving = 0; this.dark = 0; this.warned = false; this.s *= .6; this.t = 7; this.mark = 0; this.say('There she is again. Take your time.', 8); } this.place = p; this.place.x += this.leaving * L.W * .006; this.shipLit = 0; return;
      }
      this.alpha = appear * (.13 + .87 * this.lit) * (1 - .35 * c.fog * (1 - this.lit)); this.place = p; this.shipLit = this.lit;
      this.s += dt * this.lit * (.62 + .38 * this.steady) / this.time; if (this.t > 16) { if (this.lit < .22) this.dark += dt; else { this.dark = Math.max(0, this.dark - dt * 2.5); if (this.dark < 1) this.warned = false; } }
      const pan = clamp(p.x / L.W * 2 - 1, -.8, .8), pitch = { trawler: 116, steamer: 82, schooner: 138, rowboat: 0 }[c.kind];
      const horn = near => pitch ? LH.audio.horn(pan, near, pitch) : LH.audio.bell(pan, .03 + .04 * near);
      if (this.t > 10 && this.horns === 0) { this.horns = 1; horn(.12); } const third = 1 + Math.floor(this.s * 3); if (third > this.horns && this.s < .98) { this.horns = third; horn(this.s); }
      if (this.dark > 14 && !this.warned) { this.warned = true; horn(.3 + this.s * .5); this.say('She cannot see you. Look for her lamp.', 9); }
      if (this.dark > 48) { this.leaving = .01; this.say('She has turned back. Wait. She will come round.', 12); }

      // first nights: teach one thing at a time
      if (this.n <= 2 && !this.leaving) {
        if (this.tut === 0 && this.t > 3) { this.tut = 1; this.say('Move the light slowly.', 8); }
        else if (this.tut === 1 && this.t > 14) { this.tut = 2; this.say('Find her lamp in the fog. Rest the beam on it.', 10); }
        else if (this.tut === 2 && this.lit > .5 && this.t > 24) { this.tut = 3; this.say(LH.touch ? 'Press and hold to breathe in. Lift your finger to breathe out.' : 'Hold Space or the mouse to breathe in. Let go to breathe out.', 12); }
        else if (this.tut === 3 && this.good > 2) { this.tut = 4; this.say('That is all of it. Stay with her.', 7); }
      }
      this.think(dt); if (this.s >= 1) { this.s = 1; this.arrive = .01; horn(1); setTimeout(() => horn(.8), 3600); this.say(c.kind === 'rowboat' ? 'She is at the landing.' : `${c.ship} is past the rocks. She is safe.`, 11); LH.audio.settle(); }
    }
    think(dt) { this.nextThought -= dt * (this.lt > 0 ? 0 : 1); if (this.nextThought < 0 && this.dark < 4) { this.nextThought = this.r.range(34, 56); if (this.thoughts.length) this.say(this.thoughts.pop(), 8); } }
    quietNight(dt) {
      this.s += dt * (.45 + .55 * this.steady) * (1 - this.scatter) / this.time; const v = this.v; v.fog += ((.95 - .85 * smooth(0, .8, this.s)) - v.fog) * dt * .2; v.stars += ((.3 + 1.0 * smooth(.2, .9, this.s)) - v.stars) * dt * .3;
      if (!this.tut && this.t > 4) { this.tut = 1; this.say('Nothing to look for tonight. Just breathe.', 10); this.nextThought = 26; } this.think(dt); if (this.s >= 1) { this.arrive += dt; if (this.arrive > 4) this.done = true; }
    }
    draw() {
      const c = this.c, v = this.v, ship = this.place && !this.still ? { x: this.place.x, y: this.place.y, scale: this.place.k, kind: c.kind, lit: this.shipLit, alpha: this.alpha, lampA: this.leaving ? Math.max(0, 1 - this.leaving / 9) : 1 } : null;
      const g = LH.scene.drawSea(v, ship, this.sights), L = LH.lay;
      if (this.guide > .02) { // the breath, small, at the foot of the picture
        const x = L.W / 2, y = L.H - Math.max(64, L.H * .10), a = this.guide * this.power, R = 25; g.save(); g.globalAlpha = a; g.strokeStyle = 'rgba(255,226,180,.40)'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke();
        const q = g.createRadialGradient(x, y, 0, x, y, 5 + R * this.b); q.addColorStop(0, 'rgba(255,222,165,.85)'); q.addColorStop(1, 'rgba(255,190,110,.12)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, 5 + (R - 5) * this.b, 0, TAU); g.fill();
        g.fillStyle = 'rgba(247,233,210,.85)'; g.font = `italic 17px ${LH.FONT}`; g.textAlign = 'center'; g.fillText(this.hold ? (this.b > .98 ? 'and let go' : 'in') : (this.b < .02 ? 'hold to breathe in' : 'out'), x, y + R + 23); g.restore();
      }
    }
  };
})();
