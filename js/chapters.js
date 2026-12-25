/* The history from 1914 to the Biafran war, with a menu of its own: six parts with 43 chapters, every event by date, the war on a map
   with a slider, who was who, what is still in dispute, and the sources.
   The short list behind the menu and the search is in data/world.json, the texts are in data/chapters.json, the war is in data/war.json. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc;
  const list = () => N.world.chapters, phone = () => innerWidth <= 760, pad = n => String(n).padStart(2, '0');
  let tale = null;
  N.tale = () => N.extra('chapters.json').then(D => (tale = D));

  /* ---------- the nine kinds of events, each with a sign ---------- */
  const SIGN = {
    talk: 'M2 3H22V17H12L7 22V17H2Z',
    law: 'M5 2H19V22H5ZM8 6V8H16V6ZM8 10V12H16V10ZM8 14V16H13V14Z',
    vote: 'M8 1H16V9H8ZM2 11H22V22H2ZM7 14V16.500H17V14Z',
    protest: 'M2 2H22V13H13.500V23H10.500V13H2Z',
    coup: 'M12 1 20 8.500H4ZM12 8.500 20 16H4ZM10 16H14V23H10Z',
    war: 'M12 0 14.500 7.500 21 3 16.500 9.500 24 12 16.500 14.500 21 21 14.500 16.500 12 24 9.500 16.500 3 21 7.500 14.500 0 12 7.500 9.500 3 3 9.500 7.500Z',
    harm: 'M12 .5C15.200 5 15 8 12 9 9 8 8.800 5 12 .5ZM8.500 11H15.500V23.500H8.500Z',
    life: 'M12 2 23 12H19V22H14V15H10V22H5V12H1Z',
    money: 'M12 1.500A10.500 10.500 0 1 0 12 22.500 10.500 10.500 0 1 0 12 1.500ZM9 9V15H15V9Z'
  };
  const sign = k => '<svg class="hy-sign" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="' + SIGN[N.world.kinds[k][0]] + '"/></svg>';
  const kind = k => N.world.kinds[k][N.kids() ? 2 : 1];

  /* ---------- words ---------- */
  /** "1966-01-15 02:30" becomes "15 January 1966, 2.30 am" */
  const at = function (d) {
    const [day, t] = d.split(' ');
    if (!t) return N.fmt(day);
    const [h, m] = t.split(':').map(Number);
    return N.fmt(day) + ', ' + (t === '12:00' ? 'noon' : t === '00:00' ? 'midnight' : (h % 12 || 12) + (m ? '.' + pad(m) : '') + (h < 12 ? ' am' : ' pm'));
  };
  const plural = (n, one, more) => n + ' ' + (n === 1 ? one : more || one + 's');
  const link = (go, text) => '<a href="#' + go + '">' + text + '</a>';
  const goal = w => w.go || 'h-who--' + w.i;
  const source = s => '<li>' + (s[2] ? '<a href="' + esc(s[2]) + '">' + esc(s[0]) + '</a>' : '<b>' + esc(s[0]) + '</b>') + ', ' + esc(s[1]) + '</li>';
  const sources = (D, ids) => '<details class="hy-src"><summary>' + plural(ids.length, 'source') + '</summary><ul class="srcs">' + ids.map(x => source(D.src[x])).join('') + '</ul></details>';
  /** the events that the reading level of the page shows */
  const shown = c => c.e.map((e, i) => [e, i + 1]).filter(x => !N.kids() || x[0][3]);
  const count = () => list().reduce((n, c) => n + shown(c).length, 0);
  const failed = el => { const b = N.$('.hy-load', el); if (b) b.innerHTML = '<p>This part did not load. Check the connection and open the page again.</p>'; };

  /* ---------- what the reader has read ---------- */
  const read = () => (N.store.read = N.store.read || {});
  const isRead = c => !!read()[c.i];
  const mark = function (c) { if (isRead(c)) return; read()[c.i] = 1; N.keep(); N.$$('[data-c="' + c.i + '"]').forEach(a => a.classList.add('read')); };
  /** the chapter to go on with: the one that was open last if it is not finished, or else the first that is not read */
  function nextUp() {
    const all = list(), last = all.findIndex(c => c.i === N.store.chapter);
    if (last < 0) return null;
    if (!isRead(all[last])) return last;
    const on = all.findIndex((c, i) => i > last && !isRead(c));
    return on >= 0 ? on : null;
  }

  /* ---------- the other ways into the history ---------- */
  const WAYS = [
    ['h-events', 'Everything by date', 'Every event in one list, with a search and a button for each kind', 'All the events, in one long list', 'day'],
    ['h-war', 'The war on a map', 'Move the slider and see who held which land in each month', 'Move the slider and see how the war went', 'war'],
    ['h-who', 'Who was who', 'Leaders, officers and people from abroad, and what became of them', 'The people of these years', 'who'],
    ['h-dispute', 'What is in dispute', 'Numbers and stories on which the sources do not agree', 'What nobody knows for sure', 'ask'],
    ['h-sources', 'Sources', 'Where all of this comes from, and how it was made', 'Where all of this comes from', 'src']
  ];
  const WAYSIGN = {
    day: 'M2 4H7V1H9.500V4H14.500V1H17V4H22V23H2ZM5 9.500V20H19V9.500ZM7 11.500H10V14H7ZM12 11.500H15V14H12ZM7 16H10V18.500H7Z',
    war: 'M1 5 8 2V19L1 22ZM9.500 2 14.500 5V22L9.500 19ZM16 5 23 2V19L16 22Z',
    who: 'M12 1A5 5 0 1 1 11.990 1ZM2 23C2 16 6 13 12 13 18 13 22 16 22 23Z',
    ask: 'M12 1A11 11 0 1 0 12 23 11 11 0 1 0 12 1ZM8 9C8 4.500 16 4.500 16 9 16 12 13.200 11.800 13.200 14.500H10.800C10.800 10.800 13.400 11 13.400 9 13.400 7.500 10.600 7.500 10.600 9ZM10.700 16H13.300V18.600H10.700Z',
    src: 'M2 3H9C10.500 3 11.500 3.700 12 4.700 12.500 3.700 13.500 3 15 3H22V20H15C13.500 20 12.500 20.700 12 21.700 11.500 20.700 10.500 20 9 20H2ZM11 6V17.900 18.200L13 18V6Z'
  };
  const waySign = k => '<svg class="hy-sign" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="' + WAYSIGN[k] + '"/></svg>';

  /* ---------- the menu beside every page of the history ---------- */
  function tree(on, way) {
    const all = list(), part = all[on] ? all[on].p : -1;
    return '<nav class="hy-nav" aria-label="Menu of the history"><details' + (phone() ? '' : ' open') + '><summary>Menu of the history<small>' + (all[on] ? 'Chapter ' + (on + 1) + ' of ' + all.length : '43 chapters and more') + '</small></summary><div>' +
      '<p class="hy-up">' + link('history', 'From 1914 to the Biafran war') + '</p>' +
      N.world.parts.map((p, i) => '<details class="hy-p"' + (i === part ? ' open' : '') + '><summary><span class="num">' + (i + 1) + '</span>' + esc(p[0]) + '</summary><ol>' + all.map(function (c, n) {
        if (c.p !== i) return '';
        return '<li><a href="#h-' + c.i + '" data-c="' + c.i + '" class="' + (isRead(c) ? 'read' : '') + '"' + (n === on ? ' aria-current="page"' : '') + '><span class="num">' + (n + 1) + '</span>' + esc(c.t) + '</a>' +
          (n === on ? '<ol class="hy-sub">' + shown(c).map(x => '<li>' + link('h-' + c.i + '--' + x[1], esc(x[0][1])) + '</li>').join('') + '</ol>' : '') + '</li>';
      }).join('') + '</ol></details>').join('') +
      '<ul class="hy-w">' + WAYS.map(w => '<li><a href="#' + w[0] + '"' + (w[0] === way ? ' aria-current="page"' : '') + '>' + waySign(w[4]) + w[1] + '</a></li>').join('') + '</ul></div></details></nav>';
  }
  /** the open chapter stands in view in a long menu */
  function settleTree(el) {
    const box = N.$('.hy-nav > details', el), a = N.$('.hy-nav [aria-current]', el);
    if (box && a && box.scrollHeight > box.clientHeight + 4) box.scrollTop = Math.max(0, a.getBoundingClientRect().top - box.getBoundingClientRect().top - 90);
  }

  /* ---------- the whole menu: #history ---------- */
  const THREADS = { B: 'British rule', C: 'Civilians', M: 'Soldiers' };
  /** small pictures of the three cloths, which repeat down the side of the lists */
  function threads(el) {
    Object.keys(THREADS).forEach(function (k) {
      const c = document.createElement('canvas'); c.setAttribute('width', 22); c.setAttribute('height', 440);
      N.paint(c, [{ x: 0, w: 22, kind: k, name: 'history ' + k }], 1);
      try { el.style.setProperty('--t' + k, 'url(' + c.toDataURL('image/png') + ')'); } catch (e) { /* the plain colour of the cloth stays */ }
    });
  }
  N.threads = threads;
  N.pages.history = function (el) {
    const kids = N.kids(), all = list(), go = nextUp(), small = phone(), st = N.state.hymenu = N.state.hymenu || { open: {}, parts: {} };
    const row = function (c, n) {
      const ev = shown(c), open = !!st.open[c.i];
      return '<li class="t' + c.r + '"><a class="hy-ch' + (isRead(c) ? ' read' : '') + '" data-c="' + c.i + '" href="#h-' + c.i + '"><span class="no num">' + (n + 1) + '</span><b>' + esc(c.t) + '</b><small class="num">' + esc(c.w) + '</small><span class="line">' + esc(kids ? c.kl : c.l) + '</span></a>' +
        (ev.length ? '<button type="button" class="hy-more" aria-expanded="' + open + '" data-more="' + c.i + '">' + plural(ev.length, 'event') + '</button><ol class="hy-evs"' + (open ? '' : ' hidden') + '></ol>' : '') + '</li>';
    };
    el.innerHTML = '<div class="wrap page hy-home"><header class="hy-top"><div><h1>From 1914 to the Biafran war</h1><p>' +
      (kids ? 'How did Nigeria begin? How did it become free? And why was there a war? Here is the whole story in ' + all.length + ' short chapters.' : 'How two British colonies became one country, how that country became free, and how it broke apart and was joined again. ' + all.length + ' chapters tell what happened, step by step.') + '</p></div>' +
      '<p class="hy-start">' + (go === null ? '<a class="btn main" href="#h-' + all[0].i + '">Start with chapter 1</a>' : '<a class="btn main" href="#h-' + all[go].i + '">Go on with chapter ' + (go + 1) + '</a>') + '<button type="button" class="btn every" aria-pressed="false">Show all ' + count() + ' events</button></p></header>' +
      '<ul class="hy-ways">' + WAYS.map(w => '<li><a href="#' + w[0] + '">' + waySign(w[4]) + '<b>' + w[1] + '</b><span>' + (kids ? w[3] : w[2]) + '</span></a></li>').join('') + '</ul>' +
      '<div class="hy-legend"><p>' + (kids ? 'The cloth beside the chapters shows who ruled:' : 'The cloth beside the chapters shows who ruled Nigeria at the time:') + '</p>' + N.colours(['B', 'C', 'M']) + '</div>' +
      N.world.parts.map(function (p, i) {
        const mine = all.map((c, n) => [c, n]).filter(x => x[0].p === i), open = !small || st.parts[i];
        return '<section class="hy-part" id="hy-part' + (i + 1) + '"><header><p class="hy-pno num">Part ' + (i + 1) + '</p><h2>' + esc(p[0]) + '</h2><p class="hy-years num">' + esc(p[1]) + '</p><p>' + esc(p[kids ? 3 : 2]) + '</p>' +
          '<button type="button" class="btn lite hy-open" data-part="' + i + '" aria-expanded="' + !!open + '" aria-controls="hy-list' + i + '">' + (open ? 'Close' : 'Open') + ' the ' + mine.length + ' chapters</button></header>' +
          '<ol class="hy-list" id="hy-list' + i + '"' + (open ? '' : ' hidden') + '>' + mine.map(x => row(x[0], x[1])).join('') + '</ol></section>';
      }).join('') + '</div>';
    const box = el.firstChild, every = N.$('.every', box);
    threads(box);
    const fill = function (id) {
      const c = all.find(x => x.i === id), b = N.$('[data-more="' + id + '"]', box);
      if (!b) return;
      const ol = b.nextElementSibling, on = !!st.open[id];
      if (on && !ol.firstChild) ol.innerHTML = shown(c).map(x => '<li><a href="#h-' + id + '--' + x[1] + '">' + sign(x[0][2]) + '<span><time class="num">' + at(x[0][0]) + '</time><b>' + esc(x[0][1]) + '</b></span></a></li>').join('');
      ol.hidden = !on; b.setAttribute('aria-expanded', on);
    };
    const part = function (i, on) {
      const b = N.$('[data-part="' + i + '"]', box), ol = N.$('#hy-list' + i, box);
      st.parts[i] = on; ol.hidden = small && !on; b.setAttribute('aria-expanded', on); b.textContent = (on ? 'Close' : 'Open') + ' the ' + ol.children.length + ' chapters';
    };
    const allOpen = () => all.every(c => !shown(c).length || st.open[c.i]);
    const label = () => { const on = allOpen(); every.setAttribute('aria-pressed', on); every.textContent = on ? 'Hide the events' : 'Show all ' + count() + ' events'; };
    all.forEach(c => st.open[c.i] && fill(c.i)); label();
    /* a part that was chosen on the first page is opened and brought into view */
    if (N.state.hypart != null) {
      const i = N.state.hypart; N.state.hypart = null;
      part(i, true); requestAnimationFrame(() => requestAnimationFrame(() => { const s = N.$('#hy-part' + (i + 1), box); if (s) s.scrollIntoView({ block: 'start' }); }));
    }
    box.addEventListener('click', function (e) {
      const more = e.target.closest('[data-more]'), p = e.target.closest('[data-part]');
      if (more) { st.open[more.dataset.more] = !st.open[more.dataset.more]; fill(more.dataset.more); label(); }
      if (p) { part(+p.dataset.part, p.getAttribute('aria-expanded') !== 'true'); }
      if (e.target.closest('.every')) {
        const on = !allOpen();
        all.forEach(c => { st.open[c.i] = on; fill(c.i); });
        if (on && small) N.world.parts.forEach((x, i) => part(i, true));
        label();
      }
    });
  };

  /* ---------- one page of the history: the chapters and the other ways share it ---------- */
  function sheet(el, on, way, head) {
    el.innerHTML = '<div class="wrap page hy">' + tree(on, way) + '<header class="hy-head">' + head + '</header><div class="hy-body"><p class="soft hy-load">Opening the page.</p></div></div>';
    settleTree(el);
    return el.firstChild;
  }

  /* ---------- a chapter ---------- */
  function happened(D, e, i) {
    const kids = N.kids(), text = kids ? e.c : e.s, sort = N.world.kinds[e.k][0];
    /* the dead and those who were arrested are named in the text; a row of names under it would mix them with those who did it */
    const named = ' ' + N.plain(N.bare(e.t + ' ' + text).replace(/['’]s\b/g, '')) + ' ';
    const more = kids || sort === 'harm' ? [] : (e.p || []).map(p => D.who[p]).filter(w => !text.includes('[[' + goal(w) + '|') && !named.includes(' ' + N.plain(w.n.split(' ').pop()) + ' '));
    const where = (e.pl || []).map(p => D.pl[p][0]);
    return '<li class="hy-ev" id="hy-e' + i + '"><span class="hy-dot" title="' + esc(kind(e.k)) + '">' + sign(e.k) + '</span><div><p class="hy-at"><time class="num">' + at(e.d) + '</time>' + (where.length ? '<span>' + esc(where.join(', ')) + '</span>' : '') + '<span class="vh">' + esc(kind(e.k)) + '</span></p><h3 tabindex="-1">' + esc(e.t) + '</h3>' +
      text.split('\n').map(p => '<p>' + N.rich(p) + '</p>').join('') +
      (e.q && !kids ? '<p class="hy-q"><b>Not certain</b> ' + N.rich(e.q) + '</p>' : '') +
      (more.length ? '<p class="hy-with">People: ' + more.map(w => link(goal(w), esc(w.n))).join(', ') + '</p>' : '') +
      (kids ? '' : sources(D, e.x)) + '</div></li>';
  }
  function chapter(el, n, sub) {
    const kids = N.kids(), all = list(), c = all[n], part = N.world.parts[c.p], prev = all[n - 1], next = all[n + 1], seen = N.memo.seen;
    let gone = false, eye = null;
    N.store.chapter = c.i; N.keep();
    const box = sheet(el, n, '', '<p class="crumb">' + link('history', 'History') + ', part ' + (c.p + 1) + ': ' + esc(part[0]) + '</p><p class="hy-no num">Chapter ' + (n + 1) + '</p><h1>' + esc(c.t) + '</h1><p class="hy-when num">' + esc(c.w) + (kids ? '' : '<span>about ' + plural(c.m, 'minute') + ' to read</span>') + '</p><p class="hy-line">' + (kids ? '' : esc(c.l)) + '</p><div class="story"></div>');
    N.tale().then(function (D) {
      if (gone) return;
      const X = D.ch[n], ev = X.e.map((e, i) => [e, i + 1]).filter(x => !kids || x[0].c), left = X.e.length - ev.length;
      const who = [...new Set(X.e.flatMap(e => e.p || []))].map(p => D.who[p]);
      N.$('.story', box).innerHTML = N.paras(kids ? X.k : X.s);
      if (kids && 'speechSynthesis' in window) N.$('.hy-head', box).insertAdjacentHTML('beforeend', '<p class="tools"><button type="button" class="btn read-out">Read to me</button></p>');
      N.$('.hy-body', box).innerHTML = '<h2>What happened</h2><ol class="hy-evl">' + ev.map(x => happened(D, x[0], x[1])).join('') + '</ol>' +
        (kids && left ? '<p class="hy-moreout">' + (ev.length ? 'The Standard page of this chapter tells ' + plural(left, 'more event', 'more events') + '.' : 'The Standard page tells the events of this chapter one by one.') + ' <button type="button" class="btn lite tostd">Open the Standard page</button></p>' : '') +
        '<nav class="hy-end" aria-label="Before and after this chapter">' + (prev ? '<a href="#h-' + prev.i + '"><small>Chapter ' + n + '</small><b>' + esc(prev.t) + '</b></a>' : '<a href="#history"><small>The menu</small><b>All chapters</b></a>') +
        (next ? '<a class="on" href="#h-' + next.i + '"><small>Next, chapter ' + (n + 2) + '</small><b>' + esc(next.t) + '</b></a>' : '<a class="on" href="#h-who"><small>That was the last chapter</small><b>See who was who</b></a>') + '</nav>';
      box.insertAdjacentHTML('beforeend', '<aside class="hy-side"><section class="hy-map"><h2>Where it happened</h2><div class="map"></div><p class="small soft"></p></section>' + (who.length ? '<section class="hy-folk"><h2>People in this chapter</h2>' +
        (kids ? '<ul class="chips">' + who.map(w => '<li>' + link(goal(w), esc(w.n)) + '</li>').join('') + '</ul>' : '<ul>' + who.map(w => '<li>' + link(goal(w), esc(w.n)) + ' <span>' + N.rich(w.r) + '</span></li>').join('') + '</ul>') + '</section>' : '') +
        (X.g.length ? '<section class="hy-folk hy-stars"><h2>In the galaxy</h2><ul class="chips">' + X.g.map(s => '<li>' + link('star-' + s[0], N.motif(s[2]) + esc(s[1])) + '</li>').join('') + '</ul></section>' : '') + '</aside>');
      chapterMap(N.$('.hy-map', box), D, X, () => gone);
      const show = function (i, look, still) {
        const li = N.$('#hy-e' + i, box);
        N.$$('.hy-ev.on', box).forEach(x => x.classList.remove('on'));
        N.$$('.hy-sub a', box).forEach(a => (a.hash === '#h-' + c.i + '--' + i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
        if (!li) return;
        li.classList.add('on'); if (!still) li.scrollIntoView({ block: 'start' });
        if (look) N.$('h3', li).focus({ preventScroll: true });
      };
      if (sub && seen) show(+sub, false, true); else if (sub) requestAnimationFrame(() => requestAnimationFrame(() => { if (!gone) show(+sub); }));
      box.addEventListener('click', function (e) {
        const a = e.target.closest('a[href^="#h-' + c.i + '--"]');
        if (a) { e.preventDefault(); N.jump(a.hash.slice(1)); if (phone()) N.$('.hy-nav > details', box).open = false; show(+a.hash.split('--')[1], true); }
        if (e.target.closest('.hy-end .on')) mark(c);
        if (e.target.closest('.tostd')) { scrollTo(0, 0); N.level('std', true); }
        const aloud = e.target.closest('.read-out');
        if (aloud) speak(aloud, c.t + '. ' + N.$('.story', box).textContent + ' ' + ev.map(x => x[0].t + '. ' + N.bare(x[0].c)).join(' '));
      });
      /* a chapter is read when its end has come into view */
      if ('IntersectionObserver' in window) { eye = new IntersectionObserver(l => { if (l[0].isIntersecting && scrollY > 200) mark(c); }); eye.observe(N.$('.hy-end', box)); }
    }).catch(e => { console.error(e); if (!gone) failed(box); });
    return () => { gone = true; if (eye) eye.disconnect(); if ('speechSynthesis' in window) speechSynthesis.cancel(); };
  }
  function speak(button, text) {
    if (speechSynthesis.speaking) { speechSynthesis.cancel(); button.textContent = 'Read to me'; return; }
    const say = new SpeechSynthesisUtterance(text), done = () => { button.textContent = 'Read to me'; };
    say.rate = 0.92; say.onend = say.onerror = done; speechSynthesis.speak(say); button.textContent = 'Stop reading';
    setTimeout(() => { if (!speechSynthesis.speaking) { done(); N.say('This device has no reading voice'); } }, 700);
  }

  /* ---------- maps ---------- */
  const pen = document.createElement('canvas').getContext('2d');
  const wide = (text, font) => { pen.font = font; return pen.measureText(text).width; };
  const hit = (a, b, air) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 + air && Math.abs(a.y - b.y) < (a.h + b.h) / 2 + air;
  const AROUND = [[1, 0], [-1, 0], [0, -1], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]];
  /* towns on the coast: their names go into the sea below them, where no line runs through them */
  const COAST = ['Lagos', 'Bonny', 'Opobo', 'Buea', 'Oron', 'Eket'], BELOW = [[0, 1], [1, 1], [-1, 1]].concat(AROUND);
  /** places for the names beside their dots, so that no name covers another name or a dot. pts: [x, y, name, weight, no dot]; view: [x, y, width, height];
      k: pixels for one unit of the map. Gives the names with their places, and the numbers of those that found no room */
  function naming(pts, view, k, px) {
    const font = '600 ' + px + 'px "Atkinson Hyperlegible Next"', put = [], out = [], left = [], air = 2 / k, dots = pts.map(p => ({ x: p[0], y: p[1], w: p[4] ? 0 : 13 / k, h: p[4] ? 0 : 13 / k }));
    pts.map((p, i) => i).sort((a, b) => (pts[b][3] || 0) - (pts[a][3] || 0) || a - b).forEach(function (i) {
      const p = pts[i], w = wide(p[2], font) / k, h = px * 1.06 / k;
      let best = null;
      for (const far of p[4] ? [0] : [1, 2.2, 3.6]) {
        for (const v of p[4] ? [[0, 0]] : COAST.includes(p[2]) ? BELOW : AROUND) {
          const slant = v[0] && v[1], gx = slant ? 5 * far / k : 10 * far / k, gy = slant ? 4 * far / k : 8 * far / k, b = { x: p[0] + v[0] * (w / 2 + gx), y: p[1] + v[1] * (h / 2 + gy), w, h, far };
          if (b.x - w / 2 < view[0] || b.x + w / 2 > view[0] + view[2] || b.y - h / 2 < view[1] || b.y + h / 2 > view[1] + view[3]) continue;
          if (put.some(o => hit(b, o, air)) || dots.some((d, j) => j !== i && d.w && hit(b, d, air / 2))) continue;
          best = b; break;
        }
        if (best) break;
      }
      if (best) { put.push(best); out.push([i, best]); } else if (!p[4]) left.push(i);
    });
    return [out, left];
  }
  const label = (t, b, k, px, cls) => '<text class="' + (cls || '') + '" x="' + b.x.toFixed(1) + '" y="' + (b.y + px * 0.34 / k).toFixed(1) + '" style="font-size:' + (px / k).toFixed(1) + 'px;stroke-width:' + (3.6 / k).toFixed(1) + 'px">' + esc(t) + '</text>';
  /** a line from a dot to a name that stands farther away */
  const lead = (p, b, k) => (b.far > 1 ? '<path class="hy-lead" d="M' + p[0] + ' ' + p[1] + 'L' + Math.max(b.x - b.w / 2, Math.min(b.x + b.w / 2, p[0])).toFixed(1) + ' ' + Math.max(b.y - b.h / 2, Math.min(b.y + b.h / 2, p[1])).toFixed(1) + '"/>' : '');
  /** the part of a map that holds all the points, with some land around them */
  function frame(pts, least, shape, W, H, spare) {
    const x = pts.map(p => p[0]), y = pts.map(p => p[1]), x0 = Math.min(...x), x1 = Math.max(...x), y0 = Math.min(...y), y1 = Math.max(...y);
    let w = Math.max(least, (x1 - x0) * 1.36, (y1 - y0) * 1.36 * shape);
    w = Math.min(w, W + 2 * spare, (H + 2 * spare) * shape);
    const h = w / shape, slip = (a, b, size, all) => (size >= all + 2 * spare ? (all - size) / 2 : Math.max(-spare, Math.min(all + spare - size, (a + b) / 2 - size / 2)));
    return [slip(x0, x1, w, W), slip(y0, y1, h, H), w, h];
  }
  const dot = (p, k, cls, r) => '<circle class="hy-pt ' + (cls || '') + '" cx="' + p[0] + '" cy="' + p[1] + '" r="' + ((r || 4.6) / k).toFixed(2) + '"/>';

  /* the maps beside the chapters show the last day that a chapter tells of. These chapters look far ahead or end where nothing is left to see */
  const MOMENT = { 'first-weeks': '1967-07', 'mid-west': '1967-08', 'enugu-asaba': '1967-10', onitsha: '1968-03', world: '1968-05', hunger: '1968-09', end: '1969-12', after: '1970-12-31' };
  /** the map beside a chapter: the borders of those days, or in the war the land that each side held */
  function chapterMap(sec, D, X, gone) {
    const ids = [...new Set(X.e.flatMap(e => e.pl || []))], box = N.$('.map', sec), note = N.$('p', sec), P = i => D.pl[i];
    const far = list => (list.length ? 'Outside the map: ' + esc(N.list(list.map(i => P(i)[0]))) + '. ' : '');
    const day = MOMENT[X.i] || X.e[X.e.length - 1].d.slice(0, 10), inside = ids.filter(i => P(i)[1] !== null), guess = l => l.filter(i => P(i)[4]).map(i => P(i)[0]);
    const maybe = l => { const g = guess(l); return g.length ? ' The place of ' + esc(N.list(g)) + ' is an estimate.' : ''; };
    if (!ids.length) { sec.remove(); return; }
    if (X.p === 5 && day < '1970-01-31') {
      N.extra('war.json').then(function (W) {
        if (gone()) return;
        const m = Math.max(0, Math.min(31, W.months.findIndex(x => x[0] >= day.slice(0, 7)))), war = ids.filter(i => P(i)[5]);
        if (!war.length) { box.remove(); note.innerHTML = far(ids); return; }
        const pts = war.map(i => [P(i)[5], P(i)[6], P(i)[0], 5]), view = frame(pts, 430, 1.16, W.w, W.h, 0), k = (box.clientWidth || 290) / view[2];
        box.innerHTML = warMap(W, m, view, k, { pts, plain: true });
        note.innerHTML = '<span class="hy-swatch"></span>Land that Biafra held ' + (m === 0 ? 'on 30 May 1967' : 'at the end of ' + N.fmt(W.months[m][0])) + '. ' + far(ids.filter(i => !P(i)[5])) + maybe(war) + ' ' + link('h-war--' + W.months[Math.min(m, 30)][0], 'Open the map of the war') + '.';
      }).catch(() => sec.remove());
      return;
    }
    if (!inside.length) { box.remove(); note.innerHTML = far(ids); return; }
    N.borders().then(function (B) {
      if (gone()) return;
      const S = B.on(day), pts = inside.map(i => [P(i)[1], P(i)[2], P(i)[0], 5]), view = frame(pts, 400, 1.16, B.w, B.h, 40), k = (box.clientWidth || 290) / view[2];
      N.mapOf(box, B, S, { day, k, fill: () => '', label: 'Map of the places in this chapter' });
      const svg = N.$('svg', box); svg.setAttribute('viewBox', view.map(v => v.toFixed(1)).join(' '));
      const parts = Object.keys(S.set).filter(u => S.ul[u] && u !== 'cameroon').map(u => [S.ul[u][0], S.ul[u][1], short(u, day), 0, 1]).filter(p => p[2] && p[0] > view[0] && p[0] < view[0] + view[2] && p[1] > view[1] && p[1] < view[1] + view[3]);
      const all = pts.concat(parts), [names, left] = naming(all, view, k, 14);
      svg.insertAdjacentHTML('beforeend', '<g class="hy-pts">' + names.filter(x => x[0] < pts.length).map(x => lead(all[x[0]], x[1], k)).join('') + pts.map(p => dot(p, k)).join('') + names.map(x => label(all[x[0]][2], x[1], k, 14, x[0] < pts.length ? '' : 'reg')).join('') + '</g>');
      note.innerHTML = 'The borders are those of ' + N.fmt(day.slice(0, 7)) + ': ' + low(B.count(S, day)) + '. ' + (left.length ? 'Without a name here: ' + esc(N.list(left.map(i => all[i][2]))) + '. ' : '') + far(ids.filter(i => P(i)[1] === null)) + maybe(inside);
    }).catch(e => { console.error(e); sec.remove(); });
  }
  const low = t => (/^(Three|Four|\d)/.test(t) ? t[0].toLowerCase() + t.slice(1) : t);
  const short = (u, day) => ({ 'northern-region': 'North', 'western-region': 'West', 'eastern-region': 'East', 'mid-western-region': 'Mid-West', 'southern-provinces': 'South', kamerun: '', lagos: '', fct: '' }[u] !== undefined ? { 'northern-region': 'North', 'western-region': 'West', 'eastern-region': 'East', 'mid-western-region': 'Mid-West', 'southern-provinces': 'South', kamerun: '', lagos: '', fct: '' }[u] : N.unitName(u, day).replace(/ State$/, ''));

  /* ---------- the war on a map ---------- */
  /* names that stand on the map without a dot: x, y, name */
  const LANDS = [[226, 195, 'Mid-West'], [60, 105, 'West'], [740, 75, 'Benue-Plateau'], [948, 430, 'Cameroon'], [786, 430, 'South-Eastern'], [536, 350, 'East-Central'], [376, 600, 'Rivers']];
  const SEA = [[656, 716, 'Bight of Biafra'], [120, 640, 'Gulf of Guinea']];
  /** the holder of a town in a month: f the federal army, b Biafra; and whether it changed hands in that month */
  function holder(t, m) { let h = t[3], fresh = null; t[4].forEach(c => { if (c[0] <= m) { h = c[1]; fresh = c[0] === m ? c : null; } }); return [h, fresh]; }
  function warMap(W, m, view, k, opt) {
    const mo = W.months[m], id = 'hyw' + (warMap.n = (warMap.n || 0) + 1), cell = 7 / k, path = (cls, d, more) => (d ? '<path class="' + cls + '" d="' + d + '"' + (more || '') + '/>' : '');
    const pts = opt.pts || W.towns.map(t => { const h = holder(t, m); return [t[1], t[2], t[0], (h[1] ? 50 : 0) + (BIG[t[0]] || 0), 0, h[0], !!h[1]]; });
    const free = LANDS.concat(SEA).map(p => [p[0], p[1], p[2], 0, 1]), all = pts.concat(free), [names, left] = naming(all, view, k, opt.px || 14);
    warMap.left = left.map(i => all[i][2]);
    return '<svg viewBox="' + view.map(v => v.toFixed(1)).join(' ') + '" role="img" aria-label="' + esc(opt.label || 'Map of the war at the end of ' + N.fmt(mo[0])) + '"><defs><pattern id="' + id + '" width="' + cell + '" height="' + cell + '" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect class="hy-hat" width="' + cell / 2 + '" height="' + cell + '"/></pattern></defs>' +
      path('hy-near', W.near) + path('hy-land', W.land) + path('hy-held', W.shapes[mo[1]]) + (W.cont[mo[2]] ? path('hy-cont', W.cont[mo[2]], ' style="fill:url(#' + id + ')"') : '') + path('hy-riv', W.riv) + path('hy-states', W.lines) + path('hy-east', W.east) +
      '<g class="hy-pts">' + names.filter(x => x[0] < pts.length).map(x => lead(all[x[0]], x[1], k)).join('') + pts.map(p => (p[6] ? '<circle class="hy-ring" cx="' + p[0] + '" cy="' + p[1] + '" r="' + (9.5 / k).toFixed(2) + '"/>' : '') + dot(p, k, opt.plain ? '' : p[5] === 'b' ? 'bia' : 'fed')).join('') +
      names.map(x => label(all[x[0]][2], x[1], k, opt.px || 14, x[0] >= pts.length ? (SEA.some(s => s[2] === all[x[0]][2]) ? 'sea' : 'reg') : all[x[0]][6] ? 'new' : '')).join('') + '</g></svg>';
  }
  /* the towns whose names matter most when there is little room */
  const BIG = { Enugu: 30, Owerri: 29, 'Port Harcourt': 28, Onitsha: 27, Umuahia: 26, Calabar: 25, 'Benin City': 24, Aba: 23, Asaba: 22, Nsukka: 21, Uli: 20, Warri: 12, Abakaliki: 11, Ogoja: 10, Bonny: 9, Awka: 8, 'Ikot Ekpene': 7, Arochukwu: 6 };
  const KM2 = 2.58999, area = n => N.commas(Math.round(n * KM2 / 100) * 100) + ' square kilometres (' + N.commas(Math.round(n / 100) * 100) + ' square miles)';

  function war(el, sub) {
    const kids = N.kids(); let gone = false;
    const box = sheet(el, -1, 'h-war', '<p class="crumb">' + link('history', 'History') + '</p><h1>The war on a map</h1><p>' + (kids ? 'The golden land belonged to Biafra. Move the slider and watch it shrink.' : 'Move the slider from May 1967 to January 1970. The golden land is what Biafra held at the end of each month, and the bars over the slider show how much land that was.') + '</p>');
    box.classList.add('wide');
    Promise.all([N.extra('war.json'), N.tale()]).then(function ([W, D]) {
      if (gone) return;
      const st = N.state.hywar = N.state.hywar || { m: 0 }, last = W.months.length - 1, want = W.months.findIndex(x => x[0] === sub), most = Math.max(...W.months.map(x => x[3])), east = W.months[0][3];
      if (want >= 0) st.m = want;
      const spot = m => 'left:calc(var(--thumb) / 2 + (100% - var(--thumb)) * ' + (m / last).toFixed(4) + ')';
      N.$('.hy-body', box).innerHTML = '<div class="hy-war"><div class="hy-field"><p class="hy-month"><b class="num"></b><span></span></p><div class="map"></div>' +
        '<div class="hy-size"><svg viewBox="-.5 0 ' + (last + 1) + ' 100" preserveAspectRatio="none" aria-hidden="true">' + W.months.map((x, i) => '<rect data-i="' + i + '" x="' + (i - 0.41) + '" width=".82" y="' + (100 - 96 * x[3] / most).toFixed(1) + '" height="' + (96 * x[3] / most).toFixed(1) + '"/>').join('') + '</svg>' +
        '<label class="vh" for="hym">Month of the war</label><input id="hym" type="range" min="0" max="' + last + '" step="1" value="' + st.m + '"><div class="scale num" aria-hidden="true">' + [[0, 'May 1967'], [6, '1968'], [18, '1969'], [30, '1970']].map(v => '<span style="' + spot(v[0] === 0 ? 0 : v[0] + 1) + '">' + v[1] + '</span>').join('') + '</div></div>' +
        '<p class="hy-step"><button type="button" class="btn lite" data-d="-1">Month before</button><button type="button" class="btn lite" data-d="1">Month after</button></p>' +
        '<ul class="key hy-warkey"><li><i class="held"></i>Held by Biafra</li><li><i class="cont"></i>Fought over</li><li><i class="fed"></i>Under the federal government</li><li><svg class="smp" viewBox="0 0 34 16" aria-hidden="true"><path class="hy-east" d="M1 8H33"/></svg>The old Eastern Region, which Biafra claimed</li><li><svg class="smp" viewBox="0 0 34 16" aria-hidden="true"><path class="hy-states" d="M1 8H33"/></svg>Its three new states of May 1967</li><li><svg class="hy-ptkey" viewBox="0 0 16 16" aria-hidden="true"><circle class="hy-pt bia" cx="8" cy="8" r="5"/></svg>Town held by Biafra</li><li><svg class="hy-ptkey" viewBox="0 0 16 16" aria-hidden="true"><circle class="hy-pt fed" cx="8" cy="8" r="5"/></svg>Town under the federal army</li><li><svg class="hy-ptkey" viewBox="0 0 20 20" aria-hidden="true"><circle class="hy-ring" cx="10" cy="10" r="8.500"/><circle class="hy-pt fed" cx="10" cy="10" r="4.500"/></svg>Changed hands this month</li></ul></div>' +
        '<div class="hy-tell" aria-live="polite"></div></div>' +
        '<div class="hy-how"><h2>How this map was made</h2><p>' + (kids ? 'The map is not exact. It was put together from the days on which towns were taken. Between the towns nobody knows where the front ran on each day.' : 'The map is approximate. It was put together from the days on which towns and roads changed hands, as the <a href="#h-sources">Nigeria Year Book, American weekly reports and other sources</a> give them. Each of today’s local government areas counts as a whole, so a front that ran through the middle of one cannot be seen. Between the towns there was bush that nobody really held.') + '</p>' +
        (kids ? '' : '<p>The outlines come from the shapes of the local government areas made by the International Institute of Tropical Agriculture in 2003, and the rivers and Cameroon from Natural Earth. The sea keeps the name that it had at the time. Nigeria has called it the Bight of Bonny since the 1970s.</p>') + '</div>';
      const map = N.$('.hy-field .map', box), tell = N.$('.hy-tell', box), input = N.$('#hym', box), month = m => (m === 31 ? '15 January 1970' : m === 0 ? '30 May 1967' : N.fmt(W.months[m][0]));
      function show(quiet) {
        const m = st.m, mo = W.months[m], view = [0, 0, W.w, W.h], k = (map.clientWidth || 340) / W.w, prev = m ? W.months[m - 1] : null;
        map.innerHTML = warMap(W, m, view, k, { px: k < 0.5 ? 13 : 14.5, label: 'Map of the war, ' + month(m) + ': Biafra holds about ' + N.commas(Math.round(mo[3] / 100) * 100) + ' square miles.' });
        N.$('.hy-month b', box).textContent = month(m); N.$('.hy-month span', box).textContent = m === 0 ? 'Biafra declares independence' : m === last ? 'the war is over' : 'at the end of the month';
        N.$$('.hy-size rect', box).forEach((r, i) => r.classList.toggle('on', i === m));
        input.setAttribute('aria-valuetext', month(m));
        N.$$('[data-d]', box).forEach(b => { const to = m + +b.dataset.d; b.disabled = to < 0 || to > last; });
        const moved = W.towns.map(t => [t, holder(t, m)[1]]).filter(x => x[1]).sort((a, b) => (a[1][2] < b[1][2] ? -1 : 1));
        const events = W.ev[m].map(q => [list()[q[0]], q[1], D.ch[q[0]].e[q[1] - 1], q[0]]).filter(x => !kids || x[2].c), said = kids ? [] : W.said.filter(s => s[0] === m);
        const share = Math.round(100 * mo[3] / east);
        tell.innerHTML = '<p class="hy-sq">' + (m === last ? 'Biafra no longer exists. All its land is back under the federal government.' : (kids ? (m === 0 ? 'Biafra says that it is a country of its own. It claims the whole East.' : 'Biafra still has about ' + (share > 100 ? 'the whole East and the Mid-West' : share + ' of every 100 parts of the East') + '.') : 'By this map Biafra holds about <b>' + area(mo[3]) + '</b>' + (m ? ', ' + (share > 100 ? 'more than the old Eastern Region had' : share + '% of the old Eastern Region') : ', the whole of the old Eastern Region') + '.' + (mo[4] ? ' Another ' + area(mo[4]) + ' are fought over.' : ''))) + '</p>' +
          (said.length ? '<p class="soft">Written at the time: ' + said.map(s => esc(s[1]) + ' (' + s[2].map(x => '<a href="' + esc(D.src[x][2]) + '">source</a>').join(', ') + ')').join('; ') + '.</p>' : '') +
          (moved.length ? '<h2>Towns that changed hands</h2><ul class="hy-towns">' + moved.map(x => '<li><b>' + esc(x[0][0]) + '</b> ' + (x[1][1] === 'f' ? 'taken by the federal army' : 'taken by Biafra') + (x[1][2].length === 10 ? ' on ' + N.fmt(x[1][2]).replace(/ \d{4}$/, '') : '') + '</li>').join('') + '</ul>' : m && m < last && prev && prev[3] === mo[3] ? '<p>The front hardly moved in this month.</p>' : '') +
          (events.length ? '<h2>' + (m === 0 ? 'From 26 May to the end of June 1967' : 'What happened') + '</h2><ul class="hy-mini">' + events.map(x => '<li><a href="#h-' + x[0].i + '--' + x[1] + '">' + sign(x[2].k) + '<span><time class="num">' + (x[2].d.length > 7 ? N.fmt(x[2].d.slice(0, 10)).replace(/ \d{4}$/, '') : 'in this month') + '</time><b>' + esc(x[2].t) + '</b></span></a></li>').join('') + '</ul>' : '<p class="soft">The chapters tell no event of this month.</p>');
        if (!quiet) N.moved('h-war--' + mo[0]);
      }
      input.addEventListener('input', () => { st.m = +input.value; show(); });
      box.addEventListener('click', function (e) {
        const b = e.target.closest('[data-d]'), r = e.target.closest('.hy-size rect');
        if (b) { st.m = Math.max(0, Math.min(last, st.m + +b.dataset.d)); input.value = st.m; show(); }
        if (r) { st.m = +r.dataset.i; input.value = st.m; show(); }
      });
      show(!sub);
    }).catch(e => { console.error(e); if (!gone) failed(box); });
    return () => { gone = true; };
  }

  /* ---------- every event by date ---------- */
  const JUMP = ['1914', '1929', '1939', '1945', '1950', '1954', '1960', '1962', '1964', '1966', '1967', '1968', '1969', '1970'];
  function everything(el) {
    const kids = N.kids(), st = N.state.hyev = N.state.hyev || { q: '', k: -1 }; let gone = false;
    const rows = list().flatMap((c, n) => shown(c).map(x => ({ c, n, e: x[0], i: x[1] }))).sort((a, b) => (a.e[0] < b.e[0] ? -1 : a.e[0] > b.e[0] ? 1 : a.n - b.n || a.i - b.i));
    const box = sheet(el, -1, 'h-events', '<p class="crumb">' + link('history', 'History') + '</p><h1>Everything by date</h1><p>' + (kids ? rows.length + ' things that happened, one after the other.' : 'All ' + rows.length + ' events of the 43 chapters in one list. Choose a kind, or search for a name, a town or a word.') + '</p>');
    const n = N.world.kinds.map((k, i) => rows.filter(r => r.e[2] === i).length);
    N.$('.hy-body', box).innerHTML = '<div class="hy-filter"><p class="filters"><label>Find in the events<input type="search" autocomplete="off" value="' + esc(st.q) + '"></label></p><div class="hy-kinds" role="group" aria-label="Kinds of events">' + N.world.kinds.map((k, i) => (n[i] ? '<button type="button" data-k="' + i + '" aria-pressed="' + (st.k === i) + '">' + sign(i) + esc(kind(i)) + ' <span class="num">' + n[i] + '</span></button>' : '')).join('') + '</div></div><p class="hy-found soft" role="status"></p><nav class="hy-jump" aria-label="Go to a year"></nav><ol class="hy-all"></ol>';
    const input = N.$('input', box), ol = N.$('.hy-all', box);
    const text = r => { const e = tale && tale.ch[r.n].e[r.i - 1]; return N.plain(r.e[1] + ' ' + r.c.t + ' ' + at(r.e[0]) + (e ? ' ' + N.bare(kids ? e.c || '' : e.s + ' ' + (e.q || '')) + ' ' + (e.pl || []).map(p => tale.pl[p][0]).join(' ') + ' ' + (e.p || []).map(p => tale.who[p].n).join(' ') : '')); };
    function show() {
      const q = N.plain(st.q).split(' ').filter(Boolean), some = rows.filter(r => (st.k < 0 || r.e[2] === st.k) && (!q.length || (t => q.every(w => (' ' + t).includes(' ' + w)))(text(r))));
      const years = [...new Set(some.map(r => r.e[0].slice(0, 4)))], jump = JUMP.map(j => years.find(y => y >= j)).filter((y, i, l) => y && l.indexOf(y) === i);
      N.$('.hy-jump', box).innerHTML = jump.length > 3 ? '<span>Go to</span>' + jump.map(y => '<button type="button" class="num" data-y="' + y + '">' + y + '</button>').join('') : '';
      let year = '';
      ol.innerHTML = some.map(function (r) {
        const y = r.e[0].slice(0, 4), head = y !== year ? '<li class="era" id="hy-y' + y + '"><h2 class="num" tabindex="-1">' + y + '</h2></li>' : ''; year = y;
        return head + '<li><a href="#h-' + r.c.i + '--' + r.i + '"><time class="num">' + at(r.e[0]).replace(' ' + y, '').replace(new RegExp('^' + y + '$'), 'in the year') + '</time><span class="hy-dot" title="' + esc(kind(r.e[2])) + '">' + sign(r.e[2]) + '</span><span><b>' + esc(r.e[1]) + '</b><small>Chapter ' + (r.n + 1) + ': ' + esc(r.c.t) + '</small></span></a></li>';
      }).join('');
      N.$('.hy-found', box).textContent = some.length === rows.length ? '' : some.length ? plural(some.length, 'event') : 'No event like that. Try one part of a name, or another kind.';
    }
    input.addEventListener('input', () => { st.q = input.value; show(); });
    box.addEventListener('click', function (e) {
      const b = e.target.closest('[data-k]'), y = e.target.closest('[data-y]');
      if (y) { const h = N.$('#hy-y' + y.dataset.y + ' h2', box); h.scrollIntoView({ block: 'start' }); h.focus({ preventScroll: true }); }
      if (!b) return;
      st.k = st.k === +b.dataset.k ? -1 : +b.dataset.k;
      N.$$('[data-k]', box).forEach(x => x.setAttribute('aria-pressed', +x.dataset.k === st.k)); show();
    });
    show();
    N.tale().then(() => { if (!gone && st.q) show(); }).catch(() => 0);
    return () => { gone = true; };
  }

  /* ---------- who was who ---------- */
  const CLOTH = ['B', 'C', 'M', 'M', 'M', 'M', 'G'];
  function whoswho(el, sub) {
    const kids = N.kids(), memo = N.memo, seen = memo.seen; let gone = false;
    const box = sheet(el, -1, 'h-who', '<p class="crumb">' + link('history', 'History') + '</p><h1>Who was who</h1><p>' + (kids ? 'The people of these years, and what became of them.' : 'The people of the years from 1914 to 1970: what they did in this story, and what became of them.') + '</p>');
    N.tale().then(function (D) {
      if (gone) return;
      const all = list(), life = w => (w.y[0] && w.y[1] ? N.year(w.y[0]) + ' to ' + N.year(w.y[1]) : w.y[0] ? 'born ' + N.year(w.y[0]) : w.y[1] ? 'died ' + N.year(w.y[1]) : '');
      const item = function (w, i) {
        const p = w.go.startsWith('p-') ? N.byId[w.go.slice(2)] : null;
        return '<li id="hy-w-' + w.i + '" data-t="' + esc(N.plain(w.n + ' ' + N.bare(w.r) + ' ' + N.bare(w.f))) + '">' + (p && p.ph ? N.face(p) : '<canvas class="face" data-w="' + i + '" aria-hidden="true"></canvas>') + '<div><h3>' + (w.go ? link(w.go, esc(w.n)) : esc(w.n)) + '</h3>' + (life(w) ? '<p class="hy-life num">' + life(w) + '</p>' : '') + '<p>' + N.rich(w.r) + (w.f ? ' ' + N.rich(w.f) : '') + '</p>' +
          '<p class="hy-in">' + (w.c.length > 1 ? 'Chapters ' : 'Chapter ') + w.c.map(c => '<a href="#h-' + all[c].i + '" title="' + esc(all[c].t) + '">' + (c + 1) + '</a>').join(', ') + '</p>' + (kids || !w.x.length ? '' : sources(D, w.x)) + '</div></li>';
      };
      N.$('.hy-body', box).innerHTML = '<p class="filters"><label>Find a person<input type="search" autocomplete="off"></label></p><div class="hy-legend"><p>Where there is no free photo, a piece of cloth stands in for the face:</p>' + N.colours(['B', 'C', 'M']).replace('Civilians', 'Politicians and other civilians').replace('British rule', 'British rulers').replace('</ul>', '<li><i class="g"></i>From outside</li></ul>') + '</div>' +
        D.groups.map((g, k) => '<section class="hy-group"><h2>' + esc(g[kids ? 1 : 0]) + '</h2><ul class="hy-people">' + D.who.map((w, i) => (w.g === k ? item(w, i) : '')).join('') + '</ul></section>').join('') + '<p class="none" hidden>No one by that name in this history. <a href="#people">Search among all people</a>.</p>';
      N.$$('canvas[data-w]', box).forEach(c => { const w = D.who[+c.dataset.w]; N.weaveLater(c, () => N.portrait(c, { n: w.n, kind: CLOTH[w.g] })); });
      const input = N.$('input', box);
      const pick = function () {
        const q = N.plain(memo.q = input.value); let n = 0;
        N.$$('.hy-group', box).forEach(function (g) { let k = 0; N.$$('.hy-people > li', g).forEach(li => { const on = li.dataset.t.includes(q); li.hidden = !on; k += on; }); g.hidden = !k; n += k; });
        N.$('.none', box).hidden = n > 0;
      };
      input.addEventListener('input', pick);
      if (memo.q) { input.value = memo.q; pick(); }
      const li = sub && N.$('#hy-w-' + sub, box);
      if (li) requestAnimationFrame(() => requestAnimationFrame(() => { if (gone) return; li.classList.add('on'); if (!seen) li.scrollIntoView({ block: 'center' }); }));
    }).catch(e => { console.error(e); if (!gone) failed(box); });
    return () => { gone = true; };
  }

  /* ---------- what is in dispute ---------- */
  function dispute(el, sub) {
    const kids = N.kids(), seen = N.memo.seen; let gone = false;
    const box = sheet(el, -1, 'h-dispute', '<p class="crumb">' + link('history', 'History') + '</p><h1>What is in dispute</h1><p>' + (kids ? 'For many things nobody knows the exact number. Here you can see who says what.' : 'Nobody counted the dead of these years with care, and those who gave numbers often had a reason to make them high or low. Here the numbers stand side by side, with the name of the one who gave each of them.') + '</p>');
    N.tale().then(function (D) {
      if (gone) return;
      const all = list();
      N.$('.hy-body', box).innerHTML = '<div class="hy-nums">' + D.num.map(q => '<section id="hy-n-' + q.i + '"><p class="hy-at"><time class="num">' + esc(q.w) + '</time>' + link('h-' + all[q.c].i, 'Chapter ' + (q.c + 1)) + '</p><h2>' + esc(q.t) + '</h2>' + (kids ? '<p>' + N.rich(q.k) + '</p>' : '<ul class="hy-figs">' + q.f.map(f => '<li><b class="num">' + esc(f[0]) + '</b><span>' + N.rich(f[1]) + (f[2].length ? ' <small>' + f[2].map(x => { const s = D.src[x]; return s[2] ? '<a href="' + esc(s[2]) + '">' + esc(s[0]) + '</a>' : esc(s[0]); }).join('; ') + '</small>' : '') + '</span></li>').join('') + '</ul><p>' + N.rich(q.s) + '</p>') + '</section>').join('') + '</div>' +
        (kids ? '' : '<h2 class="hy-second">Where the sources do not agree on what happened</h2><p>' + D.ch.reduce((n, c) => n + c.e.filter(e => e.q).length, 0) + ' notes from the chapters. Each one also stands under its event.</p>' + N.world.parts.map((p, i) => '<details class="hy-notes"><summary>Part ' + (i + 1) + ': ' + esc(p[0]) + '</summary><ul>' + D.ch.flatMap((c, n) => (c.p === i ? c.e.map((e, j) => (e.q ? '<li><b>' + link('h-' + c.i + '--' + (j + 1), esc(e.t)) + '</b>, ' + at(e.d) + '. ' + N.rich(e.q) + '</li>' : '')) : [])).join('') + '</ul></details>').join(''));
      const s = sub && N.$('#hy-n-' + sub, box);
      if (s && !seen) requestAnimationFrame(() => requestAnimationFrame(() => { if (!gone) s.scrollIntoView({ block: 'start' }); }));
    }).catch(e => { console.error(e); if (!gone) failed(box); });
    return () => { gone = true; };
  }

  /* ---------- the sources, and how the history was made ---------- */
  function origins(el) {
    const kids = N.kids(); let gone = false;
    const box = sheet(el, -1, 'h-sources', '<p class="crumb">' + link('history', 'History') + '</p><h1>Sources</h1><p>' + (kids ? 'A history is only as good as the papers and people it comes from.' : 'Where this history comes from, and how it was put together.') + '</p>');
    N.tale().then(function (D) {
      if (gone) return;
      const S = D.src.slice(), wiki = S.filter(s => s[1] === 'Wikipedia'), weekly = S.filter(s => /^Weekly report of/.test(s[0])), rest = S.filter(s => !wiki.includes(s) && !weekly.includes(s)), by = (a, b) => (N.plain(a[0]) < N.plain(b[0]) ? -1 : 1);
      const when = s => { const m = s[0].match(/(\d+) (\w+) (\d+)$/); return m[3] + pad('JanFebMarAprMayJunJulAugSepOctNovDec'.indexOf(m[2].slice(0, 3)) / 3 + 1) + pad(m[1]); };
      const box2 = (t, l) => '<details class="hy-notes"><summary>' + t + ' (' + l.length + ')</summary><ul class="srcs">' + l.map(source).join('') + '</ul></details>';
      N.$('.hy-body', box).innerHTML = '<div class="hy-text"><h2>How it was made</h2><p>This history began with a document called “The challenge of Nigeria”, the written text of four videos that tell the story from 1914 to the end of the civil war. It does not name its author. Every event in it was compared with other sources, and events that it leaves out were added: peace talks, relief flights, laws, strikes and what came after the war. All texts here were written new for this encyclopedia.</p>' +
        '<p>The most useful sources were the ones made at the time: the weekly reports of American observers, which were secret then and are open now, the Nigeria Year Books of 1966, 1967 and 1969, reports of TIME magazine, the official record of the talks at Aburi and a report of the Nigerian police on the coup of January 1966. Encyclopedia pages helped with names and dates.</p>' +
        '<p>Every one of these has a point of view. The Year Books were printed in Lagos and speak for the federal side. The Americans wrote for their own government. Many books and web pages are by people who took part or lost family. So when two sources differ, the page says so, and it names who gave a number. An accusation against a person stands beside that person’s answer, where one is known. Whether the killings and the hunger were a genocide is still argued about, and the chapters tell who says so and who denies it.</p>' +
        '<h2>What is not certain</h2><p>' + D.ch.reduce((n, c) => n + c.e.filter(e => e.q).length, 0) + ' events carry a note where the sources differ or where a day is an estimate. ' + link('h-dispute', 'All the notes and the numbers in dispute') + ' stand together on one page. The ' + link('h-war', 'map of the war') + ' is approximate.</p></div>' +
        '<h2>All ' + S.length + ' sources</h2>' + box2('Books, papers, reports and web pages', rest.sort(by)) + box2('Weekly reports of American observers, 1966 to 1970', weekly.sort((a, b) => (when(a) < when(b) ? -1 : 1))) + box2('Pages of Wikipedia', wiki.sort(by));
    }).catch(e => { console.error(e); if (!gone) failed(box); });
    return () => { gone = true; };
  }

  /* ---------- routes ---------- */
  const PAGES = { events: everything, war, who: whoswho, dispute, sources: origins };
  N.pages.h = function (el, arg) {
    const [id, sub] = arg.split('--');
    if (PAGES[id]) return PAGES[id](el, sub || '');
    const n = list().findIndex(c => c.i === id);
    return n < 0 ? N.pages.lost(el, 'h-' + arg) : chapter(el, n, sub);
  };

  /* ---------- what the other pages need ---------- */
  N.told = {
    /** the chapters that tell of a day in the timeline */
    day: d => list().filter(c => c.ev[d]).map(c => link('h-' + c.i + '--' + c.ev[d], esc(c.t))),
    person: id => list().map((c, n) => [c, n]).filter(x => x[0].pe.includes(id)),
    star: id => list().map((c, n) => [c, n]).filter(x => x[0].st.includes(id)),
    /** the chapters of a period: those with at least half of their events in it, and before 1967 also those that end in it */
    span: (a, b) => list().map((c, n) => [c, n]).filter(function (x) { const on = x[0].e.map(e => { const d = N.num(e[0].slice(0, 10)); return d >= a - 0.001 && d < b; }); return on.filter(Boolean).length * 2 >= on.length || (a < 1967 && on[on.length - 1]); }),
    /** the chapter to go on with, or null */
    next: () => nextUp(),
    /** a box with the chapters of a period */
    box: (a, b, title) => { const some = N.told.span(a, b); return some.length ? '<h2 style="margin:32px 0 10px">' + title + '</h2>' + N.told.chips(some) : ''; },
    /** the six parts on the first page, each beside the cloth of those who ruled */
    six: () => '<ol class="hy-six">' + N.world.parts.map(function (p, i) {
      const mine = list().filter(c => c.p === i), runs = [];
      mine.forEach(c => { const l = runs[runs.length - 1]; if (l && l[0] === c.r) l[1]++; else runs.push([c.r, 1]); });
      return '<li><span class="hy-thread" aria-hidden="true">' + runs.map(r => '<i class="t' + r[0] + '" style="flex:' + r[1] + '"></i>').join('') + '</span><a href="#history" data-hypart="' + i + '"><small class="num">Part ' + (i + 1) + '</small><b>' + esc(p[0]) + '</b><span class="num">' + esc(p[1]) + '</span><span>' + mine.length + ' chapters</span></a></li>';
    }).join('') + '</ol>',
    chips: some => '<ul class="chips">' + some.map(x => '<li><a href="#h-' + x[0].i + '">' + (x[1] + 1) + '. ' + esc(x[0].t) + '</a></li>').join('') + '</ul>'
  };
})();
