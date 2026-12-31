/* The states, and the regions and states that came before them. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc;
  N.zones = [['nw', 'North West'], ['ne', 'North East'], ['nc', 'North Central'], ['sw', 'South West'], ['se', 'South East'], ['ss', 'South South']];
  /** the six zones with the states in them: of(zone) gives the ids, words(id) the inside of each link */
  N.zoneList = (of, words) => N.zones.map(z => { const ids = of(z[0]); return ids.length ? '<section class="zone"><h3><i class="z-' + z[0] + '"></i>' + z[1] + '</h3><ul class="chips">' + ids.map(u => '<li><a href="#s-' + u + '" data-u="' + u + '">' + words(u) + '</a></li>').join('') + '</ul></section>' : ''; }).join('');
  /** the ministers who have run the capital territory, the first one first */
  const capital = N.capital = () => N.offices['federal-capital-territory'].t.filter(t => t.o === 'min');
  const governor = s => (N.posts['gov:' + s] || []).find(t => t.b === 'now');

  /** the map of Nigeria with its slider, the states of the chosen year, and who governs now; the argument is a year */
  N.pages.states = function (el, arg) {
    const kids = N.kids(), inZone = z => N.world.states.filter(s => s.z === N.zones.find(x => x[0] === z)[1]).map(s => s.i);
    const table = '<section class="b-gov"><h2>Who governs now</h2><table class="tbl"><thead><tr><th>State</th><th>Governor</th><th>Party</th><th class="in">Since</th></tr></thead><tbody>' + N.world.states.map(function (s) {
      const t = s.i === 'fct' ? capital().find(x => x.b === 'now') : governor(s.i);
      return '<tr><td><a href="#s-' + s.i + '">' + esc(s.n) + '</a></td><td>' + (t ? N.linkTo(t) + (s.i === 'fct' ? ' <span class="soft small">minister, not a governor</span>' : '') : '<span class="soft">no one on record</span>') + '</td><td>' + esc(t && t.y ? t.y.split(/, (?:later )?/).pop().replace(/ from .*/, '') : '') + '</td><td class="in num">' + (t ? N.fmt(t.a) : '') + '</td></tr>';
    }).join('') + '</tbody></table></section>';
    const past = '<section class="b-past"><h2>Regions and states of the past</h2><ul class="chips">' + N.world.former.map(s => '<li><a href="#s-' + s.i + '">' + esc(s.n) + ', ' + N.year(s.a) + ' to ' + N.year(s.b) + '</a></li>').join('') + '</ul><p>' + (kids ? 'What was your own place part of long ago? <a href="#borders">Follow it through the years</a>.' : '<a href="#borders">Every change since 1914, and what your own local government area was part of</a>') + '</p></section>';
    el.innerHTML = '<div class="wrap page borders states"><div class="b-left"><div class="b-map"><p class="soft">Opening the map.</p></div><div class="b-key"></div>' + table + '</div>' +
      '<div class="b-right"><div class="b-head"><h1>States</h1><p>' + (kids ? 'Nigeria has 36 states and one capital territory, Abuja. Press a state to read about it. Move the slider to see the map of long ago.' : 'Nigeria has 36 states and the Federal Capital Territory, usually grouped in six zones. Press a state to read about it, or move the slider back to 1914 to see how the states were formed.') + '</p></div>' +
      '<div class="b-tell"><div class="b-step"><p class="num"></p><button type="button" class="btn lite" disabled></button><button type="button" class="btn lite" disabled></button></div><div class="b-text"></div></div>' +
      '<div class="b-parts">' + N.zoneList(inZone, u => esc(u === 'fct' ? 'Abuja' : N.places[u].n)) + '</div>' + past + '</div></div>';
    return N.statesMap(el, arg);
  };

  /** the regions and states that most of this land belonged to before, the latest first; parts of less than a tenth are left out */
  const before = s => s.was.filter(w => w[1] >= 10 && w[0] !== 'kamerun').map(w => w[0]);
  /** a few plain sentences for the Kids page */
  /** the whole text of the Kids page of a state. It does not say twice that Abuja is the capital */
  const tale = N.placeTale = (s, id) => simple(s, id) + (s.k ? ' ' + (id === 'fct' ? s.k.replace(/^Abuja is the capital of Nigeria\. /, '') : s.k) : '');
  function simple(s, id) {
    if (id === 'fct') return 'Abuja is the capital of Nigeria. It does not belong to any state, and a minister looks after it for the President.';
    if (s.state) return s.n + ' is a state in the ' + s.z + ' of Nigeria. Its capital is ' + s.c + '. It became a state in ' + N.year(s.a) + '.';
    return (/State$/.test(s.n) ? '' : 'The ') + s.n + ' is a part of Nigeria’s past. It lasted from ' + N.year(s.a) + ' to ' + N.year(s.b) + ', and its capital was ' + s.c + '. Today the land is shared by other states.';
  }
  /** the page of the capital territory: the minister now, then everyone before, with those who stood in between two ministers */
  function ministers(s, kids) {
    const all = capital(), junior = N.offices['federal-capital-territory'].t.filter(t => t.o === 'minst'), now = all.concat(junior).filter(t => t.b === 'now');
    const gov = t => (t.g || []).map(g => '<a href="#g-' + g + '">' + esc(N.govs[g].t.replace(/ government$/, '').replace(/ (military|civilian)$/, ' ($1)')) + '</a>').join(', '), full = t => (t.d === 'e' ? 'about ' : '') + N.span(t.a, t.b, true).replace(/^in /, '');
    const rows = all.map((t, i) => [N.num(t.a), '<tr><td class="num soft nr">' + (i + 1) + '</td><td>' + N.linkTo(t) + (t.c === 0 ? ' <span class="soft small">sources differ</span>' : '') + '</td><td>' + gov(t) + '</td><td class="in num">' + full(t) + '</td></tr>']);
    if (!kids) s.act.forEach(x => rows.push([N.num(x.a), '<tr class="stood"><td></td><td>' + (x.p ? '<a href="#p-' + x.p + '">' + esc(x.n) + '</a>' : esc(x.n)) + ' <span class="small">' + esc(x.l) + (x.one ? '; one source only' : '') + '</span></td><td></td><td class="in num">' + full(x) + '</td></tr>']));
    rows.sort((x, y) => x[0] - y[0]);
    return '<h2>The minister now</h2><ul class="folk">' + now.map(t => { const p = N.byId[t.p]; return '<li><a href="#p-' + p.i + '">' + N.face(p) + '<span><b>' + N.nice(p) + '</b><small>' + esc(t.l) + ', ' + N.span(t.a, t.b, true) + '</small></span></a></li>'; }).join('') + '</ul>' +
      '<h2>Every minister since 1976</h2><p>' + (kids ? 'Abuja has no governor. The President picks a minister to run it. ' + all.length + ' people have had this job.' : 'Abuja has no governor. The President names a minister to run it, and the people who live there have no vote on who that is. ' + all.length + ' ministers have held the post. The lines without a number are officials who stood in while there was no minister.') + '</p><div class="reign"></div>' +
      '<table class="tbl capital"><thead><tr><th><span class="vh">Number</span></th><th>Name</th><th>' + (kids ? 'Who ruled Nigeria' : 'Government') + '</th><th class="in">In office</th></tr></thead><tbody>' + rows.map(x => x[1]).join('') + '</tbody></table>' +
      (kids ? '' : '<p class="soft small">No one is on record from late October to December 1979, when the elected government took over, or from the arrest of Mamman Vatsa in December 1985 to February 1986. <span class="stood-src">Sources for those who stood in: ' + [...new Set(s.act.flatMap(x => x.x))].map(i => '<a data-src="' + i + '"></a>').join('; ') + '.</span></p><h2>Ministers of state</h2><p>The second minister, who helps the first. Some governments did not name one.</p>' + N.termTable(junior));
  }
  /* ---------- what a state shares with the history, the economy and the galaxy (work/ties.py) ---------- */
  const chip = (go, t) => '<li><a href="#' + go + '">' + esc(t) + '</a></li>', chipList = l => '<ul class="chips">' + l.join('') + '</ul>';
  /** links to the states in a list, with a word before them: "Where:" */
  N.tied = (list, word) => (list && list.length ? '<p class="tl-more tied">' + word + ' ' + list.map(i => '<a href="#s-' + i + '">' + esc(i === 'fct' ? 'Abuja' : N.places[i].n) + '</a>').join(', ') + '</p>' : '');
  /** the page that tells more about an event of the timeline */
  N.tiedPage = function (e) {
    if (!e.g) return '';
    const words = { star: 'Follow it in the galaxy', sector: 'More in the pages on the economy', tour: 'Walk through it', atlas: 'See the map', h: 'The whole chapter', election: 'The results by state' };
    return '<p class="tl-more"><a href="#' + e.g + '">' + words[e.g.split('-')[0]] + '</a></p>';
  };
  /** what happened in this state: the timeline, and the chapters of the history with their events */
  function happened(s, kids) {
    const ev = kids ? [] : N.world.events.filter(e => (e.u || []).includes(s.i) && e.d <= N.today).reverse(), by = new Map(), C = N.world.chapters;
    (s.h || []).forEach(x => { if (kids && !C[x[0]].e[x[1]][3]) return; by.set(x[0], (by.get(x[0]) || []).concat(x[1])); });
    if (!ev.length && !by.size) return '';
    const chapter = ([n, l]) => '<li><a href="#h-' + C[n].i + '"><b>' + (n + 1) + '. ' + esc(C[n].t) + '</b></a> <span class="soft small num">' + esc(C[n].w) + '</span>' + (kids ? '' : '<ul>' + l.map(i => '<li><a href="#h-' + C[n].i + '--' + (i + 1) + '">' + esc(C[n].e[i][1]) + '</a></li>').join('') + '</ul>') + '</li>';
    const rows = [...by].map(chapter), many = rows.length > 4, line = e => '<li><span class="num soft">' + N.fmt(e.d) + '</span> <a href="#timeline" data-ev="' + e.d + '">' + esc(e.t) + '</a></li>';
    const sum = [...by.values()].reduce((n, l) => n + l.length, 0);
    return '<section class="here"><h2>What happened here</h2>' + (ev.length ? '<ul class="here-ev">' + ev.slice(0, 8).map(line).join('') + '</ul>' + (ev.length > 8 ? '<details><summary>' + (ev.length - 8) + ' earlier events</summary><ul class="here-ev">' + ev.slice(8).map(line).join('') + '</ul></details>' : '') : '') +
      (by.size ? '<h3>In the history from 1914 to the Biafran war</h3>' + (many ? '<details><summary>' + (kids ? rows.length + ' chapters' : sum + ' events in ' + rows.length + ' chapters') + '</summary><ol class="here-ch">' + rows.join('') + '</ol></details>' : '<ol class="here-ch">' + rows.join('') + '</ol>') : '') + '</section>';
  }
  /** the industries whose articles speak of this state, and the stars of the galaxy that are joined to it */
  function around(s, kids) {
    const sec = (s.sec || []).map(i => N.world.sect.find(x => x[0] === i)).filter(Boolean), sky = kids ? [] : s.sky || [];
    return (sec.length ? '<h2>Work and money</h2><p>' + (kids ? 'Read about work that people do here.' : 'Articles on the economy that speak of this state.') + '</p>' + chipList(sec.map(x => chip('sector-' + x[0], x[2]))) : '') +
      (sky.length ? '<h2>In the galaxy</h2><p>People, companies, events and more that are joined to ' + (s.i === 'fct' ? 'Abuja' : esc(s.n) + ' State') + '.</p>' + chipList(sky.map(x => chip('star-' + x[0], x[1])).concat(chip('star-st-' + s.i, 'All of them as a map'))) : '');
  }
  /** the neighbours, the rivers, the size and the people, for the box of facts */
  function lie(s) {
    if (!s.nb) return [];
    const near = s.nb.map(i => '<a href="#s-' + i + '">' + esc(i === 'fct' ? 'Abuja' : N.places[i].n) + '</a>').concat(s.ab.map(x => '<a href="#star-' + x[0] + '">' + esc(x[1]) + (/^(niger|benin)-republic$/.test(x[0]) ? ' Republic' : '') + '</a>'));
    return [['People', '<a href="#atlas-people">' + (s.pop / 1e6).toFixed(1) + ' million</a> <span class="soft small">estimate for 2022</span>'], ['Area', '<span class="num">' + N.commas(s.km) + '</span> km² <span class="soft small">measured on our map</span>'], ['Neighbours', near.join(', ')], [s.riv.length > 1 ? 'Large rivers' : 'Large river', s.riv.length ? '<a href="#atlas-physical">' + esc(s.riv.join(', ')) + '</a>' : '']];
  }
  const councils = s => '<details class="lgs"><summary>The ' + s.lg.length + (s.i === 'fct' ? ' area councils' : ' local government areas') + '</summary><ul class="chips">' + s.lg.map(l => chip('b-' + s.i + '.' + N.slug(l), l)).join('') + '</ul></details>';

  N.pages.s = function (el, id) {
    const s = N.places[id], kids = N.kids();
    if (!s) return N.pages.lost(el, id);
    const post = k => N.posts[k + ':' + id] || [], leaders = post('gov').concat(post('regov'), post('premier')).sort((x, y) => (x.A || x.B || 9999) - (y.A || y.B || 9999)), deps = post('depgov'), regional = N.terms.filter(t => t.o === 'regmin' && t.s === id).sort((x, y) => x.A - y.A);
    const sen = N.terms.filter(t => t.o === 'sen' && t.s === id), title = s.n + (s.state && id !== 'fct' ? ' State' : ''), old = s.state ? before(s) : [];
    const kin = s.state ? [] : N.world.states.filter(x => before(x).includes(id));
    const facts = [['Capital', esc(s.c)], ['Minister', id === 'fct' ? capital().filter(t => t.b === 'now').map(N.linkTo).join('') : ''], ['Zone', s.z], [s.state ? 'Created' : 'From', N.fmt(s.a)], ['Until', s.b && s.b !== 'now' ? N.fmt(s.b) : ''], ['Made from', esc(s.f || '')], ['Largest town', esc(s.big || '')], ...lie(s), ['Before that', old.map(u => (N.places[u] ? '<a href="#s-' + u + '">' + esc(N.unitName(u)) + '</a>' : esc(N.unitName(u)))).join(', ')]].filter(x => x[1]);
    const bySeat = {};
    sen.forEach(t => (t.q || ['?']).forEach(q => { (bySeat[q] = bySeat[q] || []).push(t); }));
    el.innerHTML = '<div class="wrap page"><p class="crumb"><a href="#states">States</a></p><h1>' + esc(title) + '</h1><div class="art" style="margin-top:22px"><div><div class="story">' + N.paras(kids ? [tale(s, id)] : s.s) + '</div>' + (!kids && s.k ? '<div class="fun"><h2>Did you know?</h2><p>' + N.rich(s.k) + '</p></div>' : '') + N.tourLinks(id) + happened(s, kids) +
      (leaders.length ? '<h2>' + 'Who has led it' + '</h2><div class="reign"></div>' + N.termTable(leaders, ['Office', t => esc(t.l.replace(/ of (the )?.*$/, '')) + (t.y && t.y !== 'Military' ? ', <span class="soft">' + esc(t.y) + '</span>' : '')]) : '') +
      (regional.length && !kids ? '<h2>Its ministers</h2><p>From the yearly official lists, so the years are those of the lists. <a href="#o-regional-ministers">The ministers of all the regions</a></p>' + N.termTable(regional, ['Ministry', t => esc(t.m)]) : '') +
      (id === 'fct' ? ministers(s, kids) : '') +
      (deps.length && !kids ? '<h2>Deputy governors</h2>' + N.termTable(deps) : '') +
      (sen.length ? '<h2>Senators</h2><table class="tbl"><tbody>' + N.world.asms.filter(a => bySeat[a.i]).reverse().map(a => '<tr><td class="in"><a href="#a-' + a.i + '">' + esc(a.t) + '</a><br><span class="num small">' + N.span(a.a, a.b) + '</span></td><td>' + bySeat[a.i].map(t => N.linkTo(t) + ' <span class="soft small">' + esc((t.j || '').replace(s.n + ' ', '').replace(', ' + s.n, '')) + (t.y ? ', ' + esc(t.y) : '') + '</span>').join('<br>') + '</td></tr>').join('') + '</tbody></table>' : '') +
      '<section class="el-here"></section>' + (s.state ? around(s, kids) : '') + (s.state ? '<section class="nat-here"></section>' : '') + '</div><aside class="side"><section class="b-small"></section><section><h2>Facts</h2><dl class="facts">' + facts.map(f => '<dt>' + f[0] + '</dt><dd>' + f[1] + '</dd>').join('') + '</dl>' + (s.state ? '<p><a class="btn" href="#atlas-in-' + id + '">Show it in the atlas</a></p>' + councils(s) : '') + '</section>' + (kin.length ? '<section><h2>Today this land is</h2><ul class="chips">' + kin.map(x => '<li><a href="#s-' + x.i + '">' + esc(x.n) + '</a></li>').join('') + '</ul></section>' : '') + '</aside></div></div>';
    if (N.$('.stood-src', el)) N.extra('sources.json').then(S => N.$$('.stood-src a', el).forEach(a => { const x = S[+a.dataset.src]; a.href = x[1]; a.textContent = x[0]; }));
    N.$$('[data-ev]', el).forEach(x => x.addEventListener('click', () => { N.state.event = x.dataset.ev; }));
    if (s.state) N.stateNations(N.$('.nat-here', el), id);
    N.stateVotes(N.$('.el-here', el), id, old);
    N.smallBorders(N.$('.b-small', el), id);
    N.pictures(el, 's-' + id);
    const reign = N.$('.reign', el);
    if (reign) N.reign(reign, id === 'fct' ? capital() : post('gov').length ? post('gov') : post('premier').length ? post('premier') : post('regov'));
  };
})();
