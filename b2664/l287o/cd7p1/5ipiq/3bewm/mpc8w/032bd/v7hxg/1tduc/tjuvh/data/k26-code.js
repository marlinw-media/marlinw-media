/* Kapitel 26 – Code-Test: t0.c, t1.c und die x86-Befehle aus dem Buch (Abb. 26.2, 26.6, 26.7) + erzeugte Varianten.
   Format wie k31-code.js: code, lines (je Zeile ein kurzer Satz), tok („wort@zeile“ hat Vorrang), q, a (a[0] richtig), w, e, t/s. */
(function () {
  var u = OSTEP.u;
  OSTEP.codeDict = OSTEP.codeDict || {};
  OSTEP.codeDict[26] = {
    'void': 'Bedeutet „kein Wert“; void * ist ein Zeiger auf beliebige Daten.',
    'int': 'C-Datentyp für ganze Zahlen.',
    'char': 'C-Datentyp für Zeichen; char * ist ein Text.',
    'static': 'Die Variable ist nur in dieser Datei sichtbar und lebt das ganze Programm lang.',
    'volatile': 'Der Compiler darf Zugriffe auf diese Variable nicht wegoptimieren.',
    'return': 'Beendet die Funktion und gibt den Wert dahinter zurück.',
    'NULL': 'Leerer Zeiger: hier „Standardwerte“ bzw. „kein Rückgabewert“.',
    'for': 'Zählschleife: Start, Bedingung und Schritt.',
    '#include': 'Bindet eine Header-Datei mit Deklarationen ein.',
    'pthread_t': 'Typ für das Handle eines Threads.',
    'Pthread_create': 'Wrapper um pthread_create: erzeugt einen Thread und prüft den Erfolg.',
    'Pthread_join': 'Wrapper um pthread_join: wartet, bis der Thread fertig ist.',
    'printf': 'Gibt Text auf dem Bildschirm aus.',
    'mythread': 'Funktion, die jeder neue Thread ausführt.',
    'main': 'Startfunktion des Programms – hier läuft der Haupt-Thread.',
    'arg': 'Argument des Threads – hier ein Text wie "A".',
    'argc': 'Anzahl der Kommandozeilen-Argumente.',
    'argv': 'Liste der Kommandozeilen-Argumente.',
    'p1': 'Handle des ersten Threads.',
    'p2': 'Handle des zweiten Threads.',
    'rc': 'Variable für einen Rückgabewert (hier nicht benutzt).',
    'counter': 'Gemeinsamer Zähler, den beide Threads erhöhen.',
    'i': 'Schleifenzähler.',
    'mov': 'x86-Befehl: kopiert einen Wert von der Quelle zum Ziel.',
    'add': 'x86-Befehl: addiert die Quelle zum Ziel.',
    'eax': 'Register eax: Zwischenspeicher in der CPU.',
    '0x8049a1c': 'Speicheradresse der Variable counter.',
    '0x1': 'Der Wert 1 (hexadezimal geschrieben).',
    '$': 'Dollarzeichen: Danach folgt ein fester Wert, keine Adresse.',
    'memory': 'Teil des gedachten Befehls memory-add.',
    '...': 'Auslassung: Hier steht Code, der für die Aufgabe keine Rolle spielt.'
  };

  var I = function (o) { return o; };
  var INC = { '<': 'Spitze Klammer: Header aus dem System-Verzeichnis.', '.': 'Punkt im Dateinamen.', 'h': 'Endung .h steht für Header-Datei.', '>': 'Ende des Header-Namens.', 'stdio': 'Header für Ein- und Ausgabe.', 'assert': 'Header für assert.', 'pthread': 'Header der Thread-Bibliothek.', '"common.h"': 'Hilfsdatei des Buchs, in Anführungszeichen: aus dem eigenen Ordner.', '"common_threads.h"': 'Hilfsdatei des Buchs mit den Pthread-Wrappern.' };
  var ASMTOK = { '%': 'Prozentzeichen: Danach folgt ein Registername.', ',': 'Komma: trennt Quelle und Ziel.' };
  var FIX = [
    I({ id: 'f1', t: 't2', s: 4, title: 'Abb. 26.2 · t0.c', code: 'T0',
      q: 'Erscheint „A“ immer vor „B“?', a: ['Nein – der Scheduler entscheidet, welcher Thread zuerst läuft', 'Ja, weil A zuerst erzeugt wird', 'Ja, weil join das erzwingt', 'Nein, B kommt immer zuerst'],
      w: ['Zuerst erzeugt heißt nicht zuerst ausgeführt.', 'join wartet nur aufs Ende, ordnet nicht.', 'Auch das ist nicht festgelegt.'],
      e: 'Welcher Thread zuerst läuft, bestimmt der **Scheduler** – beide Reihenfolgen sind möglich.' }),
    I({ id: 'f2', t: 't2', s: 4, title: 'Abb. 26.2 · t0.c', code: 'T0',
      q: 'Welche Ausgabe kommt garantiert zuletzt?', a: ['main: end', 'A', 'B', 'main: begin'],
      w: ['A kann vor oder nach B kommen.', 'B kann vor oder nach A kommen.', 'Das ist die erste Ausgabe.'],
      e: 'main wartet in den Zeilen 20–21 mit **join** auf beide Threads; erst danach druckt es „main: end“.' }),
    I({ id: 'f3', t: 't2', s: 4, title: 'Abb. 26.2 · t0.c', code: 'T0',
      q: 'Was übergibt Zeile 17 dem neuen Thread als Argument?', a: ['Den Text "A"', 'Die Zahl 17', 'Das Handle p1', 'Nichts'],
      w: ['Zeilennummern übergibt man nicht.', 'p1 ist das erste Argument: wohin das Handle kommt.', 'Das vierte Argument ist "A".'],
      e: 'Das vierte Argument **"A"** landet als arg in mythread und wird dort gedruckt.' }),
    I({ id: 'f4', t: 't3', s: 0, title: 'Abb. 26.6 · t1.c', code: 'T1',
      q: 'Welcher Endwert von counter wäre korrekt?', a: ['20 000 000', '10 000 000', '0', '1'],
      w: ['Es sind zwei Threads.', 'Beide addieren.', 'Jeder Durchlauf addiert 1.'],
      e: 'Zwei Threads × 1e7 Durchläufe × 1 = **20 000 000**.' }),
    I({ id: 'f5', t: 't3', s: 1, title: 'Abb. 26.6 · t1.c', code: 'T1',
      q: 'Warum kommt oft weniger als 20 000 000 heraus?', a: ['Zeile 18 ist nicht atomar – Erhöhungen gehen verloren', 'Weil die Schleife zu früh endet', 'Weil printf Zeit kostet', 'Weil join fehlt'],
      w: ['Die Schleife läuft vollständig.', 'printf ändert counter nicht.', 'join steht in Zeile 36–37.'],
      e: 'counter = counter + 1 sind drei Befehle; ein Wechsel dazwischen lässt eine **Erhöhung verloren gehen**.' }),
    I({ id: 'f6', t: 't4', s: 0, title: 'Abb. 26.6 · t1.c', code: 'T1',
      q: 'Welche Zeile ist der kritische Abschnitt?', a: ['Zeile 18', 'Zeile 17', 'Zeile 31', 'Zeile 40'],
      w: ['Der Schleifenkopf greift nicht auf counter zu.', 'Da laufen die Threads noch nicht.', 'Da ist alles vorbei.'],
      e: 'Zeile 18 greift auf die **gemeinsame** Variable counter zu – das ist der kritische Abschnitt.' }),
    I({ id: 'f7', t: 't3', s: 2, title: 'counter = counter + 1 in x86', code: 'ASM',
      q: 'Welcher Befehl schreibt das Ergebnis zurück in den Speicher?', a: ['Zeile 3: mov %eax, 0x8049a1c', 'Zeile 1: mov 0x8049a1c, %eax', 'Zeile 2: add $0x1, %eax', 'Keiner'],
      w: ['Das lädt counter ins Register.', 'Das rechnet nur im Register.', 'Zeile 3 schreibt zurück.'],
      e: 'Zeile 3 kopiert eax **zurück** an die Adresse von counter.' }),
    I({ id: 'f8', t: 't3', s: 3, title: 'Abb. 26.7 · das Problem genau', code: 'ASM',
      q: 'counter = 50. T1 führt Zeile 1 und 2 aus, dann läuft T2 alle drei Zeilen, dann T1 Zeile 3. Welcher Wert steht am Ende in counter?', a: ['51', '52', '50', '102'],
      w: ['Eine Erhöhung geht verloren.', 'Beide haben etwas geschrieben.', 'Unsinn.'],
      e: 'Beide rechnen 50 + 1 = 51 und schreiben **51** – eine Erhöhung ist verloren.' }),
    I({ id: 'f9', t: 't3', s: 3, title: 'Abb. 26.7 · Befehlsadressen', code: 'ASMPC',
      q: 'Wie viele Bytes belegt der mov-Befehl an Adresse 100?', a: ['5', '3', '8', '1'],
      w: ['3 Bytes belegt add.', 'Unsinn.', 'Unsinn.'],
      e: 'Der nächste Befehl beginnt bei 105 → mov belegt **5** Bytes; add von 105 bis 108 belegt 3.' }),
    I({ id: 'f10', t: 't4', s: 2, title: 'Ein gedachter atomarer Befehl', code: 'MADD',
      q: 'Warum würde ein Befehl wie memory-add das Problem lösen?', a: ['Er erledigt das Erhöhen in einem atomaren Schritt', 'Weil er schneller ist', 'Weil er kein Register braucht', 'Er löst es nicht'],
      w: ['Es geht um Atomarität, nicht Tempo.', 'Das ist nicht der Kern.', 'Ein Befehl kann nicht mittendrin unterbrochen werden.'],
      e: 'Ein Befehl läuft **ganz oder gar nicht** – kein Wechsel kann dazwischenkommen.' }),
    I({ id: 'f11', t: 't3', s: 0, title: 'Abb. 26.6 · t1.c', code: 'T1',
      q: 'Was druckt Zeile 31?', a: ['main: begin (counter = 0)', 'main: begin (counter = 20000000)', 'A: begin', 'main: done with both'],
      w: ['Da hat noch kein Thread gezählt.', 'Das druckt mythread.', 'Das kommt erst in Zeile 38.'],
      e: 'counter startet bei 0 (Zeile 6) → **main: begin (counter = 0)**.' }),
    I({ id: 'f12', t: 't2', s: 4, title: 'Abb. 26.2 · t0.c', code: 'T0',
      q: 'Wie viele Threads laufen in t0.c höchstens gleichzeitig?', a: ['3 – main, A und B', '2 – nur A und B', '1', '4'],
      w: ['main ist auch ein Thread.', 'A und B laufen nebenläufig.', 'Es werden nur zwei erzeugt.'],
      e: 'Der Haupt-Thread plus die zwei erzeugten Threads: **3**.' })
  ];

  var SHARED = {
    T0: { code: ['#include <stdio.h>', '#include <assert.h>', '#include <pthread.h>', '#include "common.h"', '#include "common_threads.h"', '', 'void *mythread(void *arg) {', '  printf("%s\\n", (char *) arg);', '  return NULL;', '}', '', 'int', 'main(int argc, char *argv[]) {', '  pthread_t p1, p2;', '  int rc;', '  printf("main: begin\\n");', '  Pthread_create(&p1, NULL, mythread, "A");', '  Pthread_create(&p2, NULL, mythread, "B");', '  // join waits for the threads to finish', '  Pthread_join(p1, NULL);', '  Pthread_join(p2, NULL);', '  printf("main: end\\n");', '  return 0;', '}'],
      lines: ['Bindet printf ein.', 'Bindet assert ein.', 'Bindet die Thread-Bibliothek ein.', 'Hilfsdatei des Buchs.', 'Hilfsdatei mit den Pthread-Wrappern.', 'Leerzeile.', 'Funktion der neuen Threads.', 'Den übergebenen Text drucken.', 'Nichts zurückgeben.', 'Ende von mythread.', 'Leerzeile.', 'Rückgabetyp von main.', 'Hier läuft der Haupt-Thread.', 'Handles für zwei Threads.', 'Variable rc (hier nicht benutzt).', '„main: begin“ drucken.', 'Thread 1 mit dem Text "A" erzeugen.', 'Thread 2 mit dem Text "B" erzeugen.', 'Kommentar: join wartet auf das Ende der Threads.', 'Auf Thread 1 warten.', 'Auf Thread 2 warten.', '„main: end“ drucken.', 'Programm erfolgreich beenden.', 'Ende von main.'],
      tok: Object.assign({ '"%s\\n"': 'Format: einen Text drucken, dann Zeilenumbruch.', '"main: begin\\n"': 'Ausgabetext „main: begin“.', '"main: end\\n"': 'Ausgabetext „main: end“.', '"A"': 'Argument für Thread 1: der Text A.', '"B"': 'Argument für Thread 2: der Text B.', 'NULL@9': 'Kein Rückgabewert.', 'NULL@17': 'Keine besonderen Attribute.', 'NULL@18': 'Keine besonderen Attribute.', 'NULL@20': 'Der Rückgabewert interessiert nicht.', 'NULL@21': 'Der Rückgabewert interessiert nicht.', '0@23': 'Rückgabe 0: Erfolg.', '*@8': 'Stern: Umwandlung in einen Text-Zeiger.', '*@13': 'Stern: argv ist eine Liste von Zeigern.', '// join waits for the threads to finish': 'Buch-Kommentar: join wartet, bis die Threads fertig sind.' }, INC) },
    T1: { code: ['#include <stdio.h>', '#include <pthread.h>', '#include "common.h"', '#include "common_threads.h"', '', 'static volatile int counter = 0;', '', '// mythread()', '//', '// Simply adds 1 to counter repeatedly, in a loop', '// No, this is not how you would add 10,000,000 to', '// a counter, but it shows the problem nicely.', '//', 'void *mythread(void *arg) {', '  printf("%s: begin\\n", (char *) arg);', '  int i;', '  for (i = 0; i < 1e7; i++) {', '    counter = counter + 1;', '  }', '  printf("%s: done\\n", (char *) arg);', '  return NULL;', '}', '', '// main()', '//', '// Just launches two threads (pthread_create)', '// and then waits for them (pthread_join)', '//', 'int main(int argc, char *argv[]) {', '  pthread_t p1, p2;', '  printf("main: begin (counter = %d)\\n", counter);', '  Pthread_create(&p1, NULL, mythread, "A");', '  Pthread_create(&p2, NULL, mythread, "B");', '', '  // join waits for the threads to finish', '  Pthread_join(p1, NULL);', '  Pthread_join(p2, NULL);', '  printf("main: done with both (counter = %d)\\n",', '         counter);', '  return 0;', '}'],
      lines: ['Bindet printf ein.', 'Bindet die Thread-Bibliothek ein.', 'Hilfsdatei des Buchs.', 'Hilfsdatei mit den Pthread-Wrappern.', 'Leerzeile.', 'Gemeinsamer Zähler, startet bei 0.', 'Leerzeile.', 'Kommentar: Funktion mythread.', 'Leerer Kommentar.', 'Kommentar: addiert in einer Schleife immer wieder 1.', 'Kommentar: So würde man nicht 10 Millionen addieren …', 'Kommentar: … aber es zeigt das Problem gut.', 'Leerer Kommentar.', 'Funktion der beiden Threads.', 'Thread-Namen und „begin“ drucken.', 'Schleifenzähler.', '1e7-mal wiederholen.', 'Der kritische Abschnitt: counter erhöhen.', 'Ende der Schleife.', 'Thread-Namen und „done“ drucken.', 'Nichts zurückgeben.', 'Ende von mythread.', 'Leerzeile.', 'Kommentar: Funktion main.', 'Leerer Kommentar.', 'Kommentar: startet zwei Threads …', 'Kommentar: … und wartet auf sie.', 'Leerer Kommentar.', 'Hier läuft der Haupt-Thread.', 'Handles für zwei Threads.', 'Startwert von counter drucken.', 'Thread A erzeugen.', 'Thread B erzeugen.', 'Leerzeile.', 'Kommentar: join wartet auf das Ende der Threads.', 'Auf Thread A warten.', 'Auf Thread B warten.', 'Endwert drucken …', '… mit counter als Wert.', 'Programm erfolgreich beenden.', 'Ende von main.'],
      tok: Object.assign({ '0@6': 'Startwert 0.', '0@17': 'Startwert 0 für den Zähler.', '1@18': 'Jeder Durchlauf addiert 1.', '1@17': 'Teil von 1e7: die Ziffer 1.', 'e7@17': 'Teil von 1e7: mal 10 hoch 7, also 10 000 000.', '0@40': 'Rückgabe 0: Erfolg.', '"%s: begin\\n"': 'Ausgabe: Thread-Name und „begin“.', '"%s: done\\n"': 'Ausgabe: Thread-Name und „done“.', '"main: begin (counter = %d)\\n"': 'Ausgabe mit dem Startwert von counter.', '"main: done with both (counter = %d)\\n"': 'Ausgabe mit dem Endwert von counter.', '"A"': 'Argument für Thread A.', '"B"': 'Argument für Thread B.', 'NULL': 'Standardwerte bzw. kein Rückgabewert.', '*@15': 'Stern: Umwandlung in einen Text-Zeiger.', '*@20': 'Stern: Umwandlung in einen Text-Zeiger.', '*@29': 'Stern: argv ist eine Liste von Zeigern.', '// mythread()': 'Kommentar: Beschreibung von mythread.', '//': 'Leere Kommentarzeile.', '// Simply adds 1 to counter repeatedly, in a loop': 'Buch-Kommentar: addiert in einer Schleife immer wieder 1.', '// No, this is not how you would add 10,000,000 to': 'Buch-Kommentar: So würde man nicht wirklich 10 Millionen addieren …', '// a counter, but it shows the problem nicely.': 'Buch-Kommentar: … aber es zeigt das Problem gut.', '// main()': 'Kommentar: Beschreibung von main.', '// Just launches two threads (pthread_create)': 'Buch-Kommentar: startet nur zwei Threads.', '// and then waits for them (pthread_join)': 'Buch-Kommentar: und wartet dann auf sie.', '// join waits for the threads to finish': 'Buch-Kommentar: join wartet, bis die Threads fertig sind.' }, INC) },
    ASM: { code: ['mov 0x8049a1c, %eax', 'add $0x1, %eax', 'mov %eax, 0x8049a1c'],
      lines: ['counter aus dem Speicher ins Register eax laden.', '1 zu eax addieren.', 'eax zurück in counter schreiben.'], tok: ASMTOK },
    ASMPC: { code: ['100 mov 0x8049a1c, %eax', '105 add $0x1, %eax', '108 mov %eax, 0x8049a1c'],
      lines: ['Befehl an Adresse 100: counter laden.', 'Befehl an Adresse 105: 1 addieren.', 'Befehl an Adresse 108: zurückschreiben.'],
      tok: Object.assign({ '100': 'Adresse des ersten Befehls.', '105': 'Adresse des zweiten Befehls.', '108': 'Adresse des dritten Befehls.' }, ASMTOK) },
    MADD: { code: ['memory-add 0x8049a1c, $0x1'],
      lines: ['Gedachter Befehl: 1 direkt im Speicher addieren, in einem Schritt.'],
      tok: { '-': 'Bindestrich im Befehlsnamen memory-add.', 'add': 'Teil des gedachten Befehls memory-add.', ',': 'Komma: trennt Ziel und Wert.' } }
  };
  FIX.forEach(function (x) { if (typeof x.code === 'string') { var sh = SHARED[x.code]; x.code = sh.code; x.lines = sh.lines; x.tok = Object.assign({}, sh.tok, x.tok || {}); } });

  function intOpts(v, c) { var o = [String(v)]; c.concat([v + 1, v - 1, v + 2]).forEach(function (x) { if (o.length < 4 && x >= 0 && o.indexOf(String(x)) < 0) o.push(String(x)); }); return o; }

  var GEN = [
    { id: 'g1', t: 't3', s: 3, title: 'Race-Spur', f: function (r) {
      var c = u.ri(r, 10, 90), bad = u.ri(r, 0, 1), res = bad ? c + 1 : c + 2;
      var steps = bad ? [['T1', 0], ['T1', 1], ['T2', 0], ['T2', 1], ['T2', 2], ['T1', 2]] : [['T1', 0], ['T1', 1], ['T1', 2], ['T2', 0], ['T2', 1], ['T2', 2]];
      var ins = ['mov 0x8049a1c, %eax', 'add $0x1, %eax', 'mov %eax, 0x8049a1c'], what = ['lädt counter', 'addiert 1 im Register', 'schreibt eax zurück'];
      var code = ['// counter = ' + c].concat(steps.map(function (s) { return s[0] + ': ' + ins[s[1]]; }));
      var lines = ['Kommentar: Startwert von counter.'].concat(steps.map(function (s) { return 'Thread ' + s[0] + ' ' + what[s[1]] + '.'; }));
      var tok = Object.assign({ 'T1': 'Thread 1.', 'T2': 'Thread 2.', ':': 'Doppelpunkt: trennt den Thread vom Befehl.' }, ASMTOK); tok['// counter = ' + c] = 'Kommentar: counter startet bei ' + c + '.'; tok[',']= 'Komma: trennt Quelle und Ziel.';
      return { code: code, lines: lines, tok: tok, q: 'Welchen Wert hat counter am Ende?', a: intOpts(res, [bad ? c + 2 : c + 1, c]), w: ['Schau, ob T2 zwischen Laden und Schreiben von T1 läuft.', 'Jeder Thread hat eigene Registerwerte.', 'Mindestens einmal wird geschrieben.'], e: bad ? 'Beide laden ' + c + ', beide schreiben ' + (c + 1) + ' → **' + res + '** (eine Erhöhung verloren).' : 'Nacheinander: ' + c + ' → ' + (c + 1) + ' → **' + res + '**.' };
    } },
    { id: 'g2', t: 't3', s: 3, title: 'Befehlsadressen', f: function (r) {
      var b = u.ri(r, 10, 60) * 10, k = u.ri(r, 0, 2), A = [b, b + 5, b + 8], nx = b + 13;
      var code = [A[0] + ' mov 0x8049a1c, %eax', A[1] + ' add $0x1, %eax', A[2] + ' mov %eax, 0x8049a1c'];
      var lines = ['Befehl an Adresse ' + A[0] + ' (5 Bytes): counter laden.', 'Befehl an Adresse ' + A[1] + ' (3 Bytes): 1 addieren.', 'Befehl an Adresse ' + A[2] + ' (5 Bytes): zurückschreiben.'];
      var tok = Object.assign({}, ASMTOK); A.forEach(function (a, i) { tok[a] = 'Adresse des ' + ['ersten', 'zweiten', 'dritten'][i] + ' Befehls.'; });
      var after = k === 2 ? nx : A[k + 1];
      return { code: code, lines: lines, tok: tok, q: 'Ein Thread hat den Befehl an Adresse **' + A[k] + '** gerade ausgeführt. Welchen Wert hat sein PC jetzt?', a: intOpts(after, [A[k], A[k] + 1]), w: ['Der PC zeigt auf den nächsten Befehl.', 'mov belegt 5 Bytes, add 3.', 'Addiere die Länge des Befehls.'], e: A[k] + ' + ' + (k === 1 ? 3 : 5) + ' = **' + after + '**.' };
    } },
    { id: 'g3', t: 't3', s: 0, title: 'Erwarteter Zählerstand', f: function (r) {
      var n = u.ri(r, 2, 9) * 1000, th = u.ri(r, 2, 4), names = ['"A"', '"B"', '"C"', '"D"'].slice(0, th), v = n * th;
      var code = ['static volatile int counter = 0;', 'void *mythread(void *arg) {', '  for (int i = 0; i < ' + n + '; i++)', '    counter = counter + 1;', '  return NULL;', '}'].concat(names.map(function (x, j) { return 'Pthread_create(&p' + (j + 1) + ', NULL, mythread, ' + x + ');'; }));
      var lines = ['Gemeinsamer Zähler, startet bei 0.', 'Funktion der Threads.', n + '-mal wiederholen.', 'counter erhöhen – nicht atomar.', 'Nichts zurückgeben.', 'Ende von mythread.'].concat(names.map(function (x, j) { return 'Thread ' + (j + 1) + ' erzeugen.'; }));
      var tok = { '0@1': 'Startwert 0.', '0@3': 'Startwert 0 für den Zähler.', '1@4': 'Jeder Durchlauf addiert 1.', 'NULL@5': 'Kein Rückgabewert.', 'NULL': 'Keine besonderen Attribute.' }; tok[n + '@3'] = 'So oft läuft die Schleife.'; names.forEach(function (x, j) { tok[x] = 'Argument für Thread ' + (j + 1) + '.'; tok['p' + (j + 1)] = 'Handle von Thread ' + (j + 1) + '.'; tok[(j + 1) + '@' + (7 + j)] = 'Nummer im Handle-Namen.'; });
      return { code: code, lines: lines, tok: tok, q: 'Welcher Endwert von counter wäre **ohne** Race Condition korrekt?', a: intOpts(v, [n, n * (th - 1)]), w: ['Alle ' + th + ' Threads zählen.', 'Jeder Thread läuft die ganze Schleife.', 'Rechne Threads mal Durchläufe.'], e: th + ' Threads × ' + n + ' = **' + v + '** (mit Race oft weniger).' };
    } }
  ];

  OSTEP.codeq = OSTEP.codeq || {};
  OSTEP.codeq[26] = { fix: FIX, gen: GEN };
})();
