/* The directory of everyone, and the pages that list the holders of one office. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc;
  const opt = (v, t, now) => '<option value="' + esc(v) + '"' + (v === now ? ' selected' : '') + '>' + esc(t) + '</option>';
  const STEP = 48;

  N.pages.people = function (el) {
    const f = N.state.people = Object.assign({ q: '', o: '', s: '', y: '', e: '', w: '', by: 'rank', az: '', n: STEP }, N.state.people);
    const parties = Object.keys(N.partyNames).filter(y => N.terms.some(t => (t.y || '').startsWith(y))).sort();
    el.innerHTML = '<div class="wrap page"><h1>People</h1><p>Everyone in the list: ' + N.commas(N.people.length) + ' people who held ' + N.commas(N.terms.length) + ' terms of office.</p>' +
      '<form class="filters" autocomplete="off"><label>Name<input type="search" name="q" value="' + esc(f.q) + '" placeholder="Any part of a name"></label>' +
      '<label class="half">Office<select name="o">' + opt('', 'Every office', f.o) + Object.keys(N.kinds).map(k => opt(k, N.kinds[k], f.o)).join('') + '</select></label>' +
      '<label class="half">State<select name="s">' + opt('', 'Every state', f.s) + N.world.states.map(s => opt(s.i, s.n, f.s)).join('') + '<optgroup label="Former regions and states">' + N.world.former.map(s => opt(s.i, s.n, f.s)).join('') + '</optgroup></select></label>' +
      '<label class="half">Party<select name="y">' + opt('', 'Every party', f.y) + opt('Military', 'Military', f.y) + parties.map(y => opt(y, y + ', ' + N.partyNames[y], f.y)).join('') + '</select></label>' +
      '<label class="half">Period<select name="e">' + opt('', '1914 to today', f.e) + N.world.eras.map(e => opt(e.i, N.years(e), f.e)).join('') + '</select></label>' +
      '<label class="half">Show<select name="w">' + [['', 'Everyone'], ['now', 'In office now'], ['f', 'Women'], ['x', 'With a long biography'], ['d', 'Where sources differ']].map(x => opt(x[0], x[1], f.w)).join('') + '</select></label>' +
      '<label class="half">Order<select name="by">' + [['rank', 'Highest office first'], ['name', 'By name'], ['new', 'Latest first'], ['old', 'Earliest first']].map(x => opt(x[0], x[1], f.by)).join('') + '</select></label></form>' +
      '<div class="az" role="group" aria-label="First letter"></div><p class="count" role="status"></p><div class="out"></div></div>';
    const $ = s => N.$(s, el), form = $('.filters');
    function pick() {
      let list = N.people;
      if (f.q.trim()) { const hit = new Set(N.search(f.q).filter(x => x.p).map(x => x.p)); list = list.filter(p => hit.has(p)); }
      const era = f.e && N.eras[f.e], a = era && N.num(era.a), b = era && N.num(era.b);
      const okay = t => (!f.o || t.o === f.o) && (!f.s || t.s === f.s) && (!f.y || (t.y || '').split(/, (?:later )?/).includes(f.y)) && (!era || (t.A != null && t.A < b && (t.B == null ? t.A : t.B) > a)) && (f.w !== 'now' || t.b === 'now') && (f.w !== 'd' || t.c === 0);
      return list.filter(p => p.t.some(okay) && (f.w !== 'f' || p.f) && (f.w !== 'x' || p.x));
    }
    function draw() {
      const all = pick(), has = new Set(all.map(p => N.plain(p.n)[0].toUpperCase()));
      if (f.az && !has.has(f.az)) f.az = '';
      const list = f.az ? all.filter(p => N.plain(p.n)[0].toUpperCase() === f.az) : all.slice();
      const byName = (x, y) => (N.plain(x.n) < N.plain(y.n) ? -1 : 1);
      if (f.by === 'name') list.sort(byName); else if (f.by === 'rank') list.sort((x, y) => x.r - y.r || y.B - x.B); else if (f.by === 'new') list.sort((x, y) => y.A - x.A); else list.sort((x, y) => x.A - y.A);
      $('.az').innerHTML = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c => '<button type="button" aria-pressed="' + (f.az === c) + '"' + (has.has(c) ? '' : ' disabled') + '>' + c + '</button>').join('');
      $('.count').textContent = list.length ? N.commas(list.length) + (list.length === 1 ? ' person' : ' people') : 'No one matches all of these. Clear one of the choices.';
      $('.out').innerHTML = N.folk(list.slice(0, f.n)) + (list.length > f.n ? '<p class="more"><button type="button" class="btn">Show ' + Math.min(STEP, list.length - f.n) + ' more</button></p>' : '');
      if (f.w === 'f') $('.count').textContent += '. Only those recorded as women on Wikidata are shown, so some are missing.';
      N.faces($('.out'));
    }
    let wait;
    form.addEventListener('input', function (e) { f[e.target.name] = e.target.value; f.n = STEP; clearTimeout(wait); wait = setTimeout(draw, e.target.name === 'q' ? 160 : 0); });
    form.addEventListener('submit', e => e.preventDefault());
    $('.az').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { const c = b.textContent; f.az = f.az === c ? '' : c; f.n = STEP; draw(); const again = N.$$('.az button', el).find(x => x.textContent === c); if (again) again.focus(); } });
    $('.out').addEventListener('click', e => { if (e.target.closest('.more button')) { const at = f.n; f.n += STEP; draw(); const next = N.$$('.folk a', el)[at]; if (next) next.focus({ preventScroll: true }); } });
    draw();
  };

  /** one strip of cloth for each term, with links on top */
  N.reign = function (box, terms) {
    const known = terms.filter(t => t.A != null && t.B != null && t.B > t.A);
    if (known.length < 2) { box.remove(); return; }
    const a = Math.min(...known.map(t => t.A)), b = Math.max(...known.map(t => t.B)), kids = N.kids(), then = N.byTime(known[0]), list = [];
    known.sort((x, y) => x.A - y.A).forEach(function (t) { const last = list[list.length - 1]; const A = last ? Math.max(t.A, last.B) : t.A, r = N.rulers().find(r => r.t === t) || {}; if (t.B > A) list.push({ A, B: t.B, t, kind: r.kind || N.kindOfTerm(t), name: r.name || t.p, how: r.how }); });
    const who = list.some(x => x.how) ? 'leader' : 'person', gaps = list.some((x, i) => i && x.A - list[i - 1].B > 0.25);
    box.innerHTML = '<canvas aria-hidden="true"></canvas><div class="links">' + list.map(x => '<a href="#p-' + x.t.p + '" title="' + esc(N.byId[x.t.p].n + ', ' + N.span(x.t.a, x.t.b)) + '" aria-label="' + esc(N.byId[x.t.p].n + ', ' + x.t.l + ', ' + N.span(x.t.a, x.t.b)) + '" style="left:' + ((x.A - a) / (b - a) * 100).toFixed(2) + '%;width:' + ((x.B - x.A) / (b - a) * 100).toFixed(2) + '%"></a>').join('') + '</div><div class="axis num"><span>' + Math.floor(a) + '</span><span>' + (known.some(t => t.b === 'now') ? 'today' : Math.floor(b)) + '</span></div>' + N.key(list, kids, 'Each strip is one ' + who + (kids ? '. A wide strip means many years.' + (then ? ' The colour shows who ruled Nigeria then.' : '') : ', as wide as the time in office.' + (then ? ' The colour shows who ruled Nigeria at the time.' : '') + (gaps ? ' A gap means that nobody held the office, or that the list has no name or date for it.' : '')));
    const c = box.firstChild;
    N.weaveLater(c, () => N.paint(c, N.stripsOf(list, a, b, c.clientWidth), 2)); N.paintLegend(box, 1);
  };
  const link = t => { const p = N.byId[t.p]; return '<a href="#p-' + p.i + '">' + esc(p.n.replace(/ \(.*\)/, '')) + '</a>'; };
  N.linkTo = link;
  /** a table of terms: who, what and when */
  N.termTable = function (terms, what) {
    return '<table class="tbl"><thead><tr><th>Name</th>' + (what ? '<th>' + what[0] + '</th>' : '') + '<th class="in">In office</th></tr></thead><tbody>' + terms.map(t => '<tr><td>' + link(t) + (t.c === 0 ? ' <span class="soft small">sources differ</span>' : '') + '</td>' + (what ? '<td>' + what[1](t) + '</td>' : '') + '<td class="in num">' + (t.d === 'e' ? 'about ' : '') + N.span(t.a, t.b).replace(/^in /, '') + '</td></tr>').join('') + '</tbody></table>';
  };

  const ABOUT = {
    leaders: ['Leaders of Nigeria', 'Everyone who has held the highest offices of the country: governors sent from Britain until 1960, then prime ministers, presidents and military heads of state. In a few years two offices ran side by side, such as Prime Minister and President.', 'Everyone who has led Nigeria, from the first British governor to the President today.'],
    vice: ['Vice presidents and deputies', 'The second person in the government. In the military years this was the Chief of Staff, Supreme Headquarters, or the Chief of General Staff.', 'The number twos: vice presidents, and the generals who did that job under the army.'],
    'senate-president': ['Presidents of the Senate', 'The President of the Senate chairs the Senate and joint sittings of the National Assembly, and is next in line after the Vice President.', 'The people who ran the meetings of the senators.'],
    speaker: ['Speakers of the House of Representatives', 'The Speaker chairs the House of Representatives, the larger house of the National Assembly.', 'The people who ran the meetings of the House of Representatives.'],
    'deputy-senate-president': ['Deputy Presidents of the Senate', 'The Deputy President chairs the Senate when its President is away.', 'The people who stood in for the President of the Senate.'],
    'deputy-speaker': ['Deputy Speakers of the House of Representatives', 'The Deputy Speaker chairs the House when the Speaker is away.', 'The people who stood in for the Speaker.'],
    'defence-chiefs': ['Chiefs of Defence Staff', 'The Chief of Defence Staff stands above the heads of the army, the navy and the air force. The post was made in 1980 for the elected government. From 1984 to 1993 its holder was called Chairman of the Joint Chiefs of Staff. The President names the chiefs, and the National Assembly has to agree.', 'The top soldiers of Nigeria. The heads of the army, the navy and the air force work under them.'],
    'army-chiefs': ['Heads of the army', 'British generals led the army until 1965, five years after independence. The title was General Officer Commanding, and Chief of Army Staff from 1966. Four of them came to rule the whole country after coups: Johnson Aguiyi-Ironsi, Yakubu Gowon, Ibrahim Babangida and Sani Abacha. Three died in office.', 'Everyone who has led the army since independence. The first two were British. Four of these soldiers later ruled the whole country, and nobody had voted for them.'],
    'navy-chiefs': ['Heads of the navy', 'The navy was founded in 1956 with a few small ships. A Nigerian has led it since 1964. Its work today is to guard the coast and the oil fields, and critics have often asked why so much stolen oil still gets past it.', 'Everyone who has led the navy since independence. The navy looks after the sea and the coast.'],
    'air-chiefs': ['Heads of the air force', 'West Germany helped to found the air force in 1963, and two German officers led it first. George Kurubo was the first Nigerian in the post, in January 1966. The title Chief of the Air Staff is used since 1969.', 'Everyone who has led the air force. The first two came from Germany, because Nigeria had no air force before 1963.'],
    'police-chiefs': ['Heads of the police', 'The Inspector-General commands the federal police. For more than fifty years it was the only police of the country. In December 2026 the constitution was changed so that states can have their own. The President names the holder and can dismiss him or her, and critics have long said that this makes the police a tool of the government in power. A Nigerian has held the post since 1964.', 'Everyone who has led the police since independence. Their title is Inspector-General.']
  };
  N.pages.o = function (el, id) {
    const o = N.offices[id];
    if (!o) return N.pages.lost(el, id);
    const a = ABOUT[id], kids = N.kids(), main = o.t.filter(t => t.o !== 'minst'), juniors = o.t.filter(t => t.o === 'minst'), missing = o.t.some(t => t.d === 'm' || !t.a), work = N.world.sect.filter(x => x[6].includes('o-' + id));
    el.innerHTML = '<div class="wrap page"><p class="crumb"><a href="#governments">Governments</a></p><h1>' + esc(a ? a[0] : /portfolio|Secretary/i.test(o.n) ? o.n : 'Ministry: ' + o.n) + '</h1><p style="max-width:57ch;margin-top:10px">' + esc(a ? a[kids ? 2 : 1] : N.ministry(o.n)) + (a ? '' : ' ' + N.commas(new Set(o.t.map(t => t.p)).size) + ' people in the list worked there as a minister.') + '</p>' + (work.length ? '<p>' + (kids ? 'Read about this work: ' : 'What it looks after: ') + work.map(x => '<a href="#sector-' + x[0] + '">' + esc(x[2]) + '</a>').join(', ') + '.</p>' : '') + '<div class="reign"></div>' +
      (main.length ? '<h2 style="margin:34px 0 10px">' + (a ? 'In order' : 'Ministers in order') + '</h2>' + N.termTable(main, ['Office', t => esc(t.l)]) : '') + (juniors.length ? '<h2 style="margin:34px 0 10px">Ministers of state</h2>' + N.termTable(juniors) : '') +
      (!kids && !a ? '<p class="soft" style="margin-top:20px">Ministries have often been joined, split and renamed. The list groups them under one plain name.' + (missing ? ' Some dates are missing.' : '') + '</p>' : '') + '</div>';
    N.reign(N.$('.reign', el), main);
  };
})();
