/* The home page: the cloth of rulers, today, the nine doorways and the eight periods. */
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
  const MASS = { gov: 'governor', depgov: 'deputy governor', sen: 'senator', min: 'minister', minst: 'minister', cds: 'service chief', army: 'service chief', navy: 'service chief', air: 'service chief' };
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
      const count = list => { const n = {}; list.forEach(l => { const k = sort(l.main[0]); n[k] = (n[k] || 0) + 1; }); return ['governor', 'deputy governor', 'military governor', 'military administrator', 'senator', 'minister', 'service chief'].filter(k => n[k]).map(k => (n[k] === 1 ? 'one ' + k : (n[k] < 10 ? N.word(n[k]) : n[k]) + ' ' + k + 's')); };
      const share = function (list, more, does) {
        const top = list.slice(0, 3), text = N.list(count(list));
        put(top[0].x.p.r + more, top.map(l => l.x.p.i), text[0].toUpperCase() + text.slice(1) + ' ' + does + ', among them ' + N.list(top.map(l => link(l.x.p))));
      };
      const inn = crowd(came), kinds = new Set(inn.map(l => sort(l.main[0]))), rest = left.filter(l => !(inn.length && l.main.every(t => kinds.has(sort(t))))), away = crowd(rest);
      came.filter(l => !inn.includes(l)).forEach(l => put(l.x.p.r + 1, [l.x.p.i], l.html));
      rest.filter(l => !away.includes(l)).forEach(l => put(l.x.p.r + 3, [l.x.p.i], l.html));
      if (inn.length) share(inn, 1, inn.every(l => l.moved) ? 'change posts' : 'take office');
      if (away.length) share(away, 3, 'leave office');
    });
    return out.sort((a, b) => a.w - b.w || a.y - b.y);
  };
  /** the six lines for today: the weightiest, and a second line for the same person or a third for the same date only when there is room */
  N.dayPick = function (md) {
    const all = N.dayLines(md), pick = [], seen = new Set(), days = {};
    const take = strict => all.forEach(function (x) {
      if (pick.length === 6 || pick.includes(x) || (strict && (x.who.some(i => seen.has(i)) || days[x.d] === 2))) return;
      pick.push(x); x.who.forEach(i => seen.add(i)); days[x.d] = (days[x.d] || 0) + 1;
    });
    take(true); take(false);
    return pick.sort((a, b) => a.y - b.y || a.w - b.w);
  };

  const DOORS = [['people', 'C'], ['states', 'M'], ['governments', 'B'], ['assembly', 'M'], ['timeline', 'B'], ['day', 'C'], ['galaxy', 'M'], ['quiz', 'C'], ['words', 'B']];

  N.pages.home = function (el) {
    const kids = N.kids(), R = N.rulers(), from = R[0].A, to = N.num('now'), all = N.commas(N.people.length);
    const famous = N.people.filter(p => p.x), star = famous[Math.floor(N.random(N.seed(N.today))() * famous.length)];
    const army = SOLDIERS.reduce((s, x) => s + N.num(x[1]) - N.num(x[0]), 0), free = N.num('1999-05-29') - N.num('1960-10-01');
    const today = N.dayPick(N.today.slice(5)), day = N.fmt(N.today).replace(/ \d+$/, '');
    el.innerHTML = `
<section class="hero">
  <div class="cloth"><canvas aria-hidden="true"></canvas>${R.map((r, i) => '<a href="#p-' + r.p.i + '" data-i="' + i + '" style="left:' + ((r.A - from) / (to - from) * 100).toFixed(3) + '%;width:' + ((r.B - r.A) / (to - from) * 100).toFixed(3) + '%" aria-label="' + esc(r.p.n + ', ' + r.t.l + ', ' + Math.floor(r.A) + ' to ' + (r.t.b === 'now' ? 'today' : Math.floor(r.B)) + '. ' + r.why) + '"></a>').join('')}</div>
  <div class="fringe"><canvas aria-hidden="true"></canvas></div>
  <div class="patch">
    <h1>+234pedia</h1>
    <p>${kids ? 'An encyclopedia about the people who have led Nigeria. Who would you like to read about?' : 'An encyclopedia of the ' + all + ' people who have governed Nigeria since 1914 or led its army and police.'}</p>
    <form class="big-find" role="search" autocomplete="off">
      <label class="vh" for="q2">Search the encyclopedia</label>
      <input id="q2" type="search" placeholder="Name or state" role="combobox" aria-expanded="false" aria-controls="hits2" aria-autocomplete="list">
      <button class="btn main">Search</button>
      <div id="hits2" class="hits" role="listbox" aria-label="Search results" hidden></div>
    </form>
  </div>
</section>
<section class="wrap under">
  <output for="years"></output>
  <label class="vh" for="years">Move through the years</label><input id="years" type="range" min="${from}" max="${to}" step="0.01" value="${to}">
  <div class="clothkey"><h2>How to read the cloth</h2><p>${kids ? 'Each strip is one leader. The first one, on the left, came in 1914. The last one, on the right, leads Nigeria today. Very thin strips have no room for a shape. Move the slider to read about them.' : 'Each strip is one leader, from 1914 on the left to today on the right. The thinnest strips have no room for a shape. Move the slider to read how each leader came to power.'}</p>${N.legend('Width', kids)}</div>
</section>
<section class="gx gx-home"><div class="wrap">
  <header><div><h2>The Nigerian mind map</h2>
  <p>${kids ? 'People, companies, countries and deals are all joined together. Pick a branch and follow it.' : 'Who and what has held power in Nigeria, and how it is all connected. Follow a branch, or enter the galaxy and see every star at once.'}</p></div>
  <p class="gx-go"><a class="btn main" href="#galaxy">Enter the galaxy</a><a class="btn" href="#galaxy-religion">${N.themeMark(0)}Theme: religion</a></p></header>
  ${N.menuMap(kids)}
</div></section>
<section class="sec hy-band"><div class="wrap">
  <header><div><h2>From 1914 to the Biafran war</h2>
  <p>${kids ? 'How did Nigeria begin, and why was there a war? Here is the whole story in ' + N.world.chapters.length + ' short chapters.' : 'How two colonies became one country, how it became free, and how it went to war with itself. ' + N.world.chapters.length + ' chapters tell what happened, step by step. There is also a map of the war with a slider, and a list of who was who.'}</p></div>
  <p class="hy-start"><a class="btn main" href="#history">Open the history</a>${N.told.next() === null ? '<a class="btn" href="#h-war">The war on a map</a>' : '<a class="btn" href="#h-' + N.world.chapters[N.told.next()].i + '">Go on with chapter ' + (N.told.next() + 1) + '</a>'}</p></header>
  ${N.told.six()}
  <div class="hy-legend"><p>The cloth shows who ruled:</p>${N.colours(['B', 'C', 'M'])}</div>
</div></section>
<section class="sec tr-band"><div class="wrap">${N.tourBand(kids)}</div></section>
<section class="sec"><div class="wrap two">
  <div>
    <p class="claim">${kids ? 'Soldiers, not voters, chose the leader for most of the first 39 years.' : 'Soldiers ruled Nigeria for ' + Math.round(army) + ' of its first ' + Math.round(free) + ' years.'}</p>
    <p>${kids ? 'In the blue years soldiers ruled, and people could not vote for their leader.' : 'The army held power from 1966 to 1979 and, but for 83 days in 1993, from the end of 1983 to 29 May 1999.'}</p>
    <p><a href="#o-leaders">See all the leaders in order</a></p>
  </div>
  <div class="today">
    <h2>On ${esc(day)}</h2>
    ${today.length ? '<ul>' + today.map(x => '<li><b class="num">' + x.y + '</b><span>' + x.html + '</span></li>').join('') + '</ul>' : '<p>The encyclopedia has nothing for this day of the year. <a href="#timeline">Look through the timeline</a>.</p>'}
  </div>
</div></section>
<section class="sec field-tan"><div class="wrap two">
  <div><h2>Today's article</h2>
    <div class="pick">${N.face(star, true)}<div><h3><a href="#p-${star.i}">${esc(star.n)}</a></h3><p>${esc(N.role(star))}</p><p class="first"></p></div></div></div>
  <div><h2>Or be surprised</h2><p>${kids ? 'Press the button and meet someone new.' : 'Open any one of the ' + all + ' entries, chosen by chance.'}</p><button type="button" class="btn lucky">Open a random article</button></div>
</div></section>
<section class="sec field-etu"><div class="wrap">
  <h2>How the map was made</h2>
  <p>${kids ? 'Nigeria began with two big halves. Today it has 36 states. Press a map, then move the slider yourself.' : 'Two halves in 1914, three regions in 1954, twelve states in 1967, thirty-six since 1996. Open a map and move the slider through the years.'}</p>
  ${N.stops(y => '<a href="#states-' + y + '">', '</a>')}
</div></section>
<section class="sec nat-band"><div class="wrap">${N.nationBand(kids)}</div></section>
<section class="sec" style="padding-top:0"><div class="wrap">
  <h2>Nine more ways in</h2>
  <ul class="doors">${DOORS.map(([id]) => { const n = N.nav.find(x => x[0] === id); return '<li><a href="#' + id + '"><canvas data-door="' + id + '" aria-hidden="true"></canvas><b>' + n[1] + '</b><span>' + n[2] + '</span></a></li>'; }).join('')}</ul>
</div></section>
<section class="sec" style="padding-top:0"><div class="wrap">
  <h2>Eight periods</h2>
  ${N.key(R, kids, kids ? 'Each piece of cloth is one leader. A long piece means many years.' : 'Each piece of cloth is one leader, as long as the time in power.')}
  <ol class="eras">${N.world.eras.map(e => '<li><a href="#e-' + e.i + '"><span class="num">' + N.year(e.a) + ' to ' + (e.b === 'now' ? 'today' : N.year(e.b)) + '</span><b>' + esc(e.t) + '</b><span class="strip"><canvas data-era="' + e.i + '" aria-hidden="true"></canvas></span></a></li>').join('')}</ol>
  <p class="soft" style="margin-top:26px">This first edition is about government. The peoples and their languages came next. Geography, the economy, the arts, science and sport can follow in the same shape.</p>
</div></section>`;

    const $ = s => N.$(s, el);
    /* the cloth */
    const c = $('.cloth canvas'), strips = N.stripsOf(R, from, to, c.clientWidth);
    N.paint(c, strips, innerWidth < 700 ? 1 : 2); N.fringe($('.fringe canvas'), strips); N.paintLegend(el, c.clientWidth / (to - from));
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
    const map = $('.gx-home .mm'); N.wires(map, false); if ('ResizeObserver' in window) new ResizeObserver(() => { if (map.isConnected) N.wires(map, false); }).observe(map);
    $('.lucky').addEventListener('click', () => N.go('p-' + N.people[Math.floor(Math.random() * N.people.length)].i));
    N.$$('[data-ev]', el).forEach(a => a.addEventListener('click', () => { N.state.event = a.dataset.ev; }));
    N.threads($('.hy-band')); N.$$('[data-hypart]', el).forEach(a => a.addEventListener('click', () => { N.state.hypart = +a.dataset.hypart; }));
    N.extra('stories.json').then(function (all) {
      const s = all.find(x => x.i === star.i), box = $('.first');
      if (s && box) box.textContent = kids ? N.bare(s.k) : N.bare(s.s[0]);
    }).catch(() => 0);
    N.extra('map.json').then(map => N.$$('[data-door]', el).forEach(d => N.weaveLater(d, () => N.door(d, d.dataset.door, DOORS.find(x => x[0] === d.dataset.door)[1], map)))).catch(() => 0);
    N.weaveLater($('.four'), () => N.drawStops(el).catch(() => 0));
    N.$$('[data-era]', el).forEach(function (d) {
      const e = N.eras[d.dataset.era], a = N.num(e.a), b = N.num(e.b), list = R.filter(r => r.B > a + 0.01 && r.A < b - 0.01);
      N.weaveLater(d, () => N.strip(d, list, a, b, 0));
    });
  };
})();
