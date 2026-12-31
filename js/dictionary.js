/* The dictionary: words in nine languages of Nigeria (#dictionary, #dictionary-hausa, a page for each word #word-water), the English and Pidgin of Nigeria
   (#dictionary-spoken), short names (#dictionary-short), counting to ten in more than two hundred languages (#dictionary-count), and the hard words (#words).
   The texts are written in work/txt/dictionary-*.txt and more-words.txt and turned into data/dictionary.json by work/dictionary.py.
   There is no voice here on purpose: the person who makes this site records the words. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc, data = () => N.extra('dictionary.json');
  const THEMES = [['greet', 'Greetings', 'Hello!'], ['people', 'People and family', 'People'], ['body', 'The body', 'My body'], ['nature', 'Sky, land and water', 'Outside'], ['animals', 'Animals', 'Animals'], ['food', 'Food', 'Food'], ['home', 'Home, town and work', 'Home and town'], ['verbs', 'Things to do', 'Things to do'], ['describe', 'What it is like', 'What it is like'], ['time', 'Time', 'Time'], ['ask', 'Questions', 'Questions'], ['number', 'Numbers', 'Numbers']];
  const PARTS = [['dictionary', 'Nigerian languages', 'Languages'], ['dictionary-spoken', 'Nigerian English and Pidgin', 'How we talk'], ['words', 'Hard words', 'Hard words'], ['dictionary-short', 'Short names', 'Short names'], ['dictionary-count', 'Count to ten', 'Count to ten']];
  const SPOKEN = { food: 'Food and drink', road: 'On the road', people: 'People', money: 'Money', power: 'Power, light and politics', talk: 'Ways to say it', wear: 'Clothes, parties and films' };
  const SHORT = { school: 'School and university', state: 'State and elections', police: 'Police, army and justice', money: 'Money and trade', health: 'Health and safety', life: 'Everyday life', world: 'Africa and the world' };
  const theme = (id, kids) => THEMES.find(t => t[0] === id)[kids ? 2 : 1], TAGS = { hausa: 'ha', igbo: 'ig', yoruba: 'yo', pidgin: 'pcm', fulfulde: 'ff', kanuri: 'kr', tiv: 'tiv', efik: 'efi', isoko: 'iso' };
  N.dictionaryParts = PARTS;
  /** letters as they are typed on any keyboard: no dots, tones or hooks */
  const plain = N.bareWord = s => N.plain(String(s).replace(/[ɓƁ]/g, 'b').replace(/[ɗƊ]/g, 'd').replace(/[ƙƘ]/g, 'k').replace(/[ƴƳ]/g, 'y').replace(/[əƏ]/g, 'e'));

  /** the row of buttons that joins the five parts; it stands on the page of the hard words too */
  N.dictionaryBar = on => '<nav class="dc-bar" aria-label="Parts of the dictionary"><ul class="chips">' + PARTS.map(p => '<li><a href="#' + p[0] + '"' + (p[0] === on ? ' aria-current="page"' : '') + '>' + p[N.kids() ? 2 : 1] + '</a></li>').join('') + '</ul></nav>';
  const say = (D, w, i) => (w.v[i] ? '<span lang="' + TAGS[D.lang[i].i] + '">' + esc(w.v[i]) + '</span>' : '');
  const later = (el, f) => data().then(D => { if (el.isConnected) f(D); }).catch(e => { console.error(e); if (el.isConnected) el.innerHTML = '<p>The words did not load. <button type="button" class="btn" data-anew>Try again</button></p>'; });
  const sources = (D, list) => (N.kids() ? '' : '<section class="dc-src"><h2>Sources</h2><ul class="srcs">' + list.map(i => '<li><a href="' + esc(D.src[i][1]) + '">' + esc(D.src[i][0]) + '</a></li>').join('') + '</ul></section>');
  const frame = (el, on, h, lead) => { el.innerHTML = '<div class="wrap page dc"><p class="crumb"><a href="#subject-dictionary">Dictionary</a></p><h1>' + h + '</h1><p class="dc-lead">' + lead + '</p>' + N.dictionaryBar(on) + '<div class="dc-body"><p>One moment…</p></div></div>'; const b = N.$('.dc-body', el); b.addEventListener('click', e => { if (e.target.closest('[data-anew]')) N.redraw(); }); return b; };
  /** a list with a field that narrows it. rows: elements whose text is looked through; heads: parts that disappear when they are empty */
  function narrow(box, memo, rows, heads, none) {
    const f = N.$('input[type=search]', box), keys = rows.map(r => plain(r.dataset.k || r.textContent));
    const show = () => { const q = plain(memo.q = f.value); let n = 0; rows.forEach((r, i) => { const on = keys[i].includes(q); r.hidden = !on; n += on; }); heads.forEach(h => { h.hidden = !h.querySelector('[data-row]:not([hidden])'); }); none.hidden = n > 0; };
    f.addEventListener('input', show); if (memo.q) { f.value = memo.q; show(); }
  }

  /* ---------- for the search ---------- */
  let book = null;
  /** one page of the index for each word, each spoken word and each short name */
  N.dictionaryPages = function (kids, D) {
    book = D;
    const S = (kids ? 'Word' : 'Word in Nigerian languages') + ', ';
    return D.w.map(w => ({ id: 'word-' + w.i, n: w.e, s: S + theme(w.t, kids).toLowerCase(), al: w.v.filter(Boolean).join(', ').replace(/ \(.*?\)/g, ''), by: 'word, translation, dictionary', r: 0.12, tx: [D.lang.map((l, i) => (w.v[i] ? l.n + ': ' + w.v[i] : '')).filter(Boolean).join('. ') + '.', kids ? w.k : w.s] }))
      .concat(D.spoken.filter(r => !kids || r[3]).map(r => ({ id: 'sp-' + N.slug(r[0]), go: 'dictionary-spoken', n: r[0], s: 'Nigerian English and Pidgin', by: 'word, slang, pidgin, meaning', r: 0.2, seek: 1, tx: kids ? r[3] : r[2] })))
      .concat(D.short.filter(r => !kids || r[3]).map(r => ({ id: 'sh-' + N.slug(r[0]), go: 'dictionary-short', n: r[0], s: 'Short name', al: r[1], by: 'stands for, abbreviation, meaning', r: 0.15, seek: 1, tx: r[1] + '. ' + (kids ? r[3] : r[2]) })))
      .concat(D.lang.map(l => ({ id: 'dictionary-' + l.i, n: 'Words in ' + l.n, s: 'Dictionary', by: 'dictionary, language, translate, words, ' + l.n, r: 0.3, tx: [kids ? '' : l.w, kids ? l.k : l.s] })));
  };
  const forms = v => (v ? v.split(', ').map(x => plain(x.replace(/ \(.*\)/, ''))) : []), bare = s => plain(s).replace(/^(the|a|an|to) (?=.)/, '');
  const TONGUE = '(hausa|igbo|ibo|yoruba|pidgin|nigerian pidgin|pidgin english|fulfulde|fulani|fula|kanuri|tiv|efik|isoko)( language)?';
  /** answers "how do you say water in Hausa", "water in Igbo" and "what does omi mean". plain: the question can mean nothing else */
  N.tongue = function (text) {
    if (!book) return null;
    const q = plain(text), D = book, kids = N.kids(), from = [['dictionary', 'The dictionary']];
    const m = q.match(new RegExp('^(?:(?:how (?:do|would|can|to) (?:you |i |we |they |people )?(?:say|call|greet)|how (?:is|do you call)|what is|whats|what do (?:you|they) call|translate|say|meaning of|(?:the )?word for) )?(?:the (?:word|name) (?:for )?)?(.+?) (?:called |said )?(?:in|into|to) ' + TONGUE + '$')) || (x => x && [x[0], x[3], x[1]])(q.match(new RegExp('^(?:what is )?(?:the )?' + TONGUE + ' (?:word|name|for)(?: for)? (.+)$')));
    if (m) {
      const name = { ibo: 'igbo', 'nigerian pidgin': 'pidgin', 'pidgin english': 'pidgin', fulani: 'fulfulde', fula: 'fulfulde' }[m[2]] || m[2], at = D.lang.findIndex(l => l.i === name), L = D.lang[at], want = bare(m[1]);
      const w = D.w.find(w => plain(w.e) === plain(m[1])) || D.w.find(w => bare(w.e.replace(/\(.*\)/, '')) === want || w.e.split(/, | or | \(/).some(x => bare(x) === want));
      if (!w) return null; const v = w.v[at], rest = D.lang.map((l, i) => (i !== at && i < 4 && w.v[i] ? l.n + ': ' + w.v[i] : '')).filter(Boolean).join('. ');
      return { big: v || 'Not here yet', say: [v ? '“' + w.e + '” in ' + L.n + ' is ' + v + '.' : 'The dictionary has no ' + L.n + ' word for “' + w.e + '” yet.', rest && rest + '.', v && (kids ? w.k : w.s)], people: [], sure: '', from: [['word-' + w.i, w.e + ' in all languages']].concat([['dictionary-' + L.i, 'More words in ' + L.n]]), sig: 'tongue', plain: 1 };
    }
    const n = q.match(/^(?:what (?:does|do|is|are) (?:the )?(?:word |full )?|(?:whats )?(?:the )?(?:full )?meaning of |define |full (?:form|meaning) of )?(.+?)(?: mean| means| meaning| stand for| stands for)?(?: in (?:english|nigeria|nigerian english|pidgin))?$/), x = n && n[1]; if (!x) return null;
    const asks = x !== q, sp = D.spoken.find(r => plain(r[0]) === x && (!kids || r[3])), sh = D.short.find(r => plain(r[0]) === x && (!kids || r[3]));
    if (sp) return { big: sp[0], say: [kids ? sp[3] : sp[2]], people: [], sure: '', from: [['dictionary-spoken', 'Nigerian English and Pidgin']], sig: 'spoken' };
    if (sh) return { big: sh[1], say: [kids ? sh[3] : sh[2]], people: [], sure: '', from: [['dictionary-short', 'Short names']], sig: 'short' };
    if (!asks) return null;
    const hits = D.w.flatMap(w => w.v.map((v, i) => (forms(v).includes(x) && plain(w.e) !== x ? [w, i] : 0)).filter(Boolean)).slice(0, 6); if (!hits.length) return null;
    const words = [...new Set(hits.map(h => h[0].e))];
    return { big: words.map(w => '“' + w + '”').join(' or '), say: [N.list(hits.map(h => D.lang[h[1]].n + ': ' + h[0].v[h[1]] + ' is “' + h[0].e + '”')) + '.'], people: [], sure: '', from: [...new Set(hits.map(h => h[0]))].map(w => ['word-' + w.i, w.e]).concat(from), sig: 'tongue' };
  };

  /* ---------- the words in nine languages ---------- */
  function tongues(el, id) {
    const kids = N.kids(), memo = N.memo, one = id || '';
    const body = frame(el, 'dictionary', 'Words in ' + (one === 'pidgin' ? 'Nigerian Pidgin' : TAGS[one] ? one[0].toUpperCase() + one.slice(1) : 'Nigerian languages'), kids ? 'How do you say it in Hausa, Igbo or Yoruba? Type a word, or pick a language.' : 'More than two hundred everyday words. Type in English or in any of the nine languages; dots, hooks and tone marks may be left out.');
    later(body, function (D) {
      const at = D.lang.findIndex(l => l.i === one), L = D.lang[at];
      if (one && !L) return N.pages.lost(el, 'dictionary-' + one);
      const cols = L ? [at] : [0, 1, 2], topic = memo.t || '';
      body.innerHTML = '<div class="filters"><label>Find a word<input type="search" autocomplete="off" autocapitalize="none" spellcheck="false"></label><label>Language<select data-lang><option value="">Hausa, Igbo and Yoruba</option>' + D.lang.map(l => '<option value="' + l.i + '"' + (l.i === one ? ' selected' : '') + '>' + l.n + '</option>').join('') + '</select></label><label>Topic<select data-topic><option value="">All topics</option>' + THEMES.map(t => '<option value="' + t[0] + '"' + (t[0] === topic ? ' selected' : '') + '>' + t[kids ? 2 : 1] + '</option>').join('') + '</select></label></div>' +
        (L ? '<div class="dc-about"><h2>' + (L.p ? '<a href="#n-' + L.p + '">' + L.n + '</a>' : L.n) + '</h2><p>' + (kids ? '' : esc(L.w) + ' ') + '<b>How to read it:</b> ' + esc(kids ? L.k : L.s) + '</p></div>' : '') +
        '<p class="dc-n soft" role="status"></p><div class="dc-list"></div>';
      const find = N.$('input', body), list = N.$('.dc-list', body), count = N.$('.dc-n', body), pick = N.$('[data-topic]', body);
      const keys = D.w.map(w => ({ e: plain(w.e), v: w.v.map(plain) }));
      const row = (w, hit) => '<li><a href="#word-' + w.i + '"><b>' + esc(w.e) + '</b>' + cols.concat(hit != null && !cols.includes(hit) ? [hit] : []).map(i => '<span class="dc-w' + (i === hit ? ' hit' : '') + '">' + (L && i === at ? '' : '<small>' + D.lang[i].n + '</small>') + (say(D, w, i) || '<i class="soft">no word yet</i>') + '</span>').join('') + '</a></li>';
      function draw() {
        const q = plain(memo.q = find.value), t = memo.t = pick.value, out = [];
        D.w.forEach(function (w, n) {
          if (t && w.t !== t) return;
          if (L && !w.v[at] && !q) return;
          if (!q) { out.push([0, w]); return; }
          const k = keys[n], order = L ? [at].concat(k.v.map((x, i) => i).filter(i => i !== at)) : k.v.map((x, i) => i), parts = s => ' ' + s + ' ';
          /* a whole word counts before the beginning of one; English before the other languages */
          let s = parts(k.e).includes(parts(q)) ? 1 : parts(k.e).includes(' ' + q) ? 3 : 0, hit = null;
          for (const i of order) { const v = parts(k.v[i]), r = v.includes(parts(q)) ? 2 : v.includes(' ' + q) ? 4 : 0; if (r && (!s || r < s)) { s = r; hit = i; } }
          if (s) out.push([s, w, hit]);
        });
        if (q) out.sort((a, b) => a[0] - b[0]);
        const group = q ? [['', out]] : THEMES.map(x => [x[0], out.filter(o => o[1].t === x[0])]).filter(g => g[1].length);
        list.innerHTML = group.map(g => (g[0] ? '<h2>' + theme(g[0], kids) + '</h2>' : '') + '<ul class="dc-rows' + (L ? ' one' : '') + '">' + g[1].map(o => row(o[1], o[2])).join('') + '</ul>').join('');
        count.textContent = out.length ? out.length + (out.length === 1 ? ' word' : ' words') : 'No such word here yet. Try another spelling, or the English word.';
      }
      find.value = memo.q || ''; draw(); find.addEventListener('input', draw); pick.addEventListener('change', draw);
      N.$('[data-lang]', body).addEventListener('change', e => { const v = e.target.value; N.state.dict = { q: find.value, t: pick.value }; N.go(v ? 'dictionary-' + v : 'dictionary'); });
      body.insertAdjacentHTML('beforeend', (kids ? '' : '<section class="dc-note"><h2>How sure is it?</h2><p>Hausa, Igbo and Yoruba were compared with word lists or with large collections of texts. For the smaller languages a word stands here only if it was found in Google’s lexicon and seemed right beside a second list or common use; where that was not so, the place is empty. Every language has dialects, so your grandmother may say it in another way. She is not wrong. <a href="#about">Tell us</a>, and the word goes in.</p></section>') + sources(D, [0, 1, 2, 3, 4, 5]));
    });
  }

  N.pages.word = function (el, id) {
    const kids = N.kids();
    el.innerHTML = '<div class="wrap page dc"><p class="crumb"><a href="#dictionary">Words in Nigerian languages</a></p><div class="dc-one"><p>One moment…</p></div></div>';
    const box = N.$('.dc-one', el); box.addEventListener('click', e => { if (e.target.closest('[data-anew]')) N.redraw(); });
    later(box, function (D) {
      const at = D.w.findIndex(w => w.i === id), w = D.w[at]; if (!w) return N.pages.lost(el, 'word-' + id);
      const near = D.w.filter(x => x.t === w.t), n = near.indexOf(w), go = (x, t) => '<a class="btn" href="#word-' + x.i + '">' + t + ': ' + esc(x.e) + '</a>', note = kids ? w.k : w.s;
      box.innerHTML = '<h1>' + esc(w.e) + '</h1><p class="dc-lead">' + theme(w.t, kids) + '</p><dl class="dc-big">' + D.lang.map((l, i) => (w.v[i] ? '<div><dt><a href="#dictionary-' + l.i + '">' + l.n + '</a></dt><dd>' + w.v[i].split(', ').map(x => { const m = x.match(/^(.*?)( \(.*\))?$/); return '<span lang="' + TAGS[l.i] + '">' + esc(m[1]) + '</span>' + (m[2] ? '<small>' + esc(m[2]) + '</small>' : ''); }).join('<i>, </i>') + '</dd></div>' : '')).join('') + '</dl>' +
        (w.v.some(v => !v) ? '<p class="soft">' + (kids ? 'We are still looking for the word in ' : 'Not here yet, because no second source was found: ') + N.list(D.lang.filter((l, i) => !w.v[i]).map(l => l.n)) + '.</p>' : '') +
        (note ? '<section class="dc-note"><h2>' + (kids ? 'Did you know?' : 'About the words') + '</h2><p>' + esc(note) + '</p></section>' : '') +
        '<p class="tools">' + go(near[(n + near.length - 1) % near.length], 'Before') + go(near[(n + 1) % near.length], 'Next') + '</p><nav class="sj-more" aria-label="More words"><h2>' + theme(w.t, kids) + '</h2><ul class="chips">' + near.filter(x => x !== w).map(x => '<li><a href="#word-' + x.i + '">' + esc(x.e) + '</a></li>').join('') + '</ul></nav>' + sources(D, [0, 1, 2, 3, 4, 5]);
    });
  };

  /* ---------- Nigerian English and Pidgin, and short names ---------- */
  function lists(el, id) {
    const kids = N.kids(), memo = N.memo, sp = id === 'spoken';
    const body = frame(el, 'dictionary-' + id, sp ? 'Nigerian English and Pidgin' : 'Short names', sp ? (kids ? 'Words you hear in the street, at home and on the bus.' : 'Words that visitors do not find in an ordinary dictionary, where they come from, and what they really mean.') : (kids ? 'What do all these letters stand for?' : 'Nigeria is governed, taxed and examined by letters. This is what they stand for.'));
    later(body, function (D) {
      const G = sp ? SPOKEN : SHORT, rows = (sp ? D.spoken : D.short).filter(r => !kids || r[3]), g = r => r[sp ? 5 : 4];
      const line = r => (sp ? '<section class="word" data-row data-k="' + esc(r[0] + ' ' + r[2] + ' ' + r[1]) + '"><h3>' + esc(r[0]) + (!kids && (r[1] || r[4]) ? '<small>' + [r[1] && (r[1] === 'English' ? 'from English' : 'from ' + r[1]), r[4] && 'in the Oxford English Dictionary'].filter(Boolean).join(', ') + '</small>' : '') + '</h3><p>' + esc(kids ? r[3] : r[2]) + '</p></section>'
        : '<section class="word" data-row><h3>' + esc(r[0]) + '</h3><p><b>' + esc(r[1]) + '.</b> ' + esc(kids ? r[3] : r[2]) + '</p></section>');
      body.innerHTML = '<div class="filters"><label>' + (sp ? 'Find a word' : 'Find a short name') + '<input type="search" autocomplete="off" autocapitalize="none" spellcheck="false"></label></div>' + Object.keys(G).map(k => '<section class="dc-group"><h2>' + G[k] + '</h2>' + rows.filter(r => g(r) === k).map(line).join('') + '</section>').join('') + '<p class="none" hidden>Nothing like that here yet.</p>' + (sp ? sources(D, [6, 7, 8]) : '');
      narrow(body, memo, N.$$('[data-row]', body), N.$$('.dc-group', body), N.$('.none', body));
    });
  }

  /* ---------- counting ---------- */
  function counting(el) {
    const kids = N.kids(), memo = N.memo;
    const body = frame(el, 'dictionary-count', 'Count to ten', kids ? 'One, two, three… in more than two hundred languages of Nigeria!' : 'From one to ten in the languages of Nigeria, large and small. Look down a column and see which languages belong together.');
    later(body, function (D) {
      const head = '<thead><tr><th scope="col">Language</th>' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => '<th scope="col">' + n + '</th>').join('') + '</tr></thead>', num = D.w.filter(w => w.t === 'number').slice(0, 10);
      const easy = D.lang.map((l, i) => (num.every(w => w.v[i]) ? '<tr><th scope="row"><a href="#dictionary-' + l.i + '">' + l.n + '</a></th>' + num.map(w => '<td lang="' + TAGS[l.i] + '">' + esc(w.v[i].split(', ')[0]) + '</td>').join('') + '</tr>' : '')).join('');
      body.innerHTML = '<h2>' + (kids ? 'Start with these' : 'In everyday spelling') + '</h2><div class="dc-scroll" tabindex="0" role="region" aria-label="Numbers in everyday spelling"><table class="dc-num">' + head + '<tbody>' + easy + '</tbody></table></div>' +
        '<h2>' + D.count.length + ' languages, as they sound</h2><p class="dc-lead">' + (kids ? 'The strange letters show how a word sounds. Can you find your own language?' : 'Linguists wrote these down in the phonetic alphabet, which shows sounds and tones, not spelling. Each list comes from one speaker or one book, so your own village may count a little differently.') + '</p><div class="filters"><label>Find a language<input type="search" autocomplete="off" autocapitalize="none" spellcheck="false"></label></div>' +
        '<div class="dc-scroll" tabindex="0" role="region" aria-label="Numbers in the phonetic alphabet"><table class="dc-num ipa">' + head + '<tbody>' + D.count.map(c => '<tr data-row data-k="' + esc(c[0] + ' ' + c[2]) + '"><th scope="row">' + (c[1] ? '<a href="#n-' + c[1] + '">' + esc(c[0]) + '</a>' : esc(c[0])) + (kids ? '' : '<small>' + esc(c[2]) + '</small>') + '</th>' + c[3].map(x => '<td>' + esc(x) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div><p class="none" hidden>No language with that name here.</p>' +
        (kids ? '' : '<section class="dc-src"><h2>Who wrote them down</h2><details><summary>The people behind the ' + D.count.length + ' lists</summary><p>' + D.count.map(c => esc(c[0]) + ': ' + esc(c[4])).join('; ') + '.</p></details></section>') + sources(D, [2]);
      narrow(body, memo, N.$$('[data-row]', body), [], N.$('.none', body));
    });
  }

  N.pages.dictionary = function (el, id) {
    const order = N.state.dict; delete N.state.dict; if (order && !N.memo.seen) { N.memo.q = order.q; N.memo.t = order.t; }
    if (id === 'spoken' || id === 'short') return lists(el, id);
    if (id === 'count') return counting(el);
    tongues(el, id);
  };
})();
