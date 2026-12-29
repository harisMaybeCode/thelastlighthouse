/* Nights, saving, input and everything on the page. */
(function () {
  const $ = s => document.querySelector(s), { clamp, lerp } = LH.math;
  const params = new URLSearchParams(location.search), preview = parseInt(params.get('night'), 10) || 0, quick = params.has('quick') ? 8 : 1;
  LH.FONT = '"Hoefler Text","Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; LH.touch = matchMedia('(pointer: coarse)').matches;

  /* ---------- saving ---------- */
  const KEY = 'last-lighthouse'; let canSave = !preview;
  const fresh = () => ({ v: 1, night: 1, phase: 0, day: null, run: 1, seed: Math.floor(Math.random() * 1e9), logs: [], best: 0, sound: true, intro: false });
  let save = fresh(); if (!preview) try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) save = Object.assign(fresh(), s); } catch (e) { console.warn('Could not read the saved game:', e); }
  if (preview) { save.night = preview; save.run = parseInt(params.get('run'), 10) || 1; if (params.has('seed')) save.seed = parseInt(params.get('seed'), 10) || 1; }
  /* The game may be open in several tabs, some of them days old. Whatever has got furthest wins, and no logbook line is ever dropped. */
  const rank = s => s.run * 1e6 + s.night * 100 + s.phase, lineKey = l => [l.run, l.n, l.date, l.min, l.text].join('|');
  function sync() {
    if (!canSave) return; let st = null; try { st = JSON.parse(localStorage.getItem(KEY)); } catch (e) { return; } if (!st || st.v !== 1) return; st = Object.assign(fresh(), st);
    const seen = new Set(), logs = [...st.logs, ...save.logs].filter(l => !seen.has(lineKey(l)) && seen.add(lineKey(l)));
    if (rank(st) >= rank(save)) { const { sound, intro } = save; Object.assign(save, st, { sound, intro: intro || st.intro }); } else save.intro = save.intro || st.intro; save.logs = logs; save.best = Math.max(save.best, st.best);
  }
  const keep = () => { if (!canSave) return; sync(); try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { canSave = false; $('#nosave').hidden = false; } };
  /* A new day starts at four in the morning, so a late night still counts as the same one. */
  const today = () => { const d = new Date(Date.now() - 4 * 3600e3); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const waiting = () => save.day === today();

  /* ---------- the view ---------- */
  const view = { t: 0, season: 'autumn', sky: 'clear', dawn: 0, beamAng: .5, beamWid: .06, beamInt: 0, glow: 0, fog: .5, wind: .2, stars: .8, aurora: 0, bio: 0, flash: 0, swell: 0, moonPhase: .3, moonX: .64, moonY: .80, precip: 0 };
  const goal = { dawn: 0, precip: 0 };
  /* One place in the sky for the whole night, clear of the words. */
  function moon(c) { const r = LH.rng(c.seed || 1), tall = LH.lay.tall; view.moonX = tall ? r.range(.6, .85) : r.range(.915, .945); view.moonY = tall ? r.range(.50, .55) : r.range(.66, .84); }
  function dress(c) {
    view.season = c.season; view.sky = c.sky; view.wind = c.wind; const ph = ((c.n + 6) % 30) / 30; view.moonPhase = clamp(ph, .08, .92); view.night = c.n;
    moon(c); goal.precip = c.sky === 'clear' ? 0 : 1; view.stars = c.sky !== 'clear' ? .15 : c.season === 'summer' && c.event !== 'meteors' ? .5 : 1; view.precip = goal.precip;
  }

  /* ---------- input ---------- */
  const inp = LH.input = { x: innerWidth * .6, y: innerHeight * .6, down: false, space: false, speed: 0, moved: 0, keyTurn: false, dx: 0, keys: new Set() };
  const onUI = e => e.target.closest && e.target.closest('button,textarea,a,.sheet');
  let page = 0, mode = 'home', act = null, away = false, relight = 0, awayCount = 0, kept = 0;
  const live = () => mode === 'chore' || mode === 'watch';
  addEventListener('pointermove', e => { if (e.pointerType === 'touch' && !inp.down) return; inp.dx += Math.hypot(e.clientX - inp.x, e.clientY - inp.y); inp.x = e.clientX; inp.y = e.clientY; }, { passive: true });
  addEventListener('pointerdown', e => { if (onUI(e)) return; if (e.pointerType === 'touch') { inp.x = e.clientX; inp.y = e.clientY; inp.jump = true; } inp.down = true; if (live()) { e.preventDefault(); press(); } });
  ['pointerup', 'pointercancel'].forEach(k => addEventListener(k, () => inp.down = false));
  addEventListener('contextmenu', e => { if (live()) e.preventDefault(); });
  addEventListener('keydown', e => { if (/TEXTAREA|INPUT/.test(e.target.tagName)) return; if (e.code === 'Space' && mode === 'intro' && e.target.tagName !== 'BUTTON') { e.preventDefault(); inp.space = true; } if (e.code === 'Space' && live() && e.target.tagName !== 'BUTTON') { e.preventDefault(); if (!e.repeat) { inp.space = true; press(); } } if (e.key.startsWith('Arrow') && (live() || mode === 'intro')) { inp.keys.add(e.key); e.preventDefault(); } if (e.key === 'Escape') closeSheets(); if (e.key === 'm' && !e.metaKey && !e.ctrlKey) toggleSound(); });
  addEventListener('keyup', e => { if (e.code === 'Space') inp.space = false; inp.keys.delete(e.key); });
  function press() { if (mode === 'chore' && act && act.press && !away) act.press(); }
  function readInput(dt) {
    const L = LH.lay, m = Math.min(L.W, L.H), k = inp.keys; let kx = (k.has('ArrowRight') ? 1 : 0) - (k.has('ArrowLeft') ? 1 : 0), ky = (k.has('ArrowDown') ? 1 : 0) - (k.has('ArrowUp') ? 1 : 0);
    if (kx || ky) { const sp = (mode === 'chore' ? .24 : .22) * m * dt; inp.x = clamp(inp.x + kx * sp, 0, L.W); inp.y = clamp(inp.y + ky * sp, 0, L.H); inp.dx += Math.hypot(kx, ky) * sp; }
    inp.keyTurn = !!kx; inp.moved = inp.dx; inp.speed += (inp.dx / m / Math.max(dt, .001) - inp.speed) * Math.min(1, dt * 6); inp.dx = 0;
  }

  /* ---------- leaving and coming back ---------- */
  function left() { inp.down = inp.space = false; inp.keys.clear(); LH.audio.away(true); LH.voice.hold(true); if (live() && !away) { away = true; relight = 0; awayCount++; act.slip(); } }
  function back() { LH.audio.away(false); LH.voice.hold(false); refresh(); }
  document.addEventListener('visibilitychange', () => document.hidden ? left() : back()); addEventListener('blur', left); addEventListener('focus', back);

  /* ---------- page pieces ---------- */
  const bot = preview && params.has('bot'); /* the robot player: no waiting between stages */
  const wait = s => new Promise(r => setTimeout(r, s * 1000 / (bot ? 20 : quick > 1 ? 4 : 1)));
  let said = null; const THOUGHT = new Set([...LH.THOUGHTS.any, ...LH.THOUGHTS.quiet]);
  function line(t) { if (t === said) return; said = t; if (THOUGHT.has(t) && LH.voice.say(t) && save.sound) t = ''; const el = $('#line'); el.classList.remove('on'); clearTimeout(line.h); line.h = setTimeout(() => { el.textContent = t; if (t) el.classList.add('on'); }, t ? 450 : 0); }
  function task(title, hint) { const el = $('#task'); el.classList.toggle('on', !!title); if (title) { $('#task h2').textContent = title; $('#task p').textContent = hint; el.classList.remove('dim'); clearTimeout(task.h); task.h = setTimeout(() => el.classList.add('dim'), 14000); } }
  const veil = on => { $('#veil').classList.toggle('on', on); return wait(1.3); };
  function panel(id) { document.querySelectorAll('.panel').forEach(p => p.classList.toggle('on', p.id === id)); document.body.classList.toggle('reading', !!id); }
  const click = b => new Promise(r => { const el = $(b), f = () => { el.removeEventListener('click', f); el.blur(); r(); }; el.addEventListener('click', f); });
  const paras = t => t.split('\n\n').map(p => { const e = document.createElement('p'); e.innerText = p; return e; });
  function reveal(box, els, step) { box.replaceChildren(...els); els.forEach((e, i) => { e.classList.add('rise'); e.style.animationDelay = (i * step / (quick > 1 ? 6 : 1)) + 's'; }); }
  const words = (n, one, many) => { const w = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']; return (w[n] || n) + ' ' + (n === 1 ? one : many); };
  const nightName = n => n > 30 ? `Night ${n}` : `Night ${n} of 30`;

  /* ---------- running one thing at a time ---------- */
  const until = f => new Promise(r => { const k = setInterval(() => { if (f()) { clearInterval(k); r(); } }, 120); });
  async function doChore(name, c) {
    act = new LH.CHORES[name]({ seed: c.seed + name.length * 31 + name.charCodeAt(0), n: c.n, sky: c.sky, quick: quick > 1 ? 4 : 1 }); mode = 'chore'; inp.dx = 0;
    if (LH.touch) act.hint = act.hint.replace('Press Space, click or tap', 'Tap').replace('Hold Space, the mouse or your finger', 'Hold your finger down');
    task(act.title, act.hint); await veil(false); await until(() => act.done && act.finish > 2.6); task(); line(''); await veil(true); LH.quietTools(); mode = 'between'; act = null;
  }

  /* ---------- the introduction: read aloud, a page at a time, with the light to try ---------- */
  /* On a first visit this is the first thing on screen. Sound is on. Most browsers hold it back until
     the first click or key, so if they do, the narrator starts on that, wherever it lands. */
  async function intro(again) {
    const sound = () => { LH.audio.start(); LH.audio.music('autumn'); }; LH.audio.start(); await new Promise(r => setTimeout(r, 250)); const silent = !again && !LH.audio.running; if (!silent) sound(); $('#home').classList.remove('on'); panel(null); if (again) await veil(true); document.body.classList.remove('day'); goal.dawn = 0; view.dawn = 0; const c = Object.assign(LH.roll(1, 5, 1), { n: 6, sky: 'clear', ship: null, sights: [], event: null, minutes: 999, wind: .08, seed: 5 }); dress(c); LH.now = null; view.stars = 1;
    act = new LH.Watch(c, view, { reduced, power: .6, from: .55 }); act.tut = 1; act.nextThought = 1e9; view.fog = .4; inp.x = LH.lay.W * .72; inp.y = LH.lay.H * .7; mode = 'intro'; let skipped = false; const shown = veil(false); if (again) await shown;
    for (page = 0; page < LH.INTRO.length && !skipped; page++) {
      const p = LH.INTRO[page], end = page === LH.INTRO.length - 1, go = $('#intro .go'); $('#intro .when').textContent = page === 0 && !again ? 'Welcome to The Last Lighthouse' : `How to play, ${page + 1} of ${LH.INTRO.length}`; reveal($('#intro .text'), paras(p.say), 0); const tip = $('#intro .tip'); tip.textContent = (LH.touch && p.touch) || p.tip || ''; tip.classList.toggle('try', !!p.play); const ask = page === 0 && silent && save.sound; go.textContent = ask ? 'Begin' : !end ? 'Next' : again ? 'Done' : save.phase || save.night > 1 ? 'Go up to the light' : 'Begin the first night'; $('#skip').hidden = end; panel('intro'); if (!ask) { if (page) sound(); LH.voice.say(p.say, .7); }
      const choice = () => Promise.race([click('#intro .go').then(() => false), click('#skip').then(() => true)]); if (ask) { // the first click or key starts the narrator; turning the sound off simply moves on to reading
        const first = await new Promise(r => { const f = e => { const t = e.target.closest ? e.target.closest('#skip,#sound') : null; if (e.type === 'keydown' && /^(Tab|Shift|Escape|m)$/.test(e.key)) return; removeEventListener('click', f); removeEventListener('keydown', f); r(t && t.id); }; addEventListener('click', f); addEventListener('keydown', f); });
        go.textContent = 'Next'; if (first === 'skip') skipped = true; else { sound(); if (save.sound) LH.voice.say(p.say, .3); skipped = await choice(); }
      } else skipped = await choice(); LH.voice.stop();
    }
    save.intro = true; keep(); panel(null); line(''); await veil(true); act = null; mode = 'quiet'; view.beamInt = view.glow = 0; if (again) { LH.audio.music(null); home(); } return skipped;
  }
  function help() {
    if (mode === 'home') return intro(true); if (mode === 'intro') return; $('#how .lines').replaceChildren(...LH.INTRO.flatMap(p => { const a = document.createElement('p'); a.textContent = p.say; return [a]; })); inp.down = inp.space = false; $('#how').showModal();
  }

  async function playNight() {
    const n = save.night, c = LH.roll(n, save.seed, save.run); LH.now = c; awayCount = save.phase ? save.away || 0 : 0; kept = save.phase ? save.kept || 0 : 0; LH.audio.start(); LH.audio.music(c.season);
    const only = params.get('phase'); let ph = preview && only ? { chores: 1, watch: 4, letter: 5, log: 6, end: 7 }[only] || 0 : save.phase;
    const run = save.run, mine = () => save.night === n && save.run === run, at = p => { if (!mine()) return; save.phase = p; save.kept = kept; save.away = awayCount; keep(); if (p === 1 && navigator.storage && navigator.storage.persist && !/Firefox/.test(navigator.userAgent)) navigator.storage.persist().catch(() => { }); };
    panel(null); $('#home').classList.remove('on'); await veil(true); goal.dawn = 0; view.dawn = 0; dress(c); document.body.classList.remove('day');
    if (ph < 1) { mode = 'quiet'; $('#card .when').textContent = `${nightName(n)} · ${LH.SEASON_NAME[c.season]}`; reveal($('#card .text'), paras(c.open + (c.small && save.run > 1 ? '\n\n' + c.small : '')), 1.6); view.beamInt = 0; view.glow = 0; view.fog = c.fog * .5; view.aurora = c.event === 'aurora' ? .55 : 0; view.bio = c.event === 'glow' ? .7 : 0; panel('card'); LH.voice.say([c.open].concat(save.run > 1 ? c.small : []), 1.6); await veil(false); await click('#card button'); LH.voice.stop(); panel(null); at(1); ph = 1; await veil(true); }
    const list = preview && params.has('chores') ? params.get('chores').split(',') : ['stairs'].concat(c.chores); while (ph < 4) { await doChore(list[ph - 1], c); ph++; at(ph); }
    if (ph < 5) {
      view.fog = c.ship ? c.fog * .55 : .95; inp.x = LH.lay.W * .72; inp.y = LH.lay.H * .62; act = new LH.Watch(c, view, { quick, reduced }); mode = 'watch'; task(c.ship ? (c.kind === 'rowboat' ? 'A small boat is coming' : `${c.ship} is due tonight`) : 'No ships tonight', c.ship ? 'Keep the light on her.' : 'Keep the light anyway.');
      await veil(false); await until(() => act.done); task(); line(''); await veil(true); mode = 'between'; act = null; ph = 5; at(5);
    }
    view.beamInt = 0; view.aurora = view.flash = 0; view.bio = c.event === 'glow' ? .35 : 0; goal.dawn = 0; view.dawn = 0; mode = 'quiet';
    if (ph < 6) { view.glow = .5; view.fog = .45; letter(c); await veil(false); await click('#letter button'); LH.voice.stop(); panel(null); ph = 6; at(6); await wait(.9); }
    if (ph < 7) {
      const old = save.logs.filter(l => l.n === n && l.run < save.run && l.text).pop(); view.glow = .5; $('#veil').classList.remove('on'); $('#log .when').textContent = `Logbook, ${nightName(n).toLowerCase()}`; $('#log label').textContent = c.ask; const ta = $('#log textarea'); ta.value = ''; $('#log .before').hidden = !old; if (old) $('#log .before').textContent = `Last time, on this night, you wrote: “${old.text}”`;
      const b = $('#log button'), lab = () => b.textContent = ta.value.trim() ? 'Close the book' : 'Leave it blank tonight'; ta.oninput = lab; lab(); panel('log'); LH.voice.say(c.ask, 1.2); setTimeout(() => ta.focus({ preventScroll: true }), 900); await click('#log button'); LH.voice.stop(); LH.audio.paper(); save.logs.push({ run, n, date: today(), text: ta.value.trim(), min: Math.round(kept / 60), away: awayCount }); ta.blur();
    }
    // morning
    const mins = Math.round(kept / 60); if (mine()) { save.night = n + 1; save.phase = 0; save.day = today(); } save.best = Math.max(save.best, n); keep(); panel(null); await wait(1); goal.dawn = 1; goal.precip = 0; view.glow = 0; LH.audio.music('dawn'); document.body.classList.add('day');
    $('#morning .when').textContent = n === 30 ? 'Morning, after thirty nights' : 'Morning'; const tally = mins > 0 ? `${words(mins, 'minute', 'minutes').replace(/^./, x => x.toUpperCase())} of light.` + (awayCount ? ` You left ${awayCount === 1 ? 'once' : awayCount === 2 ? 'twice' : words(awayCount, 'time', 'times')}.` : ' You never left.') : '';
    const close = n === 30 ? ['Saved. The story ends here. The light does not. Come back for quiet nights, or begin again.'] : [preview ? 'This was a preview night, so nothing has been saved.' : canSave ? 'Saved. The next night begins tomorrow.' : 'The next night begins tomorrow.'];
    reveal($('#morning .text'), [tally, ...close].filter(Boolean).flatMap(paras), 1.8); await wait(4); panel('morning'); await click('#morning button'); panel(null); kept = 0; if (preview) save.day = null, save.night = n; home();
  }

  function letter(c) {
    const el = $('#letter'), paper = $('#letter .paper'); $('#letter .thing').hidden = !c.object; $('#letter .icon').innerHTML = c.icon ? LH.icon(c.icon) : ''; $('#letter .name').textContent = c.object || ''; paper.hidden = !c.letter;
    paper.className = 'paper' + (c.n === 16 ? ' wire' : c.n === 24 ? ' print' : c.n === 30 ? ' plain' : ''); const ps = c.letter ? paras(c.letter) : []; reveal(paper, ps, 1.5); const note = paras(c.note), all = ps.length; reveal($('#letter .note'), note, 0); note.forEach(p => p.style.animationDelay = (all * 1.5 + .8) / (quick > 1 ? 6 : 1) + 's');
    $('#letter .when').textContent = c.n === 30 ? 'At the top of the stairs' : c.object ? 'On the shore, before first light' : c.letter ? '' : 'Before morning'; const b = $('#letter button'); b.style.animationDelay = (all * 1.5 + 3) / (quick > 1 ? 6 : 1) + 's'; b.classList.remove('rise'); void b.offsetWidth; b.classList.add('rise'); el.scrollTop = 0; panel('letter'); LH.audio.paper(); LH.voice.say(LH.letterParts(c).map(p => p.text).concat(c.note), 2);
  }

  /* ---------- home ---------- */
  function home() {
    shownAs = standing(); mode = 'home'; act = null; $('#kept').textContent = preview ? 'This is a preview. Nothing in it is saved.' : !canSave ? '' : save.phase ? `Your place is saved, ${PLACE[save.phase] || 'part of the way'}.` : save.night > 1 ? 'Your nights are saved in this browser.' : ''; const w = waiting() && !preview, c = LH.roll(save.night, save.seed, save.run); dress(c); view.fog = .42; $('#veil').classList.remove('on'); goal.dawn = w ? 1 : 0; if (w) goal.precip = 0; document.body.classList.toggle('day', w);
    const mid = save.phase > 0; $('#home .where').textContent = w ? `${words(save.night - 1, 'night', 'nights').replace(/^./, x => x.toUpperCase())} kept` : `${nightName(save.night)} · ${LH.SEASON_NAME[c.season]}`;
    $('#start').hidden = w; $('#start').textContent = mid ? 'Go back up' : save.night === 1 && save.run === 1 ? 'Light the lamp' : 'Go up to the light'; $('#later').hidden = !w; const some = save.logs.length > 0 || save.night > 1; $('#shelfBtn').hidden = $('#bookBtn').hidden = !some; $('#again').hidden = !(save.night > 1); $('#blurb').hidden = save.night > 1 || save.run > 1; $('#home').classList.add('on');
  }
  /* Coming back to an old tab, or the next morning: show how things really stand. */
  const standing = () => [save.run, save.night, save.phase, waiting()].join(); let shownAs = '';
  function refresh() { const was = save.sound; let heard = was; try { heard = canSave ? (JSON.parse(localStorage.getItem(KEY)) || save).sound !== false : was; } catch (e) { } sync(); if (heard !== was) toggleSound(); if (mode === 'home' && standing() !== shownAs) home(); }
  addEventListener('storage', e => { if (e.key === KEY) refresh(); }); setInterval(() => { if (!document.hidden && mode === 'home') refresh(); }, 20000);
  const PLACE = ['', 'at the foot of the stairs', 'after the stairs', 'after the first job', 'with the ship still to come', 'with the letter still to read', 'at the logbook'];
  const closeSheets = () => document.querySelectorAll('.sheet').forEach(s => { if (s.open) s.close(); });
  function shelf() {
    const last = Math.min(30, save.night - 1), box = $('#shelf .grid'), got = LH.NIGHTS.slice(0, last).map((x, i) => [x, i + 1]).filter(x => x[0].object); $('#shelf .empty').hidden = got.length > 0; $('#shelf .read').replaceChildren();
    box.replaceChildren(...got.map(([x, n]) => { const b = document.createElement('button'); b.className = 'item'; b.innerHTML = LH.icon(x.icon); const s = document.createElement('span'); s.textContent = x.object; b.append(s); b.onclick = () => { box.querySelectorAll('.item').forEach(q => q.classList.toggle('sel', q === b)); const h = document.createElement('h3'); h.textContent = `${x.object}, night ${n}`; $('#shelf .read').replaceChildren(h, ...paras(x.letter)); LH.audio.paper(); $('#shelf .read').scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' }); }; return b; })); $('#shelf').showModal();
  }
  function book() {
    const logs = save.logs.slice().reverse(), box = $('#book .entries'); $('#book .empty').hidden = logs.length > 0; const many = save.run > 1;
    box.replaceChildren(...logs.map(l => { const d = document.createElement('article'), h = document.createElement('h3'), p = document.createElement('p'); const dt = new Date(l.date + 'T12:00'); h.textContent = `Night ${l.n}${many ? `, time ${l.run}` : ''} · ${dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`; p.textContent = l.text || 'Left blank.'; if (!l.text) p.className = 'blank'; d.append(h, p); return d; })); $('#book').showModal();
  }
  function toggleSound() { save.sound = !save.sound; LH.audio.mute(!save.sound); LH.voice.mute(!save.sound); soundLabel(); keep(); }
  function soundLabel() { const b = $('#sound'), t = save.sound ? 'Turn off sound' : 'Turn on sound'; b.classList.toggle('muted', !save.sound); b.querySelector('span').textContent = t; b.setAttribute('aria-label', t); b.title = t; }

  /* ---------- the loop ---------- */
  let last = performance.now(), acc = 0;
  function tick(dt) {
    view.t += dt; readInput(dt); view.dawn += (goal.dawn - view.dawn) * Math.min(1, dt * .45); if (Math.abs(goal.dawn - view.dawn) < .004) view.dawn = goal.dawn; view.precip += (goal.precip - view.precip) * Math.min(1, dt * .4);
    document.body.classList.toggle('playing', live());
    if (mode === 'intro' && act) { act.update(dt, inp); act.s = .55; const breath = LH.INTRO[page] && LH.INTRO[page].play === 'breath'; act.guide = breath ? 1 : 0; line(act.line); }
    else if ($('#how').open) { /* paused while the instructions are open */ }
    else if (live() && act) {
      if (away) { const hold = inp.down || inp.space; relight = clamp(relight + (hold ? dt / 3.6 : -dt * .5), 0, 1); view.beamInt *= .94; view.glow = Math.max(view.glow * .94, relight * .5); line('The light went out. Hold ' + (LH.touch ? 'your finger down' : 'Space or the mouse') + ' to bring it back.'); if (relight >= 1) { away = false; inp.down = inp.space = false; LH.audio.whoosh(); line(''); if (mode === 'watch') act.power = .15; } }
      else { kept += dt; if (mode === 'chore') { act.tick(dt, inp); inp.jump = false; line(act.nudge); } else { act.update(dt, inp); line(act.line); } }
    } else {
      if (mode === 'home') { const w = goal.dawn > 0; view.beamAng = .70 + .06 * Math.sin(view.t * .11); view.beamWid = .06; view.beamInt += ((w ? 0 : .55) - view.beamInt) * dt * .6; view.glow += ((w ? 0 : .8) - view.glow) * dt * .6; view.swell = .5 + .5 * Math.sin(view.t * .5); }
    }
    LH.audio.tick(dt, { t: view.t, breath: (mode === 'watch' || mode === 'intro') && act ? act.b : 0, breathing: mode === 'watch' || mode === 'intro', sea: mode === 'chore' ? .45 : 1, wind: view.wind * (mode === 'chore' ? .5 : 1), rain: view.sky === 'rain' ? view.precip * (mode === 'chore' ? .6 : 1) : 0, flame: (mode === 'watch' || mode === 'intro') && !away ? 1 : 0 });
  }
  function draw() {
    const inside = mode === 'chore' && act; $('#sky').style.visibility = inside ? 'hidden' : 'visible';
    if (inside) { const c = LH.scene.begin(); act.draw(c, LH.lay, inp); if (away) { c.fillStyle = `rgba(3,5,12,${.90 - relight * .7})`; c.fillRect(0, 0, LH.lay.W, LH.lay.H); ember(c); } }
    else { view.text = mode === 'intro' ? 1 : mode === 'watch' ? 2 : mode === 'home' || document.body.classList.contains('reading') ? 1 : 0; LH.sky.render(view, LH.lay); if ((mode === 'watch' || mode === 'intro') && act) { act.draw(); if (away) { const c = LH.scene.ctx(); c.fillStyle = `rgba(3,5,12,${.5 - relight * .4})`; c.fillRect(0, 0, LH.lay.W, LH.lay.H); ember(c); } } else LH.scene.drawSea(view, moored(), null); }
    LH.paint.render(inside, view.dawn);
  }
  /* On the last night the small boat stays tied up at the jetty. */
  function moored() { const c = LH.now; if (mode !== 'quiet' || !c || c.n !== 30 || save.phase < 5 && save.night === 30) return null; const p = new LH.Watch(c, Object.assign({}, view), {}).shipAt(1); return { x: p.x, y: p.y, scale: p.k, kind: 'rowboat', lit: .25 + view.dawn * .4, alpha: 1, lampA: 1 - view.dawn, empty: true }; }
  function ember(c) { const x = LH.lay.W / 2, y = LH.lay.H * .55, R = 24 + 120 * relight, g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(255,226,170,${.35 + .6 * relight})`); g.addColorStop(.2, `rgba(255,170,80,${.25 + .4 * relight})`); g.addColorStop(1, 'rgba(255,150,60,0)'); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2); }
  function frame(now) { const ms = now - last; last = now; const dt = Math.min(.05, ms / 1000); if (!document.hidden && !(LH.debug && LH.debug.paused)) { tick(dt); draw(); if (mode !== 'chore' && !LH.paint.on) LH.sky.watchSpeed(ms); LH.paint.watchSpeed(ms); } requestAnimationFrame(frame); }

  /* ---------- begin ---------- */
  LH.sky.init($('#sky')); LH.scene.init($('#scene')); LH.paint.init($('#sky'), $('#scene')); addEventListener('resize', () => LH.scene.resize());
  $('#start').onclick = async () => { try { LH.audio.start(); await playNight(); } catch (e) { console.error(e); } }; $('#howBtn').onclick = () => intro(true); $('#help').onclick = e => { e.currentTarget.blur(); help(); }; $('#shelfBtn').onclick = shelf; $('#bookBtn').onclick = book; $('#sound').onclick = e => { e.currentTarget.blur(); toggleSound(); }; if (!save.sound) { save.sound = true; toggleSound(); } soundLabel();
  $('#full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => { }); if (!document.documentElement.requestFullscreen) $('#full').hidden = true;
  $('#again').onclick = () => $('#restart').showModal(); $('#restartYes').onclick = () => { save.run++; save.night = 1; save.phase = 0; save.day = null; save.seed = Math.floor(Math.random() * 1e9); keep(); closeSheets(); home(); };
  document.querySelectorAll('.sheet .close').forEach(b => b.onclick = closeSheets); document.querySelectorAll('.sheet').forEach(s => s.addEventListener('click', e => { if (e.target === s) s.close(); }));
  if (!canSave && !preview) $('#nosave').hidden = false; if ((save.intro && !params.has('first')) || preview) home(); else intro(false).then(skipped => { if (skipped || waiting()) { LH.audio.music(null); home(); } else return playNight(); }).catch(e => { console.error(e); home(); }); if (goal.dawn) view.dawn = 1; requestAnimationFrame(t => { last = t; frame(t); }); setTimeout(() => document.body.classList.add('ready'), 60);
  if (preview) LH.debug = { paused: false, tick, draw, view, inp, goal, get act() { return act; }, get mode() { return mode; }, save, get away() { return away; } };
})();
