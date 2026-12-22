/* Kapitel 21 – Code-Test: Page-Fault-Kontrollfluss (Abb. 21.2 Hardware, Abb. 21.3 Software) aus dem Buch + erzeugte Varianten.
   Format wie k31-code.js: code, lines (je Zeile ein kurzer Satz), tok („wort@zeile“ hat Vorrang), q, a (a[0] richtig), w, e, t/s. */
(function () {
  var u = OSTEP.u;
  OSTEP.codeDict = OSTEP.codeDict || {};
  OSTEP.codeDict[21] = {
    'if': 'Führt den nächsten Befehl nur aus, wenn die Bedingung wahr ist.',
    'else': 'Sonst-Zweig: läuft, wenn die Bedingung falsch ist.',
    'while': 'Schleife, die so lange läuft, wie die Bedingung wahr ist.',
    'sizeof': 'Liefert die Größe in Bytes – hier eines PTE.',
    'VPN': 'Virtual Page Number: welche virtuelle Seite.',
    'PTEAddr': 'Adresse des Page-Table-Eintrags.',
    'PTBR': 'Page-Table Base Register: Startadresse der Page Table.',
    'PTE': 'Page Table Entry: Übersetzung einer virtuellen Seite.',
    'AccessMemory': 'Ein Zugriff auf den physischen Speicher.',
    'Valid': 'Valid-Bit: Ist die Seite überhaupt benutzt?',
    'Present': 'Present-Bit: Liegt die Seite gerade im Speicher (1) oder auf der Platte (0)?',
    'present': 'Present-Bit: Die Seite liegt jetzt im Speicher.',
    'True': 'Wahr: Die Bedingung ist erfüllt.',
    'False': 'Falsch: Die Bedingung ist nicht erfüllt.',
    'RaiseException': 'Löst eine Ausnahme aus; das OS übernimmt.',
    'SEGMENTATION_FAULT': 'Zugriff auf eine ungültige Seite.',
    'PROTECTION_FAULT': 'Zugriff verletzt die Schutzbits.',
    'PAGE_FAULT': 'Die Seite ist gültig, liegt aber nicht im Speicher.',
    'CanAccess': 'Prüft, ob der Zugriff laut Schutzbits erlaubt ist.',
    'ProtectBits': 'Schutzbits: lesen, schreiben, ausführen.',
    'TLB_Insert': 'Trägt die Übersetzung in den TLB ein.',
    'RetryInstruction': 'Führt den Befehl noch einmal aus.',
    'PFN': 'Physical Frame Number: welcher physische Rahmen.',
    'FindFreePhysicalPage': 'Sucht einen freien physischen Rahmen; −1 heißt: keiner frei.',
    'EvictPage': 'Wirft eine Seite aus dem Speicher – nach der Ersetzungsstrategie.',
    'DiskRead': 'Liest die Seite von der Platte in den Rahmen; der Prozess blockiert solange.',
    'DiskAddr': 'Plattenadresse der Seite im Swap Space.',
    'free_pages': 'Zahl der freien physischen Rahmen.',
    'LW': 'Low Watermark: Fällt die Zahl freier Seiten darunter, wird aufgeräumt.',
    'HW': 'High Watermark: Bis zu dieser Zahl freier Seiten wird geräumt.',
    'swap_daemon': 'Hintergrund-Thread, der Seiten auslagert.',
    'sleep': 'Wartet, bis wieder Arbeit nötig ist.'
  };

  var I = function (o) { return o; };
  var B = { '.': 'Punkt: Feld des PTE.', '*': 'Mal: VPN mal PTE-Größe.', '+': 'Plus: Startadresse plus Abstand.', ',': 'Komma: trennt die Werte.' };
  var FIX = [
    I({ id: 'f1', t: 't1', s: 3, title: 'Abb. 21.2 · Hardware-Kontrollfluss', code: 'HWF',
      q: 'Wann löst die Hardware einen PAGE_FAULT aus?', a: ['Die Seite ist gültig und erlaubt, aber nicht im Speicher (Present = 0)', 'Die Seite ist ungültig', 'Der Zugriff ist verboten', 'Bei jedem TLB-Miss'],
      w: ['Dann gibt es einen Segmentation Fault.', 'Dann gibt es einen Protection Fault.', 'Liegt die Seite im Speicher, wird nur eingetragen.'],
      e: 'Zeile 13–14: gültig, erlaubt, aber **Present == False** → PAGE_FAULT.' }),
    I({ id: 'f2', t: 't1', s: 3, title: 'Abb. 21.2 · Hardware-Kontrollfluss', code: 'HWF',
      q: 'Was passiert bei einem TLB-Miss, wenn die Seite im Speicher liegt?', a: ['Übersetzung in den TLB eintragen und den Befehl wiederholen', 'Ein Page Fault', 'Die Seite von der Platte laden', 'Ein Segmentation Fault'],
      w: ['Nur wenn Present 0 ist.', 'Sie liegt ja schon im Speicher.', 'Die Seite ist gültig.'],
      e: 'Zeile 9–12: Present == True → **TLB_Insert** und **RetryInstruction**.' }),
    I({ id: 'f3', t: 't1', s: 3, title: 'Abb. 21.2 · Hardware-Kontrollfluss', code: 'HWF',
      q: 'In welcher Reihenfolge prüft die Hardware nach einem TLB-Miss?', a: ['Valid, dann Schutzbits, dann Present', 'Present, dann Valid', 'Schutzbits, dann Valid', 'Nur Present'],
      w: ['Valid kommt zuerst.', 'Erst Valid.', 'Alle drei werden geprüft.'],
      e: 'Zeile 4: **Valid**, Zeile 7: **Schutzbits**, Zeile 9/13: **Present**.' }),
    I({ id: 'f4', t: 't2', s: 0, title: 'Abb. 21.3 · Page-Fault-Handler', code: 'SWF',
      q: 'Was passiert in Zeile 3?', a: ['Es gibt keinen freien Rahmen – eine Seite wird verdrängt', 'Die Seite wird von der Platte gelesen', 'Ein Segmentation Fault', 'Der Befehl wird wiederholt'],
      w: ['Das macht Zeile 4.', 'Den gibt es hier nicht.', 'Das macht Zeile 7.'],
      e: 'PFN == −1 heißt: kein freier Rahmen → **EvictPage** nach der Ersetzungsstrategie.' }),
    I({ id: 'f5', t: 't2', s: 1, title: 'Abb. 21.3 · Page-Fault-Handler', code: 'SWF',
      q: 'Was tut der Prozess, während Zeile 4 läuft?', a: ['Er ist blockiert und wartet auf die Ein-/Ausgabe', 'Er rechnet weiter', 'Er wird beendet', 'Er läuft im Kernel weiter und pollt'],
      w: ['Er braucht die Seite für den nächsten Befehl.', 'Ein Page Fault beendet ihn nicht.', 'Das OS lässt solange andere Prozesse laufen.'],
      e: 'Laut Kommentar **sleep (wait for I/O)**: Der Prozess ist blockiert; das OS kann andere laufen lassen.' }),
    I({ id: 'f6', t: 't2', s: 1, title: 'Abb. 21.3 · Page-Fault-Handler', code: 'SWF',
      q: 'Woher weiß das OS, wo die Seite auf der Platte liegt?', a: ['Aus dem PTE – dort steht die Plattenadresse', 'Aus dem TLB', 'Es durchsucht die ganze Platte', 'Aus dem Programmzähler'],
      w: ['Im TLB stehen nur Übersetzungen im Speicher.', 'Das wäre viel zu langsam.', 'Der PC sagt nur, welcher Befehl lief.'],
      e: 'Zeile 4 nutzt **PTE.DiskAddr**: Bei nicht vorhandenen Seiten speichert der PTE die Plattenadresse.' }),
    I({ id: 'f7', t: 't2', s: 3, title: 'Abb. 21.3 · Page-Fault-Handler', code: 'SWF',
      q: 'Was passiert beim erneuten Versuch nach Zeile 7?', a: ['Ein TLB-Miss, dann wird die jetzt vorhandene Seite in den TLB eingetragen', 'Sofort ein TLB-Treffer', 'Wieder ein Page Fault', 'Ein Segmentation Fault'],
      w: ['Der Handler hat nur die Page Table aktualisiert.', 'Present ist jetzt 1.', 'Die Seite ist gültig.'],
      e: 'Erst gibt es einen **TLB-Miss**; da Present jetzt 1 ist, wird eingetragen – danach folgt der Treffer.' }),
    I({ id: 'f8', t: 't2', s: 3, title: 'Abb. 21.3 · Page-Fault-Handler', code: 'SWF',
      q: 'Welche zwei Felder des PTE setzt der Handler in Zeile 5–6?', a: ['present = True und die neue PFN', 'Valid und ProtectBits', 'DiskAddr und Valid', 'Keine'],
      w: ['Gültig war die Seite schon.', 'Die Plattenadresse bleibt.', 'Doch, zwei Felder.'],
      e: 'Die Seite ist jetzt **vorhanden** und liegt im Rahmen **PFN**.' }),
    I({ id: 'f9', t: 't1', s: 3, title: 'Abb. 21.2 · Hardware-Kontrollfluss', code: 'HWF',
      q: 'Wer behandelt den PAGE_FAULT aus Zeile 14?', a: ['Das Betriebssystem mit seinem Page-Fault-Handler', 'Die Hardware allein', 'Das Programm selbst', 'Die Festplatte'],
      w: ['Sie löst die Ausnahme nur aus.', 'Das Programm merkt nichts davon.', 'Die Platte liefert nur Daten.'],
      e: 'RaiseException springt ins **OS**; dessen Handler (Abb. 21.3) lädt die Seite.' }),
    I({ id: 'f10', t: 't3', s: 1, title: 'Der Swap-Daemon', code: 'DAEMON',
      q: 'Wann beginnt der Swap-Daemon, Seiten auszulagern?', a: ['Wenn weniger als LW Seiten frei sind', 'Wenn der Speicher ganz voll ist', 'Wenn mehr als HW Seiten frei sind', 'Bei jedem Page Fault'],
      w: ['Das OS wartet gerade nicht, bis alles voll ist.', 'Dann gibt es genug freie Seiten.', 'Er läuft im Hintergrund, unabhängig davon.'],
      e: 'Unter der **Low Watermark** wird er aktiv und räumt bis zur **High Watermark**.' }),
    I({ id: 'f11', t: 't3', s: 1, title: 'Der Swap-Daemon', code: 'DAEMON',
      q: 'Wann hört der Swap-Daemon auf?', a: ['Wenn HW Seiten frei sind', 'Wenn LW Seiten frei sind', 'Wenn kein Prozess mehr läuft', 'Nie'],
      w: ['LW ist der Startpunkt.', 'Mit Prozessen hat das nichts zu tun.', 'Er schläft danach wieder.'],
      e: 'Er räumt, bis **HW** Seiten frei sind, und legt sich dann schlafen.' }),
    I({ id: 'f12', t: 't3', s: 2, title: 'Der Swap-Daemon', code: 'DAEMON',
      q: 'Welchen Vorteil hat es, mehrere Seiten auf einmal auszulagern?', a: ['Gebündeltes Schreiben spart Such- und Positionierzeit der Platte', 'Es spart Speicher in der Page Table', 'Es verhindert Page Faults', 'Es gibt keinen'],
      w: ['Die Page Table bleibt gleich groß.', 'Page Faults gibt es weiterhin.', 'Das Buch nennt einen Vorteil.'],
      e: '**Clustering**: Viele Seiten in einem Schwung zu schreiben reduziert Such- und Rotationszeit.' })
  ];

  var SHARED = {
    HWF: { code: ['else // TLB Miss', '  PTEAddr = PTBR + (VPN * sizeof(PTE))', '  PTE = AccessMemory(PTEAddr)', '  if (PTE.Valid == False)', '    RaiseException(SEGMENTATION_FAULT)', '  else', '    if (CanAccess(PTE.ProtectBits) == False)', '      RaiseException(PROTECTION_FAULT)', '    else if (PTE.Present == True)', '      // assuming hardware-managed TLB', '      TLB_Insert(VPN, PTE.PFN, PTE.ProtectBits)', '      RetryInstruction()', '    else if (PTE.Present == False)', '      RaiseException(PAGE_FAULT)'],
      lines: ['TLB-Miss: Übersetzung über die Page Table holen.', 'Adresse des PTE berechnen.', 'PTE aus dem Speicher lesen.', 'Ist die Seite ungültig …', '… gibt es einen Segmentation Fault.', 'Sonst:', 'Verbieten die Schutzbits den Zugriff …', '… gibt es einen Protection Fault.', 'Liegt die Seite im Speicher …', 'Kommentar: angenommen, die Hardware verwaltet den TLB.', '… wird sie in den TLB eingetragen …', '… und der Befehl wiederholt.', 'Liegt sie nicht im Speicher …', '… gibt es einen Page Fault.'],
      tok: Object.assign({ '// TLB Miss': 'Buch-Kommentar: TLB-Fehlschlag.', '// assuming hardware-managed TLB': 'Buch-Kommentar: angenommen, die Hardware verwaltet den TLB.' }, B) },
    SWF: { code: ['PFN = FindFreePhysicalPage()', 'if (PFN == -1)            // no free page found', '  PFN = EvictPage()       // replacement algorithm', 'DiskRead(PTE.DiskAddr, PFN) // sleep (wait for I/O)', 'PTE.present = True        // update page table:', 'PTE.PFN = PFN             // (present/translation)', 'RetryInstruction()        // retry instruction'],
      lines: ['Einen freien Rahmen suchen.', 'Keiner frei?', 'Dann eine Seite verdrängen und ihren Rahmen nehmen.', 'Die Seite von der Platte in den Rahmen lesen.', 'Page Table aktualisieren: Die Seite ist jetzt vorhanden.', 'Und sie liegt in diesem Rahmen.', 'Den Befehl wiederholen.'],
      tok: Object.assign({ '-': 'Minus: −1 heißt „kein freier Rahmen“.', '1': 'Teil von −1.', '// no free page found': 'Buch-Kommentar: kein freier Rahmen gefunden.', '// replacement algorithm': 'Buch-Kommentar: Ersetzungsstrategie.', '// sleep (wait for I/O)': 'Buch-Kommentar: schlafen, auf die Ein-/Ausgabe warten.', '// update page table:': 'Buch-Kommentar: Page Table aktualisieren:', '// (present/translation)': 'Buch-Kommentar: Present-Bit und Übersetzung.', '// retry instruction': 'Buch-Kommentar: Befehl wiederholen.' }, B) },
    DAEMON: { code: ['// swap_daemon (Hintergrund-Thread):', 'if (free_pages < LW)', '  while (free_pages < HW)', '    EvictPage();  // oft mehrere Seiten gebündelt schreiben', 'sleep();'],
      lines: ['Kommentar: Ablauf des Swap-Daemons.', 'Weniger als LW freie Seiten?', 'Dann so lange räumen, bis HW Seiten frei sind.', 'Eine Seite verdrängen – oft gebündelt geschrieben.', 'Danach wieder schlafen.'],
      tok: { '<': 'Kleiner als.', ';': 'Semikolon: Ende der Anweisung.', '// swap_daemon (Hintergrund-Thread):': 'Kommentar: Code des Swap-Daemons.', '// oft mehrere Seiten gebündelt schreiben': 'Kommentar: Clustering spart Plattenzeit.' } }
  };
  FIX.forEach(function (x) { if (typeof x.code === 'string') { var sh = SHARED[x.code]; x.code = sh.code; x.lines = sh.lines; x.tok = Object.assign({}, sh.tok, x.tok || {}); } });

  function intOpts(v, c) { var o = [String(v)]; c.concat([v + 1, v - 1, v + 2, v + 3]).forEach(function (x) { if (o.length < 4 && x >= 0 && o.indexOf(String(x)) < 0) o.push(String(x)); }); return o; }

  var GEN = [
    { id: 'g1', t: 't1', s: 3, title: 'Welche Ausnahme?', f: function (r) {
      var v = u.ri(r, 0, 1), a = u.ri(r, 0, 1), p = u.ri(r, 0, 1);
      var code = ['// TLB-Miss; PTE: Valid = ' + v + ', Zugriff erlaubt = ' + a + ', Present = ' + p, 'PTE = AccessMemory(PTEAddr)'];
      var lines = ['Kommentar: die Bits des PTE.', 'PTE aus dem Speicher lesen.'];
      var tok = Object.assign({}, B); tok['// TLB-Miss; PTE: Valid = ' + v + ', Zugriff erlaubt = ' + a + ', Present = ' + p] = 'Kommentar: Valid ' + v + ', erlaubt ' + a + ', Present ' + p + '.';
      var res = !v ? 'Segmentation Fault' : !a ? 'Protection Fault' : !p ? 'Page Fault' : 'TLB_Insert und Befehl wiederholen';
      var opts = [res]; ['Segmentation Fault', 'Protection Fault', 'Page Fault', 'TLB_Insert und Befehl wiederholen'].forEach(function (o) { if (opts.indexOf(o) < 0) opts.push(o); });
      return { code: code, lines: lines, tok: tok, q: 'Was passiert laut Abbildung 21.2?', a: opts, w: ['Zuerst wird Valid geprüft.', 'Dann die Schutzbits.', 'Zuletzt das Present-Bit.'], e: 'Prüfreihenfolge Valid → Schutzbits → Present ergibt: **' + res + '**.' };
    } },
    { id: 'g2', t: 't2', s: 2, title: 'Freier Rahmen oder verdrängen?', f: function (r) {
      var free = u.ri(r, 0, 1), f = u.ri(r, 3, 60);
      var code = ['PFN = FindFreePhysicalPage()  // liefert ' + (free ? f : -1), 'if (PFN == -1)', '  PFN = EvictPage()'];
      var lines = ['Freien Rahmen suchen: Ergebnis ' + (free ? f : '−1') + '.', 'Keiner frei?', 'Dann eine Seite verdrängen.'];
      var tok = Object.assign({ '-': 'Minus: −1 heißt „kein freier Rahmen“.', '1': 'Teil von −1.' }, B); tok['// liefert ' + (free ? f : -1)] = free ? 'Kommentar: Rahmen ' + f + ' ist frei.' : 'Kommentar: kein Rahmen frei.';
      return { code: code, lines: lines, tok: tok, q: 'Wird **EvictPage** aufgerufen?', a: free ? ['Nein, Rahmen ' + f + ' ist frei', 'Ja', 'Ja, zweimal', 'Es gibt einen Segmentation Fault'] : ['Ja, weil kein Rahmen frei ist', 'Nein', 'Nein, der Prozess wird beendet', 'Es gibt einen Segmentation Fault'], w: ['Prüfe den Rückgabewert.', 'Nur bei −1 wird verdrängt.', 'Ein Page Fault ist kein Segmentation Fault.'], e: free ? 'Es gibt einen freien Rahmen → **kein** Verdrängen.' : 'Rückgabe −1 → **EvictPage** nach der Ersetzungsstrategie.' };
    } },
    { id: 'g3', t: 't3', s: 1, title: 'Watermarks', f: function (r) {
      var lw = u.ri(r, 5, 20), hw = lw + u.ri(r, 10, 40), fr = u.ri(r, 0, lw - 1), v = hw - fr;
      var code = ['// LW = ' + lw + ', HW = ' + hw + ', frei = ' + fr, 'if (free_pages < LW)', '  while (free_pages < HW)', '    EvictPage();'];
      var lines = ['Kommentar: Grenzen und aktueller Stand.', 'Weniger als LW frei – der Daemon wird aktiv.', 'Räumen, bis HW Seiten frei sind.', 'Je Aufruf eine Seite frei machen.'];
      var tok = { '<': 'Kleiner als.', ';': 'Semikolon: Ende der Anweisung.' }; tok['// LW = ' + lw + ', HW = ' + hw + ', frei = ' + fr] = 'Kommentar: LW ' + lw + ', HW ' + hw + ', frei ' + fr + '.';
      return { code: code, lines: lines, tok: tok, q: 'Wie viele Seiten verdrängt der Swap-Daemon (eine je EvictPage)?', a: intOpts(v, [hw - lw, lw - fr]), w: ['Er räumt bis HW, nicht bis LW.', 'Ausgangspunkt sind die freien Seiten.', 'Rechne HW − frei.'], e: hw + ' − ' + fr + ' = **' + v + '** Seiten.' };
    } }
  ];

  OSTEP.codeq = OSTEP.codeq || {};
  OSTEP.codeq[21] = { fix: FIX, gen: GEN };
})();
