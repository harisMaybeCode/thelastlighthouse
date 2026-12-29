/* Sea, wind, rain, horn, lamp and tools are made live. Music is one long quiet track per season. */
(function () {
  let ac, master, verb, noise, muted = false, on = false;
  const ch = {};
  const now = () => ac.currentTime;
  const ramp = (p, v, t) => { p.cancelScheduledValues(now()); p.setTargetAtTime(v, now(), t); };

  function buildNoise(sec, brown) {
    const b = ac.createBuffer(1, ac.sampleRate * sec, ac.sampleRate), d = b.getChannelData(0); let l = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { l = (l + .02 * w) / 1.02; d[i] = l * 3.4; } else d[i] = w; }
    const n = Math.floor(ac.sampleRate * .5); // soften the loop point
    for (let i = 0; i < n; i++) { const k = i / n; d[i] = d[i] * k + d[d.length - n + i] * (1 - k); }
    return b;
  }
  function loop(buf, rate, filters, pan) {
    const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.loopEnd = buf.duration - .5; s.playbackRate.value = rate;
    let n = s; const fs = filters.map(f => { const q = ac.createBiquadFilter(); q.type = f[0]; q.frequency.value = f[1]; q.Q.value = f[2] || .5; n.connect(q); n = q; return q; });
    const g = ac.createGain(); g.gain.value = 0; n.connect(g);
    const p = ac.createStereoPanner(); p.pan.value = pan || 0; g.connect(p); p.connect(master); s.start(0, Math.random() * 4);
    return { g: g.gain, f: fs, p: p.pan };
  }

  function boot() {
    ac = new (window.AudioContext || window.webkitAudioContext)(); if (navigator.audioSession) try { navigator.audioSession.type = 'playback'; } catch (e) { } // heard even with the phone's ring switch off
    makePlayers();
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.connect(ac.destination);
    master = ac.createGain(); master.gain.value = 0; master.connect(comp);
    const ir = ac.createBuffer(2, ac.sampleRate * 4, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < d.length; i++) { const t = i / d.length; l += ((Math.random() * 2 - 1) - l) * (.6 - .5 * t); d[i] = l * Math.pow(1 - t, 2.6); } }
    const cv = ac.createConvolver(); cv.buffer = ir; verb = ac.createGain(); verb.gain.value = .55; verb.connect(cv); cv.connect(master);
    noise = buildNoise(3, false); const brown = buildNoise(9, true);
    ch.sea = loop(brown, .8, [['lowpass', 420]], -.15);
    ch.surf = loop(brown, 1.7, [['bandpass', 900, .4]], .25);
    ch.wind = loop(brown, 1.1, [['bandpass', 380, 2.2]], .3);
    ch.wind2 = loop(brown, .7, [['bandpass', 620, 3.5]], -.4);
    ch.rain = loop(noise, .6, [['highpass', 1800], ['lowpass', 6500]], 0);
    ch.pour = loop(noise, .5, [['bandpass', 900, 1.4]], 0);
    ch.wipe = loop(noise, .7, [['bandpass', 2400, .8]], 0);
    ch.fire = loop(brown, 2.4, [['bandpass', 240, .7]], 0);
    ch.steam = loop(noise, .9, [['highpass', 3800]], 0);
    ch.flame = loop(brown, 1.4, [['lowpass', 180]], -.3);
  }

  function tone(f, t0, dur, vol, type, wet, atk, pan) {
    const o = ac.createOscillator(), g = ac.createGain(), p = ac.createStereoPanner(); o.type = type || 'sine'; o.frequency.value = f; p.pan.value = pan || 0;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + (atk || .01)); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    o.connect(g); g.connect(p); p.connect(master); if (wet) { const w = ac.createGain(); w.gain.value = wet; p.connect(w); w.connect(verb); }
    o.start(t0); o.stop(t0 + dur + .05); return o;
  }
  function puff(t0, dur, vol, type, f, q, wet, pan) {
    const s = ac.createBufferSource(); s.buffer = noise; const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q || 1; const g = ac.createGain(), p = ac.createStereoPanner(); p.pan.value = pan || 0;
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); s.connect(b); b.connect(g); g.connect(p); p.connect(master); if (wet) { const w = ac.createGain(); w.gain.value = wet; p.connect(w); w.connect(verb); }
    s.start(t0, Math.random() * 2); s.stop(t0 + dur + .05);
  }

  /* Music. Phones only let a player start inside a tap, but one that a tap has started once may play again later. So there are two
     players for the whole game, both woken by the first tap, and their loudness goes through Web Audio because iPhones ignore `volume`. */
  const SILENCE = 'data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA=='; let players = [], current = null, wantVol = .5;
  function makePlayers() {
    players = [0, 1].map(() => {
      const a = new Audio(), p = { a, v: 0, name: null, awake: false, g: null }; a.preload = 'auto';
      if (location.protocol !== 'file:') try { p.g = ac.createGain(); p.g.gain.value = 0; ac.createMediaElementSource(a).connect(p.g); p.g.connect(ac.destination); } catch (e) { p.g = null; }
      a.addEventListener('ended', () => { if (p.name) p.gap = setTimeout(() => { if (current === p.name && on && !document.hidden) a.play().catch(() => { }); }, 9000); }); return p;
    });
  }
  function wake() {
    if (!ac) return; if (ac.state !== 'running' && !resting) ac.resume().catch(() => { });
    players.forEach(p => { if (p.awake) return; if (p.name) { p.a.play().then(() => p.awake = true).catch(() => { }); return; } p.a.src = SILENCE; p.a.play().then(() => { p.awake = true; if (!p.name) p.a.pause(); }).catch(() => { }); });
  }
  let resting = null;
  ['touchend', 'click', 'keydown'].forEach(k => addEventListener(k, () => { if (!ac) try { boot(); } catch (e) { return; } wake(); }, true));

  const A = LH.audio = {
    get muted() { return muted; },
    get ctx() { return ac; },
    get playingMusic() { const p = players.find(q => q.name === current); return p && !p.a.paused && p.awake ? current : null; },
    get running() { return !!ac && ac.state === 'running'; },
    start() {
      if (!ac) { try { boot(); } catch (e) { console.error('No sound available:', e); return; } }
      on = true; wake(); ramp(master.gain, muted ? 0 : .9, 1.2);
    },
    mute(m) { muted = m; if (ac) ramp(master.gain, m || !on ? 0 : .9, .25); },
    /* Fade right down while the player is elsewhere. */
away(gone) {
      if (!ac) return; on = !gone; ramp(master.gain, gone || muted ? 0 : .9, gone ? .15 : 1); const p = players.find(q => q.name && q.name === current); clearTimeout(resting); resting = null;
      if (gone) { if (p) p.a.pause(); resting = setTimeout(() => ac.suspend().catch(() => { }), 400); } else { ac.resume().catch(() => { }); if (p) p.a.play().catch(() => { }); }
    },
music(name, vol) {
      wantVol = vol == null ? .42 : vol; if (name === current || !players.length) return; current = name; if (!name) return;
      const p = players.find(q => q.name === name) || players.slice().sort((a, b) => a.v - b.v)[0]; clearTimeout(p.gap); if (p.name !== name) { p.name = name; p.v = 0; p.a.src = 'music/' + name + '.mp3'; } else try { p.a.currentTime = 0; } catch (e) { }
      p.a.play().then(() => p.awake = true).catch(() => { });
    },
    level(name, v, t) { if (ac && ch[name]) ramp(ch[name].g, v, t || .5); },
    tick(dt, s) {
for (const p of players) { const goal = p.name && p.name === current && !muted ? wantVol * (LH.voice && LH.voice.speaking ? .45 : 1) : 0; p.v = Math.max(0, Math.min(1, p.v + (goal - p.v) * Math.min(1, dt * .7))); if (p.g) p.g.gain.value = p.v; else p.a.volume = p.v; if (p.name && p.name !== current && p.v < .004 && !p.a.paused) p.a.pause(); }
      if (!ac || !on) return;
      // the sea swells with the breath
      const b = s.breath, t = s.t, slow = .5 + .5 * Math.sin(t * .42);
      const swell = s.breathing ? b : slow;
      ramp(ch.sea.g, s.sea * (.34 + .26 * swell), .3); ch.sea.f[0].frequency.setTargetAtTime(280 + 420 * swell, now(), .4);
      ramp(ch.surf.g, s.sea * (.02 + .15 * Math.pow(swell, 2)), .35);
      const gust = .5 + .3 * Math.sin(t * .23) + .2 * Math.sin(t * .61 + 2);
      ramp(ch.wind.g, s.wind * .55 * gust, .8); ch.wind.f[0].frequency.setTargetAtTime(280 + 260 * gust * (0.4 + s.wind), now(), .9);
      ramp(ch.wind2.g, s.wind * s.wind * .5 * (1 - gust), .8);
      ramp(ch.rain.g, s.rain * .05, 1.2);
      ramp(ch.flame.g, s.flame * (.10 + .22 * b), .3);
    },
    step(i) { if (!ac) return; const t = now(); puff(t, .13, .30, 'lowpass', 300 + (i % 2) * 90, 1, .5, i % 2 ? .12 : -.12); puff(t + .02, .07, .07, 'bandpass', 1700, 1, .4); tone(72, t, .12, .22, 'sine', .3); },
    huff() { if (!ac) return; const t = now(); puff(t, .5, .05, 'bandpass', 700, .8, .2); puff(t + .7, .5, .04, 'bandpass', 600, .8, .2); },
    snip() { if (!ac) return; const t = now(); puff(t, .035, .12, 'bandpass', 5200, 3, .15); puff(t + .045, .03, .10, 'bandpass', 3600, 4, .15); tone(2900, t + .045, .08, .010, 'triangle', .3); },
    click(hi) { if (!ac) return; const t = now(); puff(t, .03, .16, 'bandpass', hi ? 2600 : 1500, 4, .25); tone(hi ? 520 : 340, t, .06, .05, 'triangle', .3); },
    clunk() { if (!ac) return; const t = now(); tone(96, t, .35, .3, 'sine', .5); puff(t, .12, .2, 'lowpass', 500, 1, .5); },
    drip() { if (!ac) return; const o = tone(900, now(), .12, .05, 'sine', .6); o.frequency.exponentialRampToValueAtTime(1500, now() + .09); },
    chime(n, vol) { if (!ac) return; const f = [392, 440, 523.25, 587.33, 659.25, 783.99][n % 6], t = now(), v = vol || .05; tone(f, t, 3.4, v, 'sine', .9, .01); tone(f * 2.01, t, 1.8, v * .3, 'sine', .8, .01); tone(f * 3.02, t, .7, v * .1, 'sine', .5, .005); },
    settle() { [0, 2, 4].forEach((n, i) => setTimeout(() => A.chime(n, .035), i * 340)); },
    bell(pan, vol) { if (!ac) return; const t = now(), v = vol || .05; [[523, 1, 4], [1046 * .998, .5, 3], [1254, .35, 2], [1568, .22, 1.6], [2093, .12, 1]].forEach(p => tone(p[0], t, p[2], v * p[1], 'sine', .9, .003, pan)); },
    horn(pan, near, pitch) {
      if (!ac) return; const t = now(), f = pitch || 98, v = .05 + .13 * near;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260 + 620 * near; const g = ac.createGain(), p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan));
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .5); g.gain.setValueAtTime(v, t + 1.9); g.gain.linearRampToValueAtTime(0, t + 2.9);
      [1, 1.004, 1.5].forEach((k, i) => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * k * .97, t); o.frequency.linearRampToValueAtTime(f * k, t + .4); o.frequency.linearRampToValueAtTime(f * k * .96, t + 2.9); const q = ac.createGain(); q.gain.value = i === 2 ? .3 : .6; o.connect(q); q.connect(lp); o.start(t); o.stop(t + 3); });
      lp.connect(g); g.connect(p); p.connect(master); const w = ac.createGain(); w.gain.value = 1.1; p.connect(w); w.connect(verb);
    },
    thunder() { if (!ac) return; const t = now() + 1.6 + Math.random() * 2; puff(t, 4.5, .28, 'lowpass', 110, .7, .9, Math.random() - .3); puff(t + .5, 3.5, .18, 'lowpass', 75, .7, .9); },
    paper() { if (!ac) return; const t = now(); for (let i = 0; i < 6; i++) puff(t + i * .045 + Math.random() * .03, .05, .035, 'highpass', 2400 + Math.random() * 2000, .8, .1); },
    whoosh() { if (!ac) return; const t = now(); puff(t, 1.1, .18, 'lowpass', 420, .8, .4, -.3); },
    geese() { if (!ac) return; const t = now(); for (let i = 0; i < 9; i++) { const s = t + i * .75 + Math.random() * .5, o = tone(420 + Math.random() * 90, s, .22, .010, 'sawtooth', 1.4, .03, .7 - i * .15); o.frequency.linearRampToValueAtTime(560, s + .1); o.frequency.linearRampToValueAtTime(400, s + .22); } },
    gull() { if (!ac) return; const t = now(); for (let i = 0; i < 4; i++) { const s = t + i * .42, o = tone(1250, s, .32, .010, 'triangle', 1.4, .05, .3); o.frequency.linearRampToValueAtTime(1600, s + .1); o.frequency.linearRampToValueAtTime(1000, s + .32); } },
    blow() { if (!ac) return; const t = now(); puff(t, 1.6, .10, 'bandpass', 620, .7, 1.2, .5); }
  };
})();
