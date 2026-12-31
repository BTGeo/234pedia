/* The way back. Each page that was opened stands in a list, with what it takes to show it again as it was left: the place, the
   link that was followed, the open parts, and what the page itself keeps in N.memo. The button Back in the top bar goes along
   this list, and the pages come back in the same way when the reader uses the buttons of the browser. */
(function () {
  'use strict';
  const N = window.Nigeriana, root = document.documentElement, main = document.getElementById('main'), button = document.querySelector('.back-btn');
  const KEY = 'nigeriana-way', alone = window.top === window, narrow = w => w <= 760;
  /* orders for the page that comes next; they do not belong to the page that gave them */
  const ORDERS = ['event', 'word', 'seek', 'nat', 'dict'];
  let way = [], at = -1, aim = -1, asked = null, link = null, old = null, show = null, spot = 0, turn = 0, begun = 0;
  N.memo = {};

  const links = go => N.$$('a', main).filter(a => a.getAttribute('href') === '#' + go);
  /** whether a link moves with the page; one in a part that stands still or scrolls by itself says nothing about the place */
  const moves = function (a) {
    for (let x = a; x && x !== main; x = x.parentElement) { const s = getComputedStyle(x); if (/sticky|fixed/.test(s.position) || /auto|scroll/.test(s.overflowY)) return false; }
    return true;
  };
  const asks = go => { asked = { go, t: performance.now() }; };
  addEventListener('click', function (e) {
    const a = e.target.closest && e.target.closest('a[href^="#"]'); link = null;
    if (!a || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const go = a.getAttribute('href').slice(1); asks(go);
    if (main.contains(a)) link = { go, nth: links(go).indexOf(a), top: moves(a) ? Math.round(a.getBoundingClientRect().top) : null };
  }, true);

  /** what the pages remember in N.state, without the orders */
  const state = function () { const s = Object.assign({}, N.state); ORDERS.forEach(k => delete s[k]); return JSON.stringify(s); };

  /** writes down how the page on the screen looks at this moment */
  function note() {
    const e = way[at], h = N.$('h1', main), menu = N.$('.hy-nav > details', main);
    if (!e) return;
    const door = N.nav.find(x => x[0] === e.i);
    e.t = e.i === 'home' ? '' : door ? door[3] || door[1] : h ? h.textContent.trim() + (/^(star|galaxy)-/.test(e.i) ? ', in the galaxy' : '') : '';
    Object.assign(e, { y: Math.round(scrollY), h: root.scrollHeight, w: innerWidth, kids: N.kids(), open: N.$$('details', main).map(d => +d.open), menu: menu ? menu.scrollTop : 0 });
  }

  /** where the browser stands in its own list, as far as this window belongs to the encyclopedia alone */
  const place = () => (alone && window.navigation && navigation.currentEntry ? navigation.currentEntry.index : 0);
  /** the step that brought the reader here when no link of the encyclopedia did: the browser went back or on */
  function step(raw) {
    const n = place(), on = n > spot; spot = n;
    if (aim >= 0 && way[aim] && way[aim].i === raw) return aim;
    if (asked && asked.go === raw && performance.now() - asked.t < 1000) return -1;
    for (let d = 1; d <= (alone ? 3 : 1); d++) for (const k of on ? [at + d, at - d] : [at - d, at + d]) if (way[k] && way[k].i === raw) return k;
    return -1;
  }
  /** the page at this address takes its place in the list; says whether it is shown again. how: 'stay', the same page drawn anew;
      'again', the same address from its top */
  function enter(raw, how) {
    const from = way[at];
    if (how === 'stay' && from) { N.memo = from.m; from.was = from.drawn; from.drawn = innerWidth; return true; }
    if (from) { from.a = link && link.go === raw ? link : null; from.s = state(); }
    let n = how === 'again' ? -1 : step(raw);
    /* after a reload the list of before goes on, if it ends with this page */
    if (old) {
      const o = old, same = n < 0 && o.list[o.at].i === raw && !(asked && asked.go === raw);
      if (same || raw !== 'home' || from) old = null;
      if (same) { way = o.list; n = o.at; }
    }
    if (how === 'again' && from) way[at] = { i: raw, m: {} }; else if (n >= 0) at = n; else { way.length = at + 1; way.push({ i: raw, m: {} }); at++; }
    aim = -1; asked = link = null;
    const e = way[at]; N.memo = e.m = e.m || {}; e.was = e.drawn; e.drawn = innerWidth;
    if (n < 0 || e.y == null) return false;
    if (e.s) Object.assign(N.state, JSON.parse(e.s));
    return true;
  }

  /** brings the page to the place at which it was left. A page that still loads gets there as soon as it is long enough,
      and the reader who starts to move about is left alone */
  function settle(stay) {
    const e = way[at], mine = ++turn; let ready = false, calm = 0, tall = 0, last = 0;
    begun = performance.now(); if (!stay) main.focus({ preventScroll: true });
    (function move() {
      if (mine !== turn) return;
      const t = performance.now() - begun, parts = N.$$('details', main), same = e.w === innerWidth && e.kids === N.kids();
      if (!ready && parts.length === e.open.length) {
        ready = true;
        if (narrow(e.was) === narrow(innerWidth)) parts.forEach((d, i) => { if (d.open !== !!e.open[i]) d.open = !!e.open[i]; });
        const menu = N.$('.hy-nav > details', main); if (menu && e.menu) menu.scrollTop = e.menu;
      }
      const a = !stay && e.a ? links(e.a.go)[e.a.nth] : null, h = root.scrollHeight, most = Math.max(0, h - innerHeight), like = same && Math.abs(h - e.h) < 3;
      /* a page of the same length that stands elsewhere now was moved by the reader, with the scroll bar */
      if (t > 120 && h === tall && Math.abs(scrollY - last) > 2) return;
      if (a && [main, N.$('h1', main), document.body, null].includes(document.activeElement)) a.focus({ preventScroll: true });
      const y = like || !a || e.a.top === null ? (same ? e.y : e.y * h / e.h) : scrollY + a.getBoundingClientRect().top - e.a.top, to = Math.max(0, Math.min(most, Math.round(y)));
      calm = h === tall && Math.abs(scrollY - to) < 2 ? calm + 1 : 0; tall = h;
      if (!calm) scrollTo(0, to);
      last = scrollY;
      if (calm < 12 || (!like && t < 1500) || (same && most < e.y - 2 && t < 15000)) { if (t < 2000) requestAnimationFrame(move); else setTimeout(move, 200); }
    })();
  }
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(k => addEventListener(k, () => { if (performance.now() - begun > 120) turn++; }, { capture: true, passive: true }));

  function back() {
    /* whoever came in through a link to one page finds the first page behind it */
    if (at < 1) { if (!way[at] || way[at].i === 'home') return; way.unshift({ i: 'home', m: {} }); at = 1; }
    note(); aim = at - 1;
    const go = way[aim].i, same = go === way[at].i, nav = alone && window.navigation, last = nav && nav.currentEntry && nav.entries()[nav.currentEntry.index - 1];
    /* the browser takes the step itself where this window belongs to the encyclopedia alone and its last step leads to the same page */
    if (last && last.sameDocument && (last.url.split('#')[1] || 'home') === go) history.back(); else if (!same) location.replace('#' + go);
    if (same) show();
  }
  /** the button says where it leads; and a page that is drawn again finds N.memo.seen */
  function sign() {
    N.memo.seen = 1;
    const e = way[at - 1], on = !!e || !!way[at] && way[at].i !== 'home', name = 'Back' + (!on ? '' : ' to ' + (!e || e.i === 'home' ? 'the first page' : e.t || 'the page before'));
    button.disabled = !on; button.setAttribute('aria-label', name); if (on) button.title = name; else button.removeAttribute('title');
  }

  /** the list for the time after a reload */
  const pack = function () { const from = Math.max(0, at - 59); if (at < 0) return null; note(); way[at].s = state(); return { at: at - from, list: way.slice(from, at + 1) }; };
  N.way = {
    note, enter, settle, sign, ask: asks, pack,
    /** a slider has changed the address of the page, which is still the same page */
    moved(id) { if (way[at]) way[at].i = id; asked = link = null; },
    /** the reader has jumped to another place of the same page; the place before it was written down already */
    jump(id) {
      const from = way[at]; from.a = link && link.go === id ? link : null; from.s = state(); spot = place();
      way.length = at + 1; way.push({ i: id, m: from.m, drawn: innerWidth }); at++; aim = -1; asked = link = null; sign();
    },
    start(render, kept) {
      show = render; old = kept || null;
      try { history.scrollRestoration = 'manual'; } catch (e) { /* the page finds its place a moment later */ }
      if (!old) try { const how = performance.getEntriesByType('navigation')[0]; if (how && how.type !== 'navigate') old = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { /* no list to go on with */ }
      if (!old || !old.list || !old.list[old.at]) old = null;
      addEventListener('pagehide', () => { try { sessionStorage.setItem(KEY, JSON.stringify(pack())); } catch (e) { /* the list lasts as long as the page */ } });
      button.addEventListener('click', back);
    }
  };
})();
