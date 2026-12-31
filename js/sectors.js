/* The industries and sectors of the economy: one page that shows them all (#sectors) and an article for each (#sector-oil).
   The texts are written in work/txt/sectors0.txt to sectors2.txt and turned into data/sectors.json by work/sectors.py;
   the names alone stand in world.json (sect, sectg), so that menus and the search have them at once. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc;
  const data = () => N.extra('sectors.json'), all = () => N.world.sect, group = i => N.world.sectg.find(g => g[0] === i);
  const word = g => g[N.kids() ? 2 : 1];
  /** a line that starts with a plus is the heading of a part */
  const tell = list => list.map(s => (s[0] === '+' ? '<h2>' + esc(s.slice(1)) + '</h2>' : '<p>' + N.rich(s) + '</p>')).join('');
  const later = (el, f) => data().then(D => { if (el.isConnected) f(D); }).catch(() => { if (el.isConnected) el.innerHTML = '<p>This part did not load. <button type="button" class="btn" data-anew>Try again</button></p>'; });
  const anew = el => el.addEventListener('click', e => { if (e.target.closest('[data-anew]')) N.redraw(); });

  /* ---------- the picture: what each part gives to the whole ---------- */
  function chart(D, kids) {
    const B = D.top.bar, rest = 100 - B.reduce((a, b) => a + b[3], 0), most = Math.max(rest, B[0][3]);
    const row = (b, v, name, go, n) => '<li' + (go ? '' : ' class="rest"') + '>' + (go ? '<a href="#sector-' + go + '">' : '<span class="sc-row">') + '<b>' + esc(name) + '</b><span class="sc-lane"><i style="width:' + (v / most * 100).toFixed(2) + '%"></i></span><em class="num">' + (kids ? Math.round(v) : v.toFixed(1)) + '%</em>' + (n && !kids ? '<small class="num">N' + n.toFixed(1) + ' trillion</small>' : '') + (go ? '</a>' : '</span>') + '</li>';
    return '<figure class="sc-chart"><figcaption><h2>' + (kids ? 'The biggest parts of the economy' : 'The ten largest sectors in 2025') + '</h2><p class="soft">' + (kids ? 'Of every 100 naira earned in Nigeria, this many come from each part. Press one to read about it.' : 'Share of everything that was produced in the year (the gross domestic product, or GDP). Press a bar to read about it.') + '</p></figcaption><ol>' +
      B.map(b => row(b, b[3], b[kids ? 2 : 1], b[0], b[4])).join('') + row(0, rest, kids ? 'Everything else' : 'All other sectors, oil among them', '', 0) + '</ol>' +
      (kids ? '' : '<p class="soft small">Source: <a href="' + esc(D.src[0][1]) + '">' + esc(D.src[0][0]) + '</a></p>') + '</figure>';
  }
  /* oil twice: a small part of what is made, and nearly all of what is sold abroad */
  const riddle = (D, kids) => '<figure class="sc-chart sc-two"><figcaption><h2>' + (kids ? 'The riddle of oil' : 'Small at home, everything abroad') + '</h2><p class="soft">' + (kids ? 'Oil is only a small part of what Nigerians make. But nearly everything Nigeria sells to other countries is oil and petrol.' : 'Oil in the third quarter of 2026. The second bar includes the fuel that the refinery sold abroad.') + '</p></figcaption><ol>' +
    [['Of what the country makes', 3.53], ['Of what it sells abroad', 90.24]].map(x => '<li><span class="sc-row"><b>' + x[0] + '</b><span class="sc-lane"><i style="width:' + x[1] + '%"></i></span><em class="num">' + (kids ? Math.round(x[1]) : x[1].toFixed(1)) + '%</em></span></li>').join('') + '</ol><p class="soft small"><a href="#sector-oil">' + (kids ? 'Read about oil' : 'Read the article on oil') + '</a></p></figure>';

  N.pages.sectors = function (el) {
    const kids = N.kids();
    el.innerHTML = '<div class="wrap page sc"><h1>Industries and sectors</h1><div class="sc-top"><p>' + (kids ? 'How do people in Nigeria earn their money?' : 'How Nigeria earns its living.') + '</p></div>' +
      '<div class="sc-pics"></div>' +
      N.world.sectg.map(g => '<section class="sc-group"><h2>' + word(g) + '</h2>' + (kids ? '' : '<p class="soft">' + g[3] + '</p>') + '<ul class="sj-list">' + all().filter(x => x[1] === g[0]).map(x => '<li><a href="#sector-' + x[0] + '"><span><b>' + esc(x[2]) + '</b>' + (kids ? '' : '<small>' + esc(x[3]) + '</small>') + '</span></a></li>').join('') + '</ul></section>').join('') +
      (kids ? '' : '<section class="sc-note"><h2>How far the numbers can be trusted</h2><p>The office counted the whole economy anew in July 2025. It took 2019 as its new measure and looked for small businesses that no list had held. Shares from before that day cannot be compared with those from after it. Where a page has only an older number, it says so.</p><p>About 93% of working people have no contract, so much of every number is an estimate. The office works under the government whose success it measures, and it has more than once been late with figures that were not pleasant.</p></section>') + '</div>';
    const top = N.$('.sc-top', el), pics = N.$('.sc-pics', el); anew(pics);
    later(pics, function (D) { top.innerHTML = tell(D.top[kids ? 'k' : 's']); pics.innerHTML = chart(D, kids) + riddle(D, kids); });
  };

  N.pages.sector = function (el, id) {
    const x = all().find(s => s[0] === id), kids = N.kids(); if (!x) return N.pages.lost(el, 'sector-' + id);
    const g = group(x[1]), near = all().filter(s => s[1] === x[1] && s !== x);
    el.innerHTML = '<div class="wrap page sc"><p class="crumb"><a href="#sectors">Industries and sectors</a></p><h1>' + esc(x[2]) + '</h1>' + (kids ? '' : '<p class="sc-lead">' + esc(x[3]) + '</p>') +
      '<div class="art sc-art"><div class="sc-main"><div class="story"><p>One moment…</p></div></div><aside class="side sc-side"></aside></div>' +
      '<nav class="sj-more" aria-label="Other sectors"><h2>' + word(g) + '</h2><ul class="chips">' + near.map(s => '<li><a href="#sector-' + s[0] + '">' + esc(s[2]) + '</a></li>').join('') + '<li><a href="#sectors">All sectors</a></li></ul></nav></div>';
    const main = N.$('.sc-main', el), side = N.$('.sc-side', el); anew(main);
    later(main, function (D) {
      const c = D.sec.find(s => s.i === id), part = (k, n) => (c[k] ? '<p class="crit-a"><b>' + n + '</b> ' + N.rich(c[k]) + '</p>' : '');
      const go = '<section class="sc-go"><h2>' + (kids ? 'Look further' : 'Read on') + '</h2><ul class="chips">' + c.r.filter(r => !kids || !/^case-/.test(r[0])).map(r => '<li><a href="#' + r[0] + '">' + esc(r[1]) + '</a></li>').join('') + '</ul></section>';
      main.innerHTML = '<div class="story">' + tell(kids ? c.k : c.s) + '</div>' +
        (kids ? '' : '<section class="sc-crit"><h2>What critics say, and the answer</h2>' + part('c', 'Critics') + part('a', 'The answer') + part('q', 'Not certain') + '</section>') + go +
        (kids ? '' : '<section><h2>Sources</h2><ul class="srcs">' + c.x.map(i => '<li><a href="' + esc(D.src[i][1]) + '">' + esc(D.src[i][0]) + '</a></li>').join('') + '</ul></section>');
      N.pictures(main, 'sector-' + id);
      side.innerHTML = (kids ? '' : '<section><h2>In numbers</h2><dl class="sc-facts">' + c.f.map(f => '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>').join('') + '</dl></section>') +
        (c.d.length ? '<section><h2>' + (kids ? 'When it happened' : 'Dates') + '</h2><ol class="sc-dates">' + c.d.map(d => '<li><b class="num">' + esc(d[0]) + '</b> <span>' + esc(d[1]) + '</span></li>').join('') + '</ol></section>' : '');
    });
  };
})();
