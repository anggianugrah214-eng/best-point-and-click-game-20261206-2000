// Every line the game can say, in one place: the narrator, Wren, Miso the
// cat, and the old keeper's logbook. Nothing here names a real person.
export const STORY = {
  title: 'The Last Light of Gull Rock',
  subtitle: 'A point-and-click tale in one room',
  objective: 'Relight the lamp before the night ferry reaches the rocks.',

  intro: {
    speaker: 'Wren',
    text: 'The lamp is out, the ferry is coming, and the whole rock smells of rain. Oil first, then the match — that much I remember.',
  },
  idle: {
    speaker: 'Wren',
    text: 'The ferry will be here soon. Oil for the lamp, and a match to wake it.',
  },

  oilCanTake: {
    speaker: 'Wren',
    text: 'An oil can, still half full. The old keeper never let it run dry. Neither will I.',
  },
  oilCanGone: {
    speaker: 'Wren',
    text: 'The shelf is empty now, save for dust and a spider who pays no rent.',
  },
  drawerTake: {
    speaker: 'Wren',
    text: 'Matches, wrapped in wax paper against the damp. One strike is all the lamp will need.',
  },
  drawerEmpty: {
    speaker: 'Wren',
    text: 'Nothing left in the drawer but a pencil stub and a button that belongs to no coat I own.',
  },
  logbookFirst: {
    speaker: 'The logbook',
    text: '“Oil first, then the match. Never the other way round, or the wick will sulk and the sea will laugh.” — the old keeper',
  },
  logbookAgain: {
    speaker: 'The logbook',
    text: 'The last page is a drawing of a cat asleep on a rug, with the words: “She knows the way. Ask her.”',
  },

  windowFar: {
    speaker: 'Wren',
    text: 'The ferry is a speck of light out on the water. There is still time — but not much of it.',
  },
  windowNear: {
    speaker: 'Wren',
    text: 'The ferry is close now. I can see her windows. The rocks are waiting, and they do not forgive.',
  },
  windowSafe: {
    speaker: 'Wren',
    text: 'There she is, safe in the beam. Every light on her deck is a thank-you.',
  },

  catFirst: {
    speaker: 'Miso',
    text: 'Mrrp. Miso winds around your ankles, then settles back on the rug — but her eyes follow your hands now.',
  },
  catPetted: {
    speaker: 'Miso',
    text: 'Miso purrs like a small engine. She has decided you are worth supervising after all.',
  },
  catHint: {
    speaker: 'Miso',
    text: 'Miso bats the oil can with one paw and looks at the lamp, then at you. Oil. Then the match. She knows.',
  },
  catLit: {
    speaker: 'Miso',
    text: 'Miso sits up in the lamplight, gold as a little lion, and purrs at the beam as if she lit it herself.',
  },
  catOilJoke: {
    speaker: 'Miso',
    text: 'Miso dodges the oil can with great dignity. “Not on the fur,” her tail says.',
  },

  lampDark: {
    speaker: 'Wren',
    text: 'The great lamp, cold and dark. The wick is dry as bone. It needs oil first, then a match.',
  },
  lampOiled: {
    speaker: 'Wren',
    text: 'Oil glistens on the wick. Now — one match, and the rock has its light again.',
  },
  lampAlreadyOiled: {
    speaker: 'Wren',
    text: 'The wick is oiled and waiting. Only the match is missing now.',
  },
  lampDryMatch: {
    speaker: 'Wren',
    text: 'The match flares and dies. A dry wick takes no flame — oil first, then the match.',
  },
  lampLit: {
    speaker: 'Wren',
    text: 'The lamp catches — and the whole room turns to gold!',
  },
  lampBurning: {
    speaker: 'Wren',
    text: 'The beam sweeps the sea, steady as a heartbeat. Gull Rock is lit again.',
  },

  wrongOilOnDrawer: {
    speaker: 'Wren',
    text: 'Oil the drawer? The drawer has done nothing wrong. The lamp is the thirsty one.',
  },
  wrongOilOnWindow: {
    speaker: 'Wren',
    text: 'Oil on the window would only blur the sea. The lamp, Wren. The lamp.',
  },
  wrongOilOnBook: {
    speaker: 'Wren',
    text: 'The logbook is paper and memories — oil would ruin both. The lamp drinks, not the book.',
  },
  wrongMatchOnDrawer: {
    speaker: 'Wren',
    text: 'A match near the drawer? No. The lamp is the only thing here that wants fire.',
  },
  wrongMatchOnWindow: {
    speaker: 'Wren',
    text: 'The sea is not impressed by one small match. Save it for the lamp.',
  },
  wrongMatchOnBook: {
    speaker: 'Wren',
    text: 'Fire near the logbook? The old keeper would rise from his grave just to scold me.',
  },
  wrongMatchOnCat: {
    speaker: 'Miso',
    text: 'Miso gives the match one long, cold look. Some lines are never crossed.',
  },

  winTitle: 'The light is back.',
  winLine: 'The beam finds the ferry and holds her safe past the rocks. Gull Rock keeps its light — and Miso, as always, takes the credit.',
  winHint: 'Press R to keep the light, or start the evening again.',
  helpTitle: 'How to play',
  helpLines: [
    'Click a glowing spot to walk to it and use it.',
    'Click an item in your inventory to carry it, then click where it belongs.',
    'Tab cycles the spots, Enter uses one, 1 and 2 pick up the oil can and the matches.',
    'M is sound, H is this help, Esc pauses. Your goal: relight the lamp before the ferry arrives.',
  ],
};
