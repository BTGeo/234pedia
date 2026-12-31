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

  /* address, name, line; and the name on the button Back, where the name of the page would not fit into a sentence */
  const NAV = [
    ['history', 'From 1914 to the Biafran war', '43 chapters with 340 events, a map of the war and who was who', 'the history from 1914'],
    ['people', 'People', 'Everyone in the list, from governors sent by Britain to senators of today'],
    ['states', 'States', 'The map of Nigeria, with a slider from 1914 to today, and an entry for each state'],
    ['peoples', 'Ethnic groups', 'The peoples of Nigeria in a tree of their languages, and a page for each of them'],
    ['languages', 'Language map', 'Where each language of Nigeria is at home, coloured by family, from Hausa down to the smallest'],
    ['borders', 'Borders', 'Every change of the map since 1914, and what your own place was part of'],
    ['atlas', 'Atlas', 'Thirteen maps of Nigeria that you can change: land, rain, warmth, nature, rocks, languages, from space by day and by night, and how people live in each state'],
    ['governments', 'Governments', 'Sixteen governments and their ministers'],
    ['assembly', 'National Assembly', 'The hall with a name on each seat, for every Assembly since 1979, and the Senates since 1960'],
    ['timeline', 'Timeline', 'What happened, from 1914 to today'],
    ['day', 'Any day', 'Pick a date and see who was in charge'],
    ['tours', 'Tours', 'Walk through places of the past, such as the groundnut pyramids of Kano, as they once were'],
    ['galaxy', 'Galaxy', 'A map of who and what holds power: people, companies, countries, religious bodies, deals and weapons, and how they are connected'],
    ['quiz', 'Quiz', 'Ten questions at a time'],
    ['words', 'Words', 'The hard words, explained'],
    ['dictionary', 'Words in Nigerian languages', 'More than two hundred everyday words in Hausa, Igbo, Yoruba, Pidgin and five more languages']
  ];
  N.nav = NAV;
  const EXTRA = N.navMore = [['born', 'The year you were born', 'Type a year and see who ruled, what petrol cost and what was in the news'], ['dictionary-spoken', 'Nigerian English and Pidgin', 'What wahala, owanbe and “now now” mean, and where they come from'], ['dictionary-short', 'Short names', 'What the letters stand for, from ASUU to WAEC'], ['dictionary-count', 'Count to ten', 'The numbers from one to ten in more than two hundred languages of Nigeria'], ['find', 'Search', 'Look through every article, chapter, tour and ethnic group, or ask a question'], ['governed', 'How Nigeria is governed', 'The Constitution, the courts, the parties, and federal, state and local power: how it should work beside how it does'], ['elections', 'Elections', 'Every election for the whole country since 1959, with the result of each state on the map'], ['newspapers', 'Old newspapers', 'Front pages since 1948, what they said and what followed, and a finder for thousands of old papers'], ['coups', 'Coups and plots', 'Every coup, every attempt that failed and every alleged plot since independence'], ['cases', 'Corruption cases', 'Accusations, trials, sentences and pardons of politicians since 1943'], ['cost', 'What each case cost', 'The money in the corruption cases, counted in classrooms, health centres, school meals and years of work'], ['casenet', 'Who is connected to whom', 'How the people in the corruption cases are connected'], ['sectors', 'Industries and sectors', 'What Nigeria lives from: farming, oil, trade, banks, film and 32 more, each with an article'], ['critics', 'What critics said', 'The people who spoke against the sixteen governments, and what happened to them'], ['journalists', 'Journalists and power', 'Dele Giwa and others who spoke against governments, and those who spoke for them'], ['compare', 'Compare two people', 'Put two careers side by side'], ['notebook', 'My notebook', 'The people and notes you saved on this device'], ['sure', 'How sure are we?', 'What the marks beside the facts mean, and how many facts rest on Wikipedia alone'], ['about', 'About and sources', 'Where the facts come from, what is still in doubt, and where to report a mistake']];

  EXTRA.push(...N.games.map(g => ['game-' + g[0], g[1], g[2]]));

  /* ---------- small tools for the pages ---------- */
  let sayTimer;
  /** what Enter, the key of a phone's keyboard and the button of a form do. In a closed frame that lets no form be sent the browser never tells the page of "submit", so the press itself is watched */
  N.sent = function (form, f) {
    const go = e => { e.preventDefault(); f(e); };
    form.addEventListener('submit', go);
    form.addEventListener('click', e => { if (e.target.closest('button:not([type="button"])')) go(e); });
    form.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229 && e.target.matches('input')) go(e); });
  };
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
  /** the colour of a term: leaders, governors and their deputies have their own; for ministers, judges and the National Assembly it is who ruled Nigeria at the time */
  N.byTime = t => /^(min|sen|speaker|depsen|depspk|cds|army|navy|air|police|cos|sgf|nsa|hos|cjn|jsc|pca|fhc|nic|regmin)/.test(t.o);
  N.kindOfTerm = t => (t.o === 'colgov' || t.o === 'colreg' ? 'B' : t.y === 'Military' ? 'M' : N.byTime(t) && (t.A || t.B) ? N.rule(((t.A || t.B) + (t.B || t.A)) / 2) : 'C');

  /* ---------- routes ---------- */
  let leave = null, first = true, here = '';
  const parse = function () {
    const raw = (location.hash || '#home').slice(1), m = raw.match(/^([psgaoebhjn]|subject|states|day|peoples|languages|atlas|galaxy|star|tour|coup|paper|election|case|casenet|sector|rule|dictionary|word|find|born|game)-(.+)$/);
    return m && N.pages[m[1]] ? [m[1], m[2], raw] : N.pages[raw] ? [raw, '', raw] : ['lost', raw, raw];
  };
  const SECTION = { p: 'people', s: 'states', b: 'borders', g: 'governments', o: 'governments', a: 'assembly', e: 'timeline', h: 'history', n: 'peoples', star: 'galaxy', tour: 'tours', j: 'journalists', coup: 'coups', paper: 'newspapers', election: 'elections', case: 'cases', sector: 'sectors', rule: 'governed', word: 'dictionary' };
  /* a program that reads the screen aloud says the name of the page when it opens, and the list of open tabs and the history show it */
  const TITLE = document.title;
  const named = function (raw) { const h = $('h1', main); if (h) h.tabIndex = -1; document.title = raw === 'home' || !h ? TITLE : h.textContent.replace(/\s+/g, ' ').trim() + ', +234pedia'; };
  /* some pages get their name only when their data have come */
  new MutationObserver(function () { const h = $('h1', main); if (h && !h.hasAttribute('tabindex') && here) { named(here); N.voice.page(here, parse()[0], 'late'); N.share.page(here, parse()[0]); if (document.activeElement === main) h.focus({ preventScroll: true }); } }).observe(main, { childList: true, subtree: true });
  /** draws the page of the address. how: nothing when the address is new, 'stay' for the same page at the same place, 'again' for the same address from its top */
  function render(how) {
    const [page, arg, raw] = parse();
    N.way.note();
    if (leave) { try { leave(); } catch (e) { /* the old page is gone anyway */ } leave = null; }
    const back = N.way.enter(raw, how);
    closePop(); sheet(false);
    main.innerHTML = '';
    try { leave = N.pages[page](main, arg) || null; } catch (e) { console.error(e); main.innerHTML = '<div class="wrap page"><h1>This page did not open</h1><p>Something in it broke. <a href="#home">Go to the home page</a>.</p></div>'; }
    N.faces(main); N.voice.page(raw, page, how); N.share.page(raw, page); named(raw);
    N.shutMenus(); N.subjectMark(N.subjectOf(SECTION[page] || page, arg), $('#contents'));
    $$('.nav a, .sheet a').forEach(a => { const on = a.getAttribute('href') === '#' + (SECTION[page] || (arg && page === 'subject' ? raw : page === 'game' ? 'game-' + arg.split('-')[0] : page)) && !a.dataset.ev; if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (back) N.way.settle(how === 'stay'); else { window.scrollTo(0, 0); if (!first) (N.$('h1', main) || main).focus({ preventScroll: true }); }
    first = false; here = raw; N.way.sign();
    /* whoever comes from the results of a search is led to the passage that was found */
    const seek = N.state.seek; delete N.state.seek; N.sought(seek && seek.go === raw && !back ? seek : null);
  }
  N.go = function (id, again) { if (location.hash === '#' + id) { if (again || id === 'words' || id === 'timeline') render('again'); } else { N.way.ask(id); location.hash = id; } };
  N.redraw = () => render('stay');
  /** a jump within the page: the place before it is a step to go back to, and nothing is drawn anew */
  N.jump = function (id) { if (location.hash === '#' + id) return; N.way.note(); here = id; location.hash = id; N.way.jump(id); N.share.moved(id); };
  /** the address follows a slider, so that a link or a step back opens the same year; a viewer that forbids it changes nothing else */
  N.moved = function (id) { try { history.replaceState(history.state, '', '#' + id); here = id; N.way.moved(id); N.share.moved(id); } catch (e) { /* the page works without it */ } };
  N.pages.lost = function (el, id) {
    el.innerHTML = '<div class="wrap page"><h1>No page with that name</h1><p>There is nothing at “' + N.esc(id) + '”. <a href="#find-' + N.slug(id).slice(0, 80) + '">Search the encyclopedia for it</a>, or start from <a href="#home">the home page</a>.</p></div>';
  };

  /* ---------- header, contents and footer ---------- */
  function sheet(on) {
    const s = $('#contents'), was = !s.hidden;
    s.hidden = !on; $('.menu').setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : '';
    if (on) $('button', s).focus(); else if (was) $('.menu').focus({ preventScroll: true });
  }
  function frame() {
    N.subjectBar($('.nav'));
    $('#contents').innerHTML = '<div class="top"><h2>Contents</h2><button type="button" class="btn">Close</button></div>' + N.subjectSheet([['home', 'Home', 'Start here']].concat(NAV, EXTRA));
    $('.ftr').innerHTML = '<div class="wrap"><div><p>+234pedia is an original encyclopedia, made independently. It is not connected with any other encyclopedia or affiliated with the Government of Nigeria.</p><p>Facts come from public lists, mostly on Wikipedia, and a mark beside key facts says <a href="#sure">how sure we are</a>. <a href="#about">Read what is still in doubt.</a></p><p class="wrong-say"></p><p>No accounts, no advertising, no trackers. <a href="#about">How your data is handled, and how to ask for a correction.</a></p><p>Version 1.26, 31 December 2026.</p></div><nav class="ft-all" aria-label="Every page">' + N.subjectFoot(NAV.concat(EXTRA)) + '</nav></div>';
    $('.ftr').addEventListener('click', N.subjectPress);
    const c = $('.brand-cloth'); N.weaveLater(c, () => N.paint(c, [{ x: 0, w: 11, kind: 'B', name: 'mark1' }, { x: 11, w: 12, kind: 'C', name: 'mark2' }, { x: 23, w: 11, kind: 'M', name: 'mark3' }], 1));
    $('.menu').addEventListener('click', () => sheet($('#contents').hidden));
    $('#contents').addEventListener('click', e => { if (!e.target.closest('button, a')) return; N.subjectPress(e); sheet(false); });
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
    const t = e.target.closest('.term, .hs');
    if (!t) { if (!e.target.closest('#pop')) { popFrom = null; pop.hidden = true; } return; }
    const mark = t.matches('.hs'), w = mark ? { w: '' } : N.words[t.dataset.word];
    if (!w) return;
    if (popFrom === t) { closePop(); return; }
    pop.innerHTML = mark ? N.sureSay(t) : '<b>' + N.esc(w.w) + '</b>' + N.esc(N.bare(N.kids() ? w.k : w.s)) + ' <a href="#words">All words</a>';
    pop.hidden = false; popFrom = t; if (!mark) N.state.word = w.w;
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
