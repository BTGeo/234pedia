/* Old newspapers: front pages with what they said and what followed (#newspapers, one entry #paper-lumumba), and a finder for every issue
   that stands on Wikimedia Commons. Texts: work/txt/newspapers.txt, turned into world.json (npe, npp, npx) and data/newspapers.json by work/newspapers.py.
   A whole page is never shown here, only a small picture beside words about it, and a link to where the page can be read. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc, W = () => N.world;
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const paper = i => W().npp.find(p => p.i === i), file = f => 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(f.replace(/ /g, '_'));
  const TIMES = [['', 'All', '0', '9'], ['b', 'Before independence', '0', '1960-10-01'], ['r', 'The first republic', '1960-10-01', '1966-01-15'], ['m', 'Under soldiers', '1966-01-15', '1979-10-01'], ['l', '1989 and later', '1979-10-01', '9']];
  const link = e => '<a href="#paper-' + e.i + '">' + esc(paper(e.p).n) + ', ' + N.fmt(e.d) + '</a>';
  N.paperName = e => 'Front page, ' + paper(e.p).n + ', ' + N.fmt(e.d);
  /** the front pages that tell of an event of that day */
  N.papersOf = d => W().npe.filter(e => (e.v || e.d) === d);
  N.paperLine = d => { const l = N.papersOf(d); return l.length ? '<p class="tl-more">On the front page: ' + l.map(e => '“' + esc(e.t) + '”, ' + link(e)).join('; ') + '</p>' : ''; };
  /** the front pages that name a person, for the article */
  N.papersFor = id => { const l = W().npe.filter(e => (e.pe || []).includes(id)); return l.length ? '<h2>On old front pages</h2><ul>' + l.map(e => '<li>' + link(e) + ': “' + esc(e.t) + '”</li>').join('') + '</ul>' : ''; };

  /* ---------- the finder ---------- */
  let made;
  /** every issue: { n: name in the file, p: paper, d: day, f: file }, in the order of the days */
  const issues = () => made ? Promise.resolve(made) : N.extra('newspapers.json').then(function (D) {
    const all = [];
    D.rows.forEach(function (r) {
      let t = Date.parse(r[2] + 'T00:00:00Z');
      ['0'].concat(r[3] ? r[3].split(' ') : []).forEach(function (g) {
        t += g * 864e5; const d = new Date(t).toISOString().slice(0, 10), k = +d.slice(8), end = k > 10 && k < 20 ? 'th' : ['th', 'st', 'nd', 'rd'][k % 10] || 'th';
        all.push({ p: r[1], d, f: D.odd[d + ' ' + r[0]] || k + end + ' ' + MON[+d.slice(5, 7) - 1] + ' ' + d.slice(0, 4) + ' ' + r[0] + '.pdf' });
      });
    });
    return (made = all.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0)));
  });
  N.issues = issues;
  /** a line for the page Any day: the issues of just that day */
  N.papersOn = (d, box) => { box.innerHTML = ''; if (d < '1948' || d > '1976-12') return; issues().then(function (L) {
    if (!box.isConnected || box.dataset.d !== d) return;
    const l = L.filter(x => x.d === d);
    box.innerHTML = l.length ? '<h2 style="margin-top:28px">Newspapers of this day</h2><p>' + l.map(x => '<a href="' + esc(file(x.f)) + '">' + esc(paper(x.p).n) + '</a>').join(', ') + '. <span class="soft small">The scans are on Wikimedia Commons. <a href="#newspapers">More old newspapers</a></span></p>' : '';
  }).catch(() => 0); };
  function finder(box, memo) {
    const pick = N.$('.np-paper', box), year = N.$('.np-year', box), out = N.$('.np-out', box);
    issues().then(function (L) {
      if (!box.isConnected) return;
      const years = L.reduce((o, x) => { const y = x.d.slice(0, 4); o[y] = (o[y] || 0) + 1; return o; }, {}), per = L.reduce((o, x) => { o[x.p] = (o[x.p] || 0) + 1; return o; }, {});
      const fill = function () {
        const p = memo.p || '', y = memo.y || '1960', has = new Set(L.filter(x => !p || x.p === p).map(x => x.d.slice(0, 4)));
        pick.innerHTML = '<option value="">All papers</option>' + W().npp.filter(x => per[x.i]).sort((a, b) => a.n.localeCompare(b.n)).map(x => '<option value="' + x.i + '">' + esc(x.n) + ' (' + per[x.i] + ')</option>').join('');
        year.innerHTML = Object.keys(years).map(v => '<option' + (has.has(v) ? '' : ' disabled') + '>' + v + '</option>').join('');
        memo.y = has.has(y) ? y : [...has][0]; pick.value = p; year.value = memo.y;
        const l = L.filter(x => (!p || x.p === p) && x.d.startsWith(memo.y)), names = [...new Set(l.map(x => x.p))];
        out.innerHTML = '<p aria-live="polite"><b class="num">' + l.length + '</b> ' + (l.length === 1 ? 'issue' : 'issues') + ' from ' + memo.y + '. Press a day to open the newspaper.</p>' + names.map(function (n) {
          const of = l.filter(x => x.p === n), months = [...new Set(of.map(x => x.d.slice(5, 7)))];
          return '<details' + (names.length === 1 ? ' open' : '') + '><summary>' + esc(paper(n).n) + ' <span class="soft num">' + of.length + '</span></summary><dl class="np-days">' + months.map(m => '<div><dt>' + MON[m - 1] + '</dt><dd class="num">' + of.filter(x => x.d.slice(5, 7) === m).map(x => '<a href="' + esc(file(x.f)) + '" aria-label="' + esc(paper(n).n + ', ' + N.fmt(x.d)) + '">' + +x.d.slice(8) + '</a>').join('') + '</dd></div>').join('') + '</dl></details>';
        }).join('');
      };
      fill();
      pick.addEventListener('change', () => { memo.p = pick.value; fill(); }); year.addEventListener('change', () => { memo.y = year.value; fill(); });
    }).catch(() => { if (box.isConnected) { out.innerHTML = '<p>The list did not load. <button type="button" class="btn">Try again</button></p>'; N.$('button', out).addEventListener('click', () => finder(box, memo)); } });
  }

  /* ---------- one entry ---------- */
  function entry(e, kids) {
    const p = paper(e.p), X = W().npx, at = e.u || (e.f && file(e.f)), m = e.m;
    const pic = '<span class="np-pic" role="img" aria-label="Small picture of the front page" data-sheet="' + m[0] + '" style="aspect-ratio:300/' + m[2] + ';background-position:' + m[1] * 20 + '% 0"></span>';
    return '<li id="paper-' + e.i + '" tabindex="-1" data-d="' + e.d + '">' + (at ? '<a class="np-a" href="' + esc(at) + '" tabindex="-1">' + pic + '</a>' : pic) + '<div><p class="np-when"><time class="num">' + N.fmt(e.d) + '</time><b>' + esc(p.n) + '</b>' + (e.n && !kids ? '<span class="soft num">' + esc(e.n) + '</span>' : '') + '</p><h3>“' + esc(e.t) + '”</h3>' +
      (kids ? '<p>' + N.rich(e.k) + '</p><p class="soft small">' + N.rich(p.k) + '</p>'
        : '<p class="crit-a"><b>The page</b> ' + N.rich(e.s) + '</p><p class="crit-a"><b>What followed</b> ' + N.rich(e.a) + '</p>' + (e.q ? '<p class="crit-a"><b>Not certain</b> ' + N.rich(e.q) + '</p>' : '') + '<p class="crit-a"><b>Whose paper</b> ' + N.rich(p.s) + '</p>') +
      (e.h ? '<p class="small">In the encyclopedia: ' + e.h.map(h => '<a href="#' + h[0] + '">' + esc(h[1]) + '</a>').join('; ') + '</p>' : '') +
      '<p class="small">' + (at ? '<a href="' + esc(at) + '">' + (e.u ? 'See the page at Archivi.ng' : 'Read the whole newspaper on Wikimedia Commons') + '</a>' : 'We know of no place on the web where the whole page may be read. The picture was sent to us from the Instagram account startarchiving.') + '</p>' +
      (kids || !e.x ? '' : '<p class="soft small">' + (e.x.length > 1 ? 'Sources for what followed: ' : 'Source for what followed: ') + e.x.map(x => '<a href="' + esc(X[x][1]) + '">' + esc(X[x][0]) + '</a>').join('; ') + '</p>') + '</div></li>';
  }

  N.pages.newspapers = function (el, id) {
    const kids = N.kids(), memo = N.memo, L = W().npe, X = W().npx, all = N.commas(W().npn);
    if (id && !L.some(e => e.i === id)) return N.pages.lost(el, 'paper-' + id);
    el.innerHTML = '<div class="wrap page"><p class="crumb"><a href="#subject-history">History</a></p><h1>Old newspapers</h1><p style="max-width:57ch;margin-top:10px">' +
      (kids ? 'What did people read on the day it happened? Here are ' + L.length + ' front pages. A newspaper is not always right! Each one belonged to somebody, and that person had friends and enemies.'
        : L.length + ' front pages, from the death of Gandhi to the courts of Anambra: what they said on the day, and what became of it. Nearly every paper belonged to a party, a government or a man who wanted to govern. So look at who owned the page before you believe it, and look at what is missing from it.') + '</p>' +
      '<p><button type="button" class="btn np-go">Find a paper from any day</button></p>' +
      '<div class="chips np-pick" role="group" aria-label="Show">' + TIMES.map(t => '<button type="button" data-k="' + t[0] + '">' + t[1] + ' <span class="soft num" style="margin-left:7px">' + L.filter(e => e.d >= t[2] && e.d < t[3]).length + '</span></button>').join('') + '</div>' +
      '<h2 class="vh">The front pages</h2><ul class="np-list">' + L.map(e => entry(e, kids)).join('') + '</ul>' +
      '<section class="np-find"><h2 tabindex="-1">Find a paper from any day</h2><p style="max-width:57ch">' + (kids ? 'The National Library of Nigeria keeps old newspapers. ' + all + ' of them can be read on the web for free.' : all + ' whole newspapers from 1948 to 1976 can be read for free on Wikimedia Commons. They are scans of the copies in the National Library of Nigeria. We have read the front pages above and not the rest, so nobody here has checked what the others say.') + '</p>' +
      '<div class="filters"><label>Paper<select class="np-paper"></select></label><label>Year<select class="np-year"></select></label></div><div class="np-out"><p>One moment…</p></div>' +
      (kids ? '' : '<p class="soft small" style="max-width:66ch">There is nothing from 1949 to 1953, from 1956 or from 1967 to 1969. So the civil war is missing, the years about which most is still argued. For other years only some months are there. One file is left out, because its name gives a day that never was, 29 February 1965. The days come from the names of the files, and a few of those may be wrong.</p>') + '</section>' +
      (kids ? '' : '<section><h2 style="margin:44px 0 6px">Who owned the papers</h2><ul class="np-own">' + W().npp.map(p => '<li><b>' + esc(p.n) + '</b><p>' + N.rich(p.s) + '</p>' + (p.x ? '<p class="soft small">' + (p.x.length > 1 ? 'Sources: ' : 'Source: ') + p.x.map(x => '<a href="' + esc(X[x][1]) + '">' + esc(X[x][0]) + '</a>').join('; ') + '</p>' : '') + '</li>').join('') + '</ul></section>' +
        '<section><h2 style="margin:44px 0 6px">Why the pictures are small</h2><p style="max-width:57ch">A newspaper belongs to those who made it, or to their heirs, for many years. We show a small picture beside our own words, quote a few words, and send you to the place where the page can be read. The scans on Wikimedia Commons are free to use in Nigeria by its law, but some of them may still be protected in the United States, where Commons is run. One has been put up for deletion for that reason. If a link leads to nothing, that is why.</p>' +
        '<p style="max-width:57ch">What a page claims about a person is the claim of that paper. It is not our finding. No other front page about a candidate of 2027 has been found or sent yet; each will be treated like the one that is here. If you own a page and do not want it shown, or if you have an old paper at home, write to the address at the foot of this page.</p></section>') + '</div>';
    N.$$('.np-pic', el).forEach(p => { p.style.backgroundImage = 'none'; });
    /* a sheet of six pictures is fetched when the first of them comes near */
    const show1 = p => { p.style.backgroundImage = 'url("' + N.photo({ i: 'papers-' + p.dataset.sheet, ph: 2 }) + '")'; };
    let eye = null;
    if ('IntersectionObserver' in window) { eye = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { eye.unobserve(x.target); show1(x.target); } }), { rootMargin: '400px' }); N.$$('.np-pic', el).forEach(p => eye.observe(p)); } else N.$$('.np-pic', el).forEach(show1);
    const rows = N.$$('.np-list > li', el), picks = N.$$('.np-pick button', el);
    const show = function (k) {
      memo.kind = k; const t = TIMES.find(x => x[0] === k);
      rows.forEach(r => { r.hidden = r.dataset.d < t[2] || r.dataset.d >= t[3]; });
      picks.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
    };
    picks.forEach(b => b.addEventListener('click', () => show(b.dataset.k)));
    show(memo.kind || '');
    finder(N.$('.np-find', el), memo);
    N.$('.np-go', el).addEventListener('click', () => { const h = N.$('.np-find h2', el); h.focus({ preventScroll: true }); h.scrollIntoView({ block: 'start' }); });
    const row = id && document.getElementById('paper-' + id);
    if (row) { if (row.hidden) show(''); setTimeout(function () { if (row.isConnected && window.scrollY < 2) { row.focus({ preventScroll: true }); row.scrollIntoView({ block: 'start' }); } }, 0); }
    return () => { if (eye) eye.disconnect(); };
  };
  N.pages.paper = N.pages.newspapers;
})();
