/* What changes between playthroughs. The letters keep their order; the nights around them do not. */
(function () {
  LH.rng = function (seed) {
    let a = seed >>> 0;
    const r = function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    r.range = (lo, hi) => lo + (hi - lo) * r();
    r.pick = list => list[Math.floor(r() * list.length)];
    r.shuffle = list => {
      const o = list.slice();
      for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
      return o;
    };
    return r;
  };

  const CHORES = ['wick', 'clock', 'lens', 'oil', 'kettle'];
  const SHIPS = [['Marit', 'trawler'], ['Solveig', 'steamer'], ['Dagny', 'schooner'], ['Fredrikke', 'steamer'], ['Hanne', 'steamer'], ['Sigrid', 'schooner'], ['Lodden', 'trawler'], ['Aasta', 'schooner']];
  const SIGHTS = ['whale', 'geese', 'seal', 'passing', 'meteors', 'buoy', 'gulls'];
  const BIG = { autumn: ['meteors', 'lightning', null, null], winter: ['aurora', 'meteors', null, null], spring: ['meteors', 'lightning', null, null, null], summer: ['glow', 'meteors', null, null, null] };

  /* Nights whose text mentions the weather, the sky or the ship by name keep that part. */
  const KEEP = { 3: ['sky'], 5: ['event'], 8: ['sky', 'event'], 9: ['sky'], 10: ['event', 'sky'], 11: ['sky'], 15: ['all'], 16: ['ship'], 17: ['sky'], 18: ['event', 'sky'], 23: ['event', 'sky'], 26: ['sky'], 27: ['ship'], 29: ['event', 'sky'], 30: ['ship', 'event', 'sky'] };

  /* One extra small thing about the evening, drawn at random. */
  const SMALL = {
    autumn: ['The bread rose sideways, but it rose.', 'A wren has moved into the oil store.', 'Somebody’s net washed up, neatly folded by the sea.', 'You wore two pairs of socks and were happy.', 'The rail is cold enough now to notice.', 'You found a pencil you had been looking for behind your ear.', 'The step was dry for an hour, so you sat on it.', 'There are blackberries on the north side, about nine of them.'],
    winter: ['The milk froze and pushed its own lid off.', 'Your breath got to the top of the stairs before you did.', 'A single crow walked the whole length of the landing.', 'You have learned which floorboard is warmest.', 'The window grew ferns overnight.', 'You put your boots by the stove and they steamed like horses.', 'The kettle was the loudest thing for miles.', 'It was light for five hours, and you were outside for one of them.'],
    spring: ['There is a green thing by the drain, and you have decided to let it.', 'You opened every window, then closed all but one.', 'Two terns had a disagreement on the roof.', 'The blankets dried by three o’clock.', 'You found your own footprint from last autumn, set in the mud.', 'A bee came in, looked round and left.', 'The rocks were warm on one side.', 'You washed the floor and waited outside while it dried.'],
    summer: ['You ate supper on the step and it was still light afterwards.', 'The rocks kept their heat until ten.', 'There are pink flowers growing out of what looks like plain stone.', 'You swam. It was too cold, and you stayed in.', 'A moth is asleep on the logbook, so you wrote around it.', 'You left the door open all day and nothing went wrong.', 'The gulls have young ones, and the young ones have questions.', 'You could hear a radio from a boat too far off to see.']
  };

  /* Every pairing of chores comes round once in ten nights, in a new order each time, never twice running. */
  const PAIRS = CHORES.flatMap((a, i) => CHORES.slice(i + 1).map(b => [a, b]));
  function chorePair(n, seed) {
    const block = b => { const o = LH.rng(seed * 31 + b * 977).shuffle(PAIRS); if (b > 0 && block(b - 1)[9] === o[0]) [o[0], o[5]] = [o[5], o[0]]; return o; };
    return block(Math.floor((n - 1) / 10))[(n - 1) % 10];
  }

  LH.SMALL = SMALL;
  LH.roll = function (n, seed, run) {
    const c = Object.assign({}, LH.nightConfig(n));
    const r = LH.rng(seed + n * 7919);
    const keep = n <= 30 ? (KEEP[n] || []) : [];
    const locked = k => keep.includes(k) || keep.includes('all');
    c.seed = Math.floor(r() * 1e9);
    c.small = r.pick(SMALL[c.season]);
    if (locked('all')) { c.sights = []; return c; }

    c.chores = r.shuffle(chorePair(n, seed));
    c.fog = Math.min(.95, Math.max(.45, c.fog + r.range(-.12, .12)));
    c.wind = Math.min(.7, Math.max(0, c.wind + r.range(-.2, .25)));
    c.minutes = (c.minutes + .75) * r.range(.92, 1.08);
    if (!locked('event')) c.event = r.pick(BIG[c.season]);
    if (!locked('sky')) {
      c.sky = r() < .55 ? 'clear' : (c.season === 'winter' ? 'snow' : 'rain');
      if (c.event && c.event !== 'lightning') c.sky = 'clear';
      if (c.event === 'lightning') c.sky = 'rain';
    }
    /* The sky has to agree with itself: lightning needs rain, and lights and falling stars need a clear night. */
    if (c.event === 'lightning' && !locked('sky')) c.sky = 'rain';
    if (c.sky !== 'clear' && /aurora|meteors/.test(c.event || '')) c.event = null;
    if (!locked('ship')) { const s = r.pick(SHIPS); c.ship = s[0]; c.kind = s[1]; }
    c.sights = r.shuffle(SIGHTS.filter(k => k !== c.event && (k !== 'geese' || n < 8 || (n > 18 && n < 24)) && (c.sky === 'clear' || k !== 'meteors'))).slice(0, 2 + Math.floor(r() * 2)).map((k, i, all) => ({ kind: k, at: (i + r.range(.2, .8)) / all.length }));
    /* On a second time through, the logbook asks a different question. */
    if (run > 1 && n < 30) {
      const pool = LH.NIGHTS.slice(0, 29).map(x => x.ask).filter(q => !/your pile|still deciding|from here|true sentence/.test(q)).concat(LH.AFTER_ASK);
      c.ask = r.pick(pool);
    }
    return c;
  };
})();
