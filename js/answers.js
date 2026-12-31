/* Answers to questions, worked out from the facts that the encyclopedia holds: who was in an office on a day, who came before and
   after, when somebody was born, what the capital of a state is. A question gets an answer only when every word of it is understood;
   for all others the page of results shows what the texts say. Nothing is guessed: a gap in the lists is called a gap, and where the
   sources differ the answer says so. */
(function () {
  'use strict';
  const N = window.Nigeriana, F = N.find, norm = F.norm, num = N.num, FREE = num('1960-10-01');
  const nm = p => p.n.replace(/ \(.*\)/, ''), link = p => '[[p-' + p.i + '|' + nm(p) + ']]', cap = s => s[0].toUpperCase() + s.slice(1), uniq = a => [...new Set(a)];
  const at = s => (s.i === 'fct' ? 'Abuja' : s.n), full = s => (s.i === 'fct' ? 'Abuja' : s.n + (s.state ? ' State' : '')), place = s => '[[s-' + s.i + '|' + full(s) + ']]';
  const many = (n, one, more) => (n === 1 ? 'one ' + one : (n < 11 ? N.word(n) : N.commas(n)) + ' ' + (more || one + 's'));

  /* ---------- dates in a question ---------- */
  const MONTH = {}; 'january february march april may june july august september october november december'.split(' ').forEach((m, i) => { MONTH[m] = MONTH[m.slice(0, 3)] = i + 1; }); MONTH.sept = 9;
  const two = n => String(n).padStart(2, '0'), MN = '(' + Object.keys(MONTH).sort((a, b) => b.length - a.length).join('|') + ')', D = '(\\d{1,2})(?:st|nd|rd|th)?', Y = '(1[89]\\d\\d|20\\d\\d)', TENS = 'twenties thirties forties fifties sixties seventies eighties nineties'.split(' ');
  const TIMES = [
    [' at independence ', '1960-10-01', '1960-10-01', 'at independence'], [' before independence ', '1914-01-01', '1960-10-01', 'before independence'], [' (?:after|since) independence ', '1960-10-01', 'now', 'since independence'],
    [' (?:in |during |under )?(?:the )?first republic ', '1960-10-01', '1966-01-15', 'in the First Republic'], [' (?:in |during |under )?(?:the )?second republic ', '1979-10-01', '1983-12-31', 'in the Second Republic'], [' (?:in |during |under )?(?:the )?third republic ', '1992-01-02', '1993-11-17', 'in the Third Republic'], [' (?:in |during |under )?(?:the )?fourth republic ', '1999-05-29', 'now', 'in the Fourth Republic'],
    [' (?:in|during) (?:the )?(?:nigerian |nigeria )?(?:civil|biafran|biafra) war ', '1967-07-06', '1970-01-15', 'during the civil war'], [' (?:in|during|under) (?:the )?(?:colonial (?:times|era|rule|period|days)|british (?:rule|times)) ', '1914-01-01', '1960-10-01', 'under British rule']
  ].map(x => [new RegExp(x[0])].concat(x.slice(1)));
  /** takes the date out of a question. k: day, month, year, span, md (a day without a year) or now; a, b: its bounds as decimal years; say: the date in words */
  function dated(s) {
    let t = null;
    const take = (re, fn) => { if (!t) s = s.replace(typeof re === 'string' ? new RegExp(re) : re, (...m) => { const r = fn(m); if (!r) return m[0]; t = r; return ' @ '; }); };
    const day = (y, m, d) => { if (m < 1 || m > 12 || d < 1 || d > 31) return null; const x = y + '-' + two(m) + '-' + two(d); return { k: 'day', d: x, a: num(x), b: num(x), say: 'on ' + N.fmt(x) }; };
    const span = (a, b, say) => ({ k: 'span', a, b, say: say || 'between ' + a + ' and ' + (b - 1) });
    take(' (?:on )?(?:the )?' + D + ' (?:day )?(?:of )?' + MN + ' ' + Y + ' ', m => day(m[3], MONTH[m[2]], +m[1]));
    take(' (?:on )?' + MN + ' ' + D + ' ' + Y + ' ', m => day(m[3], MONTH[m[1]], +m[2]));
    take(' (?:on )?' + Y + ' (\\d{1,2}) (\\d{1,2}) ', m => day(m[1], +m[2], +m[3]));
    take(' (?:on )?(\\d{1,2}) (\\d{1,2}) ' + Y + ' ', m => (+m[2] > 12 ? day(m[3], +m[1], +m[2]) : day(m[3], +m[2], +m[1])));
    take(' (?:from |between |in |during )?' + Y + ' (?:to |and |until |till |through )?' + Y + ' ', m => (+m[2] > +m[1] ? span(+m[1], +m[2] + 1) : null));
    take(' (?:from |between |in |during )?' + Y + ' (\\d\\d) ', m => { const b = +(m[1].slice(0, 2) + m[2]); return b > +m[1] ? span(+m[1], b + 1) : null; });
    take(' (?:in |during |by )?' + MN + ' ' + Y + ' ', m => { const M = MONTH[m[1]], x = m[2] + '-' + two(M); return { k: 'month', d: x, a: num(x + '-01'), b: M === 12 ? +m[2] + 1 : num(m[2] + '-' + two(M + 1) + '-01'), say: 'in ' + N.fmt(x) }; });
    const ten = (y, w) => { const a = y + (/late/.test(w) ? 5 : /mid/.test(w) ? 3 : 0), b = y + (/early/.test(w) ? 5 : /mid/.test(w) ? 7 : 10); return span(a, b, 'in the ' + (w || '') + y + 's'); };
    take(' (?:in |during )?(?:the )?(early |late |mid )?((?:1[89]|20)\\d0)s ', m => ten(+m[2], m[1]));
    take(' (?:in |during )?(?:the )?(early |late |mid )?([2-9]0)s ', m => ten(1900 + +m[2], m[1]));
    take(' (?:in |during )?(?:the )?(early |late |mid )?(' + TENS.join('|') + ') ', m => ten(1920 + 10 * TENS.indexOf(m[2]), m[1]));
    const md = (m, d) => (d < 1 || d > 31 ? null : { k: 'md', d: two(m) + '-' + two(d), say: 'on ' + d + ' ' + N.fmt('2000-' + two(m)).replace(/ \d+$/, '') });
    take(' (?:on )?(?:the )?' + D + ' (?:of )?' + MN + ' ', m => md(MONTH[m[2]], +m[1]));
    take(' (?:on )?' + MN + ' ' + D + ' ', m => md(MONTH[m[1]], +m[2]));
    take(' (before |after |since |until |till )?(?:in |during |for |of |the |year |by )*' + Y + ' ', function (m) {
      const y = +m[2], w = (m[1] || '').trim();
      return w === 'before' || w === 'until' || w === 'till' ? { ...span(1914, y, w + ' ' + y), k: 'before' } : w === 'after' ? span(y + 1, num('now'), 'after ' + y) : w === 'since' ? span(y, num('now'), 'since ' + y) : { k: 'year', d: String(y), a: y, b: y + 1, say: 'in ' + y };
    });
    TIMES.forEach(x => take(x[0], () => (x[1] === x[2] ? day(...x[1].split('-').map(Number)) : span(num(x[1]), num(x[2]), x[3]))));
    take(/ (?:right now|at the moment|at present|currently|current|now|today|todays|presently|present|incumbent|sitting|nowadays|these days|this year|this day) /, () => ({ k: 'now', a: num('now'), b: num('now'), say: 'today' }));
    return { s, t };
  }

  /* ---------- words in a question ---------- */
  /* these say nothing by themselves; "the president of the senate" and "senate president" are the same here */
  const DROP = new Set('the a an of in for at on and to'.split(' ')), FILL = new Set('is are was were be been being am do does did done has have had can could would will shall should may might must you i me my we our us it its he she him her his hers they them their please tell show give find know about that this these those there here ever really exactly actually also only just some any with to by from as than then or person people someone somebody anyone man men get got'.split(' '));
  const squeeze = s => s.split(' ').filter(w => w && !DROP.has(w)).join(' ');
  /* what is asked, and the ways in which readers put it */
  const ASK = {
    who: 'who|whom|whose|who all|names|name|which person', what: 'what|which|whats', list: 'list|all|every|each|full list|complete list', when: 'when|what year|which year|what date|which date|what day|which day|what month|date|dates|year', where: 'where|whereabouts', why: 'why', how: 'how',
    long: 'how long|how many years|how many days|how many months|length|duration', many: 'how many|number|total number|count|how much', old: 'how old|age|old', no: 'not|never|no|without',
    born: 'born|birthday|birthdays|births|birth|birthplace|place birth|date birth|birthdate|birth date|dob|hail|hails|come from|comes from|birth place', died: 'die|died|dies|death|dead|date death|passed away|pass away|killed|assassinated|murdered|assassination|hanged|executed|deaths|casualties|death toll', alive: 'alive|still alive|living|still living|still',
    school: 'school|schools|university|universities|college|study|studied|educated|education|attend|attended|go school|went school|alma mater|schooling', party: 'party|parties|political party|political parties|member party', job: 'profession|occupation|job|work|worked|career', offices: 'office|offices|position|positions|post|posts|offices held|positions held|role|roles',
    become: 'become|became|take office|took office|take over|took over|come power|came power|sworn|sworn in|elected|appointed|start|started|begin|began|begun|take power|took power|seize power|seized power|starting|beginning|start date|get power|got power', leave: 'leave office|left office|step down|stepped down|leave|left|end|ended|ending|finish|finished|stop|stopped|lose power|lost power|removed|overthrown|ousted|toppled|resign|resigned|leave power|left power|end date|over',
    serve: 'serve|served|serving|hold|held|power|office|spend|spent|lasted|stay|stayed|rule|ruled|lead|led|govern|governed|reign|reigned|run|ran|tenure|term|hold office|held office|stay power|stayed power|rule nigeria|ruled nigeria|lead nigeria|led nigeria|govern nigeria|governed nigeria|time office|years office|years power',
    after: 'after|successor|came after|next|come after|comes after|successors|directly after|right after|ruled after|immediately after', before: 'before|predecessor|came before|come before|comes before|previous|prior|directly before|right before|ruled before|immediately before|former|past', succeed: 'succeed|succeeded|replace|replaced|follow|followed|take over from|took over from|taken over from', precede: 'precede|preceded', sucby: 'succeeded by|replaced by|followed by', preby: 'preceded by',
    under: 'under|during|government|administration|regime|cabinet|presidency|reign|era|rule|when|while', first: 'first|1st|earliest|very first|pioneer', last: 'last|latest|final|most recent', woman: 'woman|women|female|females|lady|ladies|womens',
    young: 'youngest', oldest: 'oldest', longest: 'longest|longest serving|longest served|longest reigning|longest ruling', shortest: 'shortest|shortest serving|briefest',
    capital: 'capital|capital city|state capital|capitals|seat government|headquarters', made: 'introduced|introduce|launched|opened|created|create|creation|formed|founded|form|found|established|made|carved|carved out|come into being|came into being|come into existence|came into existence|exist|date creation|year creation|founding|formation|set up|start|started|founder', states: 'states|state', zone: 'zone|geopolitical zone|geo political zone|geopolitical region|region|geopolitical zones|zones|regions',
    lga: 'lga|lgas|local government|local governments|local government area|local government areas|local councils|area councils', town: 'largest town|biggest town|largest city|biggest city|main city|main town', part: 'part|belong|belonged|belong to|old name|formerly|formerly part|originally', most: 'most', least: 'least|fewest',
    happened: 'happened|happen|events|event|occurred|took place|going on|happening|history|happenings|historical events|important events|main events|big events', mean: 'mean|means|meaning|definition|define|stand|stands|stand for|stands for|full meaning|full form|full name|abbreviation|explain|acronym', compare: 'compare|versus|vs|difference between|comparison|differences between|compared to|or', link: 'connected|connection|connections|linked|link|links|related|relation|relationship|connected to|relations|connection between|relationship between|relation between|link between|knew|know each other|met', between: 'between',
    critics: 'critic|critics|criticise|criticised|criticize|criticized|criticism|criticisms|opposed|oppose|spoke against|speak against|against|opponents|opposition|protested|protests|protest', tribe: 'tribe|tribes|ethnic group|ethnic groups|peoples|ethnicity|ethnicities|ethnic|indigenous people|indigenous peoples|natives', lang: 'language|languages|speak|speaks|spoken|speaking|tongue|language family|mother tongue|languages spoken', live: 'live|lives|living|home|homeland|located|location|situated|lies|based|found', kin: 'related languages|relatives|close relatives|branch|branches|sub groups|subgroups|clans',
    coup: 'coup|coups|military coup|military coups|coup detat|coups detat|military takeover|military takeovers|putsch|coup attempt|coup attempts|coup plot|coup plots|failed coup|failed coups|attempted coup|attempted coups|successful coup|successful coups|plots',
    topple: 'overthrow|overthrew|overthrown|oust|ousted|oust from|topple|toppled|remove|removed|depose|deposed|sacked|kicked out|removed from power|coup against|led coup against|removed from office|end government|ended government', led: 'led|lead|leader|leaders|behind|plotted|planned|organised|organized|carried out|responsible|staged|planner|planners|plotters|ringleader|did|executed',
    power: 'how come power|how came power|how get power|how become president|how became president|how take power|how took power|how get into power|how come into power|how become head state|how became head state|how become leader', seats: 'seats|seat|members|member', win: 'win|won|winner|winners|won election|win election', vote: 'election|elections|presidential election|presidential elections|general election|general elections|vote', ng: 'nigeria|nigerian|nigerias|indigenous|indigenous nigerian|country|nation|federal republic nigeria|federal|nigerians|naija'
  };
  /* offices. many: the plural; y: only officers, or only those who were elected */
  const OFFICE = [
    ['president', 'president|president nigeria|nigerian president|nigeria president|executive president|president federal republic nigeria|civilian president|elected president|president country', 'presidents|presidents nigeria|nigerian presidents|nigeria presidents|civilian presidents|elected presidents'],
    ['state', 'head state|head state nigeria|nigerian head state|nigeria head state|head government|head country', 'heads state|heads state nigeria|nigerian heads state|heads government'], ['military', 'military head state|military ruler|military president|military leader|military dictator|military head state nigeria|military ruler nigeria', 'military heads state|military rulers|military leaders|military dictators|military heads state nigeria|military rulers nigeria'],
    ['leader', 'leader|leader nigeria|nigerian leader|ruler|ruler nigeria|nigerian ruler|charge|charge nigeria|led nigeria|ruled nigeria|governed nigeria|ran nigeria|ruling nigeria|leading nigeria|leads nigeria|rules nigeria|power|ruled|led|commander chief|charge country|led country|ruled country|leader country|governs nigeria', 'leaders|leaders nigeria|nigerian leaders|rulers|rulers nigeria|nigerian rulers|leaders country'],
    ['pm', 'prime minister|prime minister nigeria|nigerian prime minister', 'prime ministers|prime ministers nigeria'], ['gg', 'governor general|governor general nigeria', 'governors general|governor generals|governors general nigeria|governor generals nigeria'], ['colgov', 'governor nigeria|colonial governor|british governor|colonial governor nigeria|british governor nigeria|british governor general|colonial governor general', 'governors nigeria|colonial governors|british governors|colonial governors nigeria|british governors nigeria'],
    ['vice', 'vice president|vice president nigeria|nigerian vice president|vp|deputy president|number two|second command|chief general staff|chief staff supreme headquarters|deputy', 'vice presidents|vice presidents nigeria|vps|nigerian vice presidents'], ['senpres', 'senate president|president senate|nigerian senate president', 'senate presidents|presidents senate'], ['speaker', 'speaker|speaker house|speaker house representatives|house speaker|speaker house reps|speaker reps', 'speakers|speakers house|speakers house representatives|house speakers'],
    ['cds', 'chief defence staff|cds|defence chief|chief defence|head armed forces|chairman joint chiefs staff|top soldier|head military', 'chiefs defence staff|defence chiefs|chiefs defence'], ['army', 'chief army staff|head army|army chief|coas|general officer commanding|goc|head nigerian army|chief nigerian army|commander army|leader army|chief army', 'chiefs army staff|heads army|army chiefs|chiefs army|heads nigerian army'],
    ['navy', 'chief naval staff|head navy|navy chief|naval chief|chief navy|head nigerian navy|chief nigerian navy', 'chiefs naval staff|heads navy|navy chiefs|naval chiefs'], ['air', 'chief air staff|head air force|air force chief|chief air force|head nigerian air force', 'chiefs air staff|heads air force|air force chiefs'],
    ['police', 'inspector general|inspector general police|igp|ig|ig police|head police|police chief|chief police|head nigeria police|head nigerian police|police boss|inspector general nigeria police', 'inspectors general|inspectors general police|inspector generals|inspector generals police|igps|heads police|police chiefs'],
    ['cos', 'chief staff|chief staff president|president chief staff|presidents chief staff|chief staff nigeria|chief staff presidency', 'chiefs staff|chiefs staff president'], ['sgf', 'secretary government|secretary government federation|secretary federal government|sgf|secretary government nigeria', 'secretaries government|secretaries government federation|sgfs'], ['nsa', 'national security adviser|national security advisor|nsa|security adviser|security advisor|security adviser president|national security adviser nigeria', 'national security advisers|national security advisors|security advisers|nsas'], ['hos', 'head service|head civil service|head civil service federation|head service federation|head federal civil service', 'heads service|heads civil service|heads civil service federation'], ['cjn', 'chief justice|chief justice nigeria|cjn|chief justice federation|head judiciary|head judges|head supreme court|nigerian chief justice', 'chief justices|chief justices nigeria|cjns|nigerian chief justices'], ['jsc', 'justice supreme court|supreme court justice|supreme court judge|judge supreme court|jsc', 'justices supreme court|supreme court justices|supreme court judges|judges supreme court'], ['pca', 'president court appeal|president appeal court|court appeal president|appeal court president|head court appeal|pca', 'presidents court appeal|presidents appeal court|court appeal presidents'], ['fhc', 'chief judge federal high court|head federal high court|president federal high court|federal high court chief judge', 'chief judges federal high court|heads federal high court'], ['nic', 'president national industrial court|president industrial court|head national industrial court|head industrial court|national industrial court president', 'presidents national industrial court|presidents industrial court'], ['regmin', 'regional minister|minister region', 'regional ministers|ministers regions|ministers region'],
    ['depsen', 'deputy senate president|deputy president senate', 'deputy senate presidents'], ['depspk', 'deputy speaker|deputy speaker house|deputy speaker house representatives', 'deputy speakers'], ['premier', 'premier|regional premier', 'premiers|regional premiers'],
    ['gov', 'governor|state governor|governs|governed|executive governor', 'governors|state governors'], ['gov', 'military governor|military administrator|administrator|milad', 'military governors|military administrators|administrators|milads', 'M'], ['gov', 'civilian governor|elected governor|democratic governor|democratically elected governor|civilian elected governor', 'civilian governors|elected governors|democratic governors', 'C'],
    ['depgov', 'deputy governor|state deputy governor', 'deputy governors'], ['min', 'minister|ministry|commissioner|federal commissioner|minister charge', 'ministers|ministries|commissioners'], ['minst', 'minister state|junior minister', 'ministers state|junior ministers'],
    ['sen', 'senator|senator representing|represents senate|representing senate', 'senators|senators representing|senate members|members senate|senate'], ['rep', 'member house|member house representatives|member house reps|house member|rep|representative|lawmaker|house representatives|house reps|represents house|represents|represents house representatives|represents house reps|member representing', 'members house|members house representatives|members house reps|house members|reps|representatives|lawmakers|members representing']
  ];
  /* ministries by other names than those of the lists */
  const MINISTRY = { 'foreign|external affairs|foreign ministry': 'Foreign Affairs', 'interior|home affairs|internal': 'Internal Affairs', 'defense|war': 'Defence', 'oil|petroleum resources|oil gas|gas': 'Petroleum', 'agric|farming|food': 'Agriculture', 'fct|abuja|capital territory|federal capital': 'Federal Capital Territory', 'labor|employment|labour employment|labour productivity': 'Labour', 'telecommunications|communication|digital economy|post|communications technology': 'Communications', 'sport': 'Sports', 'mining|mines': 'Solid Minerals', 'planning|economic planning': 'National Planning', 'transportation|railways': 'Transport', 'electricity|energy': 'Power', 'commerce industry|industry': 'Commerce and Industries', 'police': 'Police Affairs', 'women|womens affairs': 'Women Affairs', 'tourism culture': 'Culture and Tourism', 'technology|science': 'Science and Technology', 'land|lands': 'Lands and Natural Resources', 'economy': 'Finance', 'water': 'Water Resources', 'environmental': 'Environment', 'information culture': 'Information', 'youth development': 'Youth', 'trade investment|industry trade investment|industry trade': 'Trade and Investment' };
  /* times with a name of their own */
  const ERA = [
    { n: 'The civil war', w: 'civil war|nigerian civil war|biafran war|biafra war|nigeria biafra war|nigerian biafran war|nigeria biafran war|nigeria civil war|war biafra|war', a: '1967-07-06', b: '1970-01-15', go: 'e-1967-1970', s: 'Fighting began on 6 July 1967. On 15 January 1970 Biafra gave up.' },
    { n: 'British rule', w: 'colonial rule|british rule|colonialism|colonial era', a: '1914-01-01', b: '1960-10-01', go: 'e-1914-1960', s: 'Britain ruled Nigeria as one country from 1 January 1914 to 1 October 1960. Parts of it had been under British rule since 1861.' },
    { n: 'The First Republic', w: 'first republic', a: '1963-10-01', b: '1966-01-15', go: 'e-1960-1966', s: 'Nigeria became a republic on 1 October 1963. The coup of 15 January 1966 ended it. Many books count the years from independence in 1960 as part of it.' },
    { n: 'The Second Republic', w: 'second republic', a: '1979-10-01', b: '1983-12-31', go: 'g-shagari', s: 'It began when Shehu Shagari became President, and the army ended it.' },
    { n: 'The Fourth Republic', w: 'fourth republic', a: '1999-05-29', b: 'now', go: 'e-1999-2010', s: 'It began when Olusegun Obasanjo took over from the army.' }
  ];
  const COMMON = new Set('mark duke king young good bank first north south east west central state war oil peter paul george bala musa sani ali isa john james yusuf ibrahim abubakar usman umar aliyu sule garba idris hassan adamu abdullahi shehu bello lawal rice price long court general major chief white black green brown church stone rose hill wood park day may june august march bill grant power public trust'.split(' '));

  /* ---------- the dictionary of names ---------- */
  /* It is made in pieces, like the index: at each yield the work may stop, so that the page can answer its reader. */
  let ready = null, readyFor = -1, making = null, makingFor = -1;
  const known = () => (N.graphNow() ? 1 : 0) + (N.nat ? 2 : 0) + (N.kids() ? 4 : 0) + (F.full() ? 8 : 0);
  function make(until) {
    const now = known(); if (ready && readyFor === now) return true;
    if (!making || makingFor !== now) { making = entries(); makingFor = now; }
    for (;;) { const x = making.next(); if (x.done) { ready = x.value; readyFor = now; making = null; return true; } if (until && performance.now() > until) return false; }
  }
  const names = () => { make(); return ready; };
  function* entries() {
    const book = new Map(); let n = 0;
    const put = (text, t, v, more) => { const k = squeeze(norm(text)); if (!k) return; const l = book.get(k) || []; if (!l.length) book.set(k, l); l.push(Object.assign({ t, v }, more)); };
    OFFICE.forEach(o => { o[1].split('|').forEach(w => put(w, 'O', { k: o[0], y: o[3] || '' })); o[2].split('|').forEach(w => put(w, 'O', { k: o[0], y: o[3] || '', many: true })); });
    ['attorney general', 'attorney general federation', 'attorney general minister justice'].forEach(w => put(w, 'O', { k: 'min', m: ['Justice (Attorney General)', 'Justice'] }));
    Object.entries(ASK).forEach(([k, w]) => w.split('|').forEach(x => put(x, k)));
    /* people: the whole name, other names, a name without its middle part, and the family name when it points to one person above all */
    const who = new Map(), say = (text, p, w) => { const k = squeeze(norm(text)); if (k.length < 3) return; const l = who.get(k) || []; if (!l.length) who.set(k, l); const old = l.find(x => x.p === p); if (old) old.w = Math.max(old.w, w); else l.push({ p, w }); };
    const add = function (n, p, al) {
      const w = squeeze(norm(n)).split(' '); say(n, p, 4); al.split(',').forEach(a => { if (a.trim()) say(a, p, norm(a).includes(' ') || a.trim() === a.trim().toUpperCase() ? 3.5 : 3); });
      if (w.length > 2) { say(w[0] + ' ' + w[w.length - 1], p, 3); for (let i = 1; i < w.length - 1; i++) { say(w.slice(i).join(' '), p, 2.5); say(w[0] + ' ' + w[i], p, 2); } }
      if (w.length > 1 && w[w.length - 1].length > 3) say(w[w.length - 1], p, 1);
    };
    for (const p of N.people) { if (++n % 100 === 0) yield; add(nm(p), { n: nm(p), p, b: p.b, d: p.d, b2: p.b2, d2: p.d2, bp: p.bp, dp: p.dp, go: 'p-' + p.i, r: p.r }, F.also(p)); }
    yield;
    const G = N.graphNow();
    if (G) G.cats[N.catAt.person].filter(n => n.own).forEach(function (n) { const two = String(n.w).split('..'); add(n.n, { n: n.n, star: n, b: two[0], d: two[1] || '', go: 'star-' + n.i, r: 6 - Math.min(3, n.d / 6) }, n.own.al || ''); });
    for (const [k, l] of who) {
      if (++n % 400 === 0) yield;
      l.sort((a, b) => b.w - a.w || a.p.r - b.p.r);
      const x = l[0], y = l[1], one = !k.includes(' ');
      if (one && x.w < 2 && COMMON.has(k)) continue;
      if (one && x.w < 2 && x.p.r > 6 && l.length > 1) continue;
      if (y && y.w === x.w && x.w < 4 && !(x.p.r === 0 ? y.p.r >= 2 : y.p.r - x.p.r >= 3)) continue;
      put(k, 'P', x.p, { w: x.w, alike: l.length > 1 && x.w === y.w });
    }
    yield;
    N.world.states.forEach(function (s) {
      if (s.i === 'fct') ['abuja', 'fct', 'federal capital territory', 'fct abuja'].forEach(w => put(w, 'S', s)); else { put(s.n, 'S', s); put(s.n + ' state', 'S', s); }
      s.lg.forEach(l => { const k = squeeze(norm(l)), was = (book.get(k) || []).find(x => x.t === 'L'); if (was) was.v.push([s, l]); else put(l, 'L', [[s, l]]); });
      if (s.i !== 'fct') { put(s.c, 'C', [s, 'capital']); if (s.big !== s.c) put(s.big, 'C', [s, 'big']); }
    });
    const OLD = { 'northern-region': 'northern nigeria|north', 'western-region': 'western nigeria|west', 'eastern-region': 'eastern nigeria|east', 'mid-western-region': 'midwestern region|midwest region|midwest|mid west|midwestern nigeria', 'southern-cameroons': 'southern cameroon', 'bendel-state': 'bendel', 'gongola-state': 'gongola', 'mid-western-state': 'midwestern state', 'benue-plateau-state': 'benue plateau', 'east-central-state': 'east central', 'south-eastern-state': 'southeastern state', 'north-eastern-state': 'northeastern state', 'north-western-state': 'northwestern state' };
    N.world.former.forEach(s => { put(s.n, 'S', s); (OLD[s.i] || '').split('|').forEach(w => w && put(w, 'S', s)); });
    uniq(N.world.states.map(s => s.z)).forEach(z => [z, z.replace(' ', ''), z + ' zone', z + ' region', z + ' geopolitical zone', z.replace(' ', '') + ' zone'].forEach(w => put(w, 'Z', z)));
    yield;
    /* ministries, whole and by their parts: "power" finds Power, Mines and Power, and Power and Steel */
    const M = {}; uniq(N.terms.map(t => t.m).filter(Boolean)).forEach(function (m) { const p = [m].concat(m.replace(/[()]/g, ',').split(/,| and /)).map(x => squeeze(norm(x))).filter(x => x.length > 3); uniq(p).forEach((k, i) => { (M[k] = M[k] || []).push([i ? 1 : 0, m]); }); });
    Object.keys(M).forEach(k => put(k, 'M', M[k].sort((a, b) => a[0] - b[0]).map(x => x[1])));
    Object.entries(MINISTRY).forEach(([k, m]) => k.split('|').forEach(w => { const l = M[squeeze(norm(m))]; if (!M[squeeze(norm(w))] || w === 'mines') put(w, 'M', l ? l.map(x => x[1]) : [m]); }));
    Object.entries(N.partyNames).forEach(([y, n]) => { if (y !== 'Accord') put(y, 'Y', y); put(n, 'Y', y); });
    N.world.words.forEach(w => { put(w.w, 'W', w); if (w.w === 'Local government area') put('lga', 'W', w); }); ERA.forEach(e => e.w.split('|').forEach(w => put(w, 'E', e)));
    Object.keys(N.posts).filter(k => /^sen:/.test(k)).forEach(k => { const j = k.slice(4); put(j, 'D', j); put(j.replace(/,.*/, ''), 'D', j); put(j + ' senatorial district', 'D', j); });
    yield;
    /* events with a name: the timeline first, then the coups and the history */
    const V = new Map(); F.index().pages.filter(p => p.day && !/^step-/.test(p.id)).sort((a, b) => 'tch'.indexOf(a.id[0]) - 'tch'.indexOf(b.id[0])).forEach(p => p.names.forEach(n => { const k = squeeze(n); if (k.length > 3 && !V.has(k) && !(/^h-.*--\d+$/.test(p.id) && k.split(' ').length < 3 && !/ .* /.test(n))) V.set(k, p); }));
    V.forEach((p, k) => { const old = book.get(k); if (!old || !old.some(x => /^[PSOE]$/.test(x.t))) put(k, 'V', p); });
    yield;
    if (N.nat) N.nat.p.forEach(p => put(p.n.replace(/ \(.*\)/, ''), 'G', p));
    yield;
    if (N.nat) N.nat.p.forEach(p => { const m = /^(.+?) \((.+)\)$/.exec(p.n), l = m ? [m[1], m[2]] : [p.n]; l.concat(p.o || [], p.a || []).forEach((w, i) => { if (norm(w).length > 2 && !(book.get(squeeze(norm(w))) || []).some(x => x.t === 'G' && (i >= l.length || x.v === p))) put(w, 'G', p); }); });
    if (G) G.all.filter(n => n.own && n.c !== N.catAt.person).forEach(n => uniq([n.n].concat((n.own.al || '').split(',')).flatMap(w => (/['’]s\b/.test(w) ? [w, w.replace(/['’]s\b/g, ''), w.replace(/['’]s\b/g, 's')] : [w]))).forEach(w => w.trim().length > 1 && !(book.get(squeeze(norm(w))) || []).some(x => x.t === 'X' && x.v === n) && put(w, 'X', n)));
    return book;
  }
  /* which reading of a word is tried first when it has several */
  const FIRST = ['P', 'O', 'S', 'E', 'M', 'Z'], LAST = ['G', 'L', 'C', 'D', 'W', 'Y', 'X', 'V'], order = x => (FIRST.includes(x.t) ? FIRST.indexOf(x.t) : LAST.includes(x.t) ? 50 + LAST.indexOf(x.t) : 20);

  /** a question as a list of things and words that the encyclopedia knows, in every way in which it can be read */
  function read(text) {
    /* "who's" is "who is", and "Buhari's" is Buhari */
    const plain = ' ' + norm(String(text).replace(/[’‘`´]/g, "'").replace(/\b(who|what|when|where|how)'?s\b/gi, '$1 is').replace(/n't\b/gi, ' not').replace(/'s\b/gi, '').replace(/s'(?=\s|$)/gi, 's')) + ' ';
    const said = plain.replace(/ (?:tried|attempted|wanted|planned|plotted) to (?=(?:overthrow|topple|oust|remove|depose) )/, ' ').replace(/ (?:which|what) (?:schools?|university|college) (?:did|does|has) (.+?) (?:go to|go|went to|attend|attended|gone to) $/, ' where did $1 school ').replace(/ critics (?:say|said|think|thought|write|wrote) (?:about |of |on )?/, ' critics ').replace(/^ who (?:has |have )?died (?:while )?in (?:office|power) $/, ' which leaders died in office ');
    const { s, t } = dated(/happened|born|died|who was|who is/.test(plain) ? said : said.replace(/ (june 12|12 june|june 12th|12th june)(?= (?!\d{4}))/, ' abiola election')), B = names(), w = squeeze(s).split(' ').filter(Boolean), toks = [];
    for (let i = 0; i < w.length;) {
      if (w[i] === '@') { toks.push([{ t: 'T', v: t }]); i++; continue; }
      let n = Math.min(7, w.length - i), hit = null;
      for (; n > 0; n--) { const k = w.slice(i, i + n); if (k.includes('@')) continue; hit = B.get(k.join(' ')) || (n === 1 && w[i].length > 4 && /s$/.test(w[i]) && (B.get(w[i].slice(0, -1)) || []).filter(x => x.t === 'P')) || null; if (hit && hit.length) break; hit = null; }
      /* "leader of Nigeria Democratic Congress": the longer name wins over "leader of Nigeria" */
      for (let j = i + 1; hit && j < i + n; j++) for (let m = Math.min(7, w.length - j); m > n; m--) if (j + m > i + n && B.has(w.slice(j, j + m).join(' ')) && (B.has(w.slice(i, j).join(' ')) || (j === i + 1 && /^(leads?|led|leading|rules?|ruled|runs?|ran|heads?|headed|governed)$/.test(w[i])))) { n = j - i; hit = B.get(w.slice(i, j).join(' ')) || null; break; }
      if (hit) { const l = hit.slice().sort((a, b) => order(a) - order(b)).map(x => Object.assign({ w: w.slice(i, i + n).join(' '), alt: hit.map(y => y.t) }, x)); if (n === 1 && FILL.has(w[i]) && !(w[i] === 'can' && i && i === w.length - 1)) l.push(null); toks.push(l); i += n; } else { if (!FILL.has(w[i])) toks.push([{ t: '?', w: w[i] }]); i++; }
    }
    let ways = [[]];
    toks.forEach(l => { ways = ways.flatMap(x => l.map(r => (r ? x.concat(r) : x))).slice(0, 96); });
    const raw = plain.trim();
    return ways.map(function (list) {
      /* "President Buhari" is a person, not a question about an office */
      const x = list.filter((r, i) => !(r.t === 'O' && !r.v.many && list[i + 1] && list[i + 1].t === 'P' && new RegExp('\\b' + r.w + ' ' + list[i + 1].w + '\\b').test(squeeze(raw)) && list.filter(y => y.t === 'P' || y.t === 'O').length === 2 && !/^(who|what|which|was|is|did|when)\b.*\b(under|during)\b/.test(raw)));
      const twice = x.findIndex((r, i) => r.t === 'O' && x.findIndex(y => y.t === 'O' && y.v.k === r.v.k) < i); if (twice > 0) x.splice(twice, 1);
      const Q = { list: x, types: x.map(r => r.t), sig: x.map(r => r.t).join(' '), raw, when: t, yes: /^(was|is|did|were|has|are|does|had) /.test(raw), an: /^what (is|are|was|were) (a|an) /.test(raw) };
      Q.has = k => Q.types.includes(k); Q.get = k => { const r = x.find(y => y.t === k); return r && r.v; }; Q.all = k => x.filter(y => y.t === k).map(y => y.v); Q.alt = (k, other) => x.some(y => y.t === k && y.alt && y.alt.includes(other));
      return Q;
    });
  }
  /** true when all of need are there and nothing but them and may. Words such as "who", "what" and "Nigeria" are always welcome */
  const fits = (Q, need, may) => { const n = need.split(' '), m = (may || '').split(' ').concat('who', 'what', 'list', 'ng'); return n.every(k => Q.has(k)) && Q.types.every(k => n.includes(k) || m.includes(k)); };

  /* ---------- offices ---------- */
  const LEAD = /^(head|colgov)$/;
  /** the terms of an office in their order, with the page that lists them and a name for the office */
  function posts(Q) {
    const O = Q.get('O'), S = Q.get('S'), M = O.m || Q.get('M'), L = N.offices.leaders.t, by = l => l.slice().sort((x, y) => (x.A || x.B || 9999) - (y.A || y.B || 9999));
    const one = (list, n, go, more) => Object.assign({ list, n, go, k: O.k }, more), office = (id, n) => one(N.offices[id].t, n, 'o-' + id);
    if (S && !/^(gov|depgov|premier|sen|min|rep|regmin)$/.test(O.k) && !(O.k === 'leader')) return null;
    switch (O.k) {
      case 'leader': if (S) return S.state && S.i !== 'fct' ? one(N.posts['gov:' + S.i] || [], 'Governor of ' + full(S), 's-' + S.i, { s: S }) : null; return one(N.rulers().map(r => r.t), 'Leader of Nigeria', 'o-leaders');
      case 'state': return one(N.rulers().map(r => r.t).filter(t => t.o === 'head'), 'Head of state', 'o-leaders');
      case 'military': return one(L.filter(t => t.o === 'head' && t.y === 'Military'), 'Military ruler of Nigeria', 'o-leaders');
      case 'president': return one(L.filter(t => /^(President of Nigeria|Military President)$/.test(t.l)), 'President of Nigeria', 'o-leaders');
      case 'pm': return one(L.filter(t => /Prime Minister/.test(t.l)), 'Prime Minister of Nigeria', 'o-leaders');
      case 'gg': return one(L.filter(t => /Governor-General/.test(t.l)), 'Governor-General of Nigeria', 'o-leaders');
      case 'colgov': return one(L.filter(t => t.o === 'colgov'), 'Governor sent by Britain', 'o-leaders');
      case 'vice': return office('vice', 'Vice President, or second in command under the army'); case 'senpres': return office('senate-president', 'President of the Senate'); case 'speaker': return office('speaker', 'Speaker of the House of Representatives');
      case 'cds': case 'army': case 'navy': case 'air': case 'police': return office(N.chiefs.find(c => c[0] === O.k)[1], { cds: 'Chief of Defence Staff', army: 'Head of the army', navy: 'Head of the navy', air: 'Head of the air force', police: 'Inspector-General of Police' }[O.k]);
      case 'cos': case 'sgf': case 'nsa': case 'hos': case 'cjn': case 'jsc': case 'pca': case 'fhc': case 'nic': { const c = N.benches.find(x => x[0] === O.k); const l = N.offices[c[1]].t; if (O.k !== 'jsc') return one(l, c[3], 'o-' + c[1]); return /\b(are|current|now|today)\b/.test(Q.raw) && !Q.when ? one(l.filter(t => t.b === 'now'), c[3], 'o-' + c[1], { sitting: true }) : one(l, c[3], 'o-' + c[1], { wide: true }); }
      case 'regmin': return S && S.state ? null : one(by(N.terms.filter(t => t.o === 'regmin' && (!S || t.s === S.i))), 'Minister of ' + (S ? 'the ' + S.n : 'a region'), S ? 's-' + S.i : 'o-regional-ministers', { s: S, wide: !(S && O.many) });
      case 'depsen': return office('deputy-senate-president', 'Deputy President of the Senate'); case 'depspk': return office('deputy-speaker', 'Deputy Speaker of the House of Representatives');
      case 'premier': if (!S) return one(by(N.terms.filter(t => t.o === 'premier')), 'Premier of a region', 'e-1960-1966', { wide: true }); return S.state ? null : one(N.posts['premier:' + S.i] || [], 'Premier of the ' + S.n, 's-' + S.i, { s: S });
      case 'gov': {
        if (S && S.i === 'fct') return one(N.offices['federal-capital-territory'].t.filter(t => t.o === 'min'), 'Minister of the Federal Capital Territory', 'o-federal-capital-territory', { s: S, note: 'Abuja has no governor. The President names a minister to run it.' });
        let l = S ? (N.posts['gov:' + S.i] || []).concat(S.state ? [] : N.posts['regov:' + S.i] || []) : by(N.terms.filter(t => t.o === 'gov'));
        if (O.y) l = l.filter(t => (O.y === 'M' ? t.y === 'Military' : t.y !== 'Military' && !/^(Acting|Administrator|Sole)/.test(t.l)));
        return one(by(l), (O.y === 'M' ? 'Military governor' : O.y === 'C' ? 'Elected governor' : 'Governor') + (S ? ' of ' + (S.state ? '' : 'the ') + full(S) : ' of a state'), S ? 's-' + S.i : 'people', { s: S, wide: !S });
      }
      case 'depgov': return one(S ? N.posts['depgov:' + S.i] || [] : by(N.terms.filter(t => t.o === 'depgov')), 'Deputy Governor' + (S ? ' of ' + full(S) : ' of a state'), S ? 's-' + S.i : 'people', { s: S, wide: !S });
      case 'min': case 'minst': {
        const m = S && S.i === 'fct' && !M ? ['Federal Capital Territory'] : M && M[0] === 'Justice' && O.k === 'min' ? ['Justice (Attorney General)', 'Justice'] : M; if (S && !S.state && O.k === 'min') { const own = by(N.terms.filter(t => t.o === 'regmin' && t.s === S.i && (!m || m.some(x => t.m.includes(x.replace(/ \(.*/, '')) || x.includes(t.m))))); return own.length ? one(own, 'Minister of ' + (m ? own[0].m + ' of ' : '') + 'the ' + S.n, 's-' + S.i, { s: S, wide: !m && !O.many }) : null; } if (S && S.i !== 'fct') return null;
        if (!m) return one(by(N.terms.filter(t => t.o === O.k)), O.k === 'min' ? 'Minister' : 'Minister of state', 'governments', { wide: true });
        const all = m.map(x => N.offices[N.slug(x)]).filter(Boolean), min = by(all[0].t.filter(t => t.o === O.k)), rest = by(all.slice(1).flatMap(o => o.t.filter(t => t.o === O.k)));
        return one(min, (O.k === 'min' ? 'Minister of ' : 'Minister of State for ') + (all[0].n === 'Federal Capital Territory' ? 'the ' : '') + all[0].n.replace(/ \(Attorney General\)/, ''), 'o-' + all[0].i, { rest });
      }
      case 'sen': {
        const J = Q.get('D'); if (J) return one(N.posts['sen:' + J], 'Senator for ' + J, (N.posts['sen:' + J][0].s ? 's-' + N.posts['sen:' + J][0].s : 'assembly'));
        return one(by(N.terms.filter(t => t.o === 'sen' && (!S || t.s === S.i))), 'Senator' + (S ? ' for ' + full(S) : ''), S ? 's-' + S.i : 'assembly', { s: S, wide: true, seats: !!S });
      }
    }
    return null;
  }
  const during = t => N.during(t).trim() || 'dates not known';
  const TITLE = t => (t.l === 'Governor, then Governor-General of Nigeria' ? 'Governor of Nigeria, later Governor-General' : t.l);
  /** "Sani Abacha was Military Head of State from 17 November 1993 to 8 June 1998." */
  const tells = t => link(N.byId[t.p]) + (t.b === 'now' ? (t.a ? ' has been ' : ' is ') : ' was ') + TITLE(t) + (during(t) === 'dates not known' ? ', on dates that are not known' : ' ' + during(t).replace(/^now$/, 'now')) + '.';
  const row = (t, short) => ({ p: N.byId[t.p], s: (short ? '' : TITLE(t) + ', ') + (short ? cap(during(t)) : during(t)) });
  /** the label for how well the lists agree on these terms */
  const sure = l => N.sureAll(l);
  const holds = (t, a, b) => (t.A != null || t.B != null) && (a === b ? t.A != null && t.A <= a && (t.b === 'now' || a < (t.B == null ? t.A + 0.02 : t.B)) : (t.A == null ? t.B : t.A) < b && (t.b === 'now' ? 1e4 : t.B == null ? t.A : t.B) > a);
  const named = l => uniq(l.map(t => t.p)).map(i => N.byId[i]);
  /** the answer that one or several people held an office */
  function holders(P, list, Q, more) {
    const all = named(list), same = uniq(list.map(t => t.l)).length === 1, A = { sure: sure(list), from: [[P.go, P.wide || !P.n ? 'All people in the lists' : 'Everyone who held the office']], people: all.slice(0, 1) };
    if (all.length === 1) Object.assign(A, { big: nm(all[0]), say: [list.length === 1 ? tells(list[0]) : link(all[0]) + ' held the office ' + (list.length === 2 ? 'twice' : list.length + ' times') + ': ' + list.map(t => (same ? '' : TITLE(t) + ' ') + during(t)).join(', then ') + '.'] });
    else Object.assign(A, { big: all.length < 4 ? N.list(all.map(nm)) : cap(many(all.length, 'person', 'people')), people: [], rows: list.slice(0, 8).map(t => row(t, same)), rest: list.length > 8 ? list.length - 8 : 0, say: [same ? 'Each of them was ' + TITLE(list[0]) + '.' : ''] });
    if (P.note) A.say.unshift(P.note);
    const no = P.list.filter(t => t.A == null && t.B == null && !P.wide); if (no.length && !Q.has('now')) A.say.push('The lists also name ' + N.list(uniq(no.map(t => link(N.byId[t.p]))).slice(0, 3)) + (no.length > 3 ? ' and ' + (no.length - 3) + ' more' : '') + ', without dates.');
    return Object.assign(A, more);
  }
  /** nobody is named for a time: the ones closest to it */
  function gap(P, a, b, say) {
    const old = P.list.filter(t => t.B != null && t.b !== 'now' && t.B <= a + 0.02).pop(), next = P.list.find(t => t.A != null && t.A >= b - 0.02), rows = [old && { ...row(old), s: 'Before: ' + row(old).s }, next && { ...row(next), s: 'After: ' + row(next).s }].filter(Boolean);
    return { big: 'No name in the lists', say: ['The lists behind this encyclopedia name nobody as ' + P.n + ' ' + say + '.' + (rows.length ? ' These come closest.' : '')], rows, sure: 'A gap in the lists', from: [[P.go, 'Everyone in the lists']] };
  }
  /** the times in which somebody led Nigeria, or held the highest office */
  const topTerms = p => { const h = p.t.filter(t => LEAD.test(t.o) && !/^(Chairman|Acting Prime)/.test(t.l)); if (h.length) return h; const l = N.headline(p); return p.t.filter(t => t.l === l.l); };
  /** the terms of a person in the office that the question names; all of the highest one when it names none */
  function termsOf(p, Q) {
    const O = Q.get('O'), S = Q.get('S'), M = Q.get('M'); if (!O) return S ? p.t.filter(t => t.s === S.i) : topTerms(p);
    const P = posts(Q), l = P ? P.list.concat(P.rest || []).filter(t => t.p === p.i) : [];
    if (l.length || M) return l; return /^(president|state|leader|military)$/.test(O.k) ? p.t.filter(t => LEAD.test(t.o)) : O.k === 'gov' && !S ? p.t.filter(t => /^(gov|regov|colreg)$/.test(t.o)) : [];
  }

  /* ---------- counts of states through the years ---------- */
  const STATES_AT = [['1967-05-27', 12], ['1976-02-03', 19], ['1987-09-23', 21], ['1991-08-27', 30], ['1996-10-01', 36]];
  const eventOn = d => N.world.events.find(e => e.d === d), headOn = d => { const t = N.headAt(num(d) + 0.001); return t && N.byId[t.p]; };
  const chip = s => ({ go: 's-' + s.i, n: at(s) });
  const dates = w => (w.k === 'now' ? [num('now'), num('now')] : [w.a, w.b]);

  /* ---------- the kinds of questions ----------
     Each looks at one reading of the question and gives back an answer or nothing. The first answer wins.
     An answer: big, the answer in a few words; say, sentences; people, whose picture stands beside it; rows, several people with a line each;
     chips, a row of links; sure, how sure it is; from, where to read on; more, questions that come next. */
  /** the letters in question and the words for which they stand, if the entry of the galaxy has both */
  const letters = function (n, w) {
    const all = [n.n].concat((n.own.al || '').split(',').map(x => x.trim())).filter(Boolean), short = all.find(x => /^[A-Z][A-Za-z0-9]*[A-Z0-9]$/.test(x) && norm(x) === w); if (!short) return null;
    const first = x => { const l = x.replace(/[()]/g, ' ').split(/[\s-]+/).filter(Boolean); return [l.filter(y => /^[A-Z0-9]/.test(y)), l].map(y => y.map(z => z[0].toUpperCase()).join('')); };
    const long = all.find(x => x !== short && x.includes(' ') && first(x).includes(short.toUpperCase())); return long ? [short, long] : null;
  };
  /* a country and the towns in it that stand in the lists without their country */
  const ABROAD = [[/^(great )?britain$|^uk$|^united kingdom$/, /England|Scotland|^London$/, 'Britain'], [/^england$/, /England|^London$/, 'England'], [/^(united states( of america)?|usa?|america)$/, /United States|^New York/, 'the United States'], [/^egypt$/, /Egypt|^Cairo$/, 'Egypt']];
  /* Letters that readers meet in the texts, or that stand for a name in them. What the parties are called stands in the lists, and most bodies have a page in the galaxy with both names.
     A bar parts two meanings; the texts have only what stands before a tilde */
  const LETTERS = new Map(Object.entries({
    nysc: 'National Youth Service Corps', frsc: 'Federal Road Safety Corps', jamb: 'Joint Admissions and Matriculation Board', nafdac: 'National Agency for Food and Drug Administration and Control', ndlea: 'National Drug Law Enforcement Agency',
    icpc: 'Independent Corrupt Practices and Other Related Offences Commission', sars: 'Special Anti-Robbery Squad', nadeco: 'National Democratic Coalition', mosop: 'Movement for the Survival of the Ogoni People',
    nasfat: 'Nasrul-Lahi-l-Fatih Society of Nigeria', nba: 'Nigerian Bar Association', nlc: 'Nigeria Labour Congress', nitel: 'Nigerian Telecommunications Limited', npa: 'Nigerian Ports Authority', nepa: 'National Electric Power Authority', phcn: 'Power Holding Company of Nigeria', pencom: 'National Pension Commission',
    lng: 'liquefied natural gas', opl: 'oil prospecting licence', oml: 'oil mining lease', sap: 'Structural Adjustment Programme', gtco: 'Guaranty Trust Holding Company', uac: 'United Africa Company', rnc: 'Royal Niger Company', wntv: 'Western Nigeria Television',
    lga: 'local government area', fct: 'Federal Capital Territory', amac: 'Abuja Municipal Area Council', nda: 'Nigerian Defence Academy', nipss: 'National Institute for Policy and Strategic Studies', npf: 'Nigeria Police Force', naf: 'Nigerian Air Force', nns: 'Nigerian Navy Ship',
    smc: 'Supreme Military Council', prc: 'Provisional Ruling Council', fec: 'Federal Executive Council', igp: 'Inspector-General of Police', coas: 'Chief of Army Staff', cds: 'Chief of Defence Staff', cns: 'Chief of the Naval Staff', cas: 'Chief of the Air Staff', goc: 'General Officer Commanding',
    sgf: 'Secretary to the Government~ of the Federation', cjn: 'Chief Justice of Nigeria', agf: 'Attorney General~ of the Federation', ecomog: 'Economic Community of West African States Monitoring Group', opec: 'Organization of the Petroleum Exporting Countries',
    oau: 'Organisation of African Unity|Obafemi Awolowo University', au: 'African Union', un: 'United Nations', unesco: 'United Nations Educational, Scientific and Cultural Organization', nato: 'North Atlantic Treaty Organization', brics: 'Brazil, Russia, India, China and South Africa', bbc: 'British Broadcasting Corporation',
    itt: 'International Telephone and Telegraph', raf: 'Royal Air Force', soas: 'School of Oriental and African Studies', sipri: 'Stockholm International Peace Research Institute', unip: 'United National Independence Party', festac: 'Festival of Arts and Culture'
  }));
  /* people who are known by their letters; these are told only when somebody asks for the meaning */
  const CALLED = new Map(Object.entries({ ibb: 'Ibrahim Badamasi Babangida', gej: 'Goodluck Ebele Jonathan', mko: 'Moshood Kashimawo Olawale', bat: 'Bola Ahmed Tinubu' }));
  /** what a word of letters stands for, with a page on which the full name or the letters stand */
  function spelled(w, asked) {
    const long = LETTERS.get(w) || (asked && CALLED.get(w)); if (!long) return null;
    const two = long.split('|').map(x => x.replace('~', '')), up = w.toUpperCase(), I = F.index(), has = new RegExp('(?<![A-Za-z])' + up + '(?![A-Za-z])'), shown = p => has.test(p.n) || p.tx.some(t => has.test(I.texts[t]));
    const run = (x, ok) => { const R = F.run(x); return R.fixed ? [] : R.hits.filter(h => h.share > 0.999 && ok(h.p)); }, hit = CALLED.has(w) ? run(w, p => p.p || p.star)[0] : long.split('|').flatMap(x => run('"' + x.split('~')[0] + '"', () => true))[0] || run(w, shown)[0] || run(w, () => true)[0];
    return { big: cap(two.join(' or ')), say: [up + ' stands for ' + two[0] + '.' + (two[1] ? ' It is also short for ' + two[1] + '.' : '')], sure: '', from: hit ? [[hit.p.go, hit.p.n, hit.p.ev]] : [] };
  }
  /* Cities and old realms that share their name with a state of today, and the words with which the page of the state tells of them. 1: these words say how they began */
  const OLDER = { lagos: ['city', 'It was a British'], kano: ['city', 'Kano has been'], katsina: ['city', 'Katsina is an old'], kaduna: ['city', 'Lugard', 1], sokoto: ['city', 'Sokoto was the seat'], enugu: ['city', 'Coal was found here', 1], bauchi: ['city'], gombe: ['town', 'Gombe grew', 1], oyo: ['town', 'The town of Oyo'], ondo: ['town'], nasarawa: ['town'],
    borno: ['old empire of that name', 'It carries on|Long ago Borno'], adamawa: ['old emirate of that name', 'It takes its name', 1], zamfara: ['old kingdom of that name'], kebbi: ['old kingdom of that name'] };
  const KINDS = [
    /* how old a state is; and "who founded Lagos", which asks for the city, not for the state that has its name */
    function (Q) {
      const S = Q.get('S'); if (!S || !S.state || Q.all('S').length > 1) return null; const age = fits(Q, 'S old', 'states'), own = !/\bstates?\b/.test(Q.raw) && OLDER[S.i];
      if (!age && !(own && fits(Q, 'S made', 'when how') && /^(who|when|how|(in )?(what|which) (year|date))\b/.test(Q.raw) && /\b(found(ed)?|establish(ed)?|start(ed)?|beg[aiu]n|buil[dt]|form(ed)?)\b/.test(Q.raw))) return null;
      const h = headOn(S.a), at = F.index().at['s-' + S.i], quote = own && own[1] && at.tx.filter(i => !F.index().sort[i]).flatMap(i => F.index().texts[i].split(/(?<=[.!?])\s+/)).find(s => own[1].split('|').some(w => s.startsWith(w))), S1 = S.i === 'fct' ? '[[s-fct|The Federal Capital Territory]]' : place(S);
      const made = 'was made on ' + N.fmt(S.a) + (S.f ? ' from ' + S.f : '') + (h ? ', under ' + link(h) : '') + '.', y = N.age(S.a, 'now'), not = !own || (quote && own[2]) ? '' : age ? 'How old the ' + own[0] + ' is, the encyclopedia does not tell.' : /^who\b/.test(Q.raw) ? 'Who founded the ' + own[0] + ' is not told here.' : (/^how\b/.test(Q.raw) ? 'How' : 'When') + ' the ' + own[0] + ' began is not told here.';
      return Object.assign(quote ? { quote: N.esc(quote), page: at } : { big: age ? (own ? 'The state: ' : '') + y + ' years' : 'Not told here' }, { say: [not, age ? S1 + ' is ' + y + ' years old. It ' + made : S1 + ' ' + made].filter(Boolean), sure: '', from: [['s-' + S.i, full(S)], ['borders', 'How the map of Nigeria changed']] });
    },
    /* what a word means, and what the letters of a party or of an office stand for */
    function (Q) {
      const w = Q.get('W'), y = Q.get('Y');
      if (w && Q.all('W').length === 1 && (fits(Q, 'W mean') || (fits(Q, 'W') && (Q.an || (/^what (is|are|was) /.test(Q.raw) && !Q.has('ng')))))) return { big: w.w, say: [N.kids() ? w.k : w.s], from: [['words', 'All words']], word: w.w };
      if (y && fits(Q, 'Y mean') && N.partyNames[y] !== y) return { big: N.partyNames[y], say: [y + ' stands for ' + N.partyNames[y] + '.'], from: partyStar(y) };
      const X = Q.list.find(r => r.t === 'X'), l = X && fits(Q, 'X mean') && letters(X.v, X.w); if (l) return { big: l[1], say: [l[0] + ' stands for ' + l[1] + '.'], sure: '', from: [['star-' + X.v.i, X.v.n]], star: X.v };
      const own = Q.list.filter(r => !/^(what|mean|ng)$/.test(r.t)), word = own.length === 1 ? Q.raw.split(' ').filter(x => LETTERS.has(x) || CALLED.has(x)) : [], s = word.length === 1 && (Q.has('mean') || (/^[?VP]$/.test(own[0].t) && /^what (is|are|was) (the )?\S+$/.test(Q.raw))) && spelled(word[0], true); if (s) return s;
    },
    /* everyone who was born or died at a time, or was born in a place */
    function (Q) {
      const died = Q.has('died'), key = died ? 'd' : 'b'; if (died === Q.has('born') || !/^(who|which|what|list|names?|people|politicians|leaders|presidents|governors|ministers|senators|famous|notable|every|all|any|born|died|births?|birthdays?|deaths?)\b/.test(Q.raw.replace(/^whose\b/, 'who')) || Q.has('many') || (Q.when && !/\d|\b(today|this (day|year)|(twen|thir|for|fif|six|seven|eigh|nine)ties)\b/.test(Q.raw))) return null;
      const at0 = died ? 'dp' : 'bp', place = /\b(?:born|died|births|deaths) (?:in|at) (?:the )?(?:town of |city of |village of |state of )?([a-z][a-z ]*?)( state| town| city)?(?: nigeria)?$/.exec(Q.raw), w = Q.when, plain = r => /^(who|what|list|ng|died|born|led|T|O)$/.test(r.t) || /^(politicians?|famous|notable|important|known|figures?|persons?|leaders?)$/.test(r.w);
      if (!(place && !w) && (!w || !Q.list.every(plain))) return null;
      const L = Q.has('O') && Q.get('O').k !== 'leader' ? posts(Q) : null, set = L && new Set(L.list.map(t => t.p)); if (Q.has('O') && Q.get('O').k !== 'leader' && !L) return null;
      const G = N.graphNow(), stars = G && !place && !L ? G.cats[N.catAt.person].filter(n => n.own && /^\d{4}/.test(n.w)).map(n => { const y = String(n.w).split('..'); return { star: n, n: n.n, b: y[0], d: y[1] && y[1] !== 'now' ? y[1] : '', r: 6 - Math.min(3, n.d / 6), x: 1 }; }) : [], all = N.people.concat(stars);
      let l = all.filter(p => (place ? p[at0] : p[key]) && (!set || set.has(p.i))), say = '', about = '';
      if (place) {
        if (!Q.list.every(r => plain(r) || place[0].includes(' ' + r.w))) return null;
        /* a state with its towns; a name that several states share is left out */
        const n = place[1], S = N.world.states.find(s => norm(s.n) === n || (s.i === 'fct' && /^(abuja|fct)$/.test(n))), own = S && new Set([S.n, S.n + ' State', S.c, S.big].concat(S.lg.filter(g => !N.world.states.some(s => s !== S && (s.n === g || s.lg.includes(g))))).map(norm));
        const far = !S && ABROAD.find(x => x[0].test(n)), is = p => (own && !(place[2] === ' city' || place[2] === ' town') ? own.has(norm(p[at0])) : far ? far[1].test(p[at0]) : p[at0].split(',').some(x => norm(x) === n || norm(x) === n + (place[2] || ''))); l = l.filter(is); if (!l.length) return null;
        say = (died ? 'Died in ' : 'Born in ') + (S ? place[2] === ' city' || place[2] === ' town' ? S.n : S.i === 'fct' ? 'Abuja' : S.n + ' or another town of the state' : far ? far[2] : (l[0][at0].split(',').find(x => norm(x).startsWith(n)) || n).trim()) + '. The encyclopedia knows the ' + (died ? 'place of death' : 'birthplace') + ' of ' + N.commas(N.people.filter(p => p[at0]).length) + ' of its ' + N.commas(N.people.length) + ' people.';
      } else {
        const md = w.k === 'md' ? w.d : w.k === 'now' && !/ this year\b/.test(' ' + Q.raw) ? N.today.slice(5) : '', y = w.k === 'now' && !md ? N.today.slice(0, 4) : '', when = md ? 'on ' + N.fmt('2000-' + md).replace(/ \d{4}$/, '') : y ? 'in ' + y : w.say;
        l = l.filter(function (p) { const d = p[key]; return md ? d.slice(5) === md : y ? d.slice(0, 4) === y : /^(day|month|year)$/.test(w.k) ? d.startsWith(w.d) : num(d) >= w.a && num(d) < w.b; });
        const who = p => (p.star ? '[[star-' + p.star.i + '|' + p.n + ']]' : link(p));
        say = (l.length === 1 ? who(l[0]) + (died ? ' died ' : ' was born ') : 'They ' + (died ? 'died ' : 'were born ')) + (l.length === 1 ? (l[0][key].length === 10 ? 'on ' : 'in ') + N.fmt(l[0][key]) : when) + (l.length === 1 && l[0][at0] ? ' in ' + l[0][at0] : '') + '.';
        about = 'The encyclopedia knows ' + N.commas(all.filter(p => p[key]).length) + ' dates of ' + (died ? 'death' : 'birth') + '.' ;
        if (!l.length) return { big: 'Nobody in the lists', say: ['No one in this encyclopedia is known to have ' + (died ? 'died ' : 'been born ') + when + '. ' + about], sure: '', from: [['people', 'All people in the lists']], sig: 'born or died' };
      }
      /* who was killed: the lists cannot tell a murder from an illness, and say so */
      const cause = died && /kill|murder|assassin|execut|hanged/.test(Q.raw); if (cause) say = (l.length === 1 ? say + ' ' : '') + 'The lists give the day of a death, not its cause' + (l.length === 1 ? '. The page tells more.' : ', so some of these people may have died in another way.');
      if (L) about = 'Only people who held the office “' + L.n + '” are counted. ' + about;
      /* the best known first, then in the order of the dates */
      const known = l.slice().sort((x, z) => x.r - z.r || (z.x ? 1 : 0) - (x.x ? 1 : 0)), top = known.slice(0, 8), rest = known.slice(8); if (!place) top.sort((x, z) => (x[key] < z[key] ? -1 : 1));
      const line = p => (place ? N.role(p) : N.fmt(p[key]) + (p[at0] ? ', in ' + p[at0] : ''));
      return { big: cause && l.length > 1 ? cap(many(l.length, 'death')) + ' ' + w.say : l.length > 3 ? cap(many(l.length, 'person', 'people')) : N.list(l.map(nm)), people: l.length === 1 && !l[0].star ? l : [], rows: l.length > 1 ? top.map(p => (p.star ? { go: 'star-' + p.star.i, n: p.n, s: line(p) } : { p, s: line(p) })) : null, say: [say, about], chips: rest.slice(0, 24).map(p => ({ go: p.star ? 'star-' + p.star.i : 'p-' + p.i, n: nm(p) })), chipsRest: Math.max(0, rest.length - 24), sure: '', from: [['people', 'All people in the lists']] };
    },
    /* two people side by side */
    function (Q) {
      const [a, b] = Q.all('P'); if (!a || !b || a === b || !a.p || !b.p || Q.all('P').length > 2) return null;
      if (fits(Q, 'P compare', 'between')) return { big: a.n + ' and ' + b.n, rows: [a, b].map(x => ({ p: x.p, s: N.role(x.p) })), say: ['Their careers can be put side by side, office by office.'], compare: [a.p.i, b.p.i], sure: '' };
      return fits(Q, 'P link', 'how between') || fits(Q, 'P', 'how between') && /\bbetween\b/.test(Q.raw) ? linked(a, b) : null;
    },
    function (Q) {
      if (!Q.has('link') || !fits(Q, 'link', 'P X S how between')) return null;
      const l = Q.list.filter(x => /^[PXS]$/.test(x.t)); return l.length === 2 ? linked(l[0].v, l[1].v) : null;
    },
    /* who came before and after somebody */
    function (Q) {
      const P = Q.get('P'); if (!P || !P.p || Q.all('P').length > 1) return null;
      const word = ['sucby', 'preby', 'succeed', 'precede', 'after', 'before'].find(k => Q.has(k)); if (!word || !fits(Q, 'P ' + word, 'O S M serve become')) return null;
      const lead = Q.types.indexOf('P') < Q.types.indexOf(word), on = { after: true, before: false, sucby: lead, preby: !lead, succeed: !lead, precede: lead }[word];
      const l = termsOf(P.p, Q).filter(t => t.A != null); if (!l.length) return null;
      const out = l.map(t => ({ t, x: N.around(t)[on ? 'after' : 'before'] })).filter(o => o.x), still = on && l.some(t => t.b === 'now');
      if (!out.length) return { big: still ? P.n + ' is still in office' : 'No name in the lists', say: [still ? tells(l[l.length - 1]) : 'The lists behind this encyclopedia name nobody ' + (on ? 'after ' : 'before ') + link(P.p) + ' as ' + TITLE(l[0]) + '.'], sure: still ? sure(l) : 'A gap in the lists', people: still ? [P.p] : [], from: [[N.officePage(l[0]), 'Everyone who held the office']] };
      const who = named(out.map(o => o.x)), rel = o => link(N.byId[o.x.p]) + ' came ' + (on ? 'after ' : 'before ') + link(P.p) + ' as ' + (o.x.l === o.t.l ? TITLE(o.x) : TITLE(o.x) + ', in place of the ' + TITLE(o.t)).replace(/, in place of.*/, '') + ' and held the office ' + during(o.x) + '.';
      return Object.assign({ sure: sure(out.map(o => o.x)), from: [[N.officePage(out[0].t), 'Everyone who held the office']] }, who.length === 1 ? { big: nm(who[0]), people: who, say: [rel(out[0])] } : { big: N.list(who.map(nm)), say: [link(P.p) + ' was in office more than once. These came ' + (on ? 'after.' : 'before.')], rows: out.map(o => ({ p: N.byId[o.x.p], s: TITLE(o.x) + ', ' + during(o.x) })) });
    },
    /* yes or no: was somebody ever this */
    function (Q) {
      const P = Q.get('P'), O = Q.get('O'); if (!Q.yes || !P || !P.p || !O || Q.all('P').length > 1 || !fits(Q, 'P O', 'S M T first serve become')) return null;
      const list = posts(Q); if (!list) return null;
      let l = list.list.concat(list.rest || []).filter(t => t.p === P.p.i); const all = l; if (Q.when && Q.when.k !== 'md') { const [a, b] = dates(Q.when); l = l.filter(t => holds(t, a, b)); }
      if (Q.has('first')) { const f = list.list.find(t => t.A != null); return f && f.p === P.p.i ? { big: 'Yes', people: [P.p], say: [tells(f), 'The lists name nobody before.'], sure: sure([f]), from: [[list.go, 'Everyone who held the office']] } : f ? { big: 'No', people: [N.byId[f.p]], say: ['The first one was ' + link(N.byId[f.p]) + '.', tells(f)], sure: sure([f]), from: [[list.go, 'Everyone who held the office']] } : null; }
      if (l.length) return { big: 'Yes', people: [P.p], say: l.slice(0, 3).map(tells), sure: sure(l), from: [['p-' + P.p.i, 'The article']] };
      const other = all.length ? all : P.p.t.filter(t => LEAD.test(t.o)).length && /^(president|state|leader|military|pm)$/.test(O.k) ? P.p.t.filter(t => LEAD.test(t.o)) : topTerms(P.p);
      return { big: 'Not in these lists', people: [P.p], say: ['The lists behind this encyclopedia do not name ' + link(P.p) + ' as ' + list.n + (Q.when ? ' ' + Q.when.say : '') + '.'].concat(other.slice(0, 2).map(tells)), sure: sure(other), from: [['p-' + P.p.i, 'The article']] };
    },
    /* how long, and since when */
    function (Q) {
      const P = Q.get('P'); if (!P || !P.p || Q.all('P').length > 1) return null;
      const long = fits(Q, 'P long', 'O S M serve become leave how'), when = fits(Q, 'P when', 'O S M serve become leave under') && (Q.has('O') || Q.has('serve') || Q.has('become') || Q.has('leave')); if (!long && !when) return null;
      const l = termsOf(P.p, Q).filter(t => t.A != null); if (!l.length) return null;
      const last = l[l.length - 1], from = [['p-' + P.p.i, 'The article']], base = { people: [P.p], sure: sure(l), from };
      if (long) { const sum = l.reduce((n, t) => n + ((t.B == null ? t.A : t.B) - t.A), 0), rough = l.some(t => t.d || t.a.length < 10 || !t.b || (t.b !== 'now' && t.b.length < 10)); return Object.assign(base, { big: (rough ? 'About ' : '') + N.length(sum) + (last.b === 'now' ? ' so far' : ''), say: l.map(tells) }); }
      const f = Q.has('become') ? l.filter(t => t.a).map(t => N.fmt(t.a)) : Q.has('leave') ? l.filter(t => t.b && t.b !== 'now').map(t => N.fmt(t.b)) : l.map(t => during(t).replace(/^from /, ''));
      return f.length ? Object.assign(base, { big: cap(N.list(f)), say: l.map(tells) }) : Object.assign(base, { big: last.b === 'now' ? 'Still in office' : 'No date in the lists', say: l.map(tells) });
    },
    /* how a leader came to power */
    function (Q) {
      const P = Q.get('P'); if (!P || !P.p || !(fits(Q, 'P power') || fits(Q, 'P how become', 'O'))) return null;
      const h = N.world.how.filter(x => x.p === P.p.i); if (!h.length) return null;
      return { big: h.length === 1 ? { E: 'By an election', C: 'By a coup', H: 'By a handover' }[h[0].h] : 'Twice, in two ways', people: [P.p], say: h.map(x => x.t.replace(/^(\w)/, c => P.n + (/^(His|Given)/.test(x.t) ? ': ' + c : ' ' + c.toLowerCase())) + ', on ' + N.fmt(x.a) + '.').map(s => s.replace(/, on ([^,]+)\.$/, '. The term began on $1.')), sure: '', from: [['p-' + P.p.i, 'The article']] };
    },
    /* a life: birth, death, age, school, party, work, offices */
    function (Q) {
      const P = Q.get('P'); if (!P || Q.all('P').length > 1) return null; const p = P.p, go = [[P.go, 'The article']], me = p ? [p] : [], L = p ? link(p) : '[[' + P.go + '|' + P.n + ']]', A = { people: me, from: go, star: P.star };
      const on = d => (d.length === 10 ? 'on ' : 'in ') + N.fmt(d), old = P.b && P.d ? N.age(P.b, P.d) : null;
      const there = Q.yes && P.p && P.p.bp && /\bborn in ([a-z][a-z ]*?)(?: state| town| city)?$/.exec(Q.raw);
      if (there && Q.list.every((r, i) => /^(led|born)$/.test(r.t) || r.v === P || there[0].includes(' ' + r.w))) return { big: P.p.bp.split(',').some(x => norm(x).replace(/ state$/, '') === there[1]) ? 'Yes' : 'Not according to these lists', people: [P.p], say: [P.n + ' was born ' + (P.b ? (P.b.length === 10 ? 'on ' : 'in ') + N.fmt(P.b) + ' ' : '') + 'in ' + P.p.bp + '.'], sure: '', from: [[P.go, P.n]] };
      if (fits(Q, 'P born', 'when where how') || (fits(Q, 'P where') && /\bfrom\b/.test(Q.raw))) {
        const where = Q.has('where') || (/\b(place|birthplace)\b/.test(Q.raw)), time = P.b ? N.fmt(P.b) : '';
        if (where ? !P.bp : !P.b) return Object.assign(A, { big: 'Not known here', say: ['The encyclopedia has no ' + (where ? 'birthplace' : 'date of birth') + ' for ' + L + '.' + (where && P.b ? ' The date of birth is ' + time + '.' : !where && P.bp ? ' The place was ' + P.bp + '.' : '')], sure: 'A gap in the lists' });
        return Object.assign(A, { big: where ? P.bp : time, say: [L + ' was born' + (P.b ? ' ' + on(P.b) : '') + (P.bp ? ' in ' + P.bp : '') + '.'].concat(P.b2 ? ['Another source gives ' + N.fmt(P.b2) + '.'] : []), sure: P.b2 ? 'Sources differ' : '' });
      }
      if (!/^(who|what)\b/.test(Q.raw) && !Q.has('how') && fits(Q, 'P died', 'when where old') || (Q.yes && fits(Q, 'P died'))) {
        if (!P.d) return Object.assign(A, { big: 'No date of death here', say: ['The encyclopedia has no date of death for ' + L + '. It does not follow every person from day to day, so this proves nothing.'].concat(P.b ? ['The date of birth is ' + N.fmt(P.b) + '.'] : []), sure: '' });
        const post = p ? uniq(p.t.filter(t => N.diedInOffice(p, t)).map(t => t.l)) : [];
        return Object.assign(A, { big: Q.has('where') && P.dp ? P.dp : Q.has('old') && old ? old + ' years' : N.fmt(P.d), say: [L + ' died ' + on(P.d) + (P.dp ? ' in ' + P.dp : '') + (old ? ', aged ' + old : '') + (post.length ? ', while in office as ' + N.list(post) : '') + '.'].concat(P.d2 ? ['Another source gives ' + N.fmt(P.d2) + '.'] : []), sure: P.d2 ? 'Sources differ' : '' });
      }
      if (fits(Q, 'P alive')) return Object.assign(A, P.d ? { big: 'No', say: [L + ' died ' + on(P.d) + (old ? ', aged ' + old : '') + '.'] } : { big: 'No date of death here', say: ['The encyclopedia has no date of death for ' + L + '. It does not follow every person from day to day, so this proves nothing.'] });
      if (p && fits(Q, 'P old', 'when become O S M serve led power') && (Q.has('O') || Q.has('become') || Q.has('serve'))) {
        const l = termsOf(p, Q).filter(t => t.A != null && t.a && P.b); if (!l.length) return null; const first = [], seen = new Set(); l.forEach(t => { const k = TITLE(t); if (!seen.has(k)) { seen.add(k); first.push(t); } });
        const ages = first.map(t => ({ t, y: P.b.length === 10 && t.a.length >= 7 ? N.age(P.b, t.a) : N.year(t.a) - N.year(P.b), rough: P.b.length < 10 || t.a.length < 7 })); if (!ages.length || ages[0].y == null) return null;
        return Object.assign(A, { big: (ages[0].rough ? 'About ' : '') + ages[0].y + ' years', say: ages.slice(0, 3).map(x => L + ' was ' + (x.rough ? 'about ' : '') + x.y + ' on becoming ' + TITLE(x.t) + ' ' + (x.t.a.length === 10 ? 'on ' : 'in ') + N.fmt(x.t.a) + '.').concat('Born ' + on(P.b) + '.'), sure: P.b2 ? 'Sources differ' : '' });
      }
      if (fits(Q, 'P old')) {
        if (!P.b) return Object.assign(A, { big: 'Not known here', say: ['The encyclopedia has no date of birth for ' + L + '.'], sure: 'A gap in the lists' });
        const now = P.d ? old : N.age(P.b, 'now'), y = P.b.length < 10 ? N.year(P.d || 'now') - N.year(P.b) : null;
        return Object.assign(A, { big: now != null ? now + ' years' : y ? 'About ' + y + ' years' : 'Born in ' + N.fmt(P.b), say: [P.d ? L + ' was born ' + on(P.b) + ' and died ' + on(P.d) + '.' : L + ' was born ' + on(P.b) + '. The encyclopedia has no date of death.'].concat(P.b2 ? ['Another source gives ' + N.fmt(P.b2) + ' as the date of birth.'] : []), sure: P.b2 ? 'Sources differ' : '' });
      }
      if (!p) return null;
      if (fits(Q, 'P school', 'where how')) return Object.assign(A, p.ed && p.ed.length ? { big: N.list(p.ed.slice(0, 3)), say: [L + ' studied at ' + N.list(p.ed.map(N.school)) + '.'], sure: '' } : { big: 'Not known here', say: ['The encyclopedia has no school or university for ' + L + '.'], sure: 'A gap in the lists' });
      if (fits(Q, 'P party', 'serve part')) {
        const by = {}; p.t.forEach(t => (t.y || '').split(/, (?:later )?/).map(y => y.replace(/ from .*/, '')).filter(y => y && y !== 'Military').forEach(y => { (by[y] = by[y] || []).push(t); }));
        const k = Object.keys(by), f = y => (N.partyNames[y] && N.partyNames[y] !== y ? N.partyNames[y] + ' (' + y + ')' : y);
        return Object.assign(A, k.length ? { big: k.map(f).join(', then '), say: k.map(y => f(y) + ': as ' + N.list(uniq(by[y].map(TITLE))) + '.'), sure: '' } : { big: 'No party in the lists', say: ['The lists give no party for ' + L + '.' + (p.t.some(t => t.y === 'Military') ? ' ' + P.n + ' held office under the army.' : '')], sure: '' });
      }
      if (fits(Q, 'P job') && p.jb && p.jb.length) return Object.assign(A, { big: cap(N.list(p.jb)), say: ['Outside politics, ' + L + ' worked as ' + N.list(p.jb.map(N.an)) + '.'], sure: '' });
      if (fits(Q, 'P offices', 'serve') || fits(Q, 'P serve', 'offices')) return Object.assign(A, { big: cap(many(uniq(p.t.map(t => t.l)).length, 'office')), rows: p.t.slice(0, 8).map(t => ({ s: during(t), n: TITLE(t) })), rest: Math.max(0, p.t.length - 8), sure: sure(p.t) });
    },
    function (Q) {
      const P = Q.get('P'); if (!P || Q.all('P').length > 1 || !/^(how|who|why|what)\b/.test(Q.raw) || !fits(Q, 'P died', 'how led why made')) return null;
      const I = F.index(), id = P.p ? P.p.i : P.star.i, own = uniq(['j-' + id, 'star-' + id, 'p-' + id, 'h-who--' + id].concat(I.pages.filter(p => p.up === 'p-' + id).map(p => p.id))).map(x => I.at[x]).filter(Boolean); let best = null;
      own.forEach(p => p.tx.forEach(function (t) {
        if (I.sort[t]) return; const text = I.texts[t], at = endOf(text, P.n, P.d, true, p.id.startsWith('h-who--')); if (at < 0) return;
        const from = text.length > 420 ? Math.max(0, text.lastIndexOf('. ', Math.max(0, at - 160)) + 2) : 0, piece = lines(text.slice(from > 1 ? from : 0), 420), v = (p.id[0] === 'p' ? 1 : 1.1) * (new RegExp(END).test(text) ? 1.4 : 1) * (piece.length < 60 ? 0.5 : 1);
        if (!best || v > best.v) best = { v, p, piece };
      }));
      return best && { quote: N.esc(best.piece), page: best.p, people: P.p ? [P.p] : [], star: P.star, sure: '', from: [[best.p.go, best.p.n]], sig: 'death', v: 1 };
    },
    /* the ministers of a government, and other offices under a leader */
    function (Q) {
      const P = Q.get('P'); let O = Q.get('O'); if (!O && fits(Q, 'P serve under')) O = { k: 'min' }; if (!P || !P.p || !O || Q.all('P').length > 1 || !fits(Q, 'P', 'O under S M serve become T') || Q.yes) return null;
      if (O.k === 'depgov' || O.k === 'gov') {
        /* the deputy of a governor */
        const mine = P.p.t.filter(t => t.o === 'gov' && t.A != null && (!Q.get('S') || t.s === Q.get('S').i));
        if (mine.length && O.k === 'depgov') { const s = N.places[mine[0].s], l = (N.posts['depgov:' + s.i] || []).filter(t => t.A != null && mine.some(m => N.overlap(m, t) > 0.05)); return l.length ? holders({ list: [], n: 'Deputy Governor of ' + full(s), go: 's-' + s.i }, l, Q) : null; }
      }
      const rule = P.p.t.filter(t => LEAD.test(t.o) && !/^(Governor-General|President)/.test(t.p === 'nnamdi-azikiwe' ? t.l : '')).filter(t => !/^Chairman/.test(t.l)); if (!rule.length) return null;
      if (O.k === 'min' && !Q.has('M') && !O.m && !Q.has('S')) {
        const g = N.world.govs.filter(x => rule.some(t => Math.min(t.B, x.b === 'now' ? num('now') : num(x.b)) - Math.max(t.A, num(x.a)) > 0.28 && (x.i === 'col') === (t.o === 'colgov'))), l = N.terms.filter(t => t.o === 'min' && (t.g || []).some(i => g.some(x => x.i === i)));
        if (!l.length) return null; const all = named(l).sort((a, b) => a.r - b.r || b.t.length - a.t.length);
        return { big: cap(many(all.length, 'minister')), say: ['The lists name them for the ' + N.list(g.map(x => '[[g-' + x.i + '|' + x.t + ']]')) + '. A few of them:'], rows: all.slice(0, 6).map(p => ({ p, s: N.list(uniq(l.filter(t => t.p === p.i).map(TITLE)).slice(0, 2)) })), rest: Math.max(0, all.length - 6), sure: sure(l), from: g.map(x => ['g-' + x.i, x.t]) };
      }
      const L = posts(Q); if (!L || L.wide || /^(leader|state|president|military|pm|gg|colgov)$/.test(O.k)) return null;
      const meets = l => l.filter(t => t.p !== P.p.i && rule.some(r => N.overlap(r, t) > (r.B - r.A < 1 ? 0.02 : 0.08))), list = meets(L.list).length ? meets(L.list) : meets(L.rest || []);
      return list.length ? holders(L, list, Q) : gap(L, rule[0].A, rule[rule.length - 1].B, 'under ' + P.n);
    },
    /* critics of a leader */
    function (Q) {
      const P = Q.get('P'); if (!P || !P.p || !fits(Q, 'P critics', 'under')) return null;
      const g = N.world.govs.filter(x => (x.c || []).length && P.p.t.some(t => LEAD.test(t.o) && !/^(Governor-General|President)/.test(t.p === 'nnamdi-azikiwe' ? t.l : '') && Math.min(t.B, x.b === 'now' ? num('now') : num(x.b)) - Math.max(t.A, num(x.a)) > 0.28 && x.i !== 'shonekan')); if (!g.length) return null;
      /* the colonial government had many governors, so only the voices from the time of this one count */
      const mine = P.p.t.filter(t => LEAD.test(t.o)), then = y => { const l = (y.w.match(/\d{4}/g) || []).map(Number); return !l.length || mine.some(t => l[0] < t.B + 1 && l[l.length - 1] + 1 > t.A); };
      const c = g.flatMap(x => x.c.filter(y => (!N.kids() || y.k) && (!/^(col|murtala)$/.test(x.i) || then(y))).map(y => ({ go: 'g-' + x.i, n: y.t, s: y.w + '. ' + N.bare(N.kids() ? y.k : y.s) })));
      if (!c.length) return null; return { big: cap(many(c.length, 'example')) + ' in the encyclopedia', rows: c.slice(0, 5), rest: Math.max(0, c.length - 5), say: [], sure: '', from: g.map(x => ['g-' + x.i, x.t]).concat([['critics', 'What critics said about every government']]) };
    },
    /* the first woman, all women, the longest and the shortest time, the youngest and the oldest */
    function (Q) {
      let O = Q.get('O'); const want = ['longest', 'shortest', 'young', 'oldest', 'woman'].find(k => Q.has(k)); if (!O || !want || !fits(Q, 'O ' + want, 'S M first many serve T become last')) return null;
      /* "governor of Nigeria" was an office until 1960; here a governor of a state is meant */
      if (O.k === 'colgov' && /^governors? nigeria$/.test(Q.list.find(x => x.t === 'O').w)) { O = { k: 'gov', y: '' }; Q.list.find(x => x.t === 'O').v = O; }
      const P = posts(Q); if (!P) return null; let l = P.list.filter(t => t.A != null && t.B != null); const from = [[P.go, P.wide ? 'All people in the lists' : 'Everyone who held the office']];
      if (Q.when && Q.when.k !== 'md') { const [a, b] = dates(Q.when); l = l.filter(t => holds(t, a, b)); }
      if (want === 'woman') {
        l = l.filter(t => N.byId[t.p].f); const all = named(l), some = 'Only people recorded as women on Wikidata are counted, so some may be missing.';
        if (!all.length) return { big: 'None in the lists', say: ['The lists name no woman as ' + P.n + (Q.when ? ' ' + Q.when.say : '') + '.', some], sure: '', from };
        if (Q.has('first')) return { big: nm(all[0]), people: [all[0]], say: [tells(l[0]), some], sure: sure([l[0]]), from };
        return { big: cap(many(all.length, 'woman', 'women')), rows: all.slice(0, 8).map(p => ({ p, s: l.filter(t => t.p === p.i).map(t => TITLE(t) + ', ' + during(t))[0] })), rest: Math.max(0, all.length - 8), say: [some], sure: '', from };
      }
      if (want === 'longest' || want === 'shortest') {
        /* many dates are known only to the month or the year, so every length is taken as "at least" and "at most". One name is given only when nobody else can have been in office longer, or shorter */
        const off = d => (d === 'now' || d.length === 10 ? 0 : d.length === 7 ? 1 / 12 : 1), by = {};
        l.filter(t => t.a && t.b && !/^Acting/.test(t.l)).forEach(function (t) {
          const x = by[t.p] = by[t.p] || { p: N.byId[t.p], t: [], min: 0, max: 0, rough: false }, e = t.d === 'e' ? 0.5 : 0, A = num(t.a), B = num(t.b); x.t.push(t);
          x.min += Math.max(0, B - A - off(t.a) - e); x.max += B + off(t.b) + e - A; x.rough = x.rough || e > 0 || off(t.a) + off(t.b) > 0.2;
        });
        const all = Object.values(by).filter(x => want === 'longest' || !x.t.some(t => t.b === 'now')), mid = x => (x.min + x.max) / 2, up = want === 'longest' ? 1 : -1; all.sort((x, y) => up * (mid(y) - mid(x))); if (all.length < 2) return null;
        const x = all[0], len = z => (z.rough ? 'about ' : '') + N.length(z.rough ? Math.max(1, Math.round(mid(z))) : mid(z)), close = all.slice(1).filter(z => (up > 0 ? z.max > x.min : z.min < x.max)), clear = !close.length || (!x.rough && close.every(z => !z.rough && Math.abs(mid(z) - mid(x)) > 0.03));
        const note = P.wide ? 'Only terms with known dates are counted.' : '', even = clear ? all.filter(z => Math.abs(mid(z) - mid(x)) < 0.02) : [];
        if (even.length > 1 && even.length < 6) return { big: N.list(even.map(z => nm(z.p))), rows: even.map(z => ({ p: z.p, s: cap(N.list(z.t.map(t => during(t)))) })), say: ['Each of them held the office for ' + len(x) + '.', note], sure: sure(even.flatMap(z => z.t)), from };
        if (!clear) return { big: 'Not certain', say: ['The dates in the lists are not exact enough to name one person. These come first.', note], rows: [x].concat(all.slice(1, 5)).map(z => ({ p: z.p, s: cap(len(z)) + ', ' + N.list(z.t.map(t => during(t))) })), sure: '', from };
        return { big: nm(x.p), people: [x.p], say: [link(x.p) + ' held the office for ' + len(x) + (x.t.length > 1 ? ' in all, ' : ', ') + N.list(x.t.map(t => during(t))) + '.', 'After that come ' + N.list(all.slice(1, 3).map(z => link(z.p) + ' (' + len(z) + ')')) + '.' + (note ? ' ' + note : '')], sure: sure(x.t), from };
      }
      const aged = l.map(t => ({ t, y: t.a && t.a.length >= 7 && N.byId[t.p].b && !N.byId[t.p].b2 ? N.age(N.byId[t.p].b, t.a) : null })).filter(x => x.y != null && x.y > 17).sort((a, b) => (want === 'young' ? a.y - b.y : b.y - a.y)); if (aged.length < 3) return null;
      const x = aged[0], p = N.byId[x.t.p], same = aged.filter(z => z.y === x.y && z.t.p !== p.i);
      return { big: nm(p), people: [p], say: [link(p) + ' was ' + x.y + ' on becoming ' + TITLE(x.t) + (x.t.a ? ' ' + (x.t.a.length === 10 ? 'on ' : 'in ') + N.fmt(x.t.a) : '') + '.' + (same.length ? ' ' + N.list(uniq(same.map(z => link(N.byId[z.t.p]))).slice(0, 3)) + (same.length > 1 ? ' were' : ' was') + ' as old.' : ''), uniq(aged.map(z => z.t.p)).length < named(l).length ? 'This counts only the ' + uniq(aged.map(z => z.t.p)).length + ' people whose date of birth is known, out of ' + named(l).length + '.' : ''], sure: '', from };
    },
    /* those who died in an office */
    function (Q) {
      const O = Q.get('O'), P = O && !Q.get('P') && !Q.get('V') && fits(Q, 'O died', 'offices serve S T list many what led') && posts(Q); if (!P || !(Q.has('offices') || Q.has('serve') || /\b(in|while) (office|power|serving)\b|\b(killed|murdered|assassinated)\b/.test(Q.raw))) return null;
      let l = P.list.concat(P.rest || []).filter(t => N.diedInOffice(N.byId[t.p], t)); if (Q.when) { const [a, b] = dates(Q.when); l = l.filter(t => holds(t, a, b)); } l.sort((a, b) => (a.B || 0) - (b.B || 0));
      const all = named(l), from = [[P.go, P.wide || !P.n ? 'All people in the lists' : 'Everyone who held the office']]; if (!all.length) return { big: 'None in the lists', say: ['The lists name nobody who died as ' + P.n + (Q.when ? ' ' + Q.when.say : '') + '.'], sure: '', from };
      return { big: all.length < 4 ? N.list(all.map(nm)) : cap(many(all.length, 'person', 'people')), people: all.length === 1 ? all : [], rows: all.slice(0, 8).map(p => { const t = l.filter(x => x.p === p.i).pop(); return { p, s: TITLE(t) + ', died ' + (p.d.length === 10 ? 'on ' : 'in ') + N.fmt(p.d) + (p.dp ? ' in ' + p.dp : '') }; }), rest: Math.max(0, all.length - 8), say: ['This counts everyone in the lists who died while holding the office, by violence or by illness. ' + (all.length > 1 ? 'Each page tells how.' : 'The page tells how.')], sure: '', from };
    },
    /* how many held an office, or make up a house */
    function (Q) {
      const O = Q.get('O'); if (!O || !fits(Q, 'O many', 'S T serve seats states') || Q.all('O').length > 1) return null;
      if (O.k === 'sen' && !Q.when && (Q.has('states') || (Q.has('S') && !Q.has('serve')))) return { big: Q.has('S') && Q.get('S').i === 'fct' ? 'One' : 'Three', say: ['Each of the 36 states has three senators, and Abuja has one. That makes 109.'], from: [['assembly', 'The hall of the National Assembly']], sure: '' };
      if (Q.has('states')) return null;
      if (O.k === 'sen' && !Q.when) return { big: '109', say: ['The Senate has 109 members: three for each of the 36 states and one for Abuja.'], from: [['assembly', 'The hall of the National Assembly']], sure: '' };
      if (O.k === 'rep' && !Q.when && !Q.has('S')) return { big: '360', say: ['The House of Representatives has 360 members, each elected in one constituency.'], from: [['assembly', 'The hall of the National Assembly']], sure: '' };
      const P = posts(Q); if (!P || O.k === 'rep') return null; let l = P.list; if (Q.when && Q.when.k !== 'md') { const [a, b] = dates(Q.when); l = l.filter(t => holds(t, a, b)); } const all = named(l); if (!all.length) return null;
      const lead = /^(president|state|leader|military)$/.test(O.k);
      if (P.sitting) return { big: String(all.length), say: [cap(many(all.length, 'justice', 'justices')) + ' in the lists sit on the Supreme Court now, beside the Chief Justice. The constitution allows for up to 21.'], sure: '', from: [[P.go, 'See them all']] };
      return { big: String(all.length), say: [cap(many(all.length, 'person', 'people')) + ' in the lists held the office ' + (lead ? 'or title ' : '') + '“' + P.n + '”' + (Q.when ? ' ' + Q.when.say : '') + '.' + (l.length > all.length ? ' Some of them held it more than once.' : ''), O.k === 'president' ? 'Officers who led the country under another title are not counted. With them and the Prime Minister, ' + many(named(N.rulers().map(r => r.t).filter(t => t.o === 'head')).length, 'person', 'people') + ' have led Nigeria since independence.' : ''], rows: P.wide ? null : l.slice(-6).reverse().map(t => row(t, false)), rest: P.wide ? 0 : Math.max(0, l.length - 6), sure: sure(l), from: [[P.go, 'See them all']] };
    },
    /* who held an office: on a day, first, last, now, or all of them */
    function (Q) {
      const O = Q.get('O'); if (!O || Q.all('O').length > 1 || !fits(Q, 'O', 'S M D T first last serve become when under before' + (O.k === 'rep' ? ' L' : '')) || (Q.has('before') && Q.when) || (Q.has('when') && !Q.has('first')) || Q.all('S').length > 1 || (Q.has('under') && !Q.when)) return null;
      if (Q.has('M') && !/^min/.test(O.k)) return null; if (Q.has('D') && O.k !== 'sen') return null; if (O.k === 'rep') return member(Q);
      const P = posts(Q); if (!P) return null; const S = P.s, w = Q.when && Q.when.k !== 'md' ? Q.when : null, lead = /^(president|state|leader|military)$/.test(O.k);
      if (!P.list.length && !(P.rest || []).length) return null;
      const dated = P.list.filter(t => t.A != null || t.B != null);
      if (Q.has('first')) {
        if (O.k === 'state') { const z = N.byId['nnamdi-azikiwe'], t = z.t.filter(x => x.o === 'head'); return { big: 'Nnamdi Azikiwe', people: [z], say: [link(z) + ' became Governor-General ' + 'on ' + N.fmt(t[0].a) + ', in the name of the Queen, and President on ' + N.fmt(t[1].a) + '. The government was led by the Prime Minister, ' + link(N.byId['abubakar-tafawa-balewa']) + '.', 'The first soldier in the office was ' + link(N.byId['johnson-aguiyi-ironsi']) + ' in January 1966.'], sure: 'Sources agree', from: [['o-leaders', 'All leaders of Nigeria']] }; }
        const l = O.k === 'gov' && P.wide ? [] : w ? dated.filter(t => holds(t, ...dates(w))) : dated, t = l[0]; if (!t) return null; const native = /\b(nigerian|indigenous|black|african)\b/.test(Q.raw) && P.list.find(x => /first Nigerian/.test(x.k || '')); if (native) return holders(P, [native], Q); if (/\b(nigerian|indigenous|black|african)\b/.test(Q.raw) && O.k === 'gg') return holders(P, P.list.filter(x => x.p === 'nnamdi-azikiwe'), Q);
        const two = l.filter(x => x.A === t.A);
        const A = holders(P, two, Q); if (lead && t.p === 'nnamdi-azikiwe') A.say.push('The power lay with the Prime Minister, ' + link(N.byId['abubakar-tafawa-balewa']) + '. The first President who led the government was ' + link(N.byId['shehu-shagari']) + ', from 1979.'); return A;
      }
      if (Q.has('last') || Q.has('before')) {
        const t = dated[dated.length - 1], old = t.b === 'now' ? dated.filter(x => x.b !== 'now' && x.p !== t.p).pop() : null; if (P.wide) return null;
        return old ? { big: nm(N.byId[old.p]), people: [N.byId[old.p]], say: [tells(old), 'Now ' + tells(t).replace(/^/, '')].map(s => s.replace(/^Now \[\[/, '[[')), sure: sure([old, t]), from: [[P.go, 'Everyone who held the office']] } : holders(P, [t], Q);
      }
      /* the plural without a date asks for all of them */
      if (!w && (O.many || Q.has('list')) && !P.seats) { if (P.wide || !P.list.length) return null; const l = P.list.slice().reverse(); return { big: cap(many(named(l).length, 'person', 'people')), say: [P.n + ', the latest first.'], rows: l.slice(0, 8).map(t => row(t)), rest: Math.max(0, l.length - 8), sure: sure(l), from: [[P.go, 'See them all']] }; }
      if (P.wide && !P.seats) return null;
      const now = !w || w.k === 'now', [a, b] = now ? [num('now'), num('now')] : dates(w), say = now ? 'today' : w.say;
      if (S && S.state && S.a && b <= num(S.a) && !now) { const old = (S.was || []).map(x => N.places[x[0]]).filter(Boolean)[0]; return { big: full(S) + ' did not exist yet', say: ['It was made on ' + N.fmt(S.a) + (S.f ? ' from ' + S.f : '') + '.'], chips: old ? [chip(old)] : [], sure: '', from: [['s-' + S.i, full(S)]], more: old ? ['Who was governor of ' + old.n + ' ' + w.say + '?'] : [] }; }
      if (S && !S.state && now && S.b) { const l = dated.slice(-1); return l.length ? holders(Object.assign(P, { note: 'The ' + S.n + ' ended on ' + N.fmt(S.b) + '. This is its last name in the lists.' }), l, Q) : null; }
      let l = P.list.filter(t => holds(t, a, b)), others = !l.length && P.rest ? P.rest.filter(t => holds(t, a, b)) : [];
      if (!l.length && others.length) l = others;
      /* an acting holder and the one who follows on the same day do not both count for a day */
      if (l.length) {
        const A = holders(P, l, Q);
        if ((O.k === 'leader' || O.k === 'state') && b > FREE && a < num('1966-01-15')) A.say.push('The Prime Minister led the government. ' + link(N.byId['nnamdi-azikiwe']) + ' was the formal head of the country as Governor-General from November 1960 and as President from October 1963.');
        if (O.k === 'president' && l.every(t => t.p === 'nnamdi-azikiwe')) A.say.push('The government was led by the Prime Minister, ' + link(N.byId['abubakar-tafawa-balewa']) + '.');
        return A;
      }
      if (O.k === 'president' || O.k === 'military' || O.k === 'pm') {
        /* somebody else led the country, under another title */
        const r = N.rulers().filter(x => holds({ ...x.t, A: x.A, B: x.B }, a, b)).map(x => x.t); if (r.length && !now) { const A = holders({ list: [], go: 'o-leaders', n: 'Leader of Nigeria' }, r, Q); A.say.unshift('Nigeria had no ' + { president: 'president', military: 'military ruler', pm: 'prime minister' }[O.k] + ' ' + say + '. This is who led the country.'); return A; }
        if (now) { const t = dated[dated.length - 1]; return holders(Object.assign(P, { note: 'Nobody holds the office today. This is the last name in the lists.' }), [t], Q); }
        return null;
      }
      if (now) { const t = dated[dated.length - 1]; return t ? holders(Object.assign(P, { note: 'The lists name nobody for today. This is the last name in them.' }), [t], Q, { sure: 'A gap in the lists' }) : null; }
      return gap(P, a, b, say);
    },
    /* capitals */
    function (Q) {
      if (!Q.has('capital')) return null; const S = Q.get('S'), C = Q.get('C');
      if (S && S.i === 'lagos' && Q.has('when') && fits(Q, 'capital S when', 'ng leave become')) { const e = eventOn('1991-12-12'); return { big: 'Until 12 December 1991', say: ['[[s-lagos|Lagos]] was the capital of Nigeria until 12 December 1991. Then the seat of government moved to [[s-fct|Abuja]].'], ev: e && e.d, sure: '', from: [['s-lagos', 'Lagos State'], ['s-fct', 'Abuja']] }; }
      if (S && fits(Q, 'capital S', 'T states') && !(S.i === 'fct')) return { big: S.c, say: [S.c + ' is the capital of ' + place(S) + '.' + (S.big && S.big !== S.c ? ' The largest town is ' + S.big + '.' : '')].map(s => (S.state ? s : s.replace(' is the capital', ' was the capital'))), sure: '', from: [['s-' + S.i, full(S)]] };
      if (C && C[1] === 'capital' && (fits(Q, 'capital C', 'states'))) return { big: full(C[0]), say: [C[0].c + ' is the capital of ' + place(C[0]) + '.'], sure: '', from: [['s-' + C[0].i, full(C[0])]] };
      if (fits(Q, 'capital', 'ng T S when become before old') && (!S || S.i === 'fct') && (Q.has('ng') || S)) {
        const e = eventOn('1991-12-12'), was = Q.has('before') || (Q.when && Q.when.b < num('1991-12-12') && Q.when.k !== 'now');
        return { big: Q.has('when') ? '12 December 1991' : was ? 'Lagos' : 'Abuja', say: [(was ? '[[s-lagos|Lagos]] was the capital until 12 December 1991. Then the seat of government moved to [[s-fct|Abuja]].' : '[[s-fct|Abuja]] has been the capital since 12 December 1991. Before that it was [[s-lagos|Lagos]].')], ev: e && e.d, sure: '', from: [['s-fct', 'Abuja'], ['s-lagos', 'Lagos State']] };
      }
    },
    /* states: when made, from what, by whom, their zone, their local governments, their largest town */
    function (Q) {
      const S = Q.get('S'), Z = Q.get('Z'); if (Q.all('S').length > 1) return null; const map = [['borders', 'How the map of Nigeria changed']];
      const step = /^(who|when|under whom|under which|(in )?(what|which) year|which (leader|president|head|government|ruler)|how)\b(?! many).*\b(12|twelve|19|nineteen|21|twenty one|30|thirty|36|thirty six)\b(?: new| more)? states\b/.exec(Q.raw);
      if (step && !S && /\b(creat\w*|ma[dk]e|form\w*|divid\w*|split\w*|carv\w*|ha[sd]|have|get|got|bec[oa]me|reach\w*|introduc\w*)\b/.test(Q.raw)) {
        const n = { twelve: 12, nineteen: 19, 'twenty one': 21, thirty: 30, 'thirty six': 36 }[step[5]] || +step[5], i = STATES_AT.findIndex(y => y[1] === n), y = STATES_AT[i], h = headOn(y[0]), who = /^(who|under|which (leader|president|head|government|ruler))\b/.test(Q.raw);
        if (n !== 36 || !/\b(all|the) (36|thirty six)\b/.test(Q.raw)) return { big: who ? nm(h) : N.fmt(y[0]), people: who ? [h] : [], say: [link(h) + (i ? ' raised the number of states from ' + STATES_AT[i - 1][1] + ' to ' + n + ' on ' : ' divided the regions into the first 12 states on ') + N.fmt(y[0]) + '.'], sure: '', from: map };
        return steps(who);
      }
      if (S && Q.has('states') && fits(Q, 'S states made') && /\b(out of|from)\b/.test(Q.raw)) {
        const n = new RegExp('(^|[^-\\w])' + S.n + '(?![-\\w])'), l = N.world.states.filter(x => x.i !== S.i && x.f && n.test(x.f)); if (!l.length) return null;
        return { big: N.list(l.map(at)), say: l.map(x => place(x) + ' was made from ' + x.f + ' on ' + N.fmt(x.a) + '.'), chips: l.map(chip), sure: '', from: [['borders', 'How the map of Nigeria changed']] };
      }
      if (S && S.state && (fits(Q, 'S made', 'when where states part before') || fits(Q, 'S when states become') || (/^how\b/.test(Q.raw) && (fits(Q, 'S states become', 'how') || fits(Q, 'S made', 'how states')))) || (S && S.state && fits(Q, 'S part', 'when before T states'))) {
        const h = headOn(S.a), who = /^who\b/.test(Q.raw), from = S.f ? S.f.replace(/^the old /, 'the old ') : '';
        return { big: who && h ? nm(h) : Q.has('part') || Q.has('where') ? cap(from) : N.fmt(S.a), people: who && h ? [h] : [], say: [(S.i === 'fct' ? '[[s-fct|The Federal Capital Territory]]' : place(S)) + ' was made on ' + N.fmt(S.a) + (from ? ' from ' + from : '') + (h ? ', under ' + link(h) : '') + '.'], sure: '', from: [['s-' + S.i, full(S)], ['borders', 'How the map of Nigeria changed']] };
      }
      if (fits(Q, 'states made', 'ng when how') && /^(who|when|how|(in )?(what|which) year)\b/.test(Q.raw)) {
        return steps(/^who/.test(Q.raw));
      }
      if (S && S.state && fits(Q, 'S zone', 'where')) return { big: S.z, say: [place(S) + ' lies in the zone ' + S.z + '.'], chips: N.world.states.filter(x => x.z === S.z).map(chip), sure: '', from: [['states', 'The map of the states']] };
      if (Z && fits(Q, 'Z states', 'many')) { const l = N.world.states.filter(x => x.z === Z && x.i !== 'fct'); return { big: Q.has('many') ? cap(many(l.length, 'state')) : N.list(l.map(at)), say: ['The zone ' + Z + ' has ' + many(l.length, 'state') + (Z === 'North Central' ? '. Abuja lies in it too.' : '.')], chips: l.map(chip), sure: '', from: [['states', 'The map of the states']] }; }
      if (S && S.state && fits(Q, 'S lga', 'many states')) return { big: S.lg.length + (S.i === 'fct' ? ' area councils' : ' local government areas'), say: [(S.i === 'fct' ? 'Abuja' : full(S)) + ' has these:'], chips: S.lg.map(l => ({ go: 'b-' + S.i + '.' + N.slug(l), n: l })), sure: '', from: [['s-' + S.i, full(S)]] };
      if (fits(Q, 'lga many') || (fits(Q, 'states lga most') || fits(Q, 'states lga least') || fits(Q, 'S lga most'))) {
        const l = N.world.states.filter(s => s.i !== 'fct').sort((a, b) => b.lg.length - a.lg.length), n = l.reduce((x, s) => x + s.lg.length, 0);
        if (Q.has('many')) return { big: '774', say: ['Nigeria has ' + n + ' local government areas in the 36 states and 6 area councils in Abuja, ' + (n + 6) + ' in all.', full(l[0]) + ' has the most, ' + l[0].lg.length + '. ' + full(l[l.length - 1]) + ' has the fewest, ' + l[l.length - 1].lg.length + '.'], sure: '', from: [['states', 'All states']] };
        const x = Q.has('least') ? l[l.length - 1] : l[0]; return { big: full(x), say: [place(x) + ' has ' + x.lg.length + ' local government areas.'], sure: '', from: [['states', 'All states']] };
      }
      if (S && S.state && fits(Q, 'S town')) return { big: S.big, say: [S.big + ' is the largest town of ' + place(S) + '.' + (S.c !== S.big ? ' The capital is ' + S.c + '.' : '')], sure: '', from: [['s-' + S.i, full(S)]] };
      /* how many states, and which were made in a year */
      if (fits(Q, 'states many', 'T made') && !Q.has('S')) {
        const w = Q.when && !/^(now|md)$/.test(Q.when.k) ? Q.when : null, x = STATES_AT.filter(y => !w || num(y[0]) < (w.a === w.b ? w.a + 0.001 : w.b)).pop();
        if (Q.has('made') && w) { const A = madeIn(w), n = STATES_AT.reduce((n, y, i) => n + (num(y[0]) >= w.a - 0.001 && num(y[0]) < (w.a === w.b ? w.a + 0.001 : w.b) ? y[1] - (i ? STATES_AT[i - 1][1] : 0) : 0), 0); return A && n ? Object.assign(A, { big: cap(N.word(n)), say: A.say.slice(0, 1).concat(parts(A.chips.length, n)) }) : A; }
        if (!x) return { big: 'None yet', say: ['Until 27 May 1967 Nigeria was divided into regions, not states.'], sure: '', from: [['borders', 'How the map of Nigeria changed']] };
        return { big: String(x[1]), say: [w ? 'Nigeria had ' + x[1] + ' states ' + w.say + '. The number had stood since ' + N.fmt(x[0]) + '.' : 'Nigeria has 36 states and the Federal Capital Territory around Abuja. The number has stood since 1 October 1996.', w ? '' : 'It began with 12 in 1967, then came 19 in 1976, 21 in 1987 and 30 in 1991.'], sure: '', from: [['states', 'The map of the states'], ['borders', 'How the map changed']] };
      }
      if (fits(Q, 'states made T') && !Q.has('S') && !/^(now|md)$/.test(Q.when.k)) return madeIn(Q.when);
      const P = Q.get('P'); if (P && P.p && fits(Q, 'states made P', 'many')) { const l = N.world.states.filter(s => s.i !== 'fct' && s.a > '1967' && headOn(s.a) === P.p); if (!l.length) return null; const d = uniq(l.map(s => s.a)), n = STATES_AT.reduce((n, y, i) => n + (headOn(y[0]) === P.p ? y[1] - (i ? STATES_AT[i - 1][1] : 0) : 0), 0); return { big: Q.has('many') ? cap(N.word(n)) : N.list(l.map(at)), people: [P.p], say: Q.has('many') ? ['Under ' + link(P.p) + ' ' + N.word(n) + (n === 12 ? '' : ' more') + ' states were made, on ' + N.list(d.sort().map(N.fmt)) + '.', parts(l.length, n)] : ['States of today that were made under ' + link(P.p) + ', on ' + N.list(d.map(N.fmt)) + '.'], chips: l.map(chip), sure: '', from: [['borders', 'How the map of Nigeria changed']] }; }
    },
    /* where a local government area or a town lies */
    function (Q) {
      const L = Q.get('L'), C = Q.get('C'); if (!Q.has('states') && !Q.has('where') && !Q.has('live')) return null;
      if (L && fits(Q, 'L', 'states where live part lga') && !(Q.has('live') && Q.alt('L', 'G'))) { const l = L.map(x => x[0]); return { big: N.list(l.map(full)), say: l.length === 1 ? [L[0][1] + ' is ' + (l[0].i === 'fct' ? 'an area council in ' : 'a local government area in ') + place(l[0]) + '.'] : ['More than one state has a local government area called ' + L[0][1] + ': ' + N.list(l.map(place)) + '.'], chips: L.map(x => ({ go: 'b-' + x[0].i + '.' + N.slug(x[1]), n: x[1] + ' on the map' + (L.length > 1 ? ', ' + at(x[0]) : '') })), sure: '', from: [['states', 'The map of the states']] }; }
      if (C && fits(Q, 'C', 'states where live part')) return { big: full(C[0]), say: [(C[1] === 'capital' ? C[0].c + ' is the capital of ' : C[0].big + ' is the largest town of ') + place(C[0]) + '.'], sure: '', from: [['s-' + C[0].i, full(C[0])]] };
    },
    /* ethnic groups and their languages */
    function (Q) {
      if (/\b(languages?|linguistic|tribes?|tribal|ethnic)( groups?)? maps?\b|\bmaps? of( the| all)?( nigerian?s?)? (languages|tribes|ethnic groups|peoples)\b/.test(Q.raw)) return { big: 'The language map', say: ['It shows where each language of Nigeria is at home, coloured by language family. There is no map of the peoples themselves, because no census has asked who lives where.'], sure: '', from: [['languages', 'Open the map'], ['peoples', 'The language tree']] };
      if (!N.nat) return null; const S = Q.get('S'), G = Q.get('G'), Z = Q.get('Z'), g = p => ({ go: 'n-' + p.i, n: p.n }), name = p => p.n.replace(/ \(.*\)/, '');
      const wrong = p => { const w = Q.list.find(x => x.t === 'G').w, a = (p.a || []).find(x => squeeze(norm(x)) === w); return a ? ['The name “' + a + '” is one that the atlas advises against. The people are listed as ' + name(p) + '.'] : []; };
      if (S && S.state && (fits(Q, 'S tribe', 'many live states lang where') || (fits(Q, 'S lang', 'many live states') && !(Q.alt('S', 'G') && / the /.test(Q.raw))))) { const l = N.nat.p.filter(p => p.s.includes(S.i)); return l.length ? { big: cap(many(l.length, Q.has('tribe') ? 'ethnic group' : 'people', Q.has('tribe') ? 'ethnic groups' : 'peoples')) + ' in the list', say: ['These peoples are listed for ' + place(S) + ', mostly after the places where their language is at home. Nigerians of many other groups live there too.'], chips: l.slice(0, 24).map(g), chipsRest: Math.max(0, l.length - 24), sure: '', from: [['s-' + S.i, full(S)], ['peoples', 'All ethnic groups']] } : null; }
      if (Z && fits(Q, 'Z tribe', 'many live')) { const st = N.world.states.filter(s => s.z === Z).map(s => s.i), l = N.nat.p.filter(p => p.s.some(i => st.includes(i))); return { big: cap(many(l.length, 'ethnic group')) + ' in the list', say: ['So many peoples are listed for at least one state of the zone ' + Z + '.'], chips: N.world.states.filter(s => s.z === Z).map(chip), sure: '', from: [['peoples', 'All ethnic groups']] }; }
      if (/\b(largest|biggest|smallest|major|main|majority|most (people|common|popular))\b/.test(Q.raw) && Q.has('tribe') && !S && !G && !Z) return { big: 'There is no official count', say: ['The censuses of 1991 and 2006 did not ask about ethnic groups, and Nigeria has not counted its people since. So nobody can say for certain which group is the largest or the smallest.'], sure: 'A gap in the lists', from: [['peoples', 'The peoples and their language tree']] };
      if (fits(Q, 'tribe', 'many lang') && !S && (Q.has('many') || Q.has('list') || Q.has('ng'))) return { big: 'Nobody knows exactly', say: ['This encyclopedia lists ' + N.nat.p.length + ' peoples. Other counts run from 250 to over 400, because each draws the line between a people and a branch of a people in another place.', 'Nigeria has no official list, and the census does not ask.'], sure: 'Sources differ', from: [['peoples', 'The peoples and their language tree']] };
      if (fits(Q, 'lang', 'many') && (Q.has('many') || Q.has('ng')) && !S) return { big: 'Hundreds', say: ['The language tree in this encyclopedia holds the languages of ' + N.nat.p.length + ' peoples. No two counts agree, because some draw the line between a language and a dialect in another place.'], sure: 'Sources differ', from: [['peoples', 'The language tree']] };
      if (!G || Q.all('G').length > 1) return null; const top = N.nat.t[N.nat.way(G)[0]][1], from = [['n-' + G.i, name(G)], ['languages-' + G.i, 'On the map'], ['peoples-' + G.i, 'Its place in the tree']];
      if (Q.has('many') && fits(Q, 'G many lang')) return { big: 'No count of today', say: [G.m ? 'The atlas of 2019 gives these numbers for ' + name(G) + ': ' + G.m + '. They are old, and nobody has counted since.' : 'The sources of this encyclopedia give no number of speakers for ' + name(G) + '.'], sure: '', from };
      if (fits(Q, 'G where', 'live states') || fits(Q, 'G live', 'states where') || fits(Q, 'G states', 'live')) return { big: N.list(G.s.map(i => at(N.places[i]))), say: wrong(G).concat(['The sources list the ' + (norm(name(G)).includes(Q.list.find(x => x.t === 'G').w) || wrong(G).length ? name(G) : G.n) + ' for ' + (G.s.length > 1 ? 'these ' + N.word(G.s.length) + ' states' : 'this state') + (G.u ? '. Most of them live in a neighbouring country' : '') + '.']), chips: G.s.map(i => chip(N.places[i])), sure: '', from };
      if (fits(Q, 'G lang')) return { big: G.l, say: wrong(G).concat(['The language of the ' + name(G) + ' is ' + G.l + '. ' + (top === 'No known relative' ? 'No relative of it is known.' : 'It belongs to the ' + top + ' family.') + (G.x ? ' It is extinct or dying.' : '')]), sure: '', from };
      if (fits(Q, 'G kin') && G.b) return { big: cap(many(G.b.length, 'branch', 'branches')), say: wrong(G).concat([N.list(G.b) + '.']), sure: '', from };
    },
    /* a time with a name of its own */
    function (Q) {
      const E = Q.get('E'); if (!E || Q.all('E').length > 1) return null; const big = d => (d === 'now' ? 'today' : N.fmt(d)), A = { say: [E.s], sure: '', from: [[E.go, 'Read more']] };
      if (fits(Q, 'E long', 'serve last')) return Object.assign(A, { big: N.length(num(E.b) - num(E.a)) + (E.b === 'now' ? ' so far' : '') });
      if (!fits(Q, 'E when', 'become leave made happened')) return null;
      return Object.assign(A, { big: Q.has('become') || Q.has('made') ? big(E.a) : Q.has('leave') && E.b !== 'now' ? big(E.b) : big(E.a) + ' to ' + big(E.b) });
    },
    /* who won an election, in the whole country or in one state */
    function (Q) {
      const w = Q.when, e = w && w.k === 'year' && N.world.elec.find(x => String(x.y) === w.d); if (!e || (Q.has('O') && Q.get('O').k !== 'president')) return null; const no = x => x.toLocaleString('en'), D = (N.electNow || {})[e.y], S = Q.get('S'), per = v => ' (' + (v / (e.seats || e.valid) * 100).toFixed(1) + ' per cent)';
      const from = [['election-' + e.y, 'The election of ' + e.y + ', state by state']], line = c => (c.p ? '[[p-' + c.p + '|' + c.n + ']]' : c.n) + ' ' + no(c.v) + (e.m === 'seats' ? ' seats' : ' votes') + per(c.v);
      if (S && Q.all('S').length === 1 && fits(Q, 'S win T', 'vote O') && e.m === 'votes') {
        const r = D && D[S.i]; if (!r) return e.w ? null : { big: 'No results by state', say: [e.y === 2007 ? 'The electoral commission never published the results by state.' : 'No list by state was found that could be checked.'], sure: '', from };
        const o = e.c.map((c, i) => i).sort((a, b) => r[b] - r[a]), sum = e.y === 1979 ? 100 : r[e.c.length], c = e.c[o[0]];
        return { big: c.n, people: c.p ? [N.byId[c.p]] : [], say: ['In ' + N.fmt(e.d).slice(-4) + ' ' + o.slice(0, 3).map(i => e.c[i].n + ' had ' + (r[i] / sum * 100).toFixed(1) + ' per cent').join(', ') + ' in ' + N.unitName(S.i, e.d) + '.' + (e.y === 1993 ? ' The election was cancelled.' : '')], sure: '', from: [['election-' + e.y + '-' + S.i, 'The election of ' + e.y + ' on the map']] };
      }
      if (e.m !== 'votes' || e.y === 1993 || !(fits(Q, 'win T', 'vote O') || fits(Q, 'win vote T', 'O'))) return null; const p = N.byId[e.c[0].p];
      return { big: nm(p), people: [p], say: [e.c.slice(0, 4).map(line).join('; ') + '.'], sure: '', from };
    },
    /* the same for the elections that had no winner */
    function (Q) {
      if (!Q.when || Q.when.k !== 'year' || !(fits(Q, 'win T', 'vote O') || fits(Q, 'win vote T', 'O'))) return null; if (Q.has('O') && Q.get('O').k !== 'president') return null;
      if (Q.when.d === '1993') { const e = eventOn('1993-06-12'), f = eventOn('1993-06-23'); return { big: 'No winner was declared', say: [e.s, f.s], star: starOf('moshood-abiola'), sure: '', from: [['election-1993', 'The election of 1993, state by state']] }; }
      const h = N.world.how.find(x => x.h === 'E' && new RegExp('election of \\w+ ' + Q.when.d + '\\b').test(x.t) && x.p !== 'abubakar-tafawa-balewa'); if (!h) return null; const p = N.byId[h.p];
      return { big: nm(p), people: [p], say: [link(p) + ' ' + h.t[0].toLowerCase() + h.t.slice(1) + ' and took office on ' + N.fmt(h.a) + '.'], sure: '', from: [['p-' + p.i, 'The article']] };
    },
    /* what happened on a day, in a month or in a year */
    function (Q) {
      const w = Q.when && Q.when.k === 'now' && Q.has('happened') ? { k: 'md', d: N.today.slice(5), say: 'on ' + N.fmt(N.today).replace(/ \d{4}$/, '') } : Q.when; if (!w || w.k === 'now' || w.k === 'before' || !(fits(Q, 'T happened', 'when') || (fits(Q, 'T') && Q.types.length === 1 && w.k !== 'span'))) return null;
      if (w.k === 'md') { const l = N.dayLines(w.d).slice().sort((a, b) => a.w - b.w || a.y - b.y).slice(0, 6).sort((a, b) => a.y - b.y); return l.length ? { big: cap(w.say.slice(3)), say: ['The encyclopedia has this for the day, in different years.'], lines: l.map(x => [x.y, x.html]), sure: '', from: [['day', 'Who was in charge on any day']] } : null; }
      const inn = d => (w.k === 'day' ? d === w.d : w.k === 'month' ? d.startsWith(w.d) : w.k === 'year' ? d.startsWith(w.d) : num(d) >= w.a && num(d) < w.b), kids = N.kids();
      const ev = N.world.events.filter(e => inn(e.d)).map(e => ({ d: e.d, go: 'timeline', ev: e.d, n: e.t, big: e.big ? 0 : 1 })), hy = N.world.chapters.flatMap(c => c.e.map((e, i) => ({ d: e[0].slice(0, 10), go: 'h-' + c.i + '--' + (i + 1), n: e[1], big: 2, off: kids && !e[3] }))).filter(e => !e.off && inn(e.d) && !ev.some(x => x.d === e.d && w.k !== 'day'));
      const lead = N.rulers().filter(r => r.A < (w.a === w.b ? w.a + 0.001 : w.b) && r.B > w.a), all = ev.concat(hy), pick = all.slice().sort((a, b) => a.big - b.big).slice(0, w.k === 'day' ? 4 : 7).sort((a, b) => (a.d < b.d ? -1 : 1));
      if (!all.length && !lead.length) return null; if (w.k === 'day' && ev.length && hy.length) { const big = x => norm(x).split(' ').filter(y => y.length > 3 && !F.STOP.has(y)), t = new Set(ev.flatMap(e => big(e.n)).map(F.key)), same = hy.filter(e => hy.length === 1 || big(e.n).some(y => t.has(F.key(y)))); [all, pick].forEach(l => same.forEach(e => l.includes(e) && l.splice(l.indexOf(e), 1))); }
      const say = lead.length ? [lead.length < 4 ? N.list(lead.map(r => link(r.p))) + (lead.length > 1 ? ' led Nigeria, one after the other.' : ' led Nigeria.') : ''] : [];
      return { big: cap(w.say.replace(/^(in|on) /, '')), say: all.length ? say : ['The encyclopedia tells of nothing ' + (w.k === 'day' ? 'on this day.' : 'in this time.')].concat(say), rows: pick.map(e => ({ go: e.go, ev: e.ev, n: e.n, s: N.fmt(e.d) })), rest: Math.max(0, all.length - pick.length), sure: '', from: [['timeline', 'The timeline'], ['h-events', 'The history by date']], day: w.k === 'day' ? w.d : '' };
    },
    /* coups: how many, which, against whom and by whom. A plot that rests on an accusation is never counted as a coup */
    function (Q) {
      const C = N.world.coups, P = Q.get('P'), kids = N.kids(), from = [['coups', 'Coups and plots']], line = c => ({ go: 'coup-' + c.i, n: c.t, s: c.w + (c.y === 'failed' ? ', failed' : '') });
      const inn = c => { const w = Q.when; if (!w || w.k === 'now' || w.k === 'md') return true; const x = num(c.d); return w.a === w.b ? c.d.startsWith(w.d) : x >= w.a - 0.001 && x < w.b; };
      if (P && P.p && !Q.yes && Q.all('P').length === 1 && (fits(Q, 'P topple', 'coup led how when leave T why O') || (Q.has('why') && fits(Q, 'P leave', 'why led')) || (Q.has('how') && fits(Q, 'P leave', 'how led')) || fits(Q, 'P coup', 'led when topple T')) && !(Q.has('when') && !Q.has('coup'))) {
        const on = C.filter(c => c.fa.includes('[[p-' + P.p.i + '|')), tried = /\b(tried|attempt\w*|plan\w*|plot\w*|want\w*)\b/.test(Q.raw), gone = !tried && (/overthr|oust|toppl|depos|remov|sack|kick/.test(Q.raw) || Q.has('leave')), killed = c => c.y === 'failed' && P.p.d === c.d, l = on.filter(c => c.y === 'fell' || killed(c) || (c.y === 'failed' && !gone));
        if (!l.length) {
          const all = N.rulers(), mine = all.filter(x => x.t.p === P.p.i && x.kind !== 'B'), last = nm(P.p).replace(/ \(.*\)/, '').split(' ').pop(); if (!mine.length) return null; const say = [], ends = [];
          if (tried || /\bcoups?\b/.test(Q.raw)) { const p = on.filter(c => c.y === 'plot'); return { big: 'No coup is known', say: (p.length ? p.map(c => 'People were accused of a plot: [[coup-' + c.i + '|' + c.t + ']], ' + c.w + '. ' + c.fo) : ['The encyclopedia tells of no coup against ' + link(P.p) + '.']), sure: '', from }; }
          mine.forEach(function (x) {
            const next = all[all.indexOf(x) + 1], how = next && N.world.how.find(h => h.p === next.t.p && h.a === next.t.a), dead = P.p.d && Math.abs(num(P.p.d) - x.t.B) < 0.02; say.push(tells(x.t));
            if (x.t.b === 'now') ends.push('Still in office'); else if (dead) { ends.push('Died in office'); say.push(link(P.p) + ' died on ' + N.fmt(P.p.d) + (P.p.dp ? ' in ' + P.p.dp : '') + '.'); } else if (how) { const e = /election of .+$/.exec(how.t); ends.push(how.h === 'E' && e ? 'After the ' + e[0] : /stepped down/.test(how.t) ? 'Stepped down' : 'Handed over'); say.push(link(N.byId[next.t.p]) + ' ' + how.t[0].toLowerCase() + how.t.slice(1) + '.'); }
          });
          const f = on.filter(c => c.y === 'failed'); if (f.length) say.push('An attempt failed: [[coup-' + f[0].i + '|' + f[0].t + ']], ' + f[0].w + '.');
          return ends.length ? { big: Q.has('leave') || ends[0] === 'Died in office' || ends[0] === 'Still in office' ? ends.join(', ') : 'No coup removed ' + last, people: [P.p], say, sure: '', from: [['coups', 'Coups and plots'], ['o-leaders', 'All leaders']] } : null;
        }
        return l.length === 1 ? { big: N.bare(l[0].fb).replace(/,? among them /, ': '), say: ['[[coup-' + l[0].i + '|' + l[0].t + ']], ' + l[0].w + '.', kids ? l[0].k : l[0].s, l[0].fo], sure: '', from: [['coup-' + l[0].i, l[0].t]] } : { big: cap(many(l.length, 'coup')), rows: l.map(c => ({ go: 'coup-' + c.i, n: c.t, s: c.w + '. ' + N.bare(c.fb) })), say: [], sure: '', from };
      }
      if (!Q.has('coup') || P) return null; const bad = /\b(fail\w*|attempt\w*|plots?)\b/.test(Q.raw), good = /\bsuccessful\b/.test(Q.raw), l = C.filter(inn), a = l.filter(c => c.y === 'fell'), b = l.filter(c => c.y === 'failed'), p = l.filter(c => c.y === 'plot'), when = Q.when && !/^(now|md)$/.test(Q.when.k) ? ' ' + Q.when.say : ' since independence';
      if (fits(Q, 'coup', 'many ng T happened last become made serve') && (Q.has('many') || O_MANY.test(Q.raw)) && !Q.has('last')) {
        const main = bad && !good ? b : a, rest = bad && !good ? a : b;
        return { big: main.length ? cap(N.word(main.length)) + (bad && !good ? ' failed ' + (main.length === 1 ? 'attempt' : 'attempts') : ' ' + (main.length === 1 ? 'coup' : 'coups')) : 'None', say: [(a.length ? cap(many(a.length, 'government')) + (Q.when && !/^(now|md)$/.test(Q.when.k) ? ' fell' : ' ' + (a.length > 1 ? 'have' : 'has') + ' fallen') + ' to a coup' : 'No government fell to a coup') + when + '. ' + (b.length ? cap(many(b.length, 'more attempt')) + ' failed.' : 'No other attempt is recorded.'), p.length ? 'In ' + many(p.length, 'other case') + ' somebody was accused of a plot. Those are not counted, because not all were proved.' : ''], rows: main.concat(good || bad ? [] : rest).slice(0, 10).map(line), sure: '', from };
      }
      if (fits(Q, 'coup last', 'when ng happened')) { const c = C.filter(x => x.y === 'fell').pop(), f = C.filter(x => x.y !== 'plot' && x.d > c.d); return { big: c.w, say: ['[[coup-' + c.i + '|' + c.t + ']]. ' + (kids ? c.k : c.s)].concat(f.length ? ['Later attempts failed: ' + f.map(x => '[[coup-' + x.i + '|' + x.t + ']], ' + x.w).join('; ') + '.'] : []), sure: '', from }; }
      if (fits(Q, 'coup T', 'happened led when') && l.length === 1) return coupSay(l[0], Q);
      if (fits(Q, 'coup T', 'happened when') && Q.yes) return { big: 'None in the lists', say: ['The encyclopedia tells of no coup ' + Q.when.say.replace(/^(in|on) /, '$1 ') + '.'], sure: '', from };
    },
    /* an event with a name of its own: its date, what happened, who was behind it */
    function (Q) {
      const V = Q.get('V'); if (!V || Q.all('V').length > 1) return null; const C = V.id.startsWith('coup-') ? N.world.coups.find(c => 'coup-' + c.i === V.id) : N.world.coups.find(c => c.d === V.day && c.y !== 'plot' && /coup|attempt/.test(Q.list.find(x => x.t === 'V').w));
      if (C && (fits(Q, 'V led') || fits(Q, 'V many died') || fits(Q, 'V died'))) return coupSay(C, Q);
      const I = F.index(), E = V.ev && eventOn(V.ev), text = V.tx.filter(t => !I.sort[t]).map(t => I.texts[t])[0] || '', other = (names().get(Q.list.find(x => x.t === 'V').w) || []).some(x => /^[XPSGO]$/.test(x.t));
      if (E && (E.p || []).length && fits(Q, 'V', 'become ng') && /^(who|which|whom)\b/.test(Q.raw)) { const l = E.p.map(i => N.byId[i]).filter(Boolean); if (l.length) return { big: V.n, people: l.slice(0, 1), say: [N.fmt(V.day) + '. ' + (N.kids() ? text : E.s)], ev: V.ev, sure: '', from: [['timeline', 'On the timeline', V.ev]] }; }
      const ok = (Q.has('when') && fits(Q, 'V when', 'happened become made ng')) || (Q.has('happened') && fits(Q, 'V happened', 'ng')) || (fits(Q, 'V', 'ng') && /^(what|when) (is|was|were|are)\b/.test(Q.raw) && !(other && /^what/.test(Q.raw))); if (!ok) return null;
      return { big: Q.has('when') ? N.fmt(V.day) : V.n, say: [(Q.has('when') ? V.n + '. ' : N.fmt(V.day) + '. ') + lines(text, 300)], ev: V.ev, sure: '', from: [[V.go, V.k === 'history' && V.id[0] === 't' ? 'On the timeline' : V.n, V.ev]] };
    },
    /* the entries that carry a founding date of their own */
    function (Q) {
      const x = Q.get('X'); if (!x || Q.all('X').length > 1 || !fits(Q, 'X when made')) return null; const a = String(x.w).split('..')[0]; if (!a || !/^(organization|company|asset-manager|government)$/.test(N.cats[x.c].i) || !/\.\./.test(x.w)) return null;
      return { big: N.fmt(a), say: [lines(N.bare(N.kids() ? x.own.k : x.own.t), 260)], star: x, sure: '', from: [['star-' + x.i, x.n]] };
    }
  ];
  const O_MANY = /\b(coups|attempts|plots|list|all|every)\b/;
  /** the first sentences of a text, about so many letters */
  function lines(text, most) { if (!text || text.length <= most) return text || ''; const p = text.match(/[^.!?]+(?:[.!?](?!\s|$)[^.!?]*)*[.!?]+["”’)]*\s*/g) || [text]; let out = p[0]; for (const x of p.slice(1)) { if ((out + x).length > most) break; out += x; } return out.trim(); }
  function coupSay(c, Q) {
    const kids = N.kids(), from = [['coup-' + c.i, c.t]], plot = c.y === 'plot' ? 'This was an accusation. ' : '';
    if (Q.has('died') && /^(who|whom)\b/.test(Q.raw) && !kids) return { quote: N.esc(lines(N.bare(c.s), 420)), page: F.index().at['coup-' + c.i], v: 1, say: [plot + 'Deaths: ' + c.fd], sure: '', from };
    if (Q.has('died')) return { big: lines(N.bare(c.fd), 60).replace(/\.$/, ''), say: [plot + '[[coup-' + c.i + '|' + c.t + ']], ' + c.w + '.', N.bare(c.fd).length > 60 ? c.fd : '', !kids && /\b(number|dead|died|killed|counts?)\b/.test(c.q || '') ? c.q : ''], sure: '', from };
    if (Q.has('led')) return { big: N.bare(c.fb).replace(/,? among them /, ': '), say: [plot + '[[coup-' + c.i + '|' + c.t + ']], ' + c.w + '. ' + (kids ? c.k : c.s), c.fo], sure: '', from };
    return { big: c.t, say: [c.w + '. ' + plot + (kids ? c.k : c.s), c.fo], sure: '', from };
  }
  const starOf = i => { const G = N.graphNow(); return G && G.by[i]; };
  function partyStar(y) { const G = N.graphNow(), n = G && G.all.find(x => x.own && x.own.p && x.own.p.split(', ').includes(y)); return n ? [['star-' + n.i, n.n]] : [['people', 'People in the lists']]; }
  /** why the states of today that date from a day are more or fewer than were made then */
  const parts = (l, n) => (l > n ? 'The list is longer, because both parts of a divided state date from then.' : l < n ? 'The list is shorter, because the others have been divided or renamed since.' : '');
  /** all the states of today, step by step */
  function steps(who) {
    const l = STATES_AT.map(y => ({ d: y[0], n: y[1], h: headOn(y[0]) })), own = uniq(l.map(x => x.h.i)).map(i => N.byId[i]);
    return { big: who ? N.list(own.map(nm)) : 'In five steps, from 1967 to 1996', say: ['Every state of Nigeria was made by a military government.'], rows: l.map(x => ({ p: x.h, s: N.fmt(x.d) + ': ' + (x.d < '1968' ? 'the first 12 states, in place of the regions' : x.n + ' states') })), sure: '', from: [['borders', 'How the map of Nigeria changed']] };
  }
  function madeIn(w) {
    const l = N.world.states.filter(s => s.i !== 'fct' && num(s.a) >= w.a - 0.001 && num(s.a) < (w.a === w.b ? w.a + 0.001 : w.b)), d = uniq(l.map(s => s.a)).sort();
    if (!l.length) return { big: 'None', say: ['No state of today was made ' + w.say + '. States were made in 1967, 1976, 1987, 1991 and 1996.'], sure: '', from: [['borders', 'How the map of Nigeria changed']] };
    return { big: N.list(l.map(at)), say: d.map(function (x) { const e = eventOn(x), h = headOn(x); return N.fmt(x) + (e ? ': ' + e.t : '') + (h ? ', under ' + link(h) : '') + '.'; }).concat(d[0] < '1987' ? ['These are the states of today that date from then. Others have been divided or renamed since.'] : []), chips: l.map(chip), sure: '', from: [['borders', 'How the map of Nigeria changed']] };
  }
  /** a member of the House of Representatives today */
  function member(Q) {
    const H = F.data('house'), S = Q.get('S'), L = Q.get('L'); if (!H || (Q.when && Q.when.k !== 'now') || Q.has('first') || Q.has('last')) return null;
    const words = Q.list.filter(x => x.t === 'L').map(x => x.w); if (!words.length || !L) return S ? { big: H.filter(m => m[0] === S.i).length + ' members', say: [full(S) + ' has ' + H.filter(m => m[0] === S.i).length + ' seats in the House of Representatives. The hall shows who sits in them.'], sure: '', from: [['a-10', 'The House elected in 2023']], hall: S.i } : null;
    const l = H.filter(m => L.some(x => x[0].i === m[0]) && (' ' + norm(m[1]) + ' ').includes(' ' + words[0] + ' ')); if (!l.length) return null;
    return { big: l.length === 1 ? l[0][2] || 'The seat is empty in the list' : cap(many(l.length, 'member')), rows: l.length > 1 ? l.map(m => ({ go: m[5] ? 'p-' + m[5] : 'a-10', n: m[2], s: m[1] + ', ' + at(N.places[m[0]]) + (m[4] ? ', ' + m[4] : '') })) : null, say: l.length === 1 ? ['Elected in 2023 to the House of Representatives for ' + l[0][1] + ', ' + full(N.places[l[0][0]]) + (l[0][4] ? ', for the ' + (N.partyNames[l[0][4]] || l[0][4]) : '') + '.'] : [], sure: 'One source', from: [['a-10', 'The House elected in 2023']] };
  }
  /** how two entries of the galaxy are connected: directly, or through one other */
  function linked(a, b) {
    const G = N.graphNow(); if (!G) return null; const id = x => (x.p ? x.p.i : x.star ? x.star.i : x.own ? x.i : x.state !== undefined || x.c !== undefined && x.lg ? 'st-' + x.i : x.i), A = G.by[id(a)] || G.by['st-' + a.i], B = G.by[id(b)] || G.by['st-' + b.i]; if (!A || !B || A === B) return null;
    const other = (e, n) => (e.a === n ? e.b : e.a), base = { people: [A, B].filter(x => x.p).map(x => x.p), from: [['star-' + A.i, A.n + ' in the galaxy'], ['star-' + B.i, B.n + ' in the galaxy']], sure: '' };
    const e = A.e.find(x => other(x, A) === B); if (e) { const s = N.kids() || !e.t ? '' : N.bare(e.t); return Object.assign(base, { big: 'Directly', say: [s || A.n + ': ' + (e.a === A ? e.l[0] : e.l[1]) + '.'] }); }
    const near = new Map(A.e.map(x => [other(x, A), x])), via = B.e.map(x => ({ x: other(x, B), f: x })).filter(y => near.has(y.x)).map(y => ({ ...y, e: near.get(y.x) })).sort((p, q) => (q.e.auto ? 0 : 2) + (q.f.auto ? 0 : 2) - q.x.e.length / 400 - ((p.e.auto ? 0 : 2) + (p.f.auto ? 0 : 2) - p.x.e.length / 400));
    if (!via.length) return Object.assign(base, { big: 'No connection found', say: ['The galaxy shows no direct connection between ' + A.n + ' and ' + B.n + ', and none through one other entry.'] });
    const rel = (e, n, o) => (e.a === n ? e.l[1] : e.l[0]);
    return Object.assign(base, { big: 'Through ' + via[0].x.n, say: ['The galaxy shows no direct connection, but ' + (via.length === 1 ? 'one entry stands' : many(Math.min(via.length, 99), 'entry', 'entries') + ' stand') + ' between them.'], rows: via.slice(0, 4).map(y => ({ go: y.x.p ? 'p-' + y.x.p.i : 'star-' + y.x.i, n: y.x.n, s: A.n + ': ' + rel(y.e, y.x) + '. ' + B.n + ': ' + rel(y.f, y.x) + '.' })), rest: Math.max(0, via.length - 4) });
  }

  /* corruption: the cases that name a person, each with how it ended, or that there is none. To be named is never told as guilt */
  const CORR = /\b(corrupt\w*|scandals?|brib\w*|embezzl\w*|loot\w*|launder\w*|convicted|forfeit\w*|drugs?|heroin|narcotics?|stole|steal|stolen|fraud\w*|thief|efcc|icpc|money cases?)\b/;
  function guilt(text) {
    const raw = norm(String(text).replace(/[’‘`´]/g, "'").replace(/'s\b/gi, '')); if (String(text).length > 160 || !CORR.test(raw)) return null;
    const Q = read(text).find(q => q.all('P').length === 1 && !q.get('X') && !q.get('S') && (!q.when || q.when.k === 'now')), who = Q && Q.get('P'), P = who && who.p, C = N.world.cases, from = [['cases', 'Corruption cases']], n = k => C.filter(c => c.y === k).length;
    if (who && !P) return null;
    if (!P) return /^(how many|list|show|what|which|who)\b.*\b(corrupt\w*|efcc)\b.*\b(cases?|scandals?|politicians?|governors?|ministers?|convicted|charged|accused|sentenced)\b|^(corruption|corruption cases?|corruption scandals?|corrupt politicians)( (in|of) nigeria)?$|^who (was|were) convicted\b.*\bcorruption\b/.test(raw) ? { big: C.length + ' cases since 1943', say: ['In ' + N.word(n('stands')) + ' of them a conviction still stands. ' + cap(N.word(n('undone'))) + ' convictions were cancelled or pardoned, ' + N.word(n('freed')) + ' cases ended without guilt, ' + n('trial') + ' are in court now, and ' + n('accused') + ' never came to a verdict. In ' + N.word(n('money')) + ' more, money or property was given up without a conviction.'], people: [], sure: '', from, sig: 'cases' } : null;
    const own = N.casesWith(P.i), kind = c => (c.h && c.h[P.i]) || c.y, on = own.filter(c => kind(c) !== 'said');
    if (!on.length) return { big: 'No case is listed', say: ['The encyclopedia lists no corruption case against ' + link(P) + '. It lists only cases that a court, a panel, a parliament or an agency dealt with, or named documents.' + (P.x ? ' The article may tell of other matters.' : '')], people: [P], sure: '', from, sig: 'cases' };
    return { big: cap(many(on.length, 'case')) + (on.length === 1 ? ' names ' : ' name ') + who.n, people: [P], say: ['To be named in a case is not to be guilty of it. Each one tells how it ended.'], rows: on.map(c => ({ go: 'case-' + c.i, n: c.t, s: c.w + '. ' + N.caseKind(kind(c)) })), sure: '', from, sig: 'cases' };
  }
  /** the answer to a question, or null when it is not understood. Q.sig is kept for the tests */
  N.ask = function (text) { const T = N.tongue && String(text).length < 161 ? N.tongue(text) : null; let A = T && T.plain ? T : answer(text) || guilt(text); if (T && (!A || A.quote)) A = T; if (A) { A.say = (A.say || []).filter(Boolean); A.from = A.from || []; A.people = A.people || []; } return A; };
  function answer(text) {
    if (String(text).length > 160) return null;
    const known = asked(norm(String(text).replace(/[’‘`´]/g, "'").replace(/\b(who|what|when|where|how|why)'?s\b/gi, '$1 is'))); if (known) return known;
    const all = read(text), end = /^what (?:has |had |ever |really )?(?:happened|became) (?:to|of) (.+)$/.exec(norm(text)), dead = w => { const Q = read('how did ' + w + ' die').find(Q => Q.all('P').length === 1 && fits(Q, 'P died', 'how')); return Q && Q.get('P').d; }, top = end && !dead(end[1]) && F.run(end[1]).hits[0], whom = end && (top ? top.p.k === 'people' && top.p.names.some(n => (' ' + n + ' ').includes(' ' + end[1] + ' ')) && norm(top.p.n) : end[1]), last = whom && dead(whom), then = last ? answer('how did ' + whom + ' die') : null;
    if (then) return then.big === 'Not told here' ? Object.assign(then, { big: 'Died ' + (last.length === 10 ? 'on ' : 'in ') + N.fmt(last) }) : then;
    for (const kind of KINDS) for (const Q of all) { let A = null; try { A = kind(Q); } catch (e) { console.error(e); } if (A) { A.sig = Q.sig; return A; } }
    const l = /^[a-z]+$/.test(norm(text)) && spelled(norm(text)); if (l) return Object.assign(l, { sig: 'letters' });
    /* "who is Aliko Dangote" only names one thing. Its own page, first in the results and with its facts beside them, is the answer, and not what another page says about it */
    if (all.some(Q => { const l = Q.list.filter(x => !/^(who|what|mean)$/.test(x.t)); return l.length === 1 && /^[A-Z]$/.test(l[0].t); })) return null;
    const b = bondOf(all), told1 = b && bonded(b, all[0].raw); if (told1) return told1;
    const A = search(text, all, b), D = !A && all.find(Q => Q.all('P').length === 1 && /^(how|who|why|what)\b/.test(Q.raw) && fits(Q, 'P died', 'how led why made')), P = D && D.get('P'); if (!P) return A;
    const L = P.p ? link(P.p) : '[[' + P.go + '|' + P.n + ']]', old = P.b && P.d ? N.age(P.b, P.d) : null, about = { people: P.p ? [P.p] : [], star: P.star, sure: '', from: [[P.go, 'The article']], sig: 'fate' };
    /* the timeline may tell of the day */
    const I = F.index(), e = P.p && P.d && N.world.events.find(x => x.d === P.d && (x.p || []).includes(P.p.i)), day = e && I.at['t-' + e.d], told = day && day.tx.filter(x => !I.sort[x]).map(x => I.texts[x])[0];
    if (told) return Object.assign(about, { quote: (endOf(told, P.p.n, P.d) < 0 ? '<b>' + N.esc(day.n) + '.</b> ' : '') + N.esc(lines(told, 420)), page: day, say: [], from: [[day.go, day.n, day.ev]], v: 1 });
    return Object.assign(about, P.d ? { big: 'Not told here', say: [L + ' died ' + (P.d.length === 10 ? 'on ' : 'in ') + N.fmt(P.d) + (P.dp ? ' in ' + P.dp : '') + (old ? ', aged ' + old : '') + '.'] } : { big: 'No date of death here', say: ['The encyclopedia has no date of death for ' + L + '. It does not follow every person from day to day, so this proves nothing.'] });
  }

  /* ---------- questions that only the texts can answer ---------- */
  const WHEN = /^(when|since when|(in |on )?(what|which) (year|date|day|month)|what (is|was) the (date|year|day)|date of)\b/, COUNT = /^(how (many|much|big|large)|what (is|was) the (number|death toll|population)|(number|death toll|casualties|population)\b)/, ASKS = /^(why|how|who|whom|whose|what|which|where|when|did|do|does|was|were|is|are|has|have|can|could|explain|describe|tell)\b/;
  /* these words say little about what is looked for, so an answer may do without them */
  const LIGHT = new Set('year date day month time say said says think thought tell told go went gone gain gained get got obtain obtained achieve achieved happen happened occur occurred take took place nigeria nigerian nigerias country people person cause caused causes reason reasons result results main come came really actually exactly first introduce introduced become becomes became reach reaches reached arrive arrives arrived'.split(' '));
  /** where a text tells that this person died, or -1. Others die in the texts too, so the person must be the one of whom the sentence says it: "Bola Ige was shot", "Biafra shot him".
      own: the text stands on the page of this person, so "he" is the person; short: one of the short lives of the history, "Killed in May 1968".
      A sentence with another year than that of the death speaks of somebody else */
  const END = '(?:killed|shot|murdered|hanged|executed|assassinated)';
  function endOf(text, name, d, own, short) {
    const parts = name.replace(/ \(.*\)/, '').split(' ').map(w => w.replace(/[^\p{L}'’-]/gu, '')).filter(w => /^\p{Lu}.{2}/u.test(w)), me = '(?:' + (own ? parts : parts.slice(-1)).join('|') + ')(?:-\\w+)?', before = "(?:[A-Z][\\w.'’-]* ){0,4}", ends = '(?:\\w+ )?(?:died|dies|fell in|(?:was|is) (?:\\w+ )?' + END + ')\\b';
    const who = (own ? '(?:[Hh]e|[Ss]he|' : '(?:') + before + me + '(?:, [^,.;]{3,90},)?)', says = ['(?:^|, |; |\\band |\\bbut |\\d )' + who + ' ' + ends, '\\b' + me + '\\b[^.;]{0,90}\\bwere\\b[^.;]{0,60}\\b' + END + '\\b', '\\b(?:kill|kills|shoot|shoots|' + END + ') (?:the (?:[\\w-]+,? ){1,3})?' + before + me + '\\b(?! (?:College|University|Street|Road|Airport|Stadium|government))'];
    if (own) says.push('^' + who + '\\b.*\\band ' + ends, '\\b(?:kill|shoot|' + END + ') (?:him\\b|her(?=[.,;]| (?:in|on|at|by|with|for|and|when|as|near|dead|outside)\\b))');
    if (short) says.push('(?:^|\\band |, )(?:[Dd]ied|(?:was |then |[Ww]as then )?(?:[Kk]illed|[Ss]hot|[Mm]urdered|[Hh]anged|[Ee]xecuted|[Aa]ssassinated)(?! (?:the|his|her|its|their|him|many|several|people|\\d|[A-Z])))\\b');
    const all = says.map(x => new RegExp(x)); let at = -1, i = 0;
    text.split(/(?<=[.!?]["”’)]*)\s+/).forEach(function (s) { const y = s.match(/\b(?:1[89]|20)\d\d\b/g); i = Math.max(i, text.indexOf(s, i)); if (!(d && y && !y.includes(d.slice(0, 4))) && all.some(x => x.test(s))) at = i; });
    return at;
  }
  /* what people write before a name */
  const BEFORE = new Set('president general gen colonel col lieutenant major maj brigadier captain capt admiral marshal commodore chief sir dr doctor prof professor alhaji alhaja mallam malam mr mrs ms miss barrister engineer senator governor minister premier prime vice head state former late honourable hon pastor bishop archbishop reverend rev sheikh sheik imam sultan emir oba king queen prince princess politician activist really actually exactly'.split(' '));
  /* a killing, a death or a family tie: such a word must stand in one sentence with the name that was asked for, or a passage would put it on somebody else */
  const DEATH = new Set('kill killed murder murdered assassinate assassinated die died dies dead death shot executed hanged'.split(' ').map(F.key)), TIED = new Set('kill killed murder murdered assassinate assassinated die died dies dead death shot executed hanged father mother wife wives husband son sons daughter daughters brother brothers sister sisters parents parent children child married marry marriage uncle aunt nephew niece cousin grandson grandfather widow'.split(' ').map(F.key));
  /* "who removed Babangida": the person must be the one to whom it was done, and not the one who did it to others */
  const ACT = /^(remov|overthr|toppl|oust|depos|arrest|jail|imprison|impeach|defeat|beat|sack|dismiss|suspend|appoint|replac|pardon|releas|freed|attack|kidnap|accus|sentenc|detain|banish|exil|betray)/;
  function doneTo(text, name, stem, own) {
    const last = name.replace(/ \(.*\)/, '').split(' ').filter(w => /^\p{Lu}.{2}/u.test(w)).slice(-1)[0] || name, me = '(?:' + last + (own ? '|him|her' : '') + ')\\b', x = new RegExp('\\b' + stem + '\\w* (?:(?!(?:and|but|with|by|for|under|after|like|as|from|because)\\b)[\\w,’\'-]+ ){0,3}' + me + '|\\b(?:' + last + (own ? '|[Hh]e|[Ss]he' : '') + ')\\b[^.;,]{0,40}\\b(?:was|were|been|be) (?:\\w+ ){0,3}' + stem, 'i');
    return text.split(/(?<=[.!?]["”’)]*)\s+/).some(s => x.test(s));
  }
  /* words that lead to a reason */
  const REASON = /\b(because|since|so that|so|therefore|wanted|feared|led to|in revenge|revenge|in order|reason|afraid|angry|protest|against|after|refused|promised?|demanded|hoped|to stop|to keep|quarrel(?:led)?|accused|blamed)\b/gi;
  /* Questions that many people ask, and the passage that answers them: what the question looks like, the page, how the passage begins, what else the question must hold,
     and the page and the passage for Kids where they are others. The words come from the page itself */
  const ASKED = [
    /* how Nigeria is governed: the page, the words with which the passage begins, and the same for Kids */
    [/^how\b.*\b(bills?|laws?)\b.*\b(become|becomes|made|make|pass|passed)\b(?!.*\bstate\b)/, 'rule-assembly', 'How a bill becomes a law', null, ['rule-assembly', 'Both houses must agree']],
    [/^(what|which|explain|define)\b.*\bexclusive (legislative )?list\b/, 'rule-federal', 'Only the federal government:', null, ['rule-federal', 'Each has its own jobs']],
    [/^(what|which|explain|define)\b.*\bconcurrent (legislative )?list\b/, 'rule-federal', 'Federal and state together:', null, ['rule-federal', 'Each has its own jobs']],
    [/^(what|which|explain|define)\b.*\bresidual (powers?|list|matters)\b/, 'rule-federal', 'Residual powers', null, ['rule-federal', 'Each has its own jobs']],
    [/^(what|explain|define)\b.*\bfederal character\b/, 'rule-federal', 'No few states', null, ['rule-federal', 'Nigeria has three kinds']],
    [/^(what|explain|define)\b.*\bseparation of powers\b/, 'rule-checks', 'Power is split', null, ['rule-checks', 'Three groups share']],
    [/^(what|explain|define)\b.*\bderivation\b/, 'rule-money', 'Derivation:', null, ['rule-money', 'States where the oil']],
    [/^(how|can|who can)\b.*\b(president)\b.*\b(impeach\w*|removed?|sacked?)\b|^how\b.*\b(impeach|remove|sack)\b.*\bpresident\b|^how does impeachment work/, 'rule-checks', 'How a President can be removed', null, ['rule-checks', 'If a President breaks']],
    [/^(what|which)\b.*\bhighest court\b|^which court is (the )?highest\b/, 'rule-courts', 'A case starts in a low court', null, ['rule-courts', 'If you lose']],
    [/^(can|may)\b.*\b(president|governor|governors)\b.*\b(arrested|sued|jailed|prosecuted|taken to court)\b/, 'rule-president', 'While in office the President cannot', null, ['rule-president', 'The President must obey']],
    [/^(what are|list|name)\b.*\b(my|our|human|fundamental|citizens?)\b.*\brights\b/, 'rule-rights', 'Chapter IV of the Constitution', null, ['rule-rights', 'You have rights']],
    [/^(what|list|name)\b.*\b(duties|duty|obligations?)\b.*\bcitizens?\b/, 'rule-rights', 'Duties:', null, ['rule-rights', 'You also have duties']],
    [/^(what|list|name)\b.*\b(functions?|duties|work|jobs?)\b.*\blocal governments?\b|^what (does|do) (the |a )?local governments? do\b/, 'rule-local', 'Its work stands', null, ['rule-local', 'The local government is the one']],
    [/^(who|when)\b.*\b(wrote|made|signed)\b.*\b(1999 constitution|constitution of 1999|constitution of nigeria|nigerian constitution)\b/, 'rule-constitution', '5 May 1999', null, ['rule-constitution', 'Soldiers were in charge']],
    [/^(how|what)\b.*\b(change|amend|amended|changed|alter)\b.*\bconstitution\b|^(how|who)\b.*\bconstitution\b.*\b(changed|amended|altered)\b/, 'rule-constitution', 'To change it, two thirds', null, ['rule-constitution', 'A constitution is the big']],
    [/^(who|which|what)\b(?!.*\b(party|coup|state|tribe|people)\b).*\b(best|worst|greatest|better|favou?rite|most (corrupt|hated|loved|popular|successful|powerful|important))\b.*\b(presidents?|leaders?|heads? of state|governments?|rulers?|governors?|politicians?|ministers?|military ruler)\b/, 'g-list'],
    [/^(why|what (caused|led)|reasons? for).*(amalgamat|(join|joined|unite|united|merge|merged)\b.*(north|south|protectorates|nigeria)|(north|south|protectorates|colonies)\b.*(join|joined|unite|united|merge|merged)\b)/, 'h-amalgamation', 'The reason for joining', null, ['h-amalgamation', 'Britain ruled two colonies']],
    [/^(who|how|by whom)( (was|is|did|has|were|the|people|person|founder|founders|father|maker|creator|of|country|modern|first|really|actually))* (found|founded|founder of|create|created|creator of|make|made|form|formed|unite|united|unify|unified|amalgamate|amalgamated|join|joined|merge|merged|start|started|begin|began|establish|established)( (the|country|of|modern|north|south|and|into|one))* nigeria( (come|came) (about|into being))?$|^how( (did|was|has|the|country|of|modern))* nigeria (found|founded|create|created|made|form|formed|start|started|begin|began|come about|came about|come into being|came into being|established|born)$/, 't-1914-01-01'],
    [/^(who|where|how|when).*\b(named nigeria|name nigeria|name of nigeria|call(ed)? nigeria|(name|named|called)\b.*\bnigeria)/, 'star-flora-shaw'],
    [/^(why|what (caused|led)|causes? of).*(womens? (war|riots?)|aba (women|womens|riots?)|women.*(riot|protest|revolt|rise|rose|fight|fought)\b)/, 'h-womens-war', 'In 1928 the government'],
    [/^(who|which country|what country|how|when).*\b(coloni[sz]\w*|conquer\w*)\b.*\bnigeria\b|^(who|which country) ruled nigeria before (1960|independence)/, 'e-1914-1960', 'On 1 January 1914 Britain'],
    [/^(what|which)\b.*\b(largest|biggest|main|most important) (sectors?|industr(y|ies)|parts? of the economy)\b|^(what|how).*\bnigeria\b.*\b(live from|earn (its|their) (living|money)|make (its |their )?money)\b/, 'sectors', 'In 2025 the country|Buying and selling is'],
    [/^(why|what causes?)\b.*\b(light|power|electricity|grid|nepa)\b.*\b(fail\w*|off|bad|cut|cuts|out|collaps\w*|not enough|so little|unstable|no)\b|^why (is there )?no (light|power|electricity)/, 'sector-electricity', 'The sellers lose|Nigeria does not have enough'],
    [/^(what|which|name)?\b.*\b(largest|biggest) state( (in|of|by) (nigeria|land|area|size)| by land (mass|area))*$/, 's-niger', 'Niger is the largest|Niger is the biggest'],
    [/^(what|which|name)?\b.*\bsmallest state( (in|of|by) (nigeria|land|area|size)| by land (mass|area))*$/, 's-lagos', 'Lagos is the smallest'],
    [/^(who|when|where|how).*\b((discover\w*|found|finds?|finding|struck|strike)\b(?! by\b).*\boil\b|oil\b.*\b(discover\w*|found|struck)\b(?! by\b))/, 't-1956-01-15', '', /^(?!.*\b(block|fund|zone|company|companies|minister|opl)\b)/],
    [/^how\b.*\bnigeria\b.*\b(independ\w*|freedom|free)\b/, 'e-1914-1960', 'Power moved step by step'],
    [/^(why|what (caused|led|was the cause|were the causes)|causes? of|reasons? for).*(second|july|counter ?coup|revenge)\b.*/, 'h-ironsi--9', 'Now northern officers', /coup|mutiny|counter/, ['coup-july-1966']],
    [/^(why|what (caused|led|was the cause|were the causes)|causes? of|reasons? for).*(first (military )?coup|january|majors|nzeogwu|1966 coup|coup (of|in) 1966|balewa.*(kill|murder|assass)|(ahmadu bello|sardauna|akintola).*(kill|murder|assass))/, 'h-army-1966', 'A few majors', /^(?!.*nzeogwu.*\b(kill|murder|die|death|dead|shot))/, ['h-army-1966', 'Some young officers were angry']],
    [/^why.*ironsi.*(kill|murder|die|overthr|remov)/, 'coup-july-1966'],
    [/^(who|whom)\b.*\b(led|lead|fought|fight|leaders?|sides)\b.*(civil|biafran?) war/, 'e-1967-1970', 'On 27 May Gowon divided|Talks in Aburi'],
    [/^(who|which side)\b.*\b(won|win|winner|victor)\b.*(civil|biafran?) war/, 'h-end', 'Nobody had expected'],
    [/^who\b.*\b(surrender\w*|gave up|give up)\b/, 'h-end', 'Ojukwu left by plane', /biafra|war|ojukwu|effiong/],
    [/^how\b.*\b(biafra\w*|airlift)\b.*\b(food|fed|feed|eat|airlift)\b|^how\b.*\bfood\b.*\bbiafra/, 'h-hunger', 'It was one of the first wars', null, ['h-hunger', 'Pictures of these children']],
    [/^(why|how|what).*(biafran?s?|ojukwu)\b.*\b(lose|lost|fall|fell|collapse|surrender|defeat|give up|gave up)|^how\b.*(civil|biafran?) war\b.*\b(end|ended|over|stop)/, 'h-end', 'Nobody had expected'],
    [/^why.*ojukwu.*(flee|fled|run|ran|escape|left nigeria|leave nigeria|exile)/, 'h-end', 'Ojukwu left by plane'],
    [/^(why|what (caused|led|was the cause|were the causes|are the causes)|causes? of|reasons? for).*((civil|biafran?|nigerian?) war|war with biafra)|^how\b.*(civil|biafran?) war\b.*\b(start|begin|began|started)/, 'e-1967-1970', 'Two coups in 1966', /^(?!.*\b(end|ended|over)\b)/],
    [/^why.*\b(biafra|ojukwu|the east|eastern region|igbos?|ibos?)\b.*(seced|secession|break|broke|leave|left|declar|independ|separat)/, 'e-1967-1970', 'Two coups in 1966', null, ['h-killings-1966', 'In September and October 1966']],
    [/^why.*\b(igbos?|ibos?|easterners)\b.*(kill|attack|massacr|murder|flee|fled|hate|hated)|^(why|what caused).*pogrom|^why.*\b(kill|attack|massacr|murder|hate)\w*\b.*\b(igbos?|ibos?|easterners)\b/, 'h-ironsi', 'In May he tried', null, ['h-ironsi', 'Many people in the north were afraid']],
    [/^(why|what (caused|led)).*(starv\w*|famine|hunger|hungry|kwashiorkor|children)\b.*/, 'h-hunger', 'The hunger had more than one cause', /biafra|war|1968|children/],
    [/^why.*(britain|british|uk|england|russia|soviets?|soviet union|france|french)\b.*(support|help|arm|back|side|weapon)/, 'h-world', 'Britain wanted to keep'],
    [/^(why|what (caused|led)).*(twelve states|12 states|gowon.*(states|divide))/, 'h-biafra', 'Gowon answered at once'],
    [/^(why|what (caused|led)).*(shagari|second republic)\b.*(overthr|oust|toppl|fall|fell|remov|end|lose|lost|coup|collapse|fail)/, 'e-1979-1993', "Shehu Shagari's elected government", null, ['coup-december-1983']],
    [/^(why|how)\b.*\bbabangida\b.*\b(step|stepped|leave|left|resign|resigned|quit|go|give up|gave up|hand over|handed over|lose power|lost power)\b/, 'e-1979-1993', 'On 12 June 1993 Nigerians voted', null, ['p-ibrahim-babangida']],
    [/^(why|how|who).*((june 12|12 june|1993|abiola).*(annul|cancel|stop)|(annul|cancel)\w*.*(june 12|12 june|1993|abiola|election))|^what happened\b(?=.*\b(election|vote)\b).*\b(june 12|12 june|1993)\b/, 'e-1979-1993', 'On 12 June 1993 Nigerians voted', null, ['p-ibrahim-babangida']],
    [/^(why|how|what|who).*saro wiwa.*(hang|kill|die|death|execut|murder)|^who (hanged|killed|executed|murdered)\b.*saro wiwa/, 'star-ken-saro-wiwa'],
    [/^why.*(capital\b.*\b(mov|chang|abuja|lagos)|abuja\b.*\b(capital|buil|creat|made|chosen|choose))/, 's-fct', 'The capital was planned', null, ['step-1976-02-03', 'They also chose']],
    [/^(how|why|what|who).*abacha\b.*\b(die|died|death|kill|killed)$/, 'e-1993-1999', 'Abacha died suddenly'],
    [/^(how|why|what|who)(?!.*(kudirat|ajimobi)).*abiola\b.*\b(die|died|death|killed?|arrest|arrested|jail|jailed|prison|imprisoned)\b/, 'star-moshood-abiola'],
    [/^(how|who|why|what).*kaltho\b.*\b(die|died|death|kill|killed|murder|murdered|happen|happened|disappear|disappeared)\b|^(who|what).*\b(kill|killed|murder|murdered|happened)\b.*kaltho/, 'j-kaltho', 'In 1998 a police officer'],
    [/^(who|which woman)\b.*\bfirst (woman|female|lady)\b.*\b(govern|governed|rule|ruled|lead|led|head|run|ran)\b.*\bstate\b/, 'p-virginia-etiaba', '', null, ['t-2006-11-03']],
    [/^how (did|was)\b.*\b(ahmadu bello|sardauna)\b.*\b(die|died|killed)$|^who (killed|murdered|shot)\b.*\b(ahmadu bello|sardauna)\b/, 'p-ahmadu-bello', 'He was killed at his house', /^(?!how old)/, ['h-kaduna-1966--3']],
    [/^(who|how|why)(?!.*(nyako|garo|yaradua|yar adua)).*(murtala.*(kill|die|died|assass|shot|murder|death)|(kill|assass|shot|murder)\w*.*murtala)/, 'coup-dimka-1976'],
    [/^(who|how|why).*(dele giwa.*(kill|die|died|murder|bomb|death)|(kill|murder|bomb)\w*.*dele giwa)/, 'j-dele-giwa', 'Security officers questioned'],
    [/^(who|what).*\b(leader|head|president|led|ruled|ruler|founder|founded|created|declared|proclaimed|governed)\b.*\bbiafra\b/, 'p-chukwuemeka-odumegwu-ojukwu', '', /^(?!.*\b(airlift|bab(y|ies)|children|hunger|food|planes?|war)\b)/],
    [/^(who|what)\b.*\b(lead|leads|led|leader|leaders|head|heads|founded|founder|started|formed|created|began)\b.*\bboko haram$/, 'star-boko-haram', '', null, null, ['Who leads it today is not told here.', /^who (is|are|leads?|heads?)\b/]],
    [/\bdemocracy day\b/, 'democracy'],
    [/\btwitter\b.*\b(ban|banned|block\w*|shut|switched off|suspend\w*)\b|\b(ban|banned|block\w*|shut down|switch\w* off|suspend\w*)\b.*\btwitter\b/, 'g-buhari2#', 'Twitter took down', null, ['g-buhari2#', 'The government switched off Twitter']],
    [/\bno victors?\b|\bno vanquished\b/, 'h-after', 'Gowon wanted no revenge', null, ['h-after', '"No victor, no vanquished']],
    [/^(why|how|who|what).*boko haram.*(start|begin|began|form|found|rise|rose|creat|want|mean)/, 'star-boko-haram'],
    [/^(why|what (caused|led|was|is)).*\b(end ?sars|sars)\b/, 'star-end-sars'],
    [/^why.*awolowo.*(jail|prison|arrest|impris|treason)/, 'coup-awolowo-1962'],
    [/^(why|what (caused|led|was)).*(western region|the west|operation wetie|wild wild west).*/, 'h-west-1965', '', /crisis|burn|violen|emergency|riot|wetie|wild|fight/]
  ];
  /* the two dates that are asked for most, however the question is put */
  const DAYS = [
    [/^(when|(in |on )?(what|which) (year|date|day))\b(?!.*\bwar\b).*\bbiafra\w*\b.*\b(surrender\w*|give up|gave up|fall|fell|collaps\w*|end|ended|defeated)$/, 't-1970-01-15'],
    [/^(when|(in |on )?(what|which) (year|date|day)|since when|date of|year of)\b(?!.*\b(lagos|biafra|cameroons?|ghana|region|east|west|north|republic)\b).*\b((nigerian?s?)\b.*\b(independen(t|ce)|freedom|free)|independence of nigeria)\b|^nigerian? independen(ce|t) (day|date|year)$|^independence (day|date|year)( of| in)? nigeria$/, 't-1960-10-01'],
    [/^(when|(in |on )?(what|which) (year|date|day)|since when)( (was|is|did|has|the|country|state|nation|colony|federation|of|and|protectorate|modern|present|day|exactly|really|actually|first))* nigeria (first )?(was )?(found|founded|creat|created|form|formed|made|born|established|unite|united|amalgamated|start|started|begin|began|exist|come into being|came into being|(become|became) (a |one |a single )?(country|nation))$|^how old is nigeria$/, 't-1914-01-01']
  ];
  /** what a litre of petrol cost and what the lowest wage was, in a year or now; from data/years.json, as on the page "The year you were born" */
  function priced(raw) {
    const D = N.yearsNow, oil = /\b(petrol|fuel|pms)\b/.test(raw), pay = /\b(minimum|lowest) (wage|pay|salary)\b/.test(raw); if (!D || oil === pay || (oil && !/\b(how much|cost|costs|prices?|litre|liter|sold|sell)\b/.test(raw)) || /\b(why|who|subsidy|scarcity|before|after|since|between|first)\b/.test(raw)) return null;
    if (/[a-z]/.test(raw.replace(/\b(what|how|much|did|does|do|was|were|is|are|the|a|an|of|for|in|at|one|per|petrol|fuel|pms|cost|costs|prices?|litres?|liters?|sold|sell|naira|nigerian?|year|back|today|now|current|currently|present|minimum|lowest|wage|pay|salary|national|monthly|month|tell|me|show|this)\b/g, ''))) return null; /* "under Buhari" or "in Ghana" is another question */
    const ys = raw.match(/\b(?:19|20)\d\d\b/g) || [], now = +N.today.slice(0, 4), y = ys.length ? +ys[0] : now; if (ys.length > 1 || y < 1914 || y > now) return null;
    const f = N.yearFacts(D, y), from = [['born-' + y, y === now ? 'This year in prices and news' : 'The year ' + y]], none = why => ({ big: 'Not known', say: [why], people: [], sure: '', from, sig: 'price' });
    if (pay) return !f.wage ? none('No lowest wage for ' + y + ' was found in a source that can be trusted.') : f.wage.a === 1975 ? null : { big: f.wage.n ? N.naira(f.wage.n) + ' a month' : 'What a day’s work paid', say: [N.kids() ? f.wage.k : f.wage.s], people: [], sure: '', from, sig: 'price' };
    if (!f.end) return none('The government set one price of petrol for the whole country for the first time on ' + N.fmt(D.petrol[0].d) + ', at ' + N.naira(D.petrol[0].n) + ' a litre. For the years before, no price was found that can be trusted.');
    const l = f.own.length > 1 ? f.own.map(p => N.naira(p.n) + ' from ' + N.fmt(p.d)).join(', ') + '.' : f.own.length ? 'This price is from ' + N.fmt(f.end.d) + '.' : 'The price did not change in ' + y + '. It was set in ' + N.fmt(f.end.d.slice(0, 7)) + '.';
    return { big: N.naira(f.end.n) + ' a litre', say: [l].concat(y === now ? [] : ['In ' + N.fmt(f.now.d.slice(0, 7)) + ' it cost ' + N.naira(f.now.n) + '.']), people: [], sure: '', from, sig: 'price' };
  }
  /** the passage for a question of the list */
  function asked(raw) {
    const cost = priced(raw); if (cost) return cost;
    const I = F.index(), D = DAYS.find(d => d[0].test(raw)), day = D && I.at[D[1]]; if (day) return { big: N.fmt(day.day), say: ['[[timeline|' + day.n + ']]. ' + lines(day.tx.filter(t => !I.sort[t]).map(t => I.texts[t])[0] || '', 280)], ev: day.ev, people: [], sure: '', from: [['timeline', 'On the timeline', day.ev]], sig: 'date' };
    const x = ASKED.find(a => a[0].test(raw) && (!a[3] || a[3].test(raw))), [at, words] = x ? (N.kids() && x[4]) || x.slice(1) : [], p = at && (at.endsWith('#') ? I.pages.find(y => y.id.startsWith(at) && y.tx.some(t => I.texts[t].includes(words))) : I.at[at]); if (at === 'democracy') return { big: /^who\b/.test(raw) ? 'Muhammadu Buhari' : /^(when|(in )?(what|which) year) (was|did)\b/.test(raw) ? 'June 2018' : '12 June', say: ['Muhammadu Buhari made 12 June Democracy Day in 2018, in honour of [[star-moshood-abiola|Moshood Abiola]], who had won the election of 12 June 1993.', 'Before that it was 29 May, because on that day in 1999 the soldiers handed over to an elected President.'], people: [], sure: '', from: [['star-moshood-abiola', 'Moshood Abiola'], ['p-abdulsalami-abubakar', 'Abdulsalami Abubakar']], sig: 'democracy' }; if (at === 'g-list') return { big: 'The encyclopedia does not rank them', say: ['Judge for yourself: [[governments|every government]] has a page that tells what it did, [[critics|What critics said]] tells the other side, and [[cases|Corruption cases]] tells who was accused of what and how it ended.'], people: [], sure: '', from: [['governments', 'All governments'], ['critics', 'What critics said'], ['cases', 'Corruption cases']], sig: 'judge' }; if (!p) return null;
    const own = p.tx.filter(t => !I.sort[t]).map(t => I.texts[t]), tie = p.tx.filter(t => I.sort[t] === 2).map(t => I.texts[t]).find(t => (words || '').split('|').some(w => w && t.includes(w))), more = x[5] && (!x[5][1] || x[5][1].test(raw)) ? [x[5][0]] : []; if (tie && !own.some(t => (words || '').split('|').some(w => w && t.includes(w)))) return { quote: N.esc(lines(tie, 520)), say: more, page: p, sure: '', from: [[p.go, p.n, p.ev]], sig: 'asked', v: 1 };
    const start = (words || '').split('|').find(w => w && own.some(t => t.includes(w))), from = start ? own.findIndex(t => t.includes(start)) : 0; let text = own[from]; if (!text) return null;
    if (start) text = text.slice(text.indexOf(start));
    if (p.day && /^(when|(in |on )?(what|which) (year|date|day))\b/.test(raw)) return { big: N.fmt(p.day), say: ['[[' + (p.ev ? 'timeline' : p.go) + '|' + p.n + ']]. ' + lines(text, 280)], ev: p.ev, people: [], sure: '', from: [[p.go, p.ev ? 'On the timeline' : p.n, p.ev]], sig: 'date' };
    for (let i = from + 1; text.length < 240 && own[i]; i++) text = own[i].startsWith(text) ? own[i] : text + ' ' + own[i];
    return { quote: N.esc(lines(text, 520)), say: more, page: p, sure: '', from: [[p.go, p.n, p.ev]], sig: 'asked', v: 1 };
  }
  /* Who founded, owns or leads a party, a company, a church … q: the word of the question. own: how the page of that thing says so, with "it", "the party" or "its chairman".
     side: the word that must stand beside its name on any other page */
  const BODY = '(?:it|them|the (?:\\w+ )?(?:party|group|bank|company|church|movement|society|council|committee|congress|forum|union|order|body|commission|force|coalition|association|agency|corporation|house|board|foundation|firm|fund|network|mission|bureau|organi[sz]ation|newspaper|refinery|college|university|service))',
    HEAD = '(?:leader|head(?! office)|chair(?:man|woman)?|president|governor(?! in)|chief(?: executive)?|commander|director|managing director|(?:general )?secretary|primate|overseer)', MADE = '(?:founded|formed|started|created|established|launched|set up|built)', RX = l => l.map(x => new RegExp(x));
  const BOND = [
    { q: /^(found|founded|founder|founders|form|formed|start|started|starts|create|created|creator|establish|established|begin|began|launch|launched|set|up)$/, side: '(?:co )?(?:found(?:ed|er|ers|ing)?|form(?:ed)?|start(?:ed)?|creat(?:ed|or)|establish(?:ed)?|beg[au]n|launched|set up)',
      own: RX(['\\b(?:' + MADE + '|began) (?:' + BODY + '|its first)\\b', '\\b(?:' + MADE + '|begun)(?: [\\w,’\'-]+){0,9} by\\b', '\\bfounders? of ' + BODY + '\\b', '\\bthat (?!Africans)[A-Z][^.]{3,60} (?:' + MADE + '|began)\\b', '^(?:Founded|Formed|Started|Begun|Created|Established|Launched|Set up)\\b', '\\b(?:was|were) ' + MADE + '(?: [\\w,]+){0,5} under\\b']), how: RX(['\\b(?:was|were) (?:' + MADE + '|begun)\\b', '\\b(?:grew|grown) (?:from|out of)\\b', '\\bbegan (?:as|in|with)\\b']) },
    { q: /^(own|owns|owned|owner|owners|belong|belongs|to|control|controls)$/, side: '(?:owns?|owned|owners?|bought|belongs? to|controls?)',
      own: RX(['\\b(?:owns?|owned|holds|bought|controls) (?:most of |all of |half of |part of |the largest part)?(?:' + BODY + '\\b|(?<=part))', '\\bowned by\\b', '\\b(?:its|the \\w+[’\']s) (?:largest |main |biggest |only |new |former )?(?:owners?|shareholders?)\\b', '(?:^|[,;] |\\band )(?:[Ii]t|[Tt]he (?:\\w+ )?\\w+|@)(?: now| then| still)? belongs to\\b', '^(?!It\\b|They\\b|@)(?!.*\\bit (?:also )?(?:owns|holds)\\b).*\\b(?:owns?|holds?|owned|held)\\b.*\\bper cent\\b(?! of (?!' + BODY + '\\b|@))']) },
    { q: /^(lead|leads|led|leader|leaders|head|heads|headed|boss|chairman|chairperson|chair|run|runs|president|command|commands|commander|director|managing|chief|executive|ceo|md|governor|overseer|general)$/, side: '(?:leads?|led|leaders?|heads?|headed|chairman|chairwoman|chair|presidents?|runs?|commands?|commanders?|governors?)',
      own: RX(['\\b[Uu]nder [A-Z][\\w’\'-]+(?: [A-Z][\\w’\'-]+)*, who took over\\b', '(?<!that )\\b(?:lead|led|leads|heads|headed|ran|runs|commanded|commands) ' + BODY + '\\b(?! of)', '(?<!cleared .*)\\b(?:its|the (?:\\w+ )?\\w+[’\']s|whose) (?:(?:first|national|present|spiritual|last|then|former|new|only|Nigerian|second|third) ){0,2}' + HEAD + '\\b(?! office)', '(?<!^The |\\bas )\\b' + HEAD + ' of ' + BODY + '\\b', '\\bbecame (?:chairman|president|leader)\\b', '\\bis (?:the )?(?:chairman|president|leader|head)\\b(?! of (?!' + BODY + '))']) }
  ], DEPUTY = /\b(?:deputy|vice|assistant)[ -](?:leader|chair|president|head|governor|commander|director|secretary)|\bits deputy\b/i, THEN = /^(who|whom|whose|what|how|by|name|current|currently|present|now|today|new|first|original|nigeria|nigerian|person|people|man|woman)$/;
  /** the party, company, church … whose founder, owner or head is asked for, if the question asks for nothing else */
  function bondOf(Qs) {
    const words = l => l.flatMap(x => (x.t === 'P' ? ['?'] : String(x.w || '').split(' '))).filter(w => w && !THEN.test(w));
    for (const Q of Qs) {
      const l = Q.list.filter(x => x.t === 'X' && x.v.c !== N.catAt.person); if (l.length !== 1 || l[0].v.i === 'nigeria' || !/^(who|whom|whose|how|which|what|by whom)\b/.test(Q.raw) || /^(what|which)\b.*\b(do|does|did)\b/.test(Q.raw)) continue;
      const rest = words(Q.list.filter(x => x !== l[0])), k = rest.length && BOND.findIndex(b => rest.every(w => b.q.test(w))); if (rest.length && k >= 0) return { x: l[0].v, k };
    }
    /* "Izala" for the Izala Society: a part of a name, if the search puts that thing first */
    for (const Q of Qs) {
      if (Q.has('X') || !/^(who|whom|whose|how)\b/.test(Q.raw)) continue; const all = words(Q.list), k = BOND.findIndex(b => all.some(w => b.q.test(w))), open = k < 0 ? [] : all.filter(w => !BOND[k].q.test(w)); if (!open.length || Q.list.some(x => x.t !== '?' && words([x]).some(w => open.includes(w)))) continue;
      const h = F.run(open.join(' ')).hits.find(x => x.p.k !== 'economy'), s = h && h.share > 0.999 && h.p.star; if (s && s.own && s.c !== N.catAt.person && open.every(w => h.p.names.some(n => n.split(' ').includes(w)))) return { x: s, k };
    }
    return null;
  }
  const LEDBY = () => ['organization', 'company', 'asset-manager', 'government'].map(k => N.catAt[k]);
  /** what the page of that thing says about it; a question in the present is answered from the present first, and a head of former days is called that */
  function bonded(b, raw) {
    const I = F.index(), page = I.at['star-' + b.x.i], body1 = LEDBY().includes(b.x.c); if (!page || !(body1 || (b.k === 2 ? b.x.c === N.catAt.country : [N.catAt.contract, N.catAt.weapon].includes(b.x.c)))) return null;
    const names = page.names.filter(n => n.length > 1), full = N.esc(b.x.n).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), one = s => s.startsWith(b.x.n + ' and ') || s.endsWith(' and ' + b.x.n);
    const how = /^how\b/.test(raw), rules = BOND[b.k].own.concat(how && BOND[b.k].how ? BOND[b.k].how : []).map(x => new RegExp((body1 ? x.source : x.source.split(BODY).join('(?:it|them)')).replace(/@/g, '(?:' + full + ')'))), now = b.k > 0 && !/^who (was|were|led|founded|ran|headed|owned)\b/.test(raw), found = [];
    /* a line on a tie between two things: "the association" is the one that has this word in its name */
    const ties = I.pages.filter(p => p === page || (p.star && p.tx.some(t => I.sort[t] === 2))).flatMap(p => p.tx.map(t => [t, p])).filter(([t, p]) => (I.sort[t] === 2 ? one(I.texts[t].replace(/: .*$/, '')) : p === page && !I.sort[t]));
    for (const [t, p] of ties) {
      const tie = I.sort[t] === 2, head = tie ? I.texts[t].replace(/: .*$/, '') : '', body = tie ? I.texts[t].replace(/^.*?: /, '') : I.texts[t], other = tie ? norm(head).split(' ').filter(w => !names.some(n => n.split(' ').includes(w))) : [];
      body.split(/(?<=[.!?]["”’)]*)\s+/).forEach(function (s, i) {
        const hit = rules.find(x => x.test(s)); if (!hit || (b.k === 2 && DEPUTY.test(s))) return; const noun = /\b[Tt]he (?:\w+ )?(\w+)(?:[’']s)?\b/.exec((hit.exec(s) || [''])[0]); if (noun && other.includes(noun[1])) return;
        if ((tie && new RegExp('^(?:The )?(?:Members of )?(?:' + full + ')\\b(?! (?:was|is|were|belongs|now belongs))|\\bbelongs to (?:the )?(?:' + full + ')').test(s)) || /\b[Ii]t (?:has )?(?:led|leads|heads|ran|runs|owns|also owns|holds|bought|founded)\b/.test(s)) return;
        found.push({ t, p, tie, body, s, i, past: (/\b(?:was|were) (?:also )?(?:its|the|their|one|chairman|president|leader|head)\b|\b(?:led|ran|headed|until|had)\b/.test(s) || (s.match(/\b(?:19|20)\d\d\b/g) || []).some(y => +y < 2020)) && !/\b(?:is|has led|have led|lead|leads|heads|runs|since|now|still|took over)\b/.test(s) && !(/^Its (?:leader|head|chairman|president)\b/.test(s) && !/\buntil\b/.test(s)), v: (tie ? 1 : 0) });
      });
    }
    const x = found.sort((a, z) => (now ? 2 * (a.past - z.past) : 0) + a.v - z.v)[0]; if (!x) return null;
    const he = /^(He|She|It|They|His|Her|Its|Their|The)\b/.test(x.s), from = he || x.body.length < 330 ? 0 : x.body.indexOf(x.s), before = x.tie && /^(He|She|It|They|His|Her|Its|Their)\b/.test(x.body) ? I.texts[x.t].slice(0, I.texts[x.t].indexOf(x.body)) : '', late = now && x.past && b.k === 2 && !/\.\.\d/.test(String(b.x.w));
    return { quote: N.esc(before + lines(x.body.slice(from), Math.max(330, x.body.indexOf(x.s) - from + x.s.length + 1))), say: late ? ['Who leads it today is not told here.'] : [], page: x.p, sure: '', from: [[x.p.go, x.p.n, x.p.ev]], sig: 'bond', v: 1 };
  }
  /** The parties, companies, countries … that a question names, each with a test for a passage: it must stand on the page of that thing, or name it. When the question is
      about its founder, its owner or its head, one sentence must say so of this very thing */
  function things(Qs, b) {
    const I = F.index(), seen = new Set(), out = [];
    Qs.map(Q => Q.list).concat(b ? [[{ t: 'X', v: b.x, w: norm(b.x.n) }]] : []).forEach(l => l.forEach(function (x) {
      if (x.t !== 'X' || seen.has(x.v.i) || x.v.i === 'nigeria' || x.v.c === N.catAt.person || !(x.w.includes(' ') || norm(x.v.n) === x.w || (x.v.own.al || '').split(',').some(a => /[A-Z]/.test(a) && norm(a) === x.w))) return;
      seen.add(x.v.i); const page = I.at['star-' + x.v.i]; if (!page) return; const names = page.names.filter(n => n.length > 1), any = '(?:the )?(?:' + names.slice().sort((a, b) => b.length - a.length).join('|') + ')', name = new RegExp('(?:^| )' + any + '(?: |$)');
      const wide = I.pages.filter(p => p.star && p !== page).flatMap(p => p.names).filter(n => names.some(m => n !== m && (' ' + n + ' ').includes(' ' + m + ' '))), strip = s => wide.reduce((s, n) => s.split(' ' + n + ' ').join(' '), s);
      const w = b && b.x === x.v ? BOND[b.k].side : '', side = w && new RegExp('(?:^| )' + w + '(?: (?!left|for|and)\\w+){0,2} ' + any + '(?: |$)|(?:^| )' + any + '(?: s)?(?: \\w+){0,3} ' + w + (b.k === 2 ? '(?: |$)' : ' (?:in|by|on|at|from|as)(?: |$)')), not = w && new RegExp('(?:deputy|vice|assistant) ' + w);
      const own = p => p === page || p.id === page.go || p.names.some(n => names.includes(n));
      out.push({ page, own, fits(p, text, tie) {
        const parts = (tie ? text.replace(/^.*?: /, '') : text).split(/(?<=[.!?]["”’)]*)\s+/).map(s => strip(' ' + norm(s) + ' '));
        return side ? parts.some(s => side.test(s) && !not.test(s)) : own(p) || (tie && name.test(strip(' ' + norm(text.replace(/: .*$/, '')) + ' '))) || p.names.some(n => name.test(strip(' ' + n + ' '))) || parts.some(s => name.test(s));
      } });
    }));
    return out;
  }
  /** what the texts say: a number on which the sources differ, the date of an event, or the passage that fits best */
  function search(text, Qs, b) {
    const raw = norm(String(text).replace(/[’‘`´]/g, "'").replace(/\b(who|what|when|where|how|why)'?s\b/gi, '$1 is')), I = F.index(), kids = N.kids();
    const all = raw.split(' ').filter(w => !F.STOP.has(w)), home = all.filter(w => !/^(nigerian?s?|country|year|date|day|month)$/.test(w)), core = all.filter(w => !LIGHT.has(w)); if (!all.length || (/^(tell|give|show|explain|describe|i want|what do (you|we) know)\b/.test(raw) && names().has(all.filter(w => !/^(explain|describe)$/.test(w)).join(' ')))) return null;
    const run = (w, ok) => (w.length ? F.run(w.join(' ')).hits.filter(h => h.share > 0.999 && ok(h.p)) : []);
    /* how many: only the pages about numbers in dispute are asked, and every word must fit one of them */
    if (COUNT.test(raw)) {
      const h = run(all, p => p.id.startsWith('h-dispute--'))[0], D = F.data('chapters'), q = h && D && D.num.find(x => 'h-dispute--' + x.i === h.p.id);
      if (q) return { big: q.f.length > 1 ? 'The sources do not agree' : cap(q.f[0][0]), say: [q.t + ' ' + q.w + '.', kids ? q.k : q.s], rows: kids ? null : q.f.map(f => ({ n: cap(f[0]), s: N.bare(f[1]), fig: 1 })), sure: q.f.length > 1 ? 'Sources differ' : 'One source', from: [['h-dispute--' + q.i, 'What is in dispute']], sig: 'number' };
    }
    /* when: the pages that belong to one day, if one of them stands out */
    if (WHEN.test(raw)) {
      const day = p => p.day && !/^step-/.test(p.id);
      for (const w of [all, home, core]) {
        if (!w.length) continue; const l = run(w, day), a = l[0]; if (!a) continue;
        const b = l.find(h => h.p.day !== a.p.day), p = a.p, name = new Set(p.names.join(' ').split(' ').map(F.key));
        /* the name of the event itself must hold at least half of what was asked for */
        const heart = core.length ? core : w, rare = x => Math.log(1 + (I.pages.length - I.apart[0]) / (1 + (I.df.get(F.key(x)) || 0))), all1 = heart.reduce((n, x) => n + rare(x), 0); if (heart.filter(x => name.has(F.key(x))).reduce((n, x) => n + rare(x), 0) < all1 * 0.58 || w.filter(x => name.has(F.key(x))).length < w.length / 2 || (b && a.s < b.s * 1.2)) continue;
        return { big: N.fmt(p.day), say: ['[[' + (p.ev ? 'timeline' : p.go) + '|' + p.n + ']]. ' + lines(p.tx.filter(t => !I.sort[t]).map(t => I.texts[t])[0] || '', 280)], ev: p.ev, sure: '', from: [[p.go, p.ev ? 'On the timeline' : p.n, p.ev]], sig: 'date' };
      }
    }
    const X = things(Qs, b), folk = Qs.map(Q => Q.get('G')).find(Boolean), people = folk && norm(folk.n.replace(/ \(.*\)/, ''));
    if (/^what (happened|took place|went on)\b/.test(raw) && core.length) {
      const h = run(core, p => X.every(x => x.own(p) || x.fits(p, p.n)) && (/^(history|galaxy)$/.test(p.k)) && !/^(h-dispute|galaxy-|star-.*(party|company))/.test(p.id) && core.every(w => p.names.some(n => n.split(' ').map(F.key).includes(F.key(w)))))[0], p = h && h.p, t = p && p.tx.filter(x => !I.sort[x]).map(x => I.texts[x])[0];
      if (t) { const on = new Set(F.spots(t, new Set(core.map(F.key))).map(x => x[2])); return { quote: (p.k === 'history' && core.some(w => !on.has(F.key(w))) ? '<b>' + N.esc(p.n) + '.</b> ' : '') + N.esc(lines(t, 420)), say: [], page: p, sure: '', from: [[p.go, p.n, p.ev]], sig: 'happened', v: 1 }; }
    }
    if (!ASKS.test(raw) || COUNT.test(raw)) return null; const A = passage(raw, all, core, X, people);
    if (!A && people && /^who\b/.test(raw) && Qs.some(Q => Q.get('G') && Q.get('O') && Q.get('O').k !== 'leader')) return { big: 'Not told here', say: ['The lists do not say to which ethnic group an office holder belongs.'], sure: 'A gap in the lists', from: [['peoples', 'The ethnic groups']], sig: 'group' };
    if (A && /^who (is|are|heads|leads)\b/.test(raw) && (A.page.p ? A.page.p.d : A.page.star && A.page.star.c === N.catAt.person && /\.\.\d/.test(String(A.page.star.w)))) A.say.push('This tells of former days. Who it is today is not told here.');
    return A;
  }
  /** The passage of all texts that says most about the words of a question. It is shown as what it is, a passage and not an answer, and only when its page is about one of
      the things asked for and the passage itself holds all the others */
  function passage(raw, all, core, X, people) {
    const I = F.index(), why = /^(why|what (cause|causes|caused|led|made))\b|\breasons?\b/.test(raw), who = /^(who|whom|whose)\b/.test(raw);
    if (!why && !who && !/^(how|what (did|do|does|has|have)|explain|describe|tell)\b/.test(raw)) return null;
    const land = w => N.world.states.some(s => norm(s.n) === w); if (core.some(land)) { all = all.filter(w => w !== 'state'); core = core.filter(w => w !== 'state'); } if (!all.length) return null;
    let words = all, R = F.run(all.join(' ')); if (core.length > 1 && core.length < all.length) { words = core; R = F.run(core.join(' ')); }
    if (words.length < 2 || !R.good || R.fixed || (/^(who|whom|whose|why|how)\b/.test(raw) && core.length === 1 && /\bnigeria\b/.test(raw) && (/^bann/.test(core[0]) || BOND.some(x => x.q.test(core[0])) || TIED.has(F.key(core[0]))))) return null;
    /* a question that holds nothing but the name of a page, with or without a title, is answered by that page */
    const bare = l => l.filter(w => !F.STOP.has(w) && !BEFORE.has(w)).join(' '), called = bare(all); if (!called || R.hits.concat(F.run(called).hits.slice(0, 8)).some(h => !(who && h.p.k === 'words') && h.p.names.some(n => bare(n.split(' ')) === called))) return null;
    const keys = [...new Set(words.map(F.key))], first = R.hits[0], tied = keys.filter(k => TIED.has(k)), loose = keys.filter(k => !tied.includes(k)); let best = null;
    const act = who && /^who (?:has |had |really |first )?(\w+) /.exec(raw), stem = act && (ACT.exec(act[1]) || [])[1], asked = words.filter(w => !TIED.has(F.key(w)) && !(stem && w.startsWith(stem))).join(' '), named1 = p => p.names.some(n => n === asked || bare(n.split(' ')) === asked), close = (tied.length || stem) && asked ? F.run(asked).hits.slice(0, 8).filter(h => h.p.k === 'people') : [], found = close.find(h => named1(h.p)) || close.find(h => h.p.names.some(n => (' ' + n + ' ').includes(' ' + asked + ' ') || (' ' + bare(n.split(' ')) + ' ').includes(' ' + asked + ' '))), person = found && found.p, exact = person && named1(person), last = person && tied.some(k => DEATH.has(k)), whole = !person && asked.includes(' ') && /^(how did .+ (die|died)|who (killed|murdered|shot|assassinated) .+|why (was|did) .+ (killed|murdered|die|shot|assassinated))$/.test(raw);
    R.hits.filter(h => h.share > 0.999 && !/^(words|pages)$/.test(h.p.k) && !h.p.id.startsWith('h-dispute--')).slice(0, 40).forEach(function (h) {
      const name = new Set((h.p.p || h.p.star || h.p.day || h.p.k === 'history' ? h.p.names.join(' ') : h.p.name).split(' ').map(F.key)), about = keys.filter(k => name.has(k));
      if ((about.length === keys.length && !why && !h.p.day) || (!about.length && !(who && h.p.k === 'people'))) return;
      if (h.p.star && !h.p.name.split(' ').some(w => keys.includes(F.key(w))) && !(who && h.p.k === 'people') && !X.some(x => x.own(h.p))) return;
      h.p.tx.forEach(function (t) {
        /* the line on a tie between two pages begins with both names: its own words must hold something of the question */
        if (I.sort[t] === 1 || (I.sort[t] === 2 && !F.spots(I.texts[t].replace(/^.*?: /, ''), R.keys).length)) return; const c = F.cut(I.texts[t], R.keys, 330), plain = c.html.replace(/<\/?mark>/g, ''), inn = new Set(F.spots(plain, R.keys).map(x => x[2]));
        const same = keys.filter(k => inn.has(k)), near = keys.filter(k => !inn.has(k) && F.kin(k).some(x => inn.has(x))), rest = keys.filter(k => !same.includes(k) && !near.includes(k));
        if (rest.some(k => !name.has(k)) || (!about.length && same.length < keys.length) || (!same.length && !h.p.day)) return;
        if (!X.every(x => x.fits(h.p, plain, I.sort[t] === 2))) return;
        /* "leader of the Yoruba", "first Igbo president": the two must stand beside each other, not just in one paragraph */
        if (who && people && words.length > 1) { const l = norm(plain).split(' '), g = l.flatMap((w, i) => (w === people.split(' ')[0] ? [i] : [])), o = new Set(words.filter(w => !people.split(' ').includes(w) && w !== 'first').map(F.key)); if (o.size && !g.some(i => l.slice(Math.max(0, i - 4), i + 5).some(w => o.has(F.key(w))))) return; if (/\b(leaders?|heads?|kings?|rulers?)\b/.test(raw) && !new RegExp('(?:leader|head|king|ruler) of (?:the |all )?' + people + '\\b|\\b' + people + ' (?:leader|king|ruler)\\b').test(l.join(' '))) return; }
        const body = I.sort[t] === 2 ? plain.replace(/^.*?: /, '') : plain; if (whole && ![norm(plain)].concat(h.p.names).some(n => (' ' + bare(n.split(' ')) + ' ').includes(' ' + asked + ' '))) return; let own = true; if (person) {
          own = !/^e-/.test(h.p.id) && (exact && h.p.k === 'people' ? named1(h.p) : h.p.names.some(n => (' ' + n + ' ').includes(' ' + asked + ' '))); if (!own && !(' ' + norm(body) + ' ').includes(' ' + asked + ' ')) return;
          if (stem && !doneTo(body, person.n, stem, own)) return;
          if (last && endOf(body, person.n, (person.p || {}).d || '', own, h.p.id.startsWith('h-who--')) < 0) return;
        }
        if (tied.length && loose.length && !body.split(/(?<=[.!?]["”’)]*)\s+/).some(s => { const l = new Set(F.spots(s, R.keys).map(x => x[2])), on = k => l.has(k) || F.kin(k).some(x => l.has(x)); return tied.every(on) && (loose.some(on) || (own && loose.every(k => name.has(k)))); })) return;
        if ((why && !(plain.match(REASON) || []).length) || (/\bfirst\b/.test(raw) && !/\bfirst\b/i.test(plain) && !h.p.names.some(n => /\bfirst\b/.test(n)))) return;
        if (who) { const w = new Set(norm(plain).split(' ')); if (words.some(x => !name.has(F.key(x)) && !w.has(x) && !F.kin(F.key(x)).some(k => inn.has(k)))) return; }
        const v = (same.length + 0.8 * near.length + 0.85 * rest.length) / keys.length * (0.55 + 0.45 * Math.sqrt(h.s / first.s)) * (plain.length < 70 ? 0.7 : 1) * (I.sort[t] === 2 ? 0.85 : 1);
        if (!best || v > best.v) best = { v, h, c, title: h.p.day && same.length + near.length < keys.length && !norm(plain).includes(norm(h.p.n)) };
      });
    });
    return best && best.v > 0.62 ? { quote: (best.title ? '<b>' + N.esc(best.h.p.n) + '.</b> ' : '') + best.c.html, say: [], page: best.h.p, sure: '', from: [[best.h.p.go, best.h.p.n, best.h.p.ev]], sig: 'passage', v: best.v } : null;
  }
  /* ---------- questions that are ready to be asked ----------
     They complete what a reader begins to type, and stand under the results as the next thing to ask. Each has an answer here; checks/asks.js puts them all. */
  const SLOTS = {}, twins = () => { const n = new Map(); N.people.forEach(p => { const k = norm(nm(p)); n.set(k, (n.get(k) || 0) + 1); }); return p => n.get(norm(nm(p))) === 1; }, person = f => () => N.people.filter(f).filter(twins()).map(p => ({ n: nm(p), id: 'p-' + p.i, w: p.r + (p.x ? 0 : 3) })), seat = f => () => N.world.states.filter(f || (s => s.i !== 'fct')).map(s => ({ n: at(s), id: 's-' + s.i, w: 1 + 'lagos kano rivers kaduna oyo anambra fct borno'.split(' ').indexOf(s.i) || 9 }));
  const years = f => () => Array.from({ length: 2027 - 1914 }, (_, i) => 1914 + i).filter(f).map(y => ({ n: String(y), id: '', w: [1983, 1966, 1999, 1960, 1993, 1979].includes(y) ? 0 : 1 }));
  /* whom or what a question can be about. Two people with one name are left out, because the question would not say which of them it means */
  const MAKE = {
    alive: person(p => p.b && !p.d && !p.b2 && N.age(p.b, 'now') < 100), dead: person(p => p.d), birth: person(p => p.bp && p.b), birthday: person(p => p.b && p.b.length === 10), school: person(p => p.ed && p.ed.length), offices: person(p => p.t.length > 1),
    leader: () => uniq(N.rulers().filter(r => r.kind !== 'B').map(r => r.p)).map(p => ({ n: nm(p), id: 'p-' + p.i, w: N.byId[p.i].d ? 1 : 0 })), judged: () => uniq(N.world.govs.filter(g => !/^(col|shonekan)$/.test(g.i) && (g.c || []).some(c => !N.kids() || c.k)).map(g => N.rulers().map(r => [Math.min(r.B, N.num(g.b)) - Math.max(r.A, N.num(g.a)), r.p]).sort((a, b) => b[0] - a[0])[0][1])).map(p => ({ n: nm(p), id: 'p-' + p.i, w: p.d ? 1 : 0 })),
    state: seat(), land: seat(() => true), named: () => N.world.states.filter(s => s.i !== 'fct').map(s => ({ n: s.n + ' State', id: 's-' + s.i, w: 1 })),
    group: () => { const all = N.nat ? N.nat.p : [], n = new Map(); all.forEach(p => { const k = norm(p.n.replace(/ \(.*\)/, '')); n.set(k, (n.get(k) || 0) + 1); }); return all.filter(p => p.n.length > 2 && n.get(norm(p.n.replace(/ \(.*\)/, ''))) === 1).map(p => ({ n: p.n.replace(/ \(.*\)/, ''), id: 'n-' + p.i, w: 1 - ((F.index().at['n-' + p.i] || {}).r || 0) })); },
    ministry: () => Object.values(N.offices).filter(o => N.isMinistry(o) && o.t.some(t => t.o === 'min' && t.b === 'now')).map(o => ({ n: o.n.replace(/ \(.*\)/, ''), id: 'o-' + o.i, w: o.i === 'finance' ? 0 : 1 })),
    ruled: years(() => true), presidency: years(y => { const t = N.headAt(y + 0.5); return t && /^(President of Nigeria|Military President)$/.test(t.l); }),
    birthyear: years(y => N.people.filter(p => p.b && p.b.startsWith(y)).length > 4), deathyear: years(y => N.people.filter(p => p.d && p.d.startsWith(y)).length > 4),
    hometown: () => { const n = new Map(); N.people.forEach(p => { if (p.bp && !/ State$|,/.test(p.bp)) n.set(p.bp, (n.get(p.bp) || 0) + 1); }); return [...n].filter(x => x[1] > 3).sort((x, z) => z[1] - x[1]).map(x => ({ n: x[0], id: '', w: 1 - x[1] / 100 })); },
    word: () => N.world.words.filter(w => w.w !== 'Incumbent').map(w => ({ n: w.w, id: 'w-' + N.slug(w.w), w: 1 }))
  };
  const slot = k => { const l = SLOTS[k + N.kids()]; if (l && l.nat === !!N.nat) return l; const seen = new Map(), all = MAKE[k](); all.forEach(x => { x.k = norm(x.n); seen.set(x.k, (seen.get(x.k) || 0) + 1); }); const out = all.filter(x => seen.get(x.k) === 1).sort((a, b) => a.w - b.w); out.nat = !!N.nat; return (SLOTS[k + N.kids()] = out); };
  /* the beginning of the question, whom it can be about, the end of it */
  const FRAMES = [
    ['Who is the governor of ', 'state', '?'], ['Who was the first governor of ', 'state', '?'], ['Who are the senators for ', 'state', '?'], ['When was ', 'named', ' created?'], ['Which ethnic groups live in ', 'land', '?'], ['How many local governments does ', 'state', ' have?'],
    ['How did ', 'leader', ' come to power?'], ['What did critics say about ', 'judged', '?'], ['How old is ', 'alive', '?'], ['When did ', 'dead', ' die?'], ['Where was ', 'birth', ' born?'], ['When was ', 'birthday', ' born?'], ['Which school did ', 'school', ' go to?'], ['Which offices did ', 'offices', ' hold?'],
    ['Who was president in ', 'presidency', '?'], ['Who ruled Nigeria in ', 'ruled', '?'], ['What happened in ', 'ruled', '?'], ['Who is the minister of ', 'ministry', '?'], ['Who was the first minister of ', 'ministry', '?'],
    ['Who was born in ', 'birthyear', '?'], ['Who died in ', 'deathyear', '?'], ['Who was born in ', 'hometown', '?'],
    ['Where do the ', 'group', ' live?'], ['What language do the ', 'group', ' speak?'], ['What does ', 'word', ' mean?']
  ];
  /* questions of their own, those asked most first, with the pages that they are about */
  const READY = [
    ['Who is the president of Nigeria?', 'o-leaders'], ['When did Nigeria become independent?', 't-1960-10-01 e-1914-1960'], ['Why did the civil war start?', 'e-1967-1970 h-biafra p-chukwuemeka-odumegwu-ojukwu p-yakubu-gowon'], ['Who was the first president of Nigeria?', 'o-leaders'], ['How many states does Nigeria have?', 'states borders'], ['Who ruled Nigeria the longest?', 'o-leaders'],
    ['How does a bill become a law?', 'rule-assembly assembly'], ['What is the exclusive list?', 'rule-federal'], ['What is federal character?', 'rule-federal'], ['How can a president be impeached?', 'rule-checks rule-president'], ['What is the highest court in Nigeria?', 'rule-courts'], ['What are the functions of local government?', 'rule-local'], ['Who wrote the constitution of 1999?', 'rule-constitution'], ['What is the separation of powers?', 'rule-checks'], ['What are the fundamental human rights?', 'rule-rights'], ['What is derivation?', 'rule-money'],
    ['How long was the civil war?', 'e-1967-1970'], ['How many people died in the civil war?', 'e-1967-1970 h-dispute--dead'], ['How did the civil war end?', 'e-1967-1970 h-end'], ['Who was the leader of Biafra?', 'e-1967-1970 h-biafra'], ['Why did so many people starve in Biafra?', 'h-hunger e-1967-1970'], ['Why did Britain help the federal side in the civil war?', 'h-world e-1967-1970'],
    ['How many coups were there in Nigeria?', 'coups coup-january-1966 coup-july-1966'], ['Why did the first coup happen?', 'coup-january-1966 h-army-1966 t-1966-01-15'], ['Why did the second coup happen?', 'coup-july-1966 h-ironsi t-1966-07-29'], ['When was the last coup?', 'coups'], ['How did Murtala Mohammed die?', 'p-murtala-mohammed coup-dimka-1976 t-1976-02-13'],
    ['Who cancelled the election of 12 June 1993?', 't-1993-06-12 t-1993-06-23 e-1979-1993 star-moshood-abiola p-ibrahim-babangida'], ['How did Moshood Abiola die?', 'star-moshood-abiola t-1993-06-12'], ['How did Sani Abacha die?', 'p-sani-abacha e-1993-1999'], ['Why was Ken Saro-Wiwa hanged?', 'star-ken-saro-wiwa t-1995-11-10 p-sani-abacha'], ['Who killed Dele Giwa?', 'j-dele-giwa'],
    ['What is the capital of Nigeria?', 's-fct s-lagos'], ['Why was the capital moved to Abuja?', 's-fct s-lagos t-1991-12-12'], ['Who named Nigeria?', 'star-flora-shaw'], ['Why were the North and the South joined in 1914?', 'h-amalgamation t-1914-01-01'], ['When did Nigeria become a republic?', 't-1963-10-01'], ['When was oil discovered in Nigeria?', 't-1956-01-15'], ['Why did the women of Aba rise in 1929?', 'h-womens-war t-1929-11-18'],
    ['Who was the first prime minister?', 'p-abubakar-tafawa-balewa o-leaders'], ['Who was the youngest head of state?', 'o-leaders p-yakubu-gowon'], ['Which leaders died in office?', 'o-leaders'], ['Who was the first woman governor?', 'p-virginia-etiaba'], ['How many women have been ministers?', 'governments'], ['Who was the first woman minister?', 'p-ebun-oyagbola'],
    ['How many ethnic groups are there in Nigeria?', 'peoples'], ['How many languages are there in Nigeria?', 'peoples'], ['Which is the largest state in Nigeria?', 's-niger states'], ['When were the states of Nigeria created?', 'borders states'],
    ['How did Boko Haram start?', 'star-boko-haram t-2009-07-26'], ['What was EndSARS about?', 'star-end-sars t-2020-10-20'], ['Who annulled the election of 1993?', 't-1993-06-23'], ['Who is the Chief of Army Staff?', 'o-army-chiefs'], ['Who is the Inspector-General of Police?', 'o-police-chiefs'], ['Who is the Chief Justice of Nigeria?', 'o-chief-justices'], ['Who was the first Nigerian Chief Justice?', 'o-chief-justices p-adetokunbo-ademola'], ['Who is the Chief of Staff to the President?', 'o-chief-of-staff'], ['Who is the National Security Adviser?', 'o-security-adviser'], ['Who is the Secretary to the Government of the Federation?', 'o-secretary-to-the-government'], ['Who is the Head of the Civil Service?', 'o-head-of-service'], ['How many senators are there?', 'assembly'], ['What happened today?', 'day']
  ];
  /** the best questions that go on from what was typed so far */
  /** makes the dictionary and the lists of questions for so many thousandths of a second; true when they are ready */
  N.ask.step = function (ms) {
    const until = performance.now() + ms; if (!make(until)) return false;
    for (const k of Object.keys(MAKE)) { slot(k); if (performance.now() > until) return k === 'word'; }
    return true;
  };
  N.ask.next = function (text, most) {
    const t = norm(text), w = t.split(' ').filter(Boolean), out = new Map(), shut = /\s$/.test(text); if (!w.length) return [];
    const put = (q, s) => { if (norm(q) !== t && !(out.get(q) >= s)) out.set(q, s); }, same = (a, b, last) => a === b || (last && !shut && b.startsWith(a)), strong = l => l.some(x => !F.STOP.has(x) && x !== 'nigeria');
    READY.forEach(function ([q], n) {
      const have = norm(q).split(' '); let i = 0; const all = w.every((x, k) => { while (i < have.length && !same(x, have[i], k === w.length - 1)) i++; return i++ < have.length; });
      if (all && (w.some(x => !F.STOP.has(x) && x.length > 2) || (w.length > 1 && norm(q).startsWith(t)) || (w.length === 1 && norm(q).startsWith(t)))) put(q, (norm(q).startsWith(t) ? 4 : 2) + w.length / have.length - n / 100);
    });
    FRAMES.forEach(function ([head, kind, tail], n) {
      const H = norm(head).split(' '), T = norm(tail).split(' ').filter(Boolean);
      for (let k = 0; k < H.length; k++) {
        const L = H.length - k; if (k && !strong(H.slice(k))) break;
        if (w.length <= L) { if (!w.every((x, i) => same(x, H[k + i], i === w.length - 1)) || (k && !strong(w)) || (!k && w.length < 2)) continue; slot(kind).slice(0, 2).forEach((x, i) => put(head + x.n + tail, 2 + (k ? 0 : 1) + w.length / H.length - n / 50 - i)); break; }
        if (!w.slice(0, L).every((x, i) => x === H[k + i])) continue;
        let rest = w.slice(L); for (let j = Math.min(T.length, rest.length - 1); j > 0; j--) { const e = rest.slice(-j); if (e.every((x, i) => same(x, T[i], i === j - 1))) { rest = rest.slice(0, -j); break; } }
        const r = rest.join(' '); slot(kind).filter(x => (' ' + x.k).includes(' ' + r)).sort((a, b) => (a.w + (a.k.startsWith(r) ? 0 : 1.5)) - (b.w + (b.k.startsWith(r) ? 0 : 1.5))).slice(0, 4).forEach((x, i) => put(head + x.n + tail, 6 + (k ? 0 : 1) + (x.k === r ? 1 : 0) - i / 5 - n / 100)); break;
      }
    });
    return [...out].sort((a, b) => b[1] - a[1]).slice(0, most || 5).map(x => x[0]);
  };
  /** questions about a page. not: the question that was just answered */
  N.ask.on = function (id, not, most) {
    const own = READY.filter(x => x[1].split(' ').includes(id)).map(x => x[0]), more = [], old = squeeze(norm(not || ''));
    FRAMES.forEach(f => { if (/^(ruled|presidency)$/.test(f[1])) return; const x = slot(f[1]).find(y => y.id === id); if (x) more.push(f[0] + x.n + f[2]); });
    const out = []; for (const q of own.concat(more)) { if (out.length >= (most || 5)) break; if (squeeze(norm(q)) !== old && !out.includes(q) && N.ask(q)) out.push(q); }
    return out;
  };
  /** the first questions of the list, for those who do not know what to ask */
  N.ask.ready = READY.map(x => x[0]); N.ask.frames = FRAMES; N.ask.slot = slot;
  N.ask.read = read; N.ask.dated = dated;
})();
