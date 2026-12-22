/* Kapitel 13 – Code-Test: va.c aus dem Buch (Lage von Code, Heap und Stack) + erzeugte Varianten.
   Format wie k31-code.js: code, lines (je Zeile ein kurzer Satz), tok („wort@zeile“ hat Vorrang), q, a (a[0] richtig), w, e, t/s. */
(function () {
  var u = OSTEP.u;
  OSTEP.codeDict = OSTEP.codeDict || {};
  OSTEP.codeDict[13] = {
    'int': 'C-Datentyp für ganze Zahlen.',
    'char': 'C-Datentyp für Zeichen; char * ist ein Text.',
    'return': 'Beendet die Funktion und gibt den Wert dahinter zurück.',
    '#include': 'Bindet eine Header-Datei mit Deklarationen ein.',
    'main': 'Die Funktion main – ihr Name steht für ihre Adresse im Code.',
    'argc': 'Anzahl der Kommandozeilen-Argumente.',
    'argv': 'Liste der Kommandozeilen-Argumente.',
    'printf': 'Gibt Text auf dem Bildschirm aus; %p druckt eine Adresse.',
    'malloc': 'Reserviert Speicher auf dem Heap und liefert seine Adresse.',
    'x': 'Lokale Variable auf dem Stack.',
    'location': 'Ausgabe: „location“ heißt Ort.',
    'of': 'Ausgabe: „of“ heißt von.',
    'code': 'Ausgabe: „code“ heißt Programmcode.',
    'heap': 'Ausgabe: „heap“ heißt Heap.',
    'stack': 'Ausgabe: „stack“ heißt Stack.',
    ':': 'Doppelpunkt vor der Adresse.'
  };

  var I = function (o) { return o; };
  var INC = { '<': 'Spitze Klammer: Header aus dem System-Verzeichnis.', '.': 'Punkt im Dateinamen.', 'h': 'Endung .h steht für Header-Datei.', '>': 'Ende des Header-Namens.', 'stdio': 'Header für printf.', 'stdlib': 'Header für malloc.' };
  var VA = ['#include <stdio.h>', '#include <stdlib.h>', 'int main(int argc, char *argv[]) {', '  printf("location of code : %p\\n", main);', '  printf("location of heap : %p\\n", malloc(100e6));', '  int x = 3;', '  printf("location of stack: %p\\n", &x);', '  return x;', '}'];
  var VAL = ['Bindet printf ein.', 'Bindet malloc ein.', 'Hier startet das Programm.', 'Adresse der Funktion main drucken – dort liegt Code.', '100 Millionen Bytes auf dem Heap holen und die Adresse drucken.', 'Eine lokale Variable x auf dem Stack.', 'Adresse von x drucken – sie liegt auf dem Stack.', 'x zurückgeben.', 'Ende von main.'];
  var VAT = Object.assign({ '"location of code : %p\\n"': 'Ausgabetext mit der Adresse des Codes.', '"location of heap : %p\\n"': 'Ausgabetext mit der Adresse auf dem Heap.', '"location of stack: %p\\n"': 'Ausgabetext mit der Adresse auf dem Stack.', '100': 'Teil von 100e6: die Zahl 100.', 'e6': 'Teil von 100e6: mal 10 hoch 6, also 100 Millionen.', '3': 'Startwert von x.', '&': 'Adressoperator: die Adresse von x.', '*': 'Stern: argv ist eine Liste von Zeigern.' }, INC);
  var OUT = ['location of code : 0x1095afe50', 'location of heap : 0x1096008c0', 'location of stack: 0x7fff691aea64'];
  var OUTL = ['Der Code liegt ganz unten im Adressraum.', 'Der Heap folgt kurz danach.', 'Der Stack liegt am anderen Ende.'];
  var OUTT = { '0x1095afe50': 'Virtuelle Adresse von main.', '0x1096008c0': 'Virtuelle Adresse des Heap-Speichers.', '0x7fff691aea64': 'Virtuelle Adresse von x auf dem Stack.' };
  var FIX = [
    I({ id: 'f1', t: 't2', s: 3, title: 'va.c · wo liegt was?', code: 'VA',
      q: 'Was druckt Zeile 4?', a: ['Die Adresse des Codes (der Funktion main)', 'Den Wert von x', 'Die Größe des Heaps', 'Den Programmnamen'],
      w: ['x kommt erst in Zeile 6.', 'Gedruckt wird eine Adresse.', 'Der Name wird nicht gedruckt.'],
      e: 'main steht für die **Adresse der Funktion** – dort liegt der Code.' }),
    I({ id: 'f2', t: 't2', s: 3, title: 'va.c · wo liegt was?', code: 'VA',
      q: 'Wo liegt die Variable x aus Zeile 6?', a: ['Auf dem Stack', 'Auf dem Heap', 'Im Code', 'Auf der Festplatte'],
      w: ['Heap-Speicher kommt von malloc.', 'Code sind die Befehle.', 'Unsinn.'],
      e: 'x ist eine **lokale Variable** – sie liegt auf dem Stack.' }),
    I({ id: 'f3', t: 't2', s: 3, title: 'va.c · wo liegt was?', code: 'VA',
      q: 'Wie viel Speicher holt Zeile 5?', a: ['100 Millionen Bytes', '100 Bytes', '6 Bytes', '100 Megabit'],
      w: ['100e6 heißt 100 × 10^6.', 'e6 ist kein Byte-Wert.', 'malloc zählt in Bytes.'],
      e: '100e6 = 100 × 10^6 = **100 000 000** Bytes.' }),
    I({ id: 'f4', t: 't2', s: 3, title: 'va.c · die Ausgabe', code: 'OUT',
      q: 'Welcher Bereich liegt laut Ausgabe an den höchsten Adressen?', a: ['Der Stack', 'Der Code', 'Der Heap', 'Alle gleich'],
      w: ['Der Code liegt ganz unten.', 'Der Heap liegt knapp über dem Code.', 'Die Adressen unterscheiden sich stark.'],
      e: '0x7fff… ist viel größer: Der **Stack** liegt am anderen Ende des Adressraums.' }),
    I({ id: 'f5', t: 't2', s: 3, title: 'va.c · die Ausgabe', code: 'OUT',
      q: 'Sind die gedruckten Adressen physische Adressen?', a: ['Nein, alle sind virtuell', 'Ja, alle', 'Nur die des Stacks', 'Nur die des Codes'],
      w: ['Ein Programm sieht nie physische Adressen.', 'Auch die des Stacks ist virtuell.', 'Auch die des Codes ist virtuell.'],
      e: 'Jede Adresse, die ein Programm sieht, ist **virtuell** und wird von OS und Hardware übersetzt.' }),
    I({ id: 'f6', t: 't2', s: 1, title: 'va.c · die Ausgabe', code: 'OUT',
      q: 'In welcher Reihenfolge liegen die Bereiche von unten nach oben?', a: ['Code, Heap, Stack', 'Stack, Heap, Code', 'Heap, Code, Stack', 'Code, Stack, Heap'],
      w: ['Umgekehrt.', 'Der Code liegt unter dem Heap.', 'Der Stack liegt ganz oben.'],
      e: 'Die Adressen steigen: **Code → Heap → Stack** – wie im Adressraum aus dem Kapitel.' })
  ];
  var SHARED = { VA: { code: VA, lines: VAL, tok: VAT }, OUT: { code: OUT, lines: OUTL, tok: OUTT } };
  FIX.forEach(function (x) { if (typeof x.code === 'string') { var sh = SHARED[x.code]; x.code = sh.code; x.lines = sh.lines; x.tok = Object.assign({}, sh.tok, x.tok || {}); } });

  var GEN = [
    { id: 'g1', t: 't2', s: 1, title: 'Code, Heap oder Stack?', f: function (r) {
      var C = [['int y = 7;', 'Auf dem Stack', 'Lokale Variable y.'], ['int *p = malloc(16);', 'Auf dem Heap', 'Speicher von malloc; p selbst liegt auf dem Stack.'], ['printf("%p\\n", main);', 'Im Code', 'Die Adresse der Funktion main.']], c = u.pick(r, C);
      var code = ['int main(int argc, char *argv[]) {', '  ' + c[0], '}'];
      var lines = ['Hier startet das Programm.', c[2], 'Ende von main.'];
      var tok = { '*': 'Stern: Zeiger.', 'y': 'Lokale Variable.', '7': 'Startwert von y.', 'p': 'Zeiger auf den Heap-Speicher.', '16': 'Zahl der Bytes.', '"%p\\n"': 'Format: eine Adresse drucken.' };
      var q = c[1] === 'Auf dem Heap' ? 'Wo liegt der Speicher, auf den p zeigt?' : c[1] === 'Im Code' ? 'Wo liegt das, dessen Adresse gedruckt wird?' : 'Wo liegt y?';
      var opts = [c[1]]; ['Auf dem Stack', 'Auf dem Heap', 'Im Code', 'Auf der Festplatte'].forEach(function (o) { if (opts.indexOf(o) < 0) opts.push(o); });
      return { code: code, lines: lines, tok: tok, q: q, a: opts, w: ['Lokale Variablen liegen auf dem Stack.', 'malloc-Speicher liegt auf dem Heap.', 'Funktionen liegen im Code.'], e: '→ **' + c[1] + '**.' };
    } },
    { id: 'g2', t: 't2', s: 3, title: 'Gleiche Adresse, zwei Prozesse', f: function (r) {
      var a = '0x' + (u.ri(r, 0x200000, 0x2fffff)).toString(16), p1 = u.ri(r, 1000, 9000), p2 = p1 + 1;
      var code = ['(' + p1 + ') location of stack: ' + a, '(' + p2 + ') location of stack: ' + a];
      var lines = ['Prozess ' + p1 + ' druckt die Adresse von x.', 'Prozess ' + p2 + ' druckt dieselbe Adresse.'];
      var tok = { '(': 'Klammer um die PID.', ')': 'Ende der PID.' }; tok[p1] = 'PID des ersten Prozesses.'; tok[p2] = 'PID des zweiten Prozesses.'; tok[a] = 'Die virtuelle Adresse von x.';
      return { code: code, lines: lines, tok: tok, q: 'Teilen sich die beiden Prozesse diese Variable?', a: ['Nein – gleiche virtuelle Adresse, verschiedene physische Orte', 'Ja, sie teilen sich den Speicher', 'Ja, aber nur lesend', 'Das ist ein Fehler'], w: ['Jeder Prozess hat seinen eigenen Adressraum.', 'Es gibt keine Freigabe.', 'Das ist der Normalfall.'], e: 'Jeder Prozess hat einen **eigenen virtuellen Adressraum**; das OS bildet ihn unterschiedlich ab.' };
    } },
    { id: 'g3', t: 't2', s: 1, title: 'Wie viel Speicher?', f: function (r) {
      var k = u.ri(r, 1, 9), e = u.pick(r, [3, 6]), v = k * Math.pow(10, e), txt = e === 3 ? k + ' Tausend' : k + ' Millionen';
      var code = ['printf("location of heap : %p\\n", malloc(' + k + 'e' + e + '));'];
      var lines = ['Speicher auf dem Heap holen und die Adresse drucken.'];
      var tok = { '"location of heap : %p\\n"': 'Ausgabetext mit der Adresse auf dem Heap.' }; tok[k] = 'Teil der Zahl: die Ziffer ' + k + '.'; tok['e' + e] = 'Teil der Zahl: mal 10 hoch ' + e + '.';
      var opts = [txt + ' Bytes', k + ' Bytes', (k * 10) + ' Bytes', (e === 3 ? k + ' Millionen' : k + ' Tausend') + ' Bytes'];
      return { code: code, lines: lines, tok: tok, q: 'Wie viele Bytes holt malloc hier?', a: opts, w: ['e' + e + ' heißt mal 10 hoch ' + e + '.', 'Das e ist kein Buchstabe der Größe.', 'Prüfe den Exponenten.'], e: k + 'e' + e + ' = ' + k + ' × 10^' + e + ' = **' + v + '** Bytes.' };
    } },
    { id: 'g4', t: 't2', s: 3, title: 'Adressen vergleichen', f: function (r) {
      var code = u.ri(r, 0x100000, 0x1fffff), heap = code + u.ri(r, 0x10000, 0x80000), stack = 0x7fff0000 + u.ri(r, 0, 0xffff);
      var A = [['code', code], ['heap', heap], ['stack', stack]].sort(function () { return r() - 0.5; });
      var lines = A.map(function (x) { return 'Adresse des Bereichs ' + x[0] + '.'; });
      var tok = {}; A.forEach(function (x) { tok['0x' + x[1].toString(16)] = 'Virtuelle Adresse von ' + x[0] + '.'; });
      var codeL = A.map(function (x) { return 'location of ' + x[0] + (x[0] === 'stack' ? ': ' : ' : ') + '0x' + x[1].toString(16); });
      return { code: codeL, lines: lines, tok: tok, q: 'Welcher Bereich hat die **kleinste** Adresse?', a: ['code', 'heap', 'stack', 'alle gleich'], w: ['Der Heap liegt über dem Code.', 'Der Stack liegt ganz oben.', 'Die Adressen sind verschieden.'], e: 'Der **Code** liegt ganz unten im Adressraum.' };
    } }
  ];

  OSTEP.codeq = OSTEP.codeq || {};
  OSTEP.codeq[13] = { fix: FIX, gen: GEN };
})();
