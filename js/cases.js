/* The corruption cases (work/txt/cases1.txt to cases4.txt) and the page that shows how the people in them are connected (work/txt/cases-links.txt). */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc;
  /* how a case ended. An accusation without a verdict is always called that. key, label, label for Kids, label as a sentence for the search */
  const KINDS = [
    ['stands', 'Convicted', 'Found guilty', 'Convicted'],
    ['undone', 'Convicted, then undone', 'Found guilty, later cancelled or forgiven', 'Convicted, later cancelled or pardoned'],
    ['trial', 'On trial now', 'The court is still deciding', 'On trial, no verdict yet'],
    ['freed', 'Acquitted or dropped', 'Let go', 'Acquitted, cleared or dropped'],
    ['accused', 'Accused, no verdict', 'Accused, never decided', 'Accused, without a verdict'],
    ['money', 'Gave up money, no conviction', 'Gave up money, never found guilty', 'Money or property given up, without a conviction']
  ];
  const kindOf = y => KINDS.find(k => k[0] === y), mark = y => '<i class="cs-m ' + y + '" aria-hidden="true"></i>';
  const C = () => N.world.cases, bare = i => N.byId[i].n.replace(/ \(.*\)/, ''), person = i => '<a href="#p-' + i + '">' + esc(bare(i)) + '</a>';
  N.caseKind = y => kindOf(y)[3];
  N.casesOf = g => C().filter(c => c.g === g);
  N.casesWith = i => C().filter(c => c.p.includes(i));
  N.caseLinks = (list, i) => '<ul class="chips cs-chips">' + list.map(c => { const y = (i && c.v && c.v[i]) || c.y; return '<li><a href="#case-' + c.i + '">' + mark(y) + '<span>' + esc(c.t) + ' <span class="soft small num">' + esc(c.d.slice(0, 4)) + ', ' + (y === 'said' ? (N.kids() ? 'told about it' : 'made the accusation or was a witness') : kindOf(y)[N.kids() ? 2 : 1].toLowerCase()) + '</span></span></a></li>'; }).join('') + '</ul>';
  const srcs = x => (x.length > 1 ? 'Sources: ' : 'Source: ') + x.map(n => '<a href="' + esc(N.world.casesrc[n][1]) + '">' + esc(N.world.casesrc[n][0]) + '</a>').join('; ');

  /* ---------- who is connected to whom ---------- */
  const SORT = [['family', 'Family', 'Family'], ['team', 'Worked together or took over', 'Worked together'], ['against', 'Rivals and accusers', 'Rivals'], ['help', 'One helped the other', 'One helped the other']];
  const netOf = i => ({ pair: N.world.casenet.pair.filter(q => q.a === i || q.b === i), hub: N.world.casenet.hub.filter(h => h.p.includes(i)) });
  const inNet = i => i in N.world.casenet.p;
  const pairLine = (q, from) => '<li class="cs-pair"><i class="cs-l ' + q.k + '" aria-hidden="true"></i><div><b>' + (from ? person(q.a === from ? q.b : q.a) : person(q.a) + ' and ' + person(q.b)) + '</b> <span class="soft small">' + SORT.find(s => s[0] === q.k)[1] + '</span><p>' + esc(q.s) + (N.kids() ? '' : ' <span class="soft small">' + srcs(q.x) + '</span>') + '</p></div></li>';
  const hubLine = (h, from) => { const c = C().find(x => x.i === h.c), more = h.p.filter(i => !c.p.includes(i)); return '<li class="cs-pair"><i class="cs-l hub" aria-hidden="true"></i><div><b><a href="#case-' + c.i + '">' + esc(c.t) + '</a></b> <span class="soft small">' + esc(c.w) + ', ' + kindOf(c.y)[1].toLowerCase() + '</span><p>' + c.p.filter(i => i !== from).map(person).join(', ') + (more.length ? '. ' + esc(h.s) + ' ' + more.filter(i => i !== from).map(person).join(', ') : '') + '</p></div></li>'; };
  const webOf = function (i) {
    const w = netOf(i);
    return (w.pair.length ? '<ul class="cs-pairs">' + w.pair.map(q => pairLine(q, i)).join('') + '</ul>' : '') + (w.hub.length ? '<p class="soft small" style="margin:10px 0 0">Named in the same case</p><ul class="cs-pairs">' + w.hub.map(h => hubLine(h, i)).join('') + '</ul>' : '');
  };
  /** the section on the page of a person: the cases that name them, and whom else the cases connect them with */
  N.casesFor = function (i) {
    const l = N.casesWith(i), net = inNet(i) && N.world.casenet.pair.some(q => q.a === i || q.b === i), name = esc(bare(i)), kids = N.kids();
    if (!l.length && !net) return '';
    return (l.length ? '<h2>' + (kids ? 'In the corruption cases' : 'Corruption cases that name ' + name) + '</h2><p class="small soft">' + (kids ? 'To be named is not to be guilty. Each case tells how it ended.' : 'To be named in a case is not to be guilty of it. Some of these people were cleared, and some only stand beside the case.') + '</p>' + N.caseLinks(l, i) : '') +
      (inNet(i) ? '<p class="small" style="margin-top:14px"><a href="#casenet-' + i + '">Who is connected with ' + name + ' in these cases</a></p>' : '');
  };

  /* ---------- the list ---------- */
  function entry(c, kids) {
    const fact = (n, v) => (v ? '<div><dt>' + n + '</dt><dd>' + v + '</dd></div>' : '');
    return '<li id="case-' + c.i + '" tabindex="-1" data-k="' + c.y + '" data-p=" ' + c.p.join(' ') + ' "><span class="num">' + esc(c.w) + '</span><div><h3>' + esc(c.t) + '</h3><p class="cp-kind">' + mark(c.y) + kindOf(c.y)[kids ? 2 : 1] + '</p>' +
      '<p>' + N.rich(kids ? c.k : c.s) + '</p>' +
      (kids ? '<p class="small">' + c.p.map(person).join(', ') + '</p>' : '<dl class="cp-facts">' + fact('Named', c.p.map(i => person(i) + (c.v && c.v[i] ? ' <span class="soft">(' + (c.v[i] === 'said' ? 'accuser or witness' : kindOf(c.v[i])[1].toLowerCase()) + ')</span>' : '')).join(', ')) + fact('Money', esc(c.m)) + fact('Where it stands', esc(c.o)) + '</dl>' +
        (c.c ? '<p class="crit-a"><b>The other side</b> ' + N.rich(c.c) + '</p>' : '') + (c.q ? '<p class="crit-a"><b>Not certain</b> ' + N.rich(c.q) + '</p>' : '') +
        '<p class="soft small">' + srcs(c.x) + '</p>') + '</div></li>';
  }
  N.pages.cases = function (el, id) {
    const kids = N.kids(), memo = N.memo, L = C(), n = k => L.filter(c => c.y === k).length, govs = N.world.govs.filter(g => N.casesOf(g.i).length);
    const all = [...new Set(L.flatMap(c => c.p))].sort((a, b) => bare(a).localeCompare(bare(b)));
    el.innerHTML = '<div class="wrap page"><p class="crumb"><a href="#governments">Governments</a></p><h1>Corruption cases</h1><p style="max-width:57ch;margin-top:10px">' +
      (kids ? 'Corruption is when people in power use their job to get money or favours for themselves. Here are ' + L.length + ' cases, from 1943 to today. Being accused is not the same as being guilty. Every case tells how it ended.'
        : 'One government after another came to power with the promise to end corruption. Here are ' + L.length + ' cases in which politicians were accused, tried, sentenced, cleared or forgiven, from 1943 to ' + N.today.slice(0, 4) + '. Only ' + n('stands') + ' ended in a conviction that still stands.') + '</p>' +
      (kids ? '' : '<p style="max-width:57ch"><b>An accusation is not a verdict.</b> A case is listed when a court, a panel, a parliament or an agency of the state dealt with it, or when named documents came out. Each one says where it stands and what the accused answer. A government with many cases may have stolen more, or may only have been looked at more closely, so the list ranks nobody.</p>') +
      '<p><a class="btn" href="#casenet">' + (kids ? 'See who knows whom' : 'See how they are connected') + '</a></p>' +
      '<h2 class="vh">Choose</h2><div class="chips cp-pick cs-pick" role="group" aria-label="How it ended">' + [['', 'All', 'All']].concat(KINDS).map(k => '<button type="button" data-k="' + k[0] + '">' + (k[0] ? mark(k[0]) : '') + k[kids ? 2 : 1] + ' <span class="soft num" style="margin-left:7px">' + (k[0] ? n(k[0]) : L.length) + '</span></button>').join('') + '</div>' +
      '<div class="cs-by"><label>Person <select class="cs-who"><option value="">Everyone named (' + all.length + ')</option>' + all.map(i => '<option value="' + i + '">' + esc(bare(i)) + '</option>').join('') + '</select></label><label>Go to <select class="cs-gov"><option value="">A government</option>' + govs.map(g => '<option value="' + g.i + '">' + esc(g.t) + ' (' + N.casesOf(g.i).length + ')</option>').join('') + '</select></label><p class="cs-n soft" role="status"></p></div>' +
      govs.map(g => '<section class="cs-g" data-g="' + g.i + '"><h2 tabindex="-1"><a href="#g-' + g.i + '">' + esc(g.t) + '</a> <span class="soft num">' + N.span(g.a, g.b) + '</span></h2><ul class="crit cp-list cs-list">' + N.casesOf(g.i).map(c => entry(c, kids)).join('') + '</ul></section>').join('') +
      (kids ? '' : '<h2 style="margin:44px 0 6px">How this list was made</h2><p style="max-width:57ch">Every one of the ' + N.people.length.toLocaleString('en') + ' people in the encyclopedia was searched for in public sources. A case stands under the government in whose time the deed is said to have happened, not under the one that brought it to court. People who were tried for planning a coup are on the page of <a href="#coups">coups and plots</a>. Rumours without a document or an official act are left out, however often they are told. Trials that go on were last looked at on 30 December 2026. If a case is missing or has moved on, write to the address at the foot of this page.</p>') + '</div>';
    const rows = N.$$('.cs-list > li', el), picks = N.$$('.cs-pick button', el), who = N.$('.cs-who', el), to = N.$('.cs-gov', el);
    const show = function (k, p) {
      memo.kind = k; memo.who = p; let m = 0;
      rows.forEach(r => { r.hidden = (!!k && r.dataset.k !== k) || (!!p && !r.dataset.p.includes(' ' + p + ' ')); if (!r.hidden) m++; });
      N.$$('.cs-g', el).forEach(s => { s.hidden = !N.$$('li[data-k]', s).some(r => !r.hidden); });
      picks.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); who.value = p;
      N.$('.cs-n', el).textContent = m === L.length ? '' : m ? m + (m === 1 ? ' case' : ' cases') + ' shown' : 'No case of ' + bare(p) + ' ended like that.';
    };
    picks.forEach(b => b.addEventListener('click', () => show(b.dataset.k, who.value)));
    who.addEventListener('change', () => show('', who.value));
    to.addEventListener('change', function () { const s = N.$('.cs-g[data-g="' + to.value + '"]', el); to.value = ''; if (!s) return; if (s.hidden) show('', ''); const h = N.$('h2', s); h.focus({ preventScroll: true }); h.scrollIntoView({ block: 'start' }); });
    show(memo.kind || '', memo.who || '');
    const row = id && document.getElementById('case-' + id);
    if (row) setTimeout(function () { if (row.isConnected && window.scrollY < 2) { if (row.hidden) show('', ''); row.focus({ preventScroll: true }); row.scrollIntoView({ block: 'start' }); } }, 0);
  };
  N.pages['case'] = N.pages.cases;

  /* ---------- the picture of the connections ---------- */
  N.pages.casenet = function (el, id) {
    const kids = N.kids(), T = N.world.casenet, names = Object.keys(T.p).sort((a, b) => bare(a).localeCompare(bare(b)));
    const mid = i => T.p[i], line = (a, b, k, at) => '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" class="' + k + '" data-at=" ' + at + ' "/>';
    el.innerHTML = '<div class="wrap page"><p class="crumb"><a href="#cases">Corruption cases</a></p><h1>Who is connected to whom</h1><p style="max-width:57ch;margin-top:10px">' +
      (kids ? 'Many people in these cases knew each other. Some are father and son. Some worked for the same boss. A line does not mean that somebody did wrong.'
        : 'The same names come back. A governor is followed by his own chief of staff, a father by his son, an accuser by the case against himself. Here are ' + names.length + ' people of the <a href="#cases">corruption cases</a> and what connects them. <b>A line is not an accusation.</b> It says that two people are related, worked together, fought each other or stand in the same case.') + '</p>' +
      '<div class="cs-by"><label>Choose a person <select class="cs-who"><option value="">Nobody yet</option>' + names.map(i => '<option value="' + i + '">' + esc(bare(i)) + '</option>').join('') + '</select></label></div>' +
      '<div class="cs-net"><p class="cs-key small">' + SORT.map(s => '<span><i class="cs-l ' + s[0] + '"></i>' + s[kids ? 2 : 1] + '</span>').join('') + '<span><i class="cs-l hub"></i>In the same case (the square)</span></p>' +
      '<div class="cs-pic" style="aspect-ratio:' + T.w + '/' + T.h + '"><svg viewBox="0 0 ' + T.w + ' ' + T.h + '" aria-hidden="true">' +
      T.hub.map(h => h.p.map(i => line(h.at, mid(i), 'hub', 'c:' + h.c + ' ' + i)).join('')).join('') + T.pair.map(q => line(mid(q.a), mid(q.b), q.k, q.a + ' ' + q.b)).join('') + '</svg>' +
      T.hub.map(h => { const c = C().find(x => x.i === h.c); return '<button type="button" class="hub" data-i="c:' + h.c + '" style="left:' + h.at[0] / T.w * 100 + '%;top:' + h.at[1] / T.h * 100 + '%" title="' + esc(c.t) + '" aria-label="Case: ' + esc(c.t) + '"></button>'; }).join('') +
      names.map(i => '<button type="button" class="who" data-i="' + i + '" style="left:' + mid(i)[0] / T.w * 100 + '%;top:' + mid(i)[1] / T.h * 100 + '%">' + esc(bare(i)) + '</button>').join('') + '</div></div>' +
      '<div class="cs-card" role="status" hidden></div>' +
      '<h2 style="margin:40px 0 6px">The connections one by one</h2>' + SORT.map(s => '<h3 style="margin:22px 0 4px">' + s[kids ? 2 : 1] + '</h3><ul class="cs-pairs">' + T.pair.filter(q => q.k === s[0]).map(q => pairLine(q)).join('') + '</ul>').join('') +
      '<h3 style="margin:22px 0 4px">In the same case</h3><ul class="cs-pairs">' + T.hub.map(h => hubLine(h)).join('') + '</ul>' +
      '<p style="max-width:57ch;margin-top:26px">More connections, from parties and churches to companies, are in the <a href="#galaxy">galaxy</a>.</p></div>';
    const card = N.$('.cs-card', el), who = N.$('.cs-who', el), pic = N.$('.cs-pic', el);
    const pick = function (i, by) {
      const hub = i && i.startsWith('c:') && T.hub.find(h => h.c === i.slice(2)), near = new Set([i]);
      if (i && !hub && !inNet(i)) i = '';
      if (i) (hub ? [hub] : netOf(i).hub).forEach(h => { near.add('c:' + h.c); h.p.forEach(x => near.add(x)); });
      if (i && !hub) netOf(i).pair.forEach(q => { near.add(q.a); near.add(q.b); });
      pic.classList.toggle('on', !!i);
      N.$$('button', pic).forEach(b => { b.classList.toggle('near', near.has(b.dataset.i)); b.setAttribute('aria-pressed', b.dataset.i === i); });
      N.$$('line', pic).forEach(l => l.classList.toggle('near', !!i && (l.dataset.at.includes(' ' + i + ' ') || (!hub && l.classList.contains('hub') && netOf(i).hub.some(h => l.dataset.at.includes(' c:' + h.c + ' '))))));
      who.value = hub ? '' : i || ''; card.hidden = !i;
      if (i) card.innerHTML = '<button type="button" class="btn lite">Close</button>' + (hub ? '<ul class="cs-pairs">' + hubLine(hub) + '</ul>' : '<h2>' + person(i) + '</h2>' + webOf(i));
      if (i) { card.scrollTop = 0; const x = hub ? hub.at[0] : T.p[i][0]; card.classList.toggle('right', x < T.w * 0.5); }
      if (by) N.moved('casenet' + (i && !hub ? '-' + i : ''));
    };
    pic.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.i, true); });
    card.addEventListener('click', e => { if (e.target.closest('.btn')) { pick('', true); who.focus({ preventScroll: true }); } });
    who.addEventListener('change', () => pick(who.value, true));
    pick(id || '', false);
  };
})();
