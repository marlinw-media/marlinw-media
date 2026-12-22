/* Kapitel 15 – Code-Test: x = x + 3 und seine x86-Befehle, Base-and-Bounds-Übersetzung (Abb. 15.1, Beispieltabelle) + erzeugte Varianten.
   Format wie k31-code.js: code, lines (je Zeile ein kurzer Satz), tok („wort@zeile“ hat Vorrang), q, a (a[0] richtig), w, e, t/s. */
(function () {
  var u = OSTEP.u;
  OSTEP.codeDict = OSTEP.codeDict || {};
  OSTEP.codeDict[15] = {
    'void': 'Bedeutet „kein Wert“: Die Funktion gibt nichts zurück.',
    'int': 'C-Datentyp für ganze Zahlen.',
    'if': 'Führt den nächsten Befehl nur aus, wenn die Bedingung wahr ist.',
    'else': 'Sonst-Zweig: läuft, wenn die Bedingung falsch ist.',
    'func': 'Die Beispielfunktion aus dem Buch.',
    'x': 'Lokale Variable x.',
    'movl': 'x86-Befehl: kopiert einen 4-Byte-Wert.',
    'addl': 'x86-Befehl: addiert einen 4-Byte-Wert.',
    'eax': 'Register eax: Zwischenspeicher in der CPU.',
    'ebx': 'Register ebx: hier die Adresse von x.',
    '$': 'Dollarzeichen: Danach folgt ein fester Wert.',
    'physical': 'Englisch „physical“: physisch.',
    'virtual': 'Englisch „virtual“: virtuell.',
    'address': 'Englisch „address“: Adresse.',
    'base': 'Base-Register: wo der Adressraum im physischen Speicher beginnt.',
    'bounds': 'Bounds-Register: Größe des Adressraums.',
    'raise': 'Englisch „raise“: auslösen.',
    'exception': 'Englisch „exception“: Ausnahme.',
    'KB': 'Kilobyte: 1024 Bytes.'
  };

  var I = function (o) { return o; };
  var A = { '%': 'Prozentzeichen: Danach folgt ein Registername.', ',': 'Komma: trennt Quelle und Ziel.', '(': 'Klammer: Adresse im Register.', ')': 'Ende der Adressangabe.', ':': 'Doppelpunkt nach der Befehlsadresse.', ';': 'Semikolon: Kommentar im Assembler.' };
  var FIX = [
    I({ id: 'f1', t: 't1', s: 2, title: 'Abb. 15.1 · x = x + 3', code: 'FUNC',
      q: 'Welchen Wert hat x nach Zeile 3?', a: ['3003', '3000', '3', '6'],
      w: ['Zeile 3 addiert noch 3.', 'x startet bei 3000.', 'Unsinn.'],
      e: '3000 + 3 = **3003**.' }),
    I({ id: 'f2', t: 't1', s: 2, title: 'Abb. 15.1 · die x86-Befehle', code: 'ASM',
      q: 'Wie viele Speicherzugriffe macht der Befehl an Adresse 128 (ohne Befehlsholen)?', a: ['1 – er lädt x aus dem Speicher', '0', '2', '3'],
      w: ['Er liest x aus dem Speicher.', 'Nur ein Zugriff auf x.', 'Unsinn.'],
      e: 'movl 0x0(%ebx), %eax **lädt** x aus dem Speicher – ein Zugriff.' }),
    I({ id: 'f3', t: 't1', s: 2, title: 'Abb. 15.1 · die x86-Befehle', code: 'ASM',
      q: 'Was steht in %ebx?', a: ['Die Adresse von x', 'Der Wert 3000', 'Der Wert 3', 'Der Programmzähler'],
      w: ['Der Wert steht im Speicher an dieser Adresse.', 'Das ist der Summand.', 'Der PC ist ein anderes Register.'],
      e: 'Laut Buch hat der Compiler die **Adresse von x** in ebx abgelegt.' }),
    I({ id: 'f4', t: 't1', s: 2, title: 'Abb. 15.1 · die x86-Befehle', code: 'ASM',
      q: 'Wie viele Speicherzugriffe braucht die ganze Folge, Befehlsholen eingeschlossen?', a: ['5', '3', '2', '6'],
      w: ['Es gibt auch Datenzugriffe.', 'Das sind nur die Datenzugriffe ohne Befehle.', 'Zähle genau: 3 + 2.'],
      e: '3 Befehle holen + x laden + x speichern = **5** Zugriffe.' }),
    I({ id: 'f5', t: 't2', s: 1, title: 'Dynamische Relokation', code: 'XLATE',
      q: 'Base = 32 KB. Der PC ist 128. Von welcher physischen Adresse wird der Befehl geholt?', a: ['32896', '128', '32768', '32640'],
      w: ['Das ist die virtuelle Adresse.', 'Das ist nur die Base.', 'Es wird addiert, nicht abgezogen.'],
      e: '128 + 32768 = **32896**.' }),
    I({ id: 'f6', t: 't2', s: 1, title: 'Dynamische Relokation', code: 'XLATE',
      q: 'Base = 32 KB. Der Befehl lädt von virtueller Adresse 15 KB. Welche physische Adresse ergibt sich?', a: ['47 KB', '15 KB', '32 KB', '17 KB'],
      w: ['Die Base wird addiert.', 'Der Offset fehlt.', 'Rechne 15 + 32.'],
      e: '15 KB + 32 KB = **47 KB**.' }),
    I({ id: 'f7', t: 't2', s: 2, title: 'Die Grenzprüfung', code: 'XLATE',
      q: 'Bounds = 16 KB. Was passiert bei virtueller Adresse 16 KB?', a: ['Eine Ausnahme – die Adresse ist nicht kleiner als bounds', 'Zugriff auf 48 KB', 'Zugriff auf 16 KB', 'Nichts'],
      w: ['Gültig sind nur Adressen kleiner als bounds.', 'Es wird nicht übersetzt.', 'Unsinn.'],
      e: 'Adressen **größer oder gleich** bounds lösen eine Ausnahme aus.' }),
    I({ id: 'f8', t: 't2', s: 1, title: 'Beispiel: 4 KB an 16 KB', code: 'TABLE',
      q: 'Warum wird 3000 zu 19384?', a: ['16 KB = 16384, und 16384 + 3000 = 19384', 'Weil 3000 mal 6 gerechnet wird', 'Zufall', 'Weil 3000 außerhalb liegt'],
      w: ['Es wird nur addiert.', 'Die Übersetzung ist fest.', '3000 < 4096 – also gültig.'],
      e: 'Base 16 KB = **16384**; 16384 + 3000 = **19384**.' }),
    I({ id: 'f9', t: 't2', s: 2, title: 'Beispiel: 4 KB an 16 KB', code: 'TABLE',
      q: 'Warum führt 4400 zu einem Fault?', a: ['4400 ist größer als die Größe des Adressraums (4 KB = 4096)', 'Weil 4400 ungerade ist', 'Weil die Base zu klein ist', 'Weil 4400 negativ ist'],
      w: ['Ungerade spielt keine Rolle.', 'Die Base bestimmt nur den Ort.', '4400 ist positiv.'],
      e: '4400 ≥ 4096 = bounds → **out of bounds**.' }),
    I({ id: 'f10', t: 't2', s: 3, title: 'Base und Bounds in der MMU', code: 'XLATE',
      q: 'Wo liegen Base- und Bounds-Register?', a: ['In der CPU – ein Paar pro CPU (Teil der MMU)', 'Im Hauptspeicher', 'Auf der Festplatte', 'Im Programmcode'],
      w: ['Sie sind Hardware-Register.', 'Unsinn.', 'Das Programm sieht sie nicht.'],
      e: 'Es sind **Hardware-Register auf dem Chip**, ein Paar pro CPU – Teil der MMU.' })
  ];
  var SHARED = {
    FUNC: { code: ['void func() {', '  int x = 3000; // thanks, Perry.', '  x = x + 3;    // line of code we are interested in'],
      lines: ['Die Beispielfunktion.', 'x mit 3000 anlegen.', 'Die Zeile, um die es geht: x um 3 erhöhen.'],
      tok: { '3000': 'Startwert von x.', '3': 'Der Summand 3.', '// thanks, Perry.': 'Buch-Kommentar: Danke, Perry.', '// line of code we are interested in': 'Buch-Kommentar: die Zeile, die uns interessiert.' } },
    ASM: { code: ['128: movl 0x0(%ebx), %eax  ;load 0+ebx into eax', '132: addl $0x03, %eax      ;add 3 to eax register', '135: movl %eax, 0x0(%ebx)  ;store eax back to mem'],
      lines: ['x aus dem Speicher nach eax laden.', '3 zu eax addieren.', 'eax zurück nach x schreiben.'],
      tok: Object.assign({ '128': 'Virtuelle Adresse des ersten Befehls.', '132': 'Virtuelle Adresse des zweiten Befehls.', '135': 'Virtuelle Adresse des dritten Befehls.', '0x0': 'Abstand 0: genau die Adresse in ebx.', '0x03': 'Der Wert 3.', 'load': 'Kommentar: laden.', '0@1': 'Teil des Kommentars: Abstand 0.', '+': 'Teil des Kommentars: plus.', 'into': 'Kommentar: hinein in.', 'add': 'Kommentar: addieren.', '3@2': 'Teil des Kommentars: der Wert 3.', 'to': 'Kommentar: zu.', 'register': 'Kommentar: Register.', 'store': 'Kommentar: speichern.', 'back': 'Kommentar: zurück.', 'mem': 'Kommentar: Speicher.' }, A) },
    XLATE: { code: ['// Hardware bei jedem Speicherzugriff:', 'if (virtual address >= bounds)', '  raise exception', 'else', '  physical address = virtual address + base'],
      lines: ['Kommentar: was die MMU bei jedem Zugriff tut.', 'Liegt die Adresse außerhalb des Adressraums …', '… gibt es eine Ausnahme.', 'Sonst:', 'Base addieren ergibt die physische Adresse.'],
      tok: { '// Hardware bei jedem Speicherzugriff:': 'Kommentar: Ablauf in der Hardware.' } },
    TABLE: { code: ['// Adressraum 4 KB, geladen bei 16 KB', '0     → 16 KB', '1 KB  → 17 KB', '3000  → 19384', '4400  → Fault (out of bounds)'],
      lines: ['Kommentar: Größe und Lage des Adressraums.', 'Virtuell 0 wird zu 16 KB.', 'Virtuell 1 KB wird zu 17 KB.', 'Virtuell 3000 wird zu 19384.', 'Virtuell 4400 liegt außerhalb.'],
      tok: { '// Adressraum 4 KB, geladen bei 16 KB': 'Kommentar: bounds 4 KB, base 16 KB.', '→': 'Pfeil: wird übersetzt zu.', '0': 'Virtuelle Adresse 0.', '16': 'Teil von 16 KB.', '1': 'Teil von 1 KB.', '17': 'Teil von 17 KB.', '3000': 'Virtuelle Adresse 3000.', '19384': 'Physische Adresse 19384.', '4400': 'Virtuelle Adresse 4400.', 'Fault': 'Englisch „fault“: Fehler, Ausnahme.', '(': 'Klammer: Begründung.', ')': 'Ende der Begründung.', 'out': 'Englisch „out of“: außerhalb.', 'of': 'Teil von out of.', 'bounds': 'Englisch „bounds“: Grenzen.' } }
  };
  FIX.forEach(function (x) { if (typeof x.code === 'string') { var sh = SHARED[x.code]; x.code = sh.code; x.lines = sh.lines; x.tok = Object.assign({}, sh.tok, x.tok || {}); } });

  function intOpts(v, c) { var o = [String(v)]; c.concat([v + 1024, v - 1, v + 1]).forEach(function (x) { if (o.length < 4 && x >= 0 && o.indexOf(String(x)) < 0) o.push(String(x)); }); return o; }

  var GEN = [
    { id: 'g1', t: 't2', s: 1, title: 'Base and Bounds übersetzen', f: function (r) {
      var size = u.pick(r, [4, 8, 16]) * 1024, base = u.pick(r, [16, 32, 48, 64]) * 1024, va = u.ri(r, 0, size + 2000), ok = va < size;
      var code = ['// base = ' + base + ', bounds = ' + size, 'if (virtual address >= bounds)', '  raise exception', 'else', '  physical address = virtual address + base'];
      var lines = ['Kommentar: Werte der beiden Register.', 'Ist ' + va + ' außerhalb?', 'Dann Ausnahme.', 'Sonst:', 'Base addieren.'];
      var tok = {}; tok['// base = ' + base + ', bounds = ' + size] = 'Kommentar: base ' + base + ', bounds ' + size + '.';
      var right = ok ? String(va + base) : 'Ausnahme (out of bounds)';
      var opts = [right]; [ok ? 'Ausnahme (out of bounds)' : String(va + base), String(va), String(base), String(va + base + 1024)].forEach(function (x) { if (opts.length < 4 && opts.indexOf(x) < 0) opts.push(x); });
      return { code: code, lines: lines, tok: tok, q: 'Virtuelle Adresse **' + va + '**: Was passiert?', a: opts, w: ['Erst die Grenze prüfen.', 'Gültig ist nur va < bounds.', 'Dann base addieren.'], e: ok ? va + ' < ' + size + ' → ' + va + ' + ' + base + ' = **' + (va + base) + '**.' : va + ' ≥ ' + size + ' → **Ausnahme**.' };
    } },
    { id: 'g2', t: 't1', s: 2, title: 'x = x + k', f: function (r) {
      var x0 = u.ri(r, 100, 5000), k = u.ri(r, 1, 9);
      var code = ['void func() {', '  int x = ' + x0 + ';', '  x = x + ' + k + ';'];
      var lines = ['Eine Funktion.', 'x mit ' + x0 + ' anlegen.', 'x um ' + k + ' erhöhen.'];
      var tok = {}; tok[x0] = 'Startwert von x.'; tok[k + '@3'] = 'Der Summand.';
      return { code: code, lines: lines, tok: tok, q: 'Welchen Wert hat x danach?', a: intOpts(x0 + k, [x0, x0 + 2 * k]), w: ['Es wird einmal addiert.', 'Startwert plus Summand.', 'Nicht doppelt addieren.'], e: x0 + ' + ' + k + ' = **' + (x0 + k) + '**.' };
    } },
    { id: 'g3', t: 't2', s: 1, title: 'Befehl holen mit Base', f: function (r) {
      var pc = u.pick(r, [128, 132, 135]), base = u.pick(r, [16, 32, 64]) * 1024;
      var code = ['// base = ' + base, pc + ': ' + (pc === 128 ? 'movl 0x0(%ebx), %eax' : pc === 132 ? 'addl $0x03, %eax' : 'movl %eax, 0x0(%ebx)')];
      var lines = ['Kommentar: Wert des Base-Registers.', 'Der Befehl an virtueller Adresse ' + pc + '.'];
      var tok = Object.assign({ '0x0': 'Abstand 0: genau die Adresse in ebx.', '0x03': 'Der Wert 3.' }, A); tok['// base = ' + base] = 'Kommentar: base ist ' + base + '.'; tok[pc] = 'Virtuelle Adresse des Befehls.';
      return { code: code, lines: lines, tok: tok, q: 'Von welcher **physischen** Adresse wird dieser Befehl geholt?', a: intOpts(pc + base, [pc, base]), w: ['Auch Befehlsadressen werden übersetzt.', 'Base addieren.', 'Nicht nur die Base.'], e: pc + ' + ' + base + ' = **' + (pc + base) + '**.' };
    } }
  ];

  OSTEP.codeq = OSTEP.codeq || {};
  OSTEP.codeq[15] = { fix: FIX, gen: GEN };
})();
