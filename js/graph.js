/* The network behind the galaxy: nine categories, every entry, and every connection with its source.
   Hand-written entries and connections come from data/galaxy.json. Connections between people, governments, states,
   parties, events and periods are worked out here from the data that the encyclopedia already has. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc;

  /* one: the word for one entry; d: the woven sign, in a square of 24 */
  const CATS = N.cats = [
    { i: 'country', n: 'Country', c: '#23b2a5', s: 'Countries that ruled, armed, fought, lent to or bought from Nigeria', k: 'Countries that had a part in Nigeria’s story', d: 'M12 0 24 12 12 24 0 12ZM12 5.5 5.5 12 12 18.5 18.5 12ZM12 9 15 12 12 15 9 12Z' },
    { i: 'organization', n: 'Organization', c: '#9a5dd5', s: 'Parties, unions, religious bodies, armed groups, public bodies and clubs of states', k: 'Groups of people who work, pray, march or fight together', d: 'M12 0 17.5 5.75 12 11.5 6.500 5.75ZM5.750 12.500 11.250 18.250 5.750 24 .25 18.250ZM18.250 12.500 23.750 18.250 18.250 24 12.750 18.250Z' },
    { i: 'company', n: 'Company', c: '#e87e34', s: 'Firms that trade, drill, build, bank and arm', k: 'Businesses, from oil firms to phone networks', d: 'M1 23V14H7V23ZM9 23V7.500H15V23ZM17 23V1H23V23Z' },
    { i: 'asset-manager', n: 'Asset manager', c: '#2f9cd8', s: 'Firms and funds that hold shares and invest money for others', k: 'Firms that look after other people’s money and buy parts of companies', d: 'M12 1 23.500 6.250 12 11.500 .5 6.250ZM.5 10 12 15.250 23.500 10V13.250L12 18.500 .5 13.250ZM.5 16 12 21.250 23.500 16V19L12 24 .5 19Z' },
    { i: 'government', n: 'Government', c: '#de3a46', s: 'Federal governments, states, old kingdoms, the National Assembly and the courts', k: 'Those who made the rules: governments, states and old kingdoms', d: 'M12 0 23.500 8H.5ZM3 10H7V19H3ZM10 10H14V19H10ZM17 10H21V19H17ZM1 21H23V24H1Z' },
    { i: 'person', n: 'Person', c: '#ba9c13', s: 'Everyone who has held high office since 1914, and others who shaped events', k: 'Leaders, writers, soldiers and business people', d: 'M12 0 17.500 5.750 12 11.500 6.500 5.750ZM12 11.500 23 24H1Z' },
    { i: 'contract', n: 'Contract', c: '#df5ba1', s: 'Treaties, licences, loans, building deals and payments', k: 'Deals and promises that were signed', d: 'M0 2 12 12 0 22ZM24 2 12 12 24 22Z' },
    { i: 'weapon', n: 'Weapon', c: '#51b148', s: 'Guns, ships, aircraft and drones, and who sold and used them', k: 'Weapons used in Nigeria, and where they came from', d: 'M12 0 18.500 10H14V24H10V10H5.500Z' },
    { i: 'time', n: 'Time', c: '#616ed7', s: 'Eight periods and the events that turned them', k: 'The days that changed Nigeria', d: 'M0 5 6 0 12 5 18 0 24 5V9L18 4 12 9 6 4 0 9ZM0 12.500 6 7.500 12 12.500 18 7.500 24 12.500V16.500L18 11.500 12 16.500 6 11.500 0 16.500ZM0 20 6 15 12 20 18 15 24 20V24L18 19 12 24 6 19 0 24Z' }
  ];
  const AT = {}; CATS.forEach((c, k) => { c.k9 = k; AT[c.i] = k; });
  N.catAt = AT;
  /* a theme lights up stars that stand in different arms. f: the faith written beside an entry in the text files, c Christian, m Muslim, o older beliefs, s shared */
  const org = n => n.c === AT.organization || n.c === AT.government || n.c === AT.company, who = n => n.c === AT.person && !n.p, F = x => n => n.f === x;
  const both = (...t) => n => t.every(x => x(n));
  N.themes = [
    { i: 'religion', n: 'Religion', c: '#efe4c8', w: 'religious religions faith faiths church churches christian christians christianity pastor bishop priest mosque mosques muslim muslims islam islamic imam sheikh sultan traditional older beliefs god', d: 'M12 0 17 7.500 12 14 7 7.500ZM3 15H21V18.500H3ZM7 20H17V24H7Z', s: 'Churches, Muslim bodies, older beliefs and their leaders, and what joins them to governments, politicians and events', k: 'Churches, Muslim groups, older beliefs and their leaders, and whom they are joined to',
      parts: [['Churches and Christian bodies', both(org, F('c'))], ['Christian leaders', both(who, F('c'))], ['Muslim bodies, states and companies', both(org, F('m'))], ['Muslim leaders', both(who, F('m'))], ['Older beliefs', n => n.f === 'o' && n.c !== AT.time], ['Shared bodies', both(org, F('s'))], ['They also held a public office', n => n.p && n.f && n.f !== 'o'], ['Events and laws', n => n.c === AT.time || n.c === AT.contract], ['Countries', n => n.c === AT.country]] }
  ];
  N.themeAt = i => N.themes.findIndex(t => t.i === i);
  const mark = (x, cls) => '<svg class="mo ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true" style="color:' + x.c + '"><path fill="currentColor" fill-rule="evenodd" d="' + x.d + '"/></svg>';
  N.themeMark = t => mark(N.themes[t]);
  /** the woven sign of a category */
  N.motif = (k, cls) => mark(CATS[k], cls);

  let ready = null, G = null;
  N.graph = () => ready || (ready = N.extra('galaxy.json').then(build).catch(e => { ready = null; throw e; }));
  N.graphNow = () => G;

  /* ---------- times: "1884..1900", "1999-05-29..", "..2012" or one date ---------- */
  function range(w) {
    if (!w) return [null, null];
    const two = w.split('..'), one = two.length < 2;
    return [N.num(two[0]), one ? N.num(two[0]) : two[1] ? N.num(two[1]) : null];
  }
  /** "1899", "2 October 2003", "1984 to 1985", "since 2019" */
  N.when = function (w) {
    if (!w) return '';
    const two = w.split('..');
    if (two.length < 2) return N.fmt(w);
    const [a, b] = two, y = d => String(N.year(d)), end = b && b <= N.today ? b : '';
    if (!a) return 'until ' + (b.length > 4 ? N.fmt(b) : b);
    if (!b) return 'since ' + (a.length === 10 && a > '1900' ? N.fmt(a) : y(a));
    if (y(a) === y(b)) return a.length > 4 && end.length > 4 ? N.fmt(a) + ' to ' + N.fmt(b) : 'in ' + y(a);
    return y(a) + ' to ' + y(b);
  };

  const RANK = { head: 0, colgov: 0, vice: 1, premier: 1, regov: 1, gov: 2, senpres: 2, speaker: 2, colreg: 3, depsen: 3, depspk: 3, min: 4, cds: 4, army: 4, navy: 4, air: 4, police: 4, cjn: 2, cos: 4, sgf: 4, nsa: 4, pca: 4, hos: 4, fhc: 4, jsc: 4, nic: 5, regmin: 5, sen: 5, depgov: 5, minst: 6 };
  const spans = list => N.list(list.filter(t => t.a || t.b).map(t => N.span(t.a, t.b).replace(/^in /, '')));
  /** what a person did there, in a few words: the highest post with its years */
  function posts(list) {
    const best = list.slice().sort((x, y) => RANK[x.o] - RANK[y.o] || (x.A || 9999) - (y.A || 9999))[0], same = list.filter(t => t.l === best.l), more = new Set(list.map(t => t.l)).size - 1, y = spans(same);
    return best.l + (y ? ', ' + y : '') + (more ? ', and ' + (more === 1 ? 'another post' : N.word(more) + ' other posts') : '');
  }
  const says = (p, t) => p.n.replace(/ \(.*\)/, '') + (t.b !== 'now' ? ' was ' : t.a ? ' has been ' : ' is ') + t.l + N.during(t).replace(/ now$/, ' now') + '.';

  function build(D) {
    const all = [], by = {}, pair = {};
    const add = function (x) { x.e = []; x.d = 0; all.push(x); by[x.i] = x; return x; };
    D.ent.forEach(e => add({ i: e.i, c: e.c, n: e.n, w: e.w || '', own: e }));
    N.people.forEach(p => add({ i: p.i, c: AT.person, n: p.n.replace(/ \(.*\)/, ''), w: (p.b || '') + '..' + (p.d || ''), p, go: 'p-' + p.i }));
    N.world.govs.forEach(g => add({ i: 'gov-' + g.i, c: AT.government, n: g.t, w: g.a + '..' + (g.b === 'now' ? '' : g.b), g, go: 'g-' + g.i }));
    N.world.states.forEach(s => add({ i: 'st-' + s.i, c: AT.government, n: s.n + (s.i === 'fct' ? ', the capital territory' : ' State'), w: (s.a || '') + '..', s, go: 's-' + s.i }));
    N.world.former.forEach(s => add({ i: 'st-' + s.i, c: AT.government, n: s.n, w: s.a + '..' + (s.b || ''), s, old: true, go: 's-' + s.i }));
    N.world.events.filter(e => !e.o).forEach(e => add({ i: 't-' + e.d, c: AT.time, n: e.t, w: e.d, ev: e, go: 'timeline' }));
    N.world.eras.forEach(e => add({ i: 'era-' + e.i, c: AT.time, n: e.t, w: e.a + '..' + (e.b === 'now' ? '' : e.b), era: e, go: 'e-' + e.i }));

    /** joins two entries; l[0] says what a is to b, l[1] what b is to a */
    const join = function (a, b, l, w, more) {
      const x = by[a], y = by[b];
      if (!x || !y || x === y) return null;
      const key = a < b ? a + '|' + b : b + '|' + a, was = pair[key], [A, B] = range(w);
      if (was) { if (more && more.auto) (was.more = was.more || []).push(...(more.says || [])); return was; }
      const e = pair[key] = Object.assign({ a: x, b: y, l, w, A, B }, more);
      x.e.push(e); y.e.push(e);
      if (!e.auto) { x.d++; y.d++; }
      return e;
    };
    D.lnk.forEach(l => join(l.a, l.b, l.l, l.w || '', { m: l.m || '', t: l.t, x: l.x, q: !!l.q }));
    const faith = D.faith || {}; Object.keys(faith).forEach(i => { if (by[i]) by[i].f = faith[i]; });

    /* a person's posts join the person to governments, to a state, to a party and to the National Assembly */
    const day = d => N.num(d), gov = g => 'the ' + g.t.replace('Colonial', 'colonial'), The = g => gov(g).replace('the', 'The');
    /* leaders and their deputies belong to each government that they served for more than about a hundred days */
    const led = function (t) {
      if (/^col/.test(t.o)) return ['col'];
      if (!/^(head|vice)$/.test(t.o) || !t.a) return [];
      const a = day(t.a), b = t.b === 'now' ? N.num('now') : day(t.b), all = N.world.govs.filter(g => g.i !== 'col'), end = g => (g.b === 'now' ? N.num('now') : day(g.b));
      const long = all.filter(g => Math.min(b, end(g)) - Math.max(a, day(g.a)) > 0.28);
      return (long.length ? long : all.filter(g => day(g.a) <= a && a < end(g))).map(g => g.i);
    };
    const party = {}; D.ent.forEach(e => { if (e.p) e.p.split(', ').forEach(y => { party[y] = e.i; }); });
    N.people.forEach(function (p) {
      const to = {}, put = (id, t) => { if (id && by[id]) (to[id] = to[id] || []).push(t); };
      p.t.forEach(function (t) {
        (t.g || led(t)).forEach(g => put('gov-' + g, t));
        if (t.s) put('st-' + t.s, t);
        if (N.isChief(t)) put({ cds: 'armed-forces', army: 'nigerian-army', navy: 'nigerian-navy', air: 'nigerian-air-force', police: 'police' }[t.o], t);
        if (t.o === 'cjn' || t.o === 'jsc') put('supreme-court', t);
        if (/^(sen|senpres|speaker|depsen|depspk)$/.test(t.o)) put('national-assembly', t);
        String(t.y || '').replace(/ from [A-Z][a-z]+ \d+/g, '').split(/, (?:later )?/).forEach(y => put(party[y], t));
      });
      Object.keys(to).forEach(function (id) {
        const list = to[id], known = list.filter(t => t.A || t.B), text = posts(list), A = known.length ? Math.min(...known.map(t => t.A || t.B)) : null, B = known.length ? Math.max(...known.map(t => t.B || t.A)) : null;
        const e = join(p.i, id, [text, by[id].c === AT.organization ? 'party while ' + text : text], '', { auto: 'post', rank: Math.min(...list.map(t => RANK[t.o])), says: list.map(t => ({ t: says(p, t), x: t.x || [] })) });
        if (e && e.auto) { e.A = A; e.B = B; }
      });
    });
    /* an event joins the people in it, the government of the day and its period */
    N.world.events.forEach(function (e) {
      const id = e.o ? e.g.slice(5) : 't-' + e.d, at = day(e.d), g = N.world.govs.filter(x => day(x.a) <= at && (x.b === 'now' || at < day(x.b))).pop(), era = N.world.eras.filter(x => day(x.a) <= at).pop();
      (e.p || []).forEach(p => join(id, p, [N.fmt(e.d), N.byId[p] ? N.role(N.byId[p]) : ''], e.d, { auto: 'event', t: e.s }));
      (e.u || []).forEach(s => join(id, 'st-' + s, [N.fmt(e.d), 'where it happened'], e.d, { auto: 'event', t: e.s }));
      if (g) join(id, 'gov-' + g.i, [N.fmt(e.d), 'the government on that day'], e.d, { auto: 'event', t: e.s });
      if (era) join(id, 'era-' + era.i, [N.fmt(e.d), 'the period, ' + era.r.replace('-', ' to ')], e.d, { auto: 'event', t: e.s });
    });
    /* governments follow one another and lie in a period */
    N.world.govs.forEach(function (g, k, list) {
      const next = list[k + 1], a = day(g.a), b = g.b === 'now' ? N.num('now') : day(g.b);
      if (next) join('gov-' + g.i, 'gov-' + next.i, ['the government before it', 'the government after it'], next.a, { auto: 'row', t: The(next) + ' followed ' + gov(g) + ' on ' + N.fmt(next.a) + '.' });
      N.world.eras.forEach(x => { if (Math.min(b, day(x.b)) - Math.max(a, day(x.a)) > 0.2) join('gov-' + g.i, 'era-' + x.i, [N.span(g.a, g.b), 'the period, ' + x.r.replace('-', ' to ')], g.a + '..' + (g.b === 'now' ? '' : g.b), { auto: 'era', t: The(g) + ' ruled ' + N.span(g.a, g.b).replace(/^since/, 'from').replace(/^(\d)/, 'from $1') + '.' }); });
    });
    /* a state and the one that it was made from */
    N.world.states.forEach(function (s) {
      const from = (s.was || []).map(w => w[0]).filter(w => N.places[w])[0];
      if (from && s.a) join('st-' + s.i, 'st-' + from, ['made from it in ' + N.year(s.a), 'what it was part of until ' + N.year(s.a)], s.a, { auto: 'state', t: by['st-' + s.i].n + ' was made on ' + N.fmt(s.a) + '.' });
    });

    /* where each entry stands in time: A is the year in which it enters the story of Nigeria, B the year in which it leaves it */
    const now = N.num('now');
    all.forEach(function (n) {
      const [a, b] = range(n.w), hand = n.e.filter(e => !e.auto && e.A != null);
      let A = a, B = b;
      if (n.c === AT.person) {
        const grown = hand.map(e => e.A).filter(y => a == null || y > a + 15);
        A = n.p ? Math.min(n.p.A || 9999, ...grown) : grown.length ? Math.min(...grown) : a == null ? now : Math.min(now, a + 35);
        if (n.p && n.p.B && B == null) B = n.p.now ? null : Math.max(n.p.B, ...hand.map(e => e.B || e.A));
      } else if (n.c === AT.company || n.c === AT['asset-manager']) {
        const here = hand.filter(e => other(e, n).c !== AT.country).map(e => e.A);
        if (here.length) A = Math.max(a || 0, Math.min(...here));
      } else if (A == null) A = hand.length ? Math.min(...hand.map(e => e.A)) : 1914;
      n.A = Math.min(A, now); n.B = B != null && B < now - 0.01 ? Math.max(B, n.A) : null;
      n.k = n.n + ' ' + ((n.own && n.own.al) || (n.p && n.p.al) || '');
    });
    G = { all, by, src: D.src, cats: CATS.map((c, k) => all.filter(n => n.c === k)) };
    return G;
  }

  /** the entry at the other end of a connection, and what it is to this one */
  const other = N.other = (e, n) => (e.a === n ? e.b : e.a);
  N.relation = (e, n) => (e.a === n ? e.l[1] : e.l[0]);

  /** the line under the name of an entry */
  N.starLine = function (n) {
    if (n.p) return N.role(n.p);
    if (n.g) return 'Government, ' + N.span(n.g.a, n.g.b);
    if (n.s) return n.old ? 'Region or state, ' + N.span(n.s.a, n.s.b) : n.s.i === 'fct' ? 'Since ' + N.year(n.s.a) : 'Made in ' + N.year(n.s.a) + ', capital ' + n.s.c;
    if (n.era) return 'Period, ' + n.era.r.replace('-', ' to ');
    if (n.ev) return N.fmt(n.ev.d);
    if (n.own.o) return n.own.o;
    const w = N.when(n.w).replace(/^since .*(\d{4})$/, 'since $1');
    return n.c === AT.country && w ? 'In the story of Nigeria ' + w.replace(/^in /, '') : CATS[n.c].n + (w ? ', ' + w : '');
  };
  /** the text of an entry, as HTML */
  N.starText = function (n, kids, story) {
    if (n.own) return '<p>' + N.rich(kids ? n.own.k : n.own.t) + '</p>';
    if (n.p) return story ? N.paras([kids ? story.k : story.s[0]]) : N.paras(kids ? [N.kidsEntry(n.p).join(' ')] : N.shortEntry(n.p).slice(0, 1));
    const x = n.g || n.s || n.era;
    if (x) return N.paras([kids && x.k ? x.k : (Array.isArray(x.s) ? x.s[0] : x.s)]);
    return '<p>' + N.rich(n.ev.s) + '</p>';
  };
  /** how much a connection matters on the map of n: those with a record of their own first, then high office */
  N.weight = function (e, n) {
    const o = other(e, n);
    if (!e.auto) return 200 + o.d * 3 + (e.m ? 10 : 0) + (o.p && o.p.r < 3 ? 20 : 0);
    if (e.auto === 'post') return (o.p && n.g && e.rank < 2 ? 420 : 120) - e.rank * 9 - (o.p ? o.p.r : 0);
    if (e.auto === 'event') return o.c === AT.time ? (o.ev && o.ev.big ? 90 : 60) : o.g || o.era ? 95 : 100 - (o.p ? o.p.r : 0);
    return 80;
  };
  /** the pages of the encyclopedia have their own addresses; this gives the address in the galaxy */
  N.starOf = function (x) {
    const go = x.go || '';
    if (x.p) return 'star-' + x.p.i;
    if (x.ev) return 'star-t-' + x.ev;
    if (go.startsWith('star-') || go.startsWith('galaxy-')) return go;
    const m = go.match(/^([sge])-(.+)$/);
    return m ? 'star-' + { s: 'st-', g: 'gov-', e: 'era-' }[m[1]] + m[2] : '';
  };
})();
