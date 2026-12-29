/* The thirty nights. Every line the player reads about the story lives here. */
window.LH = window.LH || {};

/*  season   autumn | winter | spring | summer
    fog      0..1   how thick it lies
    wind     0..1   how hard it leans on the beam
    sky      rain | snow | clear
    event    whale | geese | aurora | glow | meteors | lightning | null
    chores   two of: wick, clock, lens, oil, kettle (the stairs always come first)
    minutes  how long a steady light needs to bring her in                          */

LH.NIGHTS = [
  { season: 'autumn', fog: .55, wind: .1, sky: 'clear', event: null, chores: ['wick', 'clock'], minutes: 3,
    ship: 'Marit', kind: 'trawler',
    open: 'Nine days on Utskar. The last keeper left you a broom, a kettle, and a warning about the third stair.',
    object: 'A brass button', icon: 'button',
    letter: 'To the keeper,\n\nWe saw your light before we saw the rocks, which is the right order.\n\nI found this in an old coat. It wants to be near the sea.\n\nNo need to write back.',
    note: 'A coat button, with an anchor. You set it on the windowsill.',
    ask: 'What did you do today, one thing at a time?' },

  { season: 'autumn', fog: .6, wind: .2, sky: 'clear', event: 'geese', chores: ['oil', 'kettle'], minutes: 3.5,
    ship: 'Solveig', kind: 'steamer',
    open: 'The geese went over at four, low, and all talking.',
    object: 'Half a tin of tea', icon: 'tin',
    letter: 'To the keeper,\n\nI hear keepers run out of tea by the twentieth.\n\nThis is the smoky kind. Let it sit longer than you think you should.',
    note: 'You have always let it sit too long.',
    ask: 'What did today smell like?' },

  { season: 'autumn', fog: .65, wind: .25, sky: 'rain', event: null, chores: ['lens', 'clock'], minutes: 4,
    ship: 'Dagny', kind: 'schooner',
    open: 'Rain since noon. You can hear which gutter is blocked.',
    object: 'A paper boat', icon: 'boat',
    letter: 'To the keeper,\n\nI made this while we waited for the weather. My hands still knew how. My head was no help at all.',
    note: 'You turn it over, looking for the first fold.',
    ask: 'What did your hands do well today?' },

  { season: 'autumn', fog: .7, wind: .3, sky: 'clear', event: null, chores: ['kettle', 'wick'], minutes: 4,
    ship: 'Marit', kind: 'trawler',
    open: 'You woke in the dark with one finger tapping the blanket. Short, short, long.',
    object: 'A photograph of a house', icon: 'house',
    letter: 'To the keeper,\n\nThis house is being emptied, one room at a time.\n\nI thought it would be quick. Every drawer wants an afternoon.',
    note: 'You look at it for longer than you meant to.',
    ask: 'What took its time today?' },

  { season: 'autumn', fog: .7, wind: .5, sky: 'rain', event: 'lightning', chores: ['oil', 'lens'], minutes: 4,
    ship: 'Fredrikke', kind: 'steamer',
    open: 'You took this post from a notice in your own coat pocket. One light. No telegraph. You don’t remember cutting it out.',
    object: 'A candle stub', icon: 'candle',
    letter: 'To the keeper,\n\nAll the lights went out in town last night. People stood in the street and talked.\n\nWhen the lamps came back, somebody groaned. I think it was me.',
    note: 'There is an hour left in it. You light it now.',
    ask: 'When did you last have nothing to do?' },

  { season: 'autumn', fog: .75, wind: .3, sky: 'clear', event: 'whale', chores: ['clock', 'kettle'], minutes: 4.5,
    ship: 'Solveig', kind: 'steamer',
    open: 'Something large breathed out beside the landing. By the time you looked up, the water was flat.',
    object: 'A button tin', icon: 'buttons',
    letter: 'To the keeper,\n\nThis one is heavy, I am sorry.\n\nI used to sort them on rainy days. By colour, then by size, then by which ones were friends.',
    note: 'You know this tin. You are the one who dented the lid.',
    ask: 'What did you notice today?' },

  { season: 'autumn', fog: .8, wind: .35, sky: 'rain', event: null, chores: ['wick', 'lens'], minutes: 4.5,
    ship: 'Dagny', kind: 'schooner',
    open: 'A hundred and twelve stairs, unless you think of something else on the way up.',
    object: 'A tide table', icon: 'tide',
    letter: 'To the keeper,\n\nHe wrote in the margins of everything. Look at the fourteenth of March.\n\n“Sat on step. Sun came round as far as my boots.”\n\nThat is the whole entry.',
    note: 'You read every margin. It takes all evening.',
    ask: 'One small thing that happened today.' },

  { season: 'autumn', fog: .8, wind: .4, sky: 'clear', event: null, chores: ['oil', 'clock'], minutes: 5,
    ship: 'Marit', kind: 'trawler',
    open: 'First frost on the rail. You heard the last geese go, and stayed under the blanket, listening.',
    object: 'A spoon', icon: 'spoon',
    letter: 'To the keeper,\n\nIt is worn flat on one side. Sixty years of one man stirring the same way.\n\nI stood and stirred an empty cup with it, until the light was gone.',
    note: 'It pulls a little to the left.',
    ask: 'What do you do every day without noticing?' },

  { season: 'winter', fog: .7, wind: .3, sky: 'snow', event: null, chores: ['kettle', 'lens'], minutes: 4.5,
    ship: 'Hanne', kind: 'steamer',
    open: 'Snow on the sea does nothing. It arrives, and is gone.',
    object: 'A grey scarf', icon: 'scarf',
    letter: 'To the keeper,\n\nIt was always too long for him. He went twice round himself, and once round whichever of us was nearest.\n\nT.',
    note: 'T. You had known since the button tin.',
    ask: 'Who was near you today?' },

  { season: 'winter', fog: .75, wind: .2, sky: 'clear', event: 'aurora', chores: ['wick', 'oil'], minutes: 5,
    ship: 'Fredrikke', kind: 'steamer',
    open: 'Green light moved over the north tonight. You kept waiting for the sound.',
    object: 'A telegraph key', icon: 'key',
    letter: 'To the keeper,\n\nFrom the exchange. The fourth desk, by the window.\n\nIt is not connected to anything now. I thought you might like to see it like that.\n\nT.',
    note: 'Your desk. Eleven lines came in to it, and you were very good.',
    ask: 'How many things were you holding today?' },

  { season: 'winter', fog: .85, wind: .5, sky: 'snow', event: null, chores: ['clock', 'kettle'], minutes: 5,
    ship: 'Hanne', kind: 'steamer',
    open: 'The supply boat could not land. You waved to each other for a good while, and that was the visit.',
    object: 'An orange', icon: 'orange',
    letter: 'To the keeper,\n\nI carried this in my glove, so it would not freeze.\n\nEat it slowly. I ate mine standing up, and I couldn’t tell you a thing about it.\n\nT.',
    note: 'It takes you twenty minutes.',
    ask: 'What did you eat today, and were you there for it?' },

  { season: 'winter', fog: .75, wind: .3, sky: 'clear', event: 'meteors', chores: ['lens', 'oil'], minutes: 5,
    ship: 'Solveig', kind: 'steamer',
    open: 'Letters in the wall, by the ninety-first stair. A.H. You have the same H.',
    object: 'A photograph of two children', icon: 'children',
    letter: 'To the keeper,\n\nThe summer of the wasps. You are looking at the camera. I am looking at the crab.\n\nHe took nine, to get one where we both stood still.\n\nT.',
    note: 'Tove. She was always looking at the crab.',
    ask: 'What held your attention today?' },

  { season: 'winter', fog: .85, wind: .6, sky: 'snow', event: null, chores: ['wick', 'clock'], minutes: 5,
    ship: 'Dagny', kind: 'schooner',
    open: 'The wind has a word it says at the keyhole. You have stopped trying to work it out.',
    object: 'A watch with no hands', icon: 'watch',
    letter: 'Dear keeper,\n\nIt still runs. Hold it to your ear.\n\nThe hands came off years ago. He said it was enough to know it was going on.\n\nTove',
    note: 'You hold it to your ear for some time.',
    ask: 'What part of today had no clock in it?' },

  { season: 'winter', fog: .8, wind: .3, sky: 'clear', event: 'aurora', chores: ['kettle', 'oil'], minutes: 5,
    ship: 'Marit', kind: 'trawler',
    open: 'You know the ships by their sound now. Marit has a cough. Dagny only creaks.',
    object: 'A pad of telegram forms', icon: 'forms',
    letter: 'Dear keeper,\n\nThese are blank. I checked them all.\n\nSo many went through your hands. You told me once that you never read them. You only sent them on.\n\nTove',
    note: 'It is true. You had been proud of that.',
    ask: 'What did someone tell you today?' },

  { season: 'winter', fog: .95, wind: 0, sky: 'clear', event: 'stillness', chores: ['wick', 'kettle'], minutes: 4,
    ship: null, kind: null,
    open: 'No ships tonight. The harbour is iced in. You light the lamp anyway.',
    object: null, icon: null,
    letter: null,
    note: 'You said it aloud, to hear it. “There was a wire from Tove. I put it on the pile, for when it got quiet. It got quiet four days later.”',
    ask: 'What is on your pile?' },

  { season: 'winter', fog: .85, wind: .4, sky: 'clear', event: null, chores: ['lens', 'clock'], minutes: 5,
    ship: 'Hanne', kind: 'steamer',
    open: 'The ice let go in the night. By evening there was smoke on the horizon.',
    object: 'A folded wire', icon: 'wire',
    letter: 'FATHER ASKING FOR YOU STOP\nNOT URGENT HE SAYS STOP\nCOME IF YOU CAN STOP\nTOVE',
    note: 'On the back, in pencil: “I am not sending this to hurt you. There is more to tell, and it starts here.”',
    ask: 'Who would you like to answer?' },

  { season: 'spring', fog: .7, wind: .3, sky: 'rain', event: null, chores: ['oil', 'kettle'], minutes: 5,
    ship: 'Solveig', kind: 'steamer',
    open: 'Water is running under the snow. You can hear it, if you don’t shuffle your feet.',
    object: 'His spectacles', icon: 'spectacles',
    letter: 'Dear keeper,\n\nHe was not frightened. I should have told you that first.\n\nHe was sitting up in bed, very pleased. He had read something in the newspaper, and he wanted to see your face.\n\nTove',
    note: 'You read it again with his spectacles on.',
    ask: 'What small good news came today?' },

  { season: 'spring', fog: .75, wind: .4, sky: 'clear', event: 'geese', chores: ['wick', 'lens'], minutes: 5,
    ship: 'Dagny', kind: 'schooner',
    open: 'The geese are back. They talk about it all day long.',
    object: 'A twist of sweet pea seeds', icon: 'seeds',
    letter: 'Dear keeper,\n\nSoak them overnight, and then leave them alone. He used to dig his up, to see how they were getting on.\n\nI will tell you about the newspaper. Not tonight.\n\nTove',
    note: 'Seven seeds in a saucer. You look, and only look.',
    ask: 'What can’t be hurried?' },

  { season: 'spring', fog: .8, wind: .3, sky: 'rain', event: null, chores: ['clock', 'oil'], minutes: 5.5,
    ship: 'Fredrikke', kind: 'steamer',
    open: 'There is a locked cupboard in the lamp room. You dust it every week, out of politeness.',
    object: 'A white knight', icon: 'knight',
    letter: 'Dear keeper,\n\nRemember his chess by post? One move on a card, then weeks of waiting.\n\nEvery piece was in the box except this one. It was in his dressing gown. I think he was still deciding.\n\nTove',
    note: 'It has been carried in a pocket for a long time.',
    ask: 'What are you still deciding?' },

  { season: 'spring', fog: .7, wind: .2, sky: 'clear', event: 'meteors', chores: ['kettle', 'wick'], minutes: 5,
    ship: 'Marit', kind: 'trawler',
    open: 'Two seeds have come up, bent over, like people looking for something on the floor.',
    object: 'A page from a logbook', icon: 'page',
    letter: '“Utskar, 9 November. Wind north-west. Lamp lit at ten past four. Mended the third stair, badly.\n\nIt is so quiet here that I can hear myself being happy.\n\nA. Holm, keeper.”',
    note: 'Your father. Two winters, before he met your mother. He never said a word about it.',
    ask: 'Where was it quiet today?' },

  { season: 'spring', fog: .8, wind: .45, sky: 'rain', event: 'lightning', chores: ['lens', 'kettle'], minutes: 5.5,
    ship: 'Hanne', kind: 'steamer',
    open: 'A.H. You put your hand over the letters now, on your way up.',
    object: 'A small iron key', icon: 'ironkey',
    letter: 'Dear keeper,\n\nThis was on his ring, and it fits nothing in the house.\n\nIt came to me on the tram. I said “oh” out loud, and a woman moved her bag.\n\nTry the lamp room.\n\nTove',
    note: 'The cupboard opens. A chessboard, half played. White is missing a knight.',
    ask: 'What came to you today, unasked?' },

  { season: 'spring', fog: .75, wind: .35, sky: 'clear', event: 'whale', chores: ['oil', 'clock'], minutes: 5.5,
    ship: 'Solveig', kind: 'steamer',
    open: 'You have not touched the board. You sit beside it with your tea, and look at how things stand.',
    object: 'A cap badge', icon: 'badge',
    letter: 'Dear keeper,\n\nThe newspaper said they could find no keeper for Utskar. He laughed until he coughed. “I know exactly who should go,” he said.\n\nSo I cut out the notice, and put it in your coat.\n\nTove',
    note: 'You go and find the coat, and hold the empty pocket open.',
    ask: 'Who knows you well?' },

  { season: 'spring', fog: .65, wind: .2, sky: 'clear', event: 'glow', chores: ['wick', 'lens'], minutes: 5.5,
    ship: 'Dagny', kind: 'schooner',
    open: 'The sea was lit from underneath tonight. You wrote your name in it, and it stayed for almost a second.',
    object: 'A gull’s feather', icon: 'feather',
    letter: 'Dear keeper,\n\nNo news. I sat on the harbour wall for an hour, and this came down.\n\nI thought of you, sitting too.\n\nTove',
    note: 'The next morning, you sat for an hour as well.',
    ask: 'When were you simply sitting?' },

  { season: 'summer', fog: .6, wind: .2, sky: 'clear', event: null, chores: ['kettle', 'clock'], minutes: 5.5,
    ship: 'Fredrikke', kind: 'steamer',
    open: 'It hardly gets dark now. You light the lamp in the blue.',
    object: 'A notice from the Board', icon: 'notice',
    letter: 'THE LIGHTHOUSE BOARD\n\nAn electric lamp will be fitted at Utskar at the end of the summer. It requires no attention.\n\nThe Board thanks the Keeper.',
    note: 'It requires no attention. You go up, because it is nearly time.',
    ask: 'What are you glad to do by hand?' },

  { season: 'summer', fog: .65, wind: .25, sky: 'clear', event: 'geese', chores: ['lens', 'oil'], minutes: 5.5,
    ship: 'Marit', kind: 'trawler',
    open: 'The sweet peas hold on to the string, the nail, the latch, and this morning, your sleeve.',
    object: 'A jar of strawberry jam', icon: 'jam',
    letter: 'Dear keeper,\n\nI read about the lamp. I am sorry. Or am I?\n\nThis is from his bushes. I burned one batch, arguing with you in my head. You won, for once.\n\nTove',
    note: 'You eat it from the jar, with the spoon that pulls to the left.',
    ask: 'What was going on outside your head today?' },

  { season: 'summer', fog: .7, wind: .4, sky: 'rain', event: null, chores: ['wick', 'kettle'], minutes: 5.5,
    ship: 'Hanne', kind: 'steamer',
    open: 'Warm rain. You stood out in it until it had gone right through.',
    object: 'A mouth organ', icon: 'harmonica',
    letter: 'Dear keeper,\n\nHe knew one and a half tunes. I played the half to the empty front room, and locked the door.\n\nA young man has the key now. His baby looked at everything as if it had just been put there.\n\nTove',
    note: 'You work out the whole tune, slowly, over several nights.',
    ask: 'What did you see as if for the first time?' },

  { season: 'summer', fog: .7, wind: .25, sky: 'clear', event: 'glow', chores: ['clock', 'lens'], minutes: 6,
    ship: 'Solveig', kind: 'steamer',
    open: 'You have written her eleven letters in your head. She has not received any of them.',
    object: 'A stamped envelope', icon: 'envelope',
    letter: 'Dear keeper,\n\nI said there was no need to write back. I would like to take that back now.\n\nIt does not need to be good.\n\nTove',
    note: '“Dear Tove. I am here. I read all of it.” Solveig takes it in the morning.',
    ask: 'One true sentence, to someone.' },

  { season: 'summer', fog: .75, wind: .3, sky: 'clear', event: 'whale', chores: ['oil', 'wick'], minutes: 6,
    ship: 'Dagny', kind: 'schooner',
    open: 'The man from the Board looked at his watch eleven times. Then the sun got into the lens, and he forgot.',
    object: 'A second cup', icon: 'cup',
    letter: 'Dear keeper,\n\nYour letter came. I read it on the stairs, and then I read it at the table.\n\nYou will have only the one cup out there, if I know you. And I do.\n\nTove',
    note: 'You put it on the shelf beside the other.',
    ask: 'What would you make room for?' },

  { season: 'summer', fog: .7, wind: .2, sky: 'clear', event: 'meteors', chores: ['kettle', 'clock'], minutes: 6,
    ship: 'Marit', kind: 'trawler',
    open: 'Eight falling stars before midnight. You were too busy watching to wish.',
    object: 'A ticket stub', icon: 'ticket',
    letter: 'Dear keeper,\n\nSingle, second class, to the harbour. After that there is a man with a small boat, who knows the way in, if there is a light.\n\nI told him there would be a light.\n\nTove',
    note: 'You mend the third stair. It takes all afternoon.',
    ask: 'What did you get ready today?' },

  { season: 'summer', fog: .8, wind: .2, sky: 'clear', event: 'aurora', chores: ['lens', 'wick'], minutes: 6,
    ship: 'a small boat', kind: 'rowboat',
    open: 'You have swept twice. Both cups are out. You go up, and light the lamp.',
    object: 'Her suitcase', icon: 'suitcase',
    letter: 'She came up without hurrying. She looked at the lamp, then the sea, then the board in the cupboard.\n\n“Whose move is it?”\n\nYou gave her the knight from your pocket. “His. So I suppose it’s ours.”\n\nShe pulled up the other chair.',
    note: 'There is a light on Utskar, and somebody is minding it. She has not moved yet. There is no hurry.',
    ask: 'What do you see from here?' }
];

/* After the thirtieth night the light still needs lighting. Small, plain nights with no end to reach. */
LH.AFTER = [
  { open: 'Tove has opinions about how the lamp should be trimmed. Most of them are right.', find: 'She moved the knight this morning, and then moved it back.' },
  { open: 'You both heard the gutter at the same moment, and neither of you got up.', find: 'A green glass float on the shore, with the sea still in it.' },
  { open: 'The man from the Board has written to say there is a delay with the electric lamp. Nobody has written to ask how long.', find: 'A postcard with nothing on it but “Saw your light.”' },
  { open: 'Fog again. It comes up to the window like somebody short-sighted.', find: 'One sweet pea, late, facing the wrong way.' },
  { open: 'Tove is teaching you the names of the gulls. You are fairly sure she is making them up.', find: 'A length of good rope, already coiled.' },
  { open: 'You found her sitting on the ninety-first stair. You sat on the ninetieth.', find: 'A piece of blue plate, worn soft at the edges.' },
  { open: 'It is still White’s move. The tea is still the smoky kind.', find: 'A cork, a boot, and a very small shell.' }
];
LH.AFTER_ASK = ['What was here today?', 'What did you do slowly?', 'What did you hear?', 'Who did you listen to?', 'What did the light look like?', 'What did you leave alone?', 'What is one true thing about today?'];

/* The introduction. `say` is read aloud and shown; `tip` is a short on-screen hint; `play` is what the player can try on that page. */
LH.INTRO = [
  { say: 'This is a slow game. There is no score, and nothing to win. It is here to help you stay with one thing at a time.' },
  { say: 'Every night, you look after a lighthouse. First a few small jobs. Then you guide a ship home through the fog.', tip: 'About ten minutes a night.' },
  { say: 'Slowness is the key. When you hurry, the light scatters. When you move gently, it holds.', tip: 'Try it. Move the light, slowly.', touch: 'Try it. Drag the light with your finger, slowly.', play: 'beam' },
  { say: 'Let the light breathe with you. Hold, and breathe in. Let go, and breathe out.', tip: 'Try it. Hold Space or the mouse button, then let go.', touch: 'Try it. Hold your finger down, then lift it.', play: 'breath' },
  { say: 'If you wander off to something else, the lamp goes out. That is all right. Come back, and light it again. There is one night a day, and there is no hurry.' }
];

LH.SEASON_NAME = { autumn: 'Autumn', winter: 'Winter', spring: 'Spring', summer: 'Summer' };

/* Things that drift through while you wait. One at a time, a long way apart. */
LH.THOUGHTS = {
  any: [
    'Listen for the farthest sound.',
    'Your shoulders can come down.',
    'There is nothing else to do just now.',
    'If your mind has wandered, that is all right. Here is the light.',
    'Feel the weight of your hand.',
    'She is not in a hurry either.',
    'Somewhere on deck, someone is watching for you.',
    'Let the breath out go on a little longer.',
    'Hear the water arrive. Hear it leave.',
    'This is the whole job.'
  ],
  quiet: [
    'No one is coming tonight.',
    'The lamp is lit anyway.',
    'Let the stars come out. They need a minute.',
    'You do not have to be good at this.',
    'The water is getting flatter.',
    'Still here.'
  ]
};

LH.nightConfig = function (n) {
  if (n <= 30) return Object.assign({ n: n }, LH.NIGHTS[n - 1]);
  const k = n - 31, a = LH.AFTER[k % LH.AFTER.length];
  const base = LH.NIGHTS[(k * 7 + 3) % 30];
  const src = base.ship ? base : LH.NIGHTS[8];
  return Object.assign({}, src, {
    n: n, open: a.open, object: null, icon: null, letter: null, note: a.find,
    ship: src.kind === 'rowboat' ? 'Marit' : src.ship, kind: src.kind === 'rowboat' ? 'trawler' : src.kind,
    minutes: 5, ask: LH.AFTER_ASK[k % LH.AFTER_ASK.length]
  });
};
