/* The year you were born (#born, one year #born-1984): who ruled, what petrol, money and work were worth, the news, and who was born.
   Numbers and news: work/txt/years.txt, turned into data/years.json by work/years.py. Events come from the timeline and the chapters, births from the people.
   What has no source is called "not known" here, with the reason, and never filled with a guess. N.yearBook() and N.yearFacts(D, y) can serve other pages. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc, W = () => N.world, FIRST = 1914, last = () => +N.today.slice(0, 4);
  const years = N.yearBook = () => N.extra('years.json');
  /** N1,366.67, N145, 9.5 kobo */
  const money = N.naira = n => (n < 1 ? +(n * 100).toFixed(1) + ' kobo' : 'N' + (n % 1 ? N.commas(Math.floor(n)) + (n - Math.floor(n)).toFixed(2).slice(1) : N.commas(n)));
  /** three figures are enough for a number that was worked out */
  const round = n => { const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1)); return n < 10 ? +n.toFixed(1) : Math.round(n / p) * p; };
  const from = (D, l) => l.map(i => '<a href="' + esc(D.src[i][1]) + '">' + esc(D.src[i][0]) + '</a>').join('; ');
  const idx = (D, k) => D.src.findIndex(s => s[0].startsWith(k));
  /** what is known of the money of a year. A price holds until the next one */
  N.yearFacts = function (D, y) {
    const P = D.petrol, own = P.filter(p => +p.d.slice(0, 4) === y), upto = P.filter(p => +p.d.slice(0, 4) <= y), end = upto[upto.length - 1] || null, wage = D.wage.find(w => w.a <= y && y <= w.b) || null, c = D.cpi, i = y - 1960;
    return { own, end, before: P.filter(p => +p.d.slice(0, 4) < y).pop() || null, wage, now: P[P.length - 1], litres: end && wage && wage.n ? wage.n / end.n : 0,
      dollar: D.fx[y - 1971] || (y >= 1950 && y < 1971 ? 0.714 : 0), people: D.pop[i] || 0, worth: c[i] ? c[c.length - 1] / c[i] : 0 };
  };

  const when = d => (d.length === 4 ? 'During the year' : N.fmt(d).replace(/ \d{4}$/, ''));
  const li = (d, head, html) => '<li><b class="num">' + when(d) + '</b><div>' + (head ? '<h3>' + head + '</h3>' : '') + html + '</div></li>';
  const row = (name, big, text, mark) => '<div><dt>' + name + '</dt><dd><b class="bn-big num">' + big + '</b>' + (mark || '') + text + '</dd></div>';

  function rulers(y, kids) {
    const R = N.rulers().filter(r => r.B > y + 0.001 && r.A < y + 0.999), free = y === 1960;
    /* the order in which they ruled, with the day on which one gave way to the next */
    return '<section><h2>' + (kids ? 'Who was in charge' : 'Who ruled') + '</h2><ul class="folk bn-rule">' + R.map(function (r) {
      const a = r.A > y + 0.003, b = r.B < y + 0.997 && r.B < N.num('now') - 0.01, t = r.t, say = (a ? 'from ' + N.fmt(r.t.a.length === 10 && Math.floor(r.A) === y ? (r.t.a.startsWith(y) ? r.t.a : y + '-10-01') : String(y)).replace(/ \d{4}$/, '') : '') + (b ? (a ? ' ' : '') + 'until ' + (r.t.b !== 'now' && r.t.b.startsWith(String(y)) && !free ? N.fmt(r.t.b) : N.fmt(free ? '1960-10-01' : String(y))).replace(/ \d{4}$/, '') : '');
      return '<li><a href="#p-' + r.p.i + '">' + N.face(r.p) + '<span><b>' + N.nice(r.p) + '</b><small>' + esc(t.l) + (say ? ', ' + say : '') + '</small>' + (r.why && !kids ? '<small>' + esc(r.why) + '</small>' : '') + '</span></a></li>';
    }).join('') + '</ul></section>';
  }

  function prices(D, y, kids, f) {
    const now = f.now, nowY = now.d.slice(0, 4), Y = last(), rows = [], e = f.end, mark = (v, of, q) => (kids ? '' : N.sure(v, of, q));
    const list = f.own.length && !(kids && f.own.length < 2) ? '<ul class="bn-list">' + f.own.map(p => li(p.d, '', '<p>' + (kids ? money(p.n) : esc(p.s) + (p.q ? ' ' + esc(p.q) : '')) + ' ' + mark(p.v, 'price') + '</p>' + (kids ? '' : '<p class="soft small">' + from(D, p.x) + '</p>'))).join('') + '</ul>' : '';
    if (e) {
      const then = kids || y === +nowY ? '' : e.n < now.n ? ' Today it is about ' + (now.n / e.n >= 10 ? N.commas(round(now.n / e.n)) + ' times' : (now.n / e.n).toFixed(1).replace('.0', '') + ' times') + ' that.' : ' Today it is less.';
      rows.push(row('A litre of petrol', money(e.n), '<p>' + (y === +nowY ? (kids ? 'That is what a litre costs now.' : 'The newest price that we have, for ' + N.fmt(now.d) + '.') : (e.y === 'avg' ? 'On average, in December. ' : f.own.length > 1 ? 'At the end of the year. ' : '') + (kids ? 'Today it costs ' + money(now.n) + '.' : 'In ' + N.fmt(now.d) + ' it cost ' + money(now.n) + '.' + then)) +
        (f.own.length ? '' : ' The price did not change in ' + y + '.' + (kids ? '' : ' It was set ' + (e.d.length === 10 ? 'on ' : 'in ') + N.fmt(e.d) + '.')) + '</p>' + list + (f.own.length || kids ? '' : '<p class="soft small">' + from(D, e.x) + '</p>'), f.own.length ? '' : mark(e.v, 'price', e.q)));
    } else rows.push(row('A litre of petrol', 'Not known', '<p>' + (kids ? 'We do not know what petrol cost in ' + y + '. Nobody seems to have written it down.' : 'The government set one price for the whole country for the first time on 15 October 1973, at 9.5 kobo. Before that it differed from town to town, and we have found no record of it that can be trusted.') + '</p>'));
    const w = f.wage;
    if (w) {
      const L = f.litres, n = D.wage[D.wage.length - 1], nl = n.n / now.n, most = w.a === 1975 ? L : Math.max(L, nl), bar = (t, v, on) => '<div><span>' + t + '</span><i style="width:' + Math.max(1.5, v / most * 100).toFixed(1) + '%"' + (on ? ' class="on"' : '') + '></i><b class="num">' + N.commas(Math.round(v)) + ' litres</b></div>';
      rows.push(row(w.a === 1975 ? 'What a teacher earned' : w.n ? 'The lowest wage' : 'What a day’s work paid', w.n ? 'N' + N.commas(w.n) : esc((kids ? w.k : w.s).match(/^.*?\d[^,.]*?(?=(?: a day| for a whole day|,|\.))/)[0].replace(/^A worker.*? got /, '')), '<p>' + esc(kids ? w.k : w.s) + (w.n && w.a !== 1975 && !kids ? ' That is the law. It does not mean that everybody was paid it.' : '') + '</p>' +
        (L ? '<p>' + (kids ? 'With all of it, you could buy this much petrol:' : 'If all of it went on petrol, a month of work bought:') + '</p><div class="bn-bars">' + bar('In ' + y, L, 1) + (y === +nowY || w.a === 1975 ? '' : bar('In ' + nowY, nl)) + '</div>' : '') + (kids ? '' : '<p class="soft small">' + from(D, w.x) + '</p>'), mark(w.v, 'price')));
    } else rows.push(row('The lowest wage', 'Not known', '<p>' + (kids ? 'We have not found out yet what a worker got.' : 'We have not yet found a wage for this year in a source that we trust.' + (y > 1989 && y < 2000 ? ' The minimum wage was raised about 1990, and lists that were made later say to N250 a month.' : '')) + '</p>'));
    if (f.worth && y < D.cpi.length + 1959) {
      const b = y < 1973 ? 0 : y < 1995 ? 1 : 100, r = b ? b * f.worth : 2 * f.worth, end = D.cpi.length + 1959;
      rows.push(row(kids ? 'Things got dearer' : 'What money was worth', (b ? 'N' + b : '£1') + ' was N' + N.commas(round(r)), '<p>' + (kids ? 'What you could buy for ' + (b ? 'N' + b : 'one pound') + ' in ' + y + ' cost about N' + N.commas(round(r)) + ' in ' + end + '.' : 'What cost ' + (b ? 'N' + b : 'one pound') + ' in ' + y + ' cost about N' + N.commas(round(r)) + ' in ' + end + ', worked out from the yearly rise of prices.' + (b ? '' : ' One pound became two naira in 1973.')) + '</p>' + (kids ? '' : '<p class="soft small">' + from(D, [idx(D, 'World Bank: rise')]) + '</p>')));
    }
    if (!kids && f.dollar) {
      const s = f.dollar * 10, sh = Math.floor(s), d = Math.round((s - sh) * 12);
      rows.push(row('One dollar', y < 1973 ? sh + 's ' + d + 'd' : f.dollar < 1 ? Math.round(f.dollar * 100) + ' kobo' : 'N' + (f.dollar < 100 ? f.dollar.toFixed(2) : N.commas(Math.round(f.dollar))), '<p>' + (y < 1973 ? 'About ' + sh + ' shillings and ' + d + ' pence at the official rate. Nigeria still used the pound.' : 'The average of the year at the official rate.' + (y > 1981 && y < 1987 || y > 1993 && y < 1999 || y > 2014 && y < 2023 ? ' On the street a dollar cost far more.' : '') + (y === 2026 ? ' An estimate, because the year is hardly over.' : '')) + '</p><p class="soft small">' + from(D, [idx(D, y < 2024 ? 'Penn World' : y === 2024 ? 'Intelpoint' : 'The Rio')]) + '</p>'));
    }
    const end = D.pop.length + 1959, m = n => (n >= 100 ? Math.round(n) : n.toFixed(1)) + ' million';
    rows.push(f.people || y > end ? row('People in Nigeria', m(f.people || D.pop[D.pop.length - 1]), '<p>' + (y > end ? 'For ' + end + '. The number for ' + y + ' is not out yet.' : y === end ? 'The newest number.' : 'In ' + end + ' it was ' + m(D.pop[D.pop.length - 1]) + '.') + (kids ? '' : ' It is an estimate. The last count was in 2006.') + '</p>' + (kids ? '' : '<p class="soft small">' + from(D, [idx(D, 'World Bank: people')]) + '</p>'))
      : row('People in Nigeria', 'Not known', '<p>' + (kids ? 'Nobody had counted everyone.' : 'The first yearly estimates that we use begin in 1960. The counts before that left out many people, some because nobody asked them and some because they feared a tax.') + '</p>'));
    return '<section><h2>' + (kids ? 'What things cost' : 'What life cost') + '</h2><dl class="bn-facts">' + rows.join('') + '</dl></section>';
  }

  /** the news of a year, from three places: the timeline, the short news of this page and the chapters. An event told twice stands once */
  function news(D, tale, y, kids) {
    const Y = String(y), out = [], here = d => d.startsWith(Y) && d <= N.today;
    W().events.filter(e => here(e.d)).forEach(e => out.push({ d: e.d, w: e.big ? 0 : 1, h: '<a href="#timeline" data-ev="' + e.d + '">' + esc(e.t) + '</a>', s: N.rich(e.s), v: e.v, vn: e.vn, x: e.x && e.x.map(x => '<a href="' + esc(x[1]) + '">' + esc(x[0]) + '</a>').join('; ') }));
    D.news.filter(e => here(e.d) && (!kids || e.k)).forEach(e => out.push({ d: e.d, w: 1, h: esc(e.t), s: esc(kids ? e.k : e.s), v: e.v, x: from(D, e.x) }));
    if (tale) W().chapters.forEach((c, n) => tale.ch[n].e.forEach(function (e, k) {
      if (here(e.d) && (!kids || e.c) && !out.some(o => o.d === e.d && o.d.length === 10)) out.push({ d: e.d, w: 2, h: '<a href="#h-' + c.i + '--' + (k + 1) + '">' + esc(e.t) + '</a>', s: N.rich(kids ? e.c : e.s), v: e.v, vn: e.vn });
    }));
    const line = o => li(o.d, o.h, '<p>' + o.s + '</p>' + (kids ? '' : '<p class="soft small">' + (o.v ? N.sure(o.v, 'event', o.vn) + ' ' : '') + (o.x || '') + '</p>'));
    const MOST = 6, sort = l => l.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0)), top = out.length > MOST + 1 ? sort(out.slice().sort((a, b) => a.w - b.w).slice(0, MOST)) : sort(out), rest = sort(out.filter(o => !top.includes(o)));
    return '<section><h2>In the news</h2>' + (out.length ? '<ul class="bn-list">' + top.map(line).join('') + '</ul>' + (rest.length ? '<details><summary>' + rest.length + ' more from ' + y + '</summary><ul class="bn-list">' + rest.map(line).join('') + '</ul></details>' : '')
      : '<p>' + (kids ? 'We do not have a story from ' + y + ' yet. That does not mean that nothing happened!' : 'Nothing yet. The encyclopedia has no event from ' + y + ', which says more about the encyclopedia than about the year.') + '</p>') + '</section>';
  }

  function births(y, kids) {
    const L = N.people.filter(p => p.b && p.b.startsWith(String(y)) && !p.b2).sort((a, b) => !!b.ph - !!a.ph || a.r - b.r), top = L.slice(0, 6).sort((a, b) => a.r - b.r), rest = L.slice(6);
    if (!L.length) return '';
    return '<section><h2>' + (kids ? 'Born in the same year' : 'Born in the same year, and later in office') + '</h2>' + N.folk(top) + (rest.length ? '<details><summary>' + (rest.length === 1 ? 'One more person' : rest.length + ' more people') + '</summary><ul class="bn-more">' + rest.sort((a, b) => (a.n < b.n ? -1 : 1)).map(p => '<li><a href="#p-' + p.i + '">' + N.nice(p) + '</a> <span class="soft small">' + esc(N.headline(p).l) + '</span></li>').join('') + '</ul></details>' : '') + '</section>';
  }

  function papers(y) {
    const L = W().npe.filter(e => e.d.startsWith(String(y))), scan = y >= 1948 && y <= 1976;
    return L.length || scan ? '<section class="bn-np"' + (L.length ? '' : ' hidden') + '><h2>On the front page</h2>' + (L.length ? '<ul>' + L.map(e => '<li><a href="#paper-' + e.i + '">“' + esc(e.t) + '”</a> <span class="soft small">' + esc(N.paperName(e).replace('Front page, ', '')) + '</span></li>').join('') + '</ul>' : '') + '<p class="bn-scan"></p></section>' : '';
  }

  /** every price of petrol, for the page without a year */
  const all = (D, kids) => '<h2 style="margin-top:44px">' + (kids ? 'What petrol has cost' : 'Every price of petrol since 1973') + '</h2><p style="max-width:57ch">' + (kids ? 'One litre, in kobo and naira. 100 kobo are one naira.' : 'One litre, as the government set it. From December 2015 the list also has what people really paid on average, as the statistics office wrote it down. The two were seldom the same.') + '</p><details><summary>Show all ' + D.petrol.length + ' prices</summary><table class="tbl bn-all"><thead><tr><th>Since</th><th class="in">One litre</th>' + (kids ? '' : '<th>What we know</th>') + '</tr></thead><tbody>' +
    D.petrol.map(p => '<tr><td><a href="#born-' + p.d.slice(0, 4) + '">' + N.fmt(p.d) + '</a></td><td class="in num">' + money(p.n) + '</td>' + (kids ? '' : '<td>' + esc(p.s) + (p.q ? ' ' + esc(p.q) : '') + ' ' + N.sure(p.v, 'price') + '<br><span class="soft small">' + from(D, p.x) + '</span></td>') + '</tr>').join('') + '</tbody></table></details>';

  N.pages.born = function (el, arg) {
    const kids = N.kids(), Y = last(), y = /^\d{4}$/.test(arg) ? +arg : 0, ok = y >= FIRST && y <= Y;
    if (arg && !y) return N.pages.lost(el, 'born-' + arg);
    const form = '<form class="bn-form"><label for="bn-y">' + (ok ? 'Another year' : 'Year') + '</label><input id="bn-y" type="text" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="1984" aria-describedby="bn-no"' + (ok ? ' value="' + y + '"' : '') + '><button class="btn">Show</button>' +
      (ok ? '<span class="bn-step">' + (y > FIRST ? '<a class="btn lite" href="#born-' + (y - 1) + '">' + (y - 1) + '</a>' : '') + (y < Y ? '<a class="btn lite" href="#born-' + (y + 1) + '">' + (y + 1) + '</a>' : '') + '</span>' : '') + '<p id="bn-no" class="wrong" role="alert"></p></form>';
    const cat = c => '<div class="wrap page bn"><p class="crumb"><a href="#subject-history">History</a></p>' + c + '</div>';
    if (!ok) {
      el.innerHTML = cat('<h1>The year you were born</h1><p style="max-width:57ch;margin-top:10px">' + (kids ? 'Type a year. See who was in charge, what petrol cost and what was in the news. Then try the year of your mother or your grandfather!' : 'Type a year and see who ruled Nigeria, what petrol and a day’s work were worth, what was in the news, and who else was born. Then try the year of your parents.') + '</p>' + form +
        '<p class="soft">Or start with one of these:</p><ul class="chips">' + [1960, 1967, 1973, 1984, 1993, 1999, 2005, 2012].map(v => '<li><a href="#born-' + v + '">' + v + '</a></li>').join('') + '</ul><div class="bn-in"></div>' +
        (kids ? '' : '<h2 style="margin-top:44px">What this page does not know</h2><p style="max-width:61ch">Where no price was found that can be trusted, it says so. That is so for petrol before October 1973, for the lowest wage in many years, and for the number of people before 1960. Some prices of petrol rest on lists that were made long afterwards, and those lists copy each other’s mistakes. Where an order of the government or a report from the same week says otherwise, it is followed, and the other version is named.</p>'));
      if (y) N.$('.wrong', el).textContent = y < FIRST ? 'Nigeria begins in 1914. Type a year from 1914 to ' + Y + '.' : 'That year has not been yet. Type a year from 1914 to ' + Y + '.';
    } else el.innerHTML = cat('<h1><span class="vh">The year you were born: </span>Nigeria in <span class="num">' + y + '</span></h1>' + form + rulers(y, kids) + '<div class="bn-in"><p class="wait">Looking up the prices and the news.</p></div>' + births(y, kids) + papers(y) +
      '<section><h2>' + (kids ? 'Look further' : 'More of ' + y) + '</h2><ul class="chips"><li><a href="#states-' + y + '">The map in ' + y + '</a></li><li><a href="#day">Your birthday</a></li><li><a href="#timeline">Timeline</a></li><li><a href="#born">' + (kids ? 'What petrol has cost' : 'Every price of petrol') + '</a></li></ul></section>');
    N.sent(N.$('.bn-form', el), function () {
      const v = N.$('#bn-y', el).value.trim(), no = N.$('.wrong', el);
      if (!/^\d{4}$/.test(v)) no.textContent = 'Type a year with four figures, such as 1984.';
      else if (+v < FIRST) no.textContent = 'Nigeria begins in 1914. Type a year from 1914 to ' + Y + '.';
      else if (+v > Y) no.textContent = 'That year has not been yet. Type a year from 1914 to ' + Y + '.';
      else { no.textContent = ''; N.go('born-' + v); return; }
      N.$('#bn-y', el).focus();
    });
    const box = N.$('.bn-in', el);
    (function load() {
      Promise.all([years(), ok && y < 1971 ? N.tale() : null]).then(function (r) {
        if (!box.isConnected) return;
        box.innerHTML = ok ? prices(r[0], y, kids, N.yearFacts(r[0], y)) + news(r[0], r[1], y, kids) : all(r[0], kids); N.dayLinks(box);
      }).catch(function () { if (box.isConnected) { box.innerHTML = '<p>The prices and the news did not load. <button type="button" class="btn">Try again</button></p>'; N.$('button', box).addEventListener('click', load); } });
    })();
    const np = N.$('.bn-np', el);
    if (ok && np && y >= 1948 && y <= 1976) N.issues().then(function (L) {
      const n = L.filter(x => x.d.startsWith(String(y))).length; if (!n || !np.isConnected) return;
      np.hidden = false; N.$('.bn-scan', np).innerHTML = N.commas(n) + ' whole newspaper' + (n === 1 ? '' : 's') + ' of ' + y + ' can be read on the web for free. <a href="#newspapers">Find ' + (n === 1 ? 'it' : 'one') + ' in Old newspapers</a>.';
    }).catch(() => 0);
  };
})();
