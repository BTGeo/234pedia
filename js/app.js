/* The frame around the pages: routes, search, reading level, pop-ups and the notebook store. */
(function () {
  'use strict';
  const N = window.Nigeriana, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const root = document.documentElement, main = $('#main');
  N.$ = $; N.$$ = $$;

  /* ---------- what the page remembers ---------- */
  const KEY = 'nigeriana';
  const store = (function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
  N.store = store;
  N.keep = function () { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* private browsing: the notebook lasts as long as the page */ } };
  N.state = {};
  N.kids = () => root.classList.contains('kids');

  const NAV = [
    ['history', 'History', 'From 1914 to the Biafran war: 43 chapters with 337 events, a map of the war and who was who'],
    ['people', 'People', 'Everyone in the list, from governors sent by Britain to senators of today'],
    ['states', 'States', 'The map of Nigeria, with a slider from 1914 to today, and an entry for each state'],
    ['peoples', 'Ethnic groups', 'The peoples of Nigeria in a tree of their languages, and a page for each of them'],
    ['borders', 'Borders', 'Every change of the map since 1914, and what your own place was part of'],
    ['governments', 'Governments', 'Sixteen governments and their ministers'],
    ['assembly', 'National Assembly', 'The hall with the name of each member on a seat, and the Senates since 1960'],
    ['timeline', 'Timeline', 'What happened, from 1914 to today'],
    ['day', 'Any day', 'Pick a date and see who was in charge'],
    ['tours', 'Tours', 'Walk through places of the past, such as the groundnut pyramids of Kano, as they once were'],
    ['galaxy', 'Galaxy', 'A map of who and what holds power: people, companies, countries, religious bodies, deals and weapons, and how they are connected'],
    ['quiz', 'Quiz', 'Ten questions at a time'],
    ['words', 'Words', 'The hard words, explained']
  ];
  N.nav = NAV;
  const EXTRA = [['coups', 'Coups and plots', 'Every coup, every attempt that failed and every alleged plot since independence'], ['critics', 'What critics said', 'The people who spoke against the sixteen governments, and what happened to them'], ['journalists', 'Journalists and power', 'Dele Giwa and others who spoke against governments, and those who spoke for them'], ['compare', 'Compare two people', 'Put two careers side by side'], ['notebook', 'My notebook', 'The people and notes you saved on this device'], ['about', 'About and sources', 'Where the facts come from, what is still in doubt, and where to report a mistake']];

  /* ---------- small tools for the pages ---------- */
  let sayTimer;
  N.say = function (text) {
    const s = $('#say'); s.textContent = text; s.classList.add('show');
    clearTimeout(sayTimer); sayTimer = setTimeout(() => s.classList.remove('show'), 2600);
  };
  N.copy = function (text, done) {
    const fail = () => N.say('This browser did not allow copying. Select the text instead.');
    if (!navigator.clipboard || !navigator.clipboard.writeText) return fail();
    navigator.clipboard.writeText(text).then(() => N.say(done || 'Copied'), fail);
  };
  /** where readers can write about a mistake. The two halves are joined only here, so that programs which collect addresses do not find it whole in the file */
  const MAIL = ['tjohnx10', 'gmail.com'].join('@');
  /** the address as a link, and as a button that copies it, because a mail program does not open for every reader */
  N.mail = () => '<a class="mail" href="mailto:' + MAIL + '">' + MAIL + '</a>';
  N.mailCopy = () => '<button type="button" class="btn mail-copy">Copy the address</button>';
  document.addEventListener('click', function (e) {
    const a = e.target.closest('.mail'), h = $('h1', main);
    /* the letter starts with the name of the page that the reader has open, and with its address, because names can be alike */
    if (a) a.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('+234pedia: ' + (here === 'home' || !h ? 'home page' : h.textContent.replace(/\s+/g, ' ').trim() + ' (#' + here + ')'));
    if (e.target.closest('.mail-copy')) N.copy(MAIL, 'Address copied');
  });
  /** cloth pictures are woven only when they come into view */
  const eye = 'IntersectionObserver' in window ? new IntersectionObserver(function (list) {
    list.forEach(e => { if (e.isIntersecting) { eye.unobserve(e.target); e.target.weave(); } });
  }, { rootMargin: '300px' }) : null;
  N.weaveLater = function (canvas, fn) { canvas.weave = fn; if (eye) eye.observe(canvas); else fn(); };
  N.faces = r => $$('canvas[data-face]', r).forEach(c => N.weaveLater(c, () => N.portrait(c, N.byId[c.dataset.face])));
  N.nice = p => { const m = p.n.match(/^(.*?) (\(.*\))$/); return m ? N.esc(m[1]) + ' <span class="soft small">' + N.esc(m[2]) + '</span>' : N.esc(p.n); };
  N.role = p => { const h = N.headline(p); return h.l + (/\d/.test(h.y) ? ', ' + h.y.replace(/^in /, '').replace(/^since /, 'since ') : ''); };
  /** a face is a photo where there is one, and a cloth picture made from the name where there is none */
  N.face = (p, large) => (p.ph ? '<img class="face" src="' + N.photo(p, large) + '" alt="' + (large ? 'Photo of ' + N.esc(p.n.replace(/ \(.*\)/, '')) : '') + '" width="' + (large ? 352 : 120) + '" height="' + (large ? 440 : 150) + '"' + (large ? '' : ' loading="lazy"') + '>' : '<canvas data-face="' + p.i + '" aria-hidden="true"></canvas>');
  /** who made a photo, where it is kept and under which licence */
  N.photoBy = c => N.esc(c.a || 'author not named') + ', <a href="https://' + (c.e ? 'en.wikipedia.org' : 'commons.wikimedia.org') + '/wiki/File:' + encodeURIComponent(c.f) + '">' + (c.e ? 'Wikipedia' : 'Wikimedia Commons') + '</a>, ' + (c.u ? '<a href="' + N.esc(c.u) + '">' + N.esc(c.l) + '</a>' : N.esc(c.l)) + '.';
  N.folk = list => '<ul class="folk">' + list.map(p => '<li><a href="#p-' + p.i + '">' + N.face(p) + '<span><b>' + N.nice(p) + '</b><small>' + N.esc(N.role(p)) + '</small></span></a></li>').join('') + '</ul>';
  N.chips = list => '<ul class="chips">' + list.map(p => '<li><a href="#p-' + p.i + '">' + N.esc(p.n.replace(/ \(.*\)/, '')) + '</a></li>').join('') + '</ul>';
  N.paras = list => list.map(s => '<p>' + N.rich(s) + '</p>').join('');
  N.kindName = { B: 'British rule', C: 'Civilian rule', M: 'Military rule' };
  /** the colour of a term: leaders, governors and their deputies have their own; for ministers and the National Assembly it is who ruled Nigeria at the time */
  N.byTime = t => /^(min|sen|speaker|depsen|depspk|cds|army|navy|air|police)/.test(t.o);
  N.kindOfTerm = t => (t.o === 'colgov' || t.o === 'colreg' ? 'B' : t.y === 'Military' ? 'M' : N.byTime(t) && (t.A || t.B) ? N.rule(((t.A || t.B) + (t.B || t.A)) / 2) : 'C');

  /* ---------- search ---------- */
  const SAME = [[/\b(muhammadu|muhammed|muhammad|mohammad|mohammadu|mohamed|mohamad|muhamed|mohd)\b/g, 'mohammed'], [/\b(abubaker|abubarkar)\b/g, 'abubakar'], [/\b(yar adua)\b/g, 'yaradua'], [/\babdul (?=[a-z])/g, 'abdul']];
  const norm = s => SAME.reduce((x, r) => x.replace(r[0], r[1]), N.plain(s));
  /** how many of the two files that come later are there: the galaxy and the ethnic groups */
  const files = () => (N.graphNow() ? 1 : 0) + (N.nat ? 2 : 0);
  let shelf;
  function catalogue() {
    if (shelf && shelf.full === files()) return shelf;
    shelf = N.people.map(p => ({ go: 'p-' + p.i, n: p.n, s: N.role(p), k: norm(p.n + ' ' + (p.al || '')), r: p.r, p }));
    const add = (go, n, s, r, more) => shelf.push({ go, n, s, k: norm(n + ' ' + (more || '')), r, g: s[0] });
    N.world.states.forEach(s => add('s-' + s.i, s.n + (s.i === 'fct' ? '' : ' State'), s.i === 'fct' ? 'Territory of the capital' : 'State, capital ' + s.c, 1, s.c + ' ' + s.big + (s.i === 'fct' ? ' Federal Capital Territory Abuja' : '')));
    N.world.states.forEach(s => s.lg.forEach(l => add('b-' + s.i + '.' + N.slug(l), l, s.i === 'fct' ? 'Area council in Abuja' : 'Local government area in ' + s.n + ' State', 12)));
    NAV.forEach(x => add(x[0], x[1], x[2], 6, x[0] === 'borders' ? 'map maps border provinces regions states formed created' : x[0] === 'states' ? 'map maps slider nigeria zones' : x[0] === 'history' ? 'biafra war civil independence colonial coup' : x[0] === 'tours' ? 'virtual tour 3d walk model visit' : x[0] === 'peoples' ? 'tribe tribes people peoples language languages family tree nations' : ''));
    EXTRA.filter(x => x[0] === 'about').forEach(x => add(x[0], x[1], x[2], 6, 'contact email mail address write report mistake mistakes error wrong correct correction licence copyright'));
    N.themes.forEach((t, i) => shelf.push({ go: 'galaxy-' + t.i, n: t.n, s: 'Theme in the galaxy', k: norm(t.n + ' ' + t.w), r: 1, g: 'G', m: N.themeMark(i) }));
    N.tours.filter(t => t.ready).forEach(t => add('tour-' + t.i, t.t, 'Virtual tour, ' + t.p + ', ' + t.w, 2, t.p + ' ' + t.find));
    N.world.former.forEach(s => add('s-' + s.i, s.n, 'Former region or state, ' + N.year(s.a) + ' to ' + N.year(s.b), 5));
    N.world.govs.forEach(g => add('g-' + g.i, g.t, 'Government, ' + N.span(g.a, g.b), 4));
    N.world.asms.forEach(g => add('a-' + g.i, g.t + (g.i.length > 2 ? ' Senate' : ''), 'National Assembly, ' + N.span(g.a, g.b), 5));
    Object.values(N.world.journ).forEach(l => l.forEach(c => add('j-' + c.i, c.t, 'Journalist, ' + c.o, 3, c.o + ' journalist journalists press')));
    add('coups', 'Coups and plots', 'Every coup, attempt and alleged plot since 1960', 2, 'coup coups plot plots putsch overthrow treason mutiny military takeover');
    N.world.coups.forEach(c => add('coup-' + c.i, c.t, (c.y === 'plot' ? 'Alleged plot, ' : c.y === 'failed' ? 'Coup attempt, ' : 'Coup, ') + c.w, 3, 'coup plot attempt ' + c.d.slice(0, 4) + ' ' + N.bare(c.fb)));
    N.world.eras.forEach(g => add('e-' + g.i, g.t, 'Period, ' + g.r.replace('-', ' to '), 4));
    N.world.chapters.forEach((c, n) => {
      shelf.push({ go: 'h-' + c.i, n: c.t, s: 'History, chapter ' + (n + 1) + ', ' + c.w, k: norm(c.t), r: 3, g: 'H' });
      c.e.forEach((e, i) => shelf.push({ go: 'h-' + c.i + '--' + (i + 1), n: e[1], s: N.fmt(e[0].slice(0, 10)) + ', in the history', k: norm(e[1]), r: 7.5, g: 'H' }));
    });
    N.world.whos.forEach(w => add('h-who--' + w[0], w[1], 'Who was who, 1914 to 1970', 4));
    N.world.words.forEach(g => add('words', g.w, 'Word: ' + N.bare(g.k), 6)); shelf.filter(x => x.go === 'words').forEach(x => { x.word = x.n; });
    Object.values(N.offices).forEach(o => add('o-' + o.i, (o.t[0].m ? 'Ministry: ' : '') + o.n, 'Office, ' + new Set(o.t.map(t => t.p)).size + ' people', 5));
    N.world.events.forEach(e => shelf.push({ go: 'timeline', ev: e.d, n: e.t, s: 'Event, ' + N.fmt(e.d), k: norm(e.t), r: 7, g: 'E' }));
    /* the entries that were written for the galaxy: companies, countries, deals and so on, once their file is there */
    const G = N.graphNow();
    if (G) G.all.filter(x => x.own).forEach(x => shelf.push({ go: 'star-' + x.i, n: x.n, s: N.cats[x.c].n + (x.own.o ? ', ' + x.own.o[0].toLowerCase() + x.own.o.slice(1) : ', ' + N.when(x.w)), k: norm(x.k), r: 3 - Math.min(2.5, x.d / 8), m: N.motif(x.c) }));
    if (N.nat) N.nat.p.forEach(p => shelf.push({ go: 'n-' + p.i, n: p.n, s: 'Ethnic group, ' + (p.s.length > 3 ? p.s.slice(0, 2).map(i => N.places[i].n).join(', ') + ' and ' + (p.s.length - 2) + ' more states' : N.list(p.s.map(i => (i === 'fct' ? 'Abuja' : N.places[i].n)))), k: norm(p.n) + ' ' + p.key, r: 2, g: 'E' }));
    shelf.full = files();
    return shelf;
  }
  const near = function (a, b, most) {
    if (Math.abs(a.length - b.length) > most) return false;
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      let last = row[0]; row[0] = i; let low = i;
      for (let j = 1; j <= b.length; j++) { const keep = row[j]; row[j] = Math.min(row[j] + 1, row[j - 1] + 1, last + (a[i - 1] === b[j - 1] ? 0 : 1)); last = keep; low = Math.min(low, row[j]); }
      if (low > most) return false;
    }
    return row[b.length] <= most;
  };
  N.search = function (text) {
    const q = norm(text).split(' ').filter(Boolean);
    if (!q.length) return [];
    const hits = [];
    catalogue().forEach(function (x) {
      let score = x.r * 0.6;
      for (const w of q) {
        const at = (' ' + x.k).indexOf(' ' + w);
        if (at < 0) { if (w.length > 3 && x.k.includes(w)) score += 14; else return; } else score += at === 0 ? 0 : 1.5;
        if (at >= 0 && !(' ' + x.k + ' ').includes(' ' + w + ' ')) score += 2;
      }
      hits.push([score, x]);
    });
    if (!hits.length) catalogue().forEach(function (x) {
      const words = x.k.split(' ');
      if (q.every(w => words.some(v => v.startsWith(w) || (w.length > 3 && near(w, v, w.length > 6 ? 2 : 1))))) hits.push([20 + x.r, x]);
    });
    return hits.sort((a, b) => a[0] - b[0] || (a[1].n < b[1].n ? -1 : 1)).map(x => x[1]);
  };
  function hitHtml(x, i) {
    return '<a class="hit" id="hit' + i + '" role="option" aria-selected="false" href="#' + x.go + '" data-n="' + i + '" tabindex="-1">' + (x.p ? N.face(x.p) : '<span class="kind" aria-hidden="true">' + (x.m || N.esc(x.g)) + '</span>') + '<span><b>' + (x.p ? N.nice(x.p) : N.esc(x.n)) + '</b><small>' + N.esc(x.s) + '</small></span></a>';
  }
  /** a search box with suggestions; used in the header and on the home page */
  /** keep, if given, takes the results and gives back those to show, with other addresses if need be */
  N.searchBox = function (input, box, keep) {
    let list = [], at = -1;
    const open = on => { box.hidden = !on; input.setAttribute('aria-expanded', on); if (!on) input.removeAttribute('aria-activedescendant'); };
    const mark = i => { at = i; $$('.hit', box).forEach((h, k) => h.setAttribute('aria-selected', k === i)); if (i >= 0) { input.setAttribute('aria-activedescendant', 'hit' + i); $$('.hit', box)[i].scrollIntoView({ block: 'nearest' }); } };
    function follow(x) {
      open(false); input.blur();
      if (x.word) N.state.word = x.word;
      if (x.ev) N.state.event = x.ev;
      input.value = ''; N.go(x.go);
    }
    function show() {
      const q = input.value.trim();
      if (!q) { open(false); return; }
      const all = keep ? keep(N.search(q)) : N.search(q); list = all.slice(0, 9);
      box.innerHTML = list.length ? list.map(hitHtml).join('') + (all.length > 9 && !keep ? '<p><a href="#people" data-all="1">See all ' + N.commas(all.filter(x => x.p).length) + ' people that match</a></p>' : '')
        : '<p>Nothing found for “' + N.esc(q) + '”. Try one part of the name, or a state.</p>';
      open(true); at = -1; N.faces(box);
    }
    input.addEventListener('input', show);
    input.addEventListener('focus', function () {
      if (input.value.trim()) show();
      const more = () => { if (document.activeElement === input && input.value.trim()) show(); };
      if (!N.graphNow()) N.graph().then(more).catch(() => 0);
      if (!N.nat) N.nations().then(more).catch(() => 0);
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' && !box.hidden) { e.preventDefault(); mark(Math.min(list.length - 1, at + 1)); }
      else if (e.key === 'ArrowUp' && !box.hidden) { e.preventDefault(); mark(Math.max(0, at - 1)); }
      else if (e.key === 'Escape') { open(false); }
    });
    box.addEventListener('mousedown', e => e.preventDefault());
    box.addEventListener('click', function (e) {
      const h = e.target.closest('.hit'), all = e.target.closest('[data-all]');
      if (all) { e.preventDefault(); everyone(); }
      if (h) { e.preventDefault(); follow(list[+h.dataset.n]); }
    });
    const everyone = () => { N.state.people = { q: input.value.trim() }; open(false); input.value = ''; input.blur(); N.go('people', true); };
    input.addEventListener('blur', () => setTimeout(() => { if (!box.contains(document.activeElement)) open(false); }, 120));
    input.form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!input.value.trim()) { input.focus(); return; }
      if (at >= 0 && !box.hidden) { follow(list[at]); return; }
      show();
      if (list.length && (keep || list.length === 1 || N.plain(list[0].n) === N.plain(input.value))) follow(list[0]); else if (list.length) everyone();
    });
  };

  /* ---------- routes ---------- */
  let leave = null, first = true, here = '';
  const parse = function () {
    const raw = (location.hash || '#home').slice(1), m = raw.match(/^([psgaoebhjn]|states|peoples|galaxy|star|tour|coup)-(.+)$/);
    return m && N.pages[m[1]] ? [m[1], m[2], raw] : N.pages[raw] ? [raw, '', raw] : ['lost', raw, raw];
  };
  const SECTION = { p: 'people', s: 'states', b: 'borders', g: 'governments', o: 'governments', a: 'assembly', e: 'timeline', h: 'history', n: 'peoples', star: 'galaxy', tour: 'tours', j: 'journalists', coup: 'coups' };
  /** draws the page of the address. how: nothing when the address is new, 'stay' for the same page at the same place, 'again' for the same address from its top */
  function render(how) {
    const [page, arg, raw] = parse();
    N.way.note();
    if (leave) { try { leave(); } catch (e) { /* the old page is gone anyway */ } leave = null; }
    const back = N.way.enter(raw, how);
    closePop(); sheet(false);
    main.innerHTML = '';
    try { leave = N.pages[page](main, arg) || null; } catch (e) { console.error(e); main.innerHTML = '<div class="wrap page"><h1>This page did not open</h1><p>Something in it broke. <a href="#home">Go to the home page</a>.</p></div>'; }
    N.faces(main);
    $$('.nav a, .sheet a').forEach(a => { const on = a.getAttribute('href') === '#' + (SECTION[page] || page); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (back) N.way.settle(how === 'stay'); else { window.scrollTo(0, 0); if (!first) main.focus({ preventScroll: true }); }
    first = false; here = raw; N.way.sign();
  }
  N.go = function (id, again) { if (location.hash === '#' + id) { if (again || id === 'words' || id === 'timeline') render('again'); } else { N.way.ask(id); location.hash = id; } };
  N.redraw = () => render('stay');
  /** a jump within the page: the place before it is a step to go back to, and nothing is drawn anew */
  N.jump = function (id) { if (location.hash === '#' + id) return; N.way.note(); here = id; location.hash = id; N.way.jump(id); };
  /** the address follows a slider, so that a link or a step back opens the same year; a viewer that forbids it changes nothing else */
  N.moved = function (id) { try { history.replaceState(history.state, '', '#' + id); here = id; N.way.moved(id); } catch (e) { /* the page works without it */ } };
  N.pages.lost = function (el, id) {
    el.innerHTML = '<div class="wrap page"><h1>No page with that name</h1><p>There is nothing at “' + N.esc(id) + '”. Search above, or start from <a href="#home">the home page</a>.</p></div>';
  };

  /* ---------- header, contents and footer ---------- */
  function sheet(on) {
    const s = $('#contents'), was = !s.hidden;
    s.hidden = !on; $('.menu').setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : '';
    if (on) $('button', s).focus(); else if (was) $('.menu').focus({ preventScroll: true });
  }
  function frame() {
    const link = ([id, t, d], full) => '<a href="#' + id + '">' + t + (full ? '<small>' + d + '</small>' : '') + '</a>';
    $('.nav').innerHTML = NAV.map(x => link(x)).join('');
    $('#contents').innerHTML = '<div class="top"><h2>Contents</h2><button type="button" class="btn">Close</button></div><ul>' + [['home', 'Home', 'Start here']].concat(NAV, EXTRA).map(x => '<li>' + link(x, true) + '</li>').join('') + '</ul>';
    $('.ftr').innerHTML = '<div class="wrap"><div><p>+234pedia is an original encyclopedia, made independently. It is not connected with any other encyclopedia or affiliated with the Government of Nigeria.</p><p>Facts come from public lists, mostly on Wikipedia, and each entry says how sure they are. <a href="#about">Read what is still in doubt.</a></p><p class="wrong-say"></p><p>Version 1.4, 25 December 2026.</p></div><ul>' + NAV.concat(EXTRA).map(x => '<li>' + link(x) + '</li>').join('') + '</ul></div>';
    const c = $('.brand-cloth'); N.weaveLater(c, () => N.paint(c, [{ x: 0, w: 11, kind: 'B', name: 'mark1' }, { x: 11, w: 12, kind: 'C', name: 'mark2' }, { x: 23, w: 11, kind: 'M', name: 'mark3' }], 1));
    $('.menu').addEventListener('click', () => sheet($('#contents').hidden));
    $('#contents').addEventListener('click', e => { if (e.target.closest('button') || e.target.closest('a')) sheet(false); });
    $$('.read button').forEach(b => b.addEventListener('click', () => level(b.dataset.read, true)));
    N.searchBox($('#q'), $('#hits'));
    $('.skip').addEventListener('click', e => { e.preventDefault(); main.focus(); });
  }
  function level(l, draw) {
    root.classList.toggle('kids', l === 'kids');
    $$('.read button').forEach(b => b.setAttribute('aria-pressed', b.dataset.read === l));
    store.level = l; N.keep();
    $('.wrong-say').innerHTML = (l === 'kids' ? 'Found a mistake? Ask a grown-up to write to ' + N.mail() + ' for you.' : 'Found a mistake? Write to ' + N.mail() + ' and say which page it is on.') + ' ' + N.mailCopy();
    if (draw) { render('stay'); N.say(l === 'kids' ? 'Kids: shorter pages in simple words' : 'Standard: full pages with sources'); }
  }
  N.level = level;

  /* ---------- the glossary pop-up ---------- */
  const pop = $('#pop');
  let popFrom = null;
  function closePop() { if (!pop.hidden) { pop.hidden = true; if (popFrom && popFrom.isConnected) popFrom.focus({ preventScroll: true }); popFrom = null; } }
  document.addEventListener('click', function (e) {
    const t = e.target.closest('.term');
    if (!t) { if (!e.target.closest('#pop')) { popFrom = null; pop.hidden = true; } return; }
    const w = N.words[t.dataset.word];
    if (!w) return;
    if (popFrom === t) { closePop(); return; }
    pop.innerHTML = '<b>' + N.esc(w.w) + '</b>' + N.esc(N.bare(N.kids() ? w.k : w.s)) + ' <a href="#words">All words</a>';
    pop.hidden = false; popFrom = t; N.state.word = w.w;
    const r = t.getBoundingClientRect(), wide = pop.offsetWidth;
    pop.style.left = Math.max(16, Math.min(innerWidth - wide - 16, r.left)) + 'px';
    pop.style.top = (scrollY + (r.bottom + pop.offsetHeight + 12 > innerHeight ? r.top - pop.offsetHeight - 8 : r.bottom + 8)) + 'px';
    pop.tabIndex = -1; pop.focus({ preventScroll: true });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closePop(); if (!$('#contents').hidden) sheet(false); }
    if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); $('#q').focus(); }
  });

  /* ---------- start ---------- */
  let wide = innerWidth, again;
  addEventListener('resize', function () { if (Math.abs(innerWidth - wide) < 40) return; wide = innerWidth; if ($('.tr-stage')) return; /* a tour fits itself to the window */ clearTimeout(again); again = setTimeout(() => N.redraw(), 200); });
  addEventListener('hashchange', () => { if ((location.hash || '#home').slice(1) !== here) render(); });
  function start(kept) {
    const { way, ...rest } = kept || {};
    N.state = rest; N.way.start(render, way);
    window.claude?.hot?.snapshot(() => Object.assign({}, N.state, { way: N.way.pack() }));
    Promise.all([N.load(), document.fonts ? document.fonts.load('800 40px "Atkinson Hyperlegible Next"').catch(() => 0) : 0]).then(function () {
      frame(); level(store.level === 'kids' ? 'kids' : 'std'); render();
    }).catch(function (e) {
      console.error(e);
      main.innerHTML = '<div class="wrap page"><h1>The data did not load</h1><p>Check the connection and open the page again.</p></div>';
    });
  }
  if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? {});
})();
