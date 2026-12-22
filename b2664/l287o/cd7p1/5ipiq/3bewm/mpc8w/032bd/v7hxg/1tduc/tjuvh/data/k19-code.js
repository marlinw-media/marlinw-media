/* Kapitel 19 – Code-Test: TLB-Kontrollfluss (Abb. 19.1, 19.3), Array-Schleife und TLB-Messschleife aus dem Buch + erzeugte Varianten.
   Format wie k31-code.js: code, lines (je Zeile ein kurzer Satz), tok („wort@zeile“ hat Vorrang), q, a (a[0] richtig), w, e, t/s. */
(function () {
  var u = OSTEP.u;
  OSTEP.codeDict = OSTEP.codeDict || {};
  OSTEP.codeDict[19] = {
    'if': 'Führt den nächsten Befehl nur aus, wenn die Bedingung wahr ist.',
    'else': 'Sonst-Zweig: läuft, wenn die Bedingung falsch ist.',
    'for': 'Zählschleife: Start, Bedingung und Schritt.',
    'int': 'C-Datentyp für ganze Zahlen (4 Bytes).',
    'sizeof': 'Liefert die Größe in Bytes.',
    'VPN': 'Virtual Page Number: welche virtuelle Seite.',
    'VirtualAddress': 'Die virtuelle Adresse, die das Programm benutzt.',
    'VPN_MASK': 'Maske, die nur die VPN-Bits übrig lässt.',
    'SHIFT': 'Zahl der Offset-Bits: so weit wird geschoben.',
    'Success': 'Ergebnis der TLB-Suche: gefunden oder nicht.',
    'TlbEntry': 'Der gefundene TLB-Eintrag.',
    'TLB_Lookup': 'Sucht die VPN im TLB.',
    'True': 'Wahr: Die Bedingung ist erfüllt.',
    'False': 'Falsch: Die Bedingung ist nicht erfüllt.',
    'CanAccess': 'Prüft, ob der Zugriff laut Schutzbits erlaubt ist.',
    'ProtectBits': 'Schutzbits: lesen, schreiben, ausführen.',
    'Offset': 'Position des Bytes innerhalb der Seite.',
    'OFFSET_MASK': 'Maske, die nur die Offset-Bits übrig lässt.',
    'PhysAddr': 'Die fertige physische Adresse.',
    'PFN': 'Physical Frame Number: welcher physische Rahmen.',
    'Register': 'Das Zielregister, in das der Wert geladen wird.',
    'AccessMemory': 'Ein Zugriff auf den physischen Speicher.',
    'RaiseException': 'Löst eine Ausnahme aus; das OS übernimmt.',
    'PROTECTION_FAULT': 'Zugriff verletzt die Schutzbits.',
    'SEGMENTATION_FAULT': 'Zugriff auf eine ungültige Seite.',
    'TLB_MISS': 'Ausnahme: Die Übersetzung fehlt im TLB – das OS soll sie holen.',
    'PTEAddr': 'Adresse des Page-Table-Eintrags.',
    'PTBR': 'Page-Table Base Register: Startadresse der Page Table.',
    'PTE': 'Page Table Entry: ein Eintrag der Page Table.',
    'Valid': 'Valid-Bit: Ist diese Seite überhaupt benutzt?',
    'TLB_Insert': 'Trägt die Übersetzung in den TLB ein.',
    'RetryInstruction': 'Führt den Befehl noch einmal aus – jetzt mit TLB-Treffer.',
    '|': 'Bitweises Oder: setzt PFN und Offset zusammen.',
    'i': 'Schleifenzähler.',
    'sum': 'Summe der Array-Elemente.',
    'a': 'Das Array mit ganzen Zahlen.',
    'jump': 'Abstand in ints, der genau eine Seite überspringt.',
    'PAGESIZE': 'Seitengröße in Bytes.',
    'NUMPAGES': 'Wie viele Seiten die Schleife berührt.',
    'VP': 'Virtuelle Seite.',
    'PF': 'Physischer Rahmen.'
  };

  var I = function (o) { return o; };
  var B = { '&': 'Bitweises Und: lässt nur die Bits der Maske übrig.', '>': 'Teil von >>: schiebt die Bits nach rechts.', '<': 'Teil von <<: schiebt die Bits nach links.', '.': 'Punkt: Feld des Eintrags.', ',': 'Komma: trennt die Werte.' };
  var FIX = [
    I({ id: 'f1', t: 't1', s: 1, title: 'Abb. 19.1 · TLB-Kontrollfluss', code: 'TLB',
      q: 'Was passiert in Zeile 2?', a: ['Die Hardware sucht die VPN im TLB', 'Die Page Table wird gelesen', 'Eine Ausnahme wird ausgelöst', 'Der Befehl wird wiederholt'],
      w: ['Das passiert erst bei einem Miss (Zeile 12).', 'Das passiert nur bei Fehlern.', 'Das kommt in Zeile 19.'],
      e: 'TLB_Lookup prüft, ob die Übersetzung für diese **VPN** im TLB liegt.' }),
    I({ id: 'f2', t: 't1', s: 1, title: 'Abb. 19.1 · TLB-Kontrollfluss', code: 'TLB',
      q: 'Wie viele Zugriffe auf die Page Table braucht ein TLB-Treffer?', a: ['Keinen', 'Einen', 'Zwei', 'So viele wie Seiten'],
      w: ['Die PFN kommt direkt aus dem TLB.', 'Zwei braucht man nie.', 'Unsinn.'],
      e: 'Bei einem **Hit** stammt die PFN aus dem TLB – nur der Datenzugriff in Zeile 7 bleibt.' }),
    I({ id: 'f3', t: 't1', s: 2, title: 'Abb. 19.1 · TLB-Kontrollfluss', code: 'TLB',
      q: 'Was macht die Hardware bei einem TLB-Miss zuerst?', a: ['Sie liest den PTE aus der Page Table im Speicher', 'Sie löst sofort einen Segmentation Fault aus', 'Sie leert den TLB', 'Sie wiederholt den Befehl'],
      w: ['Nur wenn der PTE ungültig ist.', 'Davon steht nichts im Code.', 'Erst nach dem Eintragen.'],
      e: 'Zeile 11–12: PTE-Adresse berechnen und den **PTE lesen** – ein teurer Speicherzugriff.' }),
    I({ id: 'f4', t: 't1', s: 2, title: 'Abb. 19.1 · TLB-Kontrollfluss', code: 'TLB',
      q: 'Was passiert nach RetryInstruction in Zeile 19?', a: ['Der Befehl läuft erneut, diesmal mit TLB-Treffer', 'Der Befehl wird übersprungen', 'Der Prozess wird beendet', 'Der TLB wird geleert'],
      w: ['Der Befehl wird gerade nicht übersprungen.', 'Es ist alles in Ordnung.', 'Die Übersetzung wurde eben eingetragen.'],
      e: 'TLB_Insert hat die Übersetzung eingetragen; beim **erneuten Versuch** gibt es einen Hit.' }),
    I({ id: 'f5', t: 't1', s: 2, title: 'Abb. 19.1 · TLB-Kontrollfluss', code: 'TLB',
      q: 'TLB-Miss, und der PTE ist ungültig. Was passiert?', a: ['Segmentation Fault (Zeile 14)', 'TLB_Insert', 'Protection Fault', 'Ein TLB-Treffer'],
      w: ['Ungültige Übersetzungen werden nicht eingetragen.', 'Der kommt bei verbotenem Zugriff auf eine gültige Seite.', 'Es war ja ein Miss.'],
      e: 'Valid == False → **SEGMENTATION_FAULT**.' }),
    I({ id: 'f6', t: 't2', s: 1, title: 'Abb. 19.2 · Array-Schleife', code: 'SUM',
      q: 'Welche TLB-Trefferquote hat diese Schleife im Buchbeispiel?', a: ['70 %', '100 %', '30 %', '0 %'],
      w: ['Das erste Element jeder Seite verfehlt.', 'Das ist die Fehlschlagquote.', 'Es gibt durchaus Treffer.'],
      e: 'miss, hit, hit, miss, hit, hit, hit, miss, hit, hit → 7 von 10 = **70 %**.' }),
    I({ id: 'f7', t: 't2', s: 1, title: 'Abb. 19.2 · Array-Schleife', code: 'SUM',
      q: 'Warum gibt es bei a[3] einen TLB-Miss?', a: ['a[3] liegt auf einer neuen Seite (VPN 07)', 'Weil der TLB voll ist', 'Weil a[3] ungültig ist', 'Weil i = 3 ungerade ist'],
      w: ['Der TLB ist hier nicht voll.', 'Das Element ist gültig.', 'Unsinn.'],
      e: 'Auf VPN 06 passen nur a[0] bis a[2]; **a[3] beginnt VPN 07**.' }),
    I({ id: 'f8', t: 't2', s: 3, title: 'Abb. 19.2 · Array-Schleife', code: 'SUM',
      q: 'Läuft die Schleife kurz danach noch einmal, wie viele TLB-Misses gibt es dann?', a: ['Vermutlich keine – zeitliche Lokalität', 'Wieder drei', 'Zehn', 'Genau einen'],
      w: ['Die Übersetzungen liegen noch im TLB.', 'Es werden keine neuen Seiten berührt.', 'Die Seiten sind schon bekannt.'],
      e: 'Die drei Übersetzungen sind noch im TLB → **lauter Treffer** (zeitliche Lokalität).' }),
    I({ id: 'f9', t: 't3', s: 1, title: 'Abb. 19.3 · TLB-Miss im OS', code: 'TLBOS',
      q: 'Was passiert hier bei einem TLB-Miss?', a: ['Die Hardware löst eine Ausnahme aus; das OS behandelt den Miss', 'Die Hardware liest die Page Table selbst', 'Der Zugriff wird ignoriert', 'Ein Segmentation Fault'],
      w: ['Das ist der hardwareverwaltete Fall aus Abb. 19.1.', 'Der Zugriff wird nicht ignoriert.', 'Ob die Seite gültig ist, prüft erst das OS.'],
      e: 'Zeile 11: **RaiseException(TLB_MISS)** – ein Trap-Handler im OS holt die Übersetzung.' }),
    I({ id: 'f10', t: 't3', s: 2, title: 'Abb. 19.3 · TLB-Miss im OS', code: 'TLBOS',
      q: 'Wo geht es nach dem TLB-Miss-Handler weiter?', a: ['Bei dem Befehl, der den Trap ausgelöst hat – er läuft erneut', 'Beim nächsten Befehl', 'Beim Programmstart', 'Im Scheduler'],
      w: ['Anders als beim Systemaufruf.', 'Unsinn.', 'Der Prozess läuft einfach weiter.'],
      e: 'Der Rücksprung muss den **auslösenden Befehl wiederholen**, damit er jetzt einen Hit bekommt.' }),
    I({ id: 'f11', t: 't4', s: 1, title: 'TLB nach einem Kontextwechsel', code: 'CTX',
      q: 'Welches Problem zeigt dieser TLB-Inhalt?', a: ['VPN 10 passt zu PFN 100 und PFN 170 – unklar, welcher Prozess gemeint ist', 'Der TLB ist zu klein', 'PFN 170 ist ungültig', 'Es gibt kein Problem'],
      w: ['Die Größe ist nicht das Problem.', 'Beide Einträge sind gültig.', 'Doch: zwei Prozesse, gleiche VPN.'],
      e: 'Ohne Prozesskennung (z. B. **ASID**) kann die Hardware die Einträge nicht unterscheiden.' }),
    I({ id: 'f12', t: 't4', s: 3, title: 'TLB-Größe messen', code: 'MEASURE',
      q: 'Was bewirkt jump in dieser Schleife?', a: ['Pro Seite wird genau ein int berührt', 'Jedes int wird berührt', 'Die Schleife läuft rückwärts', 'Es wird nur eine Seite berührt'],
      w: ['Dann wäre jump 1.', 'i wird erhöht.', 'NUMPAGES Seiten werden berührt.'],
      e: 'jump = Seitengröße / 4 → jeder Schritt springt **genau eine Seite** weiter.' })
  ];

  var TLB1 = ['VPN = (VirtualAddress & VPN_MASK) >> SHIFT', '(Success, TlbEntry) = TLB_Lookup(VPN)', 'if (Success == True) // TLB Hit', '  if (CanAccess(TlbEntry.ProtectBits) == True)', '    Offset = VirtualAddress & OFFSET_MASK', '    PhysAddr = (TlbEntry.PFN << SHIFT) | Offset', '    Register = AccessMemory(PhysAddr)', '  else', '    RaiseException(PROTECTION_FAULT)'];
  var L1 = ['VPN aus der Adresse holen.', 'Im TLB nachsehen.', 'Gefunden: TLB-Treffer.', 'Erlauben die Schutzbits den Zugriff?', 'Offset holen.', 'PFN aus dem TLB plus Offset ergibt die physische Adresse.', 'Die Daten laden.', 'Sonst:', 'Protection Fault.'];
  var SHARED = {
    TLB: { code: TLB1.concat(['else // TLB Miss', '  PTEAddr = PTBR + (VPN * sizeof(PTE))', '  PTE = AccessMemory(PTEAddr)', '  if (PTE.Valid == False)', '    RaiseException(SEGMENTATION_FAULT)', '  else if (CanAccess(PTE.ProtectBits) == False)', '    RaiseException(PROTECTION_FAULT)', '  else', '    TLB_Insert(VPN, PTE.PFN, PTE.ProtectBits)', '    RetryInstruction()']),
      lines: L1.concat(['Nicht gefunden: TLB-Miss.', 'Adresse des PTE berechnen.', 'PTE aus dem Speicher lesen.', 'Ist die Seite ungültig …', '… gibt es einen Segmentation Fault.', 'Verbieten die Schutzbits den Zugriff …', '… gibt es einen Protection Fault.', 'Sonst:', 'Übersetzung in den TLB eintragen.', 'Befehl wiederholen.']),
      tok: Object.assign({ '(@2': 'Klammer: zwei Rückgabewerte zugleich.', '*': 'Mal: VPN mal PTE-Größe.', '+': 'Plus: Startadresse plus Abstand.', '// TLB Hit': 'Buch-Kommentar: TLB-Treffer.', '// TLB Miss': 'Buch-Kommentar: TLB-Fehlschlag.' }, B) },
    TLBOS: { code: TLB1.concat(['else // TLB Miss', '  RaiseException(TLB_MISS)']), lines: L1.concat(['Nicht gefunden: TLB-Miss.', 'Ausnahme auslösen – das OS kümmert sich.']),
      tok: Object.assign({ '(@2': 'Klammer: zwei Rückgabewerte zugleich.', '// TLB Hit': 'Buch-Kommentar: TLB-Treffer.', '// TLB Miss': 'Buch-Kommentar: TLB-Fehlschlag.' }, B) },
    SUM: { code: ['// a[0] liegt bei Adresse 100, Seiten zu 16 Bytes', 'int i, sum = 0;', 'for (i = 0; i < 10; i++) {', '  sum += a[i];', '}'],
      lines: ['Kommentar: Lage des Arrays (VPN 06, Offset 04).', 'Zähler und Summe anlegen.', '10 Elemente durchlaufen.', 'Element i zur Summe addieren.', 'Ende der Schleife.'],
      tok: { '0@2': 'Startwert der Summe.', '0@3': 'Startwert des Zählers.', '10': 'Zehn Elemente.', ',': 'Komma: zwei Variablen in einer Zeile.', '[': 'Eckige Klammer: Index im Array.', ']': 'Ende des Index.', '// a[0] liegt bei Adresse 100, Seiten zu 16 Bytes': 'Kommentar: Startadresse 100, 16 Bytes pro Seite.' } },
    CTX: { code: ['// VPN  PFN  valid  prot', '   10   100  1      rwx   // P1', '   10   170  1      rwx   // P2'],
      lines: ['Kommentar: Spalten des TLB.', 'Eintrag von Prozess P1: VPN 10 → PFN 100.', 'Eintrag von Prozess P2: VPN 10 → PFN 170.'],
      tok: { '// VPN  PFN  valid  prot': 'Kommentar: Spaltenköpfe des TLB.', '10': 'Virtuelle Seite 10.', '100': 'Physischer Rahmen von P1.', '170': 'Physischer Rahmen von P2.', '1': 'valid = 1: gültiger Eintrag.', 'rwx': 'Schutzbits: lesen, schreiben, ausführen.', '// P1': 'Kommentar: gehört zu Prozess P1.', '// P2': 'Kommentar: gehört zu Prozess P2.' } },
    MEASURE: { code: ['int jump = PAGESIZE / sizeof(int);', 'for (i = 0; i < NUMPAGES * jump; i += jump)', '  a[i] += 1;'],
      lines: ['So viele ints passen auf eine Seite.', 'Seite für Seite durch das Array springen.', 'Ein int pro Seite erhöhen.'],
      tok: { '/': 'Geteilt durch: Seitengröße durch Größe eines int.', '0': 'Startwert des Zählers.', '*': 'Mal: Seiten mal Schrittweite.', '[': 'Eckige Klammer: Index im Array.', ']': 'Ende des Index.', '1': 'Der Wert wird um 1 erhöht.' } }
  };
  FIX.forEach(function (x) { if (typeof x.code === 'string') { var sh = SHARED[x.code]; x.code = sh.code; x.lines = sh.lines; x.tok = Object.assign({}, sh.tok, x.tok || {}); } });

  function intOpts(v, c) { var o = [String(v)]; c.concat([v + 1, v - 1, v + 2, v + 3, v + 4]).forEach(function (x) { if (o.length < 4 && x >= 0 && o.indexOf(String(x)) < 0) o.push(String(x)); }); return o; }

  var GEN = [
    { id: 'g1', t: 't2', s: 1, title: 'TLB-Misses einer Array-Schleife', f: function (r) {
      var start = u.ri(r, 1, 12) * 4 + u.ri(r, 0, 10) * 16, n = u.ri(r, 4, 12), pages = {}, misses = 0;
      for (var i = 0; i < n; i++) { var p = Math.floor((start + 4 * i) / 16); if (!pages[p]) { pages[p] = 1; misses++; } }
      var code = ['// a[0] liegt bei Adresse ' + start + ', Seiten zu 16 Bytes, TLB anfangs leer', 'for (i = 0; i < ' + n + '; i++)', '  sum += a[i];'];
      var lines = ['Kommentar: Startadresse, Seitengröße und leerer TLB.', n + ' Elemente zu je 4 Bytes durchlaufen.', 'Element i zur Summe addieren.'];
      var tok = { '0': 'Startwert des Zählers.', '[': 'Eckige Klammer: Index im Array.', ']': 'Ende des Index.' }; tok[n] = 'Zahl der Elemente.'; tok['// a[0] liegt bei Adresse ' + start + ', Seiten zu 16 Bytes, TLB anfangs leer'] = 'Kommentar: Start bei ' + start + ', 16 Bytes pro Seite.';
      return { code: code, lines: lines, tok: tok, q: 'Wie viele **TLB-Misses** gibt es (nur Array-Zugriffe)?', a: intOpts(misses, [n, Math.ceil(n * 4 / 16)]), w: ['Nur der erste Zugriff pro Seite verfehlt.', 'Prüfe, ob das Array an einer Seitengrenze beginnt.', 'Adresse von a[i] = Start + 4 × i.'], e: 'Die Elemente liegen auf ' + misses + ' Seiten → **' + misses + '** Misses, der Rest sind Treffer.' };
    } },
    { id: 'g2', t: 't2', s: 0, title: 'VPN im 8-Bit-Adressraum', f: function (r) {
      var va = u.ri(r, 0, 255), vpn = va >> 4, off = va & 15, ask = u.ri(r, 0, 1);
      var code = ['// 8-Bit-Adressen, Seiten zu 16 Bytes', 'VPN = (VirtualAddress & VPN_MASK) >> SHIFT  // VirtualAddress = ' + va];
      var lines = ['Kommentar: 4 Bits VPN, 4 Bits Offset.', 'VPN der Adresse ' + va + ' berechnen.'];
      var tok = Object.assign({ '// 8-Bit-Adressen, Seiten zu 16 Bytes': 'Kommentar: 16 Seiten zu je 16 Bytes.' }, B); tok['// VirtualAddress = ' + va] = 'Kommentar: Die Adresse ist ' + va + '.';
      return { code: code, lines: lines, tok: tok, q: ask ? 'Welche **VPN** hat Adresse ' + va + '?' : 'Welchen **Offset** hat Adresse ' + va + '?', a: intOpts(ask ? vpn : off, ask ? [off, vpn + 1] : [vpn, off + 1]), w: ['VPN = Adresse / 16.', 'Offset = Adresse % 16.', 'Seiten sind 16 Bytes groß.'], e: va + ' = ' + vpn + ' × 16 + ' + off + ' → ' + (ask ? 'VPN **' + vpn + '**.' : 'Offset **' + off + '**.') };
    } },
    { id: 'g3', t: 't4', s: 3, title: 'Schrittweite pro Seite', f: function (r) {
      var ps = u.pick(r, [1024, 2048, 4096, 8192, 16384]), v = ps / 4;
      var code = ['#define PAGESIZE ' + ps, 'int jump = PAGESIZE / sizeof(int);  // int = 4 Bytes'];
      var lines = ['Die Seitengröße ist ' + ps + ' Bytes.', 'So viele ints passen auf eine Seite.'];
      var tok = { '#define': 'Legt einen Namen für eine Konstante fest.', '/': 'Geteilt durch.', '// int = 4 Bytes': 'Kommentar: Ein int belegt 4 Bytes.' }; tok[ps] = 'Seitengröße in Bytes.';
      return { code: code, lines: lines, tok: tok, q: 'Welchen Wert hat **jump**?', a: intOpts(v, [ps, ps / 8, ps / 2]), w: ['Teile durch die Größe eines int.', 'Ein int hat 4 Bytes.', 'Nicht durch 8 teilen.'], e: ps + ' / 4 = **' + v + '**.' };
    } }
  ];

  OSTEP.codeq = OSTEP.codeq || {};
  OSTEP.codeq[19] = { fix: FIX, gen: GEN };
})();
