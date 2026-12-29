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
  const have = new Set(LH.VOICES || []); let cur = null, queue = [], token = 0, off = false;
  const V = LH.voice = {
    get speaking() { return !!cur || queue.length > 0; },
    has(t) { return have.has(LH.lineId(t)); },
    mute(m) { off = m; if (cur) cur.volume = m ? 0 : 1; },
    stop() { token++; queue = []; if (cur) { const a = cur; cur = null; let v = a.volume; const k = setInterval(() => { v -= .12; if (v <= 0) { clearInterval(k); a.pause(); } else a.volume = v; }, 40); } },
    hold(on) { if (cur) { if (on) cur.pause(); else cur.play().catch(() => { }); } },
    /* Read these lines one after the other, with a breath between them. */
    say(lines, delay) { V.stop(); const my = token; queue = [].concat(lines).filter(V.has); if (!queue.length) return false; setTimeout(() => { if (my === token) next(my); }, (delay || 0) * 1000); return true; }
  };
  function next(my) {
    if (my !== token || !queue.length) { if (my === token) cur = null; return; }
    const a = cur = new Audio('voice/' + LH.lineId(queue.shift()) + '.mp3?v=2'); a.volume = off ? 0 : 1; const go = () => { if (my === token) { cur = null; setTimeout(() => next(my), 900); } };
    a.addEventListener('ended', go); a.addEventListener('error', go); a.play().catch(go);
  }
})();
