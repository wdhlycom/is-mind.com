// 牌与牌之间的关系规则。只做客观可判定的事，不编造吉凶。
// 输入：draws = [{ id, reversed }]，与牌阵位置一一对应。
// 输出：给 AI 的依据（rules）和给用户看的短句（notes）。

const MAJOR_PREFIX = 'ar';
const SUIT_PREFIX = { w: 'wands', c: 'cups', s: 'swords', p: 'pentacles' };
const SUIT_ELEMENT = {
  wands: 'fire / movement and will',
  cups: 'water / feeling and closeness',
  swords: 'air / thought and language',
  pentacles: 'earth / body, work and the tangible',
};

// 经典组合：同花色三连、大牌三张以上、以及几组传统上常被并置的牌
const CLASSIC_PAIRS = [
  { a: 'ar00', b: 'ar21', text: 'The Fool and The World in one spread bookend a whole arc — a beginning and a completion sitting together.' },
  { a: 'ar13', b: 'ar17', text: 'Death and The Star together is the classic "letting go, then the sky clears" sequence.' },
  { a: 'ar16', b: 'ar18', text: 'The Tower and The Moon together often reads as a shaken structure plus a fog that has not lifted yet.' },
  { a: 'ar02', b: 'ar18', text: 'The High Priestess and The Moon both belong to the veiled, intuitive end of the major arcana.' },
  { a: 'ar01', b: 'ar07', text: 'The Magician and The Chariot both carry forward-pressing agency — worth noticing what is being driven.' },
  { a: 'ar15', b: 'ar16', text: 'The Devil and The Tower is the traditional "what bound you, and what releases it" pairing.' },
  { a: 'ar08', b: 'ar14', text: 'Strength and Temperance are the two gentle-pacing majors: one steadies, one blends.' },
  { a: 'ar12', b: 'ar20', text: 'The Hanged Man and Judgement sit on either side of a long pause that finally resolves.' },
];

function suitOf(id) {
  const ch = id[0];
  return SUIT_PREFIX[ch] || null;
}
function isMajor(id) {
  return id.startsWith(MAJOR_PREFIX);
}
function numOf(id) {
  // ar01..ar21 / wa01..wa10, wapa=11 ...
  const tail = id.slice(2);
  const n = parseInt(tail, 10);
  if (!isNaN(n)) return n;
  const court = { pa: 11, kn: 12, qu: 13, ki: 14, ac: 1 };
  return court[tail] ?? null;
}

function cardLabel(m, d) {
  return m.name + (d.reversed ? ' (reversed)' : '');
}

export function analyseRelations(draws, MEANINGS) {
  const rules = [];
  const notes = [];
  const count = draws.length;
  const names = draws.map((d) => MEANINGS[d.id]?.name || d.id);
  const labels = draws.map((d) => cardLabel(MEANINGS[d.id] || { name: d.id }, d));

  // 1) 大牌密度
  const majors = draws.filter((d) => isMajor(d.id));
  if (majors.length >= Math.max(3, Math.ceil(count / 2))) {
    rules.push(`${majors.length} of ${count} cards are major arcana. Traditionally that suggests the matter is felt as archetypal or life-scale rather than day-to-day; keep the language about inner stance, not outer events.`);
    notes.push(`${majors.length} major arcana out of ${count} — this spread leans toward the big, archetypal themes rather than small daily ones.`);
  } else if (majors.length === 0) {
    rules.push('No major arcana appeared. Traditionally that keeps the reading in the realm of everyday, workable situations.');
    notes.push('No major arcana — the cards stay in ordinary, workable territory.');
  }

  // 2) 花色集中
  const suits = {};
  draws.forEach((d) => {
    const s = suitOf(d.id);
    if (s) suits[s] = (suits[s] || 0) + 1;
  });
  const suitEntries = Object.entries(suits).sort((a, b) => b[1] - a[1]);
  if (suitEntries.length && suitEntries[0][1] >= Math.max(3, Math.ceil(count / 2))) {
    const [s, n] = suitEntries[0];
    rules.push(`${n} cards share the ${s} suit (${SUIT_ELEMENT[s]}). When one suit dominates, classical practice reads the whole spread through that element's lens. Weave ${SUIT_ELEMENT[s]} into the thread, without turning it into a prediction.`);
    notes.push(`${n} of the cards are ${s} — the whole spread takes on a ${SUIT_ELEMENT[s]} colour.`);
  } else if (suitEntries.length >= 3) {
    rules.push('The suits are spread across several elements, which classically reads as a situation with several different kinds of energy in play rather than one dominant mood.');
    notes.push('The suits are mixed — several different kinds of energy are in play at once.');
  }

  // 3) 同一花色的连续数字（三张及以上成串）
  Object.entries(suits).forEach(([s]) => {
    const seq = draws
      .map((d) => (suitOf(d.id) === s ? numOf(d.id) : null))
      .filter((n) => n !== null)
      .sort((a, b) => a - b);
    let run = 1;
    for (let i = 1; i < seq.length; i++) {
      if (seq[i] === seq[i - 1] + 1) run++;
      else run = 1;
      if (run >= 3) {
        rules.push(`The ${s} cards include a consecutive numerical run, which traditional reading treats as a progression or a story unfolding step by step within that suit.`);
        notes.push(`The ${s} cards line up in sequence — a step-by-step progression inside that suit.`);
        break;
      }
    }
  });

  // 4) 正逆位比例
  const rev = draws.filter((d) => d.reversed).length;
  if (rev === 0) {
    rules.push('Every card is upright. Classically this is read as energy moving outward and visibly; do not over-interpret it as "good luck".');
    notes.push('All upright — the energy reads as outward and visible rather than held back.');
  } else if (rev === count) {
    rules.push('Every card is reversed. Classically this points inward: energy internalised, delayed or still being sorted out. Keep it gentle, never catastrophic.');
    notes.push('All reversed — the energy reads as turned inward, still being sorted out.');
  } else if (rev >= Math.ceil(count / 2)) {
    rules.push(`${rev} of ${count} cards are reversed. The classical reading is that much of this is being processed privately rather than acted on. Name that without diagnosing.`);
    notes.push(`${rev} reversed cards — a lot of this may be happening privately, before it shows.`);
  }

  // 5) 经典组合
  const ids = draws.map((d) => d.id);
  CLASSIC_PAIRS.forEach((p) => {
    if (ids.includes(p.a) && ids.includes(p.b)) {
      rules.push(`Classic pairing present: ${p.text}`);
      notes.push(p.text);
    }
  });

  // 6) 相邻位置的呼应（同一张牌不会重复出现，故看元素/大牌呼应）
  if (count >= 3) {
    const first = draws[0], last = draws[count - 1];
    if (isMajor(first.id) && isMajor(last.id)) {
      rules.push(`Both the opening and closing positions are major arcana (${names[0]} → ${names[count - 1]}). Traditional practice gives extra weight to the arc from first to last card; make the "thread" trace that arc.`);
      notes.push(`The first and last cards are both majors — ${names[0]} opening, ${names[count - 1]} closing. The arc between them matters.`);
    }
  }

  if (!rules.length) {
    rules.push('No dominant suit, no classic pairing, no unusual reversal pattern. Read the cards through their positions and the user\'s own note rather than forcing a theme.');
    notes.push('No single pattern dominates — the interest here is in how the positions speak to each other.');
  }

  return { rules, notes: notes.slice(0, 4), labels };
}
