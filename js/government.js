/* The sixteen governments with their ministers, and the ten Senates with their seats. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc;
  const faces = list => '<ul class="top3">' + list.map(t => { const p = N.byId[t.p]; return '<li><a href="#p-' + p.i + '">' + N.face(p) + '<span><b>' + N.nice(p) + '</b><small>' + esc(t.l) + ', ' + N.span(t.a, t.b).replace(/^in /, '') + '</small></span></a></li>'; }).join('') + '</ul>';

  /* ---------- what critics said, and what the government answered (work/txt/critics.txt) ---------- */
  function critics(g, kids, rank) {
    const S = N.world.critsrc, list = (g.c || []).filter(c => !kids || c.k);
    return list.length ? '<ul class="crit">' + list.map(c => '<li><span class="num">' + esc(c.w) + '</span><div><h' + rank + '>' + esc(c.t) + '</h' + rank + '><p class="hs-p">' + N.sure(c.v, 'said', c.vn) + '</p><p>' + N.rich(kids ? c.k : c.s) + '</p>' + (!kids && c.a ? '<p class="crit-a"><b>What followed</b> ' + N.rich(c.a) + '</p>' : '') +
      (kids ? '' : '<p class="soft small">' + (c.x.length > 1 ? 'Sources: ' : 'Source: ') + c.x.map(x => '<a href="' + esc(S[x][1]) + '">' + esc(S[x][0]) + '</a>').join('; ') + '</p>') + '</div></li>').join('') + '</ul>' : '';
  }
  N.pages.critics = function (el) {
    const kids = N.kids(), rows = N.world.govs;
    el.innerHTML = '<div class="wrap page"><p class="crumb"><a href="#governments">Governments</a></p><h1>What critics said</h1><p style="max-width:57ch;margin-top:10px">' + (kids ? 'Leaders make mistakes, and some do great harm. In every time there were people who said so out loud: writers, singers, students, workers and lawyers. Some of them went to prison for it.' : 'Every government since 1914 has had critics: editors, market women, unions, students, singers, judges and human rights groups. Many of them paid for it with prison, exile or their lives. Here is what they said, one government after the other, and what the government did. +234pedia is independent of every government. The <a href="#journalists">journalists</a> have a page of their own.') + '</p><ul class="chips" style="margin-top:18px">' +
      rows.map(g => '<li><button type="button" data-jump="' + g.i + '">' + esc(g.t) + '</button></li>').join('') + '</ul>' +
      rows.map(g => '<section id="crit-' + g.i + '"><h2 style="margin:44px 0 10px" tabindex="-1"><a href="#g-' + g.i + '">' + esc(g.t) + '</a> <span class="soft small num">' + N.span(g.a, g.b).replace(/^in /, '') + '</span></h2>' + critics(g, kids, 3) + '</section>').join('') + '</div>';
    N.$$('[data-jump]', el).forEach(b => b.addEventListener('click', function () {
      const h = N.$('#crit-' + b.dataset.jump + ' h2', el);
      h.focus({ preventScroll: true });
      h.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }));
  };

  /* ---------- journalists against governments, for them, or both (work/txt/journalists.txt) ---------- */
  const PRESS = [
    ['against', 'Against governments', 'They wrote what those in power did not want to read. Many were locked up for it, and some were killed.', 'They wrote things that leaders did not want people to know.'],
    ['for', 'For governments', 'They used their pen or their voice for those in power, and most of them were paid for it as spokesmen or ministers. Speaking for a government is not a crime, and some did it because they believed in it. Here is what they said, and what others said about them.', 'They spoke for the leaders. Their job was to explain what the leaders did, and to defend it.'],
    ['both', 'First against, then for', 'Critics who later worked for a government, some of them for the same kind of rule that had once jailed them or their friends.', 'First they spoke up against leaders. Later they worked for leaders.']
  ];
  N.pages.journalists = function (el, id) {
    const kids = N.kids(), S = N.world.journsrc, J = N.world.journ;
    const row = c => '<li id="j-' + c.i + '" tabindex="-1"><span class="num">' + esc(c.w[0].toUpperCase() + c.w.slice(1)) + '</span><div><h3>' + N.rich(c.h) + '</h3><p class="soft small">' + esc(c.o) + '</p><p class="hs-p">' + N.sure(c.v, 'said', c.vn) + '</p><p>' + N.rich(kids ? c.k : c.s) + '</p>' +
      (kids ? '' : (c.a ? '<p class="crit-a"><b>What followed</b> ' + N.rich(c.a) + '</p>' : '') + (c.c ? '<p class="crit-a"><b>The other side</b> ' + N.rich(c.c) + '</p>' : '') +
        '<p class="soft small">' + (c.x.length > 1 ? 'Sources: ' : 'Source: ') + c.x.map(x => '<a href="' + esc(S[x][1]) + '">' + esc(S[x][0]) + '</a>').join('; ') + '</p>') + '</div></li>';
    el.innerHTML = '<div class="wrap page"><p class="crumb"><a href="#governments">Governments</a></p><h1>Journalists and power</h1><p style="max-width:57ch;margin-top:10px">' + (kids ? 'Journalists find out what is going on and tell everybody. Some told people what leaders did wrong. Others spoke for the leaders.' : 'Some journalists spoke against the governments of Nigeria, such as Dele Giwa, who was killed by a parcel bomb. Others spoke for them, and some did first the one and then the other. The list is a choice and not complete. Read also <a href="#critics">what critics said about each government</a>.') + '</p><ul class="chips" style="margin-top:18px">' +
      PRESS.map(g => '<li><button type="button" data-jump="' + g[0] + '">' + g[1] + ' <span class="soft num" style="margin-left:7px">' + J[g[0]].filter(c => !kids || c.k).length + '</span></button></li>').join('') + '</ul>' +
      PRESS.map(g => '<section id="press-' + g[0] + '"><h2 style="margin:44px 0 6px" tabindex="-1">' + g[1] + '</h2><p style="max-width:57ch;margin:0 0 14px">' + g[kids ? 3 : 2] + '</p><ul class="crit">' + J[g[0]].filter(c => !kids || c.k).map(row).join('') + '</ul></section>').join('') + '</div>';
    const soft = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    N.$$('[data-jump]', el).forEach(b => b.addEventListener('click', function () {
      const h = N.$('#press-' + b.dataset.jump + ' h2', el);
      h.focus({ preventScroll: true });
      h.scrollIntoView({ block: 'start', behavior: soft });
    }));
    /* one journalist from the search: the page opens at that place, unless the reader came back to another one */
    const at = id && document.getElementById('j-' + id);
    if (at) setTimeout(function () { if (at.isConnected && window.scrollY < 2) { at.focus({ preventScroll: true }); at.scrollIntoView({ block: 'start' }); } }, 0);
  };
  N.pages.j = N.pages.journalists;

  /* ---------- governments ---------- */
  /** the leader who came to power with this government */
  const lead = g => N.rulers().find(r => r.A >= N.num(g.a) - 0.05 && r.A < N.num(g.b)) || {};
  N.pages.governments = function (el) {
    const kids = N.kids(), rows = N.world.govs, ministries = Object.values(N.offices).filter(N.isMinistry).sort((a, b) => (a.n < b.n ? -1 : 1));
    el.innerHTML = '<div class="wrap page"><h1>Governments</h1><p style="max-width:57ch">' + (kids ? 'A government is the team that runs the country. Its members are called ministers. Pick a government to see the team.' : 'Sixteen governments have run Nigeria since 1914. Open one to see its leader and its ministers, or follow one ministry through time.') + '</p><div class="clothkey"><h2>How to read the cloth</h2><p>' + (kids ? 'Each government has a strip of cloth.' : 'Each government has a strip of cloth, drawn to scale.') + '</p>' + N.legend('Length', kids) + '</div><ol class="eras">' +
      rows.map(g => '<li><a href="#g-' + g.i + '"><span class="num">' + N.span(g.a, g.b).replace('since', 'from').replace(/^in /, '') + '</span><b>' + esc(g.t) + '<br><span class="soft small" style="font-family:var(--ui);font-weight:400">' + esc(g.w) + '</span></b><span class="strip"><canvas data-g="' + g.i + '" aria-hidden="true"></canvas><small>' + N.how(lead(g).how, kids) + '</small></span></a></li>').join('') + '</ol>' +
      '<h2 style="margin:46px 0 10px">What critics said</h2><p style="max-width:57ch">' + (kids ? 'Many people told the leaders that they were wrong.' : 'Every government had critics, and many of them were punished.') + ' <a href="#critics">' + (kids ? 'Read what they said' : 'Read what they said, and what the government did') + '</a>.</p>' +
      '<h2 style="margin:36px 0 10px">Coups and plots</h2><p style="max-width:57ch">' + (kids ? 'Six times soldiers took power by force.' : 'Six governments fell to soldiers. Others beat off an attempt, or accused somebody of planning one.') + ' <a href="#coups">' + (kids ? 'Read what happened' : 'See every coup, attempt and alleged plot') + '</a>.</p>' +
      '<h2 style="margin:36px 0 10px">Corruption cases</h2><p style="max-width:57ch">' + (kids ? 'Many politicians were accused of taking money. Some were found guilty, and some were not.' : 'Accusations, trials, sentences and pardons since 1943, with what the accused answered.') + ' <a href="#cases">See all ' + N.world.cases.length + ' cases</a>, or <a href="#casenet">who is connected to whom</a>.</p>' +
      '<h2 style="margin:36px 0 10px">Journalists and power</h2><p style="max-width:57ch">' + (kids ? 'Some journalists spoke against the leaders. Others spoke for them.' : 'Dele Giwa and others who wrote against governments, and those who spoke for them.') + ' <a href="#journalists">Meet the journalists</a>.</p>' +
      '<h2 style="margin:36px 0 10px">Offices through time</h2><ul class="chips">' + [['leaders', 'Leaders of Nigeria'], ['vice', 'Vice presidents'], ['senate-president', 'Senate Presidents'], ['speaker', 'Speakers']].concat(N.benches.map(c => [c[1], c[2]]), N.chiefs.map(c => [c[1], c[2]])).map(o => '<li><a href="#o-' + o[0] + '">' + o[1] + '</a></li>').join('') + '</ul>' +
      '<h2 style="margin:36px 0 10px">Ministries</h2><ul class="chips">' + ministries.map(o => '<li><a href="#o-' + o.i + '">' + esc(o.n) + ' <span class="soft num" style="margin-left:7px">' + o.t.length + '</span></a></li>').join('') + '</ul></div>';
    N.$$('[data-g]', el).forEach(function (c) {
      const g = N.govs[c.dataset.g], a = N.num(g.a), b = N.num(g.b), part = (A, B) => ({ A, B, kind: N.rule((A + B) / 2), name: g.t, how: lead(g).how });
      /* 1993 has two colours, because the soldiers handed over to Ernest Shonekan in August */
      const swap = N.num('1993-08-26'), parts = g.i === 'shonekan' ? [part(a, swap), part(swap, b)] : [part(a, b)];
      N.weaveLater(c, () => N.strip(c, parts, a, b, 136));
    });
    N.paintLegend(el, N.perYear(N.$('.strip', el), 136));
  };
  N.pages.g = function (el, id) {
    const g = N.govs[id], kids = N.kids();
    if (!g) return N.pages.lost(el, id);
    const a = N.num(g.a), b = N.num(g.b), at = N.world.govs.indexOf(g), prev = N.world.govs[at - 1], next = N.world.govs[at + 1];
    const team = N.terms.filter(t => (t.g || []).includes(id)), full = team.filter(t => t.o === 'min').sort((x, y) => (x.m < y.m ? -1 : x.m > y.m ? 1 : (x.A || 0) - (y.A || 0))), chiefs = N.chiefs.flatMap(c => team.filter(t => t.o === c[0]).sort((x, y) => x.A - y.A)), aides = N.benches.slice(0, 5).flatMap(c => team.filter(t => t.o === c[0]).sort((x, y) => x.A - y.A)), junior = team.filter(t => t.o === 'minst').sort((x, y) => (x.m < y.m ? -1 : x.m > y.m ? 1 : (x.A || 0) - (y.A || 0)));
    const inside = t => t.A != null && t.B != null && Math.min(t.B, b) - Math.max(t.A, a) > 0.02;
    const top = N.offices.leaders.t.filter(inside).concat(N.offices.vice.t.filter(inside)), events = N.world.events.filter(e => N.num(e.d) >= a && N.num(e.d) < b);
    el.innerHTML = '<div class="wrap page"><p class="crumb"><a href="#governments">Governments</a></p><h1>' + esc(g.t) + '</h1><p style="margin-top:10px">' + esc(g.w) + ', ' + N.span(g.a, g.b, true) + '</p><div class="story" style="margin-top:20px">' + N.paras(g.s) + '</div>' + (id === 'col' ? '' : N.told.box(a, b, 'These years, step by step')) +
      '<h2 style="margin:30px 0 10px">What critics said</h2>' + critics(g, kids, 3) + '<p class="small"><a href="#critics">The critics of all sixteen governments</a> · <a href="#journalists">Journalists against and for governments</a></p>' +
      (N.casesOf(id).length ? '<h2 style="margin:30px 0 10px">Corruption cases from this time</h2>' + N.caseLinks(N.casesOf(id)) + '<p class="small" style="margin-top:12px"><a href="#cases">All corruption cases, and how each ended</a></p>' : '') +
      (N.electionsOf(id).length ? '<h2 style="margin:30px 0 10px">Elections</h2>' + N.electionLinks(N.electionsOf(id)) + '<p class="small" style="margin-top:12px"><a href="#elections">All elections since 1959, state by state</a></p>' : '') +
      (N.coupsOf(id).length ? '<h2 style="margin:30px 0 10px">Coups and plots against it</h2>' + N.coupLinks(N.coupsOf(id)) + '<p class="small" style="margin-top:12px"><a href="#coups">All coups and plots since 1960</a></p>' : '') +
      (top.length ? '<h2 style="margin:30px 0 0">At the top</h2>' + faces(top) : '') +
      (full.length ? '<h2 style="margin:30px 0 10px">Ministers</h2><p class="soft">' + new Set(full.concat(junior).map(t => t.p)).size + ' people in the list were ministers in this government.</p>' + N.termTable(full, ['Ministry', t => '<a href="#o-' + N.slug(t.m) + '">' + esc(t.m) + '</a>']) : '') +
      (junior.length && !kids ? '<h2 style="margin:34px 0 10px">Ministers of state</h2>' + N.termTable(junior, ['Ministry', t => esc(t.m)]) : '') +
      (aides.length ? '<h2 style="margin:34px 0 10px">' + (id === 'col' ? 'Chief Justices' : aides.some(N.isAide) ? 'Around the President, and the Chief Justice' : 'The Chief Justice') + '</h2>' + N.termTable(aides, ['Office', t => '<a href="#' + N.officePage(t) + '">' + esc(t.l) + '</a>']) : '') +
      (chiefs.length ? '<h2 style="margin:34px 0 10px">Heads of the forces and the police</h2>' + N.termTable(chiefs, ['Office', t => '<a href="#' + N.officePage(t) + '">' + esc(t.l) + '</a>']) : '') +
      (events.length ? '<h2 style="margin:34px 0 10px">What happened</h2><ul>' + events.map(e => '<li>' + N.fmt(e.d) + ': <a href="#timeline" data-ev="' + e.d + '">' + esc(e.t) + '</a></li>').join('') + '</ul>' : '') +
      '<p class="tools">' + (prev ? '<a class="btn" href="#g-' + prev.i + '">Before: ' + esc(prev.t) + '</a>' : '') + (next ? '<a class="btn" href="#g-' + next.i + '">Next: ' + esc(next.t) + '</a>' : '') + '</p></div>';
    N.$$('[data-ev]', el).forEach(x => x.addEventListener('click', () => { N.state.event = x.dataset.ev; }));
    N.pictures(el, 'g-' + id);
  };

  /* ---------- the Senate ---------- */
  const partyAt = N.partyAt, hue = y => 'var(--p' + N.partyTone(y).slice(1) + ')';
  /** the seats of one Assembly: every district once, with the people who held it */
  function seats(id) {
    const by = {};
    N.terms.forEach(t => { if (t.o === 'sen' && (t.q || []).includes(id)) (by[t.j] = by[t.j] || []).push(t); });
    return Object.values(by).map(l => l.sort((x, y) => (x.A || 0) - (y.A || 0)));
  }
  function tally(list, id) {
    const c = {};
    list.forEach(s => { const y = partyAt(s[0], id); c[y] = (c[y] || 0) + 1; });
    return Object.entries(c).sort((a, b) => (a[0] === 'not known') - (b[0] === 'not known') || b[1] - a[1]);
  }
  N.pages.assembly = function (el) {
    const kids = N.kids();
    el.innerHTML = '<div class="wrap page"><h1>National Assembly</h1><p style="max-width:57ch">' + (kids ? 'The National Assembly makes the laws. It has two parts: the Senate and the House of Representatives. Every state sends three senators, big or small.' : 'The National Assembly has two houses. The Senate gives every state the same number of seats, three today. The House of Representatives gives more seats to states with more people. Senators have an article each. The other members of the House are named in the hall of the 10th Assembly below, and their articles are still to come.') + '</p><h2 class="h-head" style="margin:26px 0 0">Who sits where</h2><div class="halls"></div><h2 style="margin:0 0 10px">All the Assemblies</h2><p style="max-width:61ch">' + (kids ? 'Each strip shows how many senators each party had at the start.' : 'Each strip shows the Senate by party, counted by the first holder of each seat. The lists do not say when a senator changed party, so the numbers can differ from the election result.') + '</p><ol class="eras">' +
      N.world.asms.slice().reverse().map(function (a) {
        const s = seats(a.i), t = tally(s, a.i), n = s.length || 1;
        return '<li><a href="#a-' + a.i + '"><span class="num">' + N.span(a.a, a.b) + '</span><b>' + esc(a.t) + '</b><span>' + (a.i === 'first' ? '<span class="soft">' + s.length + ' senators on record so far</span>' : '<span style="display:flex;height:22px" aria-hidden="true">' + t.map(x => '<i style="width:' + x[1] / n * 100 + '%;background:' + hue(x[0]) + ';border-right:1px solid var(--page)"></i>').join('') + '</span><span class="soft small num p-key">' + t.slice(0, 4).map(x => '<span><i style="background:' + hue(x[0]) + '"></i>' + x[0] + ' ' + x[1] + '</span>').join(' ') + '</span>') + '</span></a></li>';
      }).join('') + '</ol><h2 style="margin:40px 0 10px">Who chaired them</h2><ul class="chips"><li><a href="#o-senate-president">Presidents of the Senate</a></li><li><a href="#o-speaker">Speakers of the House</a></li><li><a href="#o-deputy-senate-president">Deputy Presidents of the Senate</a></li><li><a href="#o-deputy-speaker">Deputy Speakers</a></li></ul></div>';
    return N.halls(N.$('.halls', el), N.$('.h-head', el));
  };
  N.pages.a = function (el, id) {
    const a = N.asms[id];
    if (!a) return N.pages.lost(el, id);
    const list = seats(id), A = N.num(a.a), B = N.num(a.b), at = N.world.asms.indexOf(a), prev = N.world.asms[at - 1], next = N.world.asms[at + 1];
    const inside = t => t.A != null && t.B != null && Math.min(t.B, B) - Math.max(t.A, A) > 0.02;
    const top = ['senate-president', 'deputy-senate-president', 'speaker', 'deputy-speaker'].flatMap(o => N.offices[o].t.filter(inside));
    const by = {};
    list.forEach(s => { const k = s[0].s || ''; (by[k] = by[k] || []).push(s); });
    el.innerHTML = '<div class="wrap page"><p class="crumb"><a href="#assembly">National Assembly</a></p><h1>' + esc(a.t) + '</h1><p style="margin-top:10px">' + N.span(a.a, a.b, true).replace('to 12 June 2027', 'to June 2027') + '</p><div class="story" style="margin-top:20px">' + N.paras(a.s) + '</div>' +
      (top.length ? '<h2 style="margin:30px 0 0">Leaders</h2>' + faces(top) : '') +
      (id === 'first' ? '' : '<h2 style="margin:34px 0 0">' + (B > N.num(N.today) ? 'Who sits where' : 'Who sat where') + '</h2><div class="hall"></div>') +
      '<h2 style="margin:34px 0 10px">Senators</h2><table class="tbl"><tbody>' + Object.keys(by).sort((x, y) => ((N.places[x] || { n: '~' }).n < (N.places[y] || { n: '~' }).n ? -1 : 1)).map(k => '<tr><td class="in">' + (N.places[k] ? '<a href="#s-' + k + '">' + esc(N.places[k].n) + '</a>' : 'Region not named') + '</td><td>' + by[k].sort((x, y) => (x[0].j < y[0].j ? -1 : 1)).map(s => s.map(N.linkTo).join(', then ') + ' <span class="soft small">' + esc((s[0].j || '').replace((N.places[k] || { n: '' }).n + ' ', '').replace(', ' + (N.places[k] || { n: '' }).n, '')) + (s[0].y ? ', ' + esc(partyAt(s[0], id)) : '') + '</span>').join('<br>') + '</td></tr>').join('') + '</tbody></table>' +
      '<p class="tools">' + (prev ? '<a class="btn" href="#a-' + prev.i + '">Before: ' + esc(prev.t) + '</a>' : '') + (next ? '<a class="btn" href="#a-' + next.i + '">Next: ' + esc(next.t) + '</a>' : '') + '</p></div>';
    if (id !== 'first') return N.hall(N.$('.hall', el), id);
  };
})();
