/* How sure we are: a small mark on key facts, what it says when it is pressed, and the page that explains the marks (#sure).
   The marks are worked out by work/sure.py from the sources of each fact (field v, and vn for a reason). Only births and deaths are worked out here.
   A fact without a mark has not been weighed, and the page says so. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc;
  /* key: name, name for Kids, what it means, the same for Kids, the drawing in a box of 16 by 16 */
  const M = N.sureMarks = {
    o: ['Official record', 'In official papers', 'A paper of a state or a court says so: a gazette, a law, a judgment, an election result or a government’s own report. It is good proof of what was decided. It can still be wrong, or kind to those who wrote it.', 'A paper written by a government or a court says so. Even those papers can be wrong.', 'M8 0 16 3V8C16 12 12.500 15 8 16 3.500 15 0 12 0 8V3ZM7 11.500 12.800 5.500 11.200 4 7 8.300 4.900 6.200 3.300 7.800Z'],
    s: ['Several sources', 'Several say so', 'At least two publishers that are not the same say so. They may have read each other, and each may carry only a part of what stands here.', 'At least two different books, papers or websites say so.', 'M8 0A3.600 3.600 0 1 1 7.990 0ZM3.600 8.400A3.600 3.600 0 1 1 3.590 8.400ZM12.400 8.400A3.600 3.600 0 1 1 12.390 8.400Z'],
    1: ['One source', 'One source says so', 'Only one source outside Wikipedia was found, or only one that could be checked. It may be a good one, but nobody stands beside it.', 'We found only one place that says so. We would like a second one.', 'M8 0A8 8 0 1 1 7.990 0ZM8 2.200A5.800 5.800 0 1 0 8.010 2.200ZM8 4.800A3.200 3.200 0 1 1 7.990 4.800Z'],
    w: ['Only Wikipedia', 'Only Wikipedia', 'We found this only on Wikipedia or in its sister Wikidata. Anyone can write there, and ten of its pages still count as one voice. It may well be right, but we have not seen it anywhere else.', 'We found this only on Wikipedia. Anyone can write there. It is often right, but not always.', 'M0 2.500H3L4.700 10 6.600 4H9.400L11.300 10 13 2.500H16L12.900 14H9.900L8 8.200 6.100 14H3.100Z'],
    d: ['Disputed', 'People disagree', 'The sources do not agree, or somebody with a stake in it denies it. What stands here is one version, and the text says what the other one is.', 'People do not agree about this. Not all of them can be right.', 'M0 0H16V11H9L4 16V11H0ZM6.900 2 7.200 6.500H8.800L9.100 2ZM7 7.300V9.200H9V7.300Z'],
    n: ['No source yet', 'Not looked up yet', 'No source is kept for this yet.', 'We still have to look this up.', 'M8 0A8 8 0 1 1 7.990 0ZM8 2A6 6 0 1 0 8.010 2Z']
  };
  const ORDER = N.sureOrder = ['o', 's', '1', 'w', 'd', 'n'];
  /* what the mark stands for on each kind of fact, so that it is not read as more than it is */
  const OF = {
    office: ['This is about who held the office. The exact days may come from one list only.', 'This is about who had the job, not about the exact days.'],
    life: ['This is about the date.', 'This is about the date.'],
    event: ['This is about what happened as a whole, not about every word.', ''],
    case: ['This is about how well the case is on record. It does not say that anybody is guilty.', 'It does not say that anybody is guilty.'],
    said: ['This is about what was said and done. It does not say who was right.', 'It does not say who was right.'],
    price: ['This is about the number and the day. For the lists that were made later it cannot rule out that one copied from the other.', ''],
    rule: ['Beside a rule this is about what the text says, and beside an event about what is reported. It does not say that the rule is kept.', 'This is about what is written. It does not say that everybody keeps the rule.'],
    votes: ['This is about the numbers that were announced. It does not say that the votes were counted honestly.', 'This is about the numbers. It does not say that the counting was fair.']
  };
  const WHY = { f: 'Another source is a post in a forum or on a blog. It is not counted.', c: 'A second source is named, but it was not checked whether both say the same.' };
  const icon = N.sureIcon = v => '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="' + M[v][4] + '"/></svg>';
  N.sureName = v => M[v][N.kids() ? 1 : 0];
  /** the mark itself. of: a key of OF; why: a sentence on this one fact */
  N.sure = (v, of, why) => (M[v] ? '<button type="button" class="hs hs-' + v + '" data-v="' + v + '" data-of="' + (of || '') + '"' + (why ? ' data-why="' + esc(WHY[why] || why) + '"' : '') + '>' + icon(v) + '<span class="vh">How sure: </span>' + N.sureName(v) + '</button>' : '');
  /** what the small window says */
  N.sureSay = function (b) {
    const k = N.kids() ? 1 : 0, v = b.dataset.v, of = OF[b.dataset.of];
    return '<b>' + M[v][k] + '</b>' + esc(M[v][2 + k]) + (b.dataset.why && !k ? '<p>' + esc(b.dataset.why) + '</p>' : '') + (of && of[k] ? '<p>' + esc(of[k]) + '</p>' : '') + '<p><a href="#sure">' + (k ? 'About these marks' : 'All the marks, and how they are given') + '</a></p>';
  };
  /** the note “Not certain” of an entry stands under it; the mark points there */
  N.sureNote = x => (x.q ? (x.v === 'd' ? 'What is disputed stands under “Not certain”.' : 'One detail is not certain. It stands under “Not certain”.') : x.vn || '');
  const birth = N.sureBorn = p => (p.b2 ? 'd' : p.w ? 'w' : '1'), death = N.sureDied = p => (p.d2 ? 'd' : p.w ? 'w' : '1');
  const two = (a, b) => 'The sources give ' + N.fmt(a) + ' or ' + N.fmt(b) + '.';
  N.sureDay = (p, k) => (k === 'b' ? N.sure(birth(p), 'life', p.b2 && two(p.b, p.b2)) : N.sure(death(p), 'life', p.d2 && two(p.d, p.d2)));
  /** one word for a few offices together: their mark if they share it, or else the weakest */
  N.sureAll = function (l) {
    if (!l.length) return '';
    const v = ['d', 'n', 'w', '1', 's', 'o'].find(v => l.some(t => t.v === v)), name = N.sureName(v);
    return l.every(t => t.v === v) || v === 'd' ? name : 'In part ' + name[0].toLowerCase() + name.slice(1);
  };

  /* ---------- the page ---------- */
  const EXAMPLE = { o: ['1973-01-01', 'The naira replaces the pound', 'The Central Bank tells it on its own page.'], s: ['2014-04-14', 'The kidnapping at Chibok', 'Amnesty International and Wikipedia tell of it.'], 1: ['1991-08-27', 'Thirty states', 'One list of dates carries it. No gazette was found.'], w: ['1923-09-20', 'The first elections', 'Not one other source was found for the day.'], d: ['2020-10-20', 'The shooting at Lekki', 'The army denied it. A panel of Lagos State found that it happened.'] };
  const KINDS = [
    ['terms', 'Offices held', 'Who held which office', () => N.terms.map(t => t.v), 'people'], ['born', 'Dates of birth', 'Birthdays', () => N.people.filter(p => p.b).map(birth), 'people'], ['died', 'Dates of death', 'Days of death', () => N.people.filter(p => p.d).map(death), 'people'],
    ['timeline', 'Events of the timeline', 'The timeline', 0, 'timeline'], ['chapters', 'Events of the history, 1914 to 1970', 'The story from 1914 to 1970', 0, 'history'], ['coups', 'Coups and plots', 'Coups', 0, 'coups'], ['cases', 'Corruption cases', 'Corruption cases', 0, 'cases'],
    ['years', 'Prices, wages and news of a year', 'The year you were born', 0, 'born'], ['governed', 'How Nigeria is governed', 'Who decides in Nigeria?', 0, 'governed'], ['elections', 'Election results', 'Elections', 0, 'elections'], ['critics', 'What critics said', 'What critics said', 0, 'critics'], ['journalists', 'Journalists', 'Journalists', 0, 'journalists']
  ];
  const counts = k => (k[3] ? k[3]().reduce((o, v) => { o[v] = (o[v] || 0) + 1; return o; }, {}) : N.world.sure[k[0]]);
  N.sureCounts = () => KINDS.map(k => [k[0], counts(k)]);
  N.pages.sure = function (el) {
    const k = N.kids(), i = k ? 1 : 0, all = KINDS.map(x => [x, counts(x)]), sum = v => all.reduce((n, x) => n + (x[1][v] || 0), 0), total = ORDER.reduce((n, v) => n + sum(v), 0), used = ORDER.filter(sum);
    el.innerHTML = '<div class="wrap page"><h1>How sure are we?</h1><p style="max-width:57ch">' + (k ? 'Not everything that is written down is true. So we put a small mark beside important facts. It tells you where we found them. Press a mark to read more.'
      : 'Key facts on these pages carry a small mark. It says how well the fact is backed up, also where the answer is not flattering for us. Of ' + N.commas(total) + ' facts that were weighed, ' + N.commas(sum('w')) + ' rest on nothing but Wikipedia. Press a mark anywhere to read what it means.') + '</p>' +
      '<h2 style="margin:34px 0 10px">' + (k ? 'The marks' : 'The five marks') + '</h2><ul class="hs-list">' + used.map(v => '<li><p>' + N.sure(v) + '</p><div><p>' + M[v][2 + i] + '</p>' + (EXAMPLE[v] ? '<p class="soft">' + (k ? 'Look: ' : 'For example: ') + '<a href="#timeline" data-ev="' + EXAMPLE[v][0] + '">' + EXAMPLE[v][1] + '</a>.' + (k ? '' : ' ' + EXAMPLE[v][2]) + '</p>' : '') + '</div></li>').join('') + '</ul>' +
      '<h2 style="margin:40px 0 6px">' + (k ? 'How many of each?' : 'How the facts stand') + '</h2><p style="max-width:57ch">' + (k ? 'The longer the colour, the more facts have that mark.' : 'The part that rests on Wikipedia alone is the work that is still to be done.') + '</p>' +
      '<div class="hs-bars">' + all.map(x => { const n = ORDER.reduce((n, v) => n + (x[1][v] || 0), 0); return '<section><h3><a href="#' + x[0][4] + '">' + x[0][1 + i] + '</a> <span class="soft num">' + N.commas(n) + '</span></h3><div class="hs-bar" aria-hidden="true">' + ORDER.filter(v => x[1][v]).map(v => '<i class="hs-' + v + '" style="flex-grow:' + x[1][v] + '"></i>').join('') + '</div><ul>' + ORDER.filter(v => x[1][v]).map(v => '<li class="hs-' + v + '">' + icon(v) + '<span>' + N.sureName(v) + ' <b class="num">' + N.commas(x[1][v]) + '</b></span></li>').join('') + '</ul></section>'; }).join('') + '</div>' +
      (k ? '<h2 style="margin:40px 0 6px">What if there is no mark?</h2><p style="max-width:57ch">Then we have not checked how sure it is yet. A good question to ask about anything you read is: who says so?</p>'
        : '<div class="two" style="margin-top:40px"><div><h2>What a mark does not say</h2><ul><li>It is not a promise that the fact is true. Several sources can repeat the same mistake.</li><li>On an office it is about who held it. The exact day may come from one list only.</li><li>On a corruption case it says how well the case is on record. It never says that somebody is guilty.</li><li>On what critics and journalists said, it does not say who was right.</li><li>On an election it is about the numbers that were announced, and not about how honestly they were reached.</li></ul></div>' +
          '<div><h2>Where there is no mark</h2><p>Nobody has weighed that sentence yet, so do not take it for checked. This is so for the text of the biographies, the states, the articles on industries and the galaxy. They name their sources at the end where they have them. The ethnic groups, the languages, the map and the dictionary carry notes of their own.</p></div></div>' +
          '<h2 style="margin:40px 0 6px">How the marks are given</h2><p style="max-width:61ch">The address of every source is sorted by who publishes it. All pages of Wikipedia, Wikidata and the sites that copy them count as one voice. So do two articles of one newspaper, and all the weekly reports of the American observers. A post in a forum or a text without an author does not count. Then the marks were set by a program, and about a hundred of them by hand, after reading: the disputed events, and those where a government paper stood among other sources. A source that was found only for the life of a person does not count for the office. A mark says what we have seen, so it can rise when a better source turns up. <a href="#about">Tell us if you have one.</a></p>' +
          '<h2 style="margin:40px 0 6px">Look for yourself</h2><ul class="chips">' + [['vw', 'People with an office known only from Wikipedia'], ['v1', 'People with an office from one source'], ['d', 'People with a disputed office'], ['vo', 'People with an office on official record']].map(x => '<li><a href="#people" data-w="' + x[0] + '">' + x[1] + '</a></li>').join('') + '<li><a href="#h-dispute">What is in dispute, 1914 to 1970</a></li><li><a href="#about">About and sources</a></li></ul>') + '</div>';
    el.firstChild.addEventListener('click', function (e) {
      const a = e.target.closest('[data-ev], [data-w]'); if (!a) return;
      if (a.dataset.ev) N.state.event = a.dataset.ev; else N.state.people = { w: a.dataset.w };
    });
  };
})();
