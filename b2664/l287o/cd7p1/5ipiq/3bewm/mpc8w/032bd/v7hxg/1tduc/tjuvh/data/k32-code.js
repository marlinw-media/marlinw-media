/* Kapitel 32 – Code-Test: Code aus dem Buch (Abb. 32.2–32.6, Tipp, Präventions-Code) + erzeugte Varianten.
   Format wie k31-code.js: code, lines (je Zeile ein kurzer Satz), tok („wort@zeile“ hat Vorrang), q, a (a[0] richtig), w, e, t/s. */
(function () {
  var u = OSTEP.u;
  OSTEP.codeDict = OSTEP.codeDict || {};
  OSTEP.codeDict[32] = {
    'void': 'Bedeutet „kein Wert“: Die Funktion gibt nichts zurück.',
    'int': 'C-Datentyp für ganze Zahlen.',
    'return': 'Beendet die Funktion und gibt den Wert dahinter zurück.',
    'NULL': 'Leerer Zeiger, der auf nichts zeigt.',
    'while': 'Schleife, die die Bedingung nach jedem Durchlauf **erneut prüft**.',
    'do': 'do … while: Der Rumpf läuft mindestens einmal, dann wird geprüft.',
    'if': 'Führt den nächsten Block nur aus, wenn die Bedingung wahr ist.',
    'else': 'Sonst-Zweig: läuft, wenn die if-Bedingung falsch ist.',
    'goto': 'Springt zur angegebenen Sprungmarke.',
    'sizeof': 'Liefert die Größe eines Typs in Bytes.',
    'Thread': 'Kennzeichnet, welcher Thread den folgenden Code ausführt.',
    '::': 'Doppelpunkte: Ab hier steht der Code dieses Threads.',
    ':': 'Doppelpunkt: beendet die Thread-Angabe bzw. die Sprungmarke.',
    'thd': 'Struktur mit dem gemeinsamen Feld proc_info.',
    'proc_info': 'Gemeinsames Feld, auf das beide Threads zugreifen.',
    'fputs': 'Gibt einen Text aus – stürzt ab, wenn es NULL bekommt.',
    'proc_info_lock': 'Lock, das alle Zugriffe auf proc_info schützt.',
    'pthread_mutex_t': 'Typ eines POSIX-Locks (Mutex).',
    'pthread_cond_t': 'Typ einer Condition Variable (POSIX).',
    'PTHREAD_MUTEX_INITIALIZER': 'Startwert, der ein Lock statisch initialisiert.',
    'PTHREAD_COND_INITIALIZER': 'Startwert, der eine Condition Variable statisch initialisiert.',
    'pthread_mutex_lock': 'Holt das Lock; ist es belegt, wird gewartet.',
    'pthread_mutex_unlock': 'Gibt das Lock frei.',
    'pthread_mutex_trylock': 'Versucht das Lock zu holen; ist es belegt, kommt sofort ein Fehlercode.',
    'pthread_cond_signal': 'Weckt einen Thread, der auf der Condition Variable wartet.',
    'pthread_cond_wait': 'Gibt das Lock frei, schläft und holt es beim Aufwachen wieder.',
    'init': 'Funktion von Thread 1: erzeugt den neuen Thread.',
    'mThread': 'Variable für den neuen Thread – anfangs NULL.',
    'PR_CreateThread': 'Erzeugt einen neuen Thread, der mMain ausführt.',
    'mMain': 'Funktion, die der neue Thread (Thread 2) ausführt.',
    'mState': 'Variable, in die Thread 2 den Zustand kopiert.',
    'State': 'Feld des Thread-Objekts, auf das mThread zeigt.',
    'mtLock': 'Lock, das mtInit schützt.',
    'mtCond': 'Condition Variable: Thread 2 wartet darauf.',
    'mtInit': 'Zustand: 1 heißt „mThread ist gesetzt“.',
    'L1': 'Das erste Lock.',
    'L2': 'Das zweite Lock.',
    'm1': 'Zeiger auf das erste übergebene Lock.',
    'm2': 'Zeiger auf das zweite übergebene Lock.',
    'prevention': 'Globales Lock, unter dem alle anderen Locks geholt werden.',
    'top': 'Sprungmarke: Hier beginnt der nächste Versuch.',
    'CompareAndSwap': 'Atomarer Befehl: schreibt new nur, wenn *address gleich expected ist.',
    'address': 'Zeiger auf die Speicherstelle, die verglichen und eventuell geändert wird.',
    'expected': 'Wert, den man an der Adresse erwartet.',
    'new': 'Neuer Wert, der bei Gleichheit geschrieben wird.',
    'AtomicIncrement': 'Erhöht *value atomar um amount – ohne Lock.',
    'value': 'Zeiger auf den Zähler bzw. der Wert des neuen Knotens.',
    'amount': 'Betrag, um den erhöht wird.',
    'old': 'Der zuletzt gelesene Wert von *value.',
    'insert': 'Fügt einen neuen Knoten am Kopf der Liste ein.',
    'node_t': 'Typ eines Listenknotens.',
    'n': 'Zeiger auf den neuen Knoten.',
    'malloc': 'Reserviert Speicher für den neuen Knoten.',
    'assert': 'Bricht ab, wenn die Bedingung falsch ist.',
    'next': 'Zeiger auf den nächsten Knoten der Liste.',
    'head': 'Gemeinsamer Kopf der Liste – hier droht die Race Condition.',
    'listlock': 'Lock, das den Listenkopf schützt.',
    '...': 'Auslassung: Hier steht Code, der für die Aufgabe keine Rolle spielt.'
  };

  var I = function (o) { return o; };
  var FIX = [
    I({ id: 'f1', t: 't2', s: 2, title: 'Abb. 32.2 · Atomicity Violation', code: 'ATOM',
      q: 'Zwischen welchen Zeilen muss Thread 2 laufen, damit Thread 1 abstürzt?', a: ['Zwischen Zeile 2 und Zeile 3', 'Vor Zeile 2', 'Nach Zeile 4', 'Nie – das geht nicht'],
      w: ['Dann schlägt die Prüfung fehl, und fputs läuft nicht.', 'Dann ist die Ausgabe schon fertig.', 'Doch: zwischen Prüfung und fputs.'],
      e: 'Läuft Zeile 7 **zwischen Prüfung und fputs**, bekommt fputs NULL und Thread 1 stürzt ab.' }),
    I({ id: 'f2', t: 't2', s: 4, title: 'Abb. 32.3 · mit Lock behoben', code: 'ATOMFIX',
      q: 'Warum holt auch Thread 2 in Zeile 12 das Lock?', a: ['Sonst könnte er proc_info mitten im Block von Thread 1 auf NULL setzen', 'Damit Thread 2 schneller läuft', 'Weil fputs das Lock braucht', 'Muss er nicht'],
      w: ['Ein Lock macht nichts schneller.', 'fputs weiß nichts vom Lock.', 'Ohne Lock in Thread 2 bleibt die Lücke.'],
      e: 'Ein Lock schützt nur, wenn **jeder** Zugriff auf proc_info es hält.' }),
    I({ id: 'f3', t: 't3', s: 1, title: 'Abb. 32.4 · Ordering Bug', code: 'ORD',
      q: 'Thread 2 startet sofort und erreicht Zeile 8, bevor Zeile 3 fertig ist. Was passiert?', a: ['mThread ist noch NULL – Absturz beim Zugriff auf State', 'mState wird korrekt gesetzt', 'Thread 2 wartet automatisch', 'Ein Deadlock'],
      w: ['mThread ist noch nicht gesetzt.', 'Es gibt hier keine Synchronisation.', 'Es gibt hier kein Lock.'],
      e: 'Zeile 8 nimmt an, dass mThread schon gesetzt ist – die **Reihenfolge** wird nicht erzwungen.' }),
    I({ id: 'f4', t: 't3', s: 3, title: 'Abb. 32.5 · Reihenfolge erzwungen', code: 'ORDFIX',
      q: 'Thread 2 erreicht Zeile 23, bevor init Zeile 12 ausgeführt hat. Was macht er?', a: ['Er schläft in Zeile 24, bis init signalisiert', 'Er liest sofort mThread->State', 'Er setzt mtInit auf 1', 'Er beendet sich'],
      w: ['Gerade das verhindert die Schleife.', 'Das macht init in Zeile 12.', 'Davon steht nichts im Code.'],
      e: 'mtInit ist noch **0**, also wartet Thread 2 in pthread_cond_wait auf das Signal aus Zeile 13.' }),
    I({ id: 'f5', t: 't3', s: 3, title: 'Abb. 32.5 · Reihenfolge erzwungen', code: 'ORDFIX',
      q: 'Thread 2 kommt erst an, nachdem init ganz fertig ist. Wie oft läuft Zeile 24?', a: ['Gar nicht – mtInit ist schon 1', 'Einmal', 'Endlos', 'Zweimal'],
      w: ['Die Bedingung in Zeile 23 ist schon falsch.', 'Niemand würde ihn wecken – aber er wartet gar nicht.', 'Die Schleife läuft nicht einmal.'],
      e: 'mtInit ist schon **1** → die while-Schleife läuft nicht, Thread 2 macht in Zeile 27 weiter.' }),
    I({ id: 'f6', t: 't4', s: 0, title: 'Abb. 32.6 · Simple Deadlock', code: 'DL',
      q: 'Bei welchem Ablauf entsteht der Deadlock?', a: ['T1 führt Zeile 2 aus, dann T2 Zeile 5, dann wollen beide weiter', 'T1 führt Zeile 2 und 3 aus, dann T2', 'T2 führt Zeile 5 und 6 aus, dann T1', 'T1 und T2 laufen nacheinander'],
      w: ['T1 hat dann beide Locks und kommt durch.', 'T2 hat dann beide Locks und kommt durch.', 'Nacheinander gibt es keinen Kreis.'],
      e: 'T1 hält L1, T2 hält L2 – jeder wartet auf das Lock des anderen: **Deadlock**.' }),
    I({ id: 'f7', t: 't5', s: 1, title: 'Tipp · Ordnung nach Adresse', code: 'ADDR',
      q: 'Thread A ruft do_something(L1, L2), Thread B do_something(L2, L1). Warum gibt es keinen Deadlock?', a: ['Beide holen zuerst das Lock mit der höheren Adresse', 'Weil nur einer läuft', 'Weil trylock benutzt wird', 'Es gibt doch einen'],
      w: ['Beide können gleichzeitig laufen.', 'Hier steht kein trylock.', 'Die Adress-Ordnung verhindert den Kreis.'],
      e: 'Der Vergleich m1 > m2 sorgt dafür, dass **alle** Threads in derselben Reihenfolge holen.' }),
    I({ id: 'f8', t: 't5', s: 2, title: 'Hold-and-wait verhindern', code: 'PREV',
      q: 'Was garantiert das Lock prevention in Zeile 1?', a: ['Kein ungünstiger Wechsel mitten im Holen von L1 und L2', 'Dass L1 und L2 nie gebraucht werden', 'Dass mehr Threads parallel laufen', 'Dass keine Locks freigegeben werden'],
      w: ['Sie werden weiterhin geholt.', 'Im Gegenteil: weniger Nebenläufigkeit.', 'L1 und L2 werden später freigegeben.'],
      e: 'Unter prevention werden alle Locks **auf einmal** geholt – Hold-and-wait kann nicht zum Kreis führen.' }),
    I({ id: 'f9', t: 't5', s: 3, title: 'trylock-Protokoll', code: 'TRY',
      q: 'pthread_mutex_trylock(L2) in Zeile 3 scheitert. Was passiert als Nächstes?', a: ['L1 wird freigegeben und es geht zurück zu top', 'Der Thread wartet auf L2', 'Der Thread hält L1 und L2', 'Das Programm stürzt ab'],
      w: ['trylock wartet nicht.', 'L2 hat er ja nicht bekommen.', 'Ein Fehlercode ist kein Absturz.'],
      e: 'Zeilen 4–5: L1 **freigeben** und von vorn beginnen – so hält niemand ein Lock, während er wartet.' }),
    I({ id: 'f10', t: 't5', s: 4, title: 'Compare-and-Swap', code: 'CAS',
      q: '*address ist 5, expected ist 4, new ist 9. Was gibt CompareAndSwap zurück?', a: ['0 – und *address bleibt 5', '1 – und *address wird 9', '0 – und *address wird 9', '1 – und *address bleibt 5'],
      w: ['5 ist nicht gleich 4, also wird nicht geschrieben.', 'Bei Fehlschlag wird nichts geschrieben.', 'Erfolg gäbe es nur bei Gleichheit.'],
      e: '5 ≠ 4 → Zeile 2 ist falsch, es geht zu Zeile 6: **return 0**, nichts wird geschrieben.' }),
    I({ id: 'f11', t: 't5', s: 4, title: 'AtomicIncrement', code: 'INC',
      q: 'Warum steht CompareAndSwap in einer do-while-Schleife?', a: ['Hat ein anderer Thread *value inzwischen geändert, scheitert CAS und man versucht es erneut', 'Um den Wert mehrmals zu erhöhen', 'Weil CAS ein Lock braucht', 'Damit der Thread schläft'],
      w: ['Bei Erfolg endet die Schleife sofort.', 'CAS kommt ohne Lock aus.', 'Hier schläft niemand.'],
      e: 'Scheitert CAS (Rückgabe 0), wird old **neu gelesen** und wieder versucht – ohne Lock.' }),
    I({ id: 'f12', t: 't5', s: 5, title: 'Lock-freies Einfügen', code: 'INS',
      q: 'Zwischen Zeile 6 und 7 fügt ein anderer Thread einen Knoten ein. Was passiert in Zeile 7?', a: ['CAS scheitert, n->next wird mit dem neuen Kopf neu gesetzt', 'Der andere Knoten geht verloren', 'Die Liste wird zerstört', 'Der Thread wartet auf ein Lock'],
      w: ['CAS verhindert genau das.', 'CAS schreibt nur bei unverändertem head.', 'Es gibt kein Lock.'],
      e: 'head ist nicht mehr n->next → CAS gibt **0** zurück, die Schleife setzt n->next neu und versucht es erneut.' })
  ];

  var SHARED = {
    ATOM: { code: ['Thread 1::', 'if (thd->proc_info) {', '  fputs(thd->proc_info, ...);', '}', '', 'Thread 2::', 'thd->proc_info = NULL;'],
      lines: ['Ab hier der Code von Thread 1.', 'Prüft, ob proc_info nicht NULL ist.', 'Gibt proc_info aus – setzt voraus, dass es noch nicht NULL ist.', 'Ende des if-Blocks.', 'Leerzeile.', 'Ab hier der Code von Thread 2.', 'Setzt proc_info auf NULL.'],
      tok: { '1@1': 'Nummer des Threads.', '2@6': 'Nummer des Threads.', '->': 'Pfeil: Feld proc_info der Struktur thd.' } },
    ATOMFIX: { code: ['pthread_mutex_t proc_info_lock =', '  PTHREAD_MUTEX_INITIALIZER;', '', 'Thread 1::', 'pthread_mutex_lock(&proc_info_lock);', 'if (thd->proc_info) {', '  fputs(thd->proc_info, ...);', '}', 'pthread_mutex_unlock(&proc_info_lock);', '', 'Thread 2::', 'pthread_mutex_lock(&proc_info_lock);', 'thd->proc_info = NULL;', 'pthread_mutex_unlock(&proc_info_lock);'],
      lines: ['Deklariert das Lock proc_info_lock.', 'Initialisiert es statisch.', 'Leerzeile.', 'Ab hier der Code von Thread 1.', 'Lock holen, bevor proc_info benutzt wird.', 'Prüft proc_info – jetzt geschützt.', 'Gibt proc_info aus – niemand kann es dazwischen ändern.', 'Ende des if-Blocks.', 'Lock freigeben.', 'Leerzeile.', 'Ab hier der Code von Thread 2.', 'Auch Thread 2 holt das Lock.', 'Setzt proc_info auf NULL – geschützt.', 'Lock freigeben.'],
      tok: { '1@4': 'Nummer des Threads.', '2@11': 'Nummer des Threads.', '->': 'Pfeil: Feld proc_info der Struktur thd.' } },
    ORD: { code: ['Thread 1::', 'void init() {', '  mThread = PR_CreateThread(mMain, ...);', '}', '', 'Thread 2::', 'void mMain(...) {', '  mState = mThread->State;', '}'],
      lines: ['Ab hier der Code von Thread 1.', 'Die Funktion init.', 'Erzeugt Thread 2 und speichert ihn in mThread.', 'Ende von init.', 'Leerzeile.', 'Ab hier der Code von Thread 2.', 'Die Funktion des neuen Threads.', 'Liest mThread->State – setzt voraus, dass mThread schon gesetzt ist.', 'Ende von mMain.'],
      tok: { '1@1': 'Nummer des Threads.', '2@6': 'Nummer des Threads.', '->': 'Pfeil: Feld State des Objekts, auf das mThread zeigt.' } },
    ORDFIX: { code: ['pthread_mutex_t mtLock = PTHREAD_MUTEX_INITIALIZER;', 'pthread_cond_t mtCond = PTHREAD_COND_INITIALIZER;', 'int mtInit = 0;', '', 'Thread 1::', 'void init() {', '  ...', '  mThread = PR_CreateThread(mMain, ...);', '', '  // signal that the thread has been created...', '  pthread_mutex_lock(&mtLock);', '  mtInit = 1;', '  pthread_cond_signal(&mtCond);', '  pthread_mutex_unlock(&mtLock);', '  ...', '}', '', 'Thread 2::', 'void mMain(...) {', '  ...', '  // wait for the thread to be initialized...', '  pthread_mutex_lock(&mtLock);', '  while (mtInit == 0)', '    pthread_cond_wait(&mtCond, &mtLock);', '  pthread_mutex_unlock(&mtLock);', '', '  mState = mThread->State;', '  ...', '}'],
      lines: ['Lock für mtInit.', 'Condition Variable, auf der Thread 2 wartet.', 'Zustand: anfangs 0, also noch nicht initialisiert.', 'Leerzeile.', 'Ab hier der Code von Thread 1.', 'Die Funktion init.', 'Ausgelassener Code.', 'Erzeugt Thread 2 und setzt mThread.', 'Leerzeile.', 'Kommentar: Jetzt wird „Thread erzeugt“ gemeldet.', 'Lock holen.', 'Zustand auf 1: mThread ist gesetzt.', 'Weckt Thread 2, falls er wartet.', 'Lock freigeben.', 'Ausgelassener Code.', 'Ende von init.', 'Leerzeile.', 'Ab hier der Code von Thread 2.', 'Die Funktion des neuen Threads.', 'Ausgelassener Code.', 'Kommentar: Hier wird auf die Initialisierung gewartet.', 'Lock holen.', 'Solange mtInit 0 ist …', '… schlafen und auf das Signal warten.', 'Lock freigeben.', 'Leerzeile.', 'Jetzt ist mThread sicher gesetzt.', 'Ausgelassener Code.', 'Ende von mMain.'],
      tok: { '0@3': 'Startwert 0: noch nicht initialisiert.', '1@5': 'Nummer des Threads.', '1@12': 'Wert 1: mThread ist gesetzt.', '2@18': 'Nummer des Threads.', '0@23': 'Solange mtInit 0 ist, wird gewartet.', '->': 'Pfeil: Feld State des Objekts, auf das mThread zeigt.', '// signal that the thread has been created...': 'Buch-Kommentar: Hier meldet init, dass der Thread erzeugt ist.', '// wait for the thread to be initialized...': 'Buch-Kommentar: Hier wartet Thread 2 auf die Initialisierung.' } },
    DL: { code: ['Thread 1:', 'pthread_mutex_lock(L1);', 'pthread_mutex_lock(L2);', 'Thread 2:', 'pthread_mutex_lock(L2);', 'pthread_mutex_lock(L1);'],
      lines: ['Ab hier der Code von Thread 1.', 'Thread 1 holt zuerst L1.', 'Dann will Thread 1 L2.', 'Ab hier der Code von Thread 2.', 'Thread 2 holt zuerst L2.', 'Dann will Thread 2 L1 – umgekehrte Reihenfolge.'],
      tok: { '1@1': 'Nummer des Threads.', '2@4': 'Nummer des Threads.' } },
    ADDR: { code: ['if (m1 > m2) { // grab in high-to-low address order', '  pthread_mutex_lock(m1);', '  pthread_mutex_lock(m2);', '} else {', '  pthread_mutex_lock(m2);', '  pthread_mutex_lock(m1);', '}', '// Code assumes that m1 != m2 (not the same lock)'],
      lines: ['Vergleicht die Adressen der beiden Locks.', 'm1 hat die höhere Adresse: zuerst m1.', 'Danach m2.', 'Sonst hat m2 die höhere Adresse …', '… also zuerst m2.', 'Danach m1.', 'Ende der Fallunterscheidung.', 'Kommentar: m1 und m2 dürfen nicht dasselbe Lock sein.'],
      tok: { '>@1': 'Größer als: Hier werden die Adressen der Locks verglichen.', '// grab in high-to-low address order': 'Buch-Kommentar: Locks von hoher zu niedriger Adresse holen.', '// Code assumes that m1 != m2 (not the same lock)': 'Buch-Kommentar: Der Code setzt zwei verschiedene Locks voraus.' } },
    PREV: { code: ['pthread_mutex_lock(prevention); // begin acquisition', 'pthread_mutex_lock(L1);', 'pthread_mutex_lock(L2);', '...', 'pthread_mutex_unlock(prevention); // end'],
      lines: ['Zuerst das globale Lock prevention holen.', 'Dann L1 holen.', 'Dann L2 holen.', 'Weitere Locks nach Bedarf.', 'prevention wieder freigeben – das Holen ist abgeschlossen.'],
      tok: { '// begin acquisition': 'Buch-Kommentar: Beginn des Holens aller Locks.', '// end': 'Buch-Kommentar: Ende des Holens.' } },
    TRY: { code: ['top:', '  pthread_mutex_lock(L1);', '  if (pthread_mutex_trylock(L2) != 0) {', '    pthread_mutex_unlock(L1);', '    goto top;', '  }'],
      lines: ['Sprungmarke für einen neuen Versuch.', 'L1 normal holen.', 'L2 versuchen – ungleich 0 heißt: belegt.', 'L2 belegt: L1 wieder freigeben.', 'Von vorn beginnen.', 'Ende des if-Blocks: Jetzt hält der Thread beide Locks.'],
      tok: { '0@3': 'Rückgabe 0 heißt Erfolg; alles andere ist ein Fehlercode.', '!=': 'Ungleich: trylock hat nicht geklappt.' } },
    CAS: { code: ['int CompareAndSwap(int *address, int expected, int new) {', '  if (*address == expected) {', '    *address = new;', '    return 1; // success', '  }', '  return 0; // failure', '}'],
      lines: ['Atomarer Befehl der Hardware, hier als C-Code gezeigt.', 'Steht an der Adresse der erwartete Wert?', 'Dann den neuen Wert schreiben.', 'Erfolg melden.', 'Ende des if-Blocks.', 'Sonst nichts schreiben und Fehlschlag melden.', 'Ende von CompareAndSwap.'],
      tok: { '*@2': 'Stern: liest den Wert an der Adresse.', '*@3': 'Stern: schreibt an die Adresse.', '1@4': 'Rückgabe 1: Erfolg.', '0@6': 'Rückgabe 0: Fehlschlag.', '// success': 'Buch-Kommentar: Erfolg.', '// failure': 'Buch-Kommentar: Fehlschlag.' } },
    INC: { code: ['void AtomicIncrement(int *value, int amount) {', '  do {', '    int old = *value;', '  } while (CompareAndSwap(value, old, old + amount) == 0);', '}'],
      lines: ['Erhöht *value atomar um amount.', 'Beginn der Schleife – läuft mindestens einmal.', 'Aktuellen Wert lesen.', 'Versucht old durch old + amount zu ersetzen; bei 0 nochmal.', 'Ende von AtomicIncrement.'],
      tok: { '*@3': 'Stern: liest den Wert, auf den value zeigt.', '0@4': 'Rückgabe 0 heißt: CAS ist gescheitert.' } },
    INS: { code: ['void insert(int value) {', '  node_t *n = malloc(sizeof(node_t));', '  assert(n != NULL);', '  n->value = value;', '  do {', '    n->next = head;', '  } while (CompareAndSwap(&head, n->next, n) == 0);', '}'],
      lines: ['Fügt value am Kopf der Liste ein.', 'Speicher für einen neuen Knoten holen.', 'Prüfen, dass malloc geklappt hat.', 'Wert in den neuen Knoten schreiben.', 'Beginn der Schleife.', 'Der neue Knoten zeigt auf den aktuellen Kopf.', 'Neuen Knoten als Kopf eintauschen – klappt nur, wenn head unverändert ist.', 'Ende von insert.'],
      tok: { 'value@1': 'Der Wert, der eingefügt wird.', 'value@4': 'Feld value des Knotens bzw. der übergebene Wert.', '->': 'Pfeil: Feld des Knotens, auf den n zeigt.', '0@7': 'Rückgabe 0 heißt: CAS ist gescheitert.' } }
  };
  FIX.forEach(function (x) { if (typeof x.code === 'string') { var sh = SHARED[x.code]; x.code = sh.code; x.lines = sh.lines; x.tok = Object.assign({}, sh.tok, x.tok || {}); } });

  var GEN = [
    { id: 'g1', t: 't4', s: 0, title: 'Zwei Threads, zwei Locks', f: function (r) {
      var o1 = u.ri(r, 0, 1), o2 = u.ri(r, 0, 1), A = o1 ? ['L1', 'L2'] : ['L2', 'L1'], B = o2 ? ['L1', 'L2'] : ['L2', 'L1'], dl = o1 !== o2;
      var code = ['Thread 1:', 'pthread_mutex_lock(' + A[0] + ');', 'pthread_mutex_lock(' + A[1] + ');', 'Thread 2:', 'pthread_mutex_lock(' + B[0] + ');', 'pthread_mutex_lock(' + B[1] + ');'];
      var lines = ['Ab hier der Code von Thread 1.', 'Thread 1 holt zuerst ' + A[0] + '.', 'Dann will Thread 1 ' + A[1] + '.', 'Ab hier der Code von Thread 2.', 'Thread 2 holt zuerst ' + B[0] + '.', 'Dann will Thread 2 ' + B[1] + '.'];
      var tok = { '1@1': 'Nummer des Threads.', '2@4': 'Nummer des Threads.' };
      return { code: code, lines: lines, tok: tok, q: 'Kann bei diesem Code ein **Deadlock** entstehen?', a: dl ? ['Ja, bei einem ungünstigen Wechsel', 'Nein, nie', 'Ja, bei jeder Ausführung', 'Nur mit drei Threads'] : ['Nein, nie', 'Ja, bei einem ungünstigen Wechsel', 'Ja, bei jeder Ausführung', 'Nur mit drei Threads'],
        w: [dl ? 'Die Reihenfolgen sind verschieden – ein Kreis ist möglich.' : 'Beide holen in derselben Reihenfolge – kein Kreis.', 'Ein Deadlock braucht immer eine ungünstige Verschachtelung.', 'Zwei Threads reichen für einen Kreis.'],
        e: dl ? 'Verschiedene Reihenfolgen: Jeder kann sein erstes Lock halten und aufs andere warten → **Deadlock möglich**.' : 'Gleiche Reihenfolge: Wer das erste Lock hat, bekommt auch das zweite → **kein Deadlock**.' };
    } },
    { id: 'g2', t: 't5', s: 1, title: 'Locks nach Adresse', f: function (r) {
      var a = u.ri(r, 2, 15) * 16, b = u.ri(r, 2, 15) * 16; while (b === a) b = u.ri(r, 2, 15) * 16;
      var h = function (x) { return '0x' + x.toString(16).toUpperCase(); }, hi = a > b ? 'm1' : 'm2', lo = hi === 'm1' ? 'm2' : 'm1';
      var code = ['// m1 = ' + h(a) + ', m2 = ' + h(b), 'if (m1 > m2) {', '  pthread_mutex_lock(m1);', '  pthread_mutex_lock(m2);', '} else {', '  pthread_mutex_lock(m2);', '  pthread_mutex_lock(m1);', '}'];
      var lines = ['Kommentar: die Adressen der beiden Locks.', 'Der Vergleich ' + h(a) + ' > ' + h(b) + (a > b ? ' ist wahr.' : ' ist falsch.'), 'm1 zuerst (nur wenn m1 höher liegt).', 'Dann m2.', 'Sonst-Zweig: m2 liegt höher.', 'm2 zuerst.', 'Dann m1.', 'Ende der Fallunterscheidung.'];
      var tok = { '>@2': 'Größer als: Vergleich der Lock-Adressen.' }; tok['// m1 = ' + h(a) + ', m2 = ' + h(b)] = 'Kommentar: Adresse von m1 und m2 in Hexadezimal.';
      return { code: code, lines: lines, tok: tok, q: 'Welches Lock holt der Code **zuerst**?', a: [hi, lo, 'Das hängt davon ab, wer zuerst aufruft', 'Beide gleichzeitig'],
        w: ['Der Code holt zuerst das Lock mit der höheren Adresse.', 'Gerade nicht – die Adresse entscheidet.', 'Locks werden nacheinander geholt.'],
        e: h(a) + (a > b ? ' > ' : ' < ') + h(b) + ' → zuerst **' + hi + '**, das Lock mit der höheren Adresse.' };
    } },
    { id: 'g3', t: 't5', s: 4, title: 'Compare-and-Swap-Spur', f: function (r) {
      var v = u.ri(r, 1, 9), ex = u.ri(r, 0, 1) ? v : u.ri(r, 1, 9), nw = u.ri(r, 10, 20), ok = ex === v;
      var code = ['int x = ' + v + ';', 'int r = CompareAndSwap(&x, ' + ex + ', ' + nw + ');'];
      var lines = ['x startet mit ' + v + '.', 'Vergleicht x mit ' + ex + (ok ? ': gleich, also wird ' + nw + ' geschrieben.' : ': ungleich, nichts wird geschrieben.')];
      var tok = { 'x': 'Die Speicherstelle, die verglichen wird.', 'r': 'Das Ergebnis von CompareAndSwap: 1 oder 0.' }; tok[v + '@1'] = 'Startwert von x.'; tok[ex + '@2'] = 'expected: der erwartete Wert.'; tok[nw + '@2'] = 'new: der neue Wert bei Gleichheit.';
      if (ex === v) tok[ex + '@2'] = 'expected – hier gleich dem Wert von x.';
      var right = ok ? 'r = 1, x = ' + nw : 'r = 0, x = ' + v;
      var opts = [right, ok ? 'r = 0, x = ' + v : 'r = 1, x = ' + nw, ok ? 'r = 1, x = ' + v : 'r = 0, x = ' + nw, ok ? 'r = 0, x = ' + nw : 'r = 1, x = ' + v];
      return { code: code, lines: lines, tok: tok, q: 'Welche Werte haben **r** und **x** danach?', a: opts,
        w: ['Prüfe zuerst, ob x gleich expected ist.', 'Bei Erfolg wird geschrieben, bei Fehlschlag nicht.', 'Rückgabe und Schreiben gehören zusammen.'],
        e: ok ? 'x == ' + ex + ' → x wird ' + nw + ', Rückgabe **1**.' : v + ' ≠ ' + ex + ' → nichts geschrieben, Rückgabe **0**.' };
    } }
  ];

  OSTEP.codeq = OSTEP.codeq || {};
  OSTEP.codeq[32] = { fix: FIX, gen: GEN };
})();
