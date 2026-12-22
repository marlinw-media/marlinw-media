/* Kapitel 7 – Code-Test: Workloads der Buchbeispiele als Simulator-Eingabe (wie scheduler.py aus der Hausaufgabe) + erzeugte Varianten.
   Das Buch enthält hier keinen C-Code; die „Code“-Zeilen sind Job-Listen: Name, Ankunft, Länge.
   Format wie k31-code.js: code, lines (je Zeile ein kurzer Satz), tok („wort@zeile“ hat Vorrang), q, a (a[0] richtig), w, e, t/s. */
(function () {
  var u = OSTEP.u;
  OSTEP.codeDict = OSTEP.codeDict || {};
  OSTEP.codeDict[7] = {
    'policy': 'Die Scheduling-Strategie, die der Simulator benutzt.',
    'slice': 'Länge der Zeitscheibe bei Round Robin.',
    'FIFO': 'First In, First Out: Jobs laufen in Ankunftsreihenfolge bis zum Ende.',
    'SJF': 'Shortest Job First: der kürzeste Job zuerst, ohne Unterbrechung.',
    'STCF': 'Shortest Time-to-Completion First: SJF mit Preemption.',
    'RR': 'Round Robin: jeder Job bekommt reihum eine Zeitscheibe.',
    'job': 'Ein Job: Name, Ankunftszeit, Laufzeit.',
    'A': 'Der Name dieses Jobs ist A.', 'B': 'Der Name dieses Jobs ist B.', 'C': 'Der Name dieses Jobs ist C.', 'D': 'Der Name dieses Jobs ist D.',
    'arrive': 'Ankunftszeit in Sekunden.',
    'len': 'Laufzeit in Sekunden.',
    'io': 'Ein-/Ausgabe: Der Job blockiert für diese Zeit.',
    'every': 'Abstand zwischen zwei I/O-Anfragen.',
    'ms': 'Millisekunden.',
    '=': 'Gleichheitszeichen: Wert der Einstellung.',
    ',': 'Komma: trennt die Angaben.'
  };

  var I = function (o) { return o; };
  function jobs(J) { return J.map(function (j) { return 'job ' + j[0] + ', arrive=' + j[1] + ', len=' + j[2]; }); }
  function jl(J) { return J.map(function (j) { return 'Job ' + j[0] + ' kommt bei ' + j[1] + ' an und braucht ' + j[2] + ' Sekunden.'; }); }
  function jt(J, off) { var t = {}; J.forEach(function (j, i) { t[j[1] + '@' + (i + off)] = 'Ankunftszeit von Job ' + j[0] + '.'; t[j[2] + '@' + (i + off)] = 'Laufzeit von Job ' + j[0] + '.'; }); return t; }
  function mk(J, pol, extra) { var c = ['# Workload aus dem Buch'].concat(jobs(J)).concat(['policy = ' + pol + (extra || '')]); var l = ['Kommentar: Beispiel aus dem Kapitel.'].concat(jl(J)).concat(['Strategie ' + pol + (extra ? ' mit Zeitscheibe' : '') + '.']); var t = jt(J, 2); t['# Workload aus dem Buch'] = 'Kommentar: Diese Jobs stammen aus einem Buchbeispiel.'; if (extra) t[extra.replace(/\D/g, '') + '@' + (J.length + 2)] = 'Länge der Zeitscheibe.'; return { code: c, lines: l, tok: t }; }
  var W1 = [['A', 0, 10], ['B', 0, 10], ['C', 0, 10]], W2 = [['A', 0, 100], ['B', 0, 10], ['C', 0, 10]], W3 = [['A', 0, 100], ['B', 10, 10], ['C', 10, 10]], W4 = [['A', 0, 5], ['B', 0, 5], ['C', 0, 5]];
  var FIX = [
    I({ id: 'f1', t: 't1', s: 3, title: 'FIFO im Normalfall', code: mk(W1, 'FIFO'),
      q: 'Wie groß ist die mittlere Turnaround-Zeit?', a: ['20', '10', '30', '15'],
      w: ['Das ist nur Job A.', 'Das ist nur Job C.', 'Rechne (10 + 20 + 30) / 3.'],
      e: 'A fertig bei 10, B bei 20, C bei 30 → (10 + 20 + 30) / 3 = **20**.' }),
    I({ id: 'f2', t: 't1', s: 4, title: 'Der Konvoi-Effekt', code: mk(W2, 'FIFO'),
      q: 'Wie groß ist die mittlere Turnaround-Zeit?', a: ['110', '50', '100', '120'],
      w: ['Das wäre SJF.', 'Das ist nur A.', 'Das ist nur C.'],
      e: '(100 + 110 + 120) / 3 = **110** – die kurzen Jobs warten hinter A (**Konvoi-Effekt**).' }),
    I({ id: 'f3', t: 't2', s: 0, title: 'Shortest Job First', code: mk(W2, 'SJF'),
      q: 'Wie groß ist die mittlere Turnaround-Zeit?', a: ['50', '110', '40', '120'],
      w: ['Das wäre FIFO.', 'Rechne (10 + 20 + 120) / 3.', 'Das ist nur A.'],
      e: 'B (10), C (20), A (120) → (10 + 20 + 120) / 3 = **50**.' }),
    I({ id: 'f4', t: 't2', s: 1, title: 'Späte Ankünfte mit SJF', code: mk(W3, 'SJF'),
      q: 'Wie groß ist die mittlere Turnaround-Zeit?', a: ['103,33', '50', '110', '100'],
      w: ['Das schafft erst STCF.', 'Rechne (100 + 100 + 110) / 3.', 'Das ist nur A.'],
      e: 'A läuft bis 100, dann B (110) und C (120): (100 + 100 + 110) / 3 = **103,33**.' }),
    I({ id: 'f5', t: 't2', s: 2, title: 'Preemption mit STCF', code: mk(W3, 'STCF'),
      q: 'Wie groß ist die mittlere Turnaround-Zeit?', a: ['50', '103,33', '40', '60'],
      w: ['Das wäre SJF ohne Preemption.', 'Rechne (120 + 10 + 20) / 3.', 'Rechne genau nach.'],
      e: 'STCF unterbricht A bei 10: B fertig bei 20, C bei 30, A bei 120 → (120 + 10 + 20) / 3 = **50**.' }),
    I({ id: 'f6', t: 't3', s: 1, title: 'Round Robin: Antwortzeit', code: mk(W4, 'RR', ', slice=1'),
      q: 'Wie groß ist die mittlere Antwortzeit?', a: ['1', '5', '0', '3'],
      w: ['Das wäre SJF.', 'Nur A startet sofort.', 'Rechne (0 + 1 + 2) / 3.'],
      e: 'A startet bei 0, B bei 1, C bei 2 → (0 + 1 + 2) / 3 = **1**.' }),
    I({ id: 'f7', t: 't3', s: 0, title: 'SJF: Antwortzeit', code: mk(W4, 'SJF'),
      q: 'Wie groß ist die mittlere Antwortzeit?', a: ['5', '1', '10', '0'],
      w: ['Das wäre RR.', 'Das ist nur C.', 'Nur A startet sofort.'],
      e: 'A startet bei 0, B bei 5, C bei 10 → (0 + 5 + 10) / 3 = **5**.' }),
    I({ id: 'f8', t: 't3', s: 3, title: 'Round Robin: Turnaround', code: mk(W4, 'RR', ', slice=1'),
      q: 'Wie groß ist die mittlere Turnaround-Zeit?', a: ['14', '10', '5', '15'],
      w: ['Das wäre SJF.', 'Das ist ein einzelner Job.', 'Das ist nur C.'],
      e: 'A fertig bei 13, B bei 14, C bei 15 → **14** – RR ist schlecht für die Turnaround-Zeit.' }),
    I({ id: 'f9', t: 't4', s: 1, title: 'Überlappung mit I/O', code: { code: ['job A, len=50, io every 10ms', 'job B, len=50', 'policy = STCF'], lines: ['A rechnet 50 ms, nach je 10 ms eine I/O.', 'B rechnet 50 ms ohne I/O.', 'Strategie STCF.'], tok: { '50@1': 'Laufzeit von A in ms.', '10@1': 'Alle 10 Millisekunden eine I/O.', '50@2': 'Laufzeit von B in ms.' } },
      q: 'Wie behandelt der Scheduler die Teile von A?', a: ['Jeder 10-ms-Teil von A ist ein eigener Job – B läuft, während A auf I/O wartet', 'A läuft am Stück 50 ms', 'B läuft erst, wenn A fertig ist', 'A wird nie ausgeführt'],
      w: ['Dann würde die CPU während der I/O leer stehen.', 'So nutzt man die I/O-Zeit nicht.', 'Unsinn.'],
      e: 'Teil-Jobs von A und **Überlappung**: Während A blockiert, nutzt B die CPU.' })
  ];
  FIX.forEach(function (x) { var c = x.code; x.code = c.code; x.lines = c.lines; x.tok = c.tok; });

  function sim(J, pol) {
    var fin = {}, start = {}, t = 0, rem = {}, done = 0, order = J.slice();
    J.forEach(function (j) { rem[j[0]] = j[2]; });
    if (pol === 'FIFO' || pol === 'SJF') {
      var left = J.slice();
      while (left.length) { var av = left.filter(function (j) { return j[1] <= t; }); if (!av.length) { t = Math.min.apply(null, left.map(function (j) { return j[1]; })); continue; } if (pol === 'SJF') av.sort(function (a, b) { return a[2] - b[2] || a[1] - b[1]; }); var j = av[0]; start[j[0]] = t; t += j[2]; fin[j[0]] = t; left.splice(left.indexOf(j), 1); }
    } else {
      var queue = [], arrived = {}, cur = null;
      while (done < J.length) { J.forEach(function (j) { if (!arrived[j[0]] && j[1] <= t) { arrived[j[0]] = 1; queue.push(j[0]); } }); if (!queue.length) { t++; continue; } var name = queue.shift(); if (start[name] == null) start[name] = t; rem[name]--; t++; J.forEach(function (j) { if (!arrived[j[0]] && j[1] <= t) { arrived[j[0]] = 1; queue.push(j[0]); } }); if (rem[name] === 0) { fin[name] = t; done++; } else queue.push(name); }
    }
    var arr = {}; J.forEach(function (j) { arr[j[0]] = j[1]; });
    var tat = 0, resp = 0; J.forEach(function (j) { tat += fin[j[0]] - arr[j[0]]; resp += start[j[0]] - arr[j[0]]; });
    return { tat: tat / J.length, resp: resp / J.length };
  }
  var num = function (x) { return u.num(x); };
  function opts(v, c) { var o = [num(v)]; c.concat([v + 5, v - 5, v + 10, v * 2]).forEach(function (x) { var s = num(x); if (o.length < 4 && x >= 0 && o.indexOf(s) < 0) o.push(s); }); return o; }

  var GEN = [
    { id: 'g1', t: 't2', s: 0, title: 'FIFO oder SJF: Turnaround', f: function (r) {
      var J = [['A', 0, u.ri(r, 2, 20) * 10], ['B', 0, u.ri(r, 1, 10) * 10], ['C', 0, u.ri(r, 1, 10) * 10]], pol = u.pick(r, ['FIFO', 'SJF']), v = sim(J, pol).tat, o = sim(J, pol === 'FIFO' ? 'SJF' : 'FIFO').tat, m = mk(J, pol);
      return { code: m.code, lines: m.lines, tok: m.tok, q: 'Wie groß ist die mittlere **Turnaround-Zeit** (in s)?', a: opts(v, [o]), w: ['Turnaround = Fertigstellung − Ankunft.', pol === 'FIFO' ? 'FIFO: in der Reihenfolge A, B, C.' : 'SJF: kürzester Job zuerst.', 'Bilde den Mittelwert über alle drei.'], e: pol + ' → mittlere Turnaround-Zeit **' + num(v) + '** s (mit ' + (pol === 'FIFO' ? 'SJF' : 'FIFO') + ' wären es ' + num(o) + ').' };
    } },
    { id: 'g2', t: 't3', s: 1, title: 'RR: Antwortzeit', f: function (r) {
      var n = u.ri(r, 2, 4), L = u.ri(r, 2, 6), q = u.ri(r, 1, 3), J = []; for (var i = 0; i < n; i++) J.push(['ABCD'[i], 0, L]);
      var resp = 0; for (i = 0; i < n; i++) resp += i * Math.min(q, L); resp /= n;
      var m = mk(J, 'RR', ', slice=' + q);
      return { code: m.code, lines: m.lines, tok: m.tok, q: 'Wie groß ist die mittlere **Antwortzeit** (in s)?', a: opts(resp, [sim(J, 'SJF').resp, q]), w: ['Antwortzeit = erster Start − Ankunft.', 'Jeder Job startet eine Zeitscheibe nach dem vorigen.', 'Mittelwert über alle Jobs.'], e: 'Starts bei 0, ' + q + ', … → Mittelwert **' + num(resp) + '** s.' };
    } },
    { id: 'g3', t: 't2', s: 2, title: 'SJF oder STCF mit später Ankunft', f: function (r) {
      var a = u.ri(r, 8, 12) * 10, b = u.ri(r, 1, 3) * 10, arr = u.ri(r, 1, 3) * 10, J = [['A', 0, a], ['B', arr, b], ['C', arr, b]];
      var pol = u.pick(r, ['SJF', 'STCF']);
      var fin = pol === 'SJF' ? [a, a + b, a + 2 * b] : [a + 2 * b, arr + b, arr + 2 * b], v = (fin[0] + (fin[1] - arr) + (fin[2] - arr)) / 3;
      var w = pol === 'SJF' ? (a + 2 * b + b + 2 * b) / 3 : (a + (a + b - arr) + (a + 2 * b - arr)) / 3, m = mk(J, pol);
      return { code: m.code, lines: m.lines, tok: m.tok, q: 'Wie groß ist die mittlere **Turnaround-Zeit** (in s)?', a: opts(v, [w]), w: [pol === 'SJF' ? 'SJF unterbricht A nicht.' : 'STCF unterbricht A, sobald B und C ankommen.', 'Turnaround = Fertigstellung − Ankunft.', 'B und C kommen erst bei ' + arr + ' an.'], e: pol + ': fertig bei ' + fin.join(', ') + ' → **' + num(v) + '** s.' };
    } }
  ];

  OSTEP.codeq = OSTEP.codeq || {};
  OSTEP.codeq[7] = { fix: FIX, gen: GEN };
})();
