/* Kapitel 14 – Code-Test: Speicher-API-Code aus dem Buch (Stack, malloc, sizeof, Strings) + erzeugte Varianten.
   Format wie k31-code.js: code, lines (je Zeile ein kurzer Satz), tok („wort@zeile“ hat Vorrang), q, a (a[0] richtig), w, e, t/s. */
(function () {
  var u = OSTEP.u;
  OSTEP.codeDict = OSTEP.codeDict || {};
  OSTEP.codeDict[14] = {
    'void': 'Bedeutet „kein Wert“; void * ist ein Zeiger auf beliebige Daten.',
    'int': 'C-Datentyp für ganze Zahlen (hier 4 Bytes).',
    'double': 'C-Datentyp für Gleitkommazahlen.',
    'char': 'C-Datentyp für Zeichen; char * ist ein Text.',
    'sizeof': 'Liefert die Größe eines Typs oder einer Variable in Bytes – zur Übersetzungszeit.',
    'size_t': 'Typ für Größenangaben in Bytes.',
    'NULL': 'Leerer Zeiger.',
    '#include': 'Bindet eine Header-Datei mit Deklarationen ein.',
    'func': 'Eine Beispielfunktion.',
    'x': 'Variable bzw. Zeiger im Beispiel.',
    'd': 'Zeiger auf eine Gleitkommazahl auf dem Heap.',
    'malloc': 'Reserviert size Bytes auf dem Heap und liefert einen Zeiger darauf (oder NULL).',
    'free': 'Gibt Speicher frei, den malloc geliefert hat.',
    'size': 'Gewünschte Größe in Bytes.',
    'printf': 'Gibt Text auf dem Bildschirm aus.',
    'src': 'Quelltext, der kopiert wird.',
    'dst': 'Ziel, in das kopiert wird.',
    'strcpy': 'Kopiert einen Text samt Endezeichen von src nach dst.',
    'strlen': 'Liefert die Länge eines Textes – ohne das Endezeichen.',
    'p': 'Zeiger auf den reservierten Speicher.',
    'q': 'Ein zweiter Zeiger.',
    'n': 'Eine ganze Zahl.'
  };

  var I = function (o) { return o; };
  var FIX = [
    I({ id: 'f1', t: 't1', s: 0, title: 'Speicher auf dem Stack', code: 'STACK',
      q: 'Was passiert mit x, wenn func zurückkehrt?', a: ['Der Speicher wird automatisch freigegeben', 'x bleibt für immer erhalten', 'x wandert auf den Heap', 'Man muss free(x) aufrufen'],
      w: ['Stack-Speicher lebt nur so lange wie der Aufruf.', 'Er bleibt auf dem Stack und verschwindet.', 'free ist nur für malloc-Speicher.'],
      e: 'x liegt auf dem **Stack**; Anlegen und Freigeben macht der Compiler automatisch.' }),
    I({ id: 'f2', t: 't1', s: 1, title: 'Speicher auf dem Heap', code: 'HEAP',
      q: 'Wo liegen hier der Zeiger x und der int, auf den er zeigt?', a: ['x auf dem Stack, der int auf dem Heap', 'Beide auf dem Stack', 'Beide auf dem Heap', 'x auf dem Heap, der int auf dem Stack'],
      w: ['malloc holt Speicher vom Heap.', 'x ist eine lokale Variable.', 'Umgekehrt.'],
      e: 'Die lokale Variable x liegt auf dem **Stack**, malloc liefert Speicher auf dem **Heap**.' }),
    I({ id: 'f3', t: 't1', s: 2, title: 'Die Signatur von malloc', code: 'SIG',
      q: 'Was liefert malloc, wenn es keinen Speicher bekommt?', a: ['NULL', '0 Bytes Speicher', 'Einen Zeiger auf den Stack', 'Es wartet, bis Speicher frei ist'],
      w: ['Es liefert einen Zeiger, keine Größe.', 'malloc arbeitet nur mit dem Heap.', 'malloc wartet nicht.'],
      e: 'Bei Erfolg einen **void *** auf den neuen Speicher, bei Misserfolg **NULL**.' }),
    I({ id: 'f4', t: 't1', s: 2, title: 'sizeof auf einen Zeiger', code: 'SZP',
      q: 'Was druckt Zeile 2 auf einer 64-Bit-Maschine?', a: ['8', '40', '10', '4'],
      w: ['sizeof sieht nur den Zeiger, nicht die 10 ints.', 'Das ist die Zahl der Elemente.', '4 wäre es auf 32-Bit.'],
      e: 'sizeof(x) misst den **Zeiger** – 4 Bytes auf 32-Bit, **8** auf 64-Bit.' }),
    I({ id: 'f5', t: 't1', s: 2, title: 'sizeof auf ein Array', code: 'SZA',
      q: 'Was druckt Zeile 2?', a: ['40', '8', '10', '4'],
      w: ['Das wäre ein Zeiger auf 64-Bit.', 'Das ist die Zahl der Elemente.', 'Das ist ein einzelner int.'],
      e: 'Hier kennt der Compiler das Array: 10 × 4 Bytes = **40**.' }),
    I({ id: 'f6', t: 't1', s: 2, title: 'malloc mit Typumwandlung', code: 'DBL',
      q: 'Wozu dient (double *) vor malloc?', a: ['Es wandelt den void * in einen double-Zeiger um – vor allem zur Klarheit', 'Es reserviert doppelt so viel Speicher', 'Es setzt den Wert auf 0', 'Ohne geht es nicht'],
      w: ['Die Größe bestimmt sizeof(double).', 'malloc initialisiert nicht.', 'Laut Buch ist der Cast nicht nötig.'],
      e: 'Der **Cast** sagt Compiler und Lesern: Das ist ein double-Zeiger – nötig ist er nicht.' }),
    I({ id: 'f7', t: 't2', s: 0, title: 'Speicher vergessen', code: 'NOALLOC',
      q: 'Was passiert in Zeile 3?', a: ['dst zeigt auf keinen reservierten Speicher – vermutlich Segfault', 'Der Text wird korrekt kopiert', 'strcpy reserviert selbst Speicher', 'src wird gelöscht'],
      w: ['dst wurde nie reserviert.', 'strcpy reserviert nichts.', 'src bleibt unverändert.'],
      e: 'dst ist nicht initialisiert – laut Kommentar: **segfault and die**.' }),
    I({ id: 'f8', t: 't2', s: 0, title: 'Richtig reservieren', code: 'OK',
      q: 'Warum steht in Zeile 2 strlen(src) + 1?', a: ['Für das Endezeichen des Textes', 'Für den Zeiger dst', 'Damit noch ein Buchstabe passt', 'Weil malloc immer ein Byte mehr braucht'],
      w: ['Der Zeiger liegt woanders.', 'Es ist genau ein Byte für das Ende.', 'malloc braucht das nicht.'],
      e: 'strlen zählt das **Endezeichen** nicht mit – strcpy kopiert es aber.' }),
    I({ id: 'f9', t: 't2', s: 1, title: 'Fast genug Speicher', code: 'SMALL',
      q: 'Was ist an Zeile 2 falsch?', a: ['Ein Byte zu wenig – strcpy schreibt über das Ende hinaus', 'Nichts', 'Es wird zu viel Speicher reserviert', 'src ist zu lang'],
      w: ['Der Kommentar sagt: too small!', 'Es ist zu wenig.', 'Die Länge von src ist egal.'],
      e: 'Ein **Buffer Overflow**: Das Endezeichen passt nicht mehr – das Programm läuft oft trotzdem, ist aber falsch.' }),
    I({ id: 'f10', t: 't1', s: 3, title: 'Speicher freigeben', code: 'FREE',
      q: 'Woher weiß free in Zeile 2, wie viel Speicher freizugeben ist?', a: ['Die Speicherbibliothek merkt sich die Größe selbst', 'Aus x', 'Gar nicht – es gibt nur 1 Byte frei', 'Man muss die Größe übergeben'],
      w: ['x ist nur der Zeiger.', 'Es gibt den ganzen Block frei.', 'free bekommt nur den Zeiger.'],
      e: 'free bekommt nur den Zeiger; die **Bibliothek** kennt die Größe des Blocks.' })
  ];

  var SHARED = {
    STACK: { code: ['void func() {', '  int x; // declares an integer on the stack', '  ...', '}'],
      lines: ['Eine Funktion.', 'x wird auf dem Stack angelegt.', 'Weiterer Code.', 'Beim Rücksprung wird x automatisch freigegeben.'],
      tok: { '// declares an integer on the stack': 'Buch-Kommentar: legt einen int auf dem Stack an.', '...': 'Auslassung: weiterer Code der Funktion.' } },
    HEAP: { code: ['void func() {', '  int *x = (int *) malloc(sizeof(int));', '  ...', '}'],
      lines: ['Eine Funktion.', 'Speicher für einen int auf dem Heap holen; x zeigt darauf.', 'Weiterer Code.', 'x verschwindet, der Heap-Speicher nicht.'],
      tok: { '*': 'Stern: x ist ein Zeiger auf int.', '...': 'Auslassung: weiterer Code der Funktion.' } },
    SIG: { code: ['#include <stdlib.h>', '...', 'void *malloc(size_t size);'],
      lines: ['Bindet die Deklaration von malloc ein.', 'Weiterer Code.', 'malloc bekommt eine Größe und liefert einen void-Zeiger.'],
      tok: { '<': 'Spitze Klammer: Header aus dem System-Verzeichnis.', 'stdlib': 'Header der Standardbibliothek.', '.': 'Punkt im Dateinamen.', 'h': 'Endung .h steht für Header-Datei.', '>': 'Ende des Header-Namens.', '*': 'Stern: Rückgabe ist ein Zeiger.', '...': 'Auslassung: weiterer Code.' } },
    SZP: { code: ['int *x = malloc(10 * sizeof(int));', 'printf("%d\\n", sizeof(x));'],
      lines: ['Platz für 10 ints holen; x zeigt darauf.', 'Größe von x drucken – x ist aber nur ein Zeiger.'],
      tok: { '*@1': 'Stern links: Zeiger; Stern rechts: mal.', '10': 'Zehn Elemente.', '"%d\\n"': 'Format: eine ganze Zahl, dann Zeilenumbruch.' } },
    SZA: { code: ['int x[10];', 'printf("%d\\n", sizeof(x));'],
      lines: ['Ein Array mit 10 ints.', 'Größe des ganzen Arrays drucken.'],
      tok: { '10': 'Zehn Elemente.', '"%d\\n"': 'Format: eine ganze Zahl, dann Zeilenumbruch.' } },
    DBL: { code: ['double *d = (double *) malloc(sizeof(double));'],
      lines: ['Platz für eine Gleitkommazahl holen und als double-Zeiger behandeln.'],
      tok: { '*': 'Stern: Zeiger auf double.' } },
    NOALLOC: { code: ['char *src = "hello";', 'char *dst; // oops! unallocated', 'strcpy(dst, src); // segfault and die'],
      lines: ['Der Quelltext hello.', 'Ein Zeiger ohne reservierten Speicher.', 'Kopieren an eine unbekannte Stelle.'],
      tok: { '*': 'Stern: Text-Zeiger.', '"hello"': 'Der Text hello (5 Zeichen).', '// oops! unallocated': 'Buch-Kommentar: Hoppla, nicht reserviert!', '// segfault and die': 'Buch-Kommentar: Segfault, Programm stirbt.' } },
    OK: { code: ['char *src = "hello";', 'char *dst = (char *) malloc(strlen(src) + 1);', 'strcpy(dst, src); // work properly'],
      lines: ['Der Quelltext hello.', 'Genau genug Platz holen: Länge plus Endezeichen.', 'Kopieren klappt.'],
      tok: { '*': 'Stern: Text-Zeiger.', '"hello"': 'Der Text hello (5 Zeichen).', '1': 'Ein Byte für das Endezeichen.', '// work properly': 'Buch-Kommentar: funktioniert richtig.' } },
    SMALL: { code: ['char *src = "hello";', 'char *dst = (char *) malloc(strlen(src)); // too small!', 'strcpy(dst, src); // work properly'],
      lines: ['Der Quelltext hello.', 'Nur 5 Bytes holen – das Endezeichen fehlt.', 'Kopiert 6 Bytes in 5 – läuft oft scheinbar korrekt.'],
      tok: { '*': 'Stern: Text-Zeiger.', '"hello"': 'Der Text hello (5 Zeichen).', '// too small!': 'Buch-Kommentar: zu klein!', '// work properly': 'Buch-Kommentar: funktioniert scheinbar richtig.' } },
    FREE: { code: ['int *x = malloc(10 * sizeof(int));', 'free(x);'],
      lines: ['Platz für 10 ints holen.', 'Den ganzen Block wieder freigeben.'],
      tok: { '*@1': 'Stern links: Zeiger; Stern rechts: mal.', '10': 'Zehn Elemente.' } }
  };
  FIX.forEach(function (x) { if (typeof x.code === 'string') { var sh = SHARED[x.code]; x.code = sh.code; x.lines = sh.lines; x.tok = Object.assign({}, sh.tok, x.tok || {}); } });

  function intOpts(v, c) { var o = [String(v)]; c.concat([v + 1, v - 1, v * 2, v + 4]).forEach(function (x) { if (o.length < 4 && x > 0 && o.indexOf(String(x)) < 0) o.push(String(x)); }); return o; }

  var GEN = [
    { id: 'g1', t: 't1', s: 2, title: 'Bytes für ein int-Array', f: function (r) {
      var n = u.ri(r, 2, 50), v = n * 4;
      var code = ['int *x = malloc(' + n + ' * sizeof(int)); // int = 4 Bytes'];
      var lines = ['Platz für ' + n + ' ints holen.'];
      var tok = { '*': 'Stern links: Zeiger; Stern rechts: mal.', '// int = 4 Bytes': 'Kommentar: Ein int belegt hier 4 Bytes.' }; tok[n] = 'Zahl der Elemente.';
      return { code: code, lines: lines, tok: tok, q: 'Wie viele Bytes reserviert malloc?', a: intOpts(v, [n, 8]), w: ['Jedes Element belegt 4 Bytes.', 'Gefragt sind Bytes, nicht Elemente.', 'Rechne n × 4.'], e: n + ' × 4 = **' + v + '** Bytes.' };
    } },
    { id: 'g2', t: 't2', s: 0, title: 'Platz für einen Text', f: function (r) {
      var W = ['hello', 'os', 'paging', 'thread', 'malloc', 'heap', 'stack', 'pointer'], w = u.pick(r, W), v = w.length + 1;
      var code = ['char *src = "' + w + '";', 'char *dst = (char *) malloc(N);', 'strcpy(dst, src);'];
      var lines = ['Der Quelltext ' + w + '.', 'N Bytes für die Kopie holen.', 'Kopieren samt Endezeichen.'];
      var tok = { '*': 'Stern: Text-Zeiger.', 'N': 'Die gesuchte Größe in Bytes.' }; tok['"' + w + '"'] = 'Der Text ' + w + ' (' + w.length + ' Zeichen).';
      return { code: code, lines: lines, tok: tok, q: 'Wie groß muss **N** mindestens sein?', a: intOpts(v, [w.length]), w: ['Das Endezeichen braucht ein Byte.', 'strcpy kopiert auch das Endezeichen.', 'Rechne strlen + 1.'], e: 'strlen = ' + w.length + ', plus 1 für das Endezeichen = **' + v + '**.' };
    } },
    { id: 'g3', t: 't1', s: 2, title: 'sizeof: Array oder Zeiger?', f: function (r) {
      var n = u.ri(r, 2, 30), arr = u.ri(r, 0, 1), b64 = u.ri(r, 0, 1), v = arr ? 4 * n : (b64 ? 8 : 4);
      var code = [arr ? 'int x[' + n + '];' : 'int *x = malloc(' + n + ' * sizeof(int));', 'printf("%d\\n", sizeof(x)); // ' + (b64 ? '64' : '32') + '-Bit-Maschine'];
      var lines = [arr ? 'Ein Array mit ' + n + ' ints (je 4 Bytes).' : 'Platz für ' + n + ' ints holen; x ist ein Zeiger.', 'Größe von x drucken.'];
      var tok = { '"%d\\n"': 'Format: eine ganze Zahl, dann Zeilenumbruch.', '*@1': 'Stern links: Zeiger; Stern rechts: mal.' }; tok[n + '@1'] = 'Zahl der Elemente.'; tok['// ' + (b64 ? '64' : '32') + '-Bit-Maschine'] = 'Kommentar: Zeiger sind hier ' + (b64 ? 8 : 4) + ' Bytes groß.';
      return { code: code, lines: lines, tok: tok, q: 'Was druckt Zeile 2?', a: intOpts(v, arr ? [n, b64 ? 8 : 4] : [4 * n, n]), w: [arr ? 'Beim Array kennt der Compiler die Größe.' : 'sizeof sieht nur den Zeiger.', 'Ein int hat 4 Bytes.', 'Gefragt sind Bytes.'], e: arr ? n + ' × 4 = **' + v + '** Bytes.' : 'Nur die Zeigergröße: **' + v + '** Bytes.' };
    } },
    { id: 'g4', t: 't2', s: 1, title: 'Welcher Speicherfehler?', f: function (r) {
      var C = [[['int *p = malloc(sizeof(int));', 'free(p);', 'free(p);'], ['Speicher holen.', 'Freigeben.', 'Noch einmal freigeben.'], 'Double Free', 3],
        [['int *p = malloc(sizeof(int));', 'free(p);', '*p = 5;'], ['Speicher holen.', 'Freigeben.', 'Danach noch hineinschreiben.'], 'Dangling Pointer', 3],
        [['int *p = malloc(sizeof(int));', 'printf("%d\\n", *p);'], ['Speicher holen, aber nichts hineinschreiben.', 'Den unbekannten Inhalt lesen.'], 'Uninitialized Read', 1],
        [['int n;', 'free(&n);'], ['Eine Variable auf dem Stack.', 'Ihre Adresse an free geben.'], 'Invalid Free', 3],
        [['int *p = malloc(sizeof(int));', 'p = NULL;'], ['Speicher holen.', 'Den einzigen Zeiger überschreiben – der Block ist unerreichbar.'], 'Memory Leak', 2]];
      var c = u.pick(r, C), tok = { '*': 'Stern: Zeiger bzw. Inhalt des Zeigers.', '5': 'Ein beliebiger Wert.', '"%d\\n"': 'Format: eine ganze Zahl, dann Zeilenumbruch.', '&': 'Adressoperator: Adresse der Stack-Variable n.' };
      var opts = [c[2]]; ['Double Free', 'Dangling Pointer', 'Memory Leak', 'Uninitialized Read', 'Invalid Free'].forEach(function (o) { if (opts.length < 4 && opts.indexOf(o) < 0) opts.push(o); });
      return { code: c[0], lines: c[1], tok: tok, q: 'Welcher Speicherfehler aus dem Buch ist das?', a: opts, w: ['Schau, was mit dem Zeiger nach free passiert.', 'Achte darauf, ob der Speicher je beschrieben oder freigegeben wird.', 'Vergleiche mit den Fehlerarten in Abschnitt 14.4.'], e: 'Das ist ein **' + c[2] + '**.', s: c[3] };
    } },
    { id: 'g5', t: 't1', s: 0, title: 'Stack oder Heap?', f: function (r) {
      var heap = u.ri(r, 0, 1), name = u.pick(r, ['a', 'b', 'v', 'y']);
      var code = ['void func() {', heap ? '  int *' + name + ' = (int *) malloc(sizeof(int));' : '  int ' + name + ';', '}'];
      var lines = ['Eine Funktion.', heap ? 'Speicher auf dem Heap holen; ' + name + ' zeigt darauf.' : name + ' wird auf dem Stack angelegt.', 'Ende der Funktion.'];
      var tok = { '*': 'Stern: Zeiger auf int.' }; tok[name] = heap ? 'Zeiger auf den Heap-Speicher.' : 'Lokale Variable.';
      return { code: code, lines: lines, tok: tok, q: heap ? 'Muss der Speicher, auf den ' + name + ' zeigt, mit free freigegeben werden?' : 'Muss ' + name + ' mit free freigegeben werden?', a: heap ? ['Ja, sonst entsteht ein Memory Leak', 'Nein, das passiert automatisch', 'Nein, der Compiler macht das', 'Nur auf 64-Bit'] : ['Nein, der Stack-Speicher wird automatisch freigegeben', 'Ja, mit free(&' + name + ')', 'Ja, sonst Memory Leak', 'Nur auf 64-Bit'], w: [heap ? 'Heap-Speicher bleibt bis free.' : 'free ist nur für malloc-Speicher.', 'Der Unterschied liegt bei Stack und Heap.', 'Die Bitbreite spielt keine Rolle.'], e: heap ? 'malloc-Speicher liegt auf dem **Heap** – free ist Aufgabe des Programmierers.' : name + ' liegt auf dem **Stack** und verschwindet beim Rücksprung automatisch.' };
    } }
  ];

  OSTEP.codeq = OSTEP.codeq || {};
  OSTEP.codeq[14] = { fix: FIX, gen: GEN };
})();
