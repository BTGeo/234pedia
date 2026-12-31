/* The games, all under the subject Games: #game-ayo, #game-states, #game-order, #game-pairs, #game-letters. quiz.js holds their names and loads this file only when one of them is opened.
   Each game keeps its state in N.memo, so that a reader who looks something up comes back to the same place, and its best results in N.store.games. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc;
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const any = a => a[Math.floor(Math.random() * a.length)], calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const best = () => (N.store.games = N.store.games || {});
  /* names and lines of the games stand in quiz.js, because the menus and the search need them before a game is opened */
  const SIGN = {
    ayo: 'M1 6h22v12H1zM4.5 9.2a1.8 1.8 0 1 0 .01 0zM12 9.2a1.8 1.8 0 1 0 .01 0zM19.5 9.2a1.8 1.8 0 1 0 .01 0z',
    states: 'M12 1a8 8 0 0 0-8 8c0 6 8 14 8 14s8-8 8-14a8 8 0 0 0-8-8zM12 6a3 3 0 1 1-.01 0z',
    order: 'M2 2h20v5H2zM2 9.5h14v5H2zM2 17h8v5H2z',
    pairs: 'M1 3h9v7H1zM14 14h9v7h-9zM14 3h9v7h-9zM1 14h9v7H1z',
    letters: 'M2 2h5v20H2zM9.5 2h5v14h-5zM17 2h5v8h-5z'
  };
  const GAMES = N.games, name = p => p.n.replace(/ \(.*\)/, '');
  /* President Tinubu stands for election again in 2027. The games treat all who stand alike and ask about none of them */
  const leaders = from => N.rulers().filter(r => r.A > from && r.p.i !== 'bola-tinubu');
  /* Hausa words that rest on few finds (README, "The dictionary") are not asked as if they were sure */
  const FEW = ['tortoise', 'crocodile', 'ant', 'bee', 'camel', 'orange', 'flower', 'lamp'], TAG = { hausa: 'ha', igbo: 'ig', yoruba: 'yo', pidgin: 'pcm', fulfulde: 'ff', kanuri: 'kr', tiv: 'tiv', efik: 'efi', isoko: 'iso' };
  const sureWord = (w, lang) => lang !== 'hausa' || !FEW.includes(w.e);
  const sign = g => '<svg class="sj-sign" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="' + SIGN[g[0]] + '"/></svg>';
  /** the row of all games under a game */
  const more = id => '<nav class="sj-more" aria-label="More games"><h2>More games</h2><ul class="chips"><li><a href="#quiz">Quiz</a></li>' + GAMES.filter(g => g[0] !== id).map(g => '<li><a href="#game-' + g[0] + '">' + g[1] + '</a></li>').join('') + '</ul></nav>';
  const frame = function (el, id, lead) {
    const g = GAMES.find(x => x[0] === id);
    el.innerHTML = '<div class="wrap page gm gm-' + id + '"><p class="crumb"><a href="#subject-games">Games</a></p><h1>' + sign(g) + g[1] + '</h1><p class="dc-lead">' + lead + '</p><div class="gm-body"></div>' + more(id) + '</div>';
    return N.$('.gm-body', el);
  };
  const picks = (name, list, on) => '<div class="gm-pick" role="group" aria-label="' + name + '">' + list.map(x => '<button type="button" class="btn lite" data-pick="' + x[0] + '" aria-pressed="' + (String(x[0]) === String(on)) + '">' + x[1] + '</button>').join('') + '</div>';

  /* ================= Ayo ================= */
  /* Holes 0 to 5 are the reader's, from left to right; 6 to 11 those of the other side, from right to left. Seeds go round against the clock, so always to the next number.
     Rules: arXiv math/9502225 (Broline and Loeb) and games.blac.media/heritage/ayo. A last seed that makes two or three in a hole of the other side wins that hole and
     every hole before it with two or three; a move that would take everything takes nothing; whoever leaves the other side without seeds must feed it if a move can. */
  const mine = (i, p) => (i < 6) === (p === 0), sum = (b, p) => { let n = 0; for (let i = p * 6; i < p * 6 + 6; i++) n += b[i]; return n; };
  const Ayo = N.ayo = {
    fresh: first => ({ b: Array(12).fill(4), won: [0, 0], turn: first || 0, quiet: 0, over: false }),
    path(b, i) { const out = []; let at = i; for (let n = b[i]; n > 0; n--) { at = (at + 1) % 12; if (at === i) at = (at + 1) % 12; out.push(at); } return out; },
    takes(b, last, p) {
      const out = []; for (let i = last; !mine(i, p) && i >= 0 && (b[i] === 2 || b[i] === 3); i = i - 1) out.push(i);
      return out.reduce((a, i) => a + b[i], 0) === sum(b, 1 - p) ? [] : out;
    },
    moves(s) {
      const p = s.turn, own = []; for (let i = p * 6; i < p * 6 + 6; i++) if (s.b[i]) own.push(i);
      return sum(s.b, 1 - p) ? own : own.filter(i => Ayo.path(s.b, i).some(x => !mine(x, p)));
    },
    play(s, i) {
      const b = s.b.slice(), p = s.turn, way = Ayo.path(b, i); b[i] = 0; way.forEach(x => { b[x]++; });
      const got = Ayo.takes(b, way[way.length - 1], p), won = s.won.slice(); let n = 0; got.forEach(x => { n += b[x]; b[x] = 0; }); won[p] += n;
      const t = { b, won, turn: 1 - p, quiet: n ? 0 : s.quiet + 1, over: false };
      if (won[p] > 24) t.over = 'won'; else if (won[0] === 24 && won[1] === 24) t.over = 'even';
      else if (!Ayo.moves(t).length || t.quiet >= 40) { t.over = t.quiet >= 40 ? 'quiet' : 'empty'; won[0] += sum(b, 0); won[1] += sum(b, 1); t.b = Array(12).fill(0); }
      return t;
    },
    /** the best move, found by looking ahead for as many moves as the level says, or until the time is up */
    think(s, level) {
      const me = s.turn, all = Ayo.moves(s), deep = [0, 1, 4, 12][level], end = performance.now() + 260; let late = false;
      if (level === 1 && Math.random() < 0.45) return any(all);
      const value = t => { const d = t.won[me] - t.won[1 - me]; return t.over ? d * 100 : d * 10 + Ayo.moves(t).length * (t.turn === me ? 0.3 : -0.3); };
      const look = function (t, d, a, z) {
        if (t.over || !d) return value(t); if (performance.now() > end) { late = true; return value(t); }
        const next = Ayo.moves(t).map(i => Ayo.play(t, i)).sort((x, y) => y.won[t.turn] - x.won[t.turn]), up = t.turn === me; let v = up ? -1e9 : 1e9;
        for (const x of next) { const w = look(x, d - 1, a, z); if (up) { v = Math.max(v, w); a = Math.max(a, v); } else { v = Math.min(v, w); z = Math.min(z, v); } if (a >= z || late) break; }
        return v;
      };
      let pick = any(all), order = mix(all);
      for (let d = 1; d <= deep && !late; d++) { const r = []; for (const i of order) { r.push([look(Ayo.play(s, i), d - 1, -1e9, 1e9), i]); if (late) break; } if (!late) { r.sort((x, y) => y[0] - x[0]); order = r.map(x => x[1]); pick = order[0]; } }
      return pick;
    }
  };
  /* places of up to fifteen seeds in a hole, from the middle outwards */
  const SPOTS = [[50, 50], [32, 40], [66, 38], [40, 68], [66, 66], [50, 26], [22, 58], [80, 54], [52, 82], [30, 22], [72, 20], [22, 78], [78, 80], [12, 40], [90, 36]];
  function seeds(n, hole) { const r = N.random(hole * 97 + 11); return SPOTS.slice(0, n).map(s => '<i style="left:' + (s[0] + r() * 8 - 4).toFixed(0) + '%;top:' + (s[1] + r() * 8 - 4).toFixed(0) + '%;--t:' + Math.floor(r() * 180) + 'deg"></i>').join(''); }
  function ayo(el) {
    const kids = N.kids(), memo = N.memo, S = memo.ayo = memo.ayo || { s: Ayo.fresh(0), level: kids ? 1 : 2, first: 0, said: '' };
    const body = frame(el, 'ayo', kids ? 'Two rows of holes and 48 seeds. Win 25 seeds!' : 'A Yoruba game for two. Twelve holes, 48 seeds, and whoever wins 25 has won.');
    let busy = false, gone = false, timer = 0, run = 0;
    body.innerHTML = picks('Who plays', [[1, kids ? 'Easy' : 'Computer, easy'], [2, kids ? 'Middle' : 'Computer, middling'], [3, kids ? 'Hard' : 'Computer, strong'], [0, 'Two players']], S.level) +
      '<p class="ay-say" role="status"></p><div class="ay-board"><div class="ay-home far"><span></span><b></b></div><div class="ay-rows"></div><div class="ay-home near"><span></span><b></b></div></div><p class="tools"><button type="button" class="btn main" data-new>New game</button></p>' +
      '<div class="gm-how"><h2>How to play</h2><ol>' + (kids ? ['The bottom row is yours. Press one of your holes.', 'All its seeds go round, one into each next hole.', 'Does the last seed fall into a hole of the other side, and are there now 2 or 3 seeds in it? Then you win them.', 'You also win the holes just before it, if they have 2 or 3 as well.', 'If the other side has no seeds, you must give it some if you can.', 'Win 25 seeds and you win the game.'] :
        ['The lower row is yours. Press a hole: its seeds are sown one by one into the next holes, against the clock.', 'If the last seed falls into a hole on the other side and makes two or three there, you win those seeds. If the holes just before it on that side hold two or three as well, you win them too.', 'A hole with twelve seeds or more is skipped when the round comes back to it.', 'A move that would take every seed of the other side is allowed, but takes nothing.', 'If the other side has no seeds left, you must play a move that gives it some. If there is none, the game is over and each side keeps what lies in its own row.', 'Whoever has 25 seeds has won. After forty moves without a win of seeds the game ends, and each side keeps its row.']).map(x => '<li>' + x + '</li>').join('') + '</ol>' +
      (kids ? '' : '<p>These rules follow the mathematicians Broline and Loeb. They do not say what happens when one move would win everything; that it wins nothing here is our choice, and so is the end after forty moves. Not everybody plays like this: in another form a player goes on sowing with the seeds of the last hole, and wins what lies opposite when the last seed falls into an empty hole of the own row. The seeds are those of a thorny shrub, the grey nicker (Caesalpinia bonduc). Oware in Ghana and warri in Antigua are relatives of the game.</p><p class="soft small">Sources: <a href="https://arxiv.org/abs/math/9502225">Broline and Loeb, The combinatorics of Mancala-type games: Ayo, Tchoukaillon, and 1/π</a>; <a href="https://games.blac.media/heritage/ayo/about">BLAC Games: Ayo</a>; <a href="https://en.wikipedia.org/wiki/Ayoayo">Wikipedia: Ayoayo</a> and <a href="https://mancalaboardgame.com/ayo/">mancalaboardgame.com</a> (the other form)</p>') + '</div>';
    const rows = N.$('.ay-rows', body), say = N.$('.ay-say', body), home = [N.$('.near', body), N.$('.far', body)];
    const who = p => (S.level ? (p ? 'The computer' : 'You') : p ? 'Player 2' : 'Player 1');
    rows.innerHTML = [11, 10, 9, 8, 7, 6, 0, 1, 2, 3, 4, 5].map(i => '<button type="button" class="ay-hole" data-i="' + i + '"><span class="ay-seeds"></span><b></b></button>').join('');
    const holes = []; N.$$('.ay-hole', rows).forEach(h => { holes[h.dataset.i] = h; });
    const count = (h, n, i) => { N.$('.ay-seeds', h).innerHTML = seeds(n, i); N.$('b', h).textContent = n; };
    function draw(b, won) { b.forEach((n, i) => count(holes[i], n, i)); [0, 1].forEach(p => { N.$('b', home[p]).textContent = won[p]; N.$('span', home[p]).textContent = who(p); }); }
    function state() {
      const s = S.s, can = s.over ? [] : Ayo.moves(s), open = i => !busy && can.includes(i) && !(S.level && s.turn);
      holes.forEach((h, i) => { h.setAttribute('aria-disabled', !open(i)); h.classList.toggle('can', open(i)); h.setAttribute('aria-label', (mine(i, 0) ? (S.level ? 'Your hole ' : 'Player 1, hole ') + (i + 1) : (S.level ? 'Hole of the computer ' : 'Player 2, hole ') + (i - 5)) + ', ' + s.b[i] + (s.b[i] === 1 ? ' seed' : ' seeds')); });
      home.forEach((h, p) => h.classList.toggle('on', !s.over && s.turn === p));
    }
    function tell(text) { say.textContent = S.said = text; }
    function end() {
      const [a, b] = S.s.won, how = S.s.over === 'quiet' ? 'Forty moves without a win of seeds. ' : S.s.over === 'empty' ? 'No move is left. ' : '';
      if (S.level && !S.told) { const g = best().ayo = best().ayo || [0, 0]; if (a > b) g[0]++; else if (b > a) g[1]++; N.keep(); } S.told = 1;
      const g = best().ayo; tell(how + (a === b ? 'Nobody wins: 24 seeds each.' : a > b ? (S.level ? 'You win, ' : 'Player 1 wins, ') + a + ' to ' + b + '!' : (S.level ? 'The computer wins, ' : 'Player 2 wins, ') + b + ' to ' + a + '.') + (S.level && g ? ' So far you have won ' + g[0] + ' and lost ' + g[1] + '.' : ''));
    }
    /** sows one seed after another before the eyes of the reader */
    function move(i) {
      const s = S.s, p = s.turn, way = Ayo.path(s.b, i), b = s.b.slice(), t = Ayo.play(s, i), won = s.won.slice(), pace = calm() ? 0 : Math.max(70, Math.min(230, 1700 / way.length)), my = ++run;
      busy = true; S.s = t; b[i] = 0; holes.forEach(h => h.classList.remove('from', 'last', 'take', 'aim')); holes[i].classList.add('from'); count(holes[i], 0, i); state();
      const wait = (ms, f) => { if (!ms) { f(); return; } timer = setTimeout(() => { if (!gone && my === run) f(); }, ms); };
      const done = function () {
        busy = false; draw(t.b, t.won); state();
        const n = t.won[p] - s.won[p];
        if (t.over) { end(); return; }
        const line = n && got.length ? who(p) + ' won ' + n + ' seeds. ' : '';
        tell(line + (S.level ? (t.turn ? 'The computer is thinking.' : 'Your turn.') : who(t.turn) + ', your turn.')); turn();
      };
      let got = [];
      const step = function (k) {
        if (k < way.length) { b[way[k]]++; count(holes[way[k]], b[way[k]], way[k]); holes.forEach(h => h.classList.remove('last')); holes[way[k]].classList.add('last'); wait(pace, () => step(k + 1)); return; }
        got = Ayo.takes(b, way[way.length - 1], p); if (!got.length) { wait(pace, done); return; }
        got.forEach(x => holes[x].classList.add('take')); wait(calm() ? 0 : 750, function () { got.forEach(x => { won[p] += b[x]; b[x] = 0; }); draw(b, won); done(); });
      };
      wait(pace, () => step(0));
    }
    function turn() { if (S.level && S.s.turn === 1 && !S.s.over) { busy = true; state(); timer = setTimeout(() => { if (!gone) move(Ayo.think(S.s, S.level)); }, calm() ? 30 : 600); } }
    function start(level) { clearTimeout(timer); run++; busy = false; if (level != null) S.level = level; S.first = S.fresh ? 1 - S.first : 0; S.fresh = 1; S.told = 0; S.s = Ayo.fresh(S.first); holes.forEach(h => h.classList.remove('from', 'last', 'take', 'aim')); draw(S.s.b, S.s.won); state(); tell(S.level ? (S.first ? 'The computer begins.' : 'You begin. Press one of your holes.') : who(S.first) + ' begins.'); turn(); }
    body.addEventListener('click', function (e) {
      const h = e.target.closest('.ay-hole'), p = e.target.closest('[data-pick]');
      if (p) { N.$$('[data-pick]', body).forEach(x => x.setAttribute('aria-pressed', x === p)); S.fresh = 0; start(+p.dataset.pick); return; }
      if (e.target.closest('[data-new]')) { start(); return; }
      if (!h || busy) return; const i = +h.dataset.i;
      if (h.getAttribute('aria-disabled') === 'true') { if (!S.s.over && S.s.b[i] && mine(i, S.s.turn)) tell('The other side has no seeds. Choose a hole that gives it some.'); return; }
      move(i);
    });
    /* where the last seed would fall */
    const aim = e => { const h = e.target.closest && e.target.closest('.ay-hole.can'); holes.forEach(x => x.classList.remove('aim')); if (h && !busy) { const w = Ayo.path(S.s.b, +h.dataset.i); holes[w[w.length - 1]].classList.add('aim'); } };
    rows.addEventListener('pointerover', aim); rows.addEventListener('focusin', aim); rows.addEventListener('pointerleave', () => holes.forEach(x => x.classList.remove('aim')));
    if (!S.said) { S.fresh = 1; draw(S.s.b, S.s.won); state(); tell(S.level ? 'You begin. Press one of your holes.' : 'Player 1 begins.'); } else { draw(S.s.b, S.s.won); state(); say.textContent = S.said; if (S.s.over) end(); else { if (!S.level || !S.s.turn) tell(S.level ? 'Your turn.' : who(S.s.turn) + ', your turn.'); turn(); } }
    return () => { gone = true; clearTimeout(timer); };
  }

  /* ================= the map without names ================= */
  function states(el) {
    const kids = N.kids(), memo = N.memo, MODES = [['find', 'Find a state'], ['capital', 'Find it by its capital'], ['name', 'Name the state']], body = frame(el, 'states', kids ? 'Look for the state on the map and press it.' : 'Thirty-six states and the territory of the capital, and none of them has its name on it.');
    let run = memo.map && memo.map.kids === kids ? memo.map : null;
    const all = N.world.states, full = s => (s.i === 'fct' ? 'Abuja' : s.n + ' State'), ROUND = 10;
    body.innerHTML = '<p>One moment…</p>';
    N.extra('map.json').then(function (map) {
      if (!body.isConnected) return;
      const shape = {}; map.states.forEach(m => { const s = all.find(x => N.plain(x.n) === N.plain(m.n) || (x.i === 'fct' && /capital|abuja|fct/i.test(m.n))); if (s) shape[s.i] = m.d; });
      function start(mode, long) { const m = mode || (run && run.mode) || 'find', pool = all.filter(s => shape[s.i] && !(m === 'capital' && (s.i === 'fct' || N.plain(s.c) === N.plain(s.n)))), r = mix(pool); run = memo.map = { kids, mode: m, long: !!long, list: (long ? r : r.slice(0, ROUND)).map(s => s.i), at: 0, miss: 0, first: 0, done: {}, note: '' }; draw(); }
      const S = i => all.find(s => s.i === i);
      function ask() { const s = S(run.list[run.at]); return run.mode === 'find' ? 'Where is ' + full(s) + '?' : run.mode === 'capital' ? 'Which state has the capital ' + s.c + '?' : 'Which state is marked on the map?'; }
      function draw() {
        const over = run.at >= run.list.length, name = run.mode === 'name', now = run.list[run.at];
        body.innerHTML = picks('Which game', MODES, run.mode) + '<div class="mp-top"><div><p class="soft num">' + (over ? 'Finished' : (run.at + 1) + ' of ' + run.list.length) + '</p><h2 tabindex="-1">' + (over ? run.first + ' of ' + run.list.length + ' at the first try' : esc(ask())) + '</h2></div><p class="mp-say" role="status">' + run.note + '</p></div>' +
          (over ? '<p>' + (run.first === run.list.length ? 'You know this country.' : run.first > run.list.length / 2 ? 'Well done. The gold ones took you more than one try.' : 'The gold ones took you more than one try. Press them to read about them.') + '</p><p class="tools"><button type="button" class="btn main" data-go="10">Ten more</button><button type="button" class="btn" data-go="all">All of them</button></p>' : '') +
          '<div class="mp-in"><svg class="mp" viewBox="0 0 ' + map.w + ' ' + map.h + '" role="' + (name ? 'img' : 'group') + '" aria-label="' + (name ? 'Map of Nigeria with one state marked' : 'Map of Nigeria without names') + '">' + Object.keys(shape).map(i => '<path data-s="' + i + '" d="' + shape[i] + '" class="' + (run.done[i] ? 'done ' + run.done[i] : '') + (name && i === now ? ' ask' : '') + '"' + (name && !over ? '' : ' tabindex="0" role="button" aria-label="' + (over || run.done[i] ? esc(full(S(i))) : 'A state in the ' + esc(S(i).z)) + '"') + '/>').join('') + '<g class="mp-names"></g></svg>' +
          (name && !over ? '<div class="quiz"><div class="ans">' + (run.opts = run.opts || mix([now].concat(mix(all.filter(s => s.i !== now && s.z === S(now).z)).concat(mix(all.filter(s => s.i !== now && s.z !== S(now).z))).slice(0, 3).map(s => s.i)))).map(i => '<button type="button" data-a="' + i + '"' + ((run.bad || []).includes(i) ? ' disabled class="wrong"' : '') + '>' + esc(full(S(i))) + '</button>').join('') + '</div></div>' : '') + '</div>';
        names();
      }
      function names() { const g = N.$('.mp-names', body); g.innerHTML = Object.keys(run.done).map(i => { const b = N.$('[data-s="' + i + '"]', body).getBBox(); return '<text x="' + (b.x + b.width / 2).toFixed(0) + '" y="' + (b.y + b.height / 2 + 6).toFixed(0) + '">' + esc(i === 'fct' ? 'Abuja' : S(i).n) + '</text>'; }).join(''); }
      function answer(i, near) {
        const now = run.list[run.at], s = S(now);
        if (i === now || near) {
          run.done[now] = run.miss ? 'late' : 'good'; if (!run.miss) run.first++; run.note = '<b>Right.</b> That was ' + esc(full(s)) + (run.mode === 'capital' ? '' : s.i === 'fct' ? '' : ', capital ' + esc(s.c)) + '. <a href="#s-' + s.i + '">Read about it</a>';
        } else {
          run.miss++; if (run.mode === 'name') run.bad = (run.bad || []).concat(i);
          if (run.miss < 3) { run.note = '<b>Not quite.</b> ' + (run.mode === 'name' ? 'It is not ' + esc(full(S(i))) + '. ' : 'That is ' + esc(full(S(i))) + '. ') + (run.miss === 2 ? 'It lies in the ' + esc(s.z) + '.' : 'Try again.'); show(i); return; }
          run.done[now] = 'late'; run.note = '<b>Here it is:</b> ' + esc(full(s)) + ', in the ' + esc(s.z) + '. <a href="#s-' + s.i + '">Read about it</a>';
        }
        run.at++; run.miss = 0; run.opts = run.bad = null;
        if (run.at >= run.list.length) { const k = run.long ? 'mapall' : 'map'; best()[k] = Math.max(best()[k] || 0, run.first); N.keep(); }
        draw(); const h = N.$('.mp-top h2', body); h.focus({ preventScroll: true }); if (h.getBoundingClientRect().top < 60) h.scrollIntoView({ block: 'center' });
      }
      function show(i) { if (run.mode === 'name') { draw(); const b = N.$('.ans button:not(:disabled)', body); if (b) b.focus({ preventScroll: true }); return; } N.$('.mp-say', body).innerHTML = run.note; const p = N.$('[data-s="' + i + '"]', body); p.classList.add('no'); setTimeout(() => p.classList.remove('no'), 700); }
      body.onclick = function (e) {
        const p = e.target.closest('[data-pick]'), g = e.target.closest('[data-go]'), a = e.target.closest('[data-a]'), s = e.target.closest('[data-s]');
        if (p) { start(p.dataset.pick); N.$('[data-pick="' + p.dataset.pick + '"]', body).focus({ preventScroll: true }); return; }
        if (g) { start(null, g.dataset.go === 'all'); N.$('.mp-top h2', body).focus({ preventScroll: true }); return; }
        if (a) { answer(a.dataset.a); return; }
        const svg = e.target.closest('.mp'); if (!svg) return;
        if (run.at >= run.list.length) { if (s) N.go('s-' + s.dataset.s); return; }
        if (run.mode === 'name') return;
        /* a finger is wider than Lagos: what lies within some pixels of the target counts as a hit */
        const now = N.$('[data-s="' + run.list[run.at] + '"]', svg), M = svg.getScreenCTM().inverse(), near = [...Array(16)].some((x, k) => { const t = k * Math.PI / 8, r = k % 2 ? 5 : 10, q = new DOMPoint(e.clientX + r * Math.cos(t), e.clientY + r * Math.sin(t)).matrixTransform(M); return now.isPointInFill(q); });
        if (s && run.done[s.dataset.s] && !near) return;
        if (s || near) answer(s ? s.dataset.s : '', near);
      };
      body.onkeydown = function (e) { const s = (e.key === 'Enter' || e.key === ' ') && e.target.closest('[data-s]'); if (!s || run.mode === 'name' && run.at < run.list.length) return; e.preventDefault(); if (run.at >= run.list.length) N.go('s-' + s.dataset.s); else if (!run.done[s.dataset.s]) answer(s.dataset.s); };
      if (run) draw(); else start('find');
    }).catch(e => { console.error(e); if (body.isConnected) body.innerHTML = '<p>The map did not load. Open the page again.</p>'; });
  }

  /* ================= what came first ================= */
  function order(el) {
    const kids = N.kids(), memo = N.memo, body = frame(el, 'order', kids ? 'Press what happened first, then the next, up to the last.' : 'Press the five in the order in which they happened, the oldest first. Press one again to take it back.');
    let run = memo.order && memo.order.kids === kids ? memo.order : null;
    const gap = kids ? 6 : 2.5;
    function draw5(kind) {
      const pool = kind === 'leaders' ? leaders(kids ? 1960 : 1914).filter(r => r.B - r.A > 0.2).map(r => ({ t: name(r.p), v: r.t.v, of: 'office', s: r.t.l + ', ' + N.span(r.t.a, r.t.b), A: r.A, y: Math.floor(r.A), g: 'p-' + r.p.i, id: r.p.i }))
        : N.playEvents(kids).map(e => ({ t: e.t, v: e.v, of: 'event', s: N.fmt(e.d), A: N.num(e.d), y: +e.d.slice(0, 4), g: 'timeline', ev: e.d, id: e.d }));
      /* somebody who led the country twice cannot be put in order */
      const once = pool.filter(x => pool.filter(y => y.id === x.id).length === 1), out = [];
      for (const x of mix(once)) { if (out.every(y => Math.abs(y.A - x.A) > (kind === 'leaders' ? 0.3 : gap))) out.push(x); if (out.length === 5) break; }
      return out;
    }
    function start(kind) { run = memo.order = { kids, kind, list: draw5(kind), put: [], done: false, rounds: (run && run.kind === kind && run.rounds) || 0, full: (run && run.kind === kind && run.full) || 0 }; draw(); }
    function draw(focus) {
      const L = run.list, right = L.map((x, i) => i).sort((a, b) => L[a].A - L[b].A), ok = run.put.filter((x, n) => right[n] === x).length;
      const card = (i, n) => { const x = L[i], p = run.put.indexOf(i), good = run.done && right[p] === i; return '<li>' + (run.done ? '<div class="od ' + (good ? 'right' : 'wrong') + '">' : '<button type="button" class="od' + (p < 0 ? '' : ' put') + '" data-i="' + i + '" aria-pressed="' + (p >= 0) + '">') + '<em class="num">' + (run.done ? n + 1 : p < 0 ? '' : p + 1) + '</em><span><b>' + esc(x.t) + '</b>' + (run.done ? '<small>' + esc(x.s) + (good ? '' : '. You had it in place ' + (p + 1)) + '. <a href="#' + x.g + '"' + (x.ev ? ' data-ev="' + x.ev + '"' : '') + '>Read more</a> ' + N.sure(x.v, x.of) + '</small>' : '') + '</span>' + (run.done ? '</div>' : '</button>') + '</li>'; };
      body.innerHTML = picks('What to put in order', [['events', 'Events'], ['leaders', 'Leaders of Nigeria']], run.kind) + '<p class="od-say" role="status">' + (run.done ? (ok === 5 ? '<b>All five in the right order.</b>' : '<b>' + ok + ' of 5 in the right place.</b>') + (run.rounds > 1 ? ' ' + run.full + ' of ' + run.rounds + ' rounds without a mistake.' : '') + (ok === 5 ? '' : ' This is how it was:') : run.put.length === 5 ? 'All five have a number. Change them or look at the answer.' : run.put.length ? 'Which one came next?' : 'Which one came first?') + '</p>' +
        '<ol class="od-list">' + (run.done ? right : L.map((x, i) => i)).map(card).join('') + '</ol><p class="tools">' + (run.done ? '<button type="button" class="btn main" data-next>Five new ones</button>' : '<button type="button" class="btn main" data-check' + (run.put.length < 5 ? ' disabled' : '') + '>Look at the answer</button>') + '</p>';
      if (focus) { const f = N.$(focus, body); if (f && !f.disabled) f.focus({ preventScroll: true }); }
    }
    body.addEventListener('click', function (e) {
      const c = e.target.closest('[data-i]'), p = e.target.closest('[data-pick]'), a = e.target.closest('[data-ev]');
      if (a) { N.state.event = a.dataset.ev; return; }
      if (p) { start(p.dataset.pick); N.$('[data-pick="' + p.dataset.pick + '"]', body).focus({ preventScroll: true }); }
      else if (c) { const i = +c.dataset.i, at = run.put.indexOf(i); if (at >= 0) run.put.splice(at, 1); else run.put.push(i); draw(run.put.length === 5 && at < 0 ? '[data-check]' : '[data-i="' + i + '"]'); }
      else if (e.target.closest('[data-check]')) { run.done = true; run.rounds++; if (run.put.every((x, n) => run.put.slice(n + 1).every(y => run.list[x].A < run.list[y].A))) run.full++; draw('[data-next]'); }
      else if (e.target.closest('[data-next]')) { start(run.kind); const f = N.$('.od', body); if (f) f.focus({ preventScroll: true }); }
    });
    if (run) draw(); else start('events');
  }

  /* ================= words that belong together ================= */
  function pairs(el, id) {
    const kids = N.kids(), memo = N.memo, body = frame(el, 'pairs', kids ? 'Press a word on the left and its meaning on the right.' : 'Six words on the left, their meanings on the right. Press one of each. The words come from the <a href="#dictionary">dictionary</a>.');
    body.innerHTML = '<p>One moment…</p>';
    N.extra('dictionary.json').then(function (D) {
      if (!body.isConnected) return;
      const lang = D.lang.some(l => l.i === id) ? id : 'hausa', at = D.lang.findIndex(l => l.i === lang), word = w => w.v[at].split(', ')[0].replace(/ \(.*\)/, '');
      let run = memo.pairs && memo.pairs.lang === lang ? memo.pairs : null;
      /* words that were matched before come again only when all others have been seen */
      const seen = () => { const g = best().pairs = best().pairs || {}; return (g[lang] = g[lang] || []); };
      function start() {
        const all = D.w.filter(w => w.v[at] && sureWord(w, lang) && (!kids || !/^(verbs|describe|ask)$/.test(w.t) || Math.random() < 0.2) && N.bareWord(word(w)) !== N.bareWord(w.e)), old = seen(), fresh = mix(all.filter(w => !old.includes(w.i))), list = [];
        for (const w of fresh.concat(mix(all.filter(x => old.includes(x.i))))) { if (!list.some(x => word(x) === word(w) || x.v[at].split(', ').some(y => w.v[at].split(', ').includes(y)))) list.push(w); if (list.length === 6) break; }
        run = memo.pairs = { lang, list: list.map(w => w.i), a: mix([0, 1, 2, 3, 4, 5]), b: mix([0, 1, 2, 3, 4, 5]), done: [], miss: 0, pick: null, note: '' }; draw();
      }
      const W = n => D.w.find(w => w.i === run.list[n]);
      function draw(focus) {
        const over = run.done.length === run.list.length, tile = (side, n) => { const done = run.done.includes(n), on = run.pick && run.pick[0] === side && run.pick[1] === n; return '<li><button type="button" class="pr' + (done ? ' right' : '') + '" data-side="' + side + '" data-n="' + n + '" aria-pressed="' + !!on + '"' + (done ? ' disabled' : '') + '>' + (side === 'a' ? '<span lang="' + TAG[lang] + '">' + esc(word(W(n))) + '</span>' : esc(W(n).e)) + '</button></li>'; };
        const known = seen().length, total = D.w.filter(w => w.v[at] && sureWord(w, lang) && N.bareWord(word(w)) !== N.bareWord(w.e)).length;
        body.innerHTML = '<div class="filters"><label>Language<select>' + D.lang.map(l => '<option value="' + l.i + '"' + (l.i === lang ? ' selected' : '') + '>' + l.n + '</option>').join('') + '</select></label></div><p class="od-say" role="status">' + (over ? (run.miss ? '<b>All six.</b> ' + run.miss + (run.miss === 1 ? ' try' : ' tries') + ' went wrong.' : '<b>All six, and none wrong!</b>') + ' You have matched ' + known + ' of ' + total + ' words in ' + D.lang[at].n + '.' : run.note || (kids ? 'Which ones belong together?' : 'Which belong together?')) + '</p>' +
          '<div class="pr-two"><ul>' + run.a.map(n => tile('a', n)).join('') + '</ul><ul>' + run.b.map(n => tile('b', n)).join('') + '</ul></div>' + (over ? '<p class="tools"><button type="button" class="btn main" data-next>Six more words</button><a class="btn" href="#dictionary-' + lang + '">All words in ' + D.lang[at].n + '</a></p>' : '');
        N.$('select', body).addEventListener('change', e => N.go('game-pairs-' + e.target.value));
        if (focus) { const f = N.$(focus, body); if (f) f.focus({ preventScroll: true }); }
      }
      body.onclick = function (e) {
        if (e.target.closest('[data-next]')) { start(); N.$('.pr', body).focus({ preventScroll: true }); return; }
        const b = e.target.closest('.pr'); if (!b || b.disabled) return;
        const side = b.dataset.side, n = +b.dataset.n, was = run.pick, back = '[data-side="' + side + '"][data-n="' + n + '"]';
        if (!was || was[0] === side) { run.pick = was && was[1] === n ? null : [side, n]; run.note = ''; draw(back); return; }
        run.pick = null;
        if (was[1] === n) { run.done.push(n); const s = seen(); if (!s.includes(run.list[n])) s.push(run.list[n]); N.keep(); run.note = '<b>Right:</b> ' + esc(word(W(n))) + ' is “' + esc(W(n).e) + '”.'; draw(run.done.length === run.list.length ? '[data-next]' : '.pr:not(:disabled)'); }
        else { const l = side === 'a' ? n : was[1]; run.miss++; run.note = '<b>No,</b> ' + esc(word(W(l))) + ' is something else.'; draw(back); N.$$('.pr', body).filter(x => (x.dataset.side === side && +x.dataset.n === n) || (x.dataset.side === was[0] && +x.dataset.n === was[1])).forEach(x => x.classList.add('no')); }
      };
      if (run) draw(); else start();
    }).catch(e => { console.error(e); if (body.isConnected) body.innerHTML = '<p>The words did not load. Open the page again.</p>'; });
  }

  /* ================= the cloth that comes undone ================= */
  const STRIPS = 8, fold = c => N.bareWord(c), signs = w => w.match(/\P{M}\p{M}*/gu), /* a letter with its accents and dots */ KINDS = ['C', 'M', 'B'];
  function letters(el) {
    const kids = N.kids(), memo = N.memo, body = frame(el, 'letters', kids ? 'Every wrong letter pulls a strip out of the cloth.' : 'Every wrong letter pulls one strip out of the cloth. There are eight. Accents and dots do not matter.');
    let run = memo.letters && memo.letters.kids === kids ? memo.letters : null; body.innerHTML = '<p>One moment…</p>';
    N.extra('dictionary.json').then(function (D) {
      if (!body.isConnected) return;
      const TOPICS = [['states', 'States and capitals'], ['leaders', 'Leaders'], ['words', 'Hard words'], ['tongues', 'Hausa, Igbo, Yoruba']], hide = (t, w) => t.replace(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '…');
      const MAKE = {
        states() { const s = any(N.world.states.filter(x => x.i !== 'fct')), c = Math.random() < 0.4 && N.plain(s.c) !== N.plain(s.n); return c ? { w: s.c, h: 'The capital of ' + s.n + ' State', g: 's-' + s.i } : { w: s.n, h: 'A state in the ' + s.z + (N.plain(s.c).includes(N.plain(s.n)) ? '' : '. Its capital is ' + s.c), g: 's-' + s.i }; },
        leaders() { const r = any(leaders(1960)), n = name(r.p); return { w: n, h: r.t.l + ', ' + N.span(r.t.a, r.t.b), g: 'p-' + r.p.i }; },
        words() { const w = any(N.world.words.filter(x => x.w.length > 4 && x.w !== 'Genocide')); return { w: w.w, h: hide(N.bare(kids ? w.k : w.s).split(/(?<=\.) /)[0], w.w), g: 'words', word: w.w }; },
        tongues() { const i = Math.floor(Math.random() * 3), w = any(D.w.filter(x => x.v[i] && sureWord(x, D.lang[i].i))), t = w.v[i].split(', ')[0].replace(/ \(.*\)|\?/g, ''); return { w: t, h: '“' + w.e + '” in ' + D.lang[i].n, g: 'word-' + w.i }; }
      };
      const need = () => [...new Set(signs(run.w).map(fold).filter(c => /^[a-z]$/.test(c)))], state = () => (need().every(c => run.got.includes(c)) ? 'won' : bad().length >= STRIPS ? 'lost' : ''), bad = () => run.got.filter(c => !need().includes(c));
      function start(topic) { const was = run; let q; for (let i = 0; i < 40; i++) { q = MAKE[topic](); const n = signs(q.w).filter(c => /[a-z]/.test(fold(c))).length; if (n > 2 && n < 26 && !(was && was.old.includes(q.w))) break; } run = memo.letters = { kids, topic, w: q.w.normalize('NFC'), h: q.h, g: q.g, word: q.word, got: [], old: ((was && was.old) || []).concat(q.w).slice(-20), won: (was && was.won) || 0, of: (was && was.of) || 0 }; draw(); }
      function draw() {
        body.innerHTML = picks('What to guess', TOPICS, run.topic) + '<div class="lt-cloth" role="img"></div><p class="lt-hint"></p><p class="lt-word" role="img"></p><p class="od-say" role="status"></p><div class="lt-keys" role="group" aria-label="Letters">' + [...'abcdefghijklmnopqrstuvwxyz'].map(c => '<button type="button" data-c="' + c + '">' + c.toUpperCase() + '</button>').join('') + '</div><p class="tools lt-next"></p>';
        N.$('.lt-cloth', body).innerHTML = Array(STRIPS).fill('<canvas></canvas>').join(''); N.$$('.lt-cloth canvas', body).forEach((c, i) => N.weaveLater(c, () => N.paint(c, [{ x: 0, w: c.clientWidth, kind: KINDS[i % 3], name: 'save' + i + run.w, shape: 'Q' }], 2)));
        N.$('.lt-hint', body).textContent = run.h; look();
      }
      function look() {
        const st = state(), b = bad(), n = STRIPS - b.length;
        N.$$('.lt-cloth canvas', body).forEach((c, i) => c.classList.toggle('gone', i >= n)); N.$('.lt-cloth', body).setAttribute('aria-label', n + ' of ' + STRIPS + ' strips are left');
        N.$('.lt-word', body).innerHTML = run.w.split(' ').map(w => '<span>' + signs(w).map(c => { const f = fold(c), l = /^[a-z]$/.test(f), on = !l || run.got.includes(f); return '<i class="' + (l ? (on ? 'on' : st ? 'missed' : '') : 'sign') + '">' + (on || st ? esc(c) : '&nbsp;') + '</i>'; }).join('') + '</span>').join(' ');
        N.$('.lt-word', body).setAttribute('aria-label', st ? run.w : signs(run.w).map(c => (c === ' ' ? ', next word, ' : !/^[a-z]$/.test(fold(c)) || run.got.includes(fold(c)) ? c : 'blank')).join(' '));
        N.$$('.lt-keys button', body).forEach(k => { const c = k.dataset.c, used = run.got.includes(c); k.disabled = used || !!st; k.className = used ? (b.includes(c) ? 'wrong' : 'right') : ''; });
        N.$('.od-say', body).innerHTML = st === 'won' ? '<b>' + (n === STRIPS ? 'The cloth is whole!' : 'Saved, with ' + n + (n === 1 ? ' strip' : ' strips') + ' left.') + '</b> <a href="#' + run.g + '">Read more</a>' : st === 'lost' ? '<b>The cloth is undone.</b> It was ' + esc(run.w) + '. <a href="#' + run.g + '">Read more</a>' : b.length ? (n === 1 ? 'One strip is left.' : n + ' strips are left.') : 'Pick a letter.';
        N.$('.lt-next', body).innerHTML = st ? '<button type="button" class="btn main" data-next>Next word</button><span class="soft">' + run.won + ' of ' + run.of + ' saved</span>' : '';
        const a = N.$('.od-say a', body); if (a && run.word) a.addEventListener('click', () => { N.state.word = run.word; });
      }
      function guess(c) { if (state() || run.got.includes(c)) return; run.got.push(c); const st = state(); if (st) { run.of++; if (st === 'won') run.won++; } look(); if (st) N.$('[data-next]', body).focus({ preventScroll: true }); else if (document.activeElement === document.body || (document.activeElement && document.activeElement.disabled)) { const k = N.$$('.lt-keys button', body), i = k.findIndex(x => x.dataset.c === c), f = k.slice(i).concat(k).find(x => !x.disabled); if (f) f.focus({ preventScroll: true }); } }
      body.addEventListener('click', function (e) {
        const p = e.target.closest('[data-pick]'), k = e.target.closest('[data-c]');
        if (p) { start(p.dataset.pick); N.$('[data-pick="' + p.dataset.pick + '"]', body).focus({ preventScroll: true }); } else if (k) guess(k.dataset.c); else if (e.target.closest('[data-next]')) { start(run.topic); N.$('.lt-keys button', body).focus({ preventScroll: true }); }
      });
      key = e => { if (e.ctrlKey || e.metaKey || e.altKey || /^(input|textarea|select)$/i.test(document.activeElement.tagName) || !/^[a-z]$/i.test(e.key)) return; e.preventDefault(); guess(e.key.toLowerCase()); };
      document.addEventListener('keydown', key);
      if (run) draw(); else start('states');
    }).catch(e => { console.error(e); if (body.isConnected) body.innerHTML = '<p>The words did not load. Open the page again.</p>'; });
    let key = null; return () => { if (key) document.removeEventListener('keydown', key); };
  }

  const OPEN = { ayo, states, order, pairs, letters };
  N.openGame = function (el, id) { const m = String(id || '').match(/^([a-z]+)(?:-([a-z]+))?$/), f = m && OPEN[m[1]]; return f && (!m[2] || m[1] === 'pairs') ? f(el, m[2]) : N.pages.lost(el, 'game-' + id); };
})();
