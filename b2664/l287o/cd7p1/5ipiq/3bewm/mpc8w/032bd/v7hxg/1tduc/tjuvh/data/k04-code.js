/* Kapitel 4 – Code-Test: xv6-Prozessstruktur (Abb. 4.5) und Zustands-Traces (Abb. 4.3, 4.4) aus dem Buch + erzeugte Varianten.
   Format wie k31-code.js: code, lines (je Zeile ein kurzer Satz), tok („wort@zeile“ hat Vorrang), q, a (a[0] richtig), w, e, t/s. */
(function () {
  var u = OSTEP.u;
  OSTEP.codeDict = OSTEP.codeDict || {};
  OSTEP.codeDict[4] = {
    'struct': 'Fasst mehrere Felder zu einer Struktur zusammen.',
    'enum': 'Aufzählung: eine feste Liste benannter Werte.',
    'int': 'C-Datentyp für ganze Zahlen.',
    'char': 'C-Datentyp für Bytes; char * zeigt auf Speicher.',
    'void': 'void * ist ein Zeiger auf beliebige Daten.',
    'uint': 'Ganze Zahl ohne Vorzeichen.',
    'context': 'Die gesicherten Register eines Prozesses.',
    'eip': 'Befehlszeiger (Programmzähler): welcher Befehl als Nächstes läuft.',
    'esp': 'Stackzeiger: das obere Ende des Stacks.',
    'ebx': 'Allzweckregister ebx.',
    'ecx': 'Allzweckregister ecx.',
    'edx': 'Allzweckregister edx.',
    'esi': 'Register esi.',
    'edi': 'Register edi.',
    'ebp': 'Basiszeiger des aktuellen Stack-Rahmens.',
    'proc_state': 'Typ für den Zustand eines Prozesses.',
    'UNUSED': 'Zustand: Eintrag wird nicht benutzt.',
    'EMBRYO': 'Zustand: Prozess wird gerade erzeugt.',
    'SLEEPING': 'Zustand: schlafend, also blockiert.',
    'RUNNABLE': 'Zustand: bereit (ready), wartet auf die CPU.',
    'RUNNING': 'Zustand: läuft gerade auf der CPU.',
    'ZOMBIE': 'Zustand: beendet, aber noch nicht aufgeräumt.',
    'proc': 'Die Struktur, die xv6 für jeden Prozess führt.',
    'mem': 'Anfang des Prozessspeichers.',
    'sz': 'Größe des Prozessspeichers.',
    'kstack': 'Unteres Ende des Kernel-Stacks dieses Prozesses.',
    'state': 'Aktueller Zustand des Prozesses.',
    'pid': 'Prozess-ID.',
    'parent': 'Zeiger auf den Elternprozess.',
    'chan': 'Ungleich null: Der Prozess schläft auf diesem Kanal.',
    'killed': 'Ungleich null: Der Prozess wurde abgeschossen.',
    'file': 'Struktur einer geöffneten Datei.',
    'ofile': 'Tabelle der offenen Dateien.',
    'NOFILE': 'Höchstzahl offener Dateien pro Prozess.',
    'inode': 'Struktur, die eine Datei bzw. ein Verzeichnis beschreibt.',
    'cwd': 'Aktuelles Arbeitsverzeichnis.',
    'trapframe': 'Gesicherter Zustand bei einem Interrupt oder Trap.',
    'tf': 'Zeiger auf den Trap-Frame des aktuellen Interrupts.',
    'Time': 'Spalte: Zeitschritt.',
    'Process0': 'Spalte: Zustand von Prozess 0.',
    'Process1': 'Spalte: Zustand von Prozess 1.',
    'Notes': 'Spalte: Anmerkung.',
    'Running': 'Läuft gerade auf der CPU.',
    'Ready': 'Bereit, wartet auf die CPU.',
    'Blocked': 'Blockiert, wartet auf ein Ereignis wie I/O.',
    'now': 'Englisch „now“: jetzt.',
    'done': 'Englisch „done“: fertig.',
    'initiates': 'Englisch „initiates“: startet.',
    'is': 'Englisch „is“: ist.',
    'blocked': 'Englisch „blocked“: blockiert.',
    'so': 'Englisch „so“: also.',
    'runs': 'Englisch „runs“: läuft.',
    'I': 'Teil von I/O: Ein- und Ausgabe.',
    'O': 'Teil von I/O: Ein- und Ausgabe.',
    '/': 'Schrägstrich in I/O.',
    '–': 'Strich: Der Prozess existiert nicht mehr.'
  };

  var I_ = function (o) { return o; };
  var PROC = ['// the registers xv6 will save and restore', '// to stop and subsequently restart a process', 'struct context {', '  int eip;', '  int esp;', '  int ebx;', '  int ecx;', '  int edx;', '  int esi;', '  int edi;', '  int ebp;', '};', '// the different states a process can be in', 'enum proc_state { UNUSED, EMBRYO, SLEEPING,', '                  RUNNABLE, RUNNING, ZOMBIE };', '// the information xv6 tracks about each process', '// including its register context and state', 'struct proc {', '  char *mem;                  // Start of process memory', '  uint sz;                    // Size of process memory', '  char *kstack;               // Bottom of kernel stack', '                              // for this process', '  enum proc_state state;      // Process state', '  int pid;                    // Process ID', '  struct proc *parent;        // Parent process', '  void *chan;                 // If !zero, sleeping on chan', '  int killed;                 // If !zero, has been killed', '  struct file *ofile[NOFILE]; // Open files', '  struct inode *cwd;          // Current directory', '  struct context context;     // Switch here to run process', '  struct trapframe *tf;       // Trap frame for the', '                              // current interrupt', '};'];
  var PL = ['Kommentar: die Register, die xv6 sichert und wiederherstellt …', '… um einen Prozess anzuhalten und später fortzusetzen.', 'Beginn der Register-Struktur.', 'Befehlszeiger.', 'Stackzeiger.', 'Register ebx.', 'Register ecx.', 'Register edx.', 'Register esi.', 'Register edi.', 'Basiszeiger.', 'Ende der Register-Struktur.', 'Kommentar: die möglichen Zustände.', 'Zustände: unbenutzt, in Erzeugung, schlafend …', '… bereit, laufend, Zombie.', 'Kommentar: was xv6 pro Prozess speichert …', '… inklusive Register und Zustand.', 'Beginn der Prozessstruktur.', 'Wo der Speicher des Prozesses beginnt.', 'Wie groß der Speicher ist.', 'Wo der Kernel-Stack beginnt …', '… für diesen Prozess.', 'Der Zustand des Prozesses.', 'Die Prozess-ID.', 'Der Elternprozess.', 'Worauf der Prozess schläft.', 'Ob der Prozess abgeschossen wurde.', 'Die offenen Dateien.', 'Das aktuelle Verzeichnis.', 'Die gesicherten Register für den Kontextwechsel.', 'Der Trap-Frame …', '… des aktuellen Interrupts.', 'Ende der Prozessstruktur.'];
  var PT = { '*': 'Stern: Zeiger.', '[': 'Eckige Klammer: Größe der Tabelle.', ']': 'Ende der Größenangabe.', 'context@30': 'Feldname: die gesicherten Register.', '// the registers xv6 will save and restore': 'Buch-Kommentar: Register, die xv6 sichert und wiederherstellt.', '// to stop and subsequently restart a process': 'Buch-Kommentar: um einen Prozess anzuhalten und neu zu starten.', '// the different states a process can be in': 'Buch-Kommentar: die möglichen Zustände.', '// the information xv6 tracks about each process': 'Buch-Kommentar: was xv6 über jeden Prozess speichert.', '// including its register context and state': 'Buch-Kommentar: inklusive Register und Zustand.', '// Start of process memory': 'Buch-Kommentar: Anfang des Prozessspeichers.', '// Size of process memory': 'Buch-Kommentar: Größe des Prozessspeichers.', '// Bottom of kernel stack': 'Buch-Kommentar: unteres Ende des Kernel-Stacks.', '// for this process': 'Buch-Kommentar: für diesen Prozess.', '// Process state': 'Buch-Kommentar: Prozesszustand.', '// Process ID': 'Buch-Kommentar: Prozess-ID.', '// Parent process': 'Buch-Kommentar: Elternprozess.', '// If !zero, sleeping on chan': 'Buch-Kommentar: Ungleich null heißt schlafend auf chan.', '// If !zero, has been killed': 'Buch-Kommentar: Ungleich null heißt abgeschossen.', '// Open files': 'Buch-Kommentar: offene Dateien.', '// Current directory': 'Buch-Kommentar: aktuelles Verzeichnis.', '// Switch here to run process': 'Buch-Kommentar: hierhin wechseln, um den Prozess laufen zu lassen.', '// Trap frame for the': 'Buch-Kommentar: Trap-Frame für den …', '// current interrupt': 'Buch-Kommentar: … aktuellen Interrupt.' };
  var TR = ['Time  Process0  Process1  Notes', '1     Running   Ready', '2     Running   Ready', '3     Running   Ready     Process0 initiates I/O', '4     Blocked   Running   Process0 is blocked,', '5     Blocked   Running   so Process1 runs', '6     Blocked   Running', '7     Ready     Running   I/O done', '8     Ready     Running   Process1 now done', '9     Running   –', '10    Running   –         Process0 now done'];
  var TRL = ['Spaltenköpfe des Traces.', 'P0 läuft, P1 wartet.', 'P0 läuft weiter.', 'P0 startet eine I/O.', 'P0 ist blockiert, P1 läuft.', 'P1 läuft, während P0 wartet.', 'P0 wartet noch.', 'I/O fertig: P0 wird bereit, P1 läuft weiter.', 'P1 ist fertig.', 'Jetzt läuft P0 wieder.', 'P0 ist fertig.'];
  var TRT = { ',': 'Komma im Anmerkungstext.' }; for (var k = 1; k <= 10; k++) TRT[k + '@' + (k + 1)] = 'Zeitschritt ' + k + '.';
  var FIX = [
    I_({ id: 'f1', t: 't3', s: 3, title: 'Abb. 4.5 · die xv6-Prozessstruktur', code: 'PROC',
      q: 'Wozu dient struct context (Zeile 3–12)?', a: ['Sie hält die Register, die beim Anhalten gesichert und beim Fortsetzen geladen werden', 'Sie hält die offenen Dateien', 'Sie hält den Speicher des Prozesses', 'Sie hält die Prozess-ID'],
      w: ['Das ist ofile.', 'Dafür gibt es mem und sz.', 'Das ist pid.'],
      e: 'Der **Registerkontext** wird beim Kontextwechsel gesichert und wiederhergestellt.' }),
    I_({ id: 'f2', t: 't1', s: 3, title: 'Abb. 4.5 · die xv6-Prozessstruktur', code: 'PROC',
      q: 'Welches Register in struct context ist der Programmzähler?', a: ['eip', 'esp', 'ebp', 'ebx'],
      w: ['esp ist der Stackzeiger.', 'ebp ist der Basiszeiger.', 'ebx ist ein Allzweckregister.'],
      e: 'eip ist der **Instruction Pointer**, also der Programmzähler (PC).' }),
    I_({ id: 'f3', t: 't3', s: 4, title: 'Abb. 4.5 · die xv6-Prozessstruktur', code: 'PROC',
      q: 'Was bedeutet der Zustand ZOMBIE?', a: ['Der Prozess ist beendet, aber noch nicht aufgeräumt', 'Er läuft gerade', 'Er wird gerade erzeugt', 'Er wartet auf I/O'],
      w: ['Das ist RUNNING.', 'Das ist EMBRYO.', 'Das ist SLEEPING.'],
      e: 'ZOMBIE: beendet, der Elternteil kann aber noch den **Rückgabewert** abfragen (z. B. mit wait).' }),
    I_({ id: 'f4', t: 't3', s: 0, title: 'Abb. 4.5 · die xv6-Prozessstruktur', code: 'PROC',
      q: 'Welcher xv6-Zustand entspricht dem Zustand „ready“ aus dem Buch?', a: ['RUNNABLE', 'RUNNING', 'SLEEPING', 'EMBRYO'],
      w: ['Das ist „running“.', 'Das entspricht „blocked“.', 'Der Prozess wird erst erzeugt.'],
      e: 'RUNNABLE heißt: **bereit**, wartet nur auf die CPU.' }),
    I_({ id: 'f5', t: 't3', s: 3, title: 'Abb. 4.5 · die xv6-Prozessstruktur', code: 'PROC',
      q: 'Was bedeutet ein Wert ungleich null in chan (Zeile 26)?', a: ['Der Prozess schläft auf diesem Kanal', 'Der Prozess wurde abgeschossen', 'Der Prozess läuft', 'Der Prozess hat Kinder'],
      w: ['Das zeigt killed.', 'Ein schlafender Prozess läuft nicht.', 'Kinder stehen hier nicht.'],
      e: 'Laut Kommentar: **If !zero, sleeping on chan** – er wartet auf ein Ereignis.' }),
    I_({ id: 'f6', t: 't2', s: 2, title: 'Abb. 4.5 · die xv6-Prozessstruktur', code: 'PROC',
      q: 'Was speichert ofile (Zeile 28)?', a: ['Die offenen Dateien des Prozesses', 'Den Speicher', 'Die Register', 'Den Elternprozess'],
      w: ['Das ist mem.', 'Das ist context.', 'Das ist parent.'],
      e: 'ofile ist die **Tabelle der offenen Dateien** – mit höchstens NOFILE Einträgen.' }),
    I_({ id: 'f7', t: 't3', s: 2, title: 'Abb. 4.4 · Trace mit I/O', code: 'TRACE',
      q: 'Warum läuft in Schritt 4 Process1?', a: ['Process0 ist durch die I/O blockiert', 'Process0 ist fertig', 'Process1 hat höhere Priorität', 'Zufall'],
      w: ['Fertig ist P0 erst in Schritt 10.', 'Von Prioritäten ist hier nicht die Rede.', 'Der Grund steht in den Notizen.'],
      e: 'P0 hat in Schritt 3 eine **I/O gestartet** und ist blockiert – das OS lässt P1 laufen.' }),
    I_({ id: 'f8', t: 't3', s: 2, title: 'Abb. 4.4 · Trace mit I/O', code: 'TRACE',
      q: 'Die I/O ist in Schritt 7 fertig. Warum läuft Process0 nicht sofort?', a: ['Das OS lässt erst Process1 weiterlaufen – P0 ist nur bereit', 'Weil P0 noch blockiert ist', 'Weil P0 abgestürzt ist', 'Weil die I/O wiederholt wird'],
      w: ['Mit dem Ende der I/O ist er nicht mehr blockiert.', 'Er läuft ab Schritt 9.', 'Die I/O ist erledigt.'],
      e: 'P0 wird **Ready**; ob er sofort läuft, ist eine Entscheidung des OS – hier erst nach P1.' }),
    I_({ id: 'f9', t: 't3', s: 2, title: 'Abb. 4.3 · Trace nur mit CPU', code: 'TRACE0',
      q: 'In welchem Zeitschritt beginnt Process1 zu laufen?', a: ['5', '1', '4', '8'],
      w: ['Da ist er nur bereit.', 'Da läuft noch P0.', 'Da ist er schon fertig.'],
      e: 'P0 ist in Schritt 4 fertig → P1 läuft ab **Schritt 5**.' }),
    I_({ id: 'f10', t: 't3', s: 3, title: 'Abb. 4.5 · die xv6-Prozessstruktur', code: 'PROC',
      q: 'Wozu braucht jeder Prozess einen eigenen kstack (Zeile 21)?', a: ['Für den Kernel-Stack, wenn das OS für diesen Prozess arbeitet', 'Für die offenen Dateien', 'Als Ersatz für den Heap', 'Für die Prozess-ID'],
      w: ['Das ist ofile.', 'Der Heap liegt im Prozessspeicher.', 'Das ist pid.'],
      e: 'kstack ist das untere Ende des **Kernel-Stacks** dieses Prozesses.' })
  ];
  var SHARED = {
    PROC: { code: PROC, lines: PL, tok: PT },
    TRACE: { code: TR, lines: TRL, tok: TRT },
    TRACE0: { code: ['Time  Process0  Process1  Notes', '1     Running   Ready', '2     Running   Ready', '3     Running   Ready', '4     Running   Ready     Process0 now done', '5     –         Running', '6     –         Running', '7     –         Running', '8     –         Running   Process1 now done'],
      lines: ['Spaltenköpfe des Traces.', 'P0 läuft, P1 wartet.', 'P0 läuft weiter.', 'P0 läuft weiter.', 'P0 ist fertig.', 'Jetzt läuft P1.', 'P1 läuft weiter.', 'P1 läuft weiter.', 'P1 ist fertig.'],
      tok: (function () { var t = {}; for (var k = 1; k <= 8; k++) t[k + '@' + (k + 1)] = 'Zeitschritt ' + k + '.'; return t; })() }
  };
  FIX.forEach(function (x) { if (typeof x.code === 'string') { var sh = SHARED[x.code]; x.code = sh.code; x.lines = sh.lines; x.tok = Object.assign({}, sh.tok, x.tok || {}); } });

  function intOpts(v, c) { var o = [String(v)]; c.concat([v + 1, v - 1, v + 2, v + 3]).forEach(function (x) { if (o.length < 4 && x > 0 && o.indexOf(String(x)) < 0) o.push(String(x)); }); return o; }

  var GEN = [
    { id: 'g1', t: 't3', s: 2, title: 'Zustand im Trace', f: function (r) {
      var a = u.ri(r, 1, 4), d = u.ri(r, 2, 4), t = u.ri(r, 1, a + d + 1);
      var st = t <= a ? 'Running' : t <= a + d ? 'Blocked' : 'Ready';
      var code = ['// Process0 rechnet ' + a + ' Schritte, startet dann eine I/O, die ' + d + ' Schritte dauert;', '// Process1 läuft, sobald Process0 blockiert, und ist danach noch lange beschäftigt.', 'Time  Process0', t + '     ?'];
      var lines = ['Kommentar: Ablauf von Process0.', 'Kommentar: Process1 nutzt die CPU, solange P0 wartet, und läuft danach weiter.', 'Spaltenköpfe.', 'Gesucht: Zustand von P0 im Schritt ' + t + '.'];
      var tok = { '?': 'Der gesuchte Zustand.' }; tok['// Process0 rechnet ' + a + ' Schritte, startet dann eine I/O, die ' + d + ' Schritte dauert;'] = 'Kommentar: P0 rechnet ' + a + ' Schritte, dann ' + d + ' Schritte I/O.'; tok['// Process1 läuft, sobald Process0 blockiert, und ist danach noch lange beschäftigt.'] = 'Kommentar: P1 behält die CPU auch nach der I/O.'; tok[t + '@4'] = 'Zeitschritt ' + t + '.';
      var opts = [st]; ['Running', 'Blocked', 'Ready', 'Zombie'].forEach(function (o) { if (opts.indexOf(o) < 0) opts.push(o); });
      return { code: code, lines: lines, tok: tok, q: 'In welchem Zustand ist Process0 im Schritt ' + t + '?', a: opts, w: ['Schritte 1 bis ' + a + ': P0 rechnet.', 'Während der I/O ist P0 blockiert.', 'Nach der I/O ist P0 bereit, P1 hat die CPU.'], e: 'Schritt ' + t + ' → **' + st + '**.' };
    } },
    { id: 'g2', t: 't3', s: 2, title: 'Nur CPU: wann fertig?', f: function (r) {
      var a = u.ri(r, 2, 6), b = u.ri(r, 2, 6), v = a + b;
      var code = ['// Process0 braucht ' + a + ' Schritte CPU, Process1 ' + b + ' Schritte, keiner macht I/O', '// Process0 läuft zuerst bis zum Ende'];
      var lines = ['Kommentar: Rechenbedarf der beiden Prozesse.', 'Kommentar: P0 zuerst, dann P1.'];
      var tok = {}; tok[code[0]] = 'Kommentar: P0 ' + a + ' Schritte, P1 ' + b + ' Schritte.'; tok[code[1]] = 'Kommentar: Reihenfolge wie in Abbildung 4.3.';
      return { code: code, lines: lines, tok: tok, q: 'In welchem Zeitschritt ist Process1 fertig?', a: intOpts(v, [b, a]), w: ['P1 wartet, bis P0 fertig ist.', 'Rechne a + b.', 'Ohne I/O gibt es keine Überlappung.'], e: a + ' + ' + b + ' = **Schritt ' + v + '**.' };
    } },
    { id: 'g3', t: 't3', s: 1, title: 'Zustandsübergänge', f: function (r) {
      var C = [['Der Scheduler wählt den Prozess aus.', 'Ready → Running'], ['Der Prozess wird vom Scheduler unterbrochen.', 'Running → Ready'], ['Der Prozess startet eine I/O.', 'Running → Blocked'], ['Die I/O des Prozesses ist fertig.', 'Blocked → Ready']];
      var i = u.ri(r, 0, 3), c = C[i], wr = {}, opts = [c[1]].concat(C.filter(function (x, j) { return j !== i; }).map(function (x) { return x[1]; }));
      var code = ['// Ereignis: ' + c[0], 'state = ?;'];
      var lines = ['Kommentar: Was gerade passiert.', 'Gesucht: der neue Zustand.'];
      var tok = { 'state': 'Zustand des Prozesses.', '?': 'Der gesuchte Übergang.', ';': 'Semikolon: Ende der Anweisung.' }; tok['// Ereignis: ' + c[0]] = 'Kommentar: das auslösende Ereignis.';
      return { code: code, lines: lines, tok: tok, q: 'Welcher Zustandsübergang passiert?', a: opts, w: ['Scheduled heißt: Ready → Running.', 'Eine gestartete I/O blockiert.', 'Nach der I/O kommt erst Ready.'], e: '→ **' + c[1] + '**.' };
    } },
    { id: 'g4', t: 't3', s: 3, title: 'Felder der Prozessstruktur', f: function (r) {
      var F = [['int pid;', 'Die Prozess-ID'], ['struct proc *parent;', 'Der Elternprozess'], ['struct inode *cwd;', 'Das aktuelle Verzeichnis'], ['struct context context;', 'Die gesicherten Register'], ['uint sz;', 'Die Größe des Prozessspeichers'], ['enum proc_state state;', 'Der Zustand des Prozesses']];
      var i = u.ri(r, 0, F.length - 1), f = F[i], others = F.filter(function (x, j) { return j !== i; }).sort(function () { return r() - 0.5; }).slice(0, 3).map(function (x) { return x[1]; });
      var code = ['struct proc {', '  ' + f[0], '  ...', '};'];
      var lines = ['Beginn der Prozessstruktur.', 'Das gefragte Feld.', 'Weitere Felder.', 'Ende der Struktur.'];
      return { code: code, lines: lines, tok: { '*': 'Stern: Zeiger.', '...': 'Auslassung: weitere Felder.', 'context@2': 'Feldname: die gesicherten Register.' }, q: 'Was speichert dieses Feld?', a: [f[1]].concat(others), w: ['Schau auf den Namen des Feldes.', 'Vergleiche mit den Kommentaren in Abbildung 4.5.', 'Jedes Feld hat genau eine Aufgabe.'], e: '**' + f[1] + '**.' };
    } }
  ];

  OSTEP.codeq = OSTEP.codeq || {};
  OSTEP.codeq[4] = { fix: FIX, gen: GEN };
})();
