/* Kapitel 36 – Code-Test: kanonisches Protokoll + xv6-IDE-Treiber (Abb. 36.6) + erzeugte Varianten.
   Format wie k31-code.js: code, lines (je Zeile ein kurzer Satz), tok („wort@zeile“ hat Vorrang), q, a (a[0] richtig), w, e, t/s. */
(function () {
  var u = OSTEP.u;
  OSTEP.codeDict = OSTEP.codeDict || {};
  OSTEP.codeDict[36] = {
    'void': 'Bedeutet „kein Wert“: Die Funktion gibt nichts zurück.',
    'int': 'C-Datentyp für ganze Zahlen.',
    'static': 'Die Funktion ist nur in dieser Datei sichtbar.',
    'struct': 'Leitet einen Strukturtyp ein, hier struct buf.',
    'while': 'Schleife, die die Bedingung nach jedem Durchlauf **erneut prüft**.',
    'for': 'Zählschleife: Start, Bedingung und Schritt.',
    'if': 'Führt den nächsten Befehl nur aus, wenn die Bedingung wahr ist.',
    'else': 'Sonst-Zweig: läuft, wenn die if-Bedingung falsch ist.',
    'return': 'Beendet die Funktion und gibt den Wert dahinter zurück.',
    '#define': 'Legt einen Namen für eine Konstante fest.',
    'buf': 'Puffer für eine Plattenanfrage (Sektor, Daten, Flags).',
    'b': 'Zeiger auf den Puffer der aktuellen Anfrage.',
    'sector': 'Nummer des Sektors, der gelesen oder geschrieben wird.',
    'dev': 'Nummer des Laufwerks (0 oder 1).',
    'flags': 'Zustandsbits der Anfrage, etwa B_DIRTY und B_VALID.',
    'data': 'Die Daten des Puffers (ein Sektor, 512 Bytes).',
    'qnext': 'Zeiger auf die nächste Anfrage in der Warteschlange.',
    'B_DIRTY': 'Flag: Der Puffer soll auf die Platte geschrieben werden.',
    'B_VALID': 'Flag: Der Puffer enthält gültige Daten von der Platte.',
    'IDE_CMD_WRITE': 'Befehlscode für „Sektor schreiben“.',
    'IDE_CMD_READ': 'Befehlscode für „Sektor lesen“.',
    'IDE_BSY': 'Bit BUSY im Status-Register: Laufwerk beschäftigt.',
    'IDE_DRDY': 'Bit READY im Status-Register: Laufwerk bereit.',
    'inb': 'x86-Befehl in: liest ein Byte von einer I/O-Adresse.',
    'outb': 'x86-Befehl out: schreibt ein Byte an eine I/O-Adresse.',
    'outsl': 'Schreibt mehrere 4-Byte-Wörter an eine I/O-Adresse.',
    'insl': 'Liest mehrere 4-Byte-Wörter von einer I/O-Adresse.',
    'ide_wait_ready': 'Wartet per Polling, bis das Laufwerk bereit ist.',
    'ide_start_request': 'Schickt eine Anfrage (und beim Schreiben die Daten) an die Platte.',
    'ide_rw': 'Reiht eine Anfrage ein und wartet, bis sie erledigt ist.',
    'ide_intr': 'Läuft beim Interrupt: holt Daten, weckt den Prozess, startet die nächste Anfrage.',
    'acquire': 'Holt ein Lock.',
    'release': 'Gibt ein Lock frei.',
    'ide_lock': 'Lock, das die Warteschlange des Treibers schützt.',
    'ide_queue': 'Warteschlange der Plattenanfragen; vorne steht die laufende.',
    'pp': 'Zeiger auf einen Zeiger: läuft durch die Warteschlange.',
    'sleep': 'Legt den Prozess schlafen und gibt dabei das Lock frei.',
    'wakeup': 'Weckt Prozesse, die auf diesen Puffer warten.',
    'r': 'Der gelesene Wert des Status-Registers.',
    '0x1f0': 'I/O-Adresse des Data Port.',
    '0x1f2': 'I/O-Adresse der Sektoranzahl.',
    '0x1f3': 'I/O-Adresse für das untere LBA-Byte.',
    '0x1f4': 'I/O-Adresse für das mittlere LBA-Byte.',
    '0x1f5': 'I/O-Adresse für das obere LBA-Byte.',
    '0x1f6': 'I/O-Adresse für Laufwerk und oberste LBA-Bits.',
    '0x1f7': 'I/O-Adresse des Command/Status-Registers.',
    '0x3f6': 'I/O-Adresse des Control-Registers.',
    '0xff': 'Maske 0xff: behält nur das unterste Byte.',
    '0x0f': 'Maske 0x0f: behält nur die untersten 4 Bits.',
    '0xe0': 'Feste Bits für Register 0x1f6 (LBA-Modus).',
    '...': 'Auslassung: Hier steht Code, der für die Aufgabe keine Rolle spielt.',
    '|': 'Bitweises Oder: setzt Bits zusammen.',
    '~': 'Bitweises Nicht: kehrt alle Bits um.'
  };

  var I = function (o) { return o; };
  var FIX = [
    I({ id: 'f1', t: 't2', s: 3, title: 'Das kanonische Protokoll', code: 'PROTO',
      q: 'In welchen Zeilen pollt das OS das Gerät?', a: ['In Zeile 1 und Zeile 6', 'Nur in Zeile 4', 'In Zeile 3 und 4', 'Nirgends'],
      w: ['Zeile 4 schreibt den Befehl.', 'Dort werden Daten und Befehl geschrieben.', 'Doch: die beiden while-Schleifen.'],
      e: 'Die beiden while-Schleifen lesen **immer wieder STATUS** – das ist Polling.' }),
    I({ id: 'f2', t: 't2', s: 3, title: 'Das kanonische Protokoll', code: 'PROTO',
      q: 'Welche Zeile startet das Gerät?', a: ['Zeile 4: Befehl ins COMMAND-Register', 'Zeile 3: Daten ins DATA-Register', 'Zeile 1: STATUS lesen', 'Zeile 6: STATUS lesen'],
      w: ['Daten allein starten nichts.', 'Das ist nur Warten.', 'Dann ist das Gerät schon fertig.'],
      e: 'Mit dem Befehl weiß das Gerät **implizit**, dass die Daten da sind, und legt los.' }),
    I({ id: 'f3', t: 't6', s: 3, title: 'Abb. 36.6 · ide_wait_ready', code: 'WAIT',
      q: 'Wann endet die Schleife in Zeile 2?', a: ['Wenn das Laufwerk nicht BUSY und READY ist', 'Wenn das Laufwerk BUSY ist', 'Nach genau einem Durchlauf', 'Nie'],
      w: ['Solange BUSY, läuft sie weiter.', 'Sie läuft, solange die Bedingung wahr ist.', 'Sie endet, sobald das Laufwerk bereit ist.'],
      e: 'Die Bedingung ist wahr bei BUSY **oder** nicht READY – sie endet erst bei **nicht BUSY und READY**.' }),
    I({ id: 'f4', t: 't6', s: 3, title: 'Abb. 36.6 · ide_start_request', code: 'START',
      q: 'Welche Zeile sagt der Platte, wie viele Sektoren übertragen werden?', a: ['Zeile 4: outb(0x1f2, 1)', 'Zeile 3: outb(0x3f6, 0)', 'Zeile 5: outb(0x1f3, …)', 'Zeile 11: outb(0x1f7, …)'],
      w: ['Das ist das Control-Register.', 'Das ist das untere LBA-Byte.', 'Das ist der Befehl.'],
      e: 'Register **0x1f2** ist die Sektoranzahl – hier **1** Sektor.' }),
    I({ id: 'f5', t: 't6', s: 3, title: 'Abb. 36.6 · ide_start_request', code: 'START',
      q: 'Was passiert bei einem Schreibauftrag (B_DIRTY gesetzt)?', a: ['WRITE-Befehl an 0x1f7, dann 512/4 Wörter an den Data Port', 'Nur der READ-Befehl wird geschickt', 'Es wird nichts geschickt', 'Die Daten kommen per Interrupt'],
      w: ['Das ist der else-Zweig für Lesen.', 'Der if-Zweig schickt Befehl und Daten.', 'Beim Schreiben schickt ide_start_request die Daten selbst.'],
      e: 'Zeilen 11–12: **WRITE**-Befehl, dann outsl schreibt die Daten in den **Data Port** 0x1f0.' }),
    I({ id: 'f6', t: 't6', s: 3, title: 'Abb. 36.6 · ide_start_request', code: 'START',
      q: 'Was macht Zeile 2, bevor irgendein Register geschrieben wird?', a: ['Sie wartet, bis das Laufwerk bereit ist', 'Sie liest die Daten', 'Sie weckt den Prozess', 'Sie holt das Lock'],
      w: ['Gelesen wird erst in ide_intr.', 'Das macht ide_intr.', 'Das Lock holt ide_rw.'],
      e: 'ide_wait_ready pollt das Status-Register, bis das Laufwerk **READY und nicht BUSY** ist.' }),
    I({ id: 'f7', t: 't6', s: 3, title: 'Abb. 36.6 · ide_rw', code: 'RW',
      q: 'Wann ruft ide_rw selbst ide_start_request auf?', a: ['Wenn die Warteschlange vorher leer war', 'Bei jeder Anfrage', 'Nie', 'Nur bei Leseaufträgen'],
      w: ['Sonst startet ide_intr die Anfrage später.', 'Zeile 6 tut genau das.', 'Lesen oder Schreiben spielt hier keine Rolle.'],
      e: 'Zeile 5: Ist b jetzt vorne (**ide_queue == b**), war die Schlange leer, und die Anfrage geht direkt an die Platte.' }),
    I({ id: 'f8', t: 't6', s: 3, title: 'Abb. 36.6 · ide_rw', code: 'RW',
      q: 'Was tut der aufrufende Prozess in Zeile 7–8?', a: ['Er schläft, bis die Anfrage erledigt ist', 'Er pollt die Platte', 'Er kopiert die Daten', 'Er beendet sich'],
      w: ['Gepollt wird hier nicht – der Prozess schläft.', 'Das machen insl/outsl.', 'Er wartet nur.'],
      e: 'Solange B_VALID nicht allein gesetzt ist, **schläft** der Prozess; ide_intr weckt ihn.' }),
    I({ id: 'f9', t: 't6', s: 3, title: 'Abb. 36.6 · ide_intr', code: 'INTR',
      q: 'Wann liest ide_intr in Zeile 5 Daten von der Platte?', a: ['Bei einem Leseauftrag, wenn das Laufwerk bereit ist', 'Bei jedem Auftrag', 'Bei einem Schreibauftrag', 'Nie'],
      w: ['Bei Schreibaufträgen gibt es nichts zu lesen.', 'Dann ist B_DIRTY gesetzt.', 'Doch, bei Leseaufträgen.'],
      e: 'Nur wenn **B_DIRTY nicht gesetzt** ist (Lesen) und ide_wait_ready ≥ 0 liefert, holt insl die Daten.' }),
    I({ id: 'f10', t: 't6', s: 3, title: 'Abb. 36.6 · ide_intr', code: 'INTR',
      q: 'Was bedeuten die Zeilen 6 und 7?', a: ['Der Puffer ist jetzt gültig und nicht mehr schmutzig', 'Der Puffer wird gelöscht', 'Die Platte wird abgeschaltet', 'Ein neuer Schreibauftrag wird gestartet'],
      w: ['Gelöscht wird nichts.', 'Unsinn.', 'Das passiert erst in Zeile 10.'],
      e: '|= setzt **B_VALID**, &= ~ löscht **B_DIRTY** – damit endet die Schleife in ide_rw.' }),
    I({ id: 'f11', t: 't6', s: 3, title: 'Abb. 36.6 · ide_intr', code: 'INTR',
      q: 'Was passiert in Zeile 9–10, wenn noch weitere Anfragen warten?', a: ['Die nächste Anfrage wird an die Platte geschickt', 'Alle Anfragen werden gelöscht', 'Der Prozess wird noch einmal geweckt', 'Nichts'],
      w: ['Sie werden nacheinander bearbeitet.', 'Das war Zeile 8.', 'Doch, die nächste startet.'],
      e: 'Die Schlange rückt vor (**ide_queue = b->qnext**); ist sie nicht leer, startet ide_start_request die nächste.' }),
    I({ id: 'f12', t: 't6', s: 3, title: 'Abb. 36.6 · ide_start_request', code: 'START',
      q: 'Wozu dient outb(0x3f6, 0) in Zeile 3?', a: ['Es schaltet über das Control-Register die Interrupts ein', 'Es löscht die Platte', 'Es liest den Status', 'Es wählt den Sektor'],
      w: ['Unsinn.', 'Der Status liegt bei 0x1f7.', 'Der Sektor steht in 0x1f3–0x1f6.'],
      e: 'Im Control-Register 0x3f6 heißt E = 0 „Interrupts an“ – daher der Kommentar **generate interrupt**.' })
  ];

  var SHARED = {
    PROTO: { code: ['While (STATUS == BUSY)', '  ; // wait until device is not busy', 'Write data to DATA register', 'Write command to COMMAND register', '  (starts the device and executes the command)', 'While (STATUS == BUSY)', '  ; // wait until device is done with your request'],
      lines: ['Solange das Gerät beschäftigt ist, immer wieder den Status lesen.', 'Leere Anweisung: einfach weiter warten.', 'Daten ins Data-Register schreiben.', 'Befehl ins Command-Register schreiben.', 'Das startet das Gerät, und es führt den Befehl aus.', 'Wieder pollen, bis das Gerät fertig ist.', 'Leere Anweisung: weiter warten.'],
      tok: { 'While': 'Pseudocode für while: Schleife mit Bedingung.', 'STATUS': 'Das Status-Register des Geräts.', 'BUSY': 'Zustand „beschäftigt“.', 'Write': 'Pseudocode: schreibe.', 'data': 'Die Daten, die zum Gerät gehen.', 'to': 'Englisch „to“: in, an.', 'DATA': 'Das Data-Register.', 'register': 'Geräteregister.', 'command@4': 'Der Befehl für das Gerät.', 'COMMAND': 'Das Command-Register.', 'starts': 'Englisch „starts“: startet.', 'the': 'Englischer Artikel: der, die, das.', 'device': 'Englisch „device“: das Gerät.', 'and': 'Englisch „and“: und.', 'executes': 'Englisch „executes“: führt aus.', 'command@5': 'Englisch „command“: den Befehl.', ';': 'Leere Anweisung: Der Schleifenrumpf tut nichts.', '// wait until device is not busy': 'Buch-Kommentar: warten, bis das Gerät nicht mehr beschäftigt ist.', '// wait until device is done with your request': 'Buch-Kommentar: warten, bis das Gerät die Anfrage erledigt hat.' } },
    WAIT: { code: ['static int ide_wait_ready() {', '  while (((int r = inb(0x1f7)) & IDE_BSY) || !(r & IDE_DRDY))', '    ; // loop until drive isn’t busy', '  // return -1 on error, or 0 otherwise', '}'],
      lines: ['Funktion, die auf ein bereites Laufwerk wartet.', 'Status lesen; weiter, solange BUSY oder nicht READY.', 'Leerer Rumpf: Das ist reines Polling.', 'Kommentar: −1 bei Fehler, sonst 0.', 'Ende von ide_wait_ready.'],
      tok: { '&': 'Bitweises Und: prüft, ob das Bit gesetzt ist.', ';': 'Leere Anweisung: Der Schleifenrumpf tut nichts.', '// loop until drive isn’t busy': 'Buch-Kommentar: Schleife, bis das Laufwerk nicht mehr beschäftigt ist.', '// return -1 on error, or 0 otherwise': 'Buch-Kommentar: Rückgabe −1 bei Fehler, sonst 0.' } },
    START: { code: ['static void ide_start_request(struct buf *b) {', '  ide_wait_ready();', '  outb(0x3f6, 0); // generate interrupt', '  outb(0x1f2, 1); // how many sectors?', '  outb(0x1f3, b->sector & 0xff); // LBA goes here ...', '  outb(0x1f4, (b->sector >> 8) & 0xff); // ... and here', '  outb(0x1f5, (b->sector >> 16) & 0xff); // ... and here!', '  outb(0x1f6, 0xe0 | ((b->dev&1)<<4) | ((b->sector>>24)&0x0f));', '  if(b->flags & B_DIRTY){', '    outb(0x1f7, IDE_CMD_WRITE); // this is a WRITE', '    outsl(0x1f0, b->data, 512/4); // transfer data too!', '  } else {', '    outb(0x1f7, IDE_CMD_READ); // this is a READ (no data)', '  }', '}'],
      lines: ['Schickt die Anfrage im Puffer b an die Platte.', 'Erst warten, bis das Laufwerk bereit ist.', 'Control-Register 0: Interrupts einschalten.', 'Sektoranzahl: ein Sektor.', 'Unteres Byte der Sektornummer (LBA).', 'Mittleres Byte der Sektornummer.', 'Oberes Byte der Sektornummer.', 'Laufwerksnummer und oberste 4 LBA-Bits.', 'Ist der Puffer zum Schreiben markiert?', 'Dann den WRITE-Befehl schicken.', 'Und die Daten gleich mit: 512 Bytes als 4-Byte-Wörter.', 'Sonst (Lesen):', 'Den READ-Befehl schicken – ohne Daten.', 'Ende der Fallunterscheidung.', 'Ende von ide_start_request.'],
      tok: { '0@3': 'Wert 0: E-Bit aus, also Interrupts an.', '1@4': 'Ein Sektor.', '&@5': 'Bitweises Und: behält nur die markierten Bits.', '&@6': 'Bitweises Und: behält nur die markierten Bits.', '&@7': 'Bitweises Und: behält nur die markierten Bits.', '&@8': 'Bitweises Und: behält nur die markierten Bits.', '&@9': 'Bitweises Und: prüft, ob B_DIRTY gesetzt ist.', '>': 'Teil von >>: verschiebt die Bits nach rechts.', '<': 'Teil von <<: verschiebt die Bits nach links.', '8': 'Um 8 Bit verschieben: das zweite Byte.', '16': 'Um 16 Bit verschieben: das dritte Byte.', '24': 'Um 24 Bit verschieben: die obersten Bits.', '1@8': 'Maske 1: nur das unterste Bit der Laufwerksnummer.', '4@8': 'Um 4 Bit verschieben: Laufwerks-Bit an Position 4.', '512': 'Ein Sektor hat 512 Bytes.', '4@11': 'Durch 4: 4 Bytes pro Wort.', '/': 'Geteilt durch.', '->': 'Pfeil: Feld des Puffers, auf den b zeigt.', '// generate interrupt': 'Buch-Kommentar: Interrupts erzeugen lassen.', '// how many sectors?': 'Buch-Kommentar: Wie viele Sektoren?', '// LBA goes here ...': 'Buch-Kommentar: Hier kommt die LBA hin …', '// ... and here': 'Buch-Kommentar: … und hier.', '// ... and here!': 'Buch-Kommentar: … und hier!', '// this is a WRITE': 'Buch-Kommentar: Das ist ein Schreibauftrag.', '// transfer data too!': 'Buch-Kommentar: Daten gleich mit übertragen.', '// this is a READ (no data)': 'Buch-Kommentar: Lesen, ohne Daten mitzuschicken.' } },
    RW: { code: ['void ide_rw(struct buf *b) {', '  acquire(&ide_lock);', '  for (struct buf **pp = &ide_queue; *pp; pp=&(*pp)->qnext)', '    ; // walk queue', '  *pp = b; // add request to end', '  if (ide_queue == b) // if q is empty', '    ide_start_request(b); // send req to disk', '  while ((b->flags & (B_VALID|B_DIRTY)) != B_VALID)', '    sleep(b, &ide_lock); // wait for completion', '  release(&ide_lock);', '}'],
      lines: ['Lese- oder Schreibauftrag für den Puffer b.', 'Lock der Warteschlange holen.', 'Bis ans Ende der Warteschlange laufen.', 'Leerer Rumpf: nur weiterlaufen.', 'Die Anfrage hinten anhängen.', 'Steht b jetzt vorne, war die Schlange leer.', 'Dann die Anfrage sofort an die Platte schicken.', 'Solange die Anfrage nicht erledigt ist …', '… schlafen (dabei wird das Lock freigegeben).', 'Lock freigeben.', 'Ende von ide_rw.'],
      tok: { '*@3': 'Stern: Zeiger auf Zeiger bzw. sein Inhalt.', '*@5': 'Stern: schreibt in den Zeiger, auf den pp zeigt.', '&@8': 'Bitweises Und: behält nur B_VALID und B_DIRTY.', ';@4': 'Leere Anweisung: Der Schleifenrumpf tut nichts.', '->': 'Pfeil: Feld des Puffers.', '// walk queue': 'Buch-Kommentar: durch die Warteschlange laufen.', '// add request to end': 'Buch-Kommentar: Anfrage ans Ende hängen.', '// if q is empty': 'Buch-Kommentar: falls die Schlange leer war.', '// send req to disk': 'Buch-Kommentar: Anfrage an die Platte schicken.', '// wait for completion': 'Buch-Kommentar: auf das Ende warten.' } },
    INTR: { code: ['void ide_intr() {', '  acquire(&ide_lock);', '  struct buf *b = ide_queue;', '  if (!(b->flags & B_DIRTY) && ide_wait_ready() >= 0)', '    insl(0x1f0, b->data, 512/4); // if READ: get data', '  b->flags |= B_VALID;', '  b->flags &= ~B_DIRTY;', '  wakeup(b); // wake waiting process', '  if ((ide_queue = b->qnext) != 0) // start next request', '    ide_start_request(ide_queue); // (if one exists)', '  release(&ide_lock);', '}'],
      lines: ['Läuft, wenn die Platte einen Interrupt auslöst.', 'Lock der Warteschlange holen.', 'Die fertige Anfrage steht vorne in der Schlange.', 'War es ein Leseauftrag und ist das Laufwerk bereit …', '… dann die 512 Bytes vom Data Port holen.', 'Puffer als gültig markieren.', 'Markierung „schmutzig“ löschen.', 'Den wartenden Prozess wecken.', 'Schlange rückt vor; wartet noch eine Anfrage …', '… dann diese an die Platte schicken.', 'Lock freigeben.', 'Ende von ide_intr.'],
      tok: { '&@4': 'Bitweises Und: prüft, ob B_DIRTY gesetzt ist.', '&@7': 'Mit = zusammen: Bits per Und löschen.', '0@4': 'Rückgabe ≥ 0 heißt: kein Fehler.', '0@9': 'Nicht 0: Es gibt eine nächste Anfrage.', '512': 'Ein Sektor hat 512 Bytes.', '4': 'Durch 4: 4 Bytes pro Wort.', '/': 'Geteilt durch.', '|': 'Mit = zusammen: setzt das Bit B_VALID.', '->': 'Pfeil: Feld des Puffers.', '// if READ: get data': 'Buch-Kommentar: Bei READ die Daten holen.', '// wake waiting process': 'Buch-Kommentar: wartenden Prozess wecken.', '// start next request': 'Buch-Kommentar: nächste Anfrage starten.', '// (if one exists)': 'Buch-Kommentar: falls es eine gibt.' } }
  };
  FIX.forEach(function (x) { if (typeof x.code === 'string') { var sh = SHARED[x.code]; x.code = sh.code; x.lines = sh.lines; x.tok = Object.assign({}, sh.tok, x.tok || {}); } });

  var GEN = [
    { id: 'g1', t: 't6', s: 3, title: 'LBA-Bytes', f: function (r) {
      var s = u.ri(r, 256, 16777215), k = u.ri(r, 0, 2), v = (s >> (8 * k)) & 0xff, port = ['0x1f3', '0x1f4', '0x1f5'][k];
      var code = ['b->sector = ' + s + ';', 'outb(0x1f3, b->sector & 0xff);', 'outb(0x1f4, (b->sector >> 8) & 0xff);', 'outb(0x1f5, (b->sector >> 16) & 0xff);'];
      var lines = ['Die Anfrage betrifft Sektor ' + s + ' (hexadezimal 0x' + s.toString(16).toUpperCase() + ').', 'Unteres Byte nach 0x1f3.', 'Mittleres Byte nach 0x1f4.', 'Oberes Byte nach 0x1f5.'];
      var tok = { '&': 'Bitweises Und: behält nur das unterste Byte.', '>': 'Teil von >>: verschiebt die Bits nach rechts.', '8': 'Um 8 Bit verschieben: das zweite Byte.', '16': 'Um 16 Bit verschieben: das dritte Byte.', '->': 'Pfeil: Feld sector des Puffers.' }; tok[s + '@1'] = 'Die Sektornummer dieser Anfrage.';
      var opts = [String(v)];[(s >> (8 * ((k + 1) % 3))) & 0xff, (s >> (8 * ((k + 2) % 3))) & 0xff, (v + 16) % 256, (v + 1) % 256, (v + 2) % 256].forEach(function (c) { if (opts.length < 4 && opts.indexOf(String(c)) < 0) opts.push(String(c)); });
      return { code: code, lines: lines, tok: tok, q: 'Welchen Wert (dezimal) schreibt der Code nach **' + port + '**?', a: opts,
        w: ['Prüfe, um wie viele Bit verschoben wird.', 'Nach dem Verschieben bleibt nur das unterste Byte.', 'Jedes Register bekommt ein anderes Byte.'],
        e: port + ': 0x' + v.toString(16).toUpperCase() + ' = **' + v + '** (' + (k ? 'nach >> ' + 8 * k + ', ' : '') + 'dann & 0xff).' };
    } },
    { id: 'g2', t: 't6', s: 1, title: 'Status-Bits prüfen', f: function (r) {
      var busy = u.ri(r, 0, 1), rdy = u.ri(r, 0, 1), low = u.ri(r, 0, 1) ? 0x08 : 0x00, st = busy * 0x80 + rdy * 0x40 + low, loop = busy || !rdy;
      var h = '0x' + (st < 16 ? '0' : '') + st.toString(16).toUpperCase();
      var code = ['#define IDE_BSY  0x80   // Bit 7: BUSY', '#define IDE_DRDY 0x40   // Bit 6: READY', 'int r = ' + h + ';', 'while ((r & IDE_BSY) || !(r & IDE_DRDY))', '  ; // weiter pollen'];
      var lines = ['BUSY ist Bit 7 im Status-Register.', 'READY ist Bit 6 im Status-Register.', 'Gelesener Status: BUSY ' + (busy ? 'an' : 'aus') + ', READY ' + (rdy ? 'an' : 'aus') + '.', 'Weiter, solange BUSY gesetzt oder READY nicht gesetzt ist.', 'Leerer Rumpf: Polling.'];
      var tok = { '0x80': 'Bitmaske für Bit 7.', '0x40': 'Bitmaske für Bit 6.', '&': 'Bitweises Und: prüft, ob das Bit gesetzt ist.', ';': 'Leere Anweisung: Der Schleifenrumpf tut nichts.', '// Bit 7: BUSY': 'Kommentar: Bit 7 ist BUSY (Abb. 36.5).', '// Bit 6: READY': 'Kommentar: Bit 6 ist READY (Abb. 36.5).', '// weiter pollen': 'Kommentar: Die Schleife pollt weiter.' }; tok[h] = 'Der gelesene Wert des Status-Registers.';
      return { code: code, lines: lines, tok: tok, q: 'Der Status ist **' + h + '**. Pollt die Schleife weiter?', a: loop ? ['Ja, sie pollt weiter', 'Nein, das Laufwerk ist bereit', 'Nein, es gab einen Fehler', 'Sie läuft genau einmal'] : ['Nein, das Laufwerk ist bereit', 'Ja, sie pollt weiter', 'Nein, es gab einen Fehler', 'Sie läuft genau einmal'],
        w: [loop ? 'BUSY ist an oder READY ist aus.' : 'BUSY ist aus und READY ist an.', 'Das ERROR-Bit wird hier nicht geprüft.', 'Die Schleife prüft vor jedem Durchlauf.'],
        e: 'BUSY ' + (busy ? 'an' : 'aus') + ', READY ' + (rdy ? 'an' : 'aus') + ' → ' + (loop ? '**weiter pollen**.' : '**fertig**, das Laufwerk ist bereit.') };
    } },
    { id: 'g3', t: 't6', s: 3, title: 'Wörter pro Übertragung', f: function (r) {
      var n = u.ri(r, 1, 8), v = n * 128;
      var code = ['outb(0x1f2, ' + n + ');', 'outsl(0x1f0, b->data, ' + n + ' * 512/4);'];
      var lines = ['Sektoranzahl: ' + n + '.', 'Schreibt ' + n + ' Sektoren zu je 512 Bytes als 4-Byte-Wörter.'];
      var tok = { '512': 'Ein Sektor hat 512 Bytes.', '4@2': 'Durch 4: 4 Bytes pro Wort.', '*@2': 'Mal: Zahl der Sektoren mal Wörter pro Sektor.', '/': 'Geteilt durch.', '->': 'Pfeil: Feld data des Puffers.' }; tok[n + '@1'] = 'So viele Sektoren werden übertragen.'; if (n !== 4) tok[n + '@2'] = 'Zahl der Sektoren.'; else tok['4@2'] = 'Hier: 4 Sektoren bzw. 4 Bytes pro Wort.';
      var opts = [String(v)];[n * 512, 128, v * 2, v / 2 | 0, v + 128].forEach(function (c) { if (opts.length < 4 && c > 0 && opts.indexOf(String(c)) < 0) opts.push(String(c)); });
      return { code: code, lines: lines, tok: tok, q: 'Wie viele **4-Byte-Wörter** überträgt outsl?', a: opts,
        w: ['Das sind Bytes, nicht Wörter.', 'Rechne Sektoren mal 512 durch 4.', 'Prüfe die Zahl der Sektoren.'],
        e: n + ' · 512 / 4 = **' + v + '** Wörter.' };
    } }
  ];

  OSTEP.codeq = OSTEP.codeq || {};
  OSTEP.codeq[36] = { fix: FIX, gen: GEN };
})();
