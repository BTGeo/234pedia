/* Sharing. A button under the title of each page gives a link for WhatsApp, X or any other place. A chat cannot see what stands after the # of an address,
   so the link leads to a small page of its own in the folder read/ of the web site (made by work/github/github.py), which shows the title and the
   picture of this page and then opens it. Nothing is sent anywhere until the reader presses one of the links. */
(function () {
  'use strict';
  const N = window.Nigeriana, main = document.getElementById('main'), home = document.querySelector('link[rel="canonical"]'), SITE = home ? home.href : 'https://btgeo.github.io/234pedia/';
  let here = '', kind = '';
  const own = x => N.byId[x] || N.govs[x] || N.places[x] || N.asms[x];
  /** the small page that stands for an address. A search, a day, a year on the map or an event in a chapter has none of its own: it takes the one of its section, with the full address behind the # */
  const door = N.shareDoor = function (raw) {
    let m;
    if (/^(home|notebook)$/.test(raw)) return '';
    if ((m = /^(h-.+?)--/.exec(raw))) return m[1];
    if ((m = /^(day|states|find|peoples|languages|casenet|game-pairs)-/.exec(raw))) return m[1];
    if (/^b-/.test(raw)) return 'borders';
    if ((m = /^born-(\d{4})$/.exec(raw))) return +m[1] >= 1914 && m[1] <= N.today.slice(0, 4) ? raw : 'born';
    if ((m = /^star-(.+)$/.exec(raw))) { return own(m[1]) || /^(gov-|st-|era-|t-\d{4})/.test(m[1]) ? 'galaxy' : raw; }
    if ((m = /^(election-\d{4})-/.exec(raw))) return m[1];
    if ((m = /^atlas-(.+)$/.exec(raw))) { const w = m[1].replace(/-(1?\d)$/, ''); return N.atlasMaps.concat(N.atlasFigures).some(x => x[0] === w) ? 'atlas-' + w : 'atlas'; }
    return raw;
  };
  N.shareLink = raw => { const d = door(raw); return SITE + (d ? 'read/' + encodeURIComponent(d) + '.html' + (d === raw ? '' : '#' + raw) : ''); };
  /** what the page is called; one entry of a long list has its own name */
  function title() {
    const id = here.slice(kind.length + 1), of = { case: N.world.cases, coup: N.world.coups, paper: N.world.npe, j: Object.values(N.world.journ).flat() }[kind], x = of && of.find(c => c.i === id), h = N.$('h1', main);
    return (x ? (kind === 'paper' ? '“' + x.t + '”, ' + N.fmt(x.d) : x.t) : h.textContent.replace(/\s+/g, ' ').trim()) + ', +234pedia';
  }
  const ICON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 15V3.500M7.500 7.500 12 3l4.500 4.500M5 12v8.500h14V12" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function place() {
    N.$$('.sh', main).forEach(x => x.remove());
    const h = N.$('h1', main); if (!h || !door(here) || kind === 'lost') return;
    let at = N.$('.hy-when', main) || h; const p = at.nextElementSibling;
    if (at === h && p && (p.matches('.sj-wait') || (p.tagName === 'P' && !p.matches('.wait')))) at = p;
    /* where the map or the list has to stand high in the window, the button stands beside the title */
    const side = /^(states|borders|b|day)$/.test(kind); if (side) at = h;
    at.insertAdjacentHTML(side ? 'beforebegin' : 'afterend', '<div class="sh' + (side ? ' side' : '') + '"><button type="button" class="btn lite sh-go" aria-expanded="false">' + ICON + '<span>Share</span></button><div class="sh-box" hidden></div></div>');
  }
  function fill(box) {
    const link = N.shareLink(here), t = title(), a = (href, text) => '<a class="btn" target="_blank" rel="noopener" href="' + N.esc(href) + '">' + text + '</a>';
    box.innerHTML = a('https://wa.me/?text=' + encodeURIComponent(t + '\n' + link), 'WhatsApp') + (N.kids() ? '' : a('https://x.com/intent/post?text=' + encodeURIComponent(t) + '&url=' + encodeURIComponent(link), 'X')) +
      '<button type="button" class="btn sh-copy">Copy link</button>' + (navigator.share ? '<button type="button" class="btn sh-more">Other apps</button>' : '');
  }
  main.addEventListener('click', function (e) {
    const b = e.target.closest('.sh button'); if (!b) return;
    if (b.matches('.sh-go')) { const box = b.nextElementSibling, on = box.hidden; if (on) fill(box); box.hidden = !on; b.setAttribute('aria-expanded', on); }
    else if (b.matches('.sh-copy')) N.copy(N.shareLink(here), 'Link copied');
    /* a reader who closes the list of apps has not met an error */
    else navigator.share({ title: title(), url: N.shareLink(here) }).catch(x => { if (x.name !== 'AbortError') N.copy(N.shareLink(here), 'Link copied'); });
  });
  main.addEventListener('keydown', function (e) { const s = e.key === 'Escape' && e.target.closest('.sh'); if (s) { const b = N.$('.sh-go', s); if (b.getAttribute('aria-expanded') === 'true') { b.click(); b.focus(); } } });
  /** called for every page that is drawn, like N.voice.page */
  N.share = { page(raw, page) { here = raw; kind = page; place(); }, moved(raw) { here = raw; const b = N.$('.sh-box', main); if (b && !b.hidden) fill(b); } };
})();
