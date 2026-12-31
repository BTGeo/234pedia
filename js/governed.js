/* How Nigeria is governed: the front page of the section (#governed) and a page for each part of it (#rule-courts).
   What the law says stands beside what happens. The texts are written in work/txt/governed1.txt to governed4.txt and turned into data/governed.json by work/governed.py;
   the names alone stand in world.json (rule), so that menus and the search have them at once. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc, all = () => N.world.rule;
  const book = N.ruleBook = () => N.extra('governed.json');
  const name = x => x[N.kids() ? 2 : 1];
  const later = (el, f) => book().then(D => { if (el.isConnected) f(D); }).catch(() => { if (el.isConnected) el.innerHTML = '<p>This part did not load. <button type="button" class="btn" data-anew>Try again</button></p>'; });
  const anew = el => el.addEventListener('click', e => { if (e.target.closest('[data-anew]')) N.redraw(); const ev = e.target.closest('[data-ev]'); if (ev) N.state.event = ev.dataset.ev; });
  const GROUPS = [['The rules', 'The rules', ['constitution', 'federal', 'rights']], ['Who governs', 'Who is in charge', ['president', 'assembly', 'courts', 'states', 'local', 'police']], ['How they get there, who pays, and who stops them', 'Votes, money and who stops them', ['parties', 'elections', 'money', 'checks']]];
  const LEVEL = { F: ['The federal government', 'in Abuja', 'The big government', 'in Abuja'], S: ['Your state', 'governor and House of Assembly', 'Your state', 'the governor'], L: ['Your local government', 'the council of your area', 'Your local government', 'close to your home'] };
  /* the topics of the syllabus for Government (JAMB and WASSCE), in their usual words, and where they stand here */
  const EXAM = [['Basic concepts: power, authority, rule of law, sovereignty', 'rule-constitution'], ['Constitutions: kinds, sources, supremacy', 'rule-constitution'], ['Arms of government; separation of powers; checks and balances', 'rule-checks'], ['The executive; the civil service; presidential and parliamentary systems', 'rule-president'], ['The legislature and how laws are made', 'rule-assembly'], ['The judiciary and the courts', 'rule-courts'],
    ['Unitary, federal and confederal systems; federalism in Nigeria', 'rule-federal'], ['Citizenship, rights and duties', 'rule-rights'], ['Electoral systems and commissions', 'rule-elections'], ['Political parties, party systems, pressure groups', 'rule-parties'], ['Local government, from indirect rule to the reform of 1976', 'rule-local'], ['Revenue allocation', 'rule-money'],
    ['Constitutional development, 1922 to 1960', 'h-first-votes', 'h-richards', 'h-three-parties', 'h-federation', 'h-independence'], ['Nationalism and nationalist leaders', 'h-first-votes', 'h-youth', 'h-strike-1945'], ['Military rule', 'coups', 'governments']];

  /* ---------- whose job is it? ---------- */
  function whose(D, kids) {
    const at = N.memo.rule || 'road', word = kids ? 'k' : 'n';
    return '<section class="gv-who"><h2 id="gv-w">Whose job is it?</h2><p class="gv-ask"><label for="gv-s">' + (kids ? 'Choose something' : 'Choose a problem') + '</label><select id="gv-s">' + D.who.map(w => '<option value="' + w.i + '"' + (w.i === at ? ' selected' : '') + '>' + esc(w[word]) + '</option>').join('') + '</select></p><div class="gv-ans" aria-live="polite">' + answer(D, at, kids) + '</div></section>';
  }
  function answer(D, id, kids) {
    const w = D.who.find(x => x.i === id) || D.who[0], k = kids ? 2 : 0;
    return '<ul class="gv-levels">' + ['F', 'S', 'L'].map(c => { const on = w.l.includes(c); return '<li' + (on ? ' class="on"' : '') + '><b>' + LEVEL[c][k] + '</b><span>' + LEVEL[c][k + 1] + '</span><em>' + (on ? (w.l.length > 1 ? 'shares this job' : 'has this job') : 'not its job') + '</em></li>'; }).join('') + '</ul>' +
      (kids ? '<p><a href="#rule-' + w.go + '">Read more</a></p>' : '<dl><div><dt>On paper</dt><dd>' + N.rich(w.s) + '</dd></div><div><dt>In practice</dt><dd>' + N.rich(w.r) + '</dd></div></dl><p><a href="#rule-' + w.go + '">' + esc(all().find(x => x[0] === w.go)[1]) + '</a></p>');
  }

  N.pages.governed = function (el) {
    const kids = N.kids();
    el.innerHTML = '<div class="wrap page gv"><h1>' + (kids ? 'Who decides in Nigeria?' : 'How Nigeria is governed') + '</h1><p class="gv-lead">' + (kids ? 'A country needs rules, and people who carry them out. Here you can see how it should work, and how it often works.' : 'The Constitution says who may do what. The news says who does. Each page here puts the two side by side, with the section of the law and the date of the event.') + '</p>' +
      '<div class="gv-tool" style="min-height:' + (kids ? 260 : 380) + 'px"></div>' +
      GROUPS.map(g => '<section class="gv-group"><h2>' + g[kids ? 1 : 0] + '</h2><ul class="sj-list">' + g[2].map(i => all().find(x => x[0] === i)).map(x => '<li><a href="#rule-' + x[0] + '"><span><b>' + esc(name(x)) + '</b>' + (kids ? '' : '<small>' + esc(x[3]) + '</small>') + '</span></a></li>').join('') + '</ul></section>').join('') +
      (kids ? '<p><a class="btn" href="#quiz">Try the quiz</a></p>' : '<section class="gv-exam"><h2>For WAEC, NECO and JAMB</h2><p>The topics of the subject Government, and where they stand here. Every page ends with the words to know and a few questions with answers. The questions are our own and not from past papers.</p><dl>' +
        EXAM.map(e => '<div><dt>' + e[0] + '</dt><dd>' + e.slice(1).map(a => '<a href="#' + a + '">' + esc(title(a)) + '</a>').join(', ') + '</dd></div>').join('') + '</dl></section>') + '</div>';
    const tool = N.$('.gv-tool', el); anew(tool);
    later(tool, function (D) {
      tool.innerHTML = whose(D, kids); tool.style.minHeight = '';
      N.$('#gv-s', tool).addEventListener('change', function () { N.memo.rule = this.value; N.$('.gv-ans', tool).innerHTML = answer(D, this.value, kids); });
    });
  };
  const title = a => { const r = all().find(x => 'rule-' + x[0] === a), c = N.world.chapters.find(x => 'h-' + x.i === a); return r ? r[1] : c ? c.t : { coups: 'Coups and plots', governments: 'The governments' }[a]; };

  /* ---------- one part ---------- */
  function facts(D, list, kind) {
    const note = f => f[3].map(i => '<a class="gv-n" href="' + esc(D.src[i][1]) + '" aria-label="Source ' + (D.no.get(i)) + ': ' + esc(D.src[i][0]) + '">' + D.no.get(i) + '</a>').join(' ');
    return '<ul>' + list.map(f => '<li><b class="gv-at">' + (kind === 'p' ? where(f[0]) : esc(f[0])) + '</b><p>' + N.rich(f[1]) + ' <span class="gv-src">' + (kind === 'p' && f[2] === 'o' && !f[4] ? '' : N.sure(f[2], 'rule', f[4]) + ' ') + note(f) + '</span></p></li>').join('') + '</ul>';
  }
  /* 9(3) is Section 9(3); Act, 47 is the Electoral Act */
  const where = s => (/^Act/.test(s) ? 'Electoral Act, ' + s.slice(5) : /^\d+[^,]*(, (old|new))$/.test(s) ? 'Section ' + s.replace(', old', ', until 2026').replace(', new', ', new') : /^\d/.test(s) ? 'Section ' + s : s);
  const steps = s => '<section class="gv-steps"><h2>' + esc(s[0]) + '</h2><ol>' + s[1].map(x => '<li><b>' + esc(x[0]) + '</b><span>' + N.rich(x[1]) + '</span></li>').join('') + '</ol></section>';
  const bars = c => { const most = Math.max(...c.b.map(b => b[1])); return '<figure class="gv-bars"><figcaption><h2>' + esc(c.bh[0]) + '</h2><p>' + esc(c.bh[1]) + '</p></figcaption><ol>' + c.b.map(b => '<li><b>' + esc(b[0]) + '</b><span class="gv-lane"><i style="width:' + (b[1] / most * 100).toFixed(1) + '%"></i></span><em class="num">N' + b[1].toFixed(1) + ' billion</em><small>' + esc(b[2]) + '</small></li>').join('') + '</ol></figure>'; };
  const lists = L => '<section class="gv-lists"><h2>Who decides on what</h2><div>' + L.map(l => '<div><h3>' + esc(l[0]) + '</h3><p class="soft">' + esc(l[2]) + '</p><ul>' + l[1].map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div>').join('') + '</div></section>';
  const ten = c => '<section class="gv-ten"><h2>The constitutions since 1914</h2><ol>' + c.map(x => '<li><b class="num">' + x[0] + '</b><div><h3><a href="#' + x[3] + '">' + esc(x[1]) + '</a></h3><p>' + esc(x[2]) + '</p></div></li>').join('') + '</ol></section>';

  N.pages.rule = function (el, id) {
    const x = all().find(s => s[0] === id), kids = N.kids(); if (!x) return N.pages.lost(el, 'rule-' + id);
    const at = all().indexOf(x), next = all()[(at + 1) % all().length];
    el.innerHTML = '<div class="wrap page gv"><p class="crumb"><a href="#governed">' + (kids ? 'Who decides in Nigeria?' : 'How Nigeria is governed') + '</a></p><h1>' + esc(name(x)) + '</h1><div class="gv-in"><p>One moment…</p></div>' +
      '<nav class="sj-more" aria-label="Other parts of this section"><h2>' + (kids ? 'More about who decides' : 'The other parts') + '</h2><ul class="chips">' + all().filter(s => s !== x).map(s => '<li><a href="#rule-' + s[0] + '">' + esc(name(s)) + '</a></li>').join('') + '</ul><p><a href="#rule-' + next[0] + '">Next: ' + esc(name(next)) + '</a></p></nav></div>';
    const main = N.$('.gv-in', el); anew(main);
    later(main, function (D) {
      const c = D.top.find(s => s.i === id), go = '<section><h2>' + (kids ? 'Look further' : 'Read on') + '</h2><ul class="chips">' + c.go.filter(r => !kids || !/^(cases?|cost)/.test(r[0])).map(r => '<li><a ' + (/^t-/.test(r[0]) ? 'href="#timeline" data-ev="' + r[0].slice(2) + '"' : 'href="#' + r[0] + '"') + '>' + esc(r[1]) + '</a></li>').join('') + '</ul></section>';
      if (kids) {
        main.innerHTML = '<div class="story">' + c.k.map(t => '<p>' + N.rich(t) + '</p>').join('') + '</div><div class="gv-pair"><section class="gv-law"><h2>How it should be</h2><p>' + N.rich(c.kp) + '</p></section><section class="gv-life"><h2>How it often is</h2><p>' + N.rich(c.kr) + '</p></section></div>' + go;
        return;
      }
      /* the sources are numbered as they come */
      D.no = new Map(); c.p.concat(c.r).forEach(f => f[3].forEach(i => { if (!D.no.has(i)) D.no.set(i, D.no.size + 1); })); (c.bh ? c.bh[2] : []).forEach(i => { if (!D.no.has(i)) D.no.set(i, D.no.size + 1); });
      main.innerHTML = '<div class="story">' + c.s.map(t => '<p>' + N.rich(t) + '</p>').join('') + '</div>' +
        '<div class="gv-pair"><section class="gv-law"><h2>On paper</h2><p class="soft">What the law says. ' + N.sure('o', 'rule') + '</p>' + facts(D, c.p, 'p') + '</section><section class="gv-life"><h2>In practice</h2><p class="soft">What has happened.</p>' + facts(D, c.r, 'r') + '<p class="gv-other"><b>The other side</b> ' + N.rich(c.a) + '</p></section></div>' +
        (c.L.length ? lists(c.L) : '') + (c.b ? bars(c) : '') + (c.st ? steps(c.st) : '') + (c.c ? ten(c.c) : '') +
        '<section class="gv-learn"><h2>For the exam</h2><dl>' + c.t.map(t => '<div><dt>' + esc(t[0]) + '</dt><dd>' + N.rich(t[1]) + '</dd></div>').join('') + '</dl><h3>Test yourself</h3>' + c.q.map(q => '<details><summary>' + esc(q[0]) + '</summary><p>' + N.rich(q[1]) + '</p></details>').join('') + '</section>' + go +
        '<section><h2>Sources</h2><ol class="srcs gv-srcs">' + [...D.no.keys()].map(i => '<li><a href="' + esc(D.src[i][1]) + '">' + esc(D.src[i][0]) + '</a></li>').join('') + '</ol></section>';
    });
  };
})();
