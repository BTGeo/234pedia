/* The quiz: ten questions a round. Each right answer weaves one strip of your own cloth. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc, ROUND = 10;
  const any = a => a[Math.floor(Math.random() * a.length)];
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const nameOf = p => p.n.replace(/ \(.*\)/, '');
  const others = (list, not, n, key) => { const out = [], seen = new Set([key(not)]); for (const x of mix(list)) { if (!seen.has(key(x))) { seen.add(key(x)); out.push(x); } if (out.length === n) break; } return out; };

  /* The events that a game may ask about, by day: none in which people were killed, none whose day is in dispute (mark d), and none about those who stand for election in 2027.
     A new event is asked only when its day is added here */
  const PLAY = '1914-01-01 1923-09-20 1937-11-22 1939-04-01 1944-08-26 1945-06-22 1947-01-01 1951-03-21 1953-03-31 1954-10-01 1955-01-17 1956-01-15 1956-01-28 1957-08-30 1959-03-15 1959-10-31 1960-10-01 1961-02-11 1963-08-09 1963-10-01 1966-05-24 1967-01-04 1967-05-27 1967-05-30 1970-01-15 1971-07-12 1973-01-01 1973-05-22 1975-05-28 1975-07-29 1976-02-03 1977-01-15 1978-03-29 1979-10-01 1984-03-20 1985-08-27 1986-10-16 1987-09-23 1991-08-27 1991-12-12 1993-06-12 1993-08-26 1996-10-01 1999-05-29 2001-08 2002-10-10 2003-09-27 2005-10-20 2006-03-21 2006-05-16 2006-11-03 2007-05-29 2009-06-25 2014-10-20 2015-03-28 2018-05-31 2018-06-06 2024-05-29 2024-07-11'.split(' ');
  N.playEvents = big => N.world.events.filter(e => (!big || e.big) && e.v !== 'd' && PLAY.includes(e.d) && !/\b(1[89]|20)\d\d\b/.test(e.t));

  /* The other games: address, name, what one does, the same for Kids. They are played with js/games.js, which is loaded when the first of them is opened */
  N.games = [
    ['ayo', 'Ayo', 'The Yoruba game of seeds and holes, against the computer or a friend', 'Move the seeds and win more than your friend'],
    ['states', 'Find the state', 'All 36 states and Abuja, on a map without names', 'Find it on the map'],
    ['order', 'What came first?', 'Five events or five leaders, to be put in order', 'Put five things in order'],
    ['pairs', 'Match the words', 'Hausa, Igbo, Yoruba and six more languages, six words at a time', 'Find the words that belong together'],
    ['letters', 'Save the cloth', 'Guess a name or a word, letter by letter, before the cloth is undone', 'Guess the word before the cloth is gone']
  ];
  N.pages.game = function (el, id) {
    if (N.openGame) return N.openGame(el, id);
    let gone = false, leave = null;
    el.innerHTML = '<div class="wrap page"><p class="wait">Opening the game.</p></div>';
    N.script('js/games.js').then(() => { if (!gone) leave = N.openGame(el, id); }).catch(e => { console.error(e); if (!gone) el.innerHTML = '<div class="wrap page"><h1>The game did not load</h1><p>Check the connection and open the page again.</p></div>'; });
    return () => { gone = true; if (leave) leave(); };
  };

  /* questions made from the data; each gives {q, a, w:[3 wrong], e, g:page} */
  const MAKE = {
    leader(kids) {
      const R = N.rulers().filter(r => r.B - r.A > (kids ? 2.5 : 0.9) && (!kids || r.A > 1960)), r = any(R), y = Math.floor(r.A + 0.3 + Math.random() * (r.B - r.A - 0.4)) + 0.5;
      const who = N.rulers().find(x => y >= x.A && y < x.B), year = Math.floor(y);
      if (!who || N.rulers().some(x => x !== who && x.A < year + 1 && x.B > year)) return null;
      return { q: 'Who led Nigeria in ' + year + '?', a: nameOf(who.p), w: others(N.rulers().filter(x => Math.abs(x.A - who.A) < 45), who, 3, x => x.p.i).map(x => nameOf(x.p)), e: nameOf(who.p) + ' was ' + who.t.l + ', ' + N.span(who.t.a, who.t.b) + '.', g: 'p-' + who.p.i };
    },
    next() {
      const R = N.rulers().filter(r => r.A > 1960), i = Math.floor(Math.random() * (R.length - 1)), r = R[i], n = R[i + 1];
      return { q: 'Who came next after ' + nameOf(r.p) + (R.filter(x => x.p === r.p).length > 1 ? ', who led the country until ' + Math.floor(r.B) : '') + '?', a: nameOf(n.p), w: others(R.filter(x => x.p !== r.p), n, 3, x => x.p.i).map(x => nameOf(x.p)), e: nameOf(n.p) + ' took over in ' + Math.floor(n.A) + '.', g: 'o-leaders' };
    },
    capital() {
      const S = N.world.states.filter(s => s.i !== 'fct'), s = any(S);
      return { q: 'What is the capital of ' + s.n + ' State?', a: s.c, w: others(S.filter(x => x.z === s.z).concat(S), s, 3, x => x.c).map(x => x.c), e: s.c + ' is the capital of ' + s.n + ' State, in the ' + s.z + '.', g: 's-' + s.i };
    },
    zone(kids) {
      if (kids) return null;
      const S = N.world.states.filter(s => s.i !== 'fct'), s = any(S);
      return { q: 'Which of these states is in the ' + s.z + '?', a: s.n, w: others(S.filter(x => x.z !== s.z), s, 3, x => x.n).map(x => x.n), e: s.n + ' State is in the ' + s.z + ' zone. Its capital is ' + s.c + '.', g: 's-' + s.i };
    },
    word(kids) {
      const w = any(N.world.words.filter(x => !/^(Governor|Minister|Premier|Oba|Emir)$/.test(x.w))), text = x => N.bare(kids ? x.k : x.s).split(/(?<=\.) /)[0];
      return { q: 'What does “' + w.w.toLowerCase() + '” mean?', a: text(w), w: others(N.world.words, w, 3, x => x.w).map(text), e: 'You can find it in the list of words.', g: 'words', word: w.w };
    },
    order(kids) {
      const big = N.playEvents(true), a = any(big), later = big.filter(e => N.num(e.d) - N.num(a.d) > (kids ? 9 : 4));
      if (later.length < 3) return null;
      return { q: 'Which of these happened first?', a: a.t, w: mix(later).slice(0, 3).map(e => e.t), e: 'It happened on ' + N.fmt(a.d) + '.', g: 'timeline', ev: a.d };
    },
    governor(kids) {
      const T = N.terms.filter(t => t.o === 'gov' && t.y !== 'Military' && N.byId[t.p].r <= 6 && t.A > (kids ? 2006 : 1979) && t.c && t.B - t.A > 2), t = any(T), s = N.places[t.s];
      if (!s || !s.state) return null;
      return { q: nameOf(N.byId[t.p]) + ' was governor of which state?', a: s.n, w: others(N.world.states.filter(x => x.i !== 'fct'), s, 3, x => x.i).map(x => x.n), e: nameOf(N.byId[t.p]) + ' was ' + t.l + ', ' + N.span(t.a, t.b) + '.', g: 'p-' + t.p };
    },
    face(kids) {
      const F = N.people.filter(p => p.ph && p.r <= (kids ? 1 : 6)), p = F.length > 7 && any(F);
      if (!p) return null;
      const near = F.filter(x => !x.f === !p.f && Math.abs(x.A - p.A) < 20), h = N.headline(p);
      return { q: 'Who is this?', a: nameOf(p), w: others(near, p, 3, nameOf).map(nameOf), e: nameOf(p) + ' was ' + h.l + (/\d/.test(h.y) ? ', ' + h.y : '') + '.', g: 'p-' + p.i, pic: p.i };
    },
    soldier() {
      const R = N.rulers().filter(r => r.A > 1960 && !['olusegun-obasanjo', 'muhammadu-buhari'].includes(r.p.i)), r = any(R), m = r.kind === 'M';
      return { q: 'How did ' + nameOf(r.p) + ' come to lead the country?', a: m ? 'As a soldier, under military rule' : r.p.i === 'ernest-shonekan' ? 'Named by the military government' : 'As a civilian, through an election or the law', w: m ? ['As a civilian, through an election or the law'] : ['As a soldier, under military rule'], e: r.t.l + ', ' + N.span(r.t.a, r.t.b) + '.', g: 'p-' + r.p.i };
    }
  };
  function round(kids) {
    const hand = mix(N.world.quiz.filter(q => !kids || q.l === 1)).slice(0, kids ? 5 : 4), out = hand.map(q => ({ q: q.q, a: q.a, w: q.w, e: q.e, g: q.g })), kinds = mix(Object.keys(MAKE)), seen = new Set(out.map(x => x.q));
    for (let i = 0; out.length < ROUND && i < 200; i++) { const q = MAKE[kinds[i % kinds.length]](kids); if (q && q.w.length && !seen.has(q.q) && !q.w.includes(q.a)) { seen.add(q.q); out.push(q); } }
    return mix(out);
  }
  const KINDS = ['C', 'M', 'B'];

  N.pages.quiz = function (el) {
    const kids = N.kids(), memo = N.memo;
    /* the round lives in N.memo, so that a reader who looks something up comes back to the same question */
    let run = memo.quiz && memo.quiz.kids === kids ? memo.quiz : null;
    const strip = (c, i, ok) => N.weaveLater(c, () => (ok ? N.paint(c, [{ x: 0, w: c.clientWidth, kind: KINDS[i % 3], name: 'quiz' + i + run.list[i].q, shape: 'Q' }], 2) : 0));
    const add = (ok, i) => { const c = document.createElement('canvas'); N.$('.loom', el).append(c); strip(c, i, ok); };
    /* whoever draws the page anew has to call the Share button again, or it would come only with a step back and move the page */
    const share = () => N.share.page('quiz', 'quiz');
    function start() { run = memo.quiz = { kids, list: round(kids), at: 0, right: [], opts: null, pick: null }; open(); }
    function open() {
      el.innerHTML = '<div class="wrap page"><div class="quiz"><h1>Quiz</h1><p>' + (kids ? 'Ten questions. Every right answer weaves a new strip into your cloth.' : 'Ten questions, new ones every round. Every right answer weaves one strip of cloth.') + '</p><div class="loom" role="img" aria-label="Your cloth"></div><div class="q"></div></div></div>';
      run.right.forEach(add); ask();
    }
    function ask(focus) {
      const q = run.list[run.at], box = N.$('.q', el), options = run.opts = run.opts || mix([q.a].concat(q.w));
      box.innerHTML = '<p class="soft num" style="margin:20px 0 0">Question ' + (run.at + 1) + ' of ' + ROUND + '</p><h2 class="ask" tabindex="-1">' + esc(q.q) + '</h2>' + (q.pic ? '<img class="face" src="' + N.photo(N.byId[q.pic], true) + '" alt="A photo of the person to name" width="352" height="440">' : '') + '<div class="ans">' + options.map(o => '<button type="button">' + esc(o) + '</button>').join('') + '</div><div class="why" role="status"></div>';
      if (focus) N.$('.ask', box).focus({ preventScroll: true });
      N.$('.ans', box).addEventListener('click', function (e) {
        const b = e.target.closest('button');
        if (!b || b.disabled) return;
        run.pick = b.textContent; run.right.push(run.pick === q.a); add(run.pick === q.a, run.at); answered(q, box);
        const next = N.$('.why button', box); next.focus({ preventScroll: true });
        const low = next.getBoundingClientRect(); if (low.bottom > innerHeight) next.scrollIntoView({ block: 'end' });
      });
      if (run.pick !== null) answered(q, box);
    }
    function answered(q, box) {
      const ok = run.pick === q.a;
      N.$$('.ans button', box).forEach(x => { x.disabled = true; if (x.textContent === q.a) { x.classList.add('right'); x.insertAdjacentHTML('beforeend', '<span>' + (ok ? 'Right' : 'The answer') + '</span>'); } else if (x.textContent === run.pick) { x.classList.add('wrong'); x.insertAdjacentHTML('beforeend', '<span>Not this one</span>'); } });
      N.$('.why', box).innerHTML = '<p>' + esc(q.e) + ' <a href="#' + q.g + '">Read more</a></p><button type="button" class="btn main">' + (run.at + 1 < ROUND ? 'Next question' : 'See your cloth') + '</button>';
      N.$('.why a', box).addEventListener('click', () => { if (q.word) N.state.word = q.word; if (q.ev) N.state.event = q.ev; });
      N.$('.why button', box).addEventListener('click', () => { run.at++; run.opts = run.pick = null; if (run.at < ROUND) ask(true); else { end(); N.$('h1', el).focus({ preventScroll: true }); scrollTo(0, 0); } });
    }
    function end() {
      const right = run.right, list = run.list, n = right.filter(Boolean).length, best = Math.max(n, N.store.best || 0);
      if (run.record == null) run.record = n > (N.store.best || 0) && N.store.best != null;
      N.store.best = best; N.keep();
      const say = n === 10 ? 'All ten. That is a whole cloth.' : n >= 7 ? 'A fine cloth, with ' + N.word(10 - n) + (n === 9 ? ' strip' : ' strips') + ' missing.' : n >= 4 ? 'A good start. Read a few articles and try again.' : 'The cloth is short today. The articles will help.';
      el.innerHTML = '<div class="wrap page"><div class="quiz"><h1 tabindex="-1">' + n + ' out of ' + ROUND + '</h1><p>' + say + (run.record ? ' It is your best so far.' : ' Your best is ' + best + '.') + '</p>' + (n ? '<div class="kente"><canvas aria-hidden="true"></canvas></div>' : '') + '<p class="tools"><button type="button" class="btn main">Play again</button><a class="btn" href="#subject-games">More games</a></p>' +
        (n < ROUND ? '<h2 style="margin:34px 0 8px">To read again</h2><ul>' + list.filter((q, i) => !right[i]).map(q => '<li>' + esc(q.q) + ' <b>' + esc(q.a) + '</b> <a href="#' + q.g + '">Read more</a></li>').join('') + '</ul>' : '') + '</div></div>';
      const c = N.$('.kente canvas', el);
      if (c) { const w = c.clientWidth / n, got = list.map((q, i) => i).filter(i => right[i]); N.paint(c, got.map((i, j) => ({ x: j * w, w, kind: KINDS[i % 3], name: 'quiz' + i + list[i].q, shape: 'Q' })), 2); }
      N.$('.tools button', el).addEventListener('click', () => { start(); share(); });
      share();
    }
    if (!run) start(); else if (run.at < ROUND) open(); else end();
  };
})();
