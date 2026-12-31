/* The search as its readers see it: the box with its suggestions, the page of results, and the passage to which a result leads.
   The engine stands in search.js and the answers to questions in answers.js. All of it runs on the reader's own device; nothing that is typed leaves it. */
(function () {
  'use strict';
  const N = window.Nigeriana, F = N.find, esc = N.esc, $ = (s, el) => N.$(s, el), $$ = (s, el) => N.$$(s, el), root = document.documentElement;
  const LENS = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 3.5a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM15.7 15.700 21 21" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
  const CLOCK = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17ZM12 7.500V12.400L15.200 14.300" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg>';

  /* ---------- the address of a search ----------
     An address may hold only letters, digits and hyphens. The words stand first; then come parts that begin with two hyphens and a letter:
     w more words, q "words that belong together", m -a word that must not be there, in the kind of page, at the period. */
  const LONG = 140;
  function address(text, tab, era) {
    const s = String(text).slice(0, LONG).replace(/[“”„«»]/g, '"'), parts = [], re = /"([^"]+)"|(^|\s)[-−–](?=[^\s\d-])(\S+)/g; let m, at = 0;
    const put = (k, t) => { const w = F.plain(t).replace(/ /g, '-'); if (w) parts.push(k + w); };
    while ((m = re.exec(s))) { put('w-', s.slice(at, m.index)); put(m[1] ? 'q-' : 'm-', m[1] || m[3]); at = re.lastIndex; }
    put('w-', s.slice(at)); if (!parts.some(p => p[0] !== 'm')) return '';
    const plain = parts[0][0] === 'w' ? parts.shift().slice(2) : '';
    return 'find-' + [plain].concat(parts, tab && tab !== 'all' ? 'in-' + tab : [], era ? 'at-' + era : []).join('--');
  }
  function decode(arg) {
    const out = { text: [], tab: 'all', era: '' }, words = w => w.replace(/(^|-)(\d{4})-(\d\d)-(\d\d)(?=-|$)/g, '$1$2~$3~$4').replace(/-/g, ' ').replace(/~/g, '-');
    arg.split('--').forEach(function (p, i) {
      if (!i) { if (p) out.text.push(words(p)); return; }
      const m = /^([a-z]+)-(.+)$/.exec(p); if (!m) return;
      if (m[1] === 'w') out.text.push(words(m[2])); else if (m[1] === 'q') out.text.push('“' + words(m[2]) + '”'); else if (m[1] === 'm') out.text.push('-' + m[2]);
      else if (m[1] === 'in') out.tab = m[2]; else if (m[1] === 'at') out.era = m[2];
    });
    out.text = out.text.join(' '); return out;
  }

  /* ---------- searches of before ---------- */
  const typed = new Map(), recent = () => (Array.isArray(N.store.finds) ? N.store.finds : []).filter(x => typeof x === 'string');
  const remember = t => { N.store.finds = [t].concat(recent().filter(x => F.norm(x) !== F.norm(t))).slice(0, 8); N.keep(); };
  const forget = () => { N.store.finds = []; N.keep(); };
  /** opens the page of results */
  N.seek = function (text) { const t = String(text).trim().slice(0, LONG), go = address(t); if (!go) return false; typed.set(go, t); remember(t); N.go(go, true); return true; };
  /** a link that asks a question. The words are kept as they stand, with capital letters and the question mark */
  const ask = (q, inner) => '<a href="#' + address(q) + '" data-ask="' + esc(q) + '">' + (inner || esc(q)) + '</a>';
  const plainClick = e => !e.button && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;
  document.addEventListener('click', function (e) {
    const a = e.target.closest && e.target.closest('a[data-ask]'); if (!a || !plainClick(e)) return;
    e.preventDefault(); N.seek(a.dataset.ask);
  });
  const TRIES = kids => (kids ? ['Who was the first president of Nigeria?', 'How many states does Nigeria have?', 'Why did the civil war start?'] : ['Who was president in 1983?', 'Why did the civil war start?', 'Who is the governor of Kano?']);
  /** a few questions under a box, for those who do not know what it can do */
  N.tries = kids => '<p class="tries">You can ask: ' + TRIES(kids).slice(0, 2).map(q => ask(q)).join(' ') + '</p>';

  /* ---------- getting ready ----------
     The names of pages are known at once. The longer texts, about half a megabyte on the way, are fetched when somebody begins to type. */
  let warm = '', warming = null, rush = false, cost = 0;
  const lvl = () => (N.kids() ? 'kids' : 'std'), hot = () => warm === lvl(), later = fn => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 200 }) : setTimeout(fn, 8));
  /** makes the index and the dictionary in pieces of about a hundredth of a second, so that the page stays quick for its reader.
      It begins while the longer texts are on their way. hurry: somebody waits for the results, so the pieces are larger and follow at once */
  function warmUp(hurry) {
    if (hurry) rush = true;
    if (hot() && F.full()) return Promise.resolve();
    return warming || (warming = new Promise(function (done) {
      let there = false, idle = false;
      const next = () => (rush ? setTimeout(go) : later(go)), go = function (d) {
        const ms = rush ? 40 : d && d.timeRemaining ? Math.min(24, Math.max(10, d.timeRemaining() - 3)) : 12;
        if (!F.step(ms)) next(); else if (!there) idle = true; else if (!N.ask.step(rush ? 40 : 5)) next(); else { warm = lvl(); warming = null; rush = false; done(); }
      };
      F.open().then(() => { there = true; if (idle) { idle = false; next(); } });
      next();
    }));
  }
  const timed = fn => { const t = performance.now(), x = fn(); cost = cost ? cost * 0.6 + (performance.now() - t) * 0.4 : performance.now() - t; return x; };

  /* ---------- the box and its suggestions ---------- */
  const ASKING = /^(who|whos|whom|whose|what|whats|when|where|why|how|which|is|was|were|did|does|do|are|has|have|can|tell|name|list)\b/i;
  /** keep, if given, takes pages and gives back those to show, with other addresses if need be; such a box finds pages and nothing else.
      quiet: nothing is offered before the first letter, because the page itself shows the last searches and some questions */
  N.searchBox = function (input, box, keep, quiet) {
    let rows = [], at = -1, own = '', slow = 0, gone = false;
    const list = document.createElement('div'), foot = document.createElement('p');
    list.id = box.id + '-l'; list.setAttribute('role', 'listbox'); list.setAttribute('aria-label', 'Suggestions'); foot.className = 'hits-foot'; foot.hidden = true;
    box.removeAttribute('role'); box.removeAttribute('aria-label'); box.append(list, foot); input.setAttribute('aria-controls', list.id); input.maxLength = LONG;
    const open = on => { box.hidden = !on; input.setAttribute('aria-expanded', on); if (!on) { at = -1; input.removeAttribute('aria-activedescendant'); } };
    function build(t) {
      if (!t) return keep || quiet ? [] : recent().slice(0, 5).map(q => ({ k: 'old', q })).concat(recent().length < 3 ? N.ask.ready.slice(0, 4).map(q => ({ k: 'ask', q })) : []);
      const found = keep ? keep(N.search(t)) : N.search(t); if (keep) return found.slice(0, 9).map(x => ({ k: 'page', x }));
      const asking = ASKING.test(t), l = hot() ? N.ask.next(t, asking ? 5 : 3) : [], x = found[0];
      /* after a bare name: what can be asked about it */
      if (hot() && !asking && x && l.length < 3) N.ask.on(x.p ? 'p-' + x.p.i : x.go, t, 3).forEach(q => { if (l.length < 3 && !l.includes(q)) l.push(q); });
      const next = l.map(q => ({ k: 'ask', q })), pages = found.slice(0, asking && next.length ? 3 : next.length ? 5 : 6).map(x => ({ k: 'page', x })), out = asking ? next.concat(pages) : pages.concat(next);
      return out.concat({ k: 'all', q: t });
    }
    const html = function (r, i) {
      const line = (go, pic, text, cls) => '<a class="hit' + (cls || '') + '" id="' + box.id + i + '" role="option" aria-selected="false" href="#' + go + '" data-n="' + i + '" tabindex="-1">' + pic + '<span>' + text + '</span></a>', x = r.x;
      if (r.k === 'page') return line(x.go, x.p ? N.face(x.p) : '<span class="kind' + (x.night ? ' night' : '') + '" aria-hidden="true">' + (x.m || esc(x.g)) + '</span>', '<b>' + (x.p ? N.nice(x.p) : esc(x.n)) + '</b><small>' + esc(x.s) + '</small>');
      if (r.k === 'answer') return line(address(r.q), r.A.people[0] ? N.face(r.A.people[0]) : '<span class="kind" aria-hidden="true">' + LENS + '</span>', '<b>' + esc(r.A.big) + '</b><small>' + esc(N.bare(r.A.say[0] || '')) + '</small>', ' is-answer');
      return line(address(r.q) || 'find', '<span class="kind">' + (r.k === 'old' ? CLOCK : LENS) + '</span>', r.k === 'all' ? 'All results for “' + esc(r.q) + '”' : esc(r.q), ' is-ask');
    };
    function paint() {
      list.innerHTML = rows.map(html).join(''); N.faces(list);
      const old = rows.some(r => r.k === 'old'); foot.hidden = !old; foot.innerHTML = old ? 'Your last searches, kept only on this device. <button type="button">Clear them</button>' : '';
      if (keep && !rows.length && own) list.innerHTML = '<p>Nothing found for “' + esc(own) + '”. Try one part of the name.</p>';
      open(rows.length > 0 || !!(keep && own)); at = -1;
    }
    const mark = function (i) {
      at = i; $$('.hit', list).forEach((h, k) => h.setAttribute('aria-selected', k === i));
      if (i >= 0) { input.setAttribute('aria-activedescendant', box.id + i); $('#' + box.id + i, list).scrollIntoView({ block: 'nearest' }); } else input.removeAttribute('aria-activedescendant');
      input.value = i >= 0 && /^(ask|old)$/.test(rows[i].k) ? rows[i].q : own;
    };
    /** the answer itself stands on top as soon as the question is clear */
    function answer(t) {
      if (keep || at >= 0 || box.hidden || input.value.trim() !== t || !hot()) return;
      const A = timed(() => N.ask(t)); if (!A || !A.big || A.quote || rows.some(r => r.k === 'answer')) return;
      const y = list.scrollTop; rows.unshift({ k: 'answer', q: t, A }); paint(); list.scrollTop = y;
    }
    function show() {
      own = input.value.trim(); clearTimeout(slow); if (keep && !own) { rows = []; open(false); return; }
      rows = build(own); paint();
      if (!own || keep) return; if (hot() && cost && cost < 14) answer(own); else slow = setTimeout(() => answer(own), 260);
      if (!hot()) warmUp().then(again);
    }
    /* names and texts that arrive while the reader is typing join in, unless a line has been marked already */
    const again = () => { if (document.activeElement === input && at < 0 && !box.hidden && input.isConnected) show(); };
    function follow(r) {
      open(false); input.blur(); gone = true;
      if (r.k !== 'page') { N.seek(r.q); return; }
      if (r.x.word) N.state.word = r.x.word;
      if (r.x.ev) N.state.event = r.x.ev;
      input.value = ''; N.go(r.x.go);
    }
    input.addEventListener('input', show);
    input.addEventListener('focus', function () {
      gone = false; const same = input.value && $('.fd') && input.value.trim() === N.memo.text; if (!same) show(); else input.select();
      /* first the box answers the tap, then the names from the galaxy and of the ethnic groups are fetched */
      later(() => { if (!N.graphNow()) N.graph().then(again).catch(() => 0); if (!N.nat) N.nations().then(again).catch(() => 0); });
    });
    /* a second press on a box that has the focus already opens the list again */
    input.addEventListener('click', () => { if (box.hidden && !gone) show(); });
    input.addEventListener('keydown', function (e) {
      const last = rows.length - 1;
      if (e.key === 'ArrowDown') { e.preventDefault(); if (box.hidden) show(); else if (rows.length) mark(at >= last ? -1 : at + 1); }
      else if (e.key === 'ArrowUp' && !box.hidden && rows.length) { e.preventDefault(); mark(at < 0 ? last : at - 1); }
      else if (e.key === 'Escape' && !box.hidden) { e.preventDefault(); e.stopPropagation(); input.value = own; open(false); }
    });
    box.addEventListener('mousedown', e => e.preventDefault());
    box.addEventListener('click', function (e) {
      const h = e.target.closest('.hit');
      if (e.target.closest('.hits-foot button')) { forget(); show(); N.say('Your last searches are cleared'); return; }
      if (h && plainClick(e)) { e.preventDefault(); follow(rows[+h.dataset.n]); }
    });
    input.addEventListener('blur', () => setTimeout(() => { if (!box.contains(document.activeElement) && document.activeElement !== input) open(false); }, 120));
    N.sent(input.form, function () {
      clearTimeout(slow);
      const t = input.value.trim(); if (at >= 0 && !box.hidden) { follow(rows[at]); return; }
      if (!t) { if (!keep && input.id === 'q') { open(false); input.blur(); N.go('find'); } else input.focus(); return; }
      if (keep) { show(); if (rows.length) follow(rows[0]); return; }
      open(false); if (N.seek(t)) { gone = true; input.blur(); } else N.say('Type a name, a word or a question');
    });
  };

  /* ---------- the picture beside a result ----------
     Each says something: who, with a photo or the person's cloth; when, with the year on a cloth in the colour of those who ruled then;
     where, with a small map; and the sign of its category for an entry of the galaxy. */
  const ruleOf = p => N.rule(p.A == null ? N.num('now') : p.day ? p.A : Math.min(p.A + 0.5, p.B == null ? p.A + 0.5 : (p.A + p.B) / 2));
  const cloth = (text, kind) => '<canvas class="sg" data-text="' + esc(text) + '" data-kind="' + kind + '" aria-hidden="true"></canvas>';
  const land = ids => '<svg class="sg-map" viewBox="0 0 1000 811" aria-hidden="true" data-land="' + ids.join(' ') + '"></svg>';
  /** the states of today that a page speaks of */
  const lands = p => (p.nat ? p.nat.s : /^s-/.test(p.id) ? (N.places[p.id.slice(2)].state ? [p.id.slice(2)] : N.heirs(p.id.slice(2)).map(s => s.i)) : /^b-/.test(p.id) ? [p.id.slice(2).split('.')[0]] : null);
  function sign(p, large) {
    if (p.p) return N.face(p.p, large);
    if (p.pic) return '<img class="face" src="' + N.photo({ i: p.pic }, large) + '" alt="" width="720" height="405"' + (large ? '' : ' loading="lazy"') + '>';
    const l = lands(p); if (l) return land(l);
    if (p.m) return '<span class="sg-mo" aria-hidden="true">' + p.m + '</span>';
    if (p.word) return cloth('Aa', 'C');
    if (/^h-dispute/.test(p.id)) return cloth('?', ruleOf(p));
    if (p.k === 'people') return '<canvas class="sg" data-name="' + esc(p.n) + '" data-kind="' + ruleOf(p) + '" aria-hidden="true"></canvas>';
    if (p.A != null && !/^(o|step)-|^h-(war|who|events|sources|dispute)$/.test(p.id)) { const y = /^e-/.test(p.id) ? p.id.slice(2, 6) : String(Math.floor(p.A + 0.002)); return cloth(y.slice(0, 2) + ' ' + y.slice(2), ruleOf(p)); }
    if (/^step-/.test(p.id)) return cloth(p.day.slice(0, 2) + ' ' + p.day.slice(2, 4), ruleOf(p));
    return cloth(p.n.slice(0, 1).toUpperCase(), p.k === 'government' ? 'C' : 'M');
  }
  /** weaves the cloths and draws the maps of a part of the page */
  function draw(el) {
    N.faces(el);
    $$('canvas.sg', el).forEach(c => N.weaveLater(c, () => N.portrait(c, { n: c.dataset.name || c.dataset.text, text: c.dataset.text, kind: c.dataset.kind })));
    const maps = $$('.sg-map:empty', el); if (!maps.length) return;
    N.extra('map.json').then(function (M) {
      if (!$('#ng-land')) document.body.insertAdjacentHTML('beforeend', '<svg id="ng-land" width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="ng" viewBox="0 0 ' + M.w + ' ' + M.h + '"><path d="' + M.outline + '"/></symbol></svg>');
      maps.forEach(function (s) { const ids = s.dataset.land.split(' '); s.innerHTML = '<use href="#ng" width="1000" height="811"/>' + M.states.filter(x => ids.includes(x.n === 'FCT' ? 'fct' : N.slug(x.n))).map(x => '<path d="' + x.d + '"/>').join(''); });
    }).catch(() => 0);
  }

  /* ---------- the answer ---------- */
  /** what a link must tell the page that it opens */
  const order = (ev, word) => (ev ? ' data-ev="' + ev + '"' : '') + (word ? ' data-w="' + esc(word) + '"' : '');
  const go = (id, text, ev, word) => '<a href="#' + id + '"' + order(ev, word) + '>' + text + '</a>';
  function card(A) {
    const P = A.page, who = A.people[0], rows = A.rows || [], alone = who && !rows.length, say = A.say.map(s => '<p>' + N.rich(s).replace(/<a href="#timeline"/g, '<a href="#timeline"' + order(A.ev)) + '</p>').join('');
    const item = r => { const a = r.p ? 'p-' + r.p.i : r.go, star = !r.p && /^star-/.test(r.go || '') && F.index().at[r.go], inner = (r.p ? N.face(r.p) : star ? sign(star) : '') + '<span><b>' + esc(r.p ? r.p.n.replace(/ \(.*\)/, '') : r.n) + '</b><small>' + esc(r.s) + '</small></span>'; return '<li' + (r.p || star ? '' : ' class="bare"') + '>' + (a ? go(a, inner, r.ev) : '<div>' + inner + '</div>') + '</li>'; };
    const few = innerWidth < 700 ? 12 : 24, left = A.chips ? (A.chipsRest || 0) + Math.max(0, A.chips.length - few) : 0;
    const chips = A.chips && A.chips.length ? '<ul class="chips">' + A.chips.slice(0, few).map(c => '<li>' + go(c.go, esc(c.n)) + '</li>').join('') + (left && A.from[0] ? '<li>' + go(A.from[0][0], N.commas(left) + ' more') + '</li>' : '') + '</ul>' : '';
    const from = A.from.map(f => go(f[0], esc(f[1]), f[2], f[0] === 'words' ? A.word : '')), first = A.from[0];
    const foot = A.quote ? (A.sig === 'passage' ? 'The passage that fits best, from ' : 'From ') + go(P.go, esc(P.n), P.ev) + '. ' + esc(P.s) + '.' : (A.sure ? '<b>' + esc(A.sure) + '.</b> ' : '') + (from.length ? 'Read more: ' + from.join(', ') + '.' : '');
    return '<section class="ans' + (alone ? ' with-face' : '') + '" aria-label="' + (A.quote ? 'A passage that answers' : 'The answer') + '">' + (alone ? '<a class="ans-face" href="#p-' + who.i + '" tabindex="-1" aria-hidden="true">' + N.face(who, true) + '</a>' : '') + '<div>' +
      (A.quote ? '<blockquote>' + A.quote + '</blockquote>' : '<h2>' + esc(A.big) + '</h2>') + say +
      (rows.length ? '<ul class="ans-rows">' + rows.map(item).join('') + '</ul>' + (A.rest && first ? '<p>' + go(first[0], N.commas(A.rest) + ' more') + '</p>' : '') : '') + chips +
      (A.lines ? '<ol class="ans-years">' + A.lines.map(l => '<li><b class="num">' + l[0] + '</b><span>' + l[1] + '</span></li>').join('') + '</ol>' : '') +
      (A.compare ? '<p><button type="button" class="btn main" data-pair="' + A.compare.join(' ') + '">Compare them side by side</button></p>' : '') + '<p class="ans-from">' + foot + '</p></div></section>';
  }

  /* ---------- the box of facts about the page that was meant ---------- */
  const dl = rows => (rows.length ? '<dl class="facts">' + rows.map(r => '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>').join('') + '</dl>' : '');
  const strip = (a, b) => '<canvas class="fd-strip" data-a="' + a + '" data-b="' + b + '" aria-hidden="true"></canvas>';
  function facts(p) {
    const kids = N.kids(), st = i => '<a href="#s-' + i + '">' + esc(i === 'fct' ? 'Abuja' : N.places[i].n) + '</a>', rows = [], put = (k, v) => { if (v) rows.push([k, v]); };
    const many = (l, one, more) => [l.length > 1 ? more : one, l];
    if (p.p) {
      const q = p.p, age = q.b && !q.d ? N.age(q.b, 'now') : null, end = N.age(q.b, q.d), top = N.headline(q).t, terms = [top].concat(q.t.filter(t => t !== top)).slice(0, kids ? 2 : 4), party = [...new Set(q.t.flatMap(t => (t.y || '').replace(/ from [A-Z][a-z]+ \d+/, '').split(/, (?:later )?/)).filter(y => y && y !== 'Military'))], home = [...new Set(q.t.map(t => t.s).filter(s => s && N.places[s]))];
      put('Born', q.b && N.fmt(q.b) + (age && age < 100 ? ' (age ' + age + ')' : '') + (q.bp ? ', ' + esc(q.bp) : '')); if (!q.b) put('Born in', q.bp && esc(q.bp));
      put('Died', q.d && N.fmt(q.d) + (end ? ' (age ' + end + ')' : '') + (q.dp ? ', ' + esc(q.dp) : ''));
      put(...many(party.slice(0, 3).map(y => esc(N.partyNames[y] || y)), 'Party', 'Parties').map((x, i) => (i ? x.join('<br>') : x))); put(...many(home.slice(0, 4).map(st), 'State', 'States').map((x, i) => (i ? x.join(', ') : x)));
      put(terms.length > 1 ? 'Offices' : 'Office', terms.map(t => esc(t.l) + ((t.a || t.b) ? ', <span class="num">' + N.span(t.a, t.b) + '</span>' : '')).join('<br>') + (q.t.length > terms.length ? '<br><span class="soft">and ' + (q.t.length - terms.length) + ' more</span>' : ''));
      return { rows, links: '<a class="btn lite" href="#star-' + q.i + '">In the galaxy</a>' };
    }
    if (/^s-/.test(p.id)) {
      const s = N.places[p.id.slice(2)], now = s.state && s.i !== 'fct' && (N.posts['gov:' + s.i] || []).find(t => t.b === 'now'), nat = N.nat && s.state ? N.nat.p.filter(x => x.s.includes(s.i)).length : 0;
      put('Governor', now && '<a href="#p-' + now.p + '">' + esc(N.byId[now.p].n.replace(/ \(.*\)/, '')) + '</a>'); if (s.i !== 'fct') put('Capital', esc(s.c)); else put('Minister', N.capital().filter(t => t.b === 'now').map(N.linkTo).join('')); put('Largest town', s.big !== s.c && esc(s.big || '')); put('Zone', s.z); put(s.state ? 'Created' : 'From', N.fmt(s.a)); put('Until', s.b && s.b !== 'now' && N.fmt(s.b)); put('Made from', esc(s.f || ''));
      put('Local governments', s.lg && s.lg.length ? String(s.lg.length) : ''); put('Ethnic groups', nat ? nat + ' listed' : ''); return { rows, links: '<a class="btn lite" href="#b-' + (s.state ? s.i + '.' + N.slug(s.lg[0]) : String(Math.floor(N.num(s.a)))) + '">Its borders</a>' };
    }
    if (/^b-/.test(p.id)) { const s = N.places[p.id.slice(2).split('.')[0]]; put('State', st(s.i)); put('Zone', s.z); return { rows, open: 'What it has been part of' }; }
    if (p.nat) { const n = p.nat, f = N.nat.t[N.nat.way(n)[0]][1]; put(n.s.length > 1 ? 'States' : 'State', n.s.slice(0, 8).map(st).join(', ') + (n.s.length > 8 ? ' and ' + (n.s.length - 8) + ' more' : '')); put('Language', esc(n.l)); put('Family', esc(f)); put('Also called', esc((n.o || []).slice(0, 6).join(', '))); return { rows, links: '<a class="btn lite" href="#peoples-' + n.i + '">In the language tree</a>' }; }
    if (/^case-/.test(p.id)) { const c = N.world.cases.find(x => 'case-' + x.i === p.id); put('When', esc(c.w)); put('Named', c.p.map(i => '<a href="#p-' + i + '">' + esc(N.byId[i].n.replace(/ \(.*\)/, '')) + '</a>').join(', ')); put('Money', esc(c.m)); put('How it ended', esc(N.caseKind(c.y))); put('Where it stands', esc(c.o)); return { rows, note: c.y === 'accused' || c.y === 'trial' ? 'This is an accusation. No court has found anybody guilty of it.' : '' }; }
    if (/^sector-/.test(p.id)) { N.world.sect.find(x => 'sector-' + x[0] === p.id)[5].forEach(f => put(f[0], esc(f[1]))); return { rows, open: 'Read the article' }; }
    if (/^rule-/.test(p.id)) { const r = N.world.rule.find(x => 'rule-' + x[0] === p.id); put('Part of', '<a href="#governed">' + (N.kids() ? 'Who decides in Nigeria?' : 'How Nigeria is governed') + '</a>'); if (!N.kids()) put('In it', esc(r[3])); return { rows, open: 'What the law says, and what happens' }; }
    if (/^paper-/.test(p.id)) { const c = N.world.npe.find(x => 'paper-' + x.i === p.id), w = N.world.npp.find(x => x.i === c.p); put('Day', N.fmt(c.d)); put('Paper', esc(w.n)); put('Whose paper', N.rich(N.kids() ? w.k : w.s)); return { rows, note: 'What the page says is the word of the paper. What followed stands beside it.' }; }
    if (/^coup-/.test(p.id)) { const c = N.world.coups.find(x => 'coup-' + x.i === p.id); put('Day', esc(c.w)); put('Against', N.rich(c.fa)); put(c.y === 'plot' ? 'Accused' : 'By', N.rich(c.fb)); put('Deaths', N.rich(c.fd)); put(c.y === 'plot' ? 'What came of it' : 'How it ended', N.rich(c.fo)); return { rows, note: c.y === 'plot' ? 'This is an accusation. Whether there was a plot is not proven.' : '' }; }
    if (p.star) {
      const n = p.star, other = e => (e.a === n ? e.b : e.a), near = n.e.slice().sort((a, b) => (a.auto ? 1 : 0) - (b.auto ? 1 : 0) || other(b).e.length - other(a).e.length).map(other).filter((x, i, l) => l.indexOf(x) === i).slice(0, 6);
      put('Kind', esc(N.cats[n.c].n)); put('When', esc(N.when(n.w) || '')); put('Connections', String(n.e.length));
      return { rows, chips: near.map(x => [x.own || !x.p ? 'star-' + x.i : 'p-' + x.p.i, x.n]), chipsTitle: 'Connected with' };
    }
    const e = /^e-/.test(p.id) && N.eras[p.id.slice(2)], g = /^g-[^#]+$/.test(p.id) && N.world.govs.find(x => 'g-' + x.i === p.id), span = e || g;
    if (span) {
      const a = N.num(span.a), b = span.b === 'now' ? N.num('now') : N.num(span.b), led = [...new Set(N.rulers().filter(r => r.B > a + 0.02 && r.A < b - 0.02).map(r => r.p))];
      put('From', N.fmt(span.a)); put('Until', span.b === 'now' || N.num(span.b) > N.num('now') ? e ? 'present' : 'today' : N.fmt(span.b)); put('Led by', led.length > 7 ? led.length + ' people' : led.map(x => '<a href="#p-' + x.i + '">' + esc(x.n) + '</a>').join('<br>')); return { rows, pic: strip(a, b), legend: led };
    }
    if (p.day) { const v = p.ev && N.world.events.find(x => x.d === p.ev), l = v && v.p ? v.p.map(i => N.byId[i]).filter(Boolean) : []; put('Day', N.fmt(p.day)); put(l.length > 1 ? 'People' : 'Person', l.map(x => '<a href="#p-' + x.i + '">' + esc(x.n) + '</a>').join('<br>')); return { rows }; }
    if (/^o-/.test(p.id)) { const o = N.offices[p.id.slice(2)], now = o.t.filter(t => t.b === 'now'); put('Now', now.slice(0, 3).map(t => '<a href="#p-' + t.p + '">' + esc(N.byId[t.p].n) + '</a>').join('<br>')); put('People', String(new Set(o.t.map(t => t.p)).size) + ' in the list'); return { rows, open: 'See everyone who held it' }; }
    return { rows };
  }
  /** the page that somebody means who types its name and no more, or asks who or what it is */
  function meant(text, R, A) {
    const I = F.index(), id = x => (x ? I.at[x] : null);
    if (A && !A.quote && A.people.length === 1) return id('p-' + A.people[0].i);
    if (A && A.star) return id('star-' + A.star.i);
    if (A && A.quote) return /^(p|s|n|star|coup|e)-/.test(A.page.id) ? A.page : null;
    if (A) return null;
    const page = r => { const v = r.v; return !v ? null : r.t === 'P' ? id(v.p ? 'p-' + v.p.i : v.star ? 'star-' + v.star.i : '') : r.t === 'S' ? id('s-' + v.i) : r.t === 'G' ? id('n-' + v.i) : r.t === 'X' ? id('star-' + v.i) : r.t === 'V' ? v : r.t === 'W' ? id('w-' + N.slug(v.w)) : null; };
    const near = R.hits.slice(0, 3).map(h => h.p), said = N.ask.read(text).map(Q => Q.list.filter(r => !/^(who|what|led|ng|list|mean)$/.test(r.t))).filter(l => l.length === 1).map(l => page(l[0])).filter(Boolean);
    const exact = near.find(p => said.includes(p)) || (near[0] && near[0].names.some(n => n === R.q.all.join(' ') || n === R.q.words.join(' ')) ? near[0] : null);
    /* "map" means the maps, although a people is called so too */
    if (R.hits[0] && R.hits[0].wide && exact !== R.hits[0].p) return null;
    return exact && !/^(rep|step)-/.test(exact.id) ? exact : null;
  }
  function box(p, keys, kids) {
    const f = facts(p), first = F.extract({ p, t: -1, words: p.name.split(' ') }, new Set(), kids ? 260 : 340), pic = f.pic || sign(p, true), wide = !f.pic && !!(p.p || p.pic);
    return '<section class="know"><div class="know-top' + (wide ? '' : ' plain') + (p.pic ? ' still' : '') + '"><a class="know-pic" href="#' + p.go + '"' + order(p.ev, p.word) + ' tabindex="-1" aria-hidden="true">' + pic + '</a><div><h2>' + go(p.go, esc(p.n), p.ev, p.word) + '</h2><p class="role">' + esc(p.s) + '</p></div></div>' +
      (first.text ? '<p class="know-tx">' + first.html + '</p>' : '') + (f.note ? '<p class="know-tx"><b>' + esc(f.note) + '</b></p>' : '') + dl(f.rows) + (f.legend ? N.colours([...new Set(f.legend.map(x => N.kindOf(x)))], 'Who ruled:') : '') +
      (f.chips && f.chips.length ? '<h3>' + f.chipsTitle + '</h3><ul class="chips">' + f.chips.map(c => '<li>' + go(c[0], esc(c[1])) + '</li>').join('') + '</ul>' : '') +
      '<p class="know-go"><a class="btn main" href="#' + p.go + '"' + order(p.ev, p.word) + '>' + (f.open || 'Open the page') + '</a>' + (f.links || '') + (f.rows.length > 3 ? '<button type="button" class="btn lite know-more" aria-expanded="false">More facts</button>' : '') + '</p></section>';
  }

  /* ---------- the page of results ---------- */
  const TABS = [['all', 'All'], ['people', 'People'], ['peoples', 'Ethnic groups'], ['places', 'Places'], ['history', 'History'], ['government', 'Governments'], ['economy', 'Industries'], ['galaxy', 'Galaxy'], ['tours', 'Tours'], ['words', 'Words'], ['pages', 'Other pages'], ['photos', 'Photos']];
  const pictured = p => !!(p.p && p.p.ph) || (p.pic && !p.up), within = function (p, era) { const e = N.eras[era], b = e.b === 'now' ? 1e4 : N.num(e.b); return p.A != null && p.A < b && (p.B == null ? p.A : p.B) > N.num(e.a); };
  const title = p => (p.p ? N.nice(p.p) : esc(p.n));

  N.pages.find = function (el, arg) {
    const q = arg ? decode(arg) : { text: '' }; if (!q.text) return front(el);
    const kids = N.kids(), memo = N.memo, at = 'find-' + arg, text = memo.text || typed.get(at) || q.text, bar = $('#q'), STEP = 10;
    const seen = memo.seen;
    let alive = true, tab = TABS.some(t => t[0] === q.tab) ? q.tab : 'all', era = N.eras[q.era] ? q.era : '', R = null, A = null, M = null, groups = [], shown = 0, ms = 0, part = false, ask2 = [];
    memo.text = text; bar.value = text;
    el.innerHTML = '<div class="wrap page fd"><h1>' + (kids ? 'What we found for' : 'Results for') + ' <span>“' + esc(text.replace(/^["“](.*)["”]$/, '$1')) + '”</span></h1><p class="fd-fix" hidden></p><nav class="fd-tabs" aria-label="Kinds of pages" hidden></nav><div class="fd-body"><div class="fd-bar"><h2 id="fdw" hidden>Pick a time</h2><div class="fd-who" hidden>' + N.colours(['B', 'C', 'M'], 'Who ruled:') + '</div><div class="fd-cloth" role="group" aria-labelledby="fdw" hidden></div><div class="fd-line"><p class="fd-count" role="status">Searching the encyclopedia.</p><button type="button" class="btn lite" data-era="" hidden>Show all years</button></div><p class="fd-hint" hidden>' + (kids ? 'A long fringe means many pages about that time.' : 'The longer the fringe, the more pages speak of that time.') + '</p></div><aside class="fd-side" aria-label="Facts"></aside><div class="fd-main"></div></div></div>';
    const box$ = s => $(s, el), main = box$('.fd-main'), side = box$('.fd-side'), counted = box$('.fd-count');

    function look() {
      const t = performance.now(); R = F.run(text); A = N.ask(text) || (R.fixed ? N.ask(R.fixed) : null); M = meant(R.fixed || text, R, A); if (!A && M && M.word) { A = N.ask('What does ' + M.n + ' mean?'); M = null; }
      /* the pages on which the answer stands lead the list */
      const I = F.index(), idOf = (go, ev, word) => (ev ? 't-' + ev : word ? 'w-' + N.slug(word) : go), first = (A ? [A.page && A.page.id].concat(A.people.slice(0, 3).map(x => 'p-' + x.i), A.from.map(f => idOf(f[0], f[2], f[0] === 'words' ? A.word : ''))) : []).concat(M && M.id).filter((x, i, l) => x && I.at[x] && l.indexOf(x) === i).map(x => I.at[x]);
      if (first.length) R.hits = first.map(p => R.hits.find(h => h.p === p) || { p, s: 0, t: -1, miss: [], share: 1, words: R.q.words }).concat(R.hits.filter(h => !first.includes(h.p)));
      ms = performance.now() - t; part = !F.full(); if (!part) warm = lvl();
      const on = M ? M.id : A && A.page ? A.page.id : A && A.from[0] ? A.from[0][0] : ''; ask2 = (on ? N.ask.on(on, text, 5) : []); if (ask2.length < 4) N.ask.next(text.replace(/[?]/g, ''), 5).forEach(x => { if (ask2.length < 5 && !ask2.includes(x) && F.norm(x) !== F.norm(text)) ask2.push(x); });
    }
    const pool = (t, e) => R.hits.filter(h => (t === 'all' || (t === 'photos' ? pictured(h.p) : h.p.k === t)) && (!e || within(h.p, e)));
    const size = (t, e) => (t === 'photos' ? pool(t, e).length : F.group(pool(t, e)).length);

    /** one result: its picture, its name, what it is, and the piece of text in which the words were found */
    function row(g, n) {
      const h = g.h, p = h.p, x = F.extract(h, R.keys, innerWidth < 700 ? 150 : 215), more = g.more.filter((m, i, l) => l.findIndex(y => y.p.go === m.p.go && y.p.n === m.p.n) === i && !(m.p.go === p.go && m.p.n === p.n));
      const link = (hit, k, inner) => '<a href="#' + hit.p.go + '" data-hit="' + n + (k == null ? '' : '.' + k) + '"' + order(hit.p.ev, hit.p.word) + '>' + inner + '</a>', sub = (m, k) => '<li>' + link(m, g.more.indexOf(m), esc(m.p.n)) + ' <span>' + esc(m.p.s) + '</span></li>';
      if (!n) el.firstChild.classList.toggle('has-same', p === M);
      return '<li class="res' + (M && p === M && !more.length ? ' same' : '') + '"><a class="res-pic" href="#' + p.go + '" data-hit="' + n + '"' + order(p.ev, p.word) + ' tabindex="-1" aria-hidden="true">' + sign(p) + '</a><div><h2>' + link(h, null, title(p)) + '</h2><p class="res-at">' + esc(p.s) + '</p>' + (x.html ? '<p class="res-tx">' + x.html + '</p>' : '') +
        (h.miss && h.miss.length && h.miss.length < R.q.words.length && (!A || A.quote) ? '<p class="res-miss">Without: ' + h.miss.map(w => '<s>' + esc(w) + '</s>').join(' ') + '</p>' : '') +
        (more.length ? '<ul class="res-more">' + more.slice(0, more.length > 4 ? 3 : 4).map(sub).join('') + '</ul>' + (more.length > 4 ? '<details><summary>' + (more.length - 3) + ' more like this</summary><ul class="res-more">' + more.slice(3, 40).map(sub).join('') + '</ul></details>' : '') : '') + '</div></li>';
    }
    const asks = () => (ask2.length ? '<section class="fd-asks"><h2>' + (kids ? 'Ask this next' : 'Questions to ask next') + '</h2><ul>' + ask2.map(x => '<li>' + ask(x, LENS + '<span>' + esc(x) + '</span>') + '</li>').join('') + '</ul></section>' : '');
    const photo = h => { const p = h.p; return '<li><a href="#' + p.go + '">' + (p.p ? N.face(p.p, true).replace('<img ', '<img loading="lazy" ') : sign(p)) + '<b>' + title(p) + '</b><small>' + esc(p.s) + '</small></a></li>'; };

    function nothing() {
      const near = N.search(text).filter(x => x.p || x.go !== 'find').slice(0, 6), only = (tab !== 'all' || era) && R.hits.length;
      if (only) return '<p>Nothing here with this filter. <a href="#' + address(text) + '" data-tab="all" data-era="">Show all ' + N.commas(size('all', '')) + ' results</a></p>';
      return '<div class="fd-none"><p>' + (kids ? 'Nothing in this encyclopedia fits these words. Check the spelling, or type a name or a place.' : 'No page of this encyclopedia has these words. Check the spelling, or try fewer words, a name or a place. The search looks only in +234pedia, not on the web.') + '</p>' + (near.length ? '<h2>Names that come close</h2><ul class="chips">' + near.map(x => '<li>' + go(x.go, esc(x.n), x.ev, x.word) + '</li>').join('') + '</ul>' : '') + '<h2>Questions it can answer</h2>' + '<ul class="fd-ready">' + TRIES(kids).map(x => '<li>' + ask(x) + '</li>').join('') + '</ul></div>';
    }
    /** the periods as one cloth. The fringe of each piece is longer the more results speak of that time */
    function when() {
      const w = box$('.fd-cloth'), all = N.world.eras.map(e => size(tab, e.i)), top = Math.max(...all), dated = pool(tab, '').filter(h => h.p.A != null && !h.p.nat).length, off = !era && (dated < 6 || all.filter(Boolean).length < 2);
      ['#fdw', '.fd-who', '.fd-cloth', '.fd-hint'].forEach(x => { box$(x).hidden = off; }); box$('.fd-line .btn').hidden = !era; box$('.fd-bar').classList.toggle('has-era', !!era); box$('.fd-bar').classList.toggle('bare', off); if (off) { w.innerHTML = ''; return; }
      w.innerHTML = N.world.eras.map((e, i) => '<button type="button" data-era="' + e.i + '" aria-pressed="' + (era === e.i) + '"' + (all[i] ? '' : ' disabled') + ' aria-label="' + esc(e.t + ', ' + N.years(e) + ', ' + N.commas(all[i]) + (all[i] === 1 ? ' result' : ' results')) + '" title="' + esc(e.t) + '"><canvas class="fd-piece"></canvas><canvas class="fd-fringe" style="height:' + (all[i] ? Math.round(6 + 26 * Math.sqrt(all[i] / top)) : 2) + 'px"></canvas><span class="num">' + N.year(e.a) + '</span><small class="num">' + N.commas(all[i]) + '</small></button>').join('');
      $$('button', w).forEach(function (b, i) {
        const e = N.world.eras[i], a = N.num(e.a), z = e.b === 'now' ? N.num('now') : Math.min(N.num('now'), N.num(e.b)), R2 = N.rulers().filter(r => r.B > a + 0.01 && r.A < z - 0.01), c = $('.fd-piece', b), f = $('.fd-fringe', b);
        N.weaveLater(c, () => { const s = N.stripsOf(R2, a, z, c.clientWidth).map(x => ({ ...x, shape: '' })); N.paint(c, s, 1); if (all[i]) N.fringe(f, s); });
      });
    }
    function tabs() {
      const t = box$('.fd-tabs'), n = TABS.map(x => size(x[0], era)); t.hidden = !R.hits.length;
      t.innerHTML = TABS.map((x, i) => (n[i] || x[0] === tab || x[0] === 'all' ? '<a href="#' + address(text, x[0], era) + '" data-tab="' + x[0] + '"' + (x[0] === tab ? ' aria-current="true"' : '') + '>' + x[1] + ' <span class="num">' + N.commas(n[i]) + '</span></a>' : '')).join('');
      const on = $('[aria-current]', t); if (on && t.scrollWidth > t.clientWidth) t.scrollLeft = on.offsetLeft - 40;
    }
    /** adds the next results to the list */
    function more(first) {
      const list = $('.res-list, .fd-photos', main), from = shown, to = first ? Math.max(STEP, memo.n || 0) : shown + STEP * (tab === 'photos' ? 3 : 1), l = groups.slice(from, to); shown = from + l.length; memo.n = shown;
      list.insertAdjacentHTML('beforeend', l.map((g, i) => (tab === 'photos' ? photo(g.h) : row(g, from + i))).join(''));
      const b = $('.fd-more', main); if (b) b.hidden = shown >= groups.length; draw(list);
      if (!first) { const a = list.children[from]; if (a) $('a:not([tabindex])', a).focus({ preventScroll: true }); }
    }
    function show() {
      const plain = tab === 'all' && !era, fix = box$('.fd-fix'), all = tab === 'photos' ? pool(tab, era).map(h => ({ h, more: [] })) : F.group(pool(tab, era)), n = all.length; shown = 0;
      /* a page whose passage stands on top is not told a second time */
      const told = plain && A && (A.quote ? A.page : A.word && !A.rows.length && F.index().at['w-' + N.slug(A.word)]); groups = told ? all.filter(g => g.h.p !== told || g.more.length) : all;
      fix.hidden = !R.fixed; if (R.fixed) {
        const was = R.wrong.map(x => '“' + esc(x) + '”'), old = R.q.all.map(x => (F.norm(text).split(' ').includes(x) ? esc(x) : '<b>' + esc(x) + '</b>')).join(' ');
        fix.innerHTML = kids ? 'We did not find ' + N.list(was) + '. This is what we found for ' + old + '.' : N.list(was) + (was.length > 1 ? ' are' : ' is') + ' not in the encyclopedia. These are the results for ' + old + '.';
      }
      tabs(); when();
      const sec = Math.max(0.01, Math.round(ms / 10) / 100);
      counted.textContent = !n ? (kids ? 'Nothing found' : 'No results') : N.commas(n) + (n === 1 ? ' result' : ' results') + (era ? ' for ' + N.years(N.eras[era]) : '') + (kids || seen || era ? '' : ' in ' + sec.toFixed(2) + ' seconds') + (part ? '. Some longer texts are still on their way.' : R.thin && n && !A ? '. No page has all of these words, so these have most of them.' : '');
      const top = plain && A ? card(A) : '', know = plain && M ? box(M, R.keys, kids) : '';
      side.innerHTML = know; el.firstChild.classList.toggle('has-answer', !!top); el.firstChild.classList.toggle('has-know', !!know);
      main.innerHTML = top + (groups.length ? (tab === 'photos' ? '<ul class="fd-photos"></ul>' : '<ol class="res-list"></ol>') + '<button type="button" class="btn fd-more" hidden>Show more results</button>' : top ? '' : nothing()) + (plain ? asks() : '');
      if (groups.length) more(true);
      if (tab === 'photos' && n) main.insertAdjacentHTML('beforeend', '<p class="soft small">Who made a photo, and under which licence, is told on the page that it leads to.</p>');
      draw(main); draw(side);
      $$('.fd-strip', side).forEach(c => N.weaveLater(c, () => { const a = +c.dataset.a, b = +c.dataset.b; N.paint(c, N.stripsOf(N.rulers().filter(r => r.B > a + 0.01 && r.A < b - 0.01), a, b, c.clientWidth), 1); }));
      if (n && plain && ask2.length && shown > 4) { const l = $('.res-list', main), s = $('.fd-asks', main); if (l && s) { const li = document.createElement('li'); li.className = 'fd-between'; li.append(s); l.insertBefore(li, l.children[4]); } }
    }
    /** a filter is no step of its own: Back leads to the page before the search */
    function turn(t, e) { tab = t; era = e; memo.n = 0; N.moved(address(text, tab, era)); show(); }

    /* the listener goes with the page: #main itself stays when another page comes */
    el.firstElementChild.addEventListener('click', function (e) {
      const a = e.target.closest('a, button'); if (!a || !plainClick(e)) return;
      if (a.dataset.tab) { e.preventDefault(); turn(a.dataset.tab, a.dataset.era === '' ? '' : era); const c = box$('.fd-tabs [aria-current]'); if (c) c.focus({ preventScroll: true }); return; }
      if (a.tagName === 'BUTTON' && a.dataset.era !== undefined) { const id = a.dataset.era; turn(tab, id === era ? '' : id); const b = box$('.fd-cloth [data-era="' + (id || 'x') + '"]') || box$('.fd-cloth button:not(:disabled)'); if (b) b.focus({ preventScroll: true }); return; }
      if (a.classList.contains('fd-more')) { more(); return; }
      if (a.classList.contains('know-more')) { const on = a.closest('.know').classList.toggle('open'); a.setAttribute('aria-expanded', on); a.textContent = on ? 'Fewer facts' : 'More facts'; return; }
      if (a.dataset.pair) { N.state.compare = a.dataset.pair.split(' '); N.go('compare'); return; }
      if (a.classList.contains('fd-again')) { start(); return; }
      if (a.dataset.ev) N.state.event = a.dataset.ev;
      if (a.dataset.w) N.state.word = a.dataset.w;
      /* where on the page the reader wants to go: to the passage that the result showed */
      let p = null, tx = '';
      if (a.dataset.hit) { const [n, k] = a.dataset.hit.split('.').map(Number), g = groups[n], h = k == null ? g.h : g.more[k]; p = h.p; tx = F.extract(h, R.keys, 215).text; }
      else if (a.closest('.ans') && A && A.quote && A.page) { p = A.page; tx = N.bare(A.quote.replace(/^<b>.*?<\/b> /, '').replace(/<\/?mark>/g, '')).replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&'); }
      if (p && a.getAttribute('href') === '#' + p.go) N.state.seek = { go: p.go, text: tx, keys: [...R.keys] };
    });

    function start() {
      /* on a slow line the first results come before the longer texts are there */
      const early = setTimeout(() => { if (alive) { look(); show(); } }, 1500);
      warmUp(true).then(function () {
        clearTimeout(early); if (!alive) return; look(); show();
        if (part) { counted.innerHTML = esc(counted.textContent.replace('Some longer texts are still on their way.', 'Some longer texts did not load, so results may be missing.')) + ' <button type="button" class="btn lite fd-again">Try again</button>'; }
      });
    }
    /* a page to which the reader comes back is drawn at once, so that its place can be found again */
    if (F.full()) { look(); show(); } else start();
    return function () { alive = false; if (bar.value === text) bar.value = ''; };
  };

  /* ---------- the page of the search itself ---------- */
  const ASKS = [
    ['People', ['How old is Yakubu Gowon?', 'Where was Nnamdi Azikiwe born?', 'How did Sani Abacha die?', 'What did critics say about Muhammadu Buhari?']],
    ['Offices', ['Who was president in 1983?', 'Who is the governor of Kano?', 'Who was the longest serving minister of finance?', 'Who was the first woman governor?']],
    ['History', ['Why did the civil war start?', 'How many coups were there in Nigeria?', 'What happened in 1966?', 'When did Nigeria become independent?']],
    ['Government', ['How does a bill become a law?', 'What is the exclusive list?', 'How can a president be impeached?', 'Which court is the highest?']],
    ['Places and peoples', ['When was Rivers State created?', 'Which ethnic groups live in Plateau?', 'Where do the Tiv live?', 'What is the capital of Nigeria?']]
  ];
  function front(el) {
    const kids = N.kids(), old = recent();
    el.innerHTML = '<div class="wrap page fd fd-front"><h1>' + (kids ? 'What are you looking for?' : 'Search the encyclopedia') + '</h1><form class="big-find" role="search" autocomplete="off"><label class="vh" for="q3">Search the encyclopedia</label><input id="q3" type="search" placeholder="Name or question" role="combobox" aria-expanded="false" aria-autocomplete="list"><button class="btn main">Search</button><div id="hits3" class="hits" hidden></div></form>' +
      '<p class="fd-says">' + (kids ? 'It looks through every page of this encyclopedia. It does not look on the internet.' : 'It reads every page of +234pedia: ' + N.commas(N.people.length) + ' people, 610 ethnic groups, all chapters, tours, governments and the galaxy. It does not search the web. It works on your own device, and the encyclopedia sends what you type to nobody.') + '</p>' +
      (old.length ? '<section class="fd-old"><h2>Your last searches</h2><ul class="chips">' + old.map(x => '<li>' + ask(x) + '</li>').join('') + '</ul><p><button type="button" class="btn lite fd-clear">Clear them</button></p></section>' : '') +
      '<h2>Questions it can answer</h2><div class="fd-kinds">' + ASKS.map(g => '<section><h3>' + g[0] + '</h3><ul>' + g[1].slice(0, kids ? 3 : 4).map(x => '<li>' + ask(x) + '</li>').join('') + '</ul></section>').join('') + '</div>' +
      (kids ? '' : '<h2>To find exactly what you mean</h2><dl class="fd-tips"><dt>Words side by side</dt><dd>Put them in quotation marks: ' + ask('"Aburi accord"', '“Aburi accord”') + '</dd><dt>Leave a word out</dt><dd>Put a minus in front of it: ' + ask('Lagos governor -military', 'Lagos governor -military') + '</dd><dt>From any page</dt><dd>Press the key / to jump to the search box.</dd></dl>') + '</div>';
    N.searchBox($('#q3', el), $('#hits3', el), null, true);
    const c = $('.fd-clear', el); if (c) c.addEventListener('click', () => { forget(); $('.fd-old', el).remove(); N.say('Your last searches are cleared'); $('#q3', el).focus(); });
    if (!N.memo.seen && matchMedia('(hover: hover)').matches) $('#q3', el).focus({ preventScroll: true });
  }

  /* ---------- to the passage ---------- */
  /* only letters and figures count, because a line of figures stands on its page without the marks that the result had */
  const flat = s => String(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ''), ranges = 'highlights' in (window.CSS || {}) && window.Highlight;
  let hunt = 0;
  /** looks on the new page for the passage that a result showed, opens the part that holds it, brings it into view and marks the words */
  N.sought = function (s) {
    const mine = ++hunt, t0 = performance.now(), page = $('#main'); if (ranges) CSS.highlights.delete('sought'); if (!s) return;
    const keys = new Set(s.keys), want = flat(s.text || '').slice(0, 46); let moved = false;
    const stop = () => { if (performance.now() - t0 > 250) moved = true; }, kinds = ['wheel', 'touchstart', 'pointerdown', 'keydown']; kinds.forEach(k => addEventListener(k, stop, { passive: true, capture: true }));
    const end = () => kinds.forEach(k => removeEventListener(k, stop, { capture: true }));
    const blocks = () => $$('p, li, dd, td, blockquote, figcaption, h2, h3, summary', page).filter(b => !b.closest('.crumb, .chips, nav, form'));
    const place = function () { const l = want.length > 12 ? blocks().filter(b => flat(b.textContent).includes(want)) : []; return l.find(b => !l.some(x => x !== b && b.contains(x))); };
    const found = function (b) { const words = [], walk = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); for (let n = walk.nextNode(); n; n = walk.nextNode()) F.spots(n.data, keys).forEach(x => { const r = new Range(); r.setStart(n, x[0]); r.setEnd(n, x[1]); words.push(r); }); return words; };
    function mark(b) {
      for (let d = b.closest('details:not([open])'); d; d = d.parentElement.closest('details:not([open])')) d.open = true;
      const words = found(b); if (ranges && words.length) CSS.highlights.set('sought', new Highlight(...words)); else b.classList.add('sought');
      const y = (words[0] || b).getBoundingClientRect().top, head = parseFloat(getComputedStyle(root).scrollPaddingTop) || 100;
      if (!moved && (y < head || y > innerHeight * 0.72)) scrollTo(0, Math.max(0, scrollY + b.getBoundingClientRect().top - head - 20));
    }
    (function look() {
      if (mine !== hunt || moved) { end(); return; }
      const b = place(); if (b) { mark(b); end(); return; }
      if (performance.now() - t0 < 6000) { setTimeout(look, 120); return; }
      /* the passage does not stand on this page as it was shown: the words are marked wherever they are, and nothing moves */
      const words = ranges ? blocks().flatMap(b => (b.querySelector('p, li, dd, td') ? [] : found(b))) : []; if (words.length) CSS.highlights.set('sought', new Highlight(...words.slice(0, 200)));
      end();
    })();
  };
})();
