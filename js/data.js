/* Loads the data files and answers questions about them: who, where, when. */
(function () {
  'use strict';
  const N = window.Nigeriana = { people: [], terms: [], byId: {} };
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  /* ---------- dates: "2003-06-03", "1962-07", "1962", "now" or "" ---------- */
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  N.today = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  const dayNumber = (y, m, d) => (Date.UTC(2000, m - 1, d) - Date.UTC(2000, 0, 1)) / 864e5;
  /** a date as a decimal year; a year on its own counts as the middle of that year */
  N.num = function (d) {
    if (!d) return null;
    if (d === 'now') d = N.today;
    const [y, m, day] = d.split('-').map(Number);
    if (!m) return y + 0.5;
    return y + dayNumber(y, m, day || 15) / 366;
  };
  N.fmt = function (d) {
    if (!d) return 'date not known';
    if (d === 'now') return 'today';
    const [y, m, day] = d.split('-').map(Number);
    if (!m) return String(y);
    return (day ? day + ' ' : '') + MONTHS[m - 1] + ' ' + y;
  };
  N.year = d => (d === 'now' ? now.getFullYear() : d ? Number(d.slice(0, 4)) : null);
  /** the years of a period: "1999 to 2010", "2010 to present" */
  N.years = e => N.year(e.a) + ' to ' + (e.b === 'now' ? 'present' : N.year(e.b));
  /** "1999 to 2003", "since 2023" */
  N.span = function (a, b, full) {
    const f = full ? N.fmt : d => String(N.year(d));
    if (!a && !b) return 'dates not known';
    if (!a) return b === 'now' ? 'in office now' : 'until ' + f(b);
    if (b === 'now') return 'since ' + f(a);
    if (!b) return 'from ' + f(a);
    return f(a) === f(b) ? (full && a !== b ? f(a) : 'in ' + f(a)) : f(a) + ' to ' + f(b);
  };
  /** a plain length of time, such as "7 years 9 months" */
  N.length = function (years) {
    if (years == null) return '';
    const days = Math.round(years * 365.25);
    if (days < 60) return days + (days === 1 ? ' day' : ' days');
    let m = Math.round(years * 12), y = Math.floor(m / 12);
    m -= y * 12;
    return [y && y + (y === 1 ? ' year' : ' years'), m && m + (m === 1 ? ' month' : ' months')].filter(Boolean).join(' ');
  };
  N.commas = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');

  /* ---------- text helpers ---------- */
  N.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  N.plain = s => (/[^\x00-\x7f]/.test(s = String(s)) ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : s).toLowerCase().replace(/['’‘]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  N.slug = s => N.plain(s).replace(/ /g, '-');
  /** a number from 0 up to n, always the same for the same word */
  N.seed = function (word) {
    let h = 2166136261;
    for (let i = 0; i < word.length; i++) { h ^= word.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };
  N.random = function (seed) {
    let t = seed >>> 0;
    return function () {
      t = (t + 0x6D2B79F5) >>> 0;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  };
  N.list = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

  /* ---------- offices ---------- */
  N.kinds = {
    head: 'Heads of state and government', colgov: 'British governors', vice: 'Vice presidents and deputies', premier: 'Premiers',
    regov: 'Regional governors', colreg: 'British regional heads', senpres: 'Presidents of the Senate', speaker: 'Speakers of the House',
    depsen: 'Deputy Presidents of the Senate', depspk: 'Deputy Speakers', gov: 'State governors', depgov: 'Deputy governors',
    min: 'Ministers', minst: 'Ministers of state', sen: 'Senators',
    cds: 'Chiefs of defence', army: 'Heads of the army', navy: 'Heads of the navy', air: 'Heads of the air force', police: 'Heads of the police',
    cos: 'Chiefs of Staff to the President', sgf: 'Secretaries to the Government', nsa: 'National Security Advisers', hos: 'Heads of the Civil Service',
    cjn: 'Chief Justices', jsc: 'Supreme Court justices', pca: 'Presidents of the Court of Appeal', fhc: 'Heads of the Federal High Court', nic: 'Presidents of the Industrial Court', regmin: 'Regional ministers'
  };
  N.partyNames = {
    PDP: 'Peoples Democratic Party', APC: 'All Progressives Congress', SDP: 'Social Democratic Party', NRC: 'National Republican Convention',
    ANPP: 'All Nigeria Peoples Party', APP: 'All Peoples Party', NPN: 'National Party of Nigeria', AD: 'Alliance for Democracy',
    UPN: 'Unity Party of Nigeria', NPP: 'Nigerian Peoples Party', ACN: 'Action Congress of Nigeria', AC: 'Action Congress',
    PRP: "People's Redemption Party", GNPP: 'Great Nigeria Peoples Party', APGA: 'All Progressives Grand Alliance', LP: 'Labour Party',
    NCNC: 'National Council of Nigeria and the Cameroons', CPC: 'Congress for Progressive Change', NPC: "Northern People's Congress",
    AG: 'Action Group', PPA: 'Progressive Peoples Alliance', NNPP: 'New Nigeria Peoples Party', KNC: 'Kamerun National Congress',
    KNDP: 'Kamerun National Democratic Party', UPP: 'United Peoples Party', ADC: 'African Democratic Congress', YPP: 'Young Progressives Party',
    DPP: 'Democratic Peoples Party', ADP: 'Action Democratic Party', APM: 'Allied Peoples Movement', Accord: 'Accord'
  };
  /** the chiefs of the forces and the police: kind of term, address of the page, name */
  N.chiefs = [['cds', 'defence-chiefs', 'Chiefs of Defence Staff'], ['army', 'army-chiefs', 'Heads of the army'], ['navy', 'navy-chiefs', 'Heads of the navy'], ['air', 'air-chiefs', 'Heads of the air force'], ['police', 'police-chiefs', 'Heads of the police']];
  N.isChief = t => /^(cds|army|navy|air|police)$/.test(t.o);
  /** the people around the President, the courts and the ministers of the regions: kind of term, address of the page, name, name of the office */
  N.benches = [['cos', 'chief-of-staff', 'Chiefs of Staff to the President', 'Chief of Staff to the President'], ['sgf', 'secretary-to-the-government', 'Secretaries to the Government', 'Secretary to the Government of the Federation'],
    ['nsa', 'security-adviser', 'National Security Advisers', 'National Security Adviser'], ['hos', 'head-of-service', 'Heads of the Civil Service', 'Head of the Civil Service'],
    ['cjn', 'chief-justices', 'Chief Justices of Nigeria', 'Chief Justice of Nigeria'], ['jsc', 'supreme-court', 'Justices of the Supreme Court', 'Justice of the Supreme Court'], ['pca', 'court-of-appeal', 'Presidents of the Court of Appeal', 'President of the Court of Appeal'],
    ['fhc', 'federal-high-court', 'Heads of the Federal High Court', 'Chief Judge of the Federal High Court'], ['nic', 'industrial-court', 'Presidents of the National Industrial Court', 'President of the National Industrial Court'], ['regmin', 'regional-ministers', 'Ministers of the regions', 'Minister of a region']];
  N.isAide = t => /^(cos|sgf|nsa|hos)$/.test(t.o);
  N.isJudge = t => /^(cjn|jsc|pca|fhc|nic)$/.test(t.o);
  /** true for the page of a federal ministry */
  N.isMinistry = o => /^minst?$/.test(o.t[0].o);
  /** the post a term belongs to; terms in the same post follow one another */
  N.post = function (t) {
    switch (t.o) {
      case 'head': case 'colgov': return 'head';
      case 'gov': case 'depgov': case 'regov': case 'colreg': case 'premier': return (t.o === 'colreg' ? 'regov' : t.o) + ':' + t.s;
      case 'sen': return 'sen:' + t.j;
      case 'min': case 'minst': return t.o + ':' + t.m;
      /* many justices sit side by side, so nobody comes before or after; so do the ministers without a ministry of their own */
      case 'jsc': return 'jsc:' + t.p;
      case 'regmin': return 'regmin:' + t.s + ':' + t.m + (/^(Without|State$|Ministry not)/.test(t.m) ? ':' + t.p : '');
      default: return t.o;
    }
  };
  N.officePage = function (t) {
    if (t.o === 'min' || t.o === 'minst') return 'o-' + N.slug(t.m);
    if (t.o === 'head' || t.o === 'colgov') return 'o-leaders';
    const bench = N.benches.find(x => x[0] === t.o); if (bench) return 'o-' + bench[1];
    return { vice: 'o-vice', senpres: 'o-senate-president', speaker: 'o-speaker', depsen: 'o-deputy-senate-president', depspk: 'o-deputy-speaker', cds: 'o-defence-chiefs', army: 'o-army-chiefs', navy: 'o-navy-chiefs', air: 'o-air-chiefs', police: 'o-police-chiefs' }[t.o] || (t.s ? 's-' + t.s : '');
  };

  /* ---------- loading ---------- */
  /* Many lists give only the month of a handover whose day is well known. The day is used to put people in order;
     the pages still show the month as the source gives it. */
  const HANDOVER = { '1966-01': 16, '1967-05': 27, '1975-07': 29, '1979-10': 1, '1983-10': 1, '1983-12': 31, '1985-08': 27, '1987-09': 23, '1991-08': 27, '1992-01': 2, '1993-11': 17, '1996-10': 1, '1999-05': 29 };
  for (let y = 2003; y < 2027; y += 4) HANDOVER[y + '-05'] = 29;
  const exact = d => (HANDOVER[d] ? d + '-' + pad(HANDOVER[d]) : d);
  /* the one-file copy for use without internet carries its data inside the page, in script elements named after the files */
  const inside = f => document.getElementById(f);
  const get = f => (inside(f) ? Promise.resolve(JSON.parse(inside(f).textContent)) : fetch('data/' + f).then(r => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); }));
  N.load = function () {
    return Promise.all(['people.json', 'terms.json', 'world.json'].map(get)).then(function (a) {
      N.people = a[0]; N.terms = a[1]; N.world = a[2];
      N.people.forEach(p => { N.byId[p.i] = p; p.t = []; });
      N.posts = {};
      N.terms.forEach(function (t, n) {
        t.n = n; t.A = N.num(exact(t.a)); t.B = N.num(exact(t.b));
        N.byId[t.p].t.push(t);
        const k = N.post(t);
        (N.posts[k] = N.posts[k] || []).push(t);
      });
      Object.values(N.posts).forEach(tidyPost);
      N.people.forEach(function (p) {
        p.t.sort((x, y) => (x.A || x.B || 9999) - (y.A || y.B || 9999));
        const known = p.t.filter(t => t.A || t.B);
        p.A = Math.min(...known.map(t => t.A || t.B)); p.B = Math.max(...known.map(t => t.B || t.A));
        p.now = p.t.some(t => t.b === 'now');
        p.key = N.plain(p.n + ' ' + (p.al || ''));
      });
      index();
      return N;
    });
  };
  /** the address of a photo; the one-file copy carries small photos inside the page. ph: 2 marks people whose photo comes in one size only */
  let pics;
  N.photo = function (p, large) {
    if (pics === undefined) pics = inside('photos') ? JSON.parse(inside('photos').textContent) : null;
    return pics ? pics[p.i] : 'photos/' + (large || p.ph === 2 ? '' : 'small/') + p.i + '.webp';
  };
  const later = {};
  /** files that only some pages need */
  N.extra = f => later[f] || (later[f] = get(f).catch(e => { delete later[f]; throw e; }));

  /** when one term ends about where the next begins, join them so that no false gap or overlap shows */
  function tidyPost(list) {
    list.sort((x, y) => (x.A || x.B || 9999) - (y.A || y.B || 9999));
    for (let i = 0; i + 1 < list.length; i++) {
      const x = list[i], y = list[i + 1];
      if (!x.B || !y.A || x.p === y.p) continue;
      const roughX = exact(x.b).length < 10 && x.b !== 'now', roughY = exact(y.a).length < 10;
      if ((roughX || roughY) && Math.abs(y.A - x.B) < 0.75) {
        const at = roughX && roughY ? (x.B + y.A) / 2 : roughX ? y.A : x.B;
        if (at > x.A && at < (y.B || 9999)) { x.B = at; y.A = at; }
      }
    }
  }
  function index() {
    const w = N.world;
    N.places = {};
    w.states.forEach(s => { N.places[s.i] = s; s.state = true; });
    w.former.forEach(s => { N.places[s.i] = s; });
    N.govs = {}; w.govs.forEach(g => { N.govs[g.i] = g; });
    N.asms = {}; w.asms.forEach(g => { N.asms[g.i] = g; });
    N.eras = {}; w.eras.forEach(g => { N.eras[g.i] = g; });
    N.words = {}; w.words.forEach(g => { N.words[g.w] = g; });
    /* one office page for each ministry */
    N.offices = {};
    const add = (id, name, t) => { (N.offices[id] = N.offices[id] || { i: id, n: name, t: [] }).t.push(t); };
    N.terms.forEach(function (t) {
      if (t.o === 'min' || t.o === 'minst') add(N.slug(t.m), t.m, t);
      else if (t.o === 'head' || t.o === 'colgov') add('leaders', 'Leaders of Nigeria', t);
      else if (t.o === 'vice') add('vice', 'Vice presidents and deputies', t);
      else if (t.o === 'senpres') add('senate-president', 'Presidents of the Senate', t);
      else if (t.o === 'speaker') add('speaker', 'Speakers of the House of Representatives', t);
      else if (t.o === 'depsen') add('deputy-senate-president', 'Deputy Presidents of the Senate', t);
      else if (t.o === 'depspk') add('deputy-speaker', 'Deputy Speakers of the House of Representatives', t);
      else if (N.isChief(t)) { const c = N.chiefs.find(x => x[0] === t.o); add(c[1], c[2], t); }
      else { const c = N.benches.find(x => x[0] === t.o); if (c) add(c[1], c[2], t); }
    });
    Object.values(N.offices).forEach(o => o.t.sort((x, y) => (x.A || x.B || 9999) - (y.A || y.B || 9999)));
  }

  /** who was in a post on a day; the day is a decimal year */
  N.on = (list, day) => list.filter(t => t.A != null && t.B != null && t.A <= day && day < (t.b === 'now' ? 1e4 : t.B));
  /** the people before and after a term in the same post */
  N.around = function (t) {
    const all = N.posts[N.post(t)], others = all.filter(x => x.p !== t.p && x.A);
    if (t.A == null) return {};
    let list = others;
    if (t.o === 'head' || t.o === 'colgov') {
      /* until 1966 the Prime Minister and the Governor-General or President stood side by side; so did Shonekan's council in 1993 */
      const prime = x => /Prime/.test(x.l), council = x => /^Chairman/.test(x.l);
      if (council(t)) return {};
      list = others.filter(x => !council(x) && (prime(t) ? prime(x) || x.y === 'Military' : !prime(x)));
    }
    const before = list.filter(x => x.B && x.A < t.A && x.B <= t.A + 0.12).pop();
    const after = list.find(x => t.B && x.A >= t.B - 0.12 && x.A > t.A);
    return { before: before && t.A - before.B < 1.5 ? before : null, after: after && after.A - t.B < 1.5 ? after : null };
  };
  /** true when a term ended because the person died; a list may give only the month or the year of the end */
  N.diedInOffice = (p, t) => !!(p.d && t.b && t.b !== 'now' && (p.d.startsWith(t.b) || t.b.startsWith(p.d)));
  /** who ruled since when: B British, C civilians, M military */
  N.rules = [['1914-01-01', 'B'], ['1960-10-01', 'C'], ['1966-01-16', 'M'], ['1979-10-01', 'C'], ['1983-12-31', 'M'], ['1993-08-26', 'C'], ['1993-11-17', 'M'], ['1999-05-29', 'C']];
  const since = N.rules.map(r => [N.num(r[0]), r[1]]);
  /** the rule in force on a day (a decimal year) */
  N.rule = d => since.reduce((k, r) => (d >= r[0] ? r[1] : k), 'B');

  /** the one line under a person's name: the highest office and its years */
  N.headline = function (p) {
    const order = { cjn: 5.1, cos: 8.1, sgf: 8.1, nsa: 8.2, pca: 8.3, hos: 8.6, fhc: 8.7, jsc: 8.8, nic: 8.9, regmin: 9.5, cds: 8.4, army: 8.5, navy: 8.5, air: 8.5, police: 8.5, head: 0, colgov: 1, vice: 2, premier: 3, regov: 4, senpres: 5, speaker: 5, gov: 6, depsen: 7, depspk: 7, colreg: 8, min: 9, sen: 10, depgov: 11, minst: 12 };
    /* of two equal offices take the full one before the acting one, then the one held longer; a chief who has moved on to another office is named by the office of today */
    const rank = t => order[t.o] + (/^(Chairman|Acting|Governor-General)/.test(t.l) && t.o !== 'colgov' ? 0.5 : 0) + (N.isChief(t) && p.now && t.b !== 'now' ? 1.4 : 0);
    const time = t => p.t.reduce((n, x) => n + (x.l === t.l && x.A && x.B ? x.B - x.A : 0), 0);
    const best = p.t.slice().sort((x, y) => rank(x) - rank(y) || time(y) - time(x))[0];
    const same = p.t.filter(t => t.o === best.o && t.l === best.l);
    const spans = same.filter(t => t.a || t.b).map(t => N.span(t.a, t.b));
    return { l: best.l, y: spans.length ? N.list(spans) : 'dates not known', t: best };
  };
})();
