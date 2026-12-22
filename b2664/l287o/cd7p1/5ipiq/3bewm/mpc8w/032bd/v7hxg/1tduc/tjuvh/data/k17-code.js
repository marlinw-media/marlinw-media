/* Kapitel 17 – Code-Test: Header, eingebettete Freiliste und mmap-Heap aus dem Buch (Abb. 17.1–17.5) + erzeugte Varianten.
   Format wie k31-code.js: code, lines (je Zeile ein kurzer Satz), tok („wort@zeile“ hat Vorrang), q, a (a[0] richtig), w, e, t/s. */
(function () {
  var u = OSTEP.u;
  OSTEP.codeDict = OSTEP.codeDict || {};
  OSTEP.codeDict[17] = {
    'void': 'Bedeutet „kein Wert“; void * ist ein Zeiger auf beliebige Daten.',
    'int': 'C-Datentyp für ganze Zahlen (4 Bytes).',
    'typedef': 'Gibt einem Datentyp einen eigenen Namen.',
    'struct': 'Fasst mehrere Felder zu einer Struktur zusammen.',
    'sizeof': 'Liefert die Größe eines Typs in Bytes.',
    'NULL': 'Leerer Zeiger: Ende der Liste.',
    'size': 'Größe des Bereichs in Bytes.',
    'magic': 'Magische Zahl zur Prüfung, ob der Header echt ist.',
    'header_t': 'Typ des Headers vor jedem vergebenen Bereich.',
    'free': 'Gibt den Bereich frei, auf den ptr zeigt.',
    'ptr': 'Zeiger auf den Bereich, den der Benutzer bekommen hat.',
    'hptr': 'Zeiger auf den Header direkt vor dem Bereich.',
    'assert': 'Bricht ab, wenn die Bedingung falsch ist.',
    'malloc': 'Reserviert einen Bereich auf dem Heap.',
    'node_t': 'Knoten der Freiliste.',
    '__node_t': 'Interner Name der Knoten-Struktur.',
    'next': 'Zeiger auf den nächsten freien Bereich.',
    'head': 'Kopf der Freiliste.',
    'mmap': 'Systemaufruf: holt ein Stück Speicher vom OS.',
    'PROT_READ': 'Rechte: lesen erlaubt.',
    'PROT_WRITE': 'Rechte: schreiben erlaubt.',
    'MAP_ANON': 'Anonymer Speicher, nicht mit einer Datei verbunden.',
    'MAP_PRIVATE': 'Privat für diesen Prozess.',
    '|': 'Bitweises Oder: kombiniert mehrere Flags.',
    '...': 'Auslassung: Hier steht Code, der für die Aufgabe keine Rolle spielt.'
  };

  var I = function (o) { return o; };
  var FIX = [
    I({ id: 'f1', t: 't2', s: 0, title: 'Der Header', code: 'HDR',
      q: 'Wozu dient das Feld magic?', a: ['Zur Plausibilitätsprüfung, ob wirklich ein gültiger Header vorliegt', 'Es speichert die Größe', 'Es zeigt auf den nächsten Block', 'Es ist der Rückgabewert von malloc'],
      w: ['Das ist size.', 'Das macht next in der Freiliste.', 'Unsinn.'],
      e: 'magic ist eine bekannte Zahl (1234567); stimmt sie nicht, ist etwas **kaputt**.' }),
    I({ id: 'f2', t: 't2', s: 0, title: 'free findet den Header', code: 'FREE',
      q: 'Wo liegt der Header, den hptr in Zeile 2 berechnet?', a: ['Direkt vor dem Bereich, auf den ptr zeigt', 'Direkt dahinter', 'Am Anfang des Heaps', 'Im Stack'],
      w: ['−1 geht zurück, nicht vor.', 'Jeder Bereich hat seinen eigenen Header.', 'Der Header liegt im Heap.'],
      e: '(header_t *) ptr − 1 geht **genau einen Header zurück**.' }),
    I({ id: 'f3', t: 't2', s: 0, title: 'malloc(20) mit Header', code: 'HDR',
      q: 'Der Benutzer ruft malloc(20) auf. Wie viele Bytes belegt das im Heap?', a: ['28', '20', '8', '24'],
      w: ['Der Header kommt dazu.', 'Das ist nur der Header.', 'Der Header hat zwei ints, also 8 Bytes.'],
      e: '20 Bytes für den Benutzer + **8** Bytes Header = **28**.' }),
    I({ id: 'f4', t: 't2', s: 1, title: 'Ein Knoten der Freiliste', code: 'NODE',
      q: 'Wo liegen die Knoten der Freiliste?', a: ['Im freien Speicher selbst', 'In einem eigenen Bereich, den malloc anlegt', 'Auf dem Stack', 'Im Kernel'],
      w: ['Im Allokator kann man nicht malloc aufrufen.', 'Unsinn.', 'Die Liste gehört zur Bibliothek im Prozess.'],
      e: 'Die Liste wird **im freien Speicher selbst** aufgebaut – malloc steht ja nicht zur Verfügung.' }),
    I({ id: 'f5', t: 't2', s: 1, title: 'Den Heap anlegen', code: 'MMAP',
      q: 'Welchen Wert hat head->size nach Zeile 4?', a: ['4088', '4096', '8', '4104'],
      w: ['Der Knoten belegt selbst Platz.', 'Das ist der Knoten.', 'Es wird abgezogen.'],
      e: '4096 − sizeof(node_t) = 4096 − 8 = **4088**.' }),
    I({ id: 'f6', t: 't2', s: 2, title: 'Nach malloc(100)', code: 'AFTER',
      q: 'Wie groß ist der freie Bereich nach malloc(100)?', a: ['3980', '3988', '3996', '4088'],
      w: ['Der Header von 8 Bytes fehlt noch.', 'Rechne 4088 − 108.', 'Es wurde etwas vergeben.'],
      e: '4088 − (100 + 8) = **3980**.' }),
    I({ id: 'f7', t: 't2', s: 2, title: 'Nach drei Allokationen', code: 'AFTER3',
      q: 'Wie groß ist der freie Bereich nach dreimal malloc(100)?', a: ['3764', '3788', '3980', '3700'],
      w: ['Jeder Aufruf kostet 108 Bytes.', 'Das ist nach einem Aufruf.', 'Rechne 4088 − 3 × 108.'],
      e: '4088 − 3 × 108 = **3764**.' }),
    I({ id: 'f8', t: 't2', s: 0, title: 'free findet den Header', code: 'FREE',
      q: 'Wie viele Bytes werden bei free für einen 100-Byte-Bereich frei?', a: ['108 – Bereich plus Header', '100', '8', '200'],
      w: ['Der Header wird auch frei.', 'Das ist nur der Header.', 'Unsinn.'],
      e: 'Frei wird **Header plus Benutzerbereich**: 8 + 100 = 108.' }),
    I({ id: 'f9', t: 't2', s: 0, title: 'free findet den Header', code: 'FREE',
      q: 'Was prüft assert in Zeile 3?', a: ['Ob die magische Zahl im Header stimmt', 'Ob ptr NULL ist', 'Ob genug Speicher frei ist', 'Ob der Heap voll ist'],
      w: ['Das prüft eine andere Bedingung.', 'Das spielt bei free keine Rolle.', 'Unsinn.'],
      e: 'hptr->magic == 1234567 – eine **Plausibilitätsprüfung** des Headers.' }),
    I({ id: 'f10', t: 't2', s: 1, title: 'Den Heap anlegen', code: 'MMAP',
      q: 'Was steht nach Zeile 5 in head->next?', a: ['NULL – es gibt nur einen freien Bereich', 'Die Adresse 4096', 'Die Adresse von head', '4088'],
      w: ['Das ist die Größe.', 'Das wäre ein Kreis.', 'Das ist size.'],
      e: 'Die Liste hat genau **einen** Eintrag; next ist **NULL** (also 0).' })
  ];
  var SHARED = {
    HDR: { code: ['typedef struct {', '  int size;', '  int magic;', '} header_t;'],
      lines: ['Beginn der Header-Struktur.', 'Größe des vergebenen Bereichs.', 'Magische Zahl zur Prüfung.', 'Der Typ heißt header_t – 8 Bytes groß.'], tok: {} },
    FREE: { code: ['void free(void *ptr) {', '  header_t *hptr = (header_t *) ptr - 1;', '  assert(hptr->magic == 1234567);', '  ...'],
      lines: ['free bekommt nur den Zeiger auf den Bereich.', 'Einen Header zurückgehen.', 'Prüfen, ob der Header echt ist.', 'Weiter: Größe lesen und den Bereich zur Freiliste geben.'],
      tok: { '*': 'Stern: Zeiger.', '-': 'Minus: einen Header zurückgehen.', '1': 'Eins: genau ein Header.', '->': 'Pfeil: Feld des Headers.', '1234567': 'Die erwartete magische Zahl.' } },
    NODE: { code: ['typedef struct __node_t {', '  int size;', '  struct __node_t *next;', '} node_t;'],
      lines: ['Beginn der Knoten-Struktur.', 'Größe des freien Bereichs.', 'Zeiger auf den nächsten freien Bereich.', 'Der Typ heißt node_t.'], tok: { '*': 'Stern: next ist ein Zeiger.' } },
    MMAP: { code: ['// mmap() returns a pointer to a chunk of free space', 'node_t *head = mmap(NULL, 4096, PROT_READ|PROT_WRITE,', '                    MAP_ANON|MAP_PRIVATE, -1, 0);', 'head->size = 4096 - sizeof(node_t);', 'head->next = NULL;'],
      lines: ['Kommentar: mmap liefert ein Stück freien Speicher.', '4096 Bytes lesbar und schreibbar holen …', '… anonym und privat.', 'Größe: alles außer dem Knoten selbst.', 'Kein weiterer freier Bereich.'],
      tok: { '*': 'Stern: head ist ein Zeiger.', '->': 'Pfeil: Feld des Knotens.', '4096': 'Größe des Heaps: 4 KB.', '-@3': 'Minus: −1 heißt keine Datei.', '1@3': 'Teil von −1.', '0@3': 'Abstand 0.', '-@4': 'Minus: abziehen.', 'NULL@2': 'Keine Wunschadresse.', 'NULL@5': 'Ende der Liste.', '// mmap() returns a pointer to a chunk of free space': 'Buch-Kommentar: mmap liefert einen Zeiger auf freien Speicher.' } },
    AFTER: { code: ['// head: size 4088, Header = 8 Bytes', 'ptr = malloc(100);'],
      lines: ['Kommentar: Startzustand und Headergröße.', '100 Bytes anfordern.'],
      tok: { '// head: size 4088, Header = 8 Bytes': 'Kommentar: ein freier Bereich mit 4088 Bytes.', '100': 'Angeforderte Bytes.' } },
    AFTER3: { code: ['// head: size 4088, Header = 8 Bytes', 'p1 = malloc(100);', 'p2 = malloc(100);', 'p3 = malloc(100);'],
      lines: ['Kommentar: Startzustand und Headergröße.', 'Erste Anforderung.', 'Zweite Anforderung.', 'Dritte Anforderung.'],
      tok: { '// head: size 4088, Header = 8 Bytes': 'Kommentar: ein freier Bereich mit 4088 Bytes.', '100': 'Angeforderte Bytes.', 'p1': 'Zeiger auf den ersten Bereich.', 'p2': 'Zeiger auf den zweiten Bereich.', 'p3': 'Zeiger auf den dritten Bereich.' } }
  };
  FIX.forEach(function (x) { if (typeof x.code === 'string') { var sh = SHARED[x.code]; x.code = sh.code; x.lines = sh.lines; x.tok = Object.assign({}, sh.tok, x.tok || {}); } });

  function intOpts(v, c) { var o = [String(v)]; c.concat([v + 8, v - 8, v + 1, v + 16]).forEach(function (x) { if (o.length < 4 && x >= 0 && o.indexOf(String(x)) < 0) o.push(String(x)); }); return o; }

  var GEN = [
    { id: 'g1', t: 't3', s: 0, title: 'Best, Worst oder First Fit', f: function (r) {
      var L = []; while (L.length < 3) { var x = u.ri(r, 1, 9) * 5; if (L.indexOf(x) < 0) L.push(x); }
      var req = u.ri(r, 1, Math.max.apply(null, L) - 1), cand = L.filter(function (x) { return x >= req; });
      var strat = u.pick(r, ['Best Fit', 'Worst Fit', 'First Fit']), pick = strat === 'Best Fit' ? Math.min.apply(null, cand) : strat === 'Worst Fit' ? Math.max.apply(null, cand) : cand[0];
      if (L.filter(function (x) { return x >= req; }).length === 0) pick = L[0];
      var code = ['// Freiliste: head → ' + L.join(' → ') + ' → NULL', 'ptr = malloc(' + req + ');  // ' + strat];
      var lines = ['Kommentar: drei freie Bereiche in dieser Reihenfolge.', req + ' Bytes anfordern, Strategie ' + strat + '.'];
      var tok = { 'ptr': 'Zeiger auf den vergebenen Bereich.' }; tok[code[0]] = 'Kommentar: Größen der freien Bereiche.'; tok[req] = 'Angeforderte Bytes.'; tok['// ' + strat] = 'Kommentar: die benutzte Strategie.';
      var opts = L.map(function (x) { return 'Den Bereich mit ' + x + ' Bytes'; }); opts.splice(opts.indexOf('Den Bereich mit ' + pick + ' Bytes'), 1); opts.unshift('Den Bereich mit ' + pick + ' Bytes'); opts.push('Keinen – die Anforderung scheitert');
      return { code: code, lines: lines, tok: tok, q: 'Welchen freien Bereich wählt ' + strat + '?', a: opts, w: ['Best Fit: der kleinste passende.', 'Worst Fit: der größte.', 'First Fit: der erste passende in der Liste.'], e: 'Passend sind: ' + cand.join(', ') + ' → ' + strat + ' wählt **' + pick + '**.', s: strat === 'Best Fit' ? 0 : strat === 'Worst Fit' ? 1 : 2 };
    } },
    { id: 'g2', t: 't2', s: 2, title: 'Rest nach mehreren malloc', f: function (r) {
      var n = u.pick(r, [20, 40, 50, 100, 200]), k = u.ri(r, 1, 5), v = 4088 - k * (n + 8);
      var code = ['// head: size 4088, Header = 8 Bytes'], lines = ['Kommentar: Startzustand und Headergröße.'], tok = { '// head: size 4088, Header = 8 Bytes': 'Kommentar: ein freier Bereich mit 4088 Bytes.' };
      for (var i = 1; i <= k; i++) { code.push('p' + i + ' = malloc(' + n + ');'); lines.push('Anforderung Nummer ' + i + ' über ' + n + ' Bytes.'); tok['p' + i] = 'Zeiger auf Bereich Nummer ' + i + '.'; tok[i + '@' + (i + 1)] = 'Nummer im Namen p' + i + '.'; }
      tok[n] = 'Angeforderte Bytes.';
      return { code: code, lines: lines, tok: tok, q: 'Wie groß ist der freie Bereich danach?', a: intOpts(v, [4088 - k * n, 4096 - k * (n + 8)]), w: ['Jede Anforderung kostet zusätzlich 8 Bytes Header.', 'Start ist 4088, nicht 4096.', 'Rechne 4088 − k × (n + 8).'], e: '4088 − ' + k + ' × ' + (n + 8) + ' = **' + v + '**.' };
    } },
    { id: 'g3', t: 't2', s: 0, title: 'Wo beginnt der Header?', f: function (r) {
      var p = u.ri(r, 2048, 20000) * 4, v = p - 8;
      var code = ['// ptr = ' + p + ', sizeof(header_t) = 8', 'header_t *hptr = (header_t *) ptr - 1;'];
      var lines = ['Kommentar: Adresse des Bereichs und Größe des Headers.', 'Einen Header zurückgehen.'];
      var tok = { '*': 'Stern: Zeiger.', '-': 'Minus: einen Header zurückgehen.', '1': 'Eins: genau ein Header.' }; tok['// ptr = ' + p + ', sizeof(header_t) = 8'] = 'Kommentar: ptr ist ' + p + ', ein Header hat 8 Bytes.';
      return { code: code, lines: lines, tok: tok, q: 'Auf welche Adresse zeigt hptr?', a: intOpts(v, [p - 1, p]), w: ['Zeiger-Arithmetik rechnet in ganzen Headern.', 'Minus 1 heißt hier minus 8 Bytes.', 'Der Header liegt davor.'], e: p + ' − 8 = **' + v + '**.' };
    } },
    { id: 'g4', t: 't4', s: 2, title: 'Buddy-Allokation', f: function (r) {
      var k = u.ri(r, 1, 30), b = 1; while (b < k) b *= 2;
      var code = ['// Buddy-System über 64 KB', 'ptr = malloc(' + k + ' KB);'];
      var lines = ['Kommentar: Der freie Speicher wird immer halbiert.', k + ' KB anfordern.'];
      var tok = { '// Buddy-System über 64 KB': 'Kommentar: Startblock 64 KB.', 'KB': 'Kilobyte.', 'ptr': 'Zeiger auf den vergebenen Block.' }; tok[k] = 'Angeforderte Kilobyte.';
      var opts = [String(b) + ' KB']; [b * 2, b / 2 >= 1 ? b / 2 : 64, k, 64, 4, 16].forEach(function (x) { var s = x + ' KB'; if (opts.length < 4 && opts.indexOf(s) < 0) opts.push(s); });
      return { code: code, lines: lines, tok: tok, q: 'Wie groß ist der Block, den das Buddy-System vergibt?', a: opts, w: ['Blöcke sind Zweierpotenzen.', 'Es wird halbiert, bis es gerade noch passt.', 'Kleiner als die Anforderung geht nicht.'], e: 'Kleinste Zweierpotenz ≥ ' + k + ' → **' + b + ' KB** (wie 8 KB für 7 KB im Buch).' };
    } }
  ];

  OSTEP.codeq = OSTEP.codeq || {};
  OSTEP.codeq[17] = { fix: FIX, gen: GEN };
})();
