/* Kapitel 22 – Code-Test: Seitenzugriffsfolgen der Buchbeispiele als Simulator-Eingabe (wie paging-policy.py), AMAT und Clock + erzeugte Varianten.
   Das Buch enthält hier keinen C-Code; die „Code“-Zeilen sind Eingaben für den Simulator bzw. Pseudocode des Clock-Algorithmus.
   Format wie k31-code.js: code, lines (je Zeile ein kurzer Satz), tok („wort@zeile“ hat Vorrang), q, a (a[0] richtig), w, e, t/s. */
(function () {
  var u = OSTEP.u;
  OSTEP.codeDict = OSTEP.codeDict || {};
  OSTEP.codeDict[22] = {
    'cache': 'Wie viele Seiten in den Speicher passen.',
    'policy': 'Die Ersetzungsstrategie.',
    'trace': 'Die Folge der Seitenzugriffe.',
    'OPT': 'Optimale Strategie: wirft die Seite raus, die am spätesten wieder gebraucht wird.',
    'FIFO': 'Wirft die Seite raus, die am längsten im Speicher ist.',
    'LRU': 'Wirft die Seite raus, die am längsten nicht benutzt wurde.',
    'RAND': 'Wirft eine zufällige Seite raus.',
    'AMAT': 'Mittlere Speicherzugriffszeit.',
    'T_M': 'Zeit für einen Speicherzugriff.',
    'T_D': 'Zeit für einen Plattenzugriff.',
    'P_Miss': 'Wahrscheinlichkeit eines Misses.',
    'ns': 'Nanosekunden.',
    'ms': 'Millisekunden.',
    'while': 'Schleife, die so lange läuft, wie die Bedingung wahr ist.',
    'if': 'Führt den nächsten Befehl nur aus, wenn die Bedingung wahr ist.',
    'else': 'Sonst-Zweig: läuft, wenn die Bedingung falsch ist.',
    'true': 'Immer wahr: Endlosschleife bis zum return.',
    'return': 'Beendet die Suche und liefert das Ergebnis.',
    'page': 'Die Seite, auf die der Zeiger gerade zeigt.',
    'hand': 'Der Uhrzeiger: zeigt reihum auf die Seiten.',
    'use': 'Use-Bit: 1, wenn die Seite kürzlich benutzt wurde.',
    'next': 'Den Zeiger eine Seite weiterrücken.',
    'victim': 'Die Seite, die ersetzt wird.',
    '=': 'Gleichheitszeichen: Wert der Einstellung.',
    '·': 'Mal: Miss-Rate mal Plattenzeit.',
    '+': 'Plus: Speicherzeit plus Anteil der Plattenzeit.',
    ',': 'Komma: trennt die Einstellungen.',
    '.': 'Punkt: Feld der Seite.',
    ';': 'Semikolon: Ende der Anweisung.'
  };
  var I = function (o) { return o; };
  function mk(tr, c, pol) {
    var code = ['cache = ' + c + ', policy = ' + pol, 'trace = ' + tr.join(' ')];
    var lines = ['Speicher für ' + c + ' Seiten, Strategie ' + pol + '.', 'Die Seiten werden in dieser Reihenfolge angesprochen.'];
    var tok = {}; tok[c + '@1'] = 'Platz für ' + c + ' Seiten.'; tr.forEach(function (p) { tok[p + '@2'] = 'Ein Zugriff auf eine virtuelle Seite.'; });
    return { code: code, lines: lines, tok: tok };
  }
  function sim(tr, c, pol) {
    var mem = [], hits = 0, last = {};
    tr.forEach(function (p, i) {
      if (mem.indexOf(p) >= 0) { hits++; last[p] = i; return; }
      if (mem.length < c) { mem.push(p); last[p] = i; return; }
      var v;
      if (pol === 'FIFO') v = mem[0];
      else if (pol === 'LRU') v = mem.slice().sort(function (a, b) { return last[a] - last[b]; })[0];
      else v = mem.slice().sort(function (a, b) { var na = tr.indexOf(a, i + 1), nb = tr.indexOf(b, i + 1); na = na < 0 ? 1e9 : na; nb = nb < 0 ? 1e9 : nb; return nb - na; })[0];
      mem.splice(mem.indexOf(v), 1); mem.push(p); last[p] = i;
    });
    return hits;
  }
  var BOOK = [0, 1, 2, 0, 1, 3, 0, 3, 1, 2, 1], BEL = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
  var AM = { code: ['T_M = 100 ns, T_D = 10 ms', 'P_Miss = 0.1', 'AMAT = T_M + P_Miss · T_D'], lines: ['Speicherzugriff 100 ns, Plattenzugriff 10 ms.', '10 % der Zugriffe sind Misses.', 'Die Formel für die mittlere Zugriffszeit.'], tok: { '100': '100 Nanosekunden.', '10': '10 Millisekunden.', '0@2': 'Ganzzahliger Teil der Miss-Rate.', '.@2': 'Dezimalpunkt.', '1@2': 'Nachkommastelle: 0,1 = 10 Prozent.' } };
  var CL = { code: ['while (true) {', '  if (hand.page.use == 1)', '    hand.page.use = 0;     // zweite Chance', '  else', '    return hand.page;      // victim', '  hand = hand.next;', '}'], lines: ['Reihum suchen, bis ein Opfer gefunden ist.', 'Wurde die Seite kürzlich benutzt?', 'Dann Use-Bit löschen und verschonen.', 'Sonst:', 'Diese Seite wird ersetzt.', 'Den Zeiger weiterrücken.', 'Ende der Schleife.'], tok: { '1': 'Use-Bit 1: kürzlich benutzt.', '0': 'Use-Bit auf 0 löschen.', '// zweite Chance': 'Kommentar: Die Seite bekommt eine zweite Chance.', '// victim': 'Kommentar: Opfer – diese Seite fliegt raus.' } };
  var FIX = [
    I({ id: 'f1', t: 't2', s: 1, title: 'Abb. 22.1 · Optimal', code: mk(BOOK, 3, 'OPT'),
      q: 'Wie viele Hits erzielt OPT?', a: ['6', '4', '5', '7'],
      w: ['Das wäre FIFO.', 'Zähle genau nach.', 'Mehr geht nicht.'], e: 'OPT: 6 Hits, 5 Misses – die ersten drei sind Kaltstart-Misses.' }),
    I({ id: 'f2', t: 't2', s: 1, title: 'Abb. 22.1 · Optimal', code: mk(BOOK, 3, 'OPT'),
      q: 'Welche Seite wirft OPT beim ersten Zugriff auf 3 hinaus?', a: ['2', '0', '1', '3'],
      w: ['0 wird gleich wieder gebraucht.', '1 wird bald wieder gebraucht.', '3 kommt ja gerade.'], e: 'Von 0, 1, 2 wird **2** am spätesten wieder gebraucht.' }),
    I({ id: 'f3', t: 't2', s: 1, title: 'Abb. 22.1 · Trefferquote', code: mk(BOOK, 3, 'OPT'),
      q: 'Wie hoch ist die Trefferquote von OPT?', a: ['54,5 %', '36,4 %', '45,5 %', '100 %'],
      w: ['Das ist FIFO.', 'Das ist die Miss-Rate.', 'Es gibt Misses.'], e: '6 / (6 + 5) = **54,5 %**.' }),
    I({ id: 'f4', t: 't2', s: 2, title: 'FIFO auf der Buchfolge', code: mk(BOOK, 3, 'FIFO'),
      q: 'Wie viele Hits erzielt FIFO?', a: ['4', '6', '3', '5'],
      w: ['Das schafft OPT.', 'Zähle genau nach.', 'Zähle genau nach.'], e: 'FIFO: **4** Hits – Trefferquote 36,4 %.' }),
    I({ id: 'f5', t: 't3', s: 2, title: 'LRU auf der Buchfolge', code: mk(BOOK, 3, 'LRU'),
      q: 'Wie viele Hits erzielt LRU?', a: ['6', '4', '5', '3'],
      w: ['Das wäre FIFO.', 'Zähle genau nach.', 'Zähle genau nach.'], e: 'LRU: **6** Hits – hier genauso gut wie OPT.' }),
    I({ id: 'f6', t: 't2', s: 3, title: 'Beladys Anomalie', code: mk(BEL, 3, 'FIFO'),
      q: 'Mit Cache 3 gibt es 3 Hits. Wie viele Hits gibt es mit Cache 4?', a: ['2', '4', '3', '6'],
      w: ['Gerade nicht mehr.', 'Überraschend: weniger.', 'Zähle mit vier Plätzen nach.'], e: 'Mit FIFO und Cache 4 sinkt die Zahl der Hits auf **2** – **Beladys Anomalie**.' }),
    I({ id: 'f7', t: 't1', s: 2, title: 'AMAT', code: AM,
      q: 'Wie groß ist die AMAT?', a: ['1,0001 ms', '100 ns', '10 ms', '1,1 ms'],
      w: ['Das wäre bei 100 % Treffern.', 'Das wäre bei 100 % Misses ohne T_M.', 'Rechne 0,1 × 10 ms = 1 ms plus 100 ns.'], e: '100 ns + 0,1 × 10 ms = 100 ns + 1 ms = **1,0001 ms**.' }),
    I({ id: 'f8', t: 't1', s: 2, title: 'AMAT bei 99,9 % Treffern', code: { code: ['T_M = 100 ns, T_D = 10 ms', 'P_Miss = 0.001', 'AMAT = T_M + P_Miss · T_D'], lines: ['Speicherzugriff 100 ns, Plattenzugriff 10 ms.', 'Nur 0,1 % der Zugriffe sind Misses.', 'Die Formel für die mittlere Zugriffszeit.'], tok: { '100': '100 Nanosekunden.', '10': '10 Millisekunden.', '0@2': 'Ganzzahliger Teil der Miss-Rate.', '.@2': 'Dezimalpunkt.', '001@2': 'Nachkommastellen: 0,001 = 0,1 Prozent.' } },
      q: 'Wie groß ist die AMAT jetzt?', a: ['10,1 µs', '1,0001 ms', '100 ns', '10 ms'],
      w: ['Das war bei 10 % Misses.', 'Das wäre ganz ohne Misses.', 'Viel weniger.'], e: '100 ns + 0,001 × 10 ms = 100 ns + 10 µs = **10,1 µs** – etwa 100-mal schneller.' }),
    I({ id: 'f9', t: 't2', s: 4, title: 'Random auf der Buchfolge', code: mk(BOOK, 3, 'RAND'),
      q: 'Wie viele Hits erzielt RAND?', a: ['Das hängt vom Zufall ab – im Buch mal 6, mal nur 2', 'Immer 6', 'Immer 4', 'Immer 0'],
      w: ['Nur manchmal.', 'Das ist FIFO.', 'Unsinn.'], e: 'Random wählt das Opfer **zufällig**; die Zahl der Hits schwankt.' }),
    I({ id: 'f10', t: 't4', s: 1, title: 'Der Clock-Algorithmus', code: CL,
      q: 'Was passiert mit einer Seite, deren Use-Bit 1 ist?', a: ['Das Bit wird auf 0 gesetzt und der Zeiger rückt weiter', 'Sie wird sofort ersetzt', 'Der Zeiger bleibt stehen', 'Ihr Bit wird auf 2 gesetzt'],
      w: ['Ersetzt wird nur bei Use-Bit 0.', 'Er rückt weiter.', 'Das Bit ist nur 0 oder 1.'], e: 'Use-Bit 1 → löschen und **zweite Chance**; ersetzt wird die erste Seite mit Use-Bit 0.' })
  ];
  FIX.forEach(function (x) { var c = x.code; x.code = c.code; x.lines = c.lines; x.tok = c.tok; });

  function intOpts(v, c) { var o = [String(v)]; c.concat([v + 1, v - 1, v + 2, v + 3]).forEach(function (x) { if (o.length < 4 && x >= 0 && o.indexOf(String(x)) < 0) o.push(String(x)); }); return o; }

  var GEN = [
    { id: 'g1', t: 't3', s: 2, title: 'Hits zählen', f: function (r) {
      var n = u.ri(r, 8, 12), tr = []; for (var i = 0; i < n; i++) tr.push(u.ri(r, 0, 4));
      var pol = u.pick(r, ['FIFO', 'LRU', 'OPT']), c = 3, h = sim(tr, c, pol), m = mk(tr, c, pol), others = ['FIFO', 'LRU', 'OPT'].filter(function (x) { return x !== pol; }).map(function (p) { return sim(tr, c, p); });
      return { code: m.code, lines: m.lines, tok: m.tok, q: 'Wie viele **Hits** erzielt ' + pol + '?', a: intOpts(h, others), w: ['Der Cache ist anfangs leer.', pol === 'FIFO' ? 'FIFO wirft die älteste Seite raus.' : pol === 'LRU' ? 'LRU wirft die am längsten unbenutzte Seite raus.' : 'OPT wirft die am spätesten wieder gebrauchte Seite raus.', 'Gehe die Folge Schritt für Schritt durch.'], e: pol + ' mit Cache 3 → **' + h + '** Hits von ' + n + ' Zugriffen.', s: pol === 'LRU' ? 2 : 2 };
    } },
    { id: 'g2', t: 't1', s: 2, title: 'AMAT berechnen', f: function (r) {
      var pm = u.pick(r, [0.5, 0.2, 0.1, 0.05, 0.01]), tm = 100, td = 10, v = td * pm;
      var code = ['T_M = ' + tm + ' ns, T_D = ' + td + ' ms', 'P_Miss = ' + pm, 'AMAT = T_M + P_Miss · T_D'];
      var lines = ['Speicherzugriff 100 ns, Plattenzugriff 10 ms.', 'Miss-Rate ' + u.num(pm * 100) + ' %.', 'Die Formel für die mittlere Zugriffszeit.'];
      var tok = { '100': '100 Nanosekunden.', '10': '10 Millisekunden.' }; tok['0@2'] = 'Ganzzahliger Teil der Miss-Rate.'; tok['.@2'] = 'Dezimalpunkt.'; tok[String(pm).split('.')[1] + '@2'] = 'Nachkommastellen der Miss-Rate.';
      var right = u.num(v + 0.0001) + ' ms';
      var opts = [right]; [u.num(v) + ' µs', u.num(td * (1 - pm) + 0.0001) + ' ms', '10 ms', '100 ns'].forEach(function (x) { if (opts.length < 4 && opts.indexOf(x) < 0) opts.push(x); });
      return { code: code, lines: lines, tok: tok, q: 'Wie groß ist die AMAT (ungefähr, in ms)?', a: opts, w: ['Nur Misses kosten den Plattenzugriff.', 'Achte auf die Einheiten.', 'P_Miss, nicht P_Hit.'], e: '100 ns + ' + u.num(pm) + ' × 10 ms = **' + right + '** (100 ns = 0,0001 ms).' };
    } },
    { id: 'g3', t: 't1', s: 3, title: 'Kaltstart-Misses', f: function (r) {
      var n = u.ri(r, 8, 12), tr = []; for (var i = 0; i < n; i++) tr.push(u.ri(r, 0, 6));
      var d = tr.filter(function (x, i) { return tr.indexOf(x) === i; }).length, m = mk(tr, 3, 'LRU');
      return { code: m.code, lines: m.lines, tok: m.tok, q: 'Wie viele **Kaltstart-Misses** (compulsory misses) gibt es?', a: intOpts(d, [n - d, 3]), w: ['Ein Kaltstart-Miss ist der erste Zugriff auf eine Seite.', 'Zähle die verschiedenen Seiten.', 'Die Cachegröße spielt dafür keine Rolle.'], e: 'Es gibt **' + d + '** verschiedene Seiten – jede verursacht genau einen Kaltstart-Miss.' };
    } }
  ];

  OSTEP.codeq = OSTEP.codeq || {};
  OSTEP.codeq[22] = { fix: FIX, gen: GEN };
})();
