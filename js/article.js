/* The pictures in the articles. data/pictures.json holds them: f = the pictures, at = which picture stands on which page and where.
   To save files, up to three pictures share one file (i), one above the other; x, y, w, h say where in it a picture lies, W how wide the file is. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc, pc = n => (n * 100).toFixed(3) + '%';
  const maker = f => N.photoBy({ a: f.a, f: f.f, l: f.l, u: f.u });
  /** the picture itself, cut out of the file that it shares with others */
  const cut = f => '<span class="pic-cut" style="aspect-ratio:' + f.w + '/' + f.h + '"><img src="' + N.photo({ i: f.i }, true) + '" alt="' + esc(f.t) + '" loading="lazy" decoding="async" style="width:' + pc(f.W / f.w) + ';left:-' + pc((f.x || 0) / f.w) + ';top:-' + pc((f.y || 0) / f.h) + '"></span>';
  const one = f => '<figure class="pic' + (f.h > f.w * 1.05 ? ' tall' : '') + '"' + (f.w < 560 && f.h <= f.w * 1.05 ? ' style="max-width:' + Math.round(f.w * 1.2) + 'px"' : '') + '>' + cut(f) + '<figcaption>' + N.rich(N.kids() ? f.k : f.c) + ' <small>' + (f.z || 'Photo') + ': ' + maker(f) + '</small></figcaption></figure>';
  const group = l => '<div class="pics' + (l.length > 1 ? ' more' : '') + '">' + l.map(one).join('') + '</div>';
  /** puts the pictures of a page in their places: under paragraph n of the text, or under event n of a chapter ('e3').
      Where that place does not exist, as on some Kids pages, the picture goes under the text. */
  N.pictures = function (box, key) {
    N.extra('pictures.json').then(function (D) {
      const list = D.at[key], story = N.$('.story', box);
      if (!list || !story || !box.isConnected || N.$('.pics', box)) return;
      const all = Array.from(story.children), to = new Map();
      list.forEach(function (x) {
        if (x[2] && N.kids()) return;                              /* a third value: Standard only */
        const li = String(x[1])[0] === 'e' ? N.$('#hy-' + x[1], box) : null;
        const spot = li ? N.$('h3', li).parentNode : all[Math.min(+x[1] || 99, all.length) - 1];
        if (!spot) return;
        if (!to.has(spot)) to.set(spot, []);
        to.get(spot).push(D.f[x[0]]);
      });
      to.forEach(function (l, spot) {
        /* under the words of an event, before its notes and sources */
        const words = spot.parentNode === story ? spot : N.$$(':scope > p:not([class])', spot).pop() || N.$('h3', spot);
        words.insertAdjacentHTML('afterend', group(l));
      });
    }).catch(() => 0);
  };
  /** who made each picture, for the page About */
  N.pictureCredits = D => D.f.map(f => '<li>' + esc(f.t) + ': ' + maker(f) + '</li>').join('');
})();

/* The page of one person, the comparison of two people, and the notebook. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc;
  const notes = () => (N.store.notes = N.store.notes || {});
  const CLS = { B: 'b', C: 'c', M: 'm' };

  /** the years that a set of offices covers, and where a bar sits on them */
  function axis(terms) {
    const known = terms.filter(t => t.A || t.B);
    if (!known.length) return null;
    let a = Math.floor(Math.min(...known.map(t => t.A || t.B))), b = Math.ceil(Math.max(...known.map(t => t.B || t.A)));
    if (b - a < 8) { const more = (8 - (b - a)) / 2; a -= Math.ceil(more); b += Math.floor(more); }
    b = Math.min(b, new Date().getFullYear() + 1);
    const bar = t => { const x = t.A || t.B, y = t.B || t.A; return 'left:' + ((x - a) / (b - a) * 100).toFixed(2) + '%;width:' + (Math.max(0.004, (y - x) / (b - a)) * 100).toFixed(2) + '%'; };
    return { a, b, bar };
  }
  function yearsInOffice(p) {
    const spans = p.t.filter(t => t.A && t.B).map(t => [t.A, t.B]).sort((x, y) => x[0] - y[0]);
    let sum = 0, end = 0;
    spans.forEach(([a, b]) => { if (b > end) { sum += b - Math.max(a, end); end = b; } });
    return sum;
  }
  N.yearsInOffice = yearsInOffice;
  /** "8 years", or "at least 9 months" when a term has no start or no end date */
  const timeInOffice = p => { const y = yearsInOffice(p); return y ? (p.t.some(t => !t.A || !t.B) ? 'at least ' : '') + N.length(y) : ''; };

  function post(p, t, ax) {
    const a = N.around(t), page = N.officePage(t), who = x => '<a href="#p-' + x.p + '">' + esc(N.byId[x.p].n.replace(/ \(.*\)/, '')) + '</a>';
    const span = N.span(t.a, t.b, true), len = t.A && t.B && !t.d ? N.length(t.B - t.A) : '';
    const meta = [(t.d === 'e' ? 'About ' : '') + span, t.b === 'now' && len ? len + ' so far' : len, t.y && t.y !== 'Military' ? (N.partyNames[t.y] ? '<abbr title="' + esc(N.partyNames[t.y]) + '">' + esc(t.y) + '</abbr>' : esc(t.y)) : ''].filter(Boolean);
    const gov = (t.g || []).map(g => '<a href="#g-' + g + '">' + esc(N.govs[g].t) + '</a>').concat((t.q || []).map(q => '<a href="#a-' + q + '">' + esc(N.asms[q].t) + '</a>'));
    const flags = [N.diedInOffice(p, t) ? 'Died in office' : '', t.k ? esc(t.k[0].toUpperCase() + t.k.slice(1)) : '', t.z ? 'The lists run on after the date of death; the term is ended at the death here' : ''].filter(Boolean);
    return '<li><b>' + (page ? '<a href="#' + page + '">' + esc(t.l) + '</a>' : esc(t.l)) + '</b><div class="meta">' + meta.map(m => '<span>' + m + '</span>').join('') + N.sure(t.v, 'office', t.vn) + '</div>' +
      (ax && (t.A || t.B) ? '<div class="bar" aria-hidden="true"><i class="' + CLS[N.kindOfTerm(t)] + '" style="' + ax.bar(t) + '"></i></div>' : '') +
      (gov.length ? '<div class="meta"><span>' + gov.join(', ') + '</span></div>' : '') +
      (a.before || a.after ? '<div class="chain"><span>' + (a.before ? 'Before: ' + who(a.before) : '') + '</span><span>' + (a.after ? 'After: ' + who(a.after) : '') + '</span></div>' : '') +
      (flags.length ? '<p class="flag soft">' + flags.join('. ') + '.</p>' : '') + '</li>';
  }

  N.pages.p = function (el, id) {
    const p = N.byId[id];
    if (!p) return N.pages.lost(el, id);
    const kids = N.kids(), name = p.n.replace(/ \(.*\)/, ''), h = N.headline(p), ax = axis(p.t);
    const states = [...new Set(p.t.map(t => t.s).filter(Boolean))].map(s => N.places[s]).filter(Boolean);
    const party = [...new Set(p.t.flatMap(t => (t.y || '').replace(/ from [A-Z][a-z]+ \d+/, '').split(/, (?:later )?/)).filter(y => y && y !== 'Military'))];
    const age = p.b && !p.d ? N.age(p.b, 'now') : null, atDeath = N.age(p.b, p.d);
    const facts = [
      ['Born', p.b && N.fmt(p.b) + (age && age < 100 ? ' (age ' + age + ')' : '') + ' ' + N.sureDay(p, 'b')], ['Birthplace', p.bp && esc(p.bp)],
      ['Died', p.d && N.fmt(p.d) + (atDeath ? ' (age ' + atDeath + ')' : '') + (p.dp ? ', ' + esc(p.dp) : '') + ' ' + N.sureDay(p, 'd')],
      [(p.ed || []).length > 1 ? 'Schools' : 'School', (p.ed || []).map(esc).join('<br>')], ['Work', p.jb && esc(p.jb.join(', '))],
      [party.length > 1 ? 'Parties' : 'Party', party.map(y => (N.partyNames[y] ? esc(N.partyNames[y]) + ' (' + esc(y) + ')' : esc(y))).join('<br>')],
      [states.length > 1 ? 'States' : 'State', states.map(s => '<a href="#s-' + s.i + '">' + esc(s.n) + '</a>').join(', ')],
      ['In office', timeInOffice(p) && timeInOffice(p) + (p.t.length > 1 ? ' in all' : '')]
    ].filter(x => x[1]);
    const sure = N.surety(p), mates = N.colleagues(p), school = (p.ed || []).map(s => [s, N.schoolmates(p, s)]).filter(x => x[1].length).sort((a, b) => a[1].length - b[1].length)[0], town = N.neighbours(p);
    const events = N.world.events.filter(e => (e.p || []).includes(id)), saved = () => (N.store.saved || []).includes(id);
    const src = [...new Set(p.t.flatMap(t => t.x || []))];
    el.innerHTML = `
<article class="wrap page">
  <p class="crumb"><a href="#people">People</a>${states[0] ? ', <a href="#s-' + states[0].i + '">' + esc(states[0].n) + '</a>' : ''}</p>
  <header class="art-head">${N.face(p, true)}<div><h1>${esc(name)}</h1><p class="role">${esc(N.role(p))}</p></div></header>
  <div class="art"><div>
    <div class="story" lang="en"></div>
    <div class="tools">
      <button type="button" class="btn save" aria-pressed="${saved()}">${saved() ? 'In your notebook' : 'Save to notebook'}</button>
      <button type="button" class="btn cmp">Compare</button>
      <a class="btn" href="#star-${id}">See in the galaxy</a>
    </div>
    ${p.t.length ? '<h2>' + (kids ? 'Jobs in government' : 'Offices held') + '</h2><ol class="posts">' + p.t.map(t => post(p, t, ax)).join('') + '</ol>' + (ax ? '<div class="axis num" aria-hidden="true"><span>' + ax.a + '</span><span>' + ax.b + '</span></div>' + N.colours(p.t.filter(t => t.A || t.B).map(N.kindOfTerm), 'Who ruled:') : '') : ''}
    ${mates.length ? '<h2>' + (kids ? 'Worked with' : 'Served alongside') + '</h2>' + N.chips(mates.slice(0, kids ? 6 : 14)) : ''}
    ${school ? '<h2>Also at ' + esc(N.school(school[0])) + '</h2>' + N.chips(school[1].slice(0, 10)) : ''}
    ${town.length ? '<h2>Also born in ' + esc(p.bp) + '</h2>' + N.chips(town.slice(0, 10)) : ''}
    ${N.stoodIn(id, kids)}
    ${N.casesFor(id)}
    ${N.papersFor(id)}
    ${events.length ? '<h2>In the timeline</h2><ul>' + events.map(e => '<li>' + N.fmt(e.d) + ': <a href="#timeline" data-ev="' + e.d + '">' + esc(e.t) + '</a></li>').join('') + '</ul>' : ''}
    ${N.told.person(id).length ? '<h2>' + (kids ? 'In the story from 1914 to 1970' : 'In the history from 1914 to the Biafran war') + '</h2>' + N.told.chips(N.told.person(id)) : ''}
    ${kids ? '' : '<h2>Sources</h2><ol class="srcs">' + src.map(i => '<li><a href="' + esc(N.sources ? N.sources[i][1] : '') + '" data-src="' + i + '">Source ' + (i + 1) + '</a></li>').join('') + (p.w ? '<li><a href="https://en.wikipedia.org/wiki/' + encodeURIComponent(p.w.replace(/ /g, '_')) + '">Wikipedia: ' + esc(p.w) + '</a> (life facts, with <a href="https://www.wikidata.org/">Wikidata</a>)</li>' : '') + '</ol>'}
    ${kids ? '' : '<h2>Cite this entry</h2><p class="cite">“' + esc(name) + '.” <i>+234pedia encyclopedia</i>, first edition, December 2026. Read on ' + N.fmt(N.today) + '.</p><button type="button" class="btn lite copy">Copy the citation</button>'}
  </div>
  <aside class="side">
    <section><h2>Facts</h2><dl class="facts">${facts.map(f => '<dt>' + f[0] + '</dt><dd>' + f[1] + '</dd>').join('')}</dl></section>
    ${kids ? '' : '<section class="sure"><b>' + sure.label + '</b><p>' + esc(sure.line) + '</p>' + sure.notes.map(n => '<p>' + esc(n) + '</p>').join('') + '<p><a href="#sure">What the marks mean</a></p>' + (p.w ? '' : '<p>No Wikipedia page was found for this person, ' + (p.b || p.bp ? 'so the life facts come from the other sources named here.' : 'so the life facts are missing.') + '</p>') + '</section>'}
    ${states.length ? '<section><h2>On the map</h2><div class="map mini"></div></section>' : ''}
    ${kids ? '' : '<section><h2>About this office</h2><p>' + esc(N.explain(h.t)) + '</p></section>'}
    ${p.ph ? '<section class="small soft photo-by"></section>' : ''}
  </aside></div>
</article>`;
    const $ = s => N.$(s, el), story = $('.story');
    if (p.ph) N.extra('photos.json').then(a => { if (story.isConnected) $('.photo-by').innerHTML = 'Photo: ' + N.photoBy(a[id]) + ' Cut and made smaller to fit the page.' + (a[id].n ? ' The file itself does not name the person, so the name rests on the Wikipedia page that shows this photo.' : ''); }).catch(() => {});
    function write(s) {
      if (kids) {
        const fun = s && s.f ? s.f : N.funFact(p);
        story.innerHTML = N.paras(s ? [s.k] : [N.kidsEntry(p).join(' ')]);
        if (fun) story.insertAdjacentHTML('afterend', '<div class="fun"><h2>Did you know?</h2><p>' + N.rich(fun) + '</p></div>');
      } else {
        story.innerHTML = N.paras(s ? s.s : N.shortEntry(p));
        if (s && s.f) story.insertAdjacentHTML('afterend', '<div class="fun"><h2>Did you know?</h2><p>' + N.rich(s.f) + '</p></div>');
        if (!s) story.insertAdjacentHTML('afterend', '<p class="soft small">Short entry, put together from the facts on this page. A longer biography has not been written yet.</p>');
      }
      N.pictures(el, 'p-' + id);
    }
    if (p.x) N.extra('stories.json').then(a => { if (story.isConnected) write(a.find(x => x.i === id)); }).catch(() => write(null)); else write(null);
    if (!kids) N.extra('sources.json').then(function (S) { N.sources = S; N.$$('[data-src]', el).forEach(a => { const s = S[+a.dataset.src]; a.textContent = s[0]; a.href = s[1]; }); }).catch(() => 0);
    if (states.length) N.map($('.map'), states.map(s => s.i));
    $('.save').addEventListener('click', function () {
      const all = N.store.saved = N.store.saved || [], at = all.indexOf(id);
      if (at < 0) all.push(id); else all.splice(at, 1);
      N.keep(); this.setAttribute('aria-pressed', saved()); this.textContent = saved() ? 'In your notebook' : 'Save to notebook';
      N.say(saved() ? 'Saved to your notebook' : 'Taken out of your notebook');
    });
    $('.cmp').addEventListener('click', () => { const c = N.state.compare || []; N.state.compare = c[0] && c[0] !== id && !c[1] ? [c[0], id] : [id, mates[0] ? mates[0].i : '']; N.go('compare'); });
    N.$$('[data-ev]', el).forEach(a => a.addEventListener('click', () => { N.state.event = a.dataset.ev; }));
    if ($('.copy')) $('.copy').addEventListener('click', () => N.copy('“' + name + '.” +234pedia encyclopedia, first edition, December 2026. Read on ' + N.fmt(N.today) + '.', 'Citation copied'));
  };

  /* ---------- two people side by side ---------- */
  N.pages.compare = function (el) {
    const st = N.state.compare = N.state.compare && N.state.compare[0] ? N.state.compare : ['nnamdi-azikiwe', 'obafemi-awolowo'];
    const [a, b] = st.map(i => N.byId[i]);
    el.innerHTML = '<div class="wrap page"><h1>Compare two people</h1><p>Type a name to change either side.</p><div class="cmp-heads">' + [a, b].map((p, i) => '<div>' + (p ? N.face(p, true) : '') + '<form class="find" style="margin:0 0 12px" autocomplete="off"><label class="vh" for="cmp' + i + '">' + (i ? 'Second' : 'First') + ' person</label><input id="cmp' + i + '" type="search" placeholder="' + (p ? 'Change' : 'Choose') + '" style="border:1px solid var(--soft)" role="combobox" aria-expanded="false" aria-controls="cmpl' + i + '"><div class="hits" id="cmpl' + i + '" role="listbox" hidden></div></form>' + (p ? '<h2><a href="#p-' + p.i + '">' + esc(p.n.replace(/ \(.*\)/, '')) + '</a></h2><p>' + esc(N.role(p)) + '</p>' : '') + '</div>').join('') + '</div><div class="body"></div></div>';
    [0, 1].forEach(function (i) {
      const input = N.$('#cmp' + i, el), box = N.$('#cmpl' + i, el);
      const choose = p => { st[i] = p.i; N.redraw(); };
      let list = [];
      input.addEventListener('input', function () {
        list = N.search(input.value).filter(x => x.p).slice(0, 7);
        box.innerHTML = list.map((x, k) => '<a class="hit" role="option" href="#compare" data-n="' + k + '">' + N.face(x.p) + '<span><b>' + N.nice(x.p) + '</b><small>' + esc(x.s) + '</small></span></a>').join('') || '<p>No one by that name.</p>';
        box.hidden = !input.value.trim(); input.setAttribute('aria-expanded', !box.hidden); N.faces(box);
      });
      box.addEventListener('click', e => { const h = e.target.closest('.hit'); if (h) { e.preventDefault(); choose(list[+h.dataset.n].p); } });
      N.sent(input.form, () => { if (list[0]) choose(list[0].p); });
    });
    if (!a || !b) return;
    const ax = axis(a.t.concat(b.t)), both = N.$('.body', el);
    const lanes = p => '<h3 style="margin-top:18px">' + esc(p.n.replace(/ \(.*\)/, '')) + '</h3><div class="lane" role="img" aria-label="' + esc(p.t.map(t => t.l + ' ' + N.span(t.a, t.b)).join('; ')) + '">' + p.t.filter(t => t.A || t.B).map(t => '<i class="' + CLS[N.kindOfTerm(t)] + '" title="' + esc(t.l + ', ' + N.span(t.a, t.b)) + '" style="' + ax.bar(t) + '"></i>').join('') + '</div>';
    const rows = [['Born', p => (p.b ? N.fmt(p.b) : 'not known')], ['Birthplace', p => esc(p.bp || 'not known')], ['Died', p => (p.d ? N.fmt(p.d) : p.b && N.age(p.b, 'now') < 100 ? 'no date of death on record' : 'not known')], ['Schools', p => (p.ed || []).map(esc).join('<br>') || 'not known'], ['Work', p => esc((p.jb || []).join(', ')) || 'not known'],
      ['Offices', p => p.t.map(t => esc(t.l) + ' <span class="soft">' + N.span(t.a, t.b) + '</span>').join('<br>')], ['Time in office', p => timeInOffice(p) || 'not known'], ['Parties', p => esc([...new Set(p.t.map(t => t.y).filter(y => y && y !== 'Military'))].join(', ')) || 'none on record']];
    const common = [], link = (i, t) => '<a href="#' + i + '">' + esc(t) + '</a>';
    a.t.forEach(x => b.t.forEach(function (y) {
      if (N.post(x) === N.post(y) && !common.some(c => c.k === N.post(x))) common.push({ k: N.post(x), h: 'Both held the same post: ' + esc(x.l) + (x.l === y.l ? '' : ' and ' + esc(y.l)) + '.' });
      if (/^(cjn|jsc)$/.test(x.o) && /^(cjn|jsc)$/.test(y.o) && N.overlap(x, y) > 0.03 && !common.some(c => c.k === 'court')) common.push({ k: 'court', h: 'They sat together on the ' + link('o-supreme-court', 'Supreme Court') + '.' });
      (x.g || []).filter(g => (y.g || []).includes(g) && N.overlap(x, y) > 0.03).forEach(g => { if (!common.some(c => c.k === g)) common.push({ k: g, h: 'They sat together in the ' + link('g-' + g, N.govs[g].t) + '.' }); });
      (x.q || []).filter(q => (y.q || []).includes(q) && N.overlap(x, y) > 0.03).forEach(q => { if (!common.some(c => c.k === 'q' + q)) common.push({ k: 'q' + q, h: 'They sat together in the Senate: ' + link('a-' + q, N.asms[q].t) + '.' }); });
    }));
    (a.ed || []).filter(s => (b.ed || []).includes(s)).forEach(s => common.push({ h: 'Both studied at ' + esc(N.school(s)) + '.' }));
    if (a.bp && a.bp === b.bp) common.push({ h: 'Both were born in ' + esc(a.bp) + '.' });
    both.innerHTML = (ax ? lanes(a) + lanes(b) + '<div class="axis num"><span>' + ax.a + '</span><span>' + ax.b + '</span></div>' + N.colours(a.t.concat(b.t).filter(t => t.A || t.B).map(N.kindOfTerm), 'Who ruled:') : '') + '<h2 style="margin:34px 0 8px">In common</h2>' + (common.length ? '<ul>' + common.map(c => '<li>' + c.h + '</li>').join('') + '</ul>' : '<p>Nothing in the data links these two directly.</p>') +
      '<h2 style="margin:34px 0 8px">Side by side</h2><table class="tbl"><thead><tr><th><span class="vh">Fact</span></th><th>' + esc(a.n) + '</th><th>' + esc(b.n) + '</th></tr></thead><tbody>' + rows.map(r => '<tr><th scope="row">' + r[0] + '</th><td>' + r[1](a) + '</td><td>' + r[1](b) + '</td></tr>').join('') + '</tbody></table>';
  };

  /* ---------- the notebook ---------- */
  N.pages.notebook = function (el) {
    const saved = (N.store.saved || []).map(i => N.byId[i]).filter(Boolean);
    el.innerHTML = '<div class="wrap page"><h1>My notebook</h1>' + (saved.length
      ? '<p>Your notebook stays on this device. It is not sent anywhere, and clearing the browser clears it too.</p><p><button type="button" class="btn all">Copy all my notes</button></p><ul class="posts notes">' + saved.map(p => '<li><b><a href="#p-' + p.i + '">' + esc(p.n) + '</a></b><p class="soft" style="margin:2px 0 8px">' + esc(N.role(p)) + '</p><label class="vh" for="n-' + p.i + '">Notes on ' + esc(p.n) + '</label><textarea id="n-' + p.i + '" data-i="' + p.i + '" placeholder="Write a note">' + esc(notes()[p.i] || '') + '</textarea><p style="margin:8px 0 0"><button type="button" class="btn lite" data-out="' + p.i + '">Take out</button></p></li>').join('') + '</ul>'
      : '<p>Nothing is saved yet. Open a person and press “Save to notebook”. You can then write notes here, for homework or for yourself.</p><p><a class="btn main" href="#people">Find someone</a></p>') + '</div>';
    el.firstChild.addEventListener('input', e => { if (e.target.dataset.i) { notes()[e.target.dataset.i] = e.target.value; N.keep(); } });
    el.firstChild.addEventListener('click', function (e) {
      if (e.target.dataset.out) { N.store.saved = N.store.saved.filter(i => i !== e.target.dataset.out); N.keep(); N.redraw(); }
      if (e.target.closest('.all')) N.copy(saved.map(p => p.n + ' (' + N.role(p) + ')\n' + (notes()[p.i] || 'No note')).join('\n\n'), 'Notes copied');
    });
  };
})();
