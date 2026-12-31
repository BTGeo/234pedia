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
