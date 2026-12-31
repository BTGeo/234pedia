/* The elections of 1959 to 2023, with a map of the states as they were on the day (work/elections.py, work/txt/elections.txt).
   The colours follow the order of the result: first, second, third. They are not the colours of parties. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc;
  const all = () => N.world.elec, of = y => all().find(e => String(e.y) === String(y));
  const big = n => n.toLocaleString('en'), pct = (v, t, d) => (v / t * 100).toFixed(d == null ? 1 : d);
  const last = c => c.n.replace(/^.* (Azikiwe|Kano|Ibrahim|Obasanjo|Falae|Buhari|Ojukwu|Yar’Adua|Abubakar|Kalu|Jonathan|Ribadu|Tinubu|Obi|Kwankwaso|Shagari|Awolowo|Abiola|Tofa|Yusuf)$/, (a, b) => ({ Kano: 'Aminu Kano', Abubakar: 'Atiku', Ibrahim: 'Waziri' })[b] || b);
  const who = c => (c.p ? '<a href="#p-' + c.p + '">' + esc(c.n) + '</a>' : c.n === 'Moshood Abiola' ? '<a href="#star-moshood-abiola">' + esc(c.n) + '</a>' : esc(c.n));
  const sums = (e, r) => (e.y === 1979 ? 100 : r[e.c.length]), top = (e, r) => { const v = r.slice(0, e.c.length), m = Math.max(...v); return v.indexOf(m); };
  const tone = x => (x < 0.5 ? 1 : x < 0.75 ? 2 : 3), dot = (i, t) => '<i class="el-i e' + (i + 1) + ' t' + (t || 3) + '" aria-hidden="true"></i>';
  const share = (e, r, i) => (e.y === 1979 ? r[i].toFixed(1) : pct(r[i], sums(e, r))) + '%';
  const results = () => N.extra('elections.json');
  const fill = (e, R) => u => { const r = R && R[u]; if (!r) return 'nil'; const i = top(e, r); return 'e' + (i + 1) + ' t' + tone(r[i] / sums(e, r)); };
  const nameOf = (e, u) => N.unitName(u, e.d), brief = (e, u) => (u === 'fct' ? 'Abuja' : nameOf(e, u).replace(/ State$/, ''));
  const table = (cls, label, head, rows) => '<div class="el-scroll" tabindex="0" role="region" aria-label="' + label + '"><table class="tbl num ' + cls + '"><thead><tr>' + head.map(h => '<th scope="col">' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map((x, i) => (i ? '<td>' + x + '</td>' : '<th scope="row">' + x + '</th>')).join('') + '</tr>').join('') + '</tbody></table></div>';
  const srcs = x => '<p class="soft small">Sources: ' + x.map(s => '<a href="' + esc(s[1]) + '">' + esc(s[0]) + '</a>').join('; ') + '</p>';
  /** the whole number of those who voted, valid and invalid papers, as a share of the register */
  const came = e => (e.y === 1993 ? 'about 35%' : e.reg && (e.cast || e.valid) ? Math.round((e.cast || e.valid + (e.bad || 0)) / e.reg * 100) + '%' : '');
  const won = e => (e.y === 1993 ? 'nobody' : e.m === 'seats' ? '' : e.c[0].n);

  /* ---------- links from other pages ---------- */
  N.electionLinks = list => '<ul class="chips">' + list.map(e => '<li><a href="#election-' + e.y + '"><b class="num">' + e.y + '</b>&nbsp; ' + esc(e.t) + '</a></li>').join('') + '</ul>';
  N.electionsOf = g => all().filter(e => e.g === g);
  /** the elections in which a person stood for President */
  N.stoodIn = function (id, kids) {
    const l = all().filter(e => e.c.some(c => c.p === id) || (e.more || []).some(m => N.byId[id] && m[0] === N.byId[id].n)); if (!l.length) return '';
    return '<h2>' + (kids ? 'Wanted to be President' : 'Stood for President') + '</h2><ul class="el-stood">' + l.map(function (e) {
      const i = e.c.findIndex(c => c.p === id), v = i < 0 ? e.more.find(m => m[0] === N.byId[id].n)[2] : e.c[i].v, place = i < 0 ? e.c.length : i;
      return '<li><a href="#election-' + e.y + '">' + e.y + '</a>: ' + ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'][place] + ', with ' + big(v) + ' votes, ' + pct(v, e.valid) + ' per cent</li>';
    }).join('') + '</ul>';
  };
  /** how a state voted, for its page. old: the units from which its land came */
  N.stateVotes = function (box, id, old) {
    const mine = all().filter(e => e.m === 'votes'); if (id === 'lagos' || /-region$/.test(id)) mine.unshift(of(1959));
    return results().then(function (R) {
      const l = mine.filter(e => R[e.y] && R[e.y][id]); if (!l.length || !box.isConnected) return;
      const from = (old || []).filter(u => N.places[u] && all().some(e => R[e.y] && R[e.y][u] && !R[e.y][id]));
      box.innerHTML = '<h2>' + (N.kids() ? 'How people here voted' : 'How it voted') + '</h2>' + table('el-st', 'How it voted', ['Year', 'First here', N.kids() ? '' : 'Second here', 'In all Nigeria'].filter(Boolean), l.map(function (e) {
        const r = R[e.y][id], o = e.c.map((c, i) => i).sort((a, b) => r[b] - r[a]), say = i => esc(last(e.c[i])) + ' <span class="soft">' + (e.m === 'seats' ? r[i] + ' of ' + r[e.c.length] + ' seats' : share(e, r, i)) + '</span>';
        return ['<a href="#election-' + e.y + '-' + id + '">' + e.y + '</a>', '<b>' + say(o[0]) + '</b>'].concat(N.kids() ? [] : [say(o[1])], e.y === 1993 ? 'cancelled' : e.m === 'seats' ? esc(e.c[0].n) : esc(last(e.c[0])));
      })) + '<p class="small soft">' + (from.length ? 'In earlier elections this land was part of ' + from.map(u => '<a href="#s-' + u + '">' + esc(N.unitName(u)) + '</a>').join(' and ') + '. ' : '') + (l.some(e => e.y > 1999) ? 'No numbers by state were published for 2007. ' : '') + '<a href="#elections">All elections</a></p>';
    }).catch(() => 0);
  };

  /* ---------- the page of all elections ---------- */
  N.pages.elections = function (el) {
    const kids = N.kids(), L = all(), next = N.world.elecnext, done = N.today > '2027-01-16';
    const card = e => '<li><a href="#election-' + e.y + '"><span class="map mini" data-el="' + e.y + '" aria-hidden="true"></span><b class="num">' + e.y + '</b><strong>' + esc(e.t) + '</strong><span class="soft">' + (e.y === 1993 ? 'Cancelled. ' + esc(e.c[0].n) + ' was ahead' : e.m === 'seats' ? 'Most seats: ' + esc(e.c[0].n) : 'Won by ' + esc(e.c[0].n)) + '</span></a></li>';
    el.innerHTML = '<div class="wrap page"><p class="crumb"><a href="#governments">Governments</a></p><h1>Elections</h1><div class="lede"><p>' + (kids ? 'In an election people choose who will govern. Here is every big election in Nigeria since 1959. Press a map to see who was ahead in which state.'
      : 'Twelve times since 1959 Nigerians have been asked who should govern the whole country. Soldiers drove out two of the governments that came of it, and cancelled one election before the result was announced. Each map shows who came first in which state, in the borders of that day.') + '</p></div>' +
      '<ul class="el-cards">' + L.map(card).join('') + '</ul><p class="small soft">' + dot(0) + 'first in the country ' + dot(1) + 'second ' + dot(2) + 'third ' + dot(3) + 'fourth ' + dot(4) + 'fifth. The colours follow the result and are not those of parties. Grey: no numbers for the states.</p>' +
      (kids ? '' : '<h2 class="el-h">Fewer and fewer</h2><p class="el-p">The register grew from 9 million names to 93 million. Since 2003 the share of those who came to vote has fallen every time. The peak of that year has to be read with the numbers of <a href="#election-2003">Bayelsa and Cross River</a> in mind. For 1979, 1983 and 2007 only the valid votes are counted here, because the number of invalid papers was not found.</p>' +
        table('el-all', 'All elections', ['Year', 'First', 'Votes or seats', 'Share', 'Registered', 'Voted'], L.map(e => ['<a href="#election-' + e.y + '">' + e.y + '</a>', esc(e.c[0].n) + (e.y === 1993 ? ' <span class="soft">(cancelled)</span>' : ''), big(e.c[0].v) + (e.seats ? ' of ' + e.seats + ' seats' : ''), pct(e.c[0].v, e.seats || e.valid) + '%', e.reg ? big(e.reg) : '<span class="soft">not found</span>', came(e) ? '<span class="el-came"><i style="width:' + parseInt(came(e).replace(/\D+/, ''), 10) + '%"></i></span>' + came(e) : '<span class="soft">not found</span>'])) +
        '<h2 class="el-h">What it takes to win</h2><p class="el-p">Since 1979 the most votes are not enough. A President also needs a quarter of the votes in two thirds of the states, so that nobody can rule from one corner of the country. Abuja is counted along with the states. If nobody passes, the voters are asked again. That has never been necessary, although in <a href="#election-1979">1979</a> it took a court to do the sum.</p>') +
      '<h2 class="el-h">' + (done ? 'The election of 16 January 2027' : 'The next election') + '</h2><div class="el-p">' + N.paras(kids ? next.k : next.s) + (done ? '<p>This page was written before the vote and does not have the result yet.</p>' : '') + '</div>' +
      '<ul class="el-cand">' + N.world.eleccand.map(c => '<li><b>' + esc(c[1]) + '</b> <span class="soft">' + esc(c[0]) + '</span></li>').join('') + '</ul>' + (kids ? '' : srcs(next.x) +
        '<h2 class="el-h">How the numbers were checked</h2><div class="el-p"><p>The numbers by state come from lists on Wikipedia and from newspapers that printed the lists of the electoral commission. For each state the parties were added up and compared with the total of the state, and the states with the total of the country. For 1993, 1999, 2003, 2015 and 2019 every sum is right to the last vote.</p>' +
        '<p>Three sums are not. In 2011 the states of Nuhu Ribadu add up to 11,850 votes less than his total. In 2023 the states of Bola Tinubu add up to 10,929 votes more than the total that was announced; those of Atiku Abubakar and Peter Obi fit exactly. Neither difference changes who came first. For 1979 only the shares were found for all five men, and those of five states were corrected with a second table.</p>' +
        '<p>For 1983 no list by state was found that says where it comes from. For 2007 the commission has none itself. For 1993 the numbers were never official.</p></div>') + '</div>';
    let gone = false;
    Promise.all([N.borders(), results()]).then(function (a) {
      if (gone) return;
      N.$$('[data-el]', el).forEach(d => N.weaveMap(d, () => { const e = of(d.dataset.el), S = a[0].on(e.map); if (d.isConnected) N.mapOf(d, a[0], S, { day: e.map, fill: fill(e, a[1][e.y]) }); }));
    }).catch(() => 0);
    return () => { gone = true; };
  };
  /** small maps are drawn when they come into view */
  N.weaveMap = function (d, f) {
    if (!('IntersectionObserver' in window)) return f();
    const eye = new IntersectionObserver(l => { if (l.some(x => x.isIntersecting)) { eye.disconnect(); f(); } }, { rootMargin: '300px' }); eye.observe(d);
  };

  /* ---------- the page of one election ---------- */
  N.pages.election = function (el, arg) {
    const m = String(arg).match(/^(\d{4})(?:-(.+))?$/), e = m && of(m[1]); if (!e) return N.pages.lost(el, 'election-' + arg);
    const kids = N.kids(), L = all(), at = L.indexOf(e), prev = L[at - 1], next = L[at + 1], n = e.c.length, seats = e.m === 'seats', whole = seats ? e.seats : e.valid;
    const some = e.w;
    const row = (c, i) => '<li><span class="el-n">' + dot(i) + '<span><b>' + who(c) + '</b> <span class="soft">' + esc(c.y) + '</span></span></span><span class="el-bar"><i class="e' + (i + 1) + '" style="width:' + pct(c.v, e.c[0].v) + '%"></i></span><span class="el-v num"><b>' + pct(c.v, whole) + '%</b> ' + big(c.v) + (seats ? ' seats' : ' votes') + '</span>' +
      (some && !kids ? '<small class="soft">First in ' + e.w[i] + (e.y === 1979 ? ' of 19 states' : ' of ' + (e.y === 1993 ? 31 : 37) + ' places') + (e.y === 1993 ? '' : '; a quarter of the votes or more in ' + e.q[i]) + '</small>' : '') + '</li>';
    const facts = [['Day', N.fmt(e.d) + (e.y === 1964 ? ', and 18 March 1965 where nobody had voted' : '')], ['Registered', e.reg ? big(e.reg) : ''], ['Voted', came(e)], ['Seats', seats ? big(e.seats) : ''], ['Valid votes', !seats && e.valid ? big(e.valid) : ''], ['Invalid', e.bad ? big(e.bad) : '']].filter(x => x[1]);
    el.innerHTML = '<div class="wrap page el-page"><p class="crumb"><a href="#elections">Elections</a></p><h1><span class="num">' + e.y + '</span>: ' + esc(e.t) + '</h1>' +
      '<div class="el-two"><div class="el-left"><div class="map el-map"></div><p class="el-key small soft" hidden>' + (kids ? 'The stronger the colour, the bigger the part of the ' + (seats ? 'seats.' : 'votes.') : 'Colour: who was first in the ' + (e.y === 1959 ? 'region' : 'state') + '. Its depth: less than half of the ' + (seats ? 'seats' : 'votes') + ' ' + dot(0, 1) + dot(1, 1) + ' up to three quarters ' + dot(0, 2) + dot(1, 2) + ' more ' + dot(0, 3) + dot(1, 3) + (some && e.y > 1979 ? '. The ' + (e.y === 1993 ? '31 places are 30' : '37 places are 36') + ' states and Abuja.' : '')) + '</p></div>' +
      '<div class="el-right"><ol class="el-res">' + e.c.map(row).join('') + '</ol><p class="hs-p">' + N.sure(e.v, 'votes', e.vn) + '</p>' + (e.rest > 0 || e.more ? '<p class="small soft">' + (e.more ? e.more.map(x => esc(x[0]) + ' (' + esc(x[1]) + ') had ' + big(x[2]) + ' votes' + (e.rest ? '. ' : '.')).join(' ') : '') + (e.rest ? (e.more ? 'The others' : 'The other candidates') + ' had ' + big(e.rest) + ' votes together.' : '') + '</p>' : '') + (e.none ? '<p><b>' + esc(e.none) + '.</b></p>' : '') +
      '<dl class="facts">' + facts.map(f => '<dt>' + f[0] + '</dt><dd class="num">' + f[1] + '</dd>').join('') + '</dl><div class="el-one"></div></div>' +
      '<div class="el-text"><div class="story">' + N.paras(kids ? e.k : e.s) + '</div>' + (!kids && e.o ? '<p class="crit-a el-p"><b>The other side</b> ' + N.rich(e.o) + '</p>' : '') +
      '<p class="small">' + (e.h ? '<a href="#' + e.h + '">The chapter on this time</a> · ' : '') + '<a href="#g-' + e.g + '">' + esc(N.govs[e.g].t) + '</a> · <a href="#states-' + e.y + '">The map of ' + e.y + '</a></p>' + (kids ? '' : srcs(e.x)) + '</div></div><div class="el-list"></div>' +
      '<p class="tools">' + (prev ? '<a class="btn" href="#election-' + prev.y + '">Before: ' + prev.y + '</a>' : '') + (next ? '<a class="btn" href="#election-' + next.y + '">Next: ' + next.y + '</a>' : '') + '</p></div>';
    const box = N.$('.el-map', el), one = N.$('.el-one', el), tip = document.createElement('div'); tip.className = 'b-tip'; tip.hidden = true; el.append(tip);
    let gone = false, eye = null;
    Promise.all([N.borders(), results()]).then(function (a) {
      if (gone) return;
      const B = a[0], R = a[1][e.y], S = B.on(e.map), draw = () => N.mapOf(box, B, S, { day: e.map, names: true, fill: fill(e, R), mark: pick ? S.set[pick] : null, label: 'Map of the election of ' + e.y + (R ? '; the table names the result of each part' : '; there are no results by state') });
      let pick = R && R[m[2]] ? m[2] : '', wide = 0;
      const ids = R ? Object.keys(R).sort((x, y) => brief(e, x).localeCompare(brief(e, y))) : [];
      const lines = u => { const r = R[u]; return e.c.map((c, i) => i).filter(i => !seats || r[i]).sort((x, y) => r[y] - r[x]); };
      const val = (r, i) => (seats ? r[i] + ' of ' + r[n] + ' seats' : e.y === 1979 ? share(e, r, i) : share(e, r, i) + ', ' + big(r[i]) + ' votes');
      function show() {
        draw(); if (!R) return;
        N.$('select', one).value = pick;
        N.$('.el-say', one).innerHTML = pick ? '<h2><a href="#s-' + pick + '">' + esc(nameOf(e, pick)) + '</a></h2><ul>' + lines(pick).map(i => '<li>' + dot(i) + '<b>' + esc(e.c[i].n) + '</b> <span class="num">' + val(R[pick], i) + '</span></li>').join('') + '</ul>' : '';
      }
      const choose = u => { pick = u; show(); N.moved('election-' + e.y + (u ? '-' + u : '')); };
      if (R) {
        N.$('.el-key', el).hidden = false;
        one.innerHTML = '<label for="el-pick">' + (e.y === 1959 ? 'One region' : 'One state') + '</label> <select id="el-pick"><option value="">Choose, or press the map</option>' + ids.map(u => '<option value="' + u + '">' + esc(brief(e, u)) + '</option>').join('') + '</select><div class="el-say" aria-live="polite"></div>';
        N.$('select', one).addEventListener('change', ev => choose(ev.target.value));
        box.addEventListener('click', ev => { const g = ev.target.closest('.rg'), u = g && g.dataset.u; if (u && R[u]) choose(u === pick ? '' : u); });
        box.addEventListener('pointermove', function (ev) {
          const g = ev.pointerType !== 'touch' && ev.target.closest('.rg'), u = g && g.dataset.u; tip.hidden = !u || !nameOf(e, u); if (tip.hidden) return;
          tip.innerHTML = '<b>' + esc(nameOf(e, u)) + '</b>' + (R[u] ? lines(u).slice(0, 3).map(i => esc(last(e.c[i])) + ' ' + (seats ? R[u][i] : share(e, R[u], i))).join('<br>') : 'No result of its own');
          tip.style.left = Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8, ev.clientX + 16)) + 'px'; tip.style.top = (ev.clientY + 18 + tip.offsetHeight > innerHeight ? ev.clientY - tip.offsetHeight - 12 : ev.clientY + 18) + 'px';
        });
        box.addEventListener('pointerleave', () => { tip.hidden = true; });
        if (!kids || seats) N.$('.el-list', el).innerHTML = '<h2 class="el-h">' + (e.y === 1959 ? 'Region by region' : 'State by state') + '</h2><p class="small soft">' + (seats ? 'Seats.' : e.y === 1979 ? 'Shares of the valid votes. The numbers of votes were not found for every state.' : 'Votes, and their share of the valid votes in the state.') + ' The strongest is marked.</p>' +
          table('el-tab', 'Results by state', [e.y === 1959 ? 'Region' : 'State'].concat(e.c.map((c, i) => dot(i) + esc(last(c))), seats || e.y !== 1979 ? [seats ? 'All seats' : 'Valid votes'] : []), ids.map(u => { const r = R[u], t = top(e, r); return ['<a href="#s-' + u + '">' + esc(brief(e, u)) + '</a>'].concat(e.c.map((c, i) => (i === t ? '<b>' : '') + (seats ? r[i] : share(e, r, i)) + (i === t ? '</b>' : '') + (seats || e.y === 1979 ? '' : ' <span class="soft">' + big(r[i]) + '</span>')), seats || e.y !== 1979 ? [big(r[n])] : []); }));
        else N.$('.el-list', el).innerHTML = '<h2 class="el-h">Who was first in each state?</h2><ul class="el-kids">' + e.c.map((c, i) => { const l = ids.filter(u => top(e, R[u]) === i); return l.length ? '<li>' + dot(i) + '<b>' + esc(c.n) + '</b>: ' + N.list(l.map(u => esc(brief(e, u)))) + '</li>' : ''; }).join('') + '</ul>';
      } else one.innerHTML = '<p class="el-none"><b>No results by state.</b> ' + (e.y === 2007 ? 'The electoral commission never published them.' : e.y === 1983 ? 'We found no list that could be checked.' : 'We found none that agree with the final seats.') + '</p>';
      show();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!gone) draw(); });
      if ('ResizeObserver' in window) { eye = new ResizeObserver(() => { if (box.clientWidth !== wide) { wide = box.clientWidth; draw(); } }); eye.observe(box); }
    }).catch(function (x) { console.error(x); if (!gone) box.innerHTML = '<p>The map did not load. Check the connection and open the page again.</p>'; });
    return () => { gone = true; if (eye) eye.disconnect(); };
  };
})();
