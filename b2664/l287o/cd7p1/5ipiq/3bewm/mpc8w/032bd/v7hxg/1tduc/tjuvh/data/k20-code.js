/* Kapitel 20 – Code-Test: mehrstufige Page Table (Abb. 20.5, 20.6, Adresse 0x3F80) aus dem Buch + erzeugte Varianten.
   Format wie k31-code.js: code, lines (je Zeile ein kurzer Satz), tok („wort@zeile“ hat Vorrang), q, a (a[0] richtig), w, e, t/s. */
(function () {
  var u = OSTEP.u;
  OSTEP.codeDict = OSTEP.codeDict || {};
  OSTEP.codeDict[20] = {
    'if': 'Führt den nächsten Befehl nur aus, wenn die Bedingung wahr ist.',
    'else': 'Sonst-Zweig: läuft, wenn die Bedingung falsch ist.',
    'sizeof': 'Liefert die Größe in Bytes – hier eines Eintrags.',
    'VPN': 'Virtual Page Number: welche virtuelle Seite.',
    'PDIndex': 'Index ins Page Directory: die oberen Bits der VPN.',
    'PD_MASK': 'Maske für die Page-Directory-Bits der VPN.',
    'PD_SHIFT': 'So weit wird geschoben, bis der PD-Index unten steht.',
    'PDEAddr': 'Adresse des Page-Directory-Eintrags.',
    'PDBR': 'Page-Directory Base Register: Startadresse des Page Directory.',
    'PDE': 'Page Directory Entry: zeigt auf eine Seite der Page Table.',
    'PTIndex': 'Index in die Seite der Page Table: die unteren Bits der VPN.',
    'PT_MASK': 'Maske für die Page-Table-Bits der VPN.',
    'PT_SHIFT': 'So weit wird geschoben, bis der PT-Index unten steht.',
    'PTEAddr': 'Adresse des Page-Table-Eintrags.',
    'PTE': 'Page Table Entry: Übersetzung einer virtuellen Seite.',
    'PFN': 'Physical Frame Number: welcher physische Rahmen.',
    'SHIFT': 'Zahl der Offset-Bits.',
    'AccessMemory': 'Ein Zugriff auf den physischen Speicher.',
    'Valid': 'Valid-Bit: Ist der Eintrag gültig?',
    'False': 'Falsch: Die Bedingung ist nicht erfüllt.',
    'True': 'Wahr: Die Bedingung ist erfüllt.',
    'RaiseException': 'Löst eine Ausnahme aus; das OS übernimmt.',
    'SEGMENTATION_FAULT': 'Zugriff auf eine ungültige Seite.',
    'PROTECTION_FAULT': 'Zugriff verletzt die Schutzbits.',
    'CanAccess': 'Prüft, ob der Zugriff laut Schutzbits erlaubt ist.',
    'ProtectBits': 'Schutzbits: lesen, schreiben, ausführen.',
    'TLB_Insert': 'Trägt die Übersetzung in den TLB ein.',
    'RetryInstruction': 'Führt den Befehl noch einmal aus – jetzt mit TLB-Treffer.',
    'Success': 'Ergebnis der TLB-Suche.',
    'TlbEntry': 'Der gefundene TLB-Eintrag.',
    'TLB_Lookup': 'Sucht die VPN im TLB.',
    'PhysAddr': 'Die fertige physische Adresse.',
    'offset': 'Position des Bytes innerhalb der Seite.',
    'PD': 'Das Page Directory als Liste.',
    'valid': 'Gültiger Eintrag.',
    'invalid': 'Ungültiger Eintrag.',
    'VirtualAddress': 'Die virtuelle Adresse.'
  };

  var I = function (o) { return o; };
  var B = { '&': 'Bitweises Und: lässt nur die Bits der Maske übrig.', '>': 'Teil von >>: schiebt die Bits nach rechts.', '<': 'Teil von <<: schiebt die Bits nach links.', '.': 'Punkt: Feld des Eintrags.', '*': 'Mal: Index mal Eintragsgröße.', '+': 'Plus: Startadresse plus Abstand.', ',': 'Komma: trennt die Werte.' };
  var FIX = [
    I({ id: 'f1', t: 't3', s: 1, title: 'Abb. 20.6 · TLB-Miss, zwei Stufen', code: 'ML',
      q: 'Welche Bits der VPN liefert Zeile 3 im 16-KB-Beispiel?', a: ['Die oberen 4 Bits der VPN', 'Die unteren 4 Bits der VPN', 'Den Offset', 'Alle 8 Bits'],
      w: ['Die liefert Zeile 10 (PTIndex).', 'Der Offset gehört nicht zur VPN.', 'Das Page Directory hat nur 16 Einträge.'],
      e: 'Das Page Directory hat 16 Einträge → die **oberen 4 Bits** der VPN sind der PDIndex.' }),
    I({ id: 'f2', t: 't2', s: 1, title: 'Abb. 20.6 · TLB-Miss, zwei Stufen', code: 'ML',
      q: 'Der PDE ist ungültig. Wird danach noch ein PTE gelesen?', a: ['Nein – sofort Segmentation Fault', 'Ja, immer', 'Ja, aus dem TLB', 'Ja, aber nur beim Schreiben'],
      w: ['Für ungültige PDEs gibt es gar keine Seite der Page Table.', 'Es war ja ein TLB-Miss.', 'Lesen oder Schreiben spielt keine Rolle.'],
      e: 'Zeile 6–7: Ein ungültiger PDE heißt, die ganze Seite der Page Table fehlt → **SEGMENTATION_FAULT**.' }),
    I({ id: 'f3', t: 't3', s: 1, title: 'Abb. 20.6 · TLB-Miss, zwei Stufen', code: 'ML',
      q: 'Warum wird PDE.PFN in Zeile 11 nach links geschoben?', a: ['Aus der Rahmennummer wird so die Startadresse der Seite', 'Um den Offset zu entfernen', 'Um den TLB zu umgehen', 'Weil PFNs negativ sind'],
      w: ['Der Offset kommt hier nicht vor.', 'Mit dem TLB hat das nichts zu tun.', 'Unsinn.'],
      e: 'PFN << SHIFT = PFN × Seitengröße = **Adresse der Seite**, dann + PTIndex × PTE-Größe.' }),
    I({ id: 'f4', t: 't2', s: 3, title: 'Abb. 20.6 · TLB-Miss, zwei Stufen', code: 'ML',
      q: 'Wie viele zusätzliche Speicherzugriffe braucht ein TLB-Miss mit zwei Stufen?', a: ['2 – PDE und PTE', '1', '0', '16'],
      w: ['Eine Stufe bräuchte einen.', 'Ein Miss braucht immer Zugriffe.', 'Unsinn.'],
      e: 'Zeile 5 holt den **PDE**, Zeile 12 den **PTE** – zwei Zugriffe vor dem eigentlichen Datenzugriff.' }),
    I({ id: 'f5', t: 't3', s: 2, title: 'Adresse 0x3F80', code: 'ADDR',
      q: 'Welchen PDIndex hat 0x3F80?', a: ['15', '14', '0', '254'],
      w: ['14 ist der PTIndex.', 'Die oberen Bits sind 1111.', '254 ist die ganze VPN.'],
      e: 'VPN 254 = 1111 1110 → obere 4 Bits **1111 = 15**.' }),
    I({ id: 'f6', t: 't3', s: 2, title: 'Adresse 0x3F80', code: 'ADDR',
      q: 'Welchen PTIndex hat 0x3F80?', a: ['14', '15', '0', '254'],
      w: ['15 ist der PDIndex.', 'Die unteren 4 Bits sind 1110.', '254 ist die ganze VPN.'],
      e: 'VPN 254 = 1111 1110 → untere 4 Bits **1110 = 14**.' }),
    I({ id: 'f7', t: 't3', s: 2, title: 'Adresse 0x3F80', code: 'ADDR',
      q: 'VPN 254 liegt in PFN 55. Welche physische Adresse ergibt sich?', a: ['0x0DC0', '0x3F80', '0x0037', '0x0D80'],
      w: ['Das ist die virtuelle Adresse.', 'Das ist nur die PFN.', 'Rechne 55 × 64 genau.'],
      e: '55 × 64 + 0 = 3520 = **0x0DC0**.' }),
    I({ id: 'f8', t: 't2', s: 2, title: 'Abb. 20.5 · Page Directory', code: 'PDIR',
      q: 'Wie viele Seiten belegt die mehrstufige Page Table hier insgesamt?', a: ['3', '16', '2', '256'],
      w: ['So viele bräuchte die lineare Tabelle.', 'Das Page Directory selbst zählt mit.', 'Das ist die Zahl der Einträge.'],
      e: 'Page Directory + Seiten bei PFN 100 und 101 = **3** statt 16.' }),
    I({ id: 'f9', t: 't3', s: 2, title: 'Abb. 20.5 · Übersetzung', code: 'PDIR',
      q: 'Wohin führt virtuelle Seite 5?', a: ['Zu PFN 59', 'Zu PFN 80', 'Zu einem Segmentation Fault', 'Zu PFN 101'],
      w: ['PFN 80 gehört zu VPN 4.', 'VPN 5 ist gültig (Heap).', 'PFN 101 ist eine Seite der Page Table.'],
      e: 'PDIndex 0 → Seite bei PFN 100 → Eintrag 5 → **PFN 59**.' }),
    I({ id: 'f10', t: 't3', s: 2, title: 'Abb. 20.5 · Übersetzung', code: 'PDIR',
      q: 'Was passiert bei einem Zugriff auf virtuelle Seite 2?', a: ['PDE gültig, aber PTE ungültig → Segmentation Fault', 'PDE ungültig → Segmentation Fault', 'Zugriff auf PFN 23', 'Zugriff auf PFN 100'],
      w: ['PD-Eintrag 0 ist gültig.', 'PFN 23 gehört zu VPN 1.', 'PFN 100 ist eine Seite der Page Table.'],
      e: 'PD-Eintrag 0 ist gültig, doch Eintrag 2 in der Seite bei PFN 100 ist **ungültig**.' }),
    I({ id: 'f11', t: 't2', s: 3, title: 'Abb. 20.6 · TLB-Treffer', code: 'HIT',
      q: 'Wird bei einem TLB-Treffer das Page Directory gelesen?', a: ['Nein', 'Ja, immer', 'Nur bei Schreibzugriffen', 'Nur beim ersten Mal'],
      w: ['Die PFN kommt direkt aus dem TLB.', 'Lesen oder Schreiben spielt keine Rolle.', 'Bei einem Treffer nie.'],
      e: 'Bei einem **Hit** kommt die Übersetzung direkt aus dem TLB – die Stufen kosten nur beim Miss.' }),
    I({ id: 'f12', t: 't3', s: 0, title: 'Das Beispiel: 16 KB, 64-Byte-Seiten', code: 'SETUP',
      q: 'Wie viele Seiten belegt die lineare Page Table dieses Beispiels?', a: ['16', '256', '4', '64'],
      w: ['256 ist die Zahl der Einträge.', 'Rechne 256 / 16.', '64 ist die Seitengröße.'],
      e: '256 Einträge, 16 pro Seite (64 / 4) → **16** Seiten.' })
  ];

  var SHARED = {
    ML: { code: ['else // TLB Miss', '  // first, get page directory entry', '  PDIndex = (VPN & PD_MASK) >> PD_SHIFT', '  PDEAddr = PDBR + (PDIndex * sizeof(PDE))', '  PDE = AccessMemory(PDEAddr)', '  if (PDE.Valid == False)', '    RaiseException(SEGMENTATION_FAULT)', '  else', '    // PDE is valid: now fetch PTE from page table', '    PTIndex = (VPN & PT_MASK) >> PT_SHIFT', '    PTEAddr = (PDE.PFN<<SHIFT) + (PTIndex*sizeof(PTE))', '    PTE = AccessMemory(PTEAddr)', '    if (PTE.Valid == False)', '      RaiseException(SEGMENTATION_FAULT)', '    else if (CanAccess(PTE.ProtectBits) == False)', '      RaiseException(PROTECTION_FAULT)', '    else', '      TLB_Insert(VPN, PTE.PFN, PTE.ProtectBits)', '      RetryInstruction()'],
      lines: ['TLB-Miss: Übersetzung über die Tabellen holen.', 'Kommentar: zuerst den PDE holen.', 'Obere Bits der VPN als Index ins Page Directory.', 'Adresse des PDE berechnen.', 'Erster Speicherzugriff: den PDE lesen.', 'Ist der PDE ungültig …', '… gibt es einen Segmentation Fault.', 'Sonst:', 'Kommentar: PDE gültig, jetzt den PTE holen.', 'Untere Bits der VPN als Index in die Seite der Page Table.', 'Adresse des PTE: Seitenanfang plus Index mal PTE-Größe.', 'Zweiter Speicherzugriff: den PTE lesen.', 'Ist der PTE ungültig …', '… gibt es einen Segmentation Fault.', 'Verbieten die Schutzbits den Zugriff …', '… gibt es einen Protection Fault.', 'Sonst:', 'Übersetzung in den TLB eintragen.', 'Befehl wiederholen.'],
      tok: Object.assign({ '// TLB Miss': 'Buch-Kommentar: TLB-Fehlschlag.', '// first, get page directory entry': 'Buch-Kommentar: zuerst den PDE holen.', '// PDE is valid: now fetch PTE from page table': 'Buch-Kommentar: PDE gültig, jetzt den PTE holen.' }, B) },
    ADDR: { code: ['// 14-Bit-Adressen: 8 Bit VPN (4 PD + 4 PT), 6 Bit Offset', 'VirtualAddress = 0x3F80  // 11 1111 1000 0000'],
      lines: ['Kommentar: Aufteilung der Adresse.', 'Die Adresse des ersten Bytes von VPN 254.'],
      tok: { '// 14-Bit-Adressen: 8 Bit VPN (4 PD + 4 PT), 6 Bit Offset': 'Kommentar: 4 Bit PDIndex, 4 Bit PTIndex, 6 Bit Offset.', '0x3F80': 'Die virtuelle Adresse aus dem Buch.', '// 11 1111 1000 0000': 'Kommentar: dieselbe Adresse binär.' } },
    PDIR: { code: ['// Page Directory: PD[0] → PFN 100, PD[15] → PFN 101, Rest invalid', '// Seite bei PFN 100: VPN 0 → 10, VPN 1 → 23, VPN 4 → 80, VPN 5 → 59', '// Seite bei PFN 101: VPN 254 → 55, VPN 255 → 45', '// alle anderen Einträge: invalid'],
      lines: ['Kommentar: nur zwei gültige PD-Einträge.', 'Kommentar: Code- und Heap-Seiten.', 'Kommentar: die Stack-Seiten.', 'Kommentar: Der Rest ist ungültig.'],
      tok: { '// Page Directory: PD[0] → PFN 100, PD[15] → PFN 101, Rest invalid': 'Kommentar: Einträge 0 und 15 zeigen auf Seiten der Page Table.', '// Seite bei PFN 100: VPN 0 → 10, VPN 1 → 23, VPN 4 → 80, VPN 5 → 59': 'Kommentar: Übersetzungen für die ersten 16 VPNs.', '// Seite bei PFN 101: VPN 254 → 55, VPN 255 → 45': 'Kommentar: Übersetzungen für die letzten 16 VPNs.', '// alle anderen Einträge: invalid': 'Kommentar: alle übrigen Einträge sind ungültig.' } },
    HIT: { code: ['(Success, TlbEntry) = TLB_Lookup(VPN)', 'if (Success == True) // TLB Hit', '  PhysAddr = (TlbEntry.PFN << SHIFT) | offset'],
      lines: ['Im TLB nachsehen.', 'Gefunden: TLB-Treffer.', 'Physische Adresse direkt aus dem TLB bilden.'],
      tok: Object.assign({ '|': 'Bitweises Oder: setzt PFN und Offset zusammen.', '// TLB Hit': 'Buch-Kommentar: TLB-Treffer.' }, B) },
    SETUP: { code: ['// Adressraum 16 KB, Seiten zu 64 Bytes, PTE = 4 Bytes', '// VPN: 8 Bit → 256 Einträge in der linearen Page Table'],
      lines: ['Kommentar: die Annahmen des Beispiels.', 'Kommentar: 2 hoch 8 Einträge.'],
      tok: { '// Adressraum 16 KB, Seiten zu 64 Bytes, PTE = 4 Bytes': 'Kommentar: Größen aus dem Buchbeispiel.', '// VPN: 8 Bit → 256 Einträge in der linearen Page Table': 'Kommentar: 8 Bit VPN ergeben 256 Einträge.' } }
  };
  FIX.forEach(function (x) { if (typeof x.code === 'string') { var sh = SHARED[x.code]; x.code = sh.code; x.lines = sh.lines; x.tok = Object.assign({}, sh.tok, x.tok || {}); } });

  function intOpts(v, c) { var o = [String(v)]; c.concat([v + 1, v - 1, v + 2, v + 3]).forEach(function (x) { if (o.length < 4 && x >= 0 && o.indexOf(String(x)) < 0) o.push(String(x)); }); return o; }
  var hx = function (x) { var s = x.toString(16).toUpperCase(); while (s.length < 4) s = '0' + s; return '0x' + s; };
  var MAP = { 0: 10, 1: 23, 4: 80, 5: 59, 254: 55, 255: 45 };

  var GEN = [
    { id: 'g1', t: 't3', s: 2, title: 'Übersetzen mit zwei Stufen', f: function (r) {
      var vpn = u.pick(r, [0, 1, 4, 5, 254, 255, 2, 3, 100, 253]), off = u.ri(r, 0, 63), va = vpn * 64 + off, pfn = MAP[vpn];
      var code = ['// PD[0] → 100, PD[15] → 101; VPN 0 → 10, 1 → 23, 4 → 80, 5 → 59, 254 → 55, 255 → 45', 'VirtualAddress = ' + hx(va)];
      var lines = ['Kommentar: die Tabellen aus Abbildung 20.5.', 'VPN ' + vpn + ', Offset ' + off + '.'];
      var tok = { '// PD[0] → 100, PD[15] → 101; VPN 0 → 10, 1 → 23, 4 → 80, 5 → 59, 254 → 55, 255 → 45': 'Kommentar: gültige Einträge, alles andere ist ungültig.' }; tok[hx(va)] = 'Die virtuelle Adresse (64-Byte-Seiten).';
      var right = pfn != null ? hx(pfn * 64 + off) : 'Segmentation Fault';
      var opts = [right]; [pfn != null ? 'Segmentation Fault' : hx(va), hx(va), hx(((pfn || 23) * 64) & 0x3FFF), hx((pfn || 10) * 64 + off + 64)].forEach(function (x) { if (opts.length < 4 && opts.indexOf(x) < 0) opts.push(x); });
      return { code: code, lines: lines, tok: tok, q: 'Was ergibt die Übersetzung?', a: opts, w: ['VPN = Adresse / 64, Offset = Adresse % 64.', 'Prüfe, ob die VPN einen gültigen Eintrag hat.', 'Physisch = PFN × 64 + Offset.'], e: pfn != null ? 'VPN ' + vpn + ' → PFN ' + pfn + ' → ' + pfn + ' × 64 + ' + off + ' = **' + right + '**.' : 'VPN ' + vpn + ' hat keinen gültigen Eintrag → **Segmentation Fault**.' };
    } },
    { id: 'g2', t: 't3', s: 1, title: 'PDIndex und PTIndex', f: function (r) {
      var va = u.ri(r, 0, 16383), vpn = va >> 6, pd = vpn >> 4, pt = vpn & 15, ask = u.ri(r, 0, 1);
      var code = ['// 14-Bit-Adressen: 4 Bit PDIndex, 4 Bit PTIndex, 6 Bit Offset', 'VirtualAddress = ' + hx(va) + '  // VPN = ' + vpn];
      var lines = ['Kommentar: Aufteilung der Adresse.', 'Die Adresse mit ihrer VPN.'];
      var tok = { '// 14-Bit-Adressen: 4 Bit PDIndex, 4 Bit PTIndex, 6 Bit Offset': 'Kommentar: obere und untere Hälfte der VPN.' }; tok[hx(va)] = 'Die virtuelle Adresse.'; tok['// VPN = ' + vpn] = 'Kommentar: Die VPN ist ' + vpn + '.';
      var v = ask ? pd : pt;
      return { code: code, lines: lines, tok: tok, q: 'Welchen **' + (ask ? 'PDIndex' : 'PTIndex') + '** hat diese Adresse?', a: intOpts(v, [ask ? pt : pd]), w: ['PDIndex = VPN / 16.', 'PTIndex = VPN % 16.', 'Die VPN hat 8 Bit.'], e: 'VPN ' + vpn + ' = ' + pd + ' × 16 + ' + pt + ' → ' + (ask ? 'PDIndex **' + pd + '**.' : 'PTIndex **' + pt + '**.') };
    } },
    { id: 'g3', t: 't3', s: 0, title: 'Größe des Page Directory', f: function (r) {
      var vb = u.ri(r, 8, 14), ps = u.pick(r, [64, 128, 256, 512]), per = ps / 4, pages = Math.pow(2, vb) / per;
      var code = ['// VPN: ' + vb + ' Bit, Seiten zu ' + ps + ' Bytes, PTE = 4 Bytes'];
      var lines = ['Kommentar: VPN-Breite, Seitengröße und PTE-Größe.'];
      var tok = {}; tok['// VPN: ' + vb + ' Bit, Seiten zu ' + ps + ' Bytes, PTE = 4 Bytes'] = 'Kommentar: 2 hoch ' + vb + ' Einträge, ' + per + ' pro Seite.';
      return { code: code, lines: lines, tok: tok, q: 'Wie viele Einträge braucht das **Page Directory** (ein Eintrag pro Seite der Page Table)?', a: intOpts(pages, [Math.pow(2, vb), per]), w: ['Einträge pro Seite = Seitengröße / 4.', 'Seiten der Page Table = Einträge / Einträge pro Seite.', 'Nicht die Zahl aller PTEs.'], e: '2^' + vb + ' = ' + Math.pow(2, vb) + ' PTEs, ' + per + ' pro Seite → **' + pages + '** PD-Einträge.' };
    } }
  ];

  OSTEP.codeq = OSTEP.codeq || {};
  OSTEP.codeq[20] = { fix: FIX, gen: GEN };
})();
