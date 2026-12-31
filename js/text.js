/* Writes the articles. 286 people have a biography written by hand (data/stories.json).
   For everyone else a short entry is put together here from the facts in the data, and it says so. */
(function () {
  'use strict';
  const N = window.Nigeriana;
  N.pages = {};

  /* ---------- small grammar helpers ---------- */
  const an = w => (/^[aeiou]/i.test(w) && !/^(uni|eu|one)/i.test(w) ? 'an ' : 'a ') + w;
  const COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const word = n => COUNT[n] || String(n);
  const nth = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  N.word = word;
  const to = p => '[[p-' + p.i + '|' + p.n + ']]';
  const person = t => to(N.byId[t.p]);
  const theSchool = s => (/^(University|Nigerian|London School|Royal|Federal|National|Massachusetts|Armed Forces|John F|Polytechnic|Institute|College of|School of|Defence|Administrative|Command)/.test(s) ? 'the ' : '') + s;
  N.school = theSchool;
  const about = t => (t.d === 'e' ? 'about ' : '');
  /** " from 2 January 1992 to 17 November 1993" */
  function during(t) {
    if (!t.a && !t.b) return '';
    if (t.b === 'now') return t.a ? ' since ' + about(t) + N.fmt(t.a) : ' now';
    if (!t.a) return ' until ' + about(t) + N.fmt(t.b);
    if (!t.b) return ' from ' + about(t) + N.fmt(t.a);
    if (N.fmt(t.a) === N.fmt(t.b)) return ' in ' + about(t) + N.fmt(t.a);
    return ' from ' + about(t) + N.fmt(t.a) + ' to ' + N.fmt(t.b);
  }
  /** the age on a day, or null when it cannot be known */
  N.age = function (born, day) {
    if (!born || !day || born.length < 10) return null;
    const d = day === 'now' ? N.today : day;
    if (d.length < 4) return null;
    const [y1, m1, d1] = born.split('-').map(Number), [y2, m2, d2] = d.split('-').map(Number);
    if (!m2) return null;
    if (!d2 && m1 === m2) return null;
    return y2 - y1 - (m2 < m1 || (m2 === m1 && d2 < d1) ? 1 : 0);
  };

  /* ---------- turning marked-up text into HTML ---------- */
  /** [[page|text]] becomes a link and {{Word|text}} opens the glossary */
  N.rich = s => N.esc(s)
    .replace(/\[\[([a-z0-9-]+)\|([^\]]+)\]\]/g, '<a href="#$1">$2</a>')
    .replace(/\{\{([^|}]+)\|([^}]+)\}\}([.,;:!?)]*)/g, (all, word, text, end) => { const b = '<button type="button" class="term" data-word="' + word + '">' + text + '</button>'; return end ? '<span class="hold">' + b + end + '</span>' : b; });
  N.bare = s => String(s).replace(/\[\[[^|]+\|([^\]]+)\]\]/g, '$1').replace(/\{\{[^|]+\|([^}]+)\}\}/g, '$1');

  /* ---------- what each ministry looks after, in plain words ---------- */
  const CARE = [
    [/Niger Delta/, 'the Niger Delta, the land of rivers and creeks where most of the oil comes from'], [/Federal Capital/, 'the capital city, Abuja'],
    [/Education/, 'schools and universities'], [/Foreign/, 'talking with other countries'], [/Health/, 'hospitals and medicine'],
    [/Internal/, 'borders, passports and prisons'], [/Labour/, 'workers and their jobs'], [/Livestock/, 'cattle and other farm animals'], [/Agriculture/, 'farms and food'],
    [/Defence|Air Force/, 'the army, the navy and the air force'], [/Aviation/, 'aeroplanes and airports'], [/Transport/, 'railways, ports and ways to travel'],
    [/Finance/, "the country's money"], [/Communications/, 'the post, telephones and the internet'], [/Information|National Guidance/, 'telling people what the government is doing'],
    [/Justice/, 'the law and the courts'], [/Petroleum/, 'oil and gas'], [/Environment/, 'keeping air, land and water clean'], [/Science/, 'science and new inventions'],
    [/Youth|Sports/, 'young people and sport'], [/Commerce|Trade/, 'trade, the buying and selling of goods'], [/Industr/, 'factories'], [/Water/, 'rivers, dams and clean water'],
    [/Power/, 'electricity'], [/Women/, 'the lives and rights of women'], [/Police/, 'the police'], [/Housing/, 'homes'], [/Steel/, 'the steel works'],
    [/Mines|Solid Minerals/, 'mines and the metals and stones in the ground'], [/Planning|Economic/, "planning how the country's money is used"], [/Culture|Tourism/, 'art, culture and visitors'],
    [/Works/, 'building roads and bridges'], [/Humanitarian|Social/, 'helping people in need'], [/Establishments|Pensions/, 'government workers and their pensions'],
    [/Africa/, 'working with other African countries'], [/Marine/, 'the sea, ships and ports'], [/Lands/, 'land'], [/Natural Resources/, "forests, land and other gifts of nature"],
    [/Secretary/, "keeping the government's work in order"], [/Special/, 'special jobs that do not fit in any one ministry'], [/portfolio/, 'whatever the government needed, without one ministry of their own'],
    [/National Assembly/, 'keeping the government and the lawmakers in touch'], [/States/, 'working with the states'], [/Cooperatives/, 'groups of farmers and traders who work together']
  ];
  N.care = m => (CARE.find(c => c[0].test(m)) || [])[1];

  /* ---------- the office explained, for the Kids page and the side box ---------- */
  N.explain = function (t, kids) {
    const mil = /Military|Administrator/.test(t.l) && t.y === 'Military';
    switch (t.o) {
      case 'head': return kids ? 'This is the top job in the country.' : 'The highest office in the country.';
      case 'colgov': return kids ? 'Before independence, a governor sent from Britain ruled Nigeria.' : 'Before independence the Governor, sent from London, held the highest power in Nigeria.';
      case 'vice': return kids ? 'The Vice President is the number two in the government.' : 'Second in the government. Under the army this was the Chief of Staff or Chief of General Staff.';
      case 'premier': return kids ? 'A premier led the government of one region.' : 'The head of a region\'s elected government between 1954 and 1966.';
      case 'regov': return kids ? 'A regional governor stood for the head of state in one region.' : 'The formal head of a region. Until 1966 the premier, not the governor, ran the government.';
      case 'colreg': return kids ? 'Under British rule each part of the country had a British official in charge.' : 'The British official in charge of a group of provinces, under the Governor in Lagos.';
      case 'senpres': return kids ? 'The President of the Senate runs the meetings of all the senators.' : 'Chairs the Senate and the whole National Assembly. Next in line after the Vice President.';
      case 'speaker': return kids ? 'The Speaker runs the meetings of the House of Representatives.' : 'Chairs the House of Representatives, the larger of the two houses of the National Assembly.';
      case 'depsen': return kids ? 'The deputy runs the Senate when its President is away.' : 'Chairs the Senate when its President is away.';
      case 'depspk': return kids ? 'The deputy runs the House when the Speaker is away.' : 'Chairs the House of Representatives when the Speaker is away.';
      case 'gov': return mil
        ? (kids ? 'Military governors were officers. Nobody voted for them. The head of state picked them.' : 'Military governors and administrators were officers named by the head of state. Nobody voted for them.')
        : (kids ? 'A governor leads one state and looks after its schools, hospitals and roads.' : 'The elected head of a state government, for terms of four years and no more than two terms.');
      case 'depgov': return kids ? 'A deputy governor helps the governor, and takes over if the governor has to leave.' : 'Elected together with the governor, and takes over if the governor dies or is removed.';
      case 'min': return kids ? 'Each minister looks after one part of the government.' : 'Heads a federal ministry and sits in the cabinet. From 1967 to 1979 ministers were called commissioners.';
      case 'minst': return kids ? 'A minister of state is a second minister who helps in a ministry.' : 'A second, junior minister in a ministry.';
      case 'cds': return kids ? 'The Chief of Defence Staff is the top soldier. The army, the navy and the air force all listen to this officer.' : 'The highest officer of the armed forces, above the heads of the army, the navy and the air force. Named by the President. The post exists since 1980.';
      case 'army': return kids ? 'This officer leads all the soldiers of the army.' : 'Commands the army, under the Chief of Defence Staff and the President. Until 1966 the title was General Officer Commanding.';
      case 'navy': return kids ? 'This officer leads all the sailors and ships of the navy.' : 'Commands the navy, under the Chief of Defence Staff and the President.';
      case 'air': return kids ? 'This officer leads all the pilots and planes of the air force.' : 'Commands the air force, under the Chief of Defence Staff and the President.';
      case 'police': return kids ? 'The Inspector-General leads the police of Nigeria.' : 'Commands the federal police. Named by the President. Since a change of the constitution in December 2026 the states may have their own police too.';
      case 'cos': return kids ? 'The Chief of Staff runs the office of the President.' : 'Runs the President’s office and decides who gets in. Named by the President alone; the constitution does not mention the post.';
      case 'sgf': return kids ? 'The Secretary to the Government writes down what the ministers decide and helps to get it done.' : 'Prepares the meetings of the cabinet and follows up what it decides. Named by the President.';
      case 'nsa': return kids ? 'The security adviser tells the President about dangers to the country.' : 'Advises the President on threats to the country and brings the army, the police and the secret services together. Named by the President alone.';
      case 'hos': return kids ? 'The Head of the Civil Service leads the people who work in the offices of the government.' : 'Leads the officials of the federal ministries, who stay when governments change. Named by the President.';
      case 'cjn': return kids ? 'The Chief Justice is the head of all the judges.' : 'Leads the Supreme Court and the council that names and disciplines judges. Appointed by the President with the agreement of the Senate, until the age of 70.';
      case 'jsc': return kids ? 'The judges of the Supreme Court have the last word when people quarrel about the law.' : 'Sits on the highest court of the country, whose word is final. Appointed by the President with the agreement of the Senate, until the age of 70.';
      case 'pca': return kids ? 'This judge leads the court that looks again at cases when somebody thinks that the first judge was wrong.' : 'Leads the court just below the Supreme Court, and picks the judges who hear the cases about elections.';
      case 'fhc': return kids ? 'This judge leads the court for cases about taxes, oil, banks and the government.' : 'Leads the court that judges cases in which the federal government has a part, among them most corruption trials.';
      case 'nic': return kids ? 'This judge leads the court for quarrels between workers and their bosses.' : 'Leads the court for quarrels between workers and employers, the government among them.';
      case 'regmin': return kids ? 'Before 1966 each region had its own ministers for schools, farms and hospitals.' : 'A member of the government of one region, under its premier. The regions ran their own schools, farms and hospitals until the army took over in January 1966.';
      case 'sen': return kids ? "Senators help to make the country's laws." : 'Sits in the Senate, the upper house of the National Assembly. Today each state has three senators and Abuja has one.';
    }
    return '';
  };

  /* ---------- facts about terms ---------- */
  const isMil = t => t.y === 'Military';
  /* officers who ran states were called governors at first, and administrators in the new states of 1991 and everywhere from 1993 to 1999 */
  const milTitle = t => (/Administrator/.test(t.l) ? 'military administrator' : 'military governor');
  const COUPS = [['1966-01-15', 'the army took over the country'], ['1983-12-31', 'the army removed the elected government'], ['1993-11-17', 'General Abacha dissolved the elected bodies']];
  const cutShort = t => (t.b && t.b !== 'now' && !isMil(t) && !N.isChief(t) && !N.isAide(t) && !N.isJudge(t) && t.o !== 'min' ? (COUPS.find(c => Math.abs(N.num(c[0]) - N.num(t.b)) < 0.05 && t.b.length >= 7) || [])[1] : null);
  const overlap = (x, y) => (x.A && x.B && y.A && y.B ? Math.min(x.B, y.B) - Math.max(x.A, y.A) : 0);
  N.overlap = overlap;
  const headAt = d => N.on(N.offices.leaders.t.filter(t => !/^(Governor-General|Acting Prime|Chairman)/.test(t.l) && !(t.p === 'nnamdi-azikiwe')), d)[0];
  N.headAt = headAt;
  
  /** other people who worked with this person, the closest first */
  N.colleagues = function (p) {
    const seen = {}, put = (t, w) => { if (t.p !== p.i) seen[t.p] = Math.max(seen[t.p] || 0, w); };
    p.t.forEach(function (t) {
      const len = x => Math.max(0.01, overlap(t, x));
      if (t.o === 'gov' || t.o === 'depgov') (N.posts[(t.o === 'gov' ? 'depgov:' : 'gov:') + t.s] || []).forEach(x => overlap(t, x) > 0.03 && put(x, 30 + len(x)));
      if (t.o === 'sen') N.terms.forEach(x => x.o === 'sen' && x.s === t.s && x.j !== t.j && overlap(t, x) > 0.03 && put(x, 20 + len(x)));
      if (t.g) N.terms.forEach(x => x.g && x.g.some(g => t.g.includes(g)) && overlap(t, x) > 0.03 && put(x, (x.m === t.m ? 25 : 5) + len(x)));
      if (t.o === 'min' || t.o === 'minst' || N.isChief(t) || N.isAide(t)) { const h = headAt(Math.max(t.A || 0, (t.A + (t.B || t.A)) / 2)); if (h) put(h, 28); }
      if (t.o === 'head' || t.o === 'vice') N.terms.forEach(x => (x.o === 'head' || x.o === 'vice') && x.o !== t.o && overlap(t, x) > 0.03 && put(x, 60 + len(x)));
      const bench = x => x.o === 'jsc' || x.o === 'cjn';
      if (bench(t)) N.terms.forEach(x => bench(x) && overlap(t, x) > 0.03 && put(x, (x.o === 'cjn' ? 24 : 20) + len(x)));
      if (t.o === 'regmin') N.terms.forEach(x => x.s === t.s && (x.o === 'regmin' || x.o === 'premier') && overlap(t, x) > 0.03 && put(x, (x.o === 'premier' ? 40 : 15) + len(x)));
      if (t.o === 'premier') N.terms.forEach(x => x.o === 'regov' && x.s === t.s && overlap(t, x) > 0.03 && put(x, 30 + len(x)));
    });
    return Object.keys(seen).map(i => [N.byId[i], seen[i]]).sort((a, b) => b[1] - a[1] || a[0].r - b[0].r).map(x => x[0]);
  };
  /** people linked by a school or a birthplace */
  N.schoolmates = (p, s) => N.people.filter(q => q !== p && (q.ed || []).includes(s)).sort((a, b) => a.r - b.r);
  N.neighbours = p => (p.bp ? N.people.filter(q => q !== p && q.bp === p.bp).sort((a, b) => a.r - b.r) : []);

  /* ---------- the short entry ---------- */
  /** posts with the same title are told together */
  function groups(p) {
    const g = [];
    p.t.forEach(function (t) { const same = g.find(x => x[0].l === t.l); if (same) same.push(t); else g.push([t]); });
    return g;
  }
  const TIMES = ['', '', 'twice', 'three times', 'four times', 'five times'];
  const ROLE = { sen: 'senator', gov: 'governor', depgov: 'deputy governor', min: 'minister', minst: 'minister', colreg: 'official', colgov: 'official', depsen: 'senator', depspk: 'Deputy Speaker', speaker: 'Speaker', cds: 'officer', army: 'officer', navy: 'officer', air: 'officer', police: 'police chief', cos: 'Chief of Staff', sgf: 'secretary to the government', nsa: 'security adviser', hos: 'head of the civil service', cjn: 'judge', jsc: 'judge', pca: 'judge', fhc: 'judge', nic: 'judge', regmin: 'minister' };
  function lead(p) {
    const g = groups(p), job = p.jb && p.jb.length ? ', ' + N.list(p.jb.slice(0, 2).map((j, i) => (i ? j : an(j)))) + ',' : '';
    const once = p.d ? ' was ' : ' served as ';
    if (g.length === 1) {
      const l = g[0][0].l, last = p.t[p.t.length - 1];
      if (p.t.length === 1) {
        if (p.now) return p.n + job + ' is ' + l + (last.a ? ' and has held the office since ' + about(last) + N.fmt(last.a) : '') + '.';
        return p.n + job + once + l + (during(last) || ', on dates that are not known') + '.';
      }
      const spans = p.t.map(t => during(t).trim() || 'on dates that are not known');
      return p.n + job + (p.now ? ' is ' : once) + l + (p.now ? ' and has held the office ' : ' ') + (TIMES[p.t.length] || p.t.length + ' times') + ': ' + spans.join(', then ') + '.';
    }
    const from = Math.floor(p.A), till = p.now ? 'today' : Math.floor(p.B);
    return p.n + job + (p.now ? ' has held ' : ' held ') + word(g.length) + ' offices ' + (from === till ? 'in ' + from : 'between ' + from + ' and ' + till) + ': ' + N.list(g.map(x => x[0].l)) + '.';
  }
  function life(p) {
    const born = p.b ? (p.b.length === 10 ? 'on ' : 'in ') + N.fmt(p.b) : '', at = p.bp ? 'in ' + p.bp : '';
    const ed = (p.ed || []).slice(0, 4).map(theSchool), t = p.t[0];
    const who = 'The future ' + (isMil(t) && t.o === 'gov' ? milTitle(t) : ROLE[t.o] || 'leader');
    let s = '';
    if (born || at) s = who + ' was born ' + [at, born].filter(Boolean).join(' ') + (ed.length ? ' and studied at ' + N.list(ed) : '') + '.';
    else if (ed.length) s = who + ' studied at ' + N.list(ed) + '.';
    if (p.b2) s += ' Another source gives ' + N.fmt(p.b2) + ' as the date of birth.';
    return s;
  }
  /** "Adamu Atta held the post before, and Salaudeen Latinwo came next." */
  function around(list) {
    if (list.length !== 1) return '';
    const a = N.around(list[0]);
    if (a.before && a.after) return person(a.before) + ' held the post before, and ' + person(a.after) + ' came next.';
    if (a.before) return person(a.before) + ' held the post before.';
    if (a.after) return person(a.after) + ' came next.';
    return '';
  }
  const uniq = a => [...new Set(a)];
  function partyIn(y) {
    const all = y.split(/, (?:later )?/).map(x => x.replace(/ from .*/, ''));
    const full = all[0] === 'Accord' || !N.partyNames[all[0]] ? 'the ' + all[0] : 'the ' + N.partyNames[all[0]] + ' (' + all[0] + ')';
    return full + all.slice(1).map(x => ', then the ' + x).join('');
  }
  /** "the 8th and 9th Assemblies" with a link on each */
  function assemblies(q) {
    const old = q.filter(x => x.length > 2).map(x => 'the [[a-' + x + '|' + N.asms[x].t + ']] Senate'), fresh = q.filter(x => x.length < 3);
    const f = fresh.length === 1 ? ['the [[a-' + fresh[0] + '|' + nth(+fresh[0]) + ' Assembly]]'] : fresh.length ? ['the ' + N.list(fresh.map(x => '[[a-' + x + '|' + nth(+x) + ']]')) + ' Assemblies'] : [];
    return N.list(old.concat(f));
  }
  function detail(p, list, i, many) {
    const t = list[0], out = [], last = list[list.length - 1];
    const place = t.s && N.places[t.s], state = place ? '[[s-' + t.s + '|' + place.n + (place.state && t.s !== 'fct' ? ' State' : '') + ']]' : '';
    const ar = around(list), cut = cutShort(last);
    const ran = many && list.length === 1 && during(t) ? 'The term as ' + t.l + ' ran' + during(t).replace(/^ since/, ' from').replace(/^ in/, ' for part of') + (t.b === 'now' ? ' and has not ended' : '') : '';
    const len = list.length === 1 && t.A && t.B && !t.d && t.b !== 'now' ? N.length(t.B - t.A) : '';
    if (t.o === 'gov' && isMil(t) && !/Biafra/.test(t.l)) {
      const h = headAt((t.A || t.B) + (t.a && t.a.length === 10 ? 0.003 : 0.06));
      if (ran) out.push(ran + '.');
      if (h) out.push(i === 0 ? 'Nobody voted for ' + milTitle(t) + 's. The head of state, at that time ' + person(h) + ', picked them from among the officers.' : person(h) + ' was head of state then.');
      if (ar) out.push('In ' + state + ', ' + ar);
    } else if (t.o === 'gov') {
      const biafra = /Biafra/.test(t.l);
      if (ran) out.push(ran + (cut ? ' and ended when ' + cut : '') + '.');
      if (biafra) out.push('Biafran troops held the Mid-West for a few weeks in the civil war and put their own administrator in charge.');
      if (ar) out.push((ran ? '' : 'In ' + state + ', ') + ar);
      if (len && !ran && !biafra) out.push('The term lasted ' + len + (cut ? ' and ended when ' + cut : '') + '.');
      const dep = uniq((N.posts['depgov:' + t.s] || []).filter(x => x.p !== p.i && list.some(y => overlap(y, x) > 0.05)).map(person));
      if (dep.length) out.push('The {{Deputy governor|deputy governor}} was ' + (dep.length > 1 ? 'first ' : '') + dep.slice(0, 3).join(', then ') + '.');
    } else if (t.o === 'depgov') {
      if (ran) out.push(ran + '.');
      const g = uniq((N.posts['gov:' + t.s] || []).filter(x => x.p !== p.i && list.some(y => overlap(y, x) > 0.05)).map(person));
      if (g.length) out.push('The governor of ' + state + ' in those years was ' + (g.length > 1 ? 'first ' : '') + g.slice(0, 3).join(', then ') + '.');
      out.push('A {{Deputy governor|deputy governor}} is elected together with the governor and takes over if the governor cannot go on.');
      if (cut) out.push('The term ended when ' + cut + '.');
    } else if (t.o === 'sen') {
      const q = uniq(list.flatMap(x => x.q || [])), party = uniq(list.map(x => x.y).filter(Boolean));
      const held = party.length ? 'for ' + partyIn(party[0]) + (party.length > 1 ? ' at first and later for ' + partyIn(party[party.length - 1]) : '') : '';
      if (q[0] === 'first') out.push('The members of the [[a-first|first Senate]], from 1960 to 1966, were chosen by the governments and not elected by the people.');
      else if (many) out.push('The Senate seat was ' + t.j + (held || q.length ? ', held ' : '') + [held, q.length && 'in ' + assemblies(q)].filter(Boolean).join(' in ').replace(' in in ', ' in ') + '.');
      else if (q.length) out.push('This was in ' + assemblies(q) + (held ? ', ' + held : '') + '.');
      const mates = q.length && t.s !== 'fct' ? uniq(N.terms.filter(x => x.o === 'sen' && x.s === t.s && x.p !== p.i && x.j !== t.j && x.q && x.q.includes(q[0]) && overlap(x, t) > 0.05).map(person)) : [];
      if (mates.length) out.push('The other senators from ' + state + (q.length > 1 ? ' at the start' : ' then') + ' were ' + N.list(mates.slice(0, 5)) + '.');
      if (cut) out.push('The Senate was closed in ' + last.b.slice(0, 4) + ' when ' + cut + '.');
    } else if (t.o === 'min') {
      const g = N.list(uniq(list.flatMap(x => x.g || [])).map(x => 'the [[g-' + x + '|' + N.govs[x].t + ']]')), care = N.care(t.m);
      if (ran) out.push(ran + (g ? ', in ' + g : '') + '.');
      else if (g) out.push('The post was in ' + g + '.');
      if (care && !many) out.push(N.ministry(t.m));
      if (ar) out.push(ar);
    } else if (t.o === 'minst') {
      if (ran) out.push(ran + '.');
      const s = uniq((N.posts['min:' + t.m] || []).filter(x => overlap(x, t) > 0.04).map(person));
      out.push((i === 0 || !many ? 'A {{Minister of state|minister of state}} is a second minister in the same ministry. ' : '') + (s.length ? 'The senior minister was ' + (s.length > 1 ? 'first ' : '') + s.slice(0, 3).join(', then ') + '.' : ''));
    } else if (N.isAide(t) || N.isJudge(t)) {
      const g = N.list(uniq(list.flatMap(x => x.g || [])).filter(x => x !== 'col').map(x => 'the [[g-' + x + '|' + N.govs[x].t + ']]'));
      if (ran) out.push(ran + (g ? ', in the time of ' + g : '') + '.');
      else if (g) out.push('This was in the time of ' + g + '.');
      if (t.o === 'jsc') {
        const c = uniq(N.offices['chief-justices'].t.filter(x => x.p !== p.i && list.some(y => overlap(y, x) > 0.08)).map(person));
        if (c.length) out.push('The [[o-chief-justices|Chief Justice]] in that time was ' + (c.length > 1 ? 'first ' : '') + c.slice(0, 5).join(', then ') + '.');
      } else if (!many) out.push({ cos: 'The Chief of Staff runs the President’s office.', sgf: 'The Secretary prepares the meetings of the cabinet and follows up what it decides.', nsa: 'The adviser speaks to the President about threats to the country.', hos: 'The Head of the Civil Service leads the officials, who stay when governments change.', cjn: 'The Chief Justice leads the Supreme Court and the council that names judges.', pca: 'The Court of Appeal stands just below the Supreme Court.', fhc: 'This court judges cases in which the federal government has a part.', nic: 'This court judges quarrels between workers and employers.' }[t.o]);
      if (ar) out.push(ar);
    } else if (t.o === 'regmin') {
      if (ran) out.push(ran + '.');
      const pr = uniq((N.posts['premier:' + t.s] || []).filter(x => x.p !== p.i && list.some(y => overlap(y, x) > 0.05)).map(person));
      if (i === 0 || t.s !== p.t[0].s) out.push('The [[s-' + t.s + '|' + place.n + ']] had a government of its own' + (pr.length ? ', and the premier was ' + (pr.length > 1 ? 'first ' : '') + pr.slice(0, 3).join(', then ') : '') + '.');
      if (ar) out.push(ar);
      if (cut) out.push('The post ended when ' + cut + '.');
    } else {
      if (ran) out.push(ran + '.');
      const e = { depsen: 'The Deputy President chairs the Senate when its President is away.', depspk: 'The Deputy Speaker chairs the House of Representatives when the Speaker is away.', colreg: 'Under British rule each part of the country had a British official in charge, who answered to the Governor in Lagos.', colgov: 'The Governor, sent from London, held the highest power in Nigeria until 1960.' }[t.o];
      if (e) out.push(e);
      if (ar) out.push(ar);
    }
    return out.filter(Boolean).join(' ');
  }
  /** one sentence on what a ministry does */
  N.ministry = function (m) {
    const c = N.care(m);
    if (!c) return '';
    if (/portfolio/i.test(m)) return 'A minister without portfolio sits in the cabinet but has no ministry to run.';
    return /^(talking|telling|keeping|planning|helping|working|building)/.test(c) ? "The ministry's job is " + c + '.' : 'The ministry looks after ' + c + '.';
  };

  /** paragraphs for the Standard page */
  N.shortEntry = function (p) {
    const l = life(p), out = [lead(p) + (l ? ' ' + l : '')], g = groups(p);
    g.slice(0, 7).forEach((list, i) => { const s = detail(p, list, i, g.length > 1); if (s) out.push(s); });
    if (p.d) {
      const age = N.age(p.b, p.d);
      out.push(p.n + ' died' + (p.t.some(t => N.diedInOffice(p, t)) ? ' in office' : '') + (p.dp ? ' in ' + p.dp : '') + (p.d.length === 10 ? ' on ' : ' in ') + N.fmt(p.d) + (age ? ', aged ' + age : '') + '.');
    }
    return out.map(s => s.replace(/ \([^()|\]]*(?:senator|governor|minister)[^()|\]]*\)(?=\]\]| )/g, ''));
  };

  /** the simple version for the Kids page */
  N.kidsEntry = function (p) {
    const hl = N.headline(p), h = hl.t, place = h.s && N.places[h.s], out = [];
    const state = place ? (h.s === 'fct' ? 'Abuja' : place.n + (place.state ? ' State' : '')) : '';
    const now = p.t.some(t => t.l === h.l && t.b === 'now'), is = now ? ' is ' : ' was ', name = p.n.replace(/ \(.*?\)/, '');
    const when = now || !/\d/.test(hl.y) ? '' : hl.y.startsWith('in ') || hl.y.startsWith('from ') || hl.y.startsWith('until ') ? ' ' + hl.y : ' from ' + hl.y.replace(' and ', ' and again from ');
    if (/Biafra/.test(h.l)) return [name + ' was put in charge of ' + state + ' by Biafra for a few weeks in the civil war.'];
    if (h.o === 'gov' && isMil(h)) out.push(name + ' was an officer who was put in charge of ' + state + when + '.');
    else if (h.o === 'gov') out.push(name + is + 'the governor of ' + state + when + '.');
    else if (h.o === 'depgov') out.push(name + is + 'the number two in the government of ' + state + when + '.');
    else if (h.o === 'sen') out.push(name + is + 'a senator' + (state ? ' for ' + state : '') + when + '.');
    else out.push(name + is + h.l + when + '.');
    if (h.o === 'min' || h.o === 'minst') out.push(N.ministry(h.m));
    out.push(N.explain(h, true));
    const more = uniq(p.t.filter(t => t.o !== h.o && !(h.o === 'min' && t.o === 'minst')).map(t => ({ sen: 'a senator', gov: 'a governor', depgov: 'a deputy governor', min: 'a minister', minst: 'a minister of state', regmin: 'a minister in the government of a region', jsc: 'a judge of the Supreme Court' }[t.o])).filter(Boolean));
    const bits = [];
    if (p.bp) bits.push('was born in ' + p.bp);
    if (p.jb && p.jb.length) bits.push((p.d ? 'worked as ' : 'has worked as ') + an(p.jb[0]));
    if (more.length) bits.push((p.d ? 'was also ' : 'has also been ') + N.list(more));
    if (bits.length) out.push(name + ' ' + N.list(bits) + '.');
    return out.filter(Boolean);
  };

  /** something surprising that the data itself shows */
  N.funFact = function (p) {
    const h = N.headline(p).t, age = h.a && h.a.length >= 7 ? N.age(p.b, h.a) : null;
    if (age && age < 36) return p.n + ' was only ' + age + ' years old on becoming ' + h.l + '.';
    for (const s of p.ed || []) {
      const m = N.schoolmates(p, s).filter(q => q.r <= 5)[0];
      if (m) return p.n + ' went to ' + theSchool(s) + '. So did [[p-' + m.i + '|' + m.n + ']], who was ' + N.headline(m).l + '.';
    }
    const near = N.neighbours(p).filter(q => q.r <= 6)[0];
    if (near) return p.n + ' and [[p-' + near.i + '|' + near.n + ']] were born in the same place: ' + p.bp + '.';
    if (h.A && h.B && !h.d && h.B - h.A < 0.4 && h.b !== 'now') return 'The time as ' + h.l + ' lasted only ' + N.length(h.B - h.A) + '.';
    if (h.o === 'sen' && h.A && h.B - h.A > 11) return p.n + ' sat in the Senate for ' + N.length(h.B - h.A) + ' without a break.';
    if (age && age > 69) return p.n + ' was already ' + age + ' years old on becoming ' + h.l + '.';
    return '';
  };

  /* ---------- how sure we are ---------- */
  N.surety = function (p) {
    const t = p.t, open = t.filter(x => x.c === 0), one = t.filter(x => x.c === 1), rough = t.filter(x => x.d === 'e'), gone = t.filter(x => x.d === 'm' || (!x.a && !x.b)), notes = [];
    t.forEach(x => { if (x.k) notes.push(x.l + ': ' + x.k + '.'); });
    if (gone.length) notes.push(gone.length === 1 ? 'A date is missing for ' + gone[0].l + '.' : 'Dates are missing for ' + word(gone.length) + ' offices.');
    if (rough.length) notes.push((rough.length === 1 ? 'The dates as ' + rough[0].l + ' are' : 'The dates of ' + word(rough.length) + ' offices are') + (rough.every(t => t.o === 'regmin') ? ' the years of the yearly lists. The day of the start or the end is not known.' : ' worked out from other dates, not stated by a source.'));
    if (p.b2) notes.push('Sources differ on the date of birth: ' + N.fmt(p.b) + ' or ' + N.fmt(p.b2) + '.');
    if (p.d2) notes.push('Sources differ on the date of death: ' + N.fmt(p.d) + ' or ' + N.fmt(p.d2) + '.');
    t.filter(x => x.w).forEach(x => notes.push('The source for ' + x.l + ' is a weak one.'));
    let label = 'Sources agree', line = t.length === 1 ? 'Two or more lists give this office.' : 'Two or more lists give each of these offices.';
    if (open.length) { label = 'Sources differ'; line = 'The sources do not agree on ' + (open.length === 1 ? open[0].l : word(open.length) + ' of the offices') + '.'; }
    else if (one.length === t.length) { label = 'One source'; line = t.length === 1 ? 'This office rests on a single list, so treat it with care.' : 'Each office rests on a single list, so treat them with care.'; }
    else if (one.length) { label = 'Partly checked'; line = word(one.length)[0].toUpperCase() + word(one.length).slice(1) + ' of ' + word(t.length) + ' offices rest' + (one.length === 1 ? 's' : '') + ' on a single list.'; }
    return { label, line, notes };
  };
  N.nth = nth; N.an = an; N.during = during;
})();
