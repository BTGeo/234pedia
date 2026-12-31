/* The first page: the cloth of rulers, the nine subjects and a little for today. With it what other pages take from here: who ruled when, what happened on a day of the year, and the eight periods. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc;

  /** the leaders of Nigeria one after another, with no gaps */
  N.rulers = function () {
    if (N._rulers) return N._rulers;
    const out = [], free = N.num('1960-10-01');
    let at = N.num('1914-01-01');
    N.offices.leaders.t.forEach(function (t) {
      if (/Acting|Chairman/.test(t.l) || t.p === 'nnamdi-azikiwe') return;
      const A = t.p === 'abubakar-tafawa-balewa' ? free : Math.max(at, t.A), B = t.p === 'james-robertson' ? free : t.B;
      if (B <= A) return;
      const kind = N.rule((A + B) / 2), way = N.world.how.find(x => x.p === t.p && x.a === t.a) || (kind === 'B' ? { h: 'B', t: 'Sent by Britain' } : {});
      out.push({ A, B, t, p: N.byId[t.p], name: N.byId[t.p].n + (out.some(x => x.p.i === t.p) ? ' 2' : ''), kind, how: way.h, why: way.t });
      at = B;
    });
    for (let i = 0; i + 1 < out.length; i++) out[i].B = out[i + 1].A;
    return (N._rulers = out);
  };
  const SOLDIERS = [['1966-01-16', '1979-10-01'], ['1983-12-31', '1993-08-26'], ['1993-11-17', '1999-05-29']];

  /* ---------- this day of the year ---------- */
  const MASS = { gov: 'governor', depgov: 'deputy governor', sen: 'senator', min: 'minister', minst: 'minister', cds: 'service chief', army: 'service chief', navy: 'service chief', air: 'service chief', cos: 'aide of the President', sgf: 'aide of the President', nsa: 'aide of the President', regmin: 'regional minister', jsc: 'Supreme Court judge' };
  const sort = t => (t.o === 'gov' && t.y === 'Military' ? (/Administrator/.test(t.l) ? 'military administrator' : 'military governor') : MASS[t.o]);
  const labels = list => [...new Set(list.map(t => t.l))];
  /** "Deputy Governor to Governor of Oyo State": the first office drops the words that both end with */
  function fromTo(a, b) {
    const tail = (b.match(/ (?:of|for) .*$/) || [''])[0];
    return (tail && a.endsWith(tail) ? a.slice(0, -tail.length) : a) + ' to ' + b;
  }
  /** Everything on record for one day of the year, such as '12-23', with each thing told once:
      an event speaks for the people it names, a death for the office it ended, and the one who comes in for the one who goes.
      When four or more people of a kind come or go on the same day, they share a line.
      A line is {y: year, d: date, who: ids, w: weight, the lightest first, html}. */
  N.dayLines = function (md) {
    const dates = {}, out = [], link = p => '<a href="#p-' + p.i + '">' + esc(p.n.replace(/ \(.*\)/, '')) + '</a>';
    const at = d => (d && d.length === 10 && d.slice(5) === md ? (dates[d] = dates[d] || { events: [], born: [], dead: [], rows: {} }) : null);
    N.world.events.forEach(e => { const D = at(e.d); if (D) D.events.push(e); });
    N.people.forEach(function (p) {
      /* a date on which the sources differ, or that was worked out from others, is not told as a fact of the day */
      const born = p.b2 ? null : at(p.b), dead = p.d2 ? null : at(p.d);
      if (born) born.born.push(p);
      if (dead) dead.dead.push(p);
      p.t.filter(t => t.d !== 'e' && t.c !== 0).forEach(function (t) {
        const a = at(t.a), b = t.b === 'now' ? null : at(t.b), row = D => (D.rows[p.i] = D.rows[p.i] || { p, from: [], to: [] });
        if (a) row(a).from.push(t);
        if (b) row(b).to.push(t);
      });
    });
    Object.keys(dates).forEach(function (d) {
      const D = dates[d], y = +d.slice(0, 4), day = N.num(d), dead = new Set(N.people.filter(p => p.d === d).map(p => p.i));
      const story = D.events.map(e => e.t + '. ' + e.s).join(' '), told = p => story.includes(p.n.replace(/ \(.*\)/, ''));
      const put = (w, who, html) => out.push({ y, d, w, who, html });
      D.events.forEach(e => put(e.big ? 0 : 2, (e.p || []).filter(i => told(N.byId[i])), '<a href="#timeline" data-ev="' + d + '">' + esc(e.t) + '</a>. ' + esc(e.s)));
      D.born.forEach(p => put(p.r, [p.i], link(p) + ' is born, later ' + esc(N.headline(p).l)));
      D.dead.filter(p => !told(p)).forEach(function (p) {
        const posts = labels(p.t.filter(t => N.diedInOffice(p, t)));
        put(p.r, [p.i], link(p) + (posts.length ? ' dies in office as ' + esc(N.list(posts)) : ' dies, once ' + esc(N.headline(p).l)));
      });
      const rows = Object.values(D.rows).filter(x => !told(x.p) && !dead.has(x.p.i)).sort((a, b) => a.p.r - b.p.r), used = new Set();
      rows.forEach(function (x) {
        /* the second place in the state has had several names, and there one title does not take over from another */
        const t = x.from[0], last = labels(x.from).length === 1 && N.posts[N.post(t)].find(o => o.b === d && o.p !== t.p && !dead.has(o.p) && !used.has(o) && o.d !== 'e' && o.c !== 0 && (o.l === t.l || !/^(head|colgov|vice)$/.test(t.o)));
        if (last) { x.after = last; used.add(last); }
      });
      const came = [], left = [], done = new Set();
      rows.forEach(function (x) {
        const olds = labels(x.to.filter(t => !used.has(t))), news = labels(x.from), other = x.after && rows.find(r => r.p.i === x.after.p);
        if (done.has(x)) return;
        if (!news.length) { if (olds.length) left.push({ x, main: x.to, html: link(x.p) + ' leaves office as ' + esc(N.list(olds)) }); return; }
        if (other && other.after && other.after.p === x.p.i) { done.add(other); put(x.p.r + 1, [x.p.i, other.p.i], link(x.p) + ' and ' + link(other.p) + ' change places, as ' + esc(news[0] + ' and ' + labels(other.from)[0])); return; }
        const old = x.after && link(N.byId[x.after.p]);
        came.push({ x, main: x.from, moved: olds.length, html: link(x.p) + (olds.length ? ' moves from ' + esc(fromTo(N.list(olds), N.list(news))) + (old ? ', in place of ' + old : '') : (old ? ' takes over from ' + old + ' as ' : ' becomes ') + esc(N.list(news))) });
      });
      /* a President who also keeps a ministry is not one of the crowd */
      const chief = p => p.t.some(t => t.o === 'head' && t.A <= day + 0.003 && t.B >= day - 0.003);
      const crowd = list => { const all = list.filter(l => !chief(l.x.p) && l.main.every(t => sort(t))); return all.length > 3 ? all : []; };
      const count = list => { const n = {}; list.forEach(l => { const k = sort(l.main[0]); n[k] = (n[k] || 0) + 1; }); return ['governor', 'deputy governor', 'military governor', 'military administrator', 'senator', 'minister', 'regional minister', 'service chief', 'Supreme Court judge', 'aide of the President'].filter(k => n[k]).map(k => (n[k] === 1 ? 'one ' + k : (n[k] < 10 ? N.word(n[k]) : n[k]) + ' ' + (k === 'aide of the President' ? 'aides of the President' : k + 's'))); };
      const share = function (list, more, does) {
        const top = list.slice(0, 3), text = N.list(count(list));
        put(top[0].x.p.r + more, top.map(l => l.x.p.i), text[0].toUpperCase() + text.slice(1) + ' ' + does + ', among them ' + N.list(top.map(l => link(l.x.p))));
      };
      const inn = crowd(came), kinds = new Set(inn.map(l => sort(l.main[0]))), rest = left.filter(l => !(inn.length && l.main.every(t => kinds.has(sort(t))))), away = crowd(rest);
      /* two or three new justices on one day share a line */
      const bench = came.filter(l => !inn.includes(l) && !l.moved && l.main.every(t => t.o === 'jsc')), pair = bench.length > 1 ? bench : [];
      if (pair.length) put(pair[0].x.p.r + 1, pair.map(l => l.x.p.i), N.list(pair.map(l => link(l.x.p))) + ' take their seats on the Supreme Court');
      came.filter(l => !inn.includes(l) && !pair.includes(l)).forEach(l => put(l.x.p.r + 1, [l.x.p.i], l.html));
      rest.filter(l => !away.includes(l)).forEach(l => put(l.x.p.r + 3, [l.x.p.i], l.html));
      if (inn.length) share(inn, 1, inn.every(l => l.moved) ? 'change posts' : 'take office');
      if (away.length) share(away, 3, 'leave office');
    });
    return out.sort((a, b) => a.w - b.w || a.y - b.y);
  };
  /** the lines for today, three on the first page: the weightiest, and a second line for the same person or a third for the same date only when there is room */
  N.dayPick = function (md, most) {
    const all = N.dayLines(md), pick = [], seen = new Set(), days = {};
    const take = strict => all.forEach(function (x) {
      if (pick.length === (most || 6) || pick.includes(x) || (strict && (x.who.some(i => seen.has(i)) || days[x.d] === 2))) return;
      pick.push(x); x.who.forEach(i => seen.add(i)); days[x.d] = (days[x.d] || 0) + 1;
    });
    take(true); take(false);
    return pick.sort((a, b) => a.y - b.y || a.w - b.w);
  };

  /** the lines for one day of the year as a list; most: how many of them, or none for all */
  N.dayList = (md, most) => '<ul>' + (most ? N.dayPick(md, most) : N.dayLines(md).sort((a, b) => a.y - b.y || a.w - b.w)).map(x => '<li><b class="num">' + x.y + '</b><span>' + x.html + '</span></li>').join('') + '</ul>';
  /** a link in such a list that leads into the timeline opens it at its event */
  N.dayLinks = box => N.$$('[data-ev]', box).forEach(a => a.addEventListener('click', () => { N.state.event = a.dataset.ev; }));

  /* ---------- the eight periods, for the page of History ---------- */
  N.periods = function (kids) {
    const R = N.rulers(), army = SOLDIERS.reduce((s, x) => s + N.num(x[1]) - N.num(x[0]), 0), free = N.num('1999-05-29') - N.num('1960-10-01');
    return '<p class="claim">' + (kids ? 'Soldiers, not voters, chose the leader for most of the first 39 years.' : 'Soldiers ruled Nigeria for ' + Math.round(army) + ' of its first ' + Math.round(free) + ' years.') + '</p>' +
      '<p>' + (kids ? 'In the blue years soldiers ruled, and people could not vote for their leader.' : 'The army held power from 1966 to 1979 and, but for 83 days in 1993, from the end of 1983 to 29 May 1999.') + ' <a href="#o-leaders">See all the leaders in order</a>.</p>' +
      N.key(R, kids, kids ? 'Each piece of cloth is one leader. A long piece means many years.' : 'Each piece of cloth is one leader, as long as the time in power.') +
      '<ol class="eras">' + N.world.eras.map(e => '<li><a href="#e-' + e.i + '"><span class="num">' + N.years(e) + '</span><b>' + esc(e.t) + '</b><span class="strip"><canvas data-era="' + e.i + '" aria-hidden="true"></canvas></span></a></li>').join('') + '</ol>';
  };
  N.drawPeriods = function (box) {
    N.paintLegend(box, 1);
    N.$$('[data-era]', box).forEach(function (d) {
      const e = N.eras[d.dataset.era], a = N.num(e.a), b = N.num(e.b), list = N.rulers().filter(r => r.B > a + 0.01 && r.A < b - 0.01);
      N.weaveLater(d, () => N.strip(d, list, a, b, 0));
    });
  };

  /* ---------- the first page: the search under the cloth, the nine subjects, and a little for today. It stays this short on purpose:
     whatever is new gets a line in its subject (js/subjects.js), and no part of its own here ---------- */
  N.pages.home = function (el) {
    const kids = N.kids(), R = N.rulers(), from = R[0].A, to = N.num('now'), all = N.commas(N.people.length), next = N.told.next();
    const famous = N.people.filter(p => p.x), star = famous[Math.floor(N.random(N.seed(N.today))() * famous.length)];
    const md = N.today.slice(5), day = N.fmt(N.today).replace(/ \d+$/, ''), lines = N.dayLines(md).length;
    el.innerHTML = `
<section class="hero">
  <div class="cloth"><canvas aria-hidden="true"></canvas>${R.map((r, i) => '<a href="#p-' + r.p.i + '" data-i="' + i + '" style="left:' + ((r.A - from) / (to - from) * 100).toFixed(3) + '%;width:' + ((r.B - r.A) / (to - from) * 100).toFixed(3) + '%" aria-label="' + esc(r.p.n + ', ' + r.t.l + ', ' + Math.floor(r.A) + ' to ' + (r.t.b === 'now' ? 'today' : Math.floor(r.B)) + '. ' + r.why) + '"></a>').join('')}</div>
  <div class="fringe"><canvas aria-hidden="true"></canvas></div>
  <div class="patch">
    <h1>+234pedia</h1>
    <p>${kids ? 'An encyclopedia about Nigeria. What would you like to know?' : 'An encyclopedia of Nigeria in nine subjects, with the ' + all + ' people who have governed it since 1914 or led its army, police and courts.'}</p>
    <form class="big-find" role="search" autocomplete="off">
      <label class="vh" for="q2">Search the encyclopedia</label>
      <input id="q2" type="search" placeholder="Name or question" role="combobox" aria-expanded="false" aria-controls="hits2" aria-autocomplete="list" enterkeyhint="search">
      <button class="btn main">Search</button>
      <div id="hits2" class="hits" hidden></div>
    </form>
    ${N.tries(kids)}
  </div>
</section>
<section class="wrap under">
  <output for="years"></output>
  <label class="vh" for="years">Move through the years</label><input id="years" type="range" min="${from}" max="${to}" step="0.01" value="${to}">
  <details class="clothkey"><summary><span>How to read the cloth</span><span class="key">${[['b', 'British rule'], ['c', 'Civilians'], ['m', 'Soldiers']].map(x => '<span><i class="' + x[0] + '"></i>' + x[1] + '</span>').join('')}</span></summary>
    <p>${kids ? 'Each strip is one leader. The first one, on the left, came in 1914. The last one, on the right, leads Nigeria today. Very thin strips have no room for a shape. Move the slider to read about them.' : 'Each strip is one leader, from 1914 on the left to today on the right. The thinnest strips have no room for a shape. Move the slider to read how each leader came to power.'}</p>${N.legend('Width', kids)}</details>
</section>
<section class="sec sj-home"><div class="wrap">
  <header><h2>Nine subjects</h2><p>${kids ? 'Pick one and see what is in it.' : 'Everything in the encyclopedia, sorted. Some subjects are full, and some are coming soon.'} <a href="#subjects">More ways in</a></p></header>
  ${N.subjectMap(kids)}
</div></section>
<section class="sec now-band"><div class="wrap two">
  <div class="today">
    <h2>On ${esc(day)}</h2>
    ${lines ? N.dayList(md, 3) + (lines > 3 ? '<p><a href="#day-' + md + '">More from this day</a></p>' : '') : '<p>The encyclopedia has nothing for this day of the year. <a href="#timeline">Look through the timeline</a>.</p>'}
  </div>
  <div><h2>Today's article</h2>
    <div class="pick">${N.face(star, true)}<div><h3><a href="#p-${star.i}">${esc(star.n)}</a></h3><p>${esc(N.role(star))}</p>
      <p class="picks"><button type="button" class="btn lucky">Open a random article</button>${next === null ? '' : '<a class="btn" href="#h-' + N.world.chapters[next].i + '">Go on with chapter ' + (next + 1) + '</a>'}</p></div></div></div>
</div></section>`;

    const $ = s => N.$(s, el);
    /* the cloth */
    const c = $('.cloth canvas'), strips = N.stripsOf(R, from, to, c.clientWidth);
    N.paint(c, strips, innerWidth < 700 ? 1 : 2); N.fringe($('.fringe canvas'), strips);
    /* the shapes of the legend have no size, and cannot be painted, while it is folded */
    const key = $('.clothkey'); key.addEventListener('toggle', () => { if (key.open) N.paintLegend(key, c.clientWidth / (to - from)); });
    const out = $('output'), links = N.$$('.cloth a', el), slider = $('#years');
    function show(i, quiet) {
      const r = R[i];
      links.forEach((a, k) => a.classList.toggle('on', k === i && !quiet));
      out.innerHTML = '<a href="#p-' + r.p.i + '">' + esc(r.p.n) + '</a> <span>' + esc(r.t.l) + ', ' + (r.t.b === 'now' ? 'since ' + Math.floor(r.A) : Math.floor(r.A) + ' to ' + Math.floor(r.B)) + ' (' + N.length(r.B - r.A) + '). ' + esc(r.why) + '.</span>';
    }
    const at = y => Math.max(0, R.findIndex(r => y < r.B)) || (y >= R[0].B ? R.length - 1 : 0);
    const memo = N.memo, turn = () => { memo.year = +slider.value; show(at(memo.year)); };
    slider.addEventListener('input', turn);
    links.forEach(function (a) {
      const i = +a.dataset.i, on = () => { show(i); slider.value = memo.year = (R[i].A + R[i].B) / 2; };
      a.addEventListener('pointerenter', on); a.addEventListener('focus', on);
    });
    if (memo.year) { slider.value = memo.year; turn(); } else show(R.length - 1, true);
    N.searchBox($('#q2'), $('#hits2'));
    N.wired($('.sj-map'));
    $('.lucky').addEventListener('click', () => N.go('p-' + N.people[Math.floor(Math.random() * N.people.length)].i));
    N.dayLinks(el);
  };
})();
