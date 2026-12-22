/* Kapitel 8 – Code-Test: die MLFQ-Regeln als Pseudocode, die Buchbeispiele und mlfq.py-Optionen aus der Hausaufgabe + erzeugte Varianten.
   Das Buch enthält hier keinen C-Code; der Pseudocode gibt die fünf Regeln des Kapitels wieder.
   Format wie k31-code.js: code, lines (je Zeile ein kurzer Satz), tok („wort@zeile“ hat Vorrang), q, a (a[0] richtig), w, e, t/s. */
(function () {
  var u = OSTEP.u;
  OSTEP.codeDict = OSTEP.codeDict || {};
  OSTEP.codeDict[8] = {
    'if': 'Führt den nächsten Befehl nur aus, wenn die Bedingung wahr ist.',
    'for': 'Schleife über alle Jobs.',
    'each': 'Englisch „each“: jeder.',
    'every': 'Englisch „every“: alle, in festem Abstand.',
    'Priority': 'Die Priorität eines Jobs – höhere Warteschlange heißt höhere Priorität.',
    'run': 'Den Job laufen lassen.',
    'round_robin': 'Die Jobs reihum mit der Zeitscheibe der Warteschlange laufen lassen.',
    'on_arrival': 'Wird ausgeführt, wenn ein neuer Job ins System kommt.',
    'job': 'Ein Job im System.',
    'queue': 'Die Warteschlange, in der der Job steht.',
    'TOP': 'Die oberste Warteschlange – höchste Priorität.',
    'used': 'Wie viel CPU-Zeit der Job auf dieser Ebene schon verbraucht hat.',
    'allotment': 'Zeitkontingent eines Jobs auf einer Prioritätsebene.',
    'S': 'Zeitraum S, nach dem alle Jobs nach oben geschoben werden.',
    'A': 'Der Name dieses Jobs ist A.',
    'B': 'Der Name dieses Jobs ist B.',
    'Q2': 'Warteschlange 2 – hier die oberste.',
    'Q1': 'Warteschlange 1 – die mittlere.',
    'Q0': 'Warteschlange 0 – die unterste.',
    'ms': 'Millisekunden.',
    'slice': 'Zeitscheibe der Warteschlange.',
    'mlfq': 'Der MLFQ-Simulator aus der Hausaufgabe.',
    'py': 'Endung .py: ein Python-Programm.',
    '=': 'Zuweisung bzw. Wert einer Einstellung.',
    ';': 'Semikolon: Ende der Anweisung.',
    ':': 'Doppelpunkt: danach folgt, was passiert.'
  };
  var I = function (o) { return o; };
  var R = { code: ['// Regel 1', 'if (Priority(A) > Priority(B)) run(A);', '// Regel 2', 'if (Priority(A) == Priority(B)) round_robin(A, B);', '// Regel 3', 'on_arrival(job): job.queue = TOP;', '// Regel 4', 'if (job.used >= allotment) job.queue = job.queue - 1;', '// Regel 5', 'every S: for each job: job.queue = TOP;'],
    lines: ['Kommentar: Regel 1.', 'Höhere Priorität läuft, die niedrigere nicht.', 'Kommentar: Regel 2.', 'Gleiche Priorität: reihum mit Round Robin.', 'Kommentar: Regel 3.', 'Ein neuer Job kommt in die oberste Warteschlange.', 'Kommentar: Regel 4.', 'Kontingent verbraucht: eine Ebene tiefer, egal wie oft er abgegeben hat.', 'Kommentar: Regel 5.', 'Nach jedem Zeitraum S kommen alle Jobs wieder ganz nach oben.'],
    tok: { '// Regel 1': 'Kommentar: die erste MLFQ-Regel.', '// Regel 2': 'Kommentar: die zweite MLFQ-Regel.', '// Regel 3': 'Kommentar: die dritte MLFQ-Regel.', '// Regel 4': 'Kommentar: die vierte MLFQ-Regel.', '// Regel 5': 'Kommentar: die fünfte MLFQ-Regel.', '.': 'Punkt: Feld des Jobs.', ',': 'Komma: trennt die Jobs.', '-': 'Minus: eine Ebene tiefer.', '1@8': 'Genau eine Ebene tiefer.' } };
  var LJ = { code: ['// 3 Warteschlangen, slice = 10 ms, allotment = slice', 'Q2: A (0–10 ms)', 'Q1: A (10–20 ms)', 'Q0: A (ab 20 ms)'], lines: ['Kommentar: Aufbau wie in Abbildung 8.2.', 'A startet oben und läuft eine Zeitscheibe.', 'Dann eine Ebene tiefer, wieder eine Zeitscheibe.', 'Danach bleibt A ganz unten.'], tok: { '// 3 Warteschlangen, slice = 10 ms, allotment = slice': 'Kommentar: drei Ebenen, 10 ms Zeitscheibe.', '(': 'Klammer: Zeitraum.', ')': 'Ende des Zeitraums.', '–': 'Strich: bis.', '0': 'Startzeit 0.', '10': '10 Millisekunden.', '20': '20 Millisekunden.', 'ab': 'ab diesem Zeitpunkt.' } };
  var SJ = { code: ['// A läuft lange in Q0; B kommt bei T = 100 ms und braucht 20 ms', 'Q2: B (100–110 ms)', 'Q1: B (110–120 ms)  // B fertig', 'Q0: A (ab 120 ms)'], lines: ['Kommentar: Beispiel 2 aus dem Buch.', 'B startet oben.', 'B rutscht eine Ebene und ist dann fertig.', 'Danach läuft A wieder.'], tok: { '// A läuft lange in Q0; B kommt bei T = 100 ms und braucht 20 ms': 'Kommentar: langer Job A, kurzer Job B.', '// B fertig': 'Kommentar: B ist fertig.', '(': 'Klammer: Zeitraum.', ')': 'Ende des Zeitraums.', '–': 'Strich: bis.', '100': '100 Millisekunden.', '110': '110 Millisekunden.', '120': '120 Millisekunden.', 'ab': 'ab diesem Zeitpunkt.' } };
  var HW = { code: ['./mlfq.py -S        # alte Regeln 4a und 4b', './mlfq.py -B 200    # Priority Boost alle 200 ms', './mlfq.py -I        # nach I/O vorne einreihen'], lines: ['Simulator mit den alten Regeln 4a und 4b starten.', 'Simulator mit Boost alle 200 ms.', 'Jobs nach einer I/O vorne in die Warteschlange stellen.'], tok: { '.': 'Punkt: aktuelles Verzeichnis bzw. Dateiendung.', '/': 'Schrägstrich: Pfadtrenner.', '-': 'Bindestrich: Danach folgt eine Option.', 'S@1': 'Option -S: die alten Regeln 4a und 4b.', 'B': 'Option -B: Priority Boost.', 'I': 'Option -I: wo ein Job nach I/O eingereiht wird.', '200': 'Abstand der Boosts in ms.', '# alte Regeln 4a und 4b': 'Kommentar: alte, austricksbare Regeln.', '# Priority Boost alle 200 ms': 'Kommentar: Boost-Intervall.', '# nach I/O vorne einreihen': 'Kommentar: Einreihen nach I/O.' } };
  function S(o) { return JSON.parse(JSON.stringify(o)); }
  var FIX = [
    I({ id: 'f1', t: 't1', s: 1, title: 'Die MLFQ-Regeln', code: S(R),
      q: 'A ist in einer höheren Warteschlange als B. Wer läuft?', a: ['Nur A', 'Nur B', 'Beide reihum', 'Keiner'],
      w: ['B hat die niedrigere Priorität.', 'Reihum nur bei gleicher Priorität.', 'Einer läuft immer.'], e: 'Regel 1: Die höhere Priorität läuft, **B nicht**.' }),
    I({ id: 'f2', t: 't1', s: 1, title: 'Die MLFQ-Regeln', code: S(R),
      q: 'A und B stehen in derselben Warteschlange. Was passiert?', a: ['Sie laufen reihum mit Round Robin', 'Nur A läuft', 'Nur der kürzere läuft', 'Beide werden nach unten geschoben'],
      w: ['Gleiche Priorität heißt nicht Vorrang.', 'MLFQ kennt die Länge nicht.', 'Das macht Regel 4.'], e: 'Regel 2: gleiche Priorität → **Round Robin** mit der Zeitscheibe dieser Warteschlange.' }),
    I({ id: 'f3', t: 't2', s: 0, title: 'Die MLFQ-Regeln', code: S(R),
      q: 'Wo startet ein neuer Job?', a: ['In der obersten Warteschlange', 'In der untersten', 'In der Mitte', 'Zufällig'],
      w: ['MLFQ nimmt zuerst an, es sei ein kurzer Job.', 'Er bekommt erst einmal Vorrang.', 'Es gibt eine feste Regel.'], e: 'Regel 3: Jeder neue Job startet mit **höchster Priorität**.' }),
    I({ id: 'f4', t: 't2', s: 1, title: 'Abb. 8.2 · ein langer Job', code: S(LJ),
      q: 'In welcher Warteschlange ist A nach 25 ms?', a: ['Q0', 'Q2', 'Q1', 'Wieder in Q2'],
      w: ['Dort war A nur bis 10 ms.', 'Dort war A von 10 bis 20 ms.', 'Ohne Boost geht es nicht nach oben.'], e: 'Nach zwei verbrauchten Zeitscheiben (20 ms) ist A in **Q0** und bleibt dort.' }),
    I({ id: 'f5', t: 't2', s: 2, title: 'Abb. 8.3 · ein kurzer Job kommt dazu', code: S(SJ),
      q: 'Warum ist B fertig, bevor es Q0 erreicht?', a: ['B braucht nur 20 ms – zwei Zeitscheiben', 'Weil A pausiert wird', 'Weil B die Länge meldet', 'Zufall'],
      w: ['A läuft nur nicht, solange B höher steht.', 'MLFQ kennt die Länge nicht.', 'Das folgt aus den Regeln.'], e: 'So **nähert MLFQ SJF an**: Kurze Jobs sind fertig, bevor sie nach unten rutschen.' }),
    I({ id: 'f6', t: 't2', s: 3, title: 'Austricksen mit den alten Regeln', code: S(HW),
      q: 'Wie trickst ein Job die alten Regeln 4a/4b (Option -S) aus?', a: ['Er gibt die CPU kurz vor Ende der Zeitscheibe per I/O ab und bleibt so oben', 'Er läuft besonders lange', 'Er startet sich neu', 'Er ändert seine Priorität selbst'],
      w: ['Dann rutscht er nach unten.', 'Das bringt nichts.', 'Das darf ein Job nicht.'], e: 'Alte Regel 4b: Wer vor Ablauf der Zeitscheibe abgibt, **bleibt auf seiner Ebene** – fast 100 % der CPU.' }),
    I({ id: 'f7', t: 't3', s: 2, title: 'Besseres Accounting', code: S(R),
      q: 'Warum hilft die neue Regel 4 gegen das Austricksen?', a: ['Sie zählt die verbrauchte Zeit auf einer Ebene insgesamt, egal wie oft der Job abgibt', 'Sie verbietet I/O', 'Sie gibt Jobs mehr Zeit', 'Sie schiebt alle Jobs nach oben'],
      w: ['I/O bleibt erlaubt.', 'Im Gegenteil: das Kontingent ist fest.', 'Das macht Regel 5.'], e: 'Das **Kontingent** wird über alle Abgaben addiert – ist es aufgebraucht, sinkt der Job.' }),
    I({ id: 'f8', t: 't3', s: 0, title: 'Priority Boost', code: S(R),
      q: 'Welche zwei Probleme löst Regel 5?', a: ['Verhungern langer Jobs und Jobs, die interaktiv werden', 'Austricksen und Fragmentierung', 'Deadlocks und Livelocks', 'Zu kurze Zeitscheiben'],
      w: ['Das Austricksen löst die neue Regel 4.', 'Keine Locks im Spiel.', 'Darum geht es nicht.'], e: 'Der Boost verhindert **Starvation** und holt Jobs nach oben, deren Verhalten sich geändert hat.' }),
    I({ id: 'f9', t: 't3', s: 1, title: 'Wie groß soll S sein?', code: S(HW),
      q: 'Was passiert, wenn S bei -B viel zu groß ist?', a: ['Lange Jobs können verhungern', 'Interaktive Jobs bekommen zu wenig CPU', 'Nichts', 'Die Zeitscheiben werden länger'],
      w: ['Das passiert bei zu kleinem S.', 'S ist eine heikle Voo-doo-Konstante.', 'S ändert die Zeitscheibe nicht.'], e: 'S zu groß → lange Jobs **verhungern**; S zu klein → interaktive Jobs bekommen nicht genug.' })
  ];
  FIX.forEach(function (x) { var c = x.code; x.code = c.code; x.lines = c.lines; x.tok = c.tok; });

  function intOpts(v, c) { var o = [String(v)]; c.concat([v + 1, v - 1, v + 2, v + 3]).forEach(function (x) { if (o.length < 4 && x >= 0 && o.indexOf(String(x)) < 0) o.push(String(x)); }); return o; }

  var GEN = [
    { id: 'g1', t: 't2', s: 1, title: 'Wo steht der lange Job?', f: function (r) {
      var n = u.ri(r, 3, 6), q = u.pick(r, [5, 10, 20]), T = u.ri(r, 0, (n + 1) * q), lvl = Math.max(0, (n - 1) - Math.floor(T / q));
      var code = ['// ' + n + ' Warteschlangen Q' + (n - 1) + ' (oben) bis Q0, slice = ' + q + ' ms, allotment = slice', '// ein langer Job, ohne I/O, ohne Boost', 'time = ' + T + ' ms'];
      var lines = ['Kommentar: Aufbau der MLFQ.', 'Kommentar: Der Job rechnet nur.', 'Gefragt ist der Zustand bei ' + T + ' ms.'];
      var tok = { 'time': 'Der betrachtete Zeitpunkt.' }; tok[code[0]] = 'Kommentar: ' + n + ' Ebenen, ' + q + ' ms Zeitscheibe.'; tok[code[1]] = 'Kommentar: kein I/O, kein Boost.'; tok[T + '@3'] = 'Zeitpunkt in ms.';
      return { code: code, lines: lines, tok: tok, q: 'In welcher Warteschlange steht der Job (Nummer von Q)?', a: intOpts(lvl, [n - 1, Math.floor(T / q)]), w: ['Pro verbrauchter Zeitscheibe eine Ebene tiefer.', 'Ganz unten bleibt er.', 'Start ist die oberste Ebene Q' + (n - 1) + '.'], e: T + ' ms / ' + q + ' ms = ' + Math.floor(T / q) + ' verbrauchte Zeitscheiben → **Q' + lvl + '**.' };
    } },
    { id: 'g2', t: 't3', s: 0, title: 'Wie oft wird geboostet?', f: function (r) {
      var Sv = u.pick(r, [50, 100, 200, 500]), k = u.ri(r, 2, 9), T = Sv * k + u.ri(r, 0, Sv - 1);
      var code = ['./mlfq.py -B ' + Sv + '   # Boost alle ' + Sv + ' ms', '// Simulation läuft ' + T + ' ms'];
      var lines = ['Simulator mit Priority Boost alle ' + Sv + ' ms.', 'Kommentar: Dauer der Simulation.'];
      var tok = { '.': 'Punkt: aktuelles Verzeichnis bzw. Dateiendung.', '/': 'Schrägstrich: Pfadtrenner.', '-': 'Bindestrich: Danach folgt eine Option.', 'B': 'Option -B: Priority Boost.' }; tok[Sv + '@1'] = 'Boost-Intervall S in ms.'; tok['# Boost alle ' + Sv + ' ms'] = 'Kommentar: S = ' + Sv + ' ms.'; tok['// Simulation läuft ' + T + ' ms'] = 'Kommentar: Laufzeit der Simulation.';
      return { code: code, lines: lines, tok: tok, q: 'Wie viele Boosts finden statt (der erste nach ' + Sv + ' ms)?', a: intOpts(k, [k + 1, T]), w: ['Teile die Dauer durch S.', 'Abrunden: angefangene Intervalle zählen nicht.', 'Bei 0 ms gibt es keinen Boost.'], e: T + ' / ' + Sv + ' → **' + k + '** Boosts.' };
    } },
    { id: 'g3', t: 't3', s: 2, title: 'Austricksen mit neuem Accounting', f: function (r) {
      var al = u.pick(r, [10, 20]), x = u.ri(r, 1, 9), v = Math.ceil(al / x);
      var code = ['// allotment = ' + al + ' ms auf jeder Ebene (neue Regel 4)', '// Job rechnet ' + x + ' ms und macht dann eine kurze I/O – immer wieder'];
      var lines = ['Kommentar: Kontingent pro Ebene.', 'Kommentar: Der Job versucht, durch I/O oben zu bleiben.'];
      var tok = {}; tok[code[0]] = 'Kommentar: Kontingent von ' + al + ' ms.'; tok[code[1]] = 'Kommentar: ' + x + ' ms rechnen, dann I/O.';
      return { code: code, lines: lines, tok: tok, q: 'Nach wie vielen solchen Runden sinkt der Job eine Ebene?', a: intOpts(v, [al, 1]), w: ['Die neue Regel addiert die Zeit über alle Runden.', 'Ist das Kontingent voll, sinkt er.', 'Rechne Kontingent / Laufzeit pro Runde, aufgerundet.'], e: al + ' ms / ' + x + ' ms aufgerundet = **' + v + '** Runden.' };
    } }
  ];

  OSTEP.codeq = OSTEP.codeq || {};
  OSTEP.codeq[8] = { fix: FIX, gen: GEN };
})();
