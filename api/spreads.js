// 六种牌阵。positions 的顺序就是翻牌顺序，也是传给服务端的顺序。
export const SPREADS = [
  {
    id: 'three',
    name: 'Three Cards',
    short: 'Past · Present · Future',
    count: 3,
    intro: 'The classic. A movement from what has been, through what is, toward what is asking to be seen.',
    positions: ['Past', 'Present', 'Future'],
    posNote: ['What has shaped this', 'What is alive now', 'What is quietly forming'],
  },
  {
    id: 'mindbodyspirit',
    name: 'Mind · Body · Spirit',
    short: 'Three lenses on one state',
    count: 3,
    intro: 'Not a timeline. Three windows onto the same moment, so you can see where the signal is loudest.',
    positions: ['Mind', 'Body', 'Spirit'],
    posNote: ['The story you are telling yourself', 'What the body may be holding', 'The quieter undercurrent'],
  },
  {
    id: 'situation',
    name: 'Situation · Obstacle · Advice · Outcome',
    short: 'Four cards, one tangle',
    count: 4,
    intro: 'For a knot you keep turning over. Names the tangle, what blocks it, what helps, and where it may loosen.',
    positions: ['Situation', 'Obstacle', 'Advice', 'Where it loosens'],
    posNote: ['The shape of the matter', 'What keeps it in place', 'A gentler way to hold it', 'What may open if you do'],
  },
  {
    id: 'cross',
    name: 'The Small Cross',
    short: 'Five cards, a fuller picture',
    count: 5,
    intro: 'A compact Celtic-cross cousin: the heart of it, what crosses it, what lies beneath, what is fading, what is arriving.',
    positions: ['The heart', 'What crosses it', 'Beneath the surface', 'What is fading', 'What is arriving'],
    posNote: ['Center of the matter', 'The tension around it', 'The root you may not name', 'What is ready to leave', 'What is on its way'],
  },
  {
    id: 'horseshoe',
    name: 'The Horseshoe',
    short: 'Seven cards, a classic spread',
    count: 7,
    intro: 'A traditional seven-card horseshoe: past, present, hidden influence, the self, others, what to do, and where it tends.',
    positions: ['Past', 'Present', 'Hidden influence', 'You in this', 'Others around it', 'What to try', 'Where it tends'],
    posNote: ['The ground already laid', 'The current moment', 'What is working unseen', 'Your part in it', 'The field around you', 'A possible next step', 'The direction it leans'],
  },
  {
    id: 'celtic',
    name: 'Celtic Cross',
    short: 'Ten cards, the full reading',
    count: 10,
    intro: 'The full ten-card cross: the heart, the crossing, roots, recent past, what is possible, what comes, self, environment, hopes and fears, and the long view.',
    positions: ['The heart', 'What crosses it', 'Roots', 'Recent past', 'What is possible', 'What comes next', 'You in this', 'The environment', 'Hopes & fears', 'The long view'],
    posNote: ['Center of the matter', 'The tension around it', 'What it grows from', 'What just passed', 'What you could reach for', 'The next turn', 'How you stand in it', 'The air around you', 'What you want and dread', 'Where it all tends'],
  },
];

export const SPREAD_BY_ID = Object.fromEntries(SPREADS.map((s) => [s.id, s]));
