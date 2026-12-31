/* The search engine of the encyclopedia.
   N.search knows the name of every page and answers at once; the suggestions and the lists of names use it.
   N.find reads the texts as well, paragraph by paragraph, and puts the best page first; the page of results uses it.
   It reads the data files of the pages themselves, so a new chapter or article is found as soon as it stands in them.
   All of it runs on the reader's own device: what somebody searches for is sent nowhere. */
(function () {
  'use strict';
  const N = window.Nigeriana;

  /* ---------- words ---------- */
  const SAME = [[/\b(muhammadu|muhammed|muhammad|mohammad|mohammadu|mohamed|mohamad|muhamed|mohd)\b/g, 'mohammed'], [/\b(abubaker|abubarkar)\b/g, 'abubakar'], [/\b(yar adua)\b/g, 'yaradua'], [/\babdul (?=[a-z])/g, 'abdul']];
  const HOOK = { 'ɓ': 'b', 'ɗ': 'd', 'ƙ': 'k', 'ƴ': 'y', 'ŋ': 'n', 'ɛ': 'e', 'ə': 'e', 'ɔ': 'o', 'ɨ': 'i', 'ø': 'o', 'ł': 'l', 'đ': 'd', 'ß': 'ss', 'æ': 'ae' }, HOOKS = new RegExp('[' + Object.keys(HOOK).join('') + ']', 'g');
  /** a text in small letters, without accents and signs, and with one spelling for names that have several */
  const plain = s => N.plain(String(s).toLowerCase().replace(HOOKS, c => HOOK[c])), MAYBE = /m[ou]ham|mohd|abuba|yar adua|abdul /;
  const norm = N.norm = s => { const t = plain(s); return MAYBE.test(t) ? SAME.reduce((x, r) => x.replace(r[0], r[1]), t) : t; };

  /** the stem of an English word, after Martin Porter: elections, elected and election all become elect */
  const porter = (function () {
    const TWO = { ational: 'ate', tional: 'tion', enci: 'ence', anci: 'ance', izer: 'ize', bli: 'ble', alli: 'al', entli: 'ent', eli: 'e', ousli: 'ous', ization: 'ize', ation: 'ate', ator: 'ate', alism: 'al', iveness: 'ive', fulness: 'ful', ousness: 'ous', aliti: 'al', iviti: 'ive', biliti: 'ble', logi: 'log' };
    const THREE = { icate: 'ic', ative: '', alize: 'al', iciti: 'ic', ical: 'ic', ful: '', ness: '' };
    const C = '[^aeiou][^aeiouy]*', V = '[aeiouy][aeiou]*', re = s => new RegExp(s);
    const m0 = re('^(' + C + ')?' + V + C), m1 = re('^(' + C + ')?' + V + C + '(' + V + ')?$'), m2 = re('^(' + C + ')?' + V + C + V + C), vowel = re('^(' + C + ')?[aeiouy]'), cvc = re('^' + C + '[aeiouy][^aeiouwxy]$');
    const two = re('^(.+?)(' + Object.keys(TWO).join('|') + ')$'), three = re('^(.+?)(' + Object.keys(THREE).join('|') + ')$'), four = /^(.+?)(al|ance|ence|er|ic|able|ible|ant|ement|ment|ent|ou|ism|ate|iti|ous|ive|ize)$/;
    return function (w) {
      const y = w[0] === 'y'; let m;
      if (y) w = 'Y' + w.slice(1);
      if (/(ss|i)es$/.test(w)) w = w.slice(0, -2); else if (/[^s]s$/.test(w)) w = w.slice(0, -1);
      if ((m = /^(.+?)eed$/.exec(w))) { if (m0.test(m[1])) w = w.slice(0, -1); } else if ((m = /^(.+?)(ed|ing)$/.exec(w)) && vowel.test(m[1])) {
        w = m[1];
        if (/(at|bl|iz)$/.test(w)) w += 'e'; else if (/([^aeiouylsz])\1$/.test(w)) w = w.slice(0, -1); else if (cvc.test(w)) w += 'e';
      }
      if ((m = /^(.+?)y$/.exec(w)) && vowel.test(m[1])) w = m[1] + 'i';
      if ((m = two.exec(w)) && m0.test(m[1])) w = m[1] + TWO[m[2]];
      if ((m = three.exec(w)) && m0.test(m[1])) w = m[1] + THREE[m[2]];
      if ((m = four.exec(w))) { if (m2.test(m[1])) w = m[1]; } else if ((m = /^(.+?[st])ion$/.exec(w)) && m2.test(m[1])) w = m[1];
      if ((m = /^(.+?)e$/.exec(w)) && (m2.test(m[1]) || (m1.test(m[1]) && !cvc.test(m[1])))) w = m[1];
      if (/ll$/.test(w) && m2.test(w)) w = w.slice(0, -1);
      return y ? 'y' + w.slice(1) : w;
    };
  })();
  /* forms that no rule finds, and the people of a country with the country itself */
  const FORMS = {};
  ('women woman,men man,children child,fought fight,won win,led lead,built build,sold sell,bought buy,shot shoot,fell fall,fallen fall,wrote write,written write,stole steal,stolen steal,became become,chose choose,chosen choose,took take,taken take,gave give,given give,held hold,paid pay,met meet,died die,dies die,dying die,dead die,death die,deaths die,began begin,begun begin,sang sing,sung sing,' +
    'biafran biafra,biafrans biafra,nigerian nigeria,nigerians nigeria,british britain,american america,americans america,african africa,africans africa,french france,russian russia,russians russia,cameroonian cameroon,ghanaian ghana,chadian chad,nigerien niger,chinese china,israeli israel,egyptian egypt,portuguese portugal,swedish sweden,irish ireland,ibo igbo,ibos igbo,ibibios ibibio')
    .split(',').forEach(x => { const [a, b] = x.split(' '); FORMS[a] = b; });
  const stems = new Map();
  /** what a word is filed under. American spellings go with the British ones */
  const key = function (w) {
    let k = stems.get(w);
    if (k !== undefined) return k;
    k = FORMS[w] || w.replace(/^(\d+)(st|nd|rd|th)$/, '$1');
    if (k.length > 3 && !/\d/.test(k)) k = porter(k.replace(/^(col|lab|hon|neighb|harb|arm|fav|hum)our/, '$1or').replace(/^(cent|theat)re(s?)$/, '$1er$2').replace(/^(def|off|lic)ence/, '$1ense').replace(/^programme/, 'program').replace(/(.{3})is(e|es|ed|ing|er|ers|ation|ations)$/, '$1iz$2'));
    stems.set(w, k);
    return k;
  };
  /* words that say how a question is put, not what it is about */
  const STOP = new Set('a an the and or but of in on at to for from by with as into over under about is are was were be been being am do does did done has have had can could would should will shall may might must who whom whose what which when where why how that this these those there here it its he him his she her they them their i me my we us our you your not no so if than then also just please tell show give find know want need let get got more most many much some any all'.split(' '));
  /* words that mean nearly the same. A page with the other word counts too, but less */
  const KIN = {};
  ['discover discovery', 'colonise colonize colony colonial colonialism', 'kill murder assassinate assassination massacre', 'die killed', 'prison jail detained detention arrested imprisoned', 'soldier army military troops', 'election vote poll ballot', 'plane aeroplane airplane aircraft airlift', 'oil petroleum crude', 'petrol fuel', 'newspaper press journalist editor', 'famine hunger starvation starving', 'protest demonstration riot', 'independence independent freedom', 'corruption bribe bribery looted stolen', 'church christian christianity', 'mosque muslim islam islamic', 'britain colonial england', 'phone telephone mobile', 'railway train', 'begin start', 'end finish', 'create form found establish', 'debt loan borrowed', 'tribe ethnic peoples', 'king oba emir', 'president leader ruler', 'song music musician singer', 'rich wealthy billionaire', 'strike walkout', 'coup putsch mutiny', 'bomb explosion', 'school college', 'book novel writer', 'theatre theater drama', 'flag emblem', 'anthem song', 'capital abuja', 'lawmaker legislator senator', 'reps representatives', 'gun rifle weapon arms', 'refugee fled displaced', 'speech address broadcast']
    .forEach(function (row) { const k = [...new Set(row.split(' ').map(key))]; k.forEach(a => { KIN[a] = [...new Set((KIN[a] || []).concat(k.filter(b => b !== a)))]; }); });
  /** true when two words differ in no more than so many letters. Two neighbours that changed places count as one mistake */
  const near = function (a, b, most) {
    if (Math.abs(a.length - b.length) > most) return false;
    let old = [], row = Array.from({ length: b.length + 1 }, (_, i) => i), before = 0;
    for (let i = 1; i <= a.length; i++) {
      const now = [i]; let low = i;
      for (let j = 1; j <= b.length; j++) {
        now[j] = Math.min(row[j] + 1, now[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) now[j] = Math.min(now[j], old[j - 2] + 1);
        low = Math.min(low, now[j]);
      }
      if (Math.min(low, before) > most) return false;
      before = low; old = row; row = now;
    }
    return row[b.length] <= most;
  };

  /* names by which people are known, for finding them */
  const NICK = {
    'nnamdi-azikiwe': 'Zik, Zik of Africa', 'obafemi-awolowo': 'Awo', 'ahmadu-bello': 'Sardauna, Sardauna of Sokoto', 'abubakar-tafawa-balewa': 'Golden Voice of Africa', 'ibrahim-babangida': 'IBB', 'olusegun-obasanjo': 'OBJ',
    'goodluck-jonathan': 'GEJ', 'muhammadu-buhari': 'PMB', 'bola-tinubu': 'BAT, Jagaban, Asiwaju Tinubu', 'chukwuemeka-odumegwu-ojukwu': 'Emeka Ojukwu, Ikemba', 'ngozi-okonjo-iweala': 'NOI', 'babatunde-fashola': 'BRF', 'lateef-jakande': 'LKJ', 'bola-ige': 'Cicero of Esa Oke', 'sam-mbakwe': 'the weeping governor',
    'murtala-mohammed': 'Murtala', 'abdulsalami-abubakar': 'Abdulsalam, Abdusalam, Abdusalami', 'sani-abacha': 'Sanni Abacha'
  };
  const also = p => [p.al, NICK[p.i]].filter(Boolean).join(', ');
  /* names by which readers know an event whose page is called otherwise */
  const KNOWN = {
    'star-npc': 'NPC',
    'h-mid-west--1': 'Biafran invasion of the Midwest', 'h-enugu-asaba--2': 'fall of Enugu, capture of Enugu', 'h-enugu-asaba--4': 'Asaba massacre, Asaba killings', 'h-enugu-asaba--5': 'fall of Calabar, capture of Calabar', 'h-onitsha--5': 'fall of Onitsha, capture of Onitsha',
    'h-onitsha--7': 'Abagana ambush', 'h-coast--5': 'fall of Port Harcourt, capture of Port Harcourt', 'h-three-cities--2': 'fall of Aba, capture of Aba', 'h-three-cities--3': 'fall of Owerri, capture of Owerri', 't-1970-01-15': 'surrender of Biafra, Biafran surrender, end of Biafra',
    't-1914-01-01': 'amalgamation, amalgamation of 1914, birth of Nigeria', 'h-amalgamation': 'amalgamation, amalgamation of 1914, birth of Nigeria',
    't-1929-11-18': 'Aba women riot, Aba women riots, Aba womens riot, Aba womens war, womens riots of 1929', 'h-womens-war': 'Aba women riot, Aba women riots, Aba womens riot, Aba womens war, womens riots of 1929',
    't-1945-06-22': 'general strike of 1945', 't-1949-11-18': 'Enugu colliery shooting, Enugu coal miners, colliery massacre', 'h-enugu-1949': 'Enugu colliery shooting, colliery massacre', 't-1953-03-31': 'Enahoro motion', 't-1953-05-16': 'Kano riot of 1953',
    't-1956-01-15': 'discovery of oil, first oil well, crude oil', 't-1960-10-01': 'independence day, independence of Nigeria, end of British rule', 't-1965-10-11': 'Operation Wetie, wild wild west', 'h-west-1965': 'Operation Wetie, wild wild west',
    't-1966-01-15': 'January 1966 coup, first military coup, majors coup', 't-1966-05-24': 'unification decree', 't-1966-07-29': 'counter coup, countercoup, July 1966 coup, July rematch, second military coup', 'h-july-1966': 'counter coup, countercoup, July 1966 coup, July rematch',
    'h-killings-1966': 'pogrom, pogroms, pogroms of 1966, massacres of 1966', 't-1961-02-11': 'Southern Cameroons leaves Nigeria, Cameroon leaves Nigeria, plebiscite, referendum of 1961', 't-1967-01-04': 'Aburi, Aburi accord, Aburi conference, Aburi agreement, Aburi meeting', 'h-aburi': 'Aburi accord, Aburi conference, Aburi agreement', 't-1967-05-27': 'creation of states, twelve states', 't-1967-05-30': 'secession of Biafra, secession, Republic of Biafra',
    't-1967-07-06': 'start of the civil war, start of the Biafran war', 'h-after--5': 'Ojukwu returns from exile, return of Ojukwu', 't-1970-01-15': 'end of the civil war, end of the Biafran war, no victor no vanquished', 't-1973-05-22': 'NYSC, National Youth Service Corps, youth corps', 't-1975-05-28': 'Economic Community of West African States', 't-1975-07-29': 'coup of 1975',
    't-1976-02-03': 'creation of states', 't-1976-02-13': 'Dimka coup, assassination of Murtala Mohammed', 't-1977-01-15': 'FESTAC 77, Festival of Arts and Culture', 't-1983-12-31': 'coup of 1983', 't-1984-03-20': 'WAI', 't-1985-08-27': 'coup of 1985', 't-1987-09-23': 'creation of states', 't-1990-04-22': 'Gideon Orkar',
    't-1991-08-27': 'creation of states', 't-1991-12-12': 'capital moves from Lagos to Abuja', 't-1993-06-12': 'June 12, Abiola election, election of 1993, 1993 election', 't-1993-06-23': 'annulment, June 12 annulment, annulled election', 't-1995-11-10': 'Ogoni nine, Ogoni 9', 't-1996-10-01': 'creation of states', 't-1998-06-08': 'death of Abacha',
    't-1999-05-29': 'return to democracy, end of military rule', 't-2001-08': 'GSM, mobile phone, cell phones', 't-2002-10-10': 'Bakassi peninsula', 't-2005-10-20': 'debt relief, debt forgiveness', 't-2006-05-16': 'third term agenda', 't-2009-06-25': 'amnesty programme, militants',
    't-2009-07-26': 'Boko Haram insurgency, insurgency', 't-2012-01-01': 'Occupy Nigeria, fuel subsidy', 't-2014-04-14': 'Chibok girls, kidnapped schoolgirls, girls of Chibok', 't-2015-03-28': '2015 election, election of 2015', 't-2020-02-27': 'coronavirus, corona, COVID, pandemic, lockdown', 't-2020-10-20': 'EndSARS, End SARS, Lekki toll gate, Lekki massacre',
    't-2023-02-25': '2023 election, election of 2023', 't-2023-05-29': 'fuel subsidy, subsidy removal', 't-2024-05-29': 'national anthem', 't-2027-01-16': '2027 election, election of 2027',
    'o-chief-of-staff': 'Chief of Staff, president’s chief of staff, chief of staff to the president', 'o-secretary-to-the-government': 'SGF, Secretary to the Government, Secretary to the Government of the Federation', 'o-security-adviser': 'NSA, National Security Adviser, National Security Advisor, security adviser', 'o-head-of-service': 'Head of Service, Head of the Civil Service, HOS',
    'o-chief-justices': 'CJN, Chief Justice, Chief Justice of Nigeria, head of the judiciary', 'o-supreme-court': 'Supreme Court justices, Supreme Court judges, justice of the Supreme Court, judges', 'o-court-of-appeal': 'President of the Court of Appeal, Court of Appeal, Appeal Court', 'o-federal-high-court': 'Chief Judge of the Federal High Court, Federal High Court', 'o-industrial-court': 'National Industrial Court, labour court', 'o-regional-ministers': 'regional ministers, ministers of the Northern Region, ministers of the Eastern Region, ministers of the Western Region, ministers of the Mid-West, regional government',
    'o-defence-chiefs': 'Chief of Defence Staff, CDS, defence chief, defence chiefs', 'o-army-chiefs': 'Chief of Army Staff, COAS, army chief, army chiefs, General Officer Commanding', 'o-navy-chiefs': 'Chief of Naval Staff, naval chief, navy chief, navy chiefs', 'o-air-chiefs': 'Chief of the Air Staff, air force chief, air force chiefs', 'o-police-chiefs': 'Inspector-General of Police, Inspectors-General, IGP, police chief, police chiefs',
    'coup-january-1966': 'January 1966 coup, first military coup, majors coup', 'coup-july-1966': 'counter coup, countercoup, July 1966 coup, July rematch, second military coup', 'coup-july-1975': 'coup of 1975, third coup, bloodless coup, coup against Gowon', 'coup-dimka-1976': 'coup of 1976, 1976 coup, Dimka coup attempt, assassination of Murtala Mohammed',
    'coup-december-1983': 'coup of 1983, 1983 coup, fourth coup, coup against Shagari', 'coup-august-1985': 'coup of 1985, 1985 coup, fifth coup, coup against Buhari', 'coup-vatsa-1985': 'Vatsa coup, Mamman Vatsa coup', 'coup-orkar-1990': 'coup of 1990, 1990 coup, Gideon Orkar coup, coup against Babangida', 'coup-november-1993': 'coup of 1993, 1993 coup, sixth coup, coup against Shonekan', 'coup-march-1995': 'coup of 1995, 1995 coup, phantom coup', 'coup-diya-1997': 'Diya coup, coup of 1997, 1997 coup',
    'h-dispute--dead': 'civil war deaths, civil war death toll, how many people died in the civil war, how many Biafrans died in the Biafran war, casualties of the Nigerian civil war', 'h-dispute--soldiers': 'soldiers died in the civil war, soldiers killed in the Biafran war', 'h-dispute--hunger': 'people starved to death in Biafra a day, children starved in the civil war, died of hunger', 'h-dispute--january': 'people killed in the January 1966 coup, deaths in the first military coup', 'h-dispute--july': 'soldiers died in the July 1966 coup, deaths in the second coup, people killed in the counter coup',
    'h-dispute--killings': 'Igbo killed in the pogrom, Igbos killed in the pogroms of 1966, massacres of 1966, people died in the North in 1966', 'h-dispute--asaba': 'people died in the Asaba massacre, killed in the Asaba massacre', 'h-dispute--west': 'people killed in Operation Wetie, killed in the Western Region crisis', 'h-dispute--census': 'population of Nigeria in 1963, census of 1962, census of 1963', 'h-dispute--strike': 'general strike of 1945', 'h-dispute--kano-1953': 'people killed in the Kano riot of 1953, Kano riots', 'h-dispute--egba': 'people killed in the Adubi war, Egba uprising', 'h-dispute--calabar': 'people died in the Calabar massacre', 'h-dispute--flight': 'Igbo refugees fled back to the East', 'h-dispute--abagana': 'soldiers killed in the Abagana ambush'
  };

  /* words by which people look for a page although they do not stand on it */
  const SOUGHT = {
    's-fct': 'Aso Rock, Aso Villa, presidential villa, seat of the president', 'o-power': 'NEPA, PHCN, light, electricity', 'o-power-and-steel': 'NEPA', 'star-boko-haram': 'Sambisa, Sambisa forest, insurgents', 'g-shagari': 'federal character',
    't-1973-01-01': 'currency, money, new money', 'star-fela-kuti': 'Kalakuta, Kalakuta Republic, Shrine, afrobeat', 'g-murtala#0': 'Kalakuta, Kalakuta Republic', 'g-babangida#1': 'SAP, austerity', 'e-1979-1993': 'SAP'
  };

  /* The pages that cover a whole subject, and the words by which people look for them. Whoever types one of these words, or the name of such a page, gets that page first;
     a word after a tilde only helps to find it */
  const EYE = {
    'subject-history': 'history, subjects', 'subject-geography': 'geography, geographical, land, landscape', 'subject-people-places': 'people and places, politics', 'subject-science-nature': 'science, sciences, nature, scientist, scientists, animals, wildlife, plants, medicine, technology', 'subject-arts-literature': 'art, arts, literature, culture, music, books, writers, writer, poets, poet, artists, artist, novels', 'subject-sports-recreation': 'sport, sports, recreation, athletes, athlete, festivals, festival, tourism', 'subject-games': 'game, games, play, play a game', 'subject-dictionary': 'dictionary', 'subject-kids': 'kids, children, for kids, for children',
    history: 'history of Nigeria, Nigerian history, colonial history', people: 'politician, politicians, person, list of people, biography, biographies, ~women', states: 'map, maps, state, zones, geopolitical zones, list of states, 36 states, local governments',
    peoples: 'tribe, tribes, ethnic group, ethnicity, ethnicities, language, languages, language family, language families, language tree, family tree, nations', languages: 'language map, map of languages, languages map, linguistic map, ethnic map, tribal map, map of tribes, map of ethnic groups, ethnolinguistic map, where languages are spoken, map, maps, ~language, ~languages', borders: 'map, maps, border, boundary, boundaries, old maps, provinces, regions, state creation, creation of states, how states were created',
    atlas: 'atlas, map, maps, world atlas, atlas of Nigeria, map of Nigeria, thematic map, physical map, political map, satellite, satellite picture, own map, blank map, colour the map',
    governments: 'government, regime, regimes, administrations, cabinet, cabinets', assembly: 'parliament, seats, senator, senators, House of Representatives, house of reps, lawmakers, legislators, legislature', timeline: 'dates, events, chronology, time line', born: 'year of birth, birth year, born in, petrol price, price of petrol, fuel price, fuel, pump price, minimum wage, wage, wages, salary, inflation, prices, cost of living, exchange rate, naira to dollar, dollar, population, how much was petrol', day: 'date, birthday, birthdays, today, on this day, who was in charge',
    tours: 'tour, virtual tour, virtual tours, 3d, virtual reality, vr, walk', galaxy: 'mind map, connections, network, who holds power', quiz: 'questions, ~test, ~game, ~games, ~play', 'game-ayo': 'ayoayo, ayo olopon, opon ayo, mancala, oware, warri, board game', 'game-states': 'map game, map quiz, guess the state, states quiz', 'game-order': 'order game, history game', 'game-pairs': 'word game, matching game, language game', 'game-letters': 'guess the word, hangman, spelling game', words: 'glossary, dictionary, definitions, word', dictionary: 'translate, translation, translations, translator, vocabulary, words, hausa words, igbo words, yoruba words, learn hausa, learn igbo, learn yoruba, hausa dictionary, igbo dictionary, yoruba dictionary, ~hausa, ~igbo, ~yoruba, ~language', 'dictionary-spoken': 'pidgin, pidgin english, nigerian pidgin, nigerian english, broken english, slang, slangs, nigerian slang, street language', 'dictionary-short': 'abbreviation, abbreviations, acronym, acronyms, initials, letters, full meaning', 'dictionary-count': 'numbers, numerals, counting, count, one to ten, 1 to 10, count to 10',
    sure: 'how sure, sure, certain, reliable, trust, official record, only Wikipedia, several sources, disputed, marks, source check, true', governed: 'how Nigeria is governed, government and politics, civics, civic education, political system, system of government, structure of government, arms of government, levels of government, who decides, WAEC government, JAMB government, NECO government, ~constitution', elections: 'election, elections, vote, votes, voting, voter, voters, turnout, presidential election, presidential elections, general election, general elections, election results, results, INEC, ballot, polls, 2027 election', coups: 'coup, coups, plot, plots, coups in Nigeria, putsch, overthrow, mutiny, treason, military takeover, military coup, military coups', cases: 'corruption, corrupt, scandal, scandals, corruption cases, fraud, bribe, bribes, bribery, embezzlement, looting, money laundering, EFCC, ICPC, trial, trials', sectors: 'industry, industries, sector, sectors, economy, economic, ~business, GDP, gross domestic product, jobs, manufacturing', cost: 'cost of corruption, what corruption cost, price of corruption, how much was stolen, money lost, stolen money, returned money, recovered loot, classrooms, hospitals, health centres', casenet: 'connections, connected, godfather, godfathers, links between politicians', newspapers: 'newspaper, newspapers, old newspaper, old newspapers, front page, front pages, headline, headlines, newspaper archive, archive, archives, daily times, west african pilot, nigerian tribune, nigerian observer, new nigerian, morning post, weekend concord', critics: 'critic, critics, criticism, opposition, activist, activists', journalists: 'journalist, journalism, press, media, reporter, reporters, newspaper, newspapers, editors',
    compare: 'compare, comparison, versus', notebook: 'notebook, saved, notes, bookmarks', about: 'about, contact, email, mail, ~address, ~write, ~report, mistake, mistakes, error, ~wrong, correction, privacy, data, sources, licence, copyright, who made this',
    'e-1967-1970': 'war, wars', 'galaxy-country': 'country, foreign countries, neighbours, foreign relations', 'galaxy-organization': 'organisation, organisations, party, parties, political party, political parties, union, unions, trade unions, armed groups', 'galaxy-company': 'company, firm, firms, business, businesses, corporations',
    'galaxy-asset-manager': 'asset manager, investors, investment funds', 'galaxy-contract': 'contract, treaty, treaties, deal, deals, agreement, agreements, loan, loans, licences', 'galaxy-weapon': 'weapon, arms, gun, guns, rifle, rifles, aircraft, drone, drones, ship, ships, warship, warships'
  };
  const eye = id => (EYE[id] || '').replace(/~/g, ''), general = (id, name) => new Set((EYE[id] || '').split(',').filter(x => !x.includes('~')).concat(name).map(norm).filter(Boolean)), CATEGORY = { country: 'Countries', company: 'Companies', person: 'People' }, many = c => CATEGORY[c.i] || c.n + 's';

  const held = o => { const n = new Set(o.t.map(t => t.p)).size; return 'Office, ' + n + (n === 1 ? ' person' : ' people'); };

  /* ---------- the name of every page ---------- */
  /** how many of the two files that come later are there: the galaxy and the ethnic groups */
  const late = () => (N.graphNow() ? 1 : 0) + (N.nat ? 2 : 0);
  let shelf;
  /* a plot known only from an accusation is always called that */
  const coup = c => ({ plot: 'Alleged plot, ', failed: 'Coup attempt, ', fell: 'Coup, ' })[c.y] + c.w;
  N.sections = () => N.nav.concat(N.navMore);
  function catalogue() {
    const kids = N.kids(), full = late() + (kids ? 4 : 0); if (shelf && shelf.full === full) return shelf;
    shelf = N.people.map(p => ({ go: 'p-' + p.i, n: p.n, s: N.role(p), k: norm(p.n + ' ' + also(p)), r: p.r, p }));
    const add = (go, n, s, r, more) => shelf.push({ go, n, s, k: norm(n + ' ' + (more || '')), r, g: s[0] });
    /* the pages about a whole subject */
    N.sections().filter(x => x[0] !== 'find').forEach(x => { add(x[0], x[1], x[2], x[0] === 'coups' ? 2 : 6, eye(x[0])); shelf[shelf.length - 1].g = x[1][0]; });
    /* the nine subjects; where a section has the same name (the words, the quiz) it stays the first */
    N.subjects.forEach(x => { add('subject-' + x.i, x.n, 'Subject' + (x.wait ? ', coming soon: ' + x.wait[kids ? 1 : 0] : ': ' + (kids ? x.k : x.s)), 5, eye('subject-' + x.i)); shelf[shelf.length - 1].g = x.n[0]; });
    N.cats.forEach((c, i) => { if (EYE['galaxy-' + c.i]) shelf.push({ go: 'galaxy-' + c.i, n: many(c), s: 'In the galaxy: ' + (kids ? c.k : c.s), k: norm(many(c) + ' ' + eye('galaxy-' + c.i)), r: 4, m: N.motif(i) }); });
    N.themes.forEach((t, i) => shelf.push({ go: 'galaxy-' + t.i, n: t.n, s: 'Theme in the galaxy', k: norm(t.n + ' ' + t.w), r: 1, m: N.themeMark(i), night: 1, wide: new Set(norm(t.n + ' ' + t.w).split(' ')) }));
    N.world.states.forEach(s => add('s-' + s.i, s.n + (s.i === 'fct' ? '' : ' State'), s.i === 'fct' ? 'Territory of the capital' : 'State, capital ' + s.c, 1, s.c + ' ' + s.big + (s.i === 'fct' ? ' Federal Capital Territory Abuja' : '')));
    N.world.states.forEach(s => s.lg.forEach(l => add('b-' + s.i + '.' + N.slug(l), l, s.i === 'fct' ? 'Area council in Abuja' : 'Local government area in ' + s.n + ' State', 12)));
    N.tours.filter(t => t.ready).forEach(t => add('tour-' + t.i, t.t, 'Virtual tour, ' + t.p + ', ' + t.w, 2, t.p + ' ' + t.find));
    N.world.former.forEach(s => add('s-' + s.i, s.n, 'Former region or state, ' + N.year(s.a) + ' to ' + N.year(s.b), 5));
    N.world.govs.forEach(g => add('g-' + g.i, g.t, 'Government, ' + N.span(g.a, g.b), 4));
    N.world.asms.forEach(g => add('a-' + g.i, g.t + (g.i.length > 2 ? ' Senate' : ''), 'National Assembly, ' + N.span(g.a, g.b), 5));
    Object.values(N.world.journ).forEach(l => l.forEach(c => add('j-' + c.i, c.t, 'Journalist, ' + c.o, 3, c.o + ' journalist journalists press')));
    N.world.elec.forEach(e => add('election-' + e.y, 'Election of ' + e.y, e.t + ', ' + N.fmt(e.d), 3, 'presidential election general election vote results ' + e.y + ' ' + e.y + ' election ' + e.c.map(c => c.n).join(' ')));
    N.world.coups.forEach(c => add('coup-' + c.i, c.t, coup(c), 3, 'coup plot attempt ' + c.d.slice(0, 4) + ' ' + N.bare(c.fb)));
    N.world.npe.forEach(e => add('paper-' + e.i, '“' + e.t + '”', N.paperName(e), 7.6, 'newspaper front page headline ' + e.d.slice(0, 4) + ' ' + (kids ? '' : N.bare(e.s))));
    N.world.cases.forEach(c => { if (!kids || c.k) add('case-' + c.i, c.t, 'Corruption case, ' + c.w + '. ' + N.caseKind(c.y), 5, 'corruption scandal case ' + c.d.slice(0, 4)); });
    N.world.sect.forEach(s => { add('sector-' + s[0], s[2], kids ? 'How people earn their money' : 'Sector: ' + s[3], 2, s[4].replace(/~/g, '')); shelf[shelf.length - 1].wide = new Set((s[2] + ',' + s[4].replace(/~/g, '')).split(',').map(norm).filter(Boolean)); });
    N.world.rule.forEach(r => { const w = r[4].replace(/~/g, ''); add('rule-' + r[0], r[kids ? 2 : 1], kids ? 'Who decides in Nigeria?' : 'How Nigeria is governed: ' + r[3], 2, w); shelf[shelf.length - 1].wide = new Set((r[1] + ',' + w).split(',').map(norm).filter(Boolean)); });
    N.world.eras.forEach(g => add('e-' + g.i, g.t, 'Period, ' + g.r.replace('-', ' to '), 4));
    N.world.chapters.forEach((c, n) => {
      shelf.push({ go: 'h-' + c.i, n: c.t, s: 'History, chapter ' + (n + 1) + ', ' + c.w, k: norm(c.t), r: 3, g: 'H' });
      c.e.forEach((e, i) => shelf.push({ go: 'h-' + c.i + '--' + (i + 1), n: e[1], s: N.fmt(e[0].slice(0, 10)) + ', in the history', k: norm(e[1]), r: 7.5, g: 'H', std: !e[3] }));
    });
    N.world.whos.forEach(w => add('h-who--' + w[0], w[1], 'Who was who, 1914 to 1970', 4));
    N.world.words.forEach(g => add('words', g.w, 'Word: ' + N.bare(g.k), 6)); shelf.filter(x => x.go === 'words').forEach(x => { x.word = x.n; });
    Object.values(N.offices).forEach(o => add('o-' + o.i, (N.isMinistry(o) ? 'Ministry: ' : '') + o.n, held(o), 5));
    N.world.events.forEach(e => shelf.push({ go: 'timeline', ev: e.d, n: e.t, s: 'Event, ' + N.fmt(e.d), k: norm(e.t), r: 7, g: 'E' }));
    /* the entries that were written for the galaxy: companies, countries, deals and so on, once their file is there */
    const G = N.graphNow();
    if (G) G.all.filter(x => x.own).forEach(x => shelf.push({ go: 'star-' + x.i, n: x.n, s: N.cats[x.c].n + (x.own.o ? ', ' + x.own.o[0].toLowerCase() + x.own.o.slice(1) : ', ' + N.when(x.w)), k: norm(x.k), r: 3 - Math.min(2.5, x.d / 8), m: N.motif(x.c) }));
    if (N.nat) N.nat.p.forEach(p => shelf.push({ go: 'n-' + p.i, n: p.n, s: 'Ethnic group, ' + N.nationAt(p), k: norm(p.n) + ' ' + p.key, r: 2, g: 'E' }));
    shelf.forEach(x => { x.t = ' ' + norm(x.n) + ' '; if (EYE[x.go] && !x.wide) x.wide = general(x.go, x.n); });
    shelf.full = full;
    return shelf;
  }
  /** the pages whose name fits what was typed, the best first. Every word may be cut short */
  N.search = function (text) {
    const line = norm(text), q = line.split(' ').filter(Boolean), kids = N.kids();
    if (!q.length) return [];
    const hits = [];
    catalogue().forEach(function (x) {
      if (x.std && kids) return;
      if (x.wide && x.wide.has(line)) { hits.push([x.r / 10 - 10, x]); return; }
      let score = x.r * 0.6;
      for (const w of q) {
        const at = (' ' + x.k).indexOf(' ' + w);
        if (at < 0) { if (w.length > 3 && x.k.includes(w)) score += 14; else return; } else score += at === 0 ? 0 : 1.5;
        if (at >= 0 && !(' ' + x.k + ' ').includes(' ' + w + ' ')) score += 2;
        /* a word of the name itself says more than one by which the page can be found as well */
        if (at >= 0 && !x.t.includes(' ' + w)) score += x.p ? 0.5 : 2.5;
      }
      hits.push([score, x]);
    });
    if (!hits.length) catalogue().forEach(function (x) {
      const words = x.k.split(' ');
      if (!(x.std && kids) && q.every(w => words.some(v => v.startsWith(w) || (w.length > 3 && near(w, v, w.length > 6 ? 2 : 1))))) hits.push([20 + x.r, x]);
    });
    return hits.sort((a, b) => a[0] - b[0] || (a[1].n < b[1].n ? -1 : 1)).map(x => x[1]);
  };

  /* ---------- the texts of every page ---------- */
  /* One index for Standard and one for Kids, because the Kids pages have their own words and leave some things out.
     A page has a head (its name, and the other names by which people look for it) and any number of texts, one for each paragraph. */
  const shelves = {}, level = () => (N.kids() ? 'kids' : 'std');
  const files = [];
  let started = null;

  function empty(kids) { return { kids, pages: [], at: {}, texts: [], of: [], heavy: [], sort: [], long: [], sum: 0, post: new Map(), head: new Map(), df: new Map(), seen: new Map(), lex: 0, apart: [0, 0], words: new Map(), proper: new Set(), told: new Set() }; }
  const count = (I, k, page) => { if (I.seen.get(k) !== page) { I.seen.set(k, page); if (!I.lex || !I.df.has(k)) I.df.set(k, (I.df.get(k) || 0) + 1); } };
  /** a new page. up: the page to which it belongs, as an event belongs to its chapter; r: how much it matters, from 0 to 1; A, B: its time;
      al: its other names; not: names that should no longer be used and only lead to the right one; by: words by which people look for it */
  function page(I, id, o) {
    const n = I.pages.length, p = Object.assign({ id, go: id, r: 0.3, no: n }, o), two = /^(.+?) \((.+)\)$/.exec(p.n);
    I.pages.push(p); I.at[id] = p; p.tx = []; p.name = norm(two ? two[1] : p.n); p.names = [p.name]; if (KNOWN[id]) p.al = (p.al ? p.al + ', ' : '') + KNOWN[id]; if (SOUGHT[id]) p.by = (p.by ? p.by + ', ' : '') + SOUGHT[id];
    const names = (text, w) => String(text).split(',').forEach(function (part) {
      const t = norm(part), list = t.split(' ').filter(Boolean); if (!list.length) return;
      if (w > 0.7) p.names.push(t); else if (w > 0.6) (p.old = p.old || []).push(t);
      /* "T. B. Joshua" is also typed "TB Joshua" */
      const short = t.replace(/\b[a-z](?: [a-z])+\b/g, m => m.replace(/ /g, '')); if (short !== t) list.push(...short.split(' ').filter(x => !list.includes(x)));
      if (w > 0.7 && /^peo|^pla/.test(p.k)) list.forEach(x => I.proper.add(x));
      list.forEach(function (x) { const k = key(x), H = I.head.get(k) || new Map(); if (!I.head.has(k)) I.head.set(k, H); if ((H.get(n) || 0) < w) H.set(n, w); count(I, k, n); I.words.set(x, (I.words.get(x) || 0) + 4); });
    });
    p.stems = null; names((two ? two[1] : p.n).replace(/,/g, ' '), 1); if (two) names(two[2], 0.95); if (p.al) names(p.al, 0.9); if (p.not) names(p.not, 0.7); if (p.by) names(p.by, 0.55);
    return p;
  }
  /** one more text of a page. w: how much it counts; sort: 1 for a list of facts, which is not a text to be shown as it stands, 2 for a remark from another page */
  function tell(I, p, text, w, sort) {
    if (!p || !text) return;
    (Array.isArray(text) ? text : [text]).forEach(function (t) {
      if (!t) return;
      const bare = N.bare(t), list = norm(bare).split(' ').filter(Boolean), n = I.texts.length, tf = new Map();
      I.texts.push(bare); I.of.push(p.no); p.tx.push(n); I.heavy.push(w || 1); I.sort.push(+sort || 0); I.long.push(list.length); if (I.lex) I.apart[1]++; else I.sum += list.length;
      list.forEach(x => { const k = key(x); tf.set(k, (tf.get(k) || 0) + 1); I.words.set(x, (I.words.get(x) || 0) + 1); });
      tf.forEach((f, k) => { let P = I.post.get(k); if (!P) I.post.set(k, P = []); P.push(n, f); count(I, k, p.no); });
    });
  }
  const born = p => (p.b ? 'Born' + (p.b.length === 10 ? ' on ' : ' in ') + N.fmt(p.b) : '') + (p.bp ? (p.b ? ' in ' : 'Born in ') + p.bp : '');
  const state = s => s.n + (s.state && s.i !== 'fct' ? ' State' : '');
  const range = (a, b) => ({ A: a ? N.num(a) : null, B: b === 'now' ? N.num('now') : b ? N.num(b) : a ? N.num(a) : null });
  /** the first and the last year in words such as "1958 to 1998" */
  const years = function (w) { const y = (String(w).match(/\d{4}/g) || []).map(Number); return y.length ? { A: y[0], B: /since|today|now/.test(w) ? N.num('now') : y[y.length - 1] + 0.99 } : {}; };

  /* The index is made in pieces: at each yield the work may stop, so that the page can answer its reader in between. */
  /** what is known without any further file: people, places, governments, events, words, and the names of all chapters */
  function* base(I) {
    const W = N.world, kids = I.kids, now = N.num('now'); let n = 0;
    for (const p of N.people) {
      if (++n % 40 === 0) yield;
      const e = page(I, 'p-' + p.i, { n: p.n.replace(/ \(.*\)/, ''), k: 'people', s: N.role(p), p, al: also(p), r: Math.max(0.12, 1 - p.r / 11) + (p.x ? 0.1 : 0), A: isFinite(p.A) ? p.A : null, B: p.now ? now : isFinite(p.B) ? p.B : null });
      const party = [...new Set(p.t.flatMap(t => (t.y || '').replace(/ from [A-Z][a-z]+ \d+/, '').split(/, (?:later )?/)).filter(y => y && y !== 'Military'))];
      const facts = ['Offices: ' + [...new Set(p.t.map(t => t.l))].join('; '), born(p), p.d ? 'Died' + (p.d.length === 10 ? ' on ' : ' in ') + N.fmt(p.d) + (p.dp ? ' in ' + p.dp : '') : '', p.ed && p.ed.length ? 'Schools: ' + p.ed.join('; ') : '', p.jb && p.jb.length ? 'Work: ' + p.jb.join(', ') : '', party.length ? 'Party: ' + party.map(y => (N.partyNames[y] ? N.partyNames[y] + ' (' + y + ')' : y)).join('; ') : ''];
      tell(I, e, facts.filter(Boolean).join('. ') + '.', 0.8, true);
    }
    yield;
    W.states.forEach(function (s) {
      const e = page(I, 's-' + s.i, { n: s.i === 'fct' ? 'Abuja, the Federal Capital Territory' : s.n + ' State', al: s.i === 'fct' ? 'Abuja, FCT, Federal Capital Territory' : s.n, by: s.c + ', ' + s.big, k: 'places', s: s.i === 'fct' ? 'Territory of the capital' : 'State, capital ' + s.c, r: 0.95, A: N.num(s.a), B: now });
      tell(I, e, kids ? N.placeTale(s, s.i) : s.s.concat(s.k || []));
      tell(I, e, 'Capital: ' + s.c + '. Zone: ' + s.z + '. Created on ' + N.fmt(s.a) + (s.f ? ', made from ' + s.f : '') + '. Largest town: ' + s.big + '. Local government areas: ' + s.lg.join(', ') + '.', 0.6, true);
      s.lg.forEach(l => page(I, 'b-' + s.i + '.' + N.slug(l), { n: l, k: 'places', s: s.i === 'fct' ? 'Area council in Abuja' : 'Local government area in ' + s.n + ' State', d: 'What ' + l + ' has been part of since 1914, on the map.', r: 0.1 }));
    });
    W.former.forEach(function (s) {
      const e = page(I, 's-' + s.i, Object.assign({ n: s.n, k: 'places', s: 'Former region or state, ' + N.year(s.a) + ' to ' + N.year(s.b), r: 0.6 }, range(s.a, s.b)));
      tell(I, e, kids ? N.placeTale(s, s.i) : s.s); tell(I, e, 'Capital: ' + s.c + '. From ' + N.fmt(s.a) + ' to ' + N.fmt(s.b) + '.', 0.6, true);
    });
    yield;
    W.govs.forEach(function (g) {
      const e = page(I, 'g-' + g.i, Object.assign({ n: g.t, k: 'government', s: 'Government, ' + g.w + ', ' + N.span(g.a, g.b), by: g.w + ', cabinet, ministers, administration, regime', r: 0.7 }, range(g.a, g.b)));
      tell(I, e, g.s);
      (g.c || []).filter(c => !kids || c.k).forEach(function (c, n) {
        const x = page(I, 'g-' + g.i + '#' + n, Object.assign({ go: 'g-' + g.i, up: 'g-' + g.i, n: c.t, k: 'government', s: 'What critics said about the ' + g.t + ', ' + c.w, by: 'critics, critic, criticism', r: 0.45, seek: 1 }, years(c.w)));
        tell(I, x, kids ? c.k : [c.s, c.a]);
      });
    });
    W.asms.forEach(function (a) {
      const e = page(I, 'a-' + a.i, Object.assign({ n: a.t + (a.i.length > 2 ? ' Senate' : ''), k: 'government', s: 'National Assembly, ' + N.span(a.a, a.b), by: 'Senate, House of Representatives, senators, parliament', r: 0.55 }, range(a.a, a.b)));
      tell(I, e, a.s);
    });
    yield;
    Object.values(N.offices).forEach(function (o) {
      const m = N.isMinistry(o), e = page(I, 'o-' + o.i, { n: (m ? 'Ministry: ' : '') + o.n, al: m ? o.n + ', Minister of ' + o.n + ', ' + o.n + ' minister, Ministry of ' + o.n : '', k: 'government', s: held(o), r: 0.5, d: m ? N.ministry(m) : N.explain(o.t[o.t.length - 1]) });
      tell(I, e, m ? N.ministry(m) : N.explain(o.t[o.t.length - 1]) + ' Everyone who held the office, in order.', 0.7);
    });
    W.eras.forEach(function (x) {
      const e = page(I, 'e-' + x.i, Object.assign({ n: x.t, k: 'history', s: 'Period, ' + x.r.replace('-', ' to '), al: x.i === '1967-1970' ? 'Civil war, Nigerian civil war, Biafran war, Biafra war' : '', by: eye('e-' + x.i), wide: EYE['e-' + x.i] && general('e-' + x.i, x.t), r: 0.8 }, range(x.a, x.b)));
      tell(I, e, kids ? x.k : x.s);
    });
    yield;
    W.events.forEach(function (x) {
      const e = page(I, 't-' + x.d, Object.assign({ go: 'timeline', ev: x.d, n: x.t, k: 'history', s: 'Timeline, ' + N.fmt(x.d), day: x.d, r: x.big ? 0.6 : 0.42 }, range(x.d)));
      tell(I, e, x.s); tell(I, e, N.fmt(x.d) + (x.p && x.p.length ? '. People: ' + x.p.map(i => N.byId[i] && N.byId[i].n).filter(Boolean).join(', ') : '') + '.', 0.5, true);
    });
    W.elec.forEach(function (x) {
      const e = page(I, 'election-' + x.y, Object.assign({ n: 'Election of ' + x.y, k: 'history', s: x.t + ', ' + N.fmt(x.d), by: 'election, vote, result, results, voters, turnout', day: x.d, r: 0.5 }, range(x.d)));
      tell(I, e, kids ? x.k : x.s.concat(x.o || []));
      tell(I, e, x.c.map(c => c.n + ' (' + c.y + ') ' + c.v.toLocaleString('en') + (x.m === 'seats' ? ' seats' : ' votes')).join('; ') + '.' + (x.reg ? ' Registered voters: ' + x.reg.toLocaleString('en') + '.' : ''), 0.6, true);
    });
    W.coups.forEach(function (c) {
      const e = page(I, 'coup-' + c.i, Object.assign({ n: c.t, k: 'history', s: coup(c), by: c.y === 'plot' ? 'plot, coup, accusation, treason' : 'coup, coup d\'état, military takeover' + (c.y === 'failed' ? ', failed coup, attempt' : ''), day: c.d, r: c.y === 'plot' ? 0.4 : 0.55, seek: 1 }, range(c.d)));
      tell(I, e, kids ? c.k : [c.s, c.c, c.q]);
      if (!kids) tell(I, e, 'Against: ' + N.bare(c.fa) + '. ' + (c.y === 'plot' ? 'Accused: ' : 'By: ') + N.bare(c.fb) + '. Deaths: ' + N.bare(c.fd).replace(/\.$/, '') + '. How it ended: ' + N.bare(c.fo), 0.7, true);
    });
    /* a front page: what it says is always called the word of the paper */
    W.npe.forEach(function (c) {
      const e = page(I, 'paper-' + c.i, Object.assign({ n: '“' + c.t + '”', k: 'history', s: N.paperName(c), by: 'newspaper, front page, headline', day: c.d, r: 0.3, seek: 1 }, range(c.d)));
      tell(I, e, kids ? c.k : ['The front page: ' + c.s, c.a, c.q], 0.7);
    });
    yield;
    /* a corruption case: the text, the answer, and who is named. What is only alleged is marked so in every line */
    W.cases.forEach(function (c) {
      const e = page(I, 'case-' + c.i, Object.assign({ n: c.t, k: 'government', s: 'Corruption case, ' + c.w + '. ' + N.caseKind(c.y), by: 'corruption, scandal, corruption case, corruption scandal, ' + c.p.map(i => N.byId[i].n).join(', ') + (c.a ? ', ' + c.a : ''), day: c.d.length === 10 ? c.d : '', r: 0.42, seek: 1 }, range(c.d)));
      tell(I, e, kids ? c.k : [c.s, c.c, c.q]);
      if (!kids) tell(I, e, (c.p.length ? 'Named in the case: ' : '') + c.p.filter(i => !(c.h && c.h[i] === 'said')).map(i => N.byId[i].n + (c.h && c.h[i] ? ' (' + N.caseKind(c.h[i]).toLowerCase() + ')' : '')).join(', ') + (c.p.length ? '. ' : '') + 'Money: ' + c.m.replace(/\.$/, '') + '. Where it stands: ' + N.caseKind(c.y) + '. ' + c.o + '.', 0.7, true);
    });
    yield;
    W.sect.forEach(s => page(I, 'sector-' + s[0], { n: s[2], k: 'economy', s: 'Sector: ' + s[3], by: s[4].replace(/~[^,]+,? ?/g, ''), d: s[3], wide: new Set((s[2] + ',' + s[4].replace(/~/g, '')).split(',').map(norm).filter(Boolean)), r: 0.75 }));
    W.rule.forEach(r => page(I, 'rule-' + r[0], { n: r[kids ? 2 : 1], k: 'government', s: kids ? 'Who decides in Nigeria?' : 'How Nigeria is governed', by: r[4].replace(/~[^,]+,? ?/g, ''), d: r[3], wide: new Set((r[1] + ',' + r[4].replace(/~/g, '')).split(',').map(norm).filter(Boolean)), r: 0.75 }));
    W.chapters.forEach(function (c, n) {
      const span = c.e.length ? range(c.e[0][0].slice(0, 10), c.e[c.e.length - 1][0].slice(0, 10)) : years(c.w), at = 'chapter ' + (n + 1), e = page(I, 'h-' + c.i, Object.assign({ n: c.t, k: 'history', s: 'History, ' + at + ', ' + c.w, r: 0.72 }, span));
      tell(I, e, kids ? c.kl : c.l);
      c.e.forEach(function (v, i) {
        if (kids && !v[3]) return;
        const d = v[0].slice(0, 10), x = page(I, 'h-' + c.i + '--' + (i + 1), Object.assign({ up: 'h-' + c.i, n: v[1], k: 'history', s: 'History, ' + at + ', ' + N.fmt(d), day: d, r: 0.45 }, range(d)));
        tell(I, x, N.fmt(d) + '.', 0.4, true);
      });
    });
    [['h-events', 'Everything by date', 'Every event of the history from 1914 to the Biafran war in one list', 'dates events list'], ['h-war', 'The war on a map', 'A map of the Biafran war with a slider: who held which land in each month', 'map biafra civil war front towns nsukka enugu owerri umuahia aba onitsha port harcourt'], ['h-who', 'Who was who', 'Leaders, officers and people from abroad in the years from 1914 to 1970', 'people biafra officers'], ['h-dispute', 'What is in dispute', 'Numbers and stories on which the sources do not agree', 'numbers dead disputed'], ['h-sources', 'Sources of the history', 'Where the history from 1914 to the Biafran war comes from', 'sources books']]
      .forEach(x => tell(I, page(I, x[0], { n: x[1], k: 'history', s: 'History', by: x[3], r: 0.35 }), x[2]));
    yield;
    N.sections().filter(x => x[0] !== 'find').forEach(x => tell(I, page(I, x[0], { n: x[1], k: 'pages', s: 'Page of the encyclopedia', by: eye(x[0]), wide: general(x[0], x[1]), r: 0.4 }), x[2]));
    N.subjects.forEach(x => tell(I, page(I, 'subject-' + x.i, { n: x.n, k: 'pages', s: 'Subject', by: eye('subject-' + x.i), wide: general('subject-' + x.i, x.n), r: 0.4 }), (x.wait ? [N.subjectLine(x, kids)] : []).concat(kids ? x.k : x.s)));
    Object.values(W.journ).forEach(l => l.filter(c => !kids || c.k).forEach(function (c) {
      const e = page(I, 'j-' + c.i, Object.assign({ n: c.t, k: 'people', s: 'Journalist, ' + c.o + ', ' + c.w, by: c.o + ', journalist, press', r: 0.5 }, years(c.w)));
      tell(I, e, kids ? c.k : [c.s, c.a, c.c]);
    }));
    W.words.forEach(w => tell(I, page(I, 'w-' + N.slug(w.w), { go: 'words', word: w.w, n: w.w, k: 'words', s: 'Word', by: 'meaning, definition', r: 0.5 }), kids ? w.k : w.s));
    N.themes.forEach((t, i) => tell(I, page(I, 'galaxy-' + t.i, { n: t.n, k: 'galaxy', s: 'Theme in the galaxy', by: t.w.replace(/ /g, ', '), wide: new Set(norm(t.n + ' ' + t.w).split(' ')), m: N.themeMark(i), r: 0.6 }), kids ? t.k : t.s));
    N.cats.forEach((c, i) => tell(I, page(I, 'galaxy-' + c.i, { n: many(c), k: 'galaxy', s: 'Category of the galaxy', by: eye('galaxy-' + c.i), wide: EYE['galaxy-' + c.i] && general('galaxy-' + c.i, many(c)), m: N.motif(i), r: 0.3 }), kids ? c.k : c.s));
    N.tours.filter(t => t.ready).forEach(function (t) {
      const e = page(I, 'tour-' + t.i, Object.assign({ n: t.t, k: 'tours', s: 'Virtual tour, ' + t.p + ', ' + t.w, by: t.p + ', ' + t.find.replace(/ /g, ', '), pic: 'tour-' + t.i, r: 0.75 }, years(t.w)));
      tell(I, e, kids ? t.k : t.d);
    });
  }

  /** a file with longer texts, and what to do with it once it is there, in one piece or in several. Other scripts may add theirs with N.find.add */
  const file = (name, get, read) => files.push({ name, get, read });
  file('stories', () => N.extra('stories.json'), (I, D) => D.forEach(s => tell(I, I.at['p-' + s.i], I.kids ? [s.k, s.f] : s.s.concat(s.f), 1)));
  file('elections', () => N.extra('elections.json'), (I, D) => { N.electNow = D; });
  file('years', () => N.yearBook(), (I, D) => { N.yearsNow = D; });
  file('sectors', () => N.extra('sectors.json'), (I, D) => [{ i: '' }].concat(D.sec).forEach(function (c) {
    if (!c.i) { tell(I, I.at.sectors, I.kids ? D.top.k : D.top.s); if (!I.kids) tell(I, I.at.sectors, 'The largest sectors in 2025: ' + D.top.bar.map(b => b[1] + ' ' + b[3] + '%').join(', ') + '.', 0.7, true); return; }
    const e = I.at['sector-' + c.i]; tell(I, e, I.kids ? c.k : c.s.map(x => x.replace(/^\+/, '')).filter(x => / .* .* /.test(x)).concat(c.c, c.a, c.q || []));
    if (!I.kids) { tell(I, e, c.f.map(f => f[0] + ': ' + f[1]).join('. ') + '.', 0.7, true); if (c.d.length) tell(I, e, c.d.map(d => d[0] + ': ' + d[1]).join('. ') + '.', 0.6, true); }
  }));
  file('governed', () => N.ruleBook(), (I, D) => D.top.forEach(function (c) {
    const e = I.at['rule-' + c.i]; tell(I, e, I.kids ? c.k.concat(c.kp, c.kr) : c.s);
    if (I.kids) return;
    tell(I, e, c.p.map(f => f[1] + (/^\d/.test(f[0]) ? ' (Section ' + f[0] + ')' : '')).concat(c.r.map(f => f[0] + ': ' + f[1]), c.a), 0.9);
    if (c.st) tell(I, e, c.st[0] + ': ' + c.st[1].map((s, i) => i + 1 + '. ' + s[0]).join(', ') + '.', 0.7);
    c.L.forEach(l => tell(I, e, l[0] + ': ' + l[1].join(', ') + '.', 0.7));
    tell(I, e, c.t.map(t => t[0] + ': ' + t[1]), 0.8); tell(I, e, c.q.map(q => q[1]), 0.6);
  }));
  file('chapters', () => N.tale(), function* (I, D) {
    const kids = I.kids;
    for (const c of D.ch) {
      yield;
      const e = I.at['h-' + c.i]; tell(I, e, kids ? c.k : c.s);
      c.e.forEach(function (v, i) {
        const x = I.at['h-' + c.i + '--' + (i + 1)], text = kids ? v.c : v.s; if (!x || !text) return;
        tell(I, x, [text].concat(kids ? [] : v.q || []));
        const named = (v.pl || []).map(p => D.pl[p][0]).concat(!kids && v.p ? v.p.map(p => D.who[p].n) : []);
        if (named.length) tell(I, x, 'Places and people: ' + named.join(', ') + '.', 0.5, true);
      });
    }
    yield;
    D.who.forEach(function (w) {
      const e = page(I, 'h-who--' + w.i, Object.assign({ n: w.n, up: w.go || '', k: 'people', s: 'Who was who, 1914 to 1970', r: w.go ? 0.3 : 0.5 }, range(D.ch[w.c[0]] && D.ch[w.c[0]].e[0] ? D.ch[w.c[0]].e[0].d.slice(0, 10) : '')));
      tell(I, e, [w.r, w.f].filter(Boolean).join(' '), 0.9);
    });
    D.num.forEach(function (q) {
      const e = page(I, 'h-dispute--' + q.i, Object.assign({ n: q.t, k: 'history', s: 'In dispute, ' + q.w, by: 'numbers, dead, disputed', r: 0.5 }, years(q.w)));
      tell(I, e, kids ? q.k : [q.f.map(f => f[0] + ': ' + N.bare(f[1])).join('. ') + '.', q.s]);
    });
  });
  file('galaxy', () => N.graph(), function* (I, G) {
    const at = n => (n.own ? 'star-' + n.i : n.go === 'timeline' ? 't-' + n.ev.d : n.go), PERSON = N.catAt.person;
    let k = 0;
    for (const n of G.all.filter(n => n.own)) {
      if (++k % 40 === 0) yield;
      const w = N.when(n.w).replace(/^since .*(\d{4})$/, 'since $1'), o = n.own.o;
      const e = page(I, 'star-' + n.i, { n: n.n, al: n.own.al, k: n.c === PERSON ? 'people' : 'galaxy', s: N.cats[n.c].n + (o ? ', ' + o[0].toLowerCase() + o.slice(1) : w ? ', ' + w : ''), m: N.motif(n.c), star: n, r: Math.min(0.9, 0.32 + n.d / 40), A: n.A, B: n.B == null ? N.num('now') : n.B });
      tell(I, e, I.kids ? n.own.k : n.own.t);
    }
    /* what the records say about two stars stands on the pages of both; it is filed under the one with fewer connections */
    if (!I.kids) { const done = new Set(); for (const n of G.all) { if (++k % 40 === 0) yield; n.e.forEach(function (e) { if (e.auto || !e.t || done.has(e)) return; done.add(e); const x = e.a.own && (!e.b.own || e.a.d <= e.b.d) ? e.a : e.b; tell(I, I.at[at(x)], e.a.n + ' and ' + e.b.n + ': ' + N.bare(e.t), 0.6, 2); }); } }
  });
  file('peoples', () => N.nations(), function* (I, d) {
    let k = 0;
    for (const p of d.p) {
      if (++k % 40 === 0) yield;
      const top = d.t[d.way(p)[0]][1], big = Math.max(0, ...(String(p.m || '').replace(/,/g, '').match(/\d{4,}/g) || []).map(Number).filter(n => n > 2100));
      const e = page(I, 'n-' + p.i, { n: p.n, al: (p.o || []).concat(p.l).join(', '), not: (p.a || []).join(', '), by: ['ethnic group, tribe, people, language'].concat(p.b || []).join(', '), k: 'peoples', s: 'Ethnic group, ' + N.nationAt(p), nat: p, r: 0.3 + p.c.length * 0.06 + (p.c.includes('W') ? 0.25 : 0) + (p.b ? 0.08 : 0) + Math.min(0.15, big / 1e7), A: 1914, B: N.num('now') });
      tell(I, e, N.nationSay(p, I.kids).join(' '));
      tell(I, e, 'Language: ' + p.l + ', family ' + top + '.' + (p.o ? ' Also called ' + p.o.join(', ') + '.' : '') + (p.b ? ' Branches: ' + p.b.join(', ') + '.' : '') + (!I.kids && p.w ? ' Places: ' + p.w + '.' : ''), 0.6, true);
    }
  });
  file('tours', () => Promise.all(N.tours.filter(t => t.ready).map(t => N.extra('tour-' + t.i + '.json'))), function* (I, all) {
    for (const D of all) {
      yield;
      const go = 'tour-' + D.i, e = I.at[go], k = I.kids; tell(I, e, k ? D.k : D.s);
      D.stops.forEach((s, n) => tell(I, page(I, go + '#' + n, { go, up: go, n: s.t, k: 'tours', s: 'Stop ' + (n + 1) + ' of the tour ' + D.t, pic: 'tour-' + D.i, r: 0.4, A: e.A, B: e.B, seek: 1 }), k ? s.k : s.s));
      if (D.q) tell(I, page(I, go + '#q', { go, up: go, n: D.q.t, k: 'tours', s: 'In the tour ' + D.t, pic: 'tour-' + D.i, r: 0.4, A: e.A, B: e.B, seek: 1 }), k ? D.q.k : D.q.s);
      if (!k) tell(I, e, D.sure.map(x => x[1] + '. ' + N.bare(x[2])), 0.6);
    }
  });
  /* two pages with texts of their own: each heading with its paragraphs. The address to write to stays where it is */
  file('texts', () => N.nations(), function (I, d) {
    const about = document.createElement('div'), peoples = document.createElement('div'); N.pages.about(about); peoples.innerHTML = N.nationsText(d, I.kids);
    [['about', about, 'About and sources', 'pages'], ['peoples', peoples, 'Ethnic groups', 'peoples']].forEach(([go, el, s, k]) => el.querySelectorAll('h2').forEach(function (h, n) {
      const l = []; for (let e = h.nextElementSibling; e && e.tagName !== 'H2'; e = e.nextElementSibling) if (e.tagName === 'P') l.push(e.querySelector('[href^="mailto"]') ? 'The address to write to stands at the foot of every page.' : e.textContent);
      const tx = l.filter((t, i) => t && l.indexOf(t) === i); if (tx.length) tell(I, page(I, go + '#' + n, { go, up: go, n: h.textContent, k, s, by: go === 'about' && h.id === 'mistake' ? 'contact, email, mail, address, write, report, wrong, error' : '', r: 0.3, seek: 1 }), tx);
    }));
  });
  file('languages', () => Promise.all([N.extra('languages.json'), N.nations()]), function (I, all) {
    const el = document.createElement('div'); el.innerHTML = N.langText(I.kids, all[0], all[1]);
    el.querySelectorAll('h2').forEach(function (h, n) { const l = []; for (let e = h.nextElementSibling; e && e.tagName === 'P'; e = e.nextElementSibling) l.push(e.textContent); if (l.length) tell(I, page(I, 'languages#' + n, { go: 'languages', up: 'languages', n: h.textContent, k: 'places', s: 'Language map', r: 0.3, seek: 1 }), l); });
  });
  /* the atlas: one entry for each map and each figure, and one for each piece of its texts */
  file('atlas', () => Promise.resolve(1), function (I) {
    const W = N.mapWords(I.kids), BY = { physical: 'relief, topography, elevation, height, mountains, plains, plateau, physical map, terrain', day: 'satellite, earth by day, satellite picture, space', night: 'satellite, earth by night, night lights, lights, gas flares, space', rain: 'rainfall, precipitation, rainy season, wet season, wettest, driest', temp: 'temperature, heat, hottest, coldest, harmattan, january, july, warm, cold, weather', climate: 'climate zones, climate map, koppen, weather, savanna, monsoon, desert', nature: 'ecoregions, ecoregion, vegetation, vegetation map, forest, savanna, mangrove, sahel, biomes', rocks: 'geology, geological map, tectonic, tectonics, plates, plate, earthquake, earthquakes, tremor, tremors, volcano, volcanoes, minerals', languages: 'language map', political: 'political map, zones, 36 states', own: 'blank map, colour, paint', all: 'atlas' },
      FB = { women: 'literacy, literacy rate, literate, state literacy rate, reading, women', 'women-2021': 'literacy', 'men-2021': 'literacy, men', light: 'electricity access, electricity', water: 'drinking water, clean water', poor: 'poverty, poverty rate, poorest state, richest state', children: 'child mortality, infant mortality, under five', stunted: 'malnutrition, hunger, stunting', births: 'fertility, fertility rate', people: 'population, population by state, census, most populous state', crowded: 'population density, density' };
    const put = (id, n, by, w) => { const all = w.p.flatMap(p => p.slice(1).map(N.bare)); tell(I, page(I, 'atlas-' + id, { n, k: 'places', s: 'Map in the atlas', by: by + ', map, atlas', r: 0.55 }), all.slice(0, 1)); w.p.forEach((p, i) => { if (p[0]) tell(I, page(I, 'atlas-' + id + '#' + i, { go: 'atlas-' + id, up: 'atlas-' + id, n: p[0], k: 'places', s: 'Atlas, ' + n, r: 0.3, seek: 1 }), p.slice(1).map(N.bare)); }); };
    N.atlasMaps.filter(m => m[0] !== 'women').forEach(m => put(m[0], 'Map: ' + (I.kids && W[m[0]].n || m[1]), BY[m[0]], W[m[0]]));
    N.atlasFigures.filter(f => W.fig[f[0]]).forEach(f => put(f[0], 'Map: ' + (I.kids && f[3] || f[2]), FB[f[0]], W.fig[f[0]]));
  });
  file('dictionary', () => N.extra('dictionary.json'), function (I, D) {
    /* these short entries are left out of the count of how rare a word is, so the articles are ranked as they were without them */
    I.lex = 1; N.dictionaryPages(I.kids, D).forEach(x => { I.apart[0]++; tell(I, page(I, x.id, Object.assign({ k: 'words', lex: 1 }, x)), x.tx); }); I.lex = 0;
  });
  file('borders', () => N.extra('borders.json'), function (I, D) {
    D.steps.forEach(function (s) { const y = s.d.slice(0, 4), e = page(I, 'step-' + s.d, Object.assign({ go: 'b-' + y, n: s.t, k: 'places', s: 'The map of Nigeria, ' + N.fmt(s.d), by: 'map, border, borders', day: s.d, r: 0.4 }, range(s.d))); tell(I, e, I.kids ? s.k : s.s); });
  });
  file('house', () => N.extra('house.json'), function (I, H) {
    H.forEach(function (m, n) {
      if (!m[2] || m[5]) return;
      const S = N.places[m[0]], e = page(I, 'rep-' + n, { go: 'a-10', n: m[2], k: 'people', s: 'Member of the House of Representatives for ' + m[1] + ', ' + (m[0] === 'fct' ? 'Abuja' : S.n + ' State'), r: 0.14, rep: m, A: 2023.45, B: N.num('now') });
      tell(I, e, 'Elected in 2023 to the House of Representatives for ' + m[1] + ', ' + (m[0] === 'fct' ? 'Abuja' : S.n + ' State') + (m[4] ? ', for the ' + (N.partyNames[m[4]] ? N.partyNames[m[4]] + ' (' + m[4] + ')' : m[4]) : '') + '.', 0.7);
    });
  });

  /** goes on with the index until it is done or the time is up; true when nothing is left to do */
  function work(I, until) {
    for (;;) {
      if (!I.now) {
        const f = I.told.has('base') ? files.find(f => f.data && !I.told.has(f.name)) : { name: 'base', read: base }; if (!f) return true;
        I.told.add(f.name); try { const x = f.read(I, f.data); I.now = x && x.next ? x : null; } catch (e) { console.error(e); }
      }
      try { while (I.now && !I.now.next().done) if (until && performance.now() > until) return false; } catch (e) { console.error(e); }
      I.now = null; if (until && performance.now() > until) return false;
    }
  }
  const ownShelf = () => shelves[level()] || (shelves[level()] = empty(N.kids()));
  /** the index for the reading level of the page, with everything that has arrived so far */
  const index = () => { const I = ownShelf(); work(I); return I; };
  /** makes the index for so many thousandths of a second; true when it is ready */
  const step = ms => work(ownShelf(), performance.now() + ms);
  /** fetches the longer texts, once. grown is called each time that more of them can be searched; the promise is kept when all are there */
  const waiting = new Set();
  function open(grown) {
    if (grown) waiting.add(grown);
    if (!started) started = Promise.all(files.map(f => (f.data ? 0 : f.get().then(D => { f.data = D; }).catch(() => { f.lost = true; })))).then(function () { waiting.forEach(g => g()); waiting.clear(); if (files.some(f => f.lost)) { files.forEach(f => { f.lost = false; }); started = null; } });
    else if (full()) { waiting.clear(); if (grown) grown(); }
    return started || Promise.resolve();
  }
  const full = () => files.every(f => f.data);

  /* ---------- the question ---------- */
  /** what was typed: the words that matter, "words that belong together" and -words that must not be there */
  /* in a question these words only ask; "where do the Tiv live" is about the Tiv */
  const ASKS = /^(who|whos|whom|whose|what|whats|when|where|why|how|which|is|was|were|did|does|do|are|has|have|can)$/, ONLY = new Set('live lives living lived happen happens happened happening called mean means meaning old located situated found spoken speak speaks come comes came'.split(' '));
  /* so do these, when somebody asks what letters or a word mean: "full meaning of FRSC" */
  const MEANS = / (?:full (?:meaning|form|name)|meaning|definition|acronym|abbreviation|stands? for)(?= )|^ (?:full )?names?(?= of )/g;
  function parse(text) {
    const phrases = [], not = [];
    const rest = String(text).replace(/["“”„«»]([^"“”„«»]+)["“”„«»]/g, (m, p) => { const t = norm(p); if (t) phrases.push(t); return ' ' + p + ' '; }).replace(/(^|\s)[-−–](?=[^\s\d])(\S+)/g, (m, a, w) => { not.push(...norm(w).split(' ').filter(Boolean)); return ' '; });
    const all = norm(rest).split(' ').filter(Boolean); let some = all.filter(w => !STOP.has(w));
    if (ASKS.test(all[0])) { const l = some.filter(w => !ONLY.has(w)); if (l.length) some = l; }
    if (some.length > 1 && !phrases.length) { const l = (' ' + all.join(' ') + ' ').replace(MEANS, ' ').split(' ').filter(w => some.includes(w)); if (l.length) some = l; }
    return { text: String(text).trim(), all, words: [...new Set(some.length ? some : all)], phrases, not };
  }
  /** a name as the stems of the words in it that matter */
  const root = n => { const w = n.split(' '), l = w.filter(x => !STOP.has(x)); return (l.length ? l : w).map(key).join(' '); };
  const known = (I, w) => { const k = key(w); return I.post.has(k) || I.head.has(k); };
  /** words that stand side by side in the name of a page and can be typed as one, such as "midwest" */
  function joined(I) {
    if (!I.pairs || I.pairs.at !== I.pages.length) { I.pairs = new Map(); I.pairs.at = I.pages.length; I.pages.forEach(p => p.names.forEach(n => { const w = n.split(' '); for (let i = 1; i < w.length; i++) if (w[i - 1].length > 2 && w[i].length > 2) I.pairs.set(w[i - 1] + w[i], w[i - 1] + ' ' + w[i]); })); }
    return I.pairs;
  }
  /** the word that was most likely meant by one that stands nowhere. Many words are right and only missing here, so a guess must be close:
      one mistake in a short word; two or three only in a long one that begins and ends alike and stands in the name of a page */
  function guess(I, w, many) {
    const L = w.length, most = L < 4 ? 0 : L < 7 ? 1 : L < 11 ? 2 : 3; let best = null, top = -1e9;
    if (!most || /\d/.test(w) || (L < 5 && many > 2)) return null;
    const two = joined(I).get(w); if (two) return two;
    if (/^[a-z]{3,}land$/.test(w) && known(I, w.slice(0, -4))) return w.slice(0, -4);
    I.words.forEach(function (n, v) {
      if (Math.abs(v.length - L) > most || v.length < 3) return;
      for (let d = 1; d <= most; d++) if (near(w, v, d)) {
        const first = v[0] === w[0], name = L < 5 ? I.proper.has(v) : I.head.has(key(v)); if (d > 1 ? !name || !first || v[v.length - 1] !== w[L - 1] || (L < 9 && !I.proper.has(v)) : !name && (L < 6 || !first)) return;
        const s = Math.log(1 + n) * 0.55 - d * 2.6 + (first ? 1.4 : 0) + (v[v.length - 1] === w[L - 1] ? 0.4 : 0) + (I.proper.has(v) ? 0.8 : 0); if (s > top) { top = s; best = v; } return;
      }
    });
    return best;
  }
  /** puts right what stands nowhere in the encyclopedia. Words cut short, such as "obasan", are left as they are */
  function mend(I, q, wrong) {
    const fixed = {}; let done = false;
    q.words.forEach(function (w) {
      if (known(I, w)) return;
      if (w.length > 3 && !/\d/.test(w)) for (const v of I.words.keys()) if (v.startsWith(w)) return;
      const g = guess(I, w, q.words.length); if (g) { fixed[w] = g; wrong.push(w); done = true; }
    });
    return done ? q.all.map(w => fixed[w] || w).join(' ') : '';
  }
  /** every stem that counts for a word, with its weight */
  function forms(I, w, q) {
    const k = key(w), out = new Map(), put = (x, v) => { if ((out.get(x) || 0) < v) out.set(x, v); };
    if (known(I, w)) put(k, 1);
    else if (w.length > 2) { const l = []; I.words.forEach((n, v) => { if (v.startsWith(w)) l.push([n, v]); }); l.sort((a, b) => b[0] - a[0]).slice(0, 40).forEach(x => put(key(x[1]), 0.8)); }
    (KIN[k] || []).forEach(x => { if (I.post.has(x) || I.head.has(x)) put(x, 0.42); });
    /* "Biafra war" and "civil war" are one */
    if (q.words.some(x => key(x) === 'war')) { if (k === 'biafra') put('civil', 0.7); if (k === 'civil') put('biafra', 0.6); }
    return out;
  }

  /* ---------- the answer: pages, the best first ---------- */
  /** o: { era } keeps the pages of one period. Gives { q, hits, keys, fixed, thin }; a hit is { p: page, s: score, t: number of its best text, miss: words that it lacks } */
  function run(text, o) {
    const wrong = [], I = index(), first = parse(text), better = first.phrases.length ? '' : mend(I, first, wrong), q = better ? Object.assign(parse(better), { not: first.not }) : first, all = I.pages.length - I.apart[0], avg = I.sum / Math.max(1, I.texts.length - I.apart[1]);
    const keys = new Set(), score = new Map(), sums = new Map(), idf = [], T = q.words.length;
    if (!T) return { q, hits: [], keys, fixed: '', wrong, thin: false };
    q.words.forEach(function (w, n) {
      const f = forms(I, w, q), df = I.df.get(key(w)) || [...f.keys()].reduce((s, k) => s + (I.df.get(k) || 0), 0), v = idf[n] = Math.log(1 + (all - df + 0.5) / (df + 0.5)), best = new Map();
      const put = (no, s, field) => { let x = score.get(no); if (!x) score.set(no, x = { h: new Float32Array(T), t: new Float32Array(T) }); if (s > x[field][n]) x[field][n] = s; };
      f.forEach(function (m, k) {
        keys.add(k);
        const H = I.head.get(k), P = I.post.get(k);
        if (H) H.forEach((hw, no) => put(no, m * v * hw * 2.3 / (1 + 0.1 * (I.pages[no].name.split(' ').length - 1)), 'h'));
        if (P) for (let i = 0; i < P.length; i += 2) { const t = P[i], c = P[i + 1], s = m * v * c / (c + 1.1 * (0.35 + 0.65 * I.long[t] / avg)) * I.heavy[t]; if (s > (best.get(t) || 0)) best.set(t, s); }
      });
      best.forEach((s, t) => { put(I.of[t], s, 't'); sums.set(t, (sums.get(t) || 0) + s); });
    });
    const top = new Map(); sums.forEach((s, t) => { const no = I.of[t], x = top.get(no); if (!x || s > x[0]) top.set(no, [s, t]); });
    const sum = idf.reduce((a, b) => a + b, 0), out = [], line = q.words.join(' '), whole = q.all.join(' '), same = q.words.map(key).join(' '), bad = q.not.map(key), era = o && o.era && N.eras[o.era], eA = era && N.num(era.a), eB = era && (era.b === 'now' ? 1e4 : N.num(era.b));
    score.forEach(function (x, no) {
      const p = I.pages[no], b = top.get(no); let s = 0, got = 0; const miss = [];
      if (era && !(p.A != null && p.A < eB && (p.B == null ? p.A : p.B) > eA)) return;
      for (let n = 0; n < T; n++) { const v = Math.max(x.h[n], x.t[n]); if (v) { s += v + 0.25 * Math.min(x.h[n], x.t[n]); got += idf[n]; } else miss.push(q.words[n]); }
      if (b) s += 0.45 * b[0];
      const share = got / sum;
      if (!miss.length && T > 1 && x.h.every(v => v > 0)) s += sum * 0.9;
      if (!p.stems && !miss.length) { p.stems = p.names.map(root); if (p.wide) p.whole = new Set([...p.wide].map(root)); }
      const wide = !!p.wide && !miss.length && p.whole.has(same); if (wide) s += Math.max(sum, 4.5) * 4.5;
      if (p.names.includes(line) || p.names.includes(whole) || (T > 1 && !miss.length && p.stems.includes(same))) s += sum * (p.name === line || p.name === whole ? 3 : 2.6);
      /* an entry of the dictionary leads only when the word itself was typed, not when an article speaks of the matter */
      if (p.lex) s *= p.names.includes(line) || p.names.includes(whole) ? (p.id.startsWith('word-') && p.name === line ? 0.6 : 1) : 0.35;
      s *= (0.7 + 0.6 * p.r) * (share < 0.999 ? share * share * 0.55 : 1);
      out.push({ p, s, t: b ? b[1] : -1, miss, share, wide });
    });
    let hits = out;
    if (bad.length) { const no = new Set(); bad.forEach(k => { const P = I.post.get(k), H = I.head.get(k); if (P) for (let i = 0; i < P.length; i += 2) no.add(I.of[P[i]]); if (H) H.forEach((w, n) => no.add(n)); }); hits = hits.filter(h => !no.has(h.p.no)); }
    /* words in quotes must stand side by side, in the name or in one text of the page */
    if (q.phrases.length) {
      hits = hits.filter(h => h.share > 0.999 && q.phrases.every(f => h.p.names.some(n => (' ' + n + ' ').includes(' ' + f + ' ')) || h.p.tx.some(t => { const on = (' ' + norm(I.texts[t]) + ' ').includes(' ' + f + ' '); if (on) h.t = t; return on; })));
    }
    hits.sort((a, b) => b.s - a.s);
    /* words side by side as they were typed count more; only the best pages are looked at for this */
    if (T > 1) { const pair = q.words.slice(1).map((w, i) => ' ' + q.words[i] + ' ' + w); hits.slice(0, 80).forEach(function (h) { const t = h.t < 0 ? '' : ' ' + norm(I.texts[h.t]) + ' ', n = ' ' + h.p.names.join(' | ') + ' '; pair.forEach(p => { if (t.includes(p)) h.s *= 1 + 0.28 / pair.length; if (n.includes(p)) h.s *= 1 + 0.3 / pair.length; }); }); hits.sort((a, b) => b.s - a.s); }
    const good = hits.filter(h => h.share > 0.999), thin = !good.length;
    /* pages with every word come first. If they are few, pages with most of the words follow */
    const rest = good.length < 6 && !q.phrases.length ? hits.filter(h => h.share <= 0.999 && h.share > (thin ? 0.3 : 0.55)).slice(0, thin ? 40 : 12 - good.length) : [];
    const found = good.concat(rest); found.forEach(h => { h.words = q.words; });
    return { q, hits: found, good: good.length, keys, fixed: better, wrong, from: first.text, thin };
  }

  /* ---------- the few lines under the name of a page ---------- */
  const WORD = /[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu;
  /** where the words that were searched for stand in a text: [from, to, stem] */
  const spots = (text, keys) => { const out = []; for (const m of text.matchAll(WORD)) { const k = norm(m[0]).split(' ').map(key).find(x => keys.has(x)); if (k) out.push([m.index, m.index + m[0].length, k]); } return out; };
  const marked = (text, list, from, to) => { let html = '', at = from; list.forEach(([a, b]) => { if (a < from || b > to) return; html += N.esc(text.slice(at, a)) + '<mark>' + N.esc(text.slice(a, b)) + '</mark>'; at = b; }); return html + N.esc(text.slice(at, to)); };
  /** the piece of a text that says most about the words, about so many letters long, with those words marked. first: the piece at its beginning */
  function cut(text, keys, most, first) {
    const list = spots(text, keys);
    if (text.length <= most * 1.15) return { html: marked(text, list, 0, text.length), n: new Set(list.map(x => x[2])).size, text };
    /* it may begin with any sentence, or shortly before any of the words */
    const starts = new Set([0]); if (!first) for (const m of text.matchAll(/[.!?…]["”’)]?\s+(?=[\p{Lu}\p{N}“"])/gu)) starts.add(m.index + m[0].length); const lines = [...starts];
    if (!first) list.forEach(x => { const s = lines.filter(v => v <= x[0]).pop(); if (x[0] - s > most * 0.6) { const g = text.lastIndexOf(' ', Math.max(s, x[0] - most * 0.35)) + 1; starts.add(g); } });
    let best = 0, top = -1;
    [...starts].sort((a, b) => a - b).forEach(function (a) { const inn = list.filter(x => x[0] >= a && x[1] <= a + most), v = new Set(inn.map(x => x[2])).size * 10 + Math.min(4, inn.length) + (lines.includes(a) ? 3 : 0) - (a ? 0.5 : 0); if (v > top) { top = v; best = a; } });
    let end = Math.min(text.length, best + most); if (end < text.length) { const s = text.lastIndexOf('. ', end); end = s > best + most * 0.55 ? s + 1 : text.lastIndexOf(' ', end); }
    return { html: (lines.includes(best) ? '' : '… ') + marked(text, list, best, end) + (end < text.length && !/[.!?]$/.test(text.slice(best, end)) ? ' …' : ''), n: new Set(list.filter(x => x[0] >= best && x[1] <= end).map(x => x[2])).size, text };
  }
  /** the lines for a hit. When only the name of the page was searched for, its first text says best what it is; otherwise the text with most of the words */
  function extract(h, keys, most) {
    const I = index(), p = h.p, name = new Set(p.names.join(' ').split(' ').map(key)), plain = p.tx.filter(t => !I.sort[t]).map(t => I.texts[t]), facts = p.tx.filter(t => I.sort[t] === 1).map(t => I.texts[t]);
    const words = h.words || [], only = words.length && words.every(w => name.has(key(w)));
    if (p.p && !(p.p.x && plain.length)) plain.push(...(I.kids ? [N.kidsEntry(p.p).join(' ')] : N.shortEntry(p.p)).map(N.bare));
    if (!plain.length && p.d) plain.push(p.d);
    if (only && plain.length) return cut(plain[0], keys, most || 210, true);
    /* a remark from another page speaks of somebody else as well, so it is taken only when it says more than the texts of the page itself */
    const top = h.t >= 0 && I.sort[h.t] !== 1 ? I.texts[h.t] : '', list = plain.filter(t => t === top).concat(plain.filter(t => t !== top)); if (top && !list.includes(top)) list.push(top);
    if (!list.length || !/^(t|h)-/.test(p.id)) list.push(...facts);
    let best = null; list.forEach(t => { const c = cut(t, keys, most || 210); if (!best || c.n > best.n) best = c; });
    return best || { html: '', n: 0, text: '' };
  }

  /* ---------- results that belong together ---------- */
  /** puts pages about one thing under the best of them: the events of a chapter, the stops of a tour, one day on the timeline, in the history and on the map, one person in several lists.
      Gives a list of { h: the best hit, more: the others } */
  function group(hits) {
    const I = index(), at = new Map(), out = [], dayOf = p => p.day || '';
    const days = new Set(hits.filter(h => /^t-/.test(h.p.id)).map(h => dayOf(h.p)));
    hits.forEach(function (h) {
      const p = h.p, d = dayOf(p), of = d.length === 10 && days.has(d) ? 'day ' + d : p.k === 'people' ? 'name ' + norm(p.p ? p.p.n : p.up && I.at[p.up] && I.at[p.up].p ? I.at[p.up].p.n : p.n) : p.up || p.id;
      const g = at.get(of); if (g) g.more.push(h); else { const x = { h, more: [] }; at.set(of, x); out.push(x); }
    });
    return out;
  }

  N.find = {
    norm, plain, key, near, STOP, also, page, tell, years, range, index, step, open, full, parse, run, group, cut, extract, spots, marked,
    /** more texts to search: a name, a promise of the data, and a function that files them in the index */
    add: file,
    /** the stems of words that mean nearly the same */
    kin: k => KIN[k] || [],
    /** a file that is there already: 'chapters', 'house' and so on */
    data: name => files.find(f => f.name === name).data
  };
})();
