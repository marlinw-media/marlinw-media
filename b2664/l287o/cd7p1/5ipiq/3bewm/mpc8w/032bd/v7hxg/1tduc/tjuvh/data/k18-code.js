/* Kapitel 18 – Code-Test: Übersetzung mit Paging (Abb. 18.6), movl 21 und die Array-Schleife aus dem Buch + erzeugte Varianten.
   Format wie k31-code.js: code, lines (je Zeile ein kurzer Satz), tok („wort@zeile“ hat Vorrang), q, a (a[0] richtig), w, e, t/s. */
(function () {
  var u = OSTEP.u;
  OSTEP.codeDict = OSTEP.codeDict || {};
  OSTEP.codeDict[18] = {
    'if': 'Führt den nächsten Befehl nur aus, wenn die Bedingung wahr ist.',
    'else': 'Sonst-Zweig: läuft, wenn die Bedingung falsch ist.',
    'for': 'Zählschleife: Start, Bedingung und Schritt.',
    'int': 'C-Datentyp für ganze Zahlen (4 Bytes).',
    'sizeof': 'Liefert die Größe in Bytes – hier die Größe eines PTE.',
    'VPN': 'Virtual Page Number: welche virtuelle Seite.',
    'VirtualAddress': 'Die virtuelle Adresse, die das Programm benutzt.',
    'VPN_MASK': 'Maske, die nur die VPN-Bits der Adresse übrig lässt.',
    'SHIFT': 'Zahl der Offset-Bits: so weit wird geschoben.',
    'PFN_SHIFT': 'So weit wird die PFN nach links geschoben – gleich der Zahl der Offset-Bits.',
    'PTEAddr': 'Physische Adresse des gesuchten Page-Table-Eintrags.',
    'PTBR': 'Page-Table Base Register: Startadresse der Page Table im Speicher.',
    'PTE': 'Page Table Entry: ein Eintrag der Page Table.',
    'AccessMemory': 'Ein Zugriff auf den physischen Speicher.',
    'Valid': 'Valid-Bit: Ist diese Seite überhaupt benutzt?',
    'False': 'Falsch: Die Bedingung ist nicht erfüllt.',
    'RaiseException': 'Löst eine Ausnahme aus; das OS übernimmt.',
    'SEGMENTATION_FAULT': 'Zugriff auf eine ungültige Seite.',
    'PROTECTION_FAULT': 'Zugriff verletzt die Schutzbits.',
    'CanAccess': 'Prüft, ob der Zugriff laut Schutzbits erlaubt ist.',
    'ProtectBits': 'Schutzbits: lesen, schreiben, ausführen.',
    'offset': 'Position des Bytes innerhalb der Seite.',
    'OFFSET_MASK': 'Maske, die nur die Offset-Bits übrig lässt.',
    'PhysAddr': 'Die fertige physische Adresse.',
    'PFN': 'Physical Frame Number: welcher physische Rahmen.',
    'Register': 'Das Zielregister, in das der Wert geladen wird.',
    '|': 'Bitweises Oder: setzt PFN und Offset zusammen.',
    'movl': 'x86-Befehl: kopiert einen 4-Byte-Wert.',
    'incl': 'x86-Befehl: erhöht einen Wert um 1.',
    'cmpl': 'x86-Befehl: vergleicht zwei Werte.',
    'jne': 'x86-Befehl: springt, wenn der Vergleich „ungleich“ ergab.',
    'eax': 'Register eax: hier der Array-Index i.',
    'edi': 'Register edi: die Startadresse des Arrays.',
    '$': 'Dollarzeichen: Danach folgt ein fester Wert.',
    'array': 'Das Array mit 1000 ints.',
    'i': 'Schleifenzähler und Array-Index.',
    '...': 'Auslassung: Hier steht Code, der für die Aufgabe keine Rolle spielt.'
  };

  var I = function (o) { return o; };
  var B = { '&': 'Bitweises Und: lässt nur die Bits der Maske übrig.', '>': 'Teil von >>: schiebt die Bits nach rechts.', '<': 'Teil von <<: schiebt die Bits nach links.', '.': 'Punkt: Feld des PTE.' };
  var ASM = { '%': 'Prozentzeichen: Danach folgt ein Registername.', ',': 'Komma: trennt die Operanden.', '(': 'Klammer: berechnet eine Speicheradresse.', ')': 'Ende der Adressberechnung.' };
  var FIX = [
    I({ id: 'f1', t: 't2', s: 1, title: 'movl 21, %eax', code: 'MOV21',
      q: 'Adressraum 64 Bytes, Seiten 16 Bytes. Welche VPN hat Adresse 21?', a: ['1', '0', '2', '5'],
      w: ['21 liegt nicht in Seite 0 (0–15).', 'Seite 2 beginnt bei 32.', '5 ist der Offset.'],
      e: '21 = 010101: obere 2 Bits **01** → VPN **1**.' }),
    I({ id: 'f2', t: 't2', s: 1, title: 'movl 21, %eax', code: 'MOV21',
      q: 'Welchen Offset hat Adresse 21?', a: ['5', '1', '21', '16'],
      w: ['1 ist die VPN.', 'Der Offset ist kleiner als die Seitengröße.', '16 ist die Seitengröße.'],
      e: 'Untere 4 Bits **0101** = **5**.' }),
    I({ id: 'f3', t: 't2', s: 2, title: 'movl 21, %eax', code: 'MOV21',
      q: 'VPN 1 liegt in PFN 7. Welche physische Adresse ergibt sich?', a: ['117', '21', '112', '71'],
      w: ['Das ist die virtuelle Adresse.', 'Der Offset 5 fehlt.', 'Die Ziffern werden nicht aneinandergehängt.'],
      e: 'PFN 7 × 16 + Offset 5 = **117** (binär 1110101).' }),
    I({ id: 'f4', t: 't4', s: 1, title: 'Abb. 18.6 · Zugriff mit Paging', code: 'PAGING',
      q: 'Welchen Wert hat VPN_MASK im 64-Byte-Beispiel?', a: ['0x30', '0x0F', '0x3F', '0x10'],
      w: ['Das ist die Offset-Maske.', 'Das sind alle 6 Bits.', 'Das wäre nur ein Bit.'],
      e: 'Die oberen 2 von 6 Bits: binär 110000 = **0x30**.' }),
    I({ id: 'f5', t: 't4', s: 1, title: 'Abb. 18.6 · Zugriff mit Paging', code: 'PAGING',
      q: 'Welchen Wert hat SHIFT im 64-Byte-Beispiel?', a: ['4', '2', '6', '16'],
      w: ['2 ist die Zahl der VPN-Bits.', '6 sind alle Bits.', '16 ist die Seitengröße.'],
      e: 'SHIFT = Zahl der Offset-Bits = **4** (16-Byte-Seiten).' }),
    I({ id: 'f6', t: 't4', s: 0, title: 'Abb. 18.6 · Zugriff mit Paging', code: 'PAGING',
      q: 'Was berechnet Zeile 5?', a: ['Die physische Adresse des PTE in der Page Table', 'Die physische Adresse der Daten', 'Die VPN', 'Den Offset'],
      w: ['Die entsteht erst in Zeile 18.', 'Die stammt aus Zeile 2.', 'Der entsteht in Zeile 17.'],
      e: 'Startadresse der Page Table + VPN × Größe eines PTE = **Adresse des PTE**.' }),
    I({ id: 'f7', t: 't3', s: 2, title: 'Abb. 18.6 · Zugriff mit Paging', code: 'PAGING',
      q: 'Was passiert, wenn das Valid-Bit des PTE nicht gesetzt ist?', a: ['Eine Ausnahme: Segmentation Fault', 'Ein Protection Fault', 'Die Adresse wird trotzdem übersetzt', 'Der PTE wird neu angelegt'],
      w: ['Das kommt bei verbotenem Zugriff auf eine gültige Seite.', 'Ungültige Seiten werden nicht übersetzt.', 'Das OS legt hier nichts an.'],
      e: 'Zeile 11–12: Ungültige Seite → **SEGMENTATION_FAULT**.' }),
    I({ id: 'f8', t: 't3', s: 2, title: 'Abb. 18.6 · Zugriff mit Paging', code: 'PAGING',
      q: 'Wann gibt es einen PROTECTION_FAULT?', a: ['Wenn die Seite gültig ist, die Schutzbits den Zugriff aber verbieten', 'Wenn die Seite ungültig ist', 'Bei jedem Schreibzugriff', 'Nie'],
      w: ['Das ist der Segmentation Fault.', 'Nur wenn Schreiben verboten ist.', 'Zeile 13–14 prüft das.'],
      e: 'CanAccess prüft die **ProtectBits**; ist der Zugriff verboten → PROTECTION_FAULT.' }),
    I({ id: 'f9', t: 't4', s: 1, title: 'Abb. 18.6 · Zugriff mit Paging', code: 'PAGING',
      q: 'Wie entsteht in Zeile 18 die physische Adresse?', a: ['PFN nach links schieben und mit dem Offset verodern', 'VPN plus PFN', 'Offset mal PFN', 'PTBR plus Offset'],
      w: ['Die VPN wird durch die PFN ersetzt.', 'Es wird nicht multipliziert.', 'PTBR braucht man nur für den PTE.'],
      e: '(PFN << SHIFT) | offset: Die **PFN ersetzt die VPN**, der Offset bleibt.' }),
    I({ id: 'f10', t: 't4', s: 2, title: 'Die Array-Schleife in x86', code: 'LOOP',
      q: 'Was enthält %eax in dieser Schleife?', a: ['Den Array-Index i', 'Die Startadresse des Arrays', 'Den Wert 0', 'Die Zahl 1000'],
      w: ['Die steht in %edi.', '0 wird geschrieben, steht aber nicht in eax.', '1000 ist der Vergleichswert 0x03e8.'],
      e: 'incl erhöht **%eax**, also den **Index i**; %edi hält die Startadresse.' }),
    I({ id: 'f11', t: 't4', s: 2, title: 'Die Array-Schleife in x86', code: 'LOOP',
      q: 'Warum steht in Zeile 1 die 4 in (%edi,%eax,4)?', a: ['Jeder int belegt 4 Bytes', 'Weil die Schleife viermal läuft', 'Weil die Seite 4 KB groß ist', 'Weil es 4 Befehle sind'],
      w: ['Sie läuft 1000-mal.', 'Die Seite ist hier 1 KB groß.', 'Die Zahl der Befehle spielt keine Rolle.'],
      e: 'Adresse = edi + eax × **4**, weil jedes Array-Element ein int mit 4 Bytes ist.' }),
    I({ id: 'f12', t: 't4', s: 3, title: 'Die Array-Schleife in x86', code: 'LOOP',
      q: 'Wie viele Speicherzugriffe macht ein Schleifendurchlauf mit Paging?', a: ['10', '4', '5', '1'],
      w: ['4 sind nur die Befehlsholungen.', '5 sind die echten Zugriffe ohne Übersetzung.', 'Viel mehr.'],
      e: '4 Befehle + 1 Array-Zugriff = 5, und jeder braucht einen PTE-Zugriff → **10**.' })
  ];

  var SHARED = {
    MOV21: { code: ['// VP0 → PF3, VP1 → PF7, VP2 → PF5, VP3 → PF2', 'movl 21, %eax'],
      lines: ['Kommentar: die Page Table aus Abbildung 18.4.', 'Den Wert an virtueller Adresse 21 nach eax laden.'],
      tok: Object.assign({ '21': 'Die virtuelle Adresse 21 (binär 010101).', '// VP0 → PF3, VP1 → PF7, VP2 → PF5, VP3 → PF2': 'Kommentar: virtuelle Seite → physischer Rahmen.' }, ASM) },
    PAGING: { code: ['// Extract the VPN from the virtual address', 'VPN = (VirtualAddress & VPN_MASK) >> SHIFT', '', '// Form the address of the page-table entry (PTE)', 'PTEAddr = PTBR + (VPN * sizeof(PTE))', '', '// Fetch the PTE', 'PTE = AccessMemory(PTEAddr)', '', '// Check if process can access the page', 'if (PTE.Valid == False)', '  RaiseException(SEGMENTATION_FAULT)', 'else if (CanAccess(PTE.ProtectBits) == False)', '  RaiseException(PROTECTION_FAULT)', 'else', '  // Access OK: form physical address and fetch it', '  offset = VirtualAddress & OFFSET_MASK', '  PhysAddr = (PTE.PFN << PFN_SHIFT) | offset', '  Register = AccessMemory(PhysAddr)'],
      lines: ['Kommentar: VPN aus der Adresse holen.', 'VPN-Bits ausmaskieren und nach unten schieben.', 'Leerzeile.', 'Kommentar: Adresse des PTE bilden.', 'Startadresse plus VPN mal PTE-Größe.', 'Leerzeile.', 'Kommentar: PTE holen.', 'Ein zusätzlicher Speicherzugriff: den PTE lesen.', 'Leerzeile.', 'Kommentar: Darf der Prozess zugreifen?', 'Ist die Seite ungültig …', '… gibt es einen Segmentation Fault.', 'Verbieten die Schutzbits den Zugriff …', '… gibt es einen Protection Fault.', 'Sonst ist alles in Ordnung:', 'Kommentar: physische Adresse bilden und zugreifen.', 'Offset aus der Adresse holen.', 'PFN nach oben schieben und den Offset dazusetzen.', 'Der eigentliche Zugriff auf die Daten.'],
      tok: Object.assign({ '*': 'Mal: VPN mal PTE-Größe.', '+': 'Plus: Startadresse plus Abstand.', '// Extract the VPN from the virtual address': 'Buch-Kommentar: die VPN aus der Adresse holen.', '// Form the address of the page-table entry (PTE)': 'Buch-Kommentar: die Adresse des PTE bilden.', '// Fetch the PTE': 'Buch-Kommentar: den PTE holen.', '// Check if process can access the page': 'Buch-Kommentar: prüfen, ob der Zugriff erlaubt ist.', '// Access OK: form physical address and fetch it': 'Buch-Kommentar: Zugriff ok, physische Adresse bilden und holen.' }, B) },
    LOOP: { code: ['1024 movl $0x0,(%edi,%eax,4)', '1028 incl %eax', '1032 cmpl $0x03e8,%eax', '1036 jne 1024'],
      lines: ['0 in array[i] schreiben: Adresse = edi + eax × 4.', 'i um 1 erhöhen.', 'i mit 1000 (0x03e8) vergleichen.', 'Noch nicht gleich: zurück zum Schleifenanfang.'],
      tok: Object.assign({ '1024@1': 'Virtuelle Adresse des ersten Befehls.', '1028': 'Adresse des zweiten Befehls (je 4 Bytes angenommen).', '1032': 'Adresse des dritten Befehls.', '1036': 'Adresse des vierten Befehls.', '1024@4': 'Sprungziel: zurück zum ersten Befehl.', '0x0': 'Der Wert 0, der geschrieben wird.', '4': 'Faktor 4: ein int hat 4 Bytes.', '0x03e8': 'Hexadezimal für 1000.' }, ASM) }
  };
  FIX.forEach(function (x) { if (typeof x.code === 'string') { var sh = SHARED[x.code]; x.code = sh.code; x.lines = sh.lines; x.tok = Object.assign({}, sh.tok, x.tok || {}); } });

  function intOpts(v, c) { var o = [String(v)]; c.concat([v + 1, v - 1, v + 16, v + 2]).forEach(function (x) { if (o.length < 4 && x >= 0 && o.indexOf(String(x)) < 0) o.push(String(x)); }); return o; }
  var hx = function (x) { return '0x' + x.toString(16).toUpperCase(); };

  var GEN = [
    { id: 'g1', t: 't2', s: 2, title: 'Übersetzen im 64-Byte-Adressraum', f: function (r) {
      var PT = [3, 7, 5, 2], va = u.ri(r, 0, 63), vpn = va >> 4, off = va & 15, pa = PT[vpn] * 16 + off;
      var code = ['// VP0 → PF3, VP1 → PF7, VP2 → PF5, VP3 → PF2 (Seiten zu 16 Bytes)', 'movl ' + va + ', %eax'];
      var lines = ['Kommentar: die Page Table aus Abbildung 18.4.', 'Wert an virtueller Adresse ' + va + ' laden.'];
      var tok = Object.assign({ '// VP0 → PF3, VP1 → PF7, VP2 → PF5, VP3 → PF2 (Seiten zu 16 Bytes)': 'Kommentar: virtuelle Seite → physischer Rahmen.' }, ASM); tok[va] = 'Die virtuelle Adresse.';
      return { code: code, lines: lines, tok: tok, q: 'Auf welche **physische** Adresse wird zugegriffen?', a: intOpts(pa, [va, PT[vpn] * 16, vpn * 16 + off + 16]), w: ['VPN = Adresse / 16, Offset = Adresse % 16.', 'Die PFN ersetzt die VPN.', 'Der Offset bleibt gleich.'], e: va + ' → VPN ' + vpn + ', Offset ' + off + ' → PFN ' + PT[vpn] + ' → ' + PT[vpn] + ' × 16 + ' + off + ' = **' + pa + '**.' };
    } },
    { id: 'g2', t: 't4', s: 1, title: 'Maske und Shift', f: function (r) {
      var bits = u.ri(r, 6, 10), ob = u.ri(r, 2, bits - 2), vb = bits - ob, mask = ((1 << vb) - 1) << ob, ask = u.ri(r, 0, 1);
      var code = ['// ' + bits + '-Bit-Adressen, Seiten zu ' + (1 << ob) + ' Bytes', 'VPN = (VirtualAddress & VPN_MASK) >> SHIFT'];
      var lines = ['Kommentar: Adressbreite und Seitengröße.', 'VPN-Bits ausmaskieren und nach unten schieben.'];
      var tok = Object.assign({}, B); tok['// ' + bits + '-Bit-Adressen, Seiten zu ' + (1 << ob) + ' Bytes'] = 'Kommentar: ' + bits + ' Adressbits, ' + ob + ' davon für den Offset.';
      if (ask) return { code: code, lines: lines, tok: tok, q: 'Welchen Wert hat **SHIFT**?', a: intOpts(ob, [vb, bits]), w: ['SHIFT ist die Zahl der Offset-Bits.', 'Seitengröße = 2 hoch Offset-Bits.', 'Nicht die Zahl der VPN-Bits.'], e: (1 << ob) + ' = 2^' + ob + ' → SHIFT = **' + ob + '**.' };
      var off = (1 << ob) - 1, all = (1 << bits) - 1;
      var opts = [hx(mask)]; [hx(off), hx(all), hx(mask >> 1), hx((mask << 1) & all)].forEach(function (x) { if (opts.length < 4 && opts.indexOf(x) < 0) opts.push(x); });
      return { code: code, lines: lines, tok: tok, q: 'Welchen Wert hat **VPN_MASK**?', a: opts, w: ['Das wäre die Offset-Maske.', 'Die Maske deckt nur die oberen ' + vb + ' Bits ab.', 'Zähle die Bits genau.'], e: 'Obere ' + vb + ' von ' + bits + ' Bits gesetzt → **' + hx(mask) + '**.' };
    } },
    { id: 'g3', t: 't4', s: 2, title: 'Auf welcher Seite liegt array[i]?', f: function (r) {
      var i = u.ri(r, 0, 999), va = 40000 + 4 * i, vpn = Math.floor(va / 1024);
      var code = ['// array beginnt bei virtueller Adresse 40000, Seiten zu 1 KB', 'array[' + i + '] = 0;'];
      var lines = ['Kommentar: Lage des Arrays und Seitengröße.', 'Element ' + i + ' auf 0 setzen.'];
      var tok = { '[': 'Eckige Klammer: Index im Array.', ']': 'Ende des Index.', '0': 'Der Wert 0, der geschrieben wird.', '// array beginnt bei virtueller Adresse 40000, Seiten zu 1 KB': 'Kommentar: Startadresse 40000, 1024 Bytes pro Seite.' }; tok[i] = 'Der Index im Array.';
      return { code: code, lines: lines, tok: tok, q: 'Auf welcher **virtuellen Seite (VPN)** liegt array[' + i + ']?', a: intOpts(vpn, [39, 42, Math.floor((40000 + i) / 1024)]), w: ['Adresse = 40000 + 4 × i.', 'Teile durch 1024 und runde ab.', 'Das Array liegt auf VPN 39 bis 42.'], e: '40000 + 4 × ' + i + ' = ' + va + ' → ' + va + ' / 1024 → **VPN ' + vpn + '**.' };
    } }
  ];

  OSTEP.codeq = OSTEP.codeq || {};
  OSTEP.codeq[18] = { fix: FIX, gen: GEN };
})();
