/* Spoken lines. Each recording is named after a hash of its exact words, so an edited line falls silent
   until it is recorded again. voice/manifest.js lists what has been recorded. */
(function () {
  LH.lineId = t => { let h = 2166136261; for (const c of t.replace(/\s+/g, ' ').trim()) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  /* Who reads a letter, in order. */
  LH.letterParts = c => {
    if (!c.letter) return [];
    if (c.n === 30) return c.letter.split('\n\n').map(p => ({ who: /^“Whose/.test(p) ? 'tove' : 'narrator', text: p }));
    return [{ who: c.n === 20 ? 'father' : c.n === 24 ? 'narrator' : 'tove', text: c.letter }];
  };
  /* Lines are decoded and played through Web Audio, which one tap unlocks for good. A line started by a plain audio player a moment
     after a tap would be silently refused on iPhones. Opened straight from disk, there is only the plain player. */
  const have = new Set(LH.VOICES || []), plain = location.protocol === 'file:', loaded = new Map(); let cur = null, queue = [], token = 0, off = false;
  const url = id => 'voice/' + id + '.mp3?v=2';
  function load(id) {
    if (!loaded.has(id)) { if (loaded.size > 12) loaded.delete(loaded.keys().next().value); const p = fetch(url(id)).then(r => { if (!r.ok) throw new Error('voice ' + r.status); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => LH.audio.ctx.decodeAudioData(b, ok, no))); p.catch(() => loaded.delete(id)); loaded.set(id, p); }
    return loaded.get(id);
  }
  const V = LH.voice = {
    history: [],
    get speaking() { return !!cur || queue.length > 0; },
    /* Really sounding right now, not just queued. */
    get audible() { return !!(cur && cur.started && (plain || LH.audio.running)); },
    has(t) { return have.has(LH.lineId(t)); },
    mute(m) { off = m; if (cur) cur.loud(m ? 0 : 1); },
    stop() { token++; queue = []; if (cur) { const c = cur; cur = null; c.end(); } },
    hold(on) { if (cur && cur.a) { if (on) cur.a.pause(); else cur.a.play().catch(() => { }); } },
    /* Read these lines one after the other, with a breath between them. */
    say(lines, delay) { V.stop(); const my = token; queue = [].concat(lines).filter(V.has).map(LH.lineId); if (!queue.length) return false; if (!plain && LH.audio.ctx) queue.forEach(id => load(id).catch(() => { })); setTimeout(() => { if (my === token) next(my); }, (delay || 0) * 1000); return true; }
  };
  function next(my) {
    if (my !== token) return; if (!queue.length) { cur = null; return; }
    const id = queue.shift(), log = { id, start: performance.now() }, done = () => { log.end = log.end || performance.now(); if (my === token) { cur = null; setTimeout(() => next(my), 900); } }; V.history.push(log); if (V.history.length > 60) V.history.shift();
    if (plain || !LH.audio.ctx) { const a = new Audio(url(id)); cur = { a, started: false, loud: v => a.volume = v, end: () => { log.end = performance.now(); a.pause(); } }; const c = cur; a.volume = off ? 0 : 1; a.addEventListener('playing', () => c.started = true); a.addEventListener('ended', done); a.addEventListener('error', done); a.play().catch(done); return; }
    const c = cur = { started: false, loud() { }, end() { log.end = performance.now(); } };
    load(id).then(buf => {
      if (cur !== c) return; const ac = LH.audio.ctx, s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; g.gain.value = off ? 0 : 1; s.connect(g); g.connect(ac.destination);
      c.loud = v => g.gain.setTargetAtTime(v, ac.currentTime, .05); c.end = () => { log.end = performance.now(); s.onended = null; g.gain.setTargetAtTime(0, ac.currentTime, .08); try { s.stop(ac.currentTime + .5); } catch (e) { } }; s.onended = done; s.start(); c.started = true; log.seconds = buf.duration;
    }).catch(done);
  }
})();
