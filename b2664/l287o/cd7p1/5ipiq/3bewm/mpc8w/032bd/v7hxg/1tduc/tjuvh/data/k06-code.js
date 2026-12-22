/* Kapitel 6 – Code-Test: xv6-Kontextwechsel (Abb. 6.4) und die LDE-Protokolle (Abb. 6.1–6.3) aus dem Buch + erzeugte Varianten.
   Format wie k31-code.js: code, lines (je Zeile ein kurzer Satz), tok („wort@zeile“ hat Vorrang), q, a (a[0] richtig), w, e, t/s. */
(function () {
  var u = OSTEP.u;
  OSTEP.codeDict = OSTEP.codeDict || {};
  OSTEP.codeDict[6] = {
    'movl': 'x86-Befehl: kopiert einen 4-Byte-Wert von der Quelle zum Ziel.',
    'popl': 'x86-Befehl: holt den obersten Wert vom Stack.',
    'pushl': 'x86-Befehl: legt einen Wert auf den Stack.',
    'ret': 'x86-Befehl: springt zur Adresse oben auf dem Stack.',
    'swtch': 'Die Kontextwechsel-Routine von xv6.',
    'globl': 'Macht das Symbol swtch von außen aufrufbar.',
    'eax': 'Register eax: hier der Zeiger auf eine Kontext-Struktur.',
    'esp': 'Stackzeiger.',
    'ebx': 'Allzweckregister ebx.',
    'ecx': 'Allzweckregister ecx.',
    'edx': 'Allzweckregister edx.',
    'esi': 'Register esi.',
    'edi': 'Register edi.',
    'ebp': 'Basiszeiger.',
    'OS': 'Spalte: was das Betriebssystem tut.',
    'Program': 'Spalte: was das Programm tut.',
    'Hardware': 'Spalte: was die Hardware tut.',
    '...': 'Auslassung: Hier läuft der Prozess eine Weile weiter.'
  };

  var I = function (o) { return o; };
  function en(o) { Object.keys(o).forEach(function (k) { if (/^[A-Za-z_]+$/.test(k) && o[k].length < 20 && !/^Englisch/.test(o[k])) o[k] = 'Englisch „' + k + '“: ' + o[k]; }); return o; }
  var A = { '%': 'Prozentzeichen: Danach folgt ein Registername.', ',': 'Komma: trennt Quelle und Ziel.', '(': 'Klammer: Speicheradresse = Register plus Abstand.', ')': 'Ende der Adressangabe.', ':': 'Doppelpunkt: Sprungmarke swtch.', '.': 'Punkt: Assembler-Anweisung.' };
  var SW = ['# void swtch(struct context *old, struct context *new);', '#', '# Save current register context in old', '# and then load register context from new.', '.globl swtch', 'swtch:', '  # Save old registers', '  movl 4(%esp), %eax   # put old ptr into eax', '  popl 0(%eax)         # save the old IP', '  movl %esp, 4(%eax)   # and stack', '  movl %ebx, 8(%eax)   # and other registers', '  movl %ecx, 12(%eax)', '  movl %edx, 16(%eax)', '  movl %esi, 20(%eax)', '  movl %edi, 24(%eax)', '  movl %ebp, 28(%eax)', '', '  # Load new registers', '  movl 4(%esp), %eax   # put new ptr into eax', '  movl 28(%eax), %ebp  # restore other registers', '  movl 24(%eax), %edi', '  movl 20(%eax), %esi', '  movl 16(%eax), %edx', '  movl 12(%eax), %ecx', '  movl 8(%eax), %ebx', '  movl 4(%eax), %esp   # stack is switched here', '  pushl 0(%eax)        # return addr put in place', '  ret                  # finally return into new ctxt'];
  var SWL = ['Kommentar: Signatur – alter und neuer Kontext.', 'Leerer Kommentar.', 'Kommentar: aktuelle Register in old sichern …', 'Kommentar: … und die Register aus new laden.', 'swtch nach außen sichtbar machen.', 'Hier beginnt swtch.', 'Kommentar: alte Register sichern.', 'Zeiger old nach eax holen.', 'Rücksprungadresse (alter IP) nach old sichern.', 'Stackzeiger sichern.', 'ebx sichern.', 'ecx sichern.', 'edx sichern.', 'esi sichern.', 'edi sichern.', 'ebp sichern.', 'Leerzeile.', 'Kommentar: neue Register laden.', 'Zeiger new nach eax holen.', 'ebp laden.', 'edi laden.', 'esi laden.', 'edx laden.', 'ecx laden.', 'ebx laden.', 'Stackzeiger laden – ab hier läuft der neue Stack.', 'Rücksprungadresse des neuen Kontexts auf den Stack legen.', 'Zurückspringen – in den neuen Kontext.'];
  var SWT = Object.assign({ '# void swtch(struct context *old, struct context *new);': 'Buch-Kommentar: Signatur von swtch.', '#': 'Leere Kommentarzeile.', '# Save current register context in old': 'Buch-Kommentar: aktuelle Register in old sichern.', '# and then load register context from new.': 'Buch-Kommentar: dann die Register aus new laden.', '# Save old registers': 'Buch-Kommentar: alte Register sichern.', '# put old ptr into eax': 'Buch-Kommentar: Zeiger old nach eax.', '# save the old IP': 'Buch-Kommentar: alten Befehlszeiger sichern.', '# and stack': 'Buch-Kommentar: und den Stack.', '# and other registers': 'Buch-Kommentar: und die übrigen Register.', '# Load new registers': 'Buch-Kommentar: neue Register laden.', '# put new ptr into eax': 'Buch-Kommentar: Zeiger new nach eax.', '# restore other registers': 'Buch-Kommentar: übrige Register wiederherstellen.', '# stack is switched here': 'Buch-Kommentar: Hier wird der Stack gewechselt.', '# return addr put in place': 'Buch-Kommentar: Rücksprungadresse an ihren Platz.', '# finally return into new ctxt': 'Buch-Kommentar: zuletzt in den neuen Kontext zurück.', '0': 'Abstand 0: Platz des Befehlszeigers.', '4': 'Abstand 4: Platz des Stackzeigers bzw. Argument auf dem Stack.', '8': 'Abstand 8: Platz von ebx.', '12': 'Abstand 12: Platz von ecx.', '16': 'Abstand 16: Platz von edx.', '20': 'Abstand 20: Platz von esi.', '24': 'Abstand 24: Platz von edi.', '28': 'Abstand 28: Platz von ebp.' }, A);
  var LDE = ['OS @ boot (kernel mode):  initialize trap table', 'Hardware:                 remember address of syscall handler', 'OS @ run:                 Fill kernel stack with reg/PC; return-from-trap', 'Hardware:                 restore regs (from kernel stack); move to user mode; jump to main', 'Program (user mode):      Run main() ... Call system call; trap into OS', 'Hardware:                 save regs (to kernel stack); move to kernel mode; jump to trap handler', 'OS:                       Handle trap; Do work of syscall; return-from-trap', 'Hardware:                 restore regs (from kernel stack); move to user mode; jump to PC after trap'];
  var LDEL = ['Beim Booten richtet das OS die Trap-Tabelle ein.', 'Die Hardware merkt sich, wo der Syscall-Handler liegt.', 'Das OS bereitet den Start vor und springt per return-from-trap.', 'Die Hardware lädt die Register und wechselt in den User-Modus.', 'Das Programm läuft und macht einen Systemaufruf per Trap.', 'Die Hardware sichert die Register und springt in den Trap-Handler.', 'Das OS erledigt den Systemaufruf und kehrt zurück.', 'Die Hardware stellt alles wieder her und springt hinter den Trap.'];
  var LDET = en({ '@': 'Zeitpunkt: beim Booten bzw. zur Laufzeit.', 'boot': 'Beim Systemstart.', 'run': 'Während Prozesse laufen.', '(': 'Klammer: Zusatzangabe.', ')': 'Ende der Zusatzangabe.', ':': 'Doppelpunkt: trennt Akteur und Aktion.', ';': 'Semikolon: trennt die Schritte.', '/': 'Schrägstrich: und.', '-': 'Bindestrich im Begriff.', 'kernel': 'Kernel: der privilegierte Teil des OS.', 'mode': 'Modus der CPU.', 'user': 'Benutzer – der eingeschränkte Modus.', 'initialize': 'einrichten.', 'trap': 'Trap: Sprung ins OS.', 'table': 'Tabelle.', 'remember': 'sich merken.', 'address': 'Adresse.', 'of': 'von.', 'syscall': 'Systemaufruf.', 'handler': 'Behandlungsroutine.', 'Fill': 'füllen.', 'stack': 'Stack.', 'with': 'mit.', 'reg': 'Registerwerte.', 'PC': 'Programmzähler.', 'return': 'Rückkehr.', 'from': 'aus.', 'restore': 'wiederherstellen.', 'regs': 'Register.', 'move': 'wechseln.', 'to': 'in bzw. zu.', 'jump': 'springen.', 'main': 'Die Funktion main des Programms.', 'Run': 'ausführen.', 'Call': 'aufrufen.', 'system': 'System.', 'call': 'Aufruf.', 'into': 'hinein in.', 'save': 'sichern.', 'Handle': 'behandeln.', 'Do': 'erledigen.', 'work': 'die Arbeit.', 'after': 'nach.', 'OS@1': 'Das Betriebssystem.', 'OS@3': 'Das Betriebssystem.', 'OS@5': 'das Betriebssystem.', 'OS@7': 'Das Betriebssystem.' });
  var FIX = [
    I({ id: 'f1', t: 't4', s: 1, title: 'Abb. 6.4 · xv6 swtch', code: 'SW',
      q: 'Was macht swtch insgesamt?', a: ['Register des alten Prozesses sichern und die des neuen laden', 'Einen neuen Prozess erzeugen', 'Den Timer starten', 'Einen Systemaufruf ausführen'],
      w: ['Dafür gibt es fork.', 'Das passiert beim Booten.', 'Systemaufrufe laufen über Traps.'],
      e: 'Laut Kommentar: **Save current register context in old and then load register context from new**.' }),
    I({ id: 'f2', t: 't4', s: 1, title: 'Abb. 6.4 · xv6 swtch', code: 'SW',
      q: 'Was steht nach Zeile 8 in %eax?', a: ['Der Zeiger old auf die alte Kontext-Struktur', 'Der Zeiger new', 'Der alte Befehlszeiger', 'Der Wert 4'],
      w: ['new wird erst in Zeile 19 geholt.', 'Der wird in Zeile 9 gesichert.', '4 ist nur der Abstand.'],
      e: 'Kommentar: **put old ptr into eax** – das erste Argument liegt bei 4(%esp).' }),
    I({ id: 'f3', t: 't4', s: 1, title: 'Abb. 6.4 · xv6 swtch', code: 'SW',
      q: 'Welches Register wird in Zeile 11 an Abstand 8 gesichert?', a: ['ebx', 'esp', 'ecx', 'ebp'],
      w: ['esp liegt bei 4.', 'ecx liegt bei 12.', 'ebp liegt bei 28.'],
      e: 'movl %ebx, 8(%eax): **ebx** kommt an Abstand 8 der Kontext-Struktur.' }),
    I({ id: 'f4', t: 't4', s: 1, title: 'Abb. 6.4 · xv6 swtch', code: 'SW',
      q: 'Was passiert in Zeile 26?', a: ['Der Stack wird auf den des neuen Prozesses umgestellt', 'Der alte Stack wird gelöscht', 'ebx wird geladen', 'Ein Interrupt wird ausgelöst'],
      w: ['Gelöscht wird nichts.', 'Das macht Zeile 25.', 'Es gibt keinen Interrupt.'],
      e: 'Kommentar: **stack is switched here** – ab jetzt läuft der Stack des neuen Kontexts.' }),
    I({ id: 'f5', t: 't4', s: 1, title: 'Abb. 6.4 · xv6 swtch', code: 'SW',
      q: 'Wohin springt ret in Zeile 28?', a: ['An den gespeicherten Befehlszeiger des neuen Kontexts', 'Zurück zum alten Prozess', 'In den Scheduler', 'An den Programmanfang'],
      w: ['Der alte ist gesichert und wartet.', 'Unsinn.', 'Unsinn.'],
      e: 'Zeile 27 legt den IP des neuen Kontexts auf den Stack; **ret** springt dorthin.' }),
    I({ id: 'f6', t: 't1', s: 2, title: 'Abb. 6.1 · Direct Execution ohne Grenzen', code: 'DIRECT',
      q: 'Welches Problem hat dieses Protokoll?', a: ['Das OS hat keine Kontrolle mehr, sobald main läuft', 'Es ist zu langsam', 'Es kann keine Programme laden', 'Es braucht zu viel Speicher'],
      w: ['Direkte Ausführung ist gerade schnell.', 'Laden klappt.', 'Davon ist nicht die Rede.'],
      e: 'Läuft das Programm direkt, kann es **alles tun** und das OS kann es nicht anhalten.' }),
    I({ id: 'f7', t: 't2', s: 4, title: 'Abb. 6.2 · Limited Direct Execution', code: 'LDE',
      q: 'Was tut die Hardware bei einem Trap (Zeile 6)?', a: ['Register auf den Kernel-Stack sichern, in den Kernel-Modus wechseln, zum Trap-Handler springen', 'Das Programm beenden', 'Nur in den Kernel-Modus wechseln', 'Den Systemaufruf selbst ausführen'],
      w: ['Das Programm läuft danach weiter.', 'Sie sichert auch die Register.', 'Das erledigt das OS.'],
      e: 'Zeile 6: **save regs → kernel mode → jump to trap handler**.' }),
    I({ id: 'f8', t: 't2', s: 2, title: 'Abb. 6.2 · Limited Direct Execution', code: 'LDE',
      q: 'Woher weiß die Hardware, wo der Trap-Handler liegt?', a: ['Das OS hat beim Booten die Trap-Tabelle eingerichtet', 'Das Programm sagt es beim Trap', 'Sie rät', 'Er liegt immer an Adresse 0'],
      w: ['Sonst könnte das Programm beliebigen Kernel-Code anspringen.', 'Unsinn.', 'Die Adresse legt das OS fest.'],
      e: 'Zeile 1–2: **initialize trap table**; die Hardware merkt sich die Adresse des Handlers.' }),
    I({ id: 'f9', t: 't2', s: 4, title: 'Abb. 6.2 · Limited Direct Execution', code: 'LDE',
      q: 'Wo macht das Programm nach dem Systemaufruf weiter?', a: ['Beim Befehl nach dem Trap', 'Beim Trap selbst', 'Bei main von vorn', 'Im Kernel'],
      w: ['Der Trap ist erledigt.', 'Unsinn.', 'Es wird wieder in den User-Modus gewechselt.'],
      e: 'Zeile 8: **jump to PC after trap** im User-Modus.' }),
    I({ id: 'f10', t: 't3', s: 3, title: 'Abb. 6.3 · Wechsel per Timer-Interrupt', code: 'TIMER',
      q: 'Wohin werden die Register von A in Zeile 3 gesichert, wohin in Zeile 6?', a: ['Erst auf A’s Kernel-Stack (Hardware), dann in A’s Prozessstruktur (OS)', 'Beide Male auf den User-Stack', 'Beide Male in die Prozessstruktur', 'Gar nicht'],
      w: ['Der User-Stack wird nicht benutzt.', 'Zuerst sichert die Hardware auf den Kernel-Stack.', 'Doch, zweimal.'],
      e: 'Zwei Arten des Sicherns: **Hardware → k-stack(A)**, dann **OS → proc_t(A)** in switch().' })
  ];
  var SHARED = {
    SW: { code: SW, lines: SWL, tok: SWT },
    DIRECT: { code: ['OS:       Create entry for process list', 'OS:       Allocate memory for program', 'OS:       Load program into memory', 'OS:       Set up stack with argc/argv', 'OS:       Clear registers', 'OS:       Execute call main()', 'Program:  Run main()', 'Program:  Execute return from main', 'OS:       Free memory of process', 'OS:       Remove from process list'],
      lines: ['Eintrag in der Prozessliste anlegen.', 'Speicher für das Programm holen.', 'Programm in den Speicher laden.', 'Stack mit argc und argv einrichten.', 'Register leeren.', 'main aufrufen – ab hier läuft das Programm direkt.', 'Das Programm läuft ohne jede Einschränkung.', 'Das Programm kehrt aus main zurück.', 'Speicher freigeben.', 'Aus der Prozessliste entfernen.'],
      tok: en({ ':': 'Doppelpunkt: trennt Akteur und Aktion.', '/': 'Schrägstrich: und.', 'Create': 'anlegen.', 'entry': 'Eintrag.', 'for': 'für.', 'process': 'Prozess.', 'list': 'Liste.', 'Allocate': 'reservieren.', 'memory': 'Speicher.', 'program': 'Programm.', 'Load': 'laden.', 'into': 'in.', 'Set': 'einrichten (set up).', 'up': 'Teil von set up: einrichten.', 'stack': 'Stack.', 'with': 'mit.', 'argc': 'Zahl der Argumente.', 'argv': 'Liste der Argumente.', 'Clear': 'leeren.', 'registers': 'Register.', 'Execute': 'ausführen.', 'call': 'Aufruf.', 'main': 'Die Funktion main.', 'Run': 'ausführen.', 'return': 'Rücksprung.', 'from': 'aus.', 'Free': 'freigeben.', 'of': 'des.', 'Remove': 'entfernen.' }) },
    LDE: { code: LDE, lines: LDEL, tok: LDET },
    TIMER: { code: ['Process A:  ...', 'Hardware:   timer interrupt', 'Hardware:   save regs(A) → k-stack(A); move to kernel mode; jump to trap handler', 'OS:         Handle the trap', 'OS:         Call switch() routine', 'OS:           save regs(A) → proc_t(A)', 'OS:           restore regs(B) ← proc_t(B)', 'OS:           switch to k-stack(B)', 'OS:         return-from-trap (into B)', 'Hardware:   restore regs(B) ← k-stack(B); move to user mode; jump to B’s PC', 'Process B:  ...'],
      lines: ['Prozess A läuft.', 'Der Timer löst einen Interrupt aus.', 'Hardware sichert A’s Register auf A’s Kernel-Stack und springt ins OS.', 'Das OS behandelt den Trap.', 'Das OS entscheidet zu wechseln und ruft switch auf.', 'A’s Register in A’s Prozessstruktur sichern.', 'B’s Register aus B’s Prozessstruktur laden.', 'Auf B’s Kernel-Stack wechseln.', 'Zurück aus dem Trap – jetzt aber in B.', 'Hardware lädt B’s Register und springt zu B’s PC.', 'Prozess B läuft.'],
      tok: Object.assign({}, LDET, en({ 'Process': 'Prozess.', 'A': 'Prozess A.', 'B': 'Prozess B.', 'B’s': 'von B.', 'timer': 'Timer.', 'interrupt': 'Unterbrechung.', 'k': 'Kurz für kernel.', 'the': 'Englischer Artikel: der, die, das.', 'switch': 'Wechsel – die Routine switch().', 'routine': 'Routine.', 'proc_t': 'Die Prozessstruktur im OS.', '→': 'Pfeil: wird gespeichert nach.', '←': 'Pfeil: wird geladen aus.', 'OS': 'Das Betriebssystem.', '...': 'Auslassung: Der Prozess läuft eine Weile.' }), { '’@10': 'Apostroph: B’s heißt „von B“.', 's@10': 'Teil von B’s: von B.' }) }
  };
  FIX.forEach(function (x) { if (typeof x.code === 'string') { var sh = SHARED[x.code]; x.code = sh.code; x.lines = sh.lines; x.tok = Object.assign({}, sh.tok, x.tok || {}); } });

  function intOpts(v, c) { var o = [String(v)]; c.concat([v + 1, v - 1, v + 2, v + 4]).forEach(function (x) { if (o.length < 4 && x >= 0 && o.indexOf(String(x)) < 0) o.push(String(x)); }); return o; }
  var REGS = [['eip', 0], ['esp', 4], ['ebx', 8], ['ecx', 12], ['edx', 16], ['esi', 20], ['edi', 24], ['ebp', 28]];

  var GEN = [
    { id: 'g1', t: 't4', s: 1, title: 'Abstände in struct context', f: function (r) {
      var i = u.ri(r, 1, 7), g = REGS[i], ask = u.ri(r, 0, 1);
      var code = ['# struct context: eip, esp, ebx, ecx, edx, esi, edi, ebp (je 4 Bytes)', ask ? '  movl %' + g[0] + ', ?(%eax)' : '  movl %?, ' + g[1] + '(%eax)'];
      var lines = ['Kommentar: Reihenfolge der Felder, je 4 Bytes.', ask ? g[0] + ' sichern – an welchen Abstand?' : 'Welches Register gehört an Abstand ' + g[1] + '?'];
      var tok = Object.assign({ '# struct context: eip, esp, ebx, ecx, edx, esi, edi, ebp (je 4 Bytes)': 'Kommentar: Feldreihenfolge der Kontext-Struktur.', '?': 'Der gesuchte Wert.' }, A); tok[g[1] + '@2'] = 'Abstand ' + g[1] + ' in der Struktur.';
      if (ask) return { code: code, lines: lines, tok: tok, q: 'Welcher Abstand gehört an die Stelle von **?**', a: intOpts(g[1], [i, g[1] + 4]), w: ['Jedes Feld ist 4 Bytes groß.', 'eip liegt bei 0.', 'Abstand = Position × 4.'], e: g[0] + ' ist Feld Nummer ' + i + ' → **' + g[1] + '**.' };
      var opts = [g[0]]; REGS.filter(function (x, j) { return j !== i && j > 0; }).sort(function () { return r() - 0.5; }).slice(0, 3).forEach(function (x) { opts.push(x[0]); });
      return { code: code, lines: lines, tok: tok, q: 'Welches Register gehört an die Stelle von **?**', a: opts, w: ['Jedes Feld ist 4 Bytes groß.', 'Zähle ab eip bei 0.', 'Abstand / 4 = Position.'], e: 'Abstand ' + g[1] + ' / 4 = Feld ' + i + ' → **' + g[0] + '**.' };
    } },
    { id: 'g2', t: 't3', s: 3, title: 'Wie viele Timer-Interrupts?', f: function (r) {
      var T = u.pick(r, [1, 2, 4, 5, 10]), k = u.ri(r, 2, 20), R = T * k;
      var code = ['start interrupt timer  // Interrupt alle ' + T + ' ms', '// Prozess A rechnet ' + R + ' ms ohne Systemaufruf'];
      var lines = ['Das OS startet beim Booten den Timer.', 'Kommentar: So lange rechnet A.'];
      var tok = { 'start': 'Englisch „start“: starten.', 'interrupt': 'Englisch „interrupt“: Unterbrechung.', 'timer': 'Englisch „timer“: Zeitgeber.' }; tok['// Interrupt alle ' + T + ' ms'] = 'Kommentar: Abstand zwischen zwei Timer-Interrupts.'; tok['// Prozess A rechnet ' + R + ' ms ohne Systemaufruf'] = 'Kommentar: Rechenzeit von A.';
      return { code: code, lines: lines, tok: tok, q: 'Wie viele Timer-Interrupts gibt es, während A rechnet?', a: intOpts(k, [R, T]), w: ['Rechenzeit geteilt durch Timer-Abstand.', 'Gleiche Einheit benutzen.', 'Jeder Interrupt gibt dem OS die Kontrolle.'], e: R + ' ms / ' + T + ' ms = **' + k + '** Interrupts.' };
    } },
    { id: 'g3', t: 't3', s: 4, title: 'Wer macht was?', f: function (r) {
      var C = [['save regs(A) → k-stack(A)', 'Hardware'], ['Call switch() routine', 'Betriebssystem'], ['move to kernel mode; jump to trap handler', 'Hardware'], ['restore regs(B) ← proc_t(B)', 'Betriebssystem'], ['initialize trap table', 'Betriebssystem'], ['remember address of syscall handler', 'Hardware'], ['Call system call; trap into OS', 'Programm']];
      var c = u.pick(r, C), opts = [c[1]]; ['Hardware', 'Betriebssystem', 'Programm', 'Festplatte'].forEach(function (o) { if (opts.indexOf(o) < 0) opts.push(o); });
      var code = ['?:  ' + c[0]];
      var lines = ['Wer führt diesen Schritt aus?'];
      var tok = Object.assign({}, LDET, en({ '?': 'Der gesuchte Akteur.', 'Call': 'aufrufen.', 'switch': 'Die Routine switch().', 'routine': 'Routine.', 'A': 'Prozess A.', 'B': 'Prozess B.', 'k': 'Kurz für kernel.', 'proc_t': 'Die Prozessstruktur im OS.', '→': 'Pfeil: wird gespeichert nach.', '←': 'Pfeil: wird geladen aus.', 'OS': 'das Betriebssystem.' }));
      return { code: code, lines: lines, tok: tok, q: 'Wer führt diesen Schritt laut den Abbildungen 6.2 und 6.3 aus?', a: opts, w: ['Register auf den Kernel-Stack sichert die Hardware.', 'switch() ist OS-Code.', 'Das Programm löst nur den Trap aus.'], e: '„' + c[0] + '“ → **' + c[1] + '**.' };
    } }
  ];

  OSTEP.codeq = OSTEP.codeq || {};
  OSTEP.codeq[6] = { fix: FIX, gen: GEN };
})();
