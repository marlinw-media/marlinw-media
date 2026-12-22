/* Kapitel 28 – Code-Test: Lock-Code aus dem Buch (Abb. 28.1–28.10) + erzeugte Varianten.
   Format wie k31-code.js: code, lines (je Zeile ein kurzer Satz), tok („wort@zeile“ hat Vorrang), q, a (a[0] richtig), w, e, t/s. */
(function () {
  var u = OSTEP.u;
  OSTEP.codeDict = OSTEP.codeDict || {};
  OSTEP.codeDict[28] = {
    'void': 'Bedeutet „kein Wert“: Die Funktion gibt nichts zurück.',
    'int': 'C-Datentyp für ganze Zahlen.',
    'typedef': 'Gibt einem Datentyp einen eigenen Namen.',
    'struct': 'Fasst mehrere Felder zu einer Struktur zusammen.',
    'return': 'Beendet die Funktion und gibt den Wert dahinter zurück.',
    'while': 'Schleife, die die Bedingung nach jedem Durchlauf **erneut prüft**.',
    'if': 'Führt den nächsten Befehl nur aus, wenn die Bedingung wahr ist.',
    'else': 'Sonst-Zweig: läuft, wenn die if-Bedingung falsch ist.',
    'continue': 'Springt sofort zum nächsten Schleifendurchlauf.',
    'lock_t': 'Typ des selbst gebauten Locks.',
    '__lock_t': 'Interner Name der Lock-Struktur.',
    'lock': 'Holt das Lock bzw. Zeiger auf das Lock.',
    'unlock': 'Gibt das Lock frei.',
    'init': 'Setzt das Lock auf den Anfangszustand.',
    'lock_init': 'Setzt das Lock auf den Anfangszustand.',
    'mutex': 'Das Lock (Mutex).',
    'balance': 'Gemeinsamer Kontostand – der kritische Abschnitt.',
    'flag': 'Lock-Variable: 0 heißt frei, 1 heißt gehalten.',
    'DisableInterrupts': 'Schaltet Interrupts ab – privilegierte Operation.',
    'EnableInterrupts': 'Schaltet Interrupts wieder ein.',
    'TestAndSet': 'Atomar: alten Wert holen und neuen Wert schreiben.',
    'old_ptr': 'Zeiger auf die Speicherstelle, die gelesen und überschrieben wird.',
    'new': 'Der neue Wert, der geschrieben wird.',
    'old': 'Der alte Wert vor der Änderung.',
    'CompareAndSwap': 'Atomar: schreibt new nur, wenn *ptr gleich expected ist.',
    'ptr': 'Zeiger auf die Speicherstelle, die gelesen bzw. geändert wird.',
    'expected': 'Der Wert, den man an der Stelle erwartet.',
    'original': 'Der Wert, der vorher an der Stelle stand.',
    'LoadLinked': 'Liest einen Wert und merkt sich die Adresse für StoreConditional.',
    'StoreConditional': 'Schreibt nur, wenn seit LoadLinked niemand die Stelle geändert hat.',
    'value': 'Der Wert, der geschrieben werden soll.',
    'FetchAndAdd': 'Atomar: alten Wert holen und um 1 erhöhen.',
    'ticket': 'Nächste freie Ticketnummer.',
    'turn': 'Nummer des Tickets, das gerade dran ist.',
    'myturn': 'Die eigene Ticketnummer dieses Threads.',
    'yield': 'Gibt die CPU freiwillig ab.',
    'guard': 'Kleines Spin-Lock, das flag und die Warteschlange schützt.',
    'queue_t': 'Typ einer Warteschlange.',
    'q': 'Warteschlange der schlafenden Threads.',
    'm': 'Zeiger auf das Lock.',
    'queue_init': 'Legt eine leere Warteschlange an.',
    'queue_add': 'Hängt einen Thread an die Warteschlange.',
    'queue_empty': 'Prüft, ob die Warteschlange leer ist.',
    'queue_remove': 'Nimmt den ersten Thread aus der Warteschlange.',
    'gettid': 'Liefert die ID des aufrufenden Threads.',
    'park': 'Legt den aufrufenden Thread schlafen.',
    'unpark': 'Weckt den angegebenen Thread.',
    'mutex_lock': 'Linux-Lock auf Basis von futex holen.',
    'mutex_unlock': 'Linux-Lock auf Basis von futex freigeben.',
    'v': 'Kopie des aktuellen Lock-Werts.',
    'atomic_bit_test_set': 'Setzt ein Bit atomar und liefert seinen alten Wert.',
    'atomic_increment': 'Erhöht den Wert atomar um 1.',
    'atomic_decrement': 'Verringert den Wert atomar um 1.',
    'atomic_add_zero': 'Addiert atomar und meldet, ob das Ergebnis 0 ist.',
    'futex_wait': 'Schläft, solange der Wert noch v ist.',
    'futex_wake': 'Weckt einen Thread, der auf dem futex wartet.',
    '...': 'Auslassung: Hier steht Code, der für die Aufgabe keine Rolle spielt.',
    '||': 'Oder: Ist die linke Seite wahr, wird die rechte nicht mehr ausgewertet.'
  };

  var I = function (o) { return o; };
  var SPIN = ';';
  var FIX = [
    I({ id: 'f1', t: 't1', s: 0, title: 'Ein Lock benutzen', code: 'BASIC',
      q: 'Ein anderer Thread hält mutex gerade. Was passiert in Zeile 3?', a: ['Der Thread kehrt erst zurück, wenn er das Lock bekommen hat', 'Er betritt trotzdem den kritischen Abschnitt', 'Er überspringt Zeile 4', 'Das Programm stürzt ab'],
      w: ['Genau das verhindert das Lock.', 'Er wartet, statt zu überspringen.', 'Warten ist kein Fehler.'],
      e: 'lock() kehrt erst zurück, wenn der Halter **unlock** aufgerufen hat und dieser Thread das Lock hat.' }),
    I({ id: 'f2', t: 't2', s: 1, title: 'Lock durch Interrupts-Abschalten', code: 'INTR',
      q: 'Warum funktioniert dieses Lock nicht auf einem Multiprozessor?', a: ['Threads auf anderen CPUs laufen trotzdem in den kritischen Abschnitt', 'Weil es zu viele Interrupts gibt', 'Weil unlock fehlt', 'Es funktioniert dort'],
      w: ['Die Zahl der Interrupts ist nicht das Problem.', 'unlock steht in Zeile 4–6.', 'Abschalten wirkt nur auf der eigenen CPU.'],
      e: 'Interrupts abschalten wirkt nur auf **einer** CPU; andere CPUs laufen weiter.' }),
    I({ id: 'f3', t: 't2', s: 3, title: 'Abb. 28.1 · Lock mit einfachem Flag', code: 'FLAG',
      q: 'Wo muss ein Wechsel passieren, damit zwei Threads gleichzeitig drin sind?', a: ['Zwischen der Prüfung in Zeile 9 und dem Setzen in Zeile 11', 'Nach Zeile 15', 'Vor Zeile 5', 'Nirgends'],
      w: ['Dann ist das Lock schon frei.', 'Das ist die Initialisierung.', 'Doch: Prüfen und Setzen sind getrennt.'],
      e: 'Beide sehen flag == 0, beide setzen flag = 1 – **kein gegenseitiger Ausschluss**.' }),
    I({ id: 'f4', t: 't3', s: 0, title: 'Test-and-Set', code: 'TAS',
      q: '*old_ptr ist 0, new ist 1. Was gibt TestAndSet zurück, und was steht danach in *old_ptr?', a: ['Rückgabe 0, *old_ptr = 1', 'Rückgabe 1, *old_ptr = 1', 'Rückgabe 0, *old_ptr = 0', 'Rückgabe 1, *old_ptr = 0'],
      w: ['Zurück kommt der alte Wert.', 'new wird immer geschrieben.', 'Zurück kommt der alte, geschrieben wird der neue Wert.'],
      e: 'Zurück kommt der **alte** Wert 0, geschrieben wird der **neue** Wert 1 – alles atomar.' }),
    I({ id: 'f5', t: 't3', s: 1, title: 'Abb. 28.3 · Spin Lock mit Test-and-Set', code: 'SPINLOCK',
      q: 'Das Lock ist gerade gehalten (flag = 1). Was passiert in Zeile 11–12?', a: ['TestAndSet liefert 1, der Thread dreht weiter Runden', 'Der Thread bekommt das Lock', 'flag wird 0', 'Der Thread schläft'],
      w: ['Erst wenn TestAndSet 0 liefert.', 'TestAndSet schreibt 1, nicht 0.', 'Ein Spin Lock schläft nicht.'],
      e: 'TestAndSet gibt **1** zurück → Bedingung wahr → weiter spinnen, bis der Halter flag = 0 setzt.' }),
    I({ id: 'f6', t: 't4', s: 0, title: 'Abb. 28.4 · Compare-and-Swap', code: 'CAS',
      q: '*ptr ist 1, expected ist 0, new ist 1. Was passiert?', a: ['Nichts wird geschrieben, Rückgabe 1', '1 wird geschrieben, Rückgabe 0', 'Nichts wird geschrieben, Rückgabe 0', '0 wird geschrieben, Rückgabe 1'],
      w: ['1 ist nicht gleich 0, also kein Schreiben.', 'Zurück kommt der Originalwert 1.', 'CAS schreibt nie expected.'],
      e: 'original = 1 ≠ expected 0 → **nicht schreiben**, Rückgabe original = **1**.' }),
    I({ id: 'f7', t: 't4', s: 1, title: 'Lock mit Compare-and-Swap', code: 'CASLOCK',
      q: 'Wann endet die Schleife in Zeile 2?', a: ['Wenn CompareAndSwap 0 liefert, das Lock also frei war', 'Wenn CompareAndSwap 1 liefert', 'Nach genau einem Versuch', 'Nie'],
      w: ['1 heißt: schon gehalten – weiter spinnen.', 'Sie läuft, solange das Lock belegt ist.', 'Sobald das Lock frei ist, endet sie.'],
      e: 'Liefert CAS **0**, war flag frei und ist jetzt 1 → der Thread hat das Lock.' }),
    I({ id: 'f8', t: 't4', s: 2, title: 'Abb. 28.6 · Lock mit LL/SC', code: 'LLSC',
      q: 'StoreConditional in Zeile 5 scheitert. Was passiert?', a: ['Die äußere Schleife beginnt von vorn', 'Der Thread hat trotzdem das Lock', 'Das Programm stürzt ab', 'Der Thread schläft'],
      w: ['Nur bei Rückgabe 1 hat er es.', 'Ein gescheitertes SC ist kein Fehler.', 'Hier wird nur gespinnt.'],
      e: 'SC liefert 0, weil ein anderer Thread dazwischen war → **erneut versuchen** (Zeile 7).' }),
    I({ id: 'f9', t: 't4', s: 4, title: 'Abb. 28.7 · Ticket Lock', code: 'TICKET',
      q: 'ticket ist 5, turn ist 3. Ein neuer Thread ruft lock() auf. Wie viele unlock()-Aufrufe muss er abwarten?', a: ['2', '3', '5', '0'],
      w: ['Er bekommt myturn = 5; turn muss von 3 auf 5.', 'Gefragt ist der Abstand, nicht die Ticketnummer.', 'turn ist noch nicht 5.'],
      e: 'myturn = **5**; jedes unlock erhöht turn um 1 → 3 → 4 → 5: **2** unlocks.' }),
    I({ id: 'f10', t: 't5', s: 1, title: 'Abb. 28.8 · Lock mit yield', code: 'YIELD',
      q: 'Was macht ein Thread, der das Lock in Zeile 6 nicht bekommt?', a: ['Er gibt mit yield die CPU ab', 'Er dreht ununterbrochen Runden', 'Er schläft in einer Warteschlange', 'Er beendet sich'],
      w: ['Statt zu spinnen ruft er yield auf.', 'Warteschlangen kommen erst in Abb. 28.9.', 'yield beendet nichts.'],
      e: 'yield() gibt die CPU **freiwillig** ab – der Thread wird wieder ready.' }),
    I({ id: 'f11', t: 't5', s: 3, title: 'Abb. 28.9 · Lock mit Warteschlange', code: 'QUEUE',
      q: 'In unlock wartet jemand in der Warteschlange. Was passiert mit flag?', a: ['flag bleibt 1 – das Lock geht direkt an den geweckten Thread', 'flag wird 0', 'flag wird 2', 'flag wird gelöscht'],
      w: ['flag = 0 gibt es nur bei leerer Schlange (Zeile 30).', 'flag ist nur 0 oder 1.', 'Unsinn.'],
      e: 'Zeile 32: unpark weckt den nächsten Thread, flag bleibt **1** – er hält das Lock sofort.' }),
    I({ id: 'f12', t: 't5', s: 6, title: 'Abb. 28.10 · Linux-futex-Lock', code: 'FUTEX',
      q: 'Bit 31 von mutex ist frei. Was passiert in Zeile 4–5?', a: ['Das Bit wird gesetzt und mutex_lock kehrt sofort zurück', 'Der Thread schläft mit futex_wait', 'Der Zähler wird erhöht', 'Es wird endlos gespinnt'],
      w: ['Schlafen nur, wenn das Lock belegt ist.', 'Das passiert erst in Zeile 6.', 'Hier gibt es den schnellen Weg.'],
      e: 'atomic_bit_test_set liefert **0** → Lock geholt, **fastpath** ohne Systemaufruf.' })
  ];

  var SHARED = {
    BASIC: { code: ['lock_t mutex; // some globally-allocated lock ’mutex’', '...', 'lock(&mutex);', 'balance = balance + 1;', 'unlock(&mutex);'],
      lines: ['Ein global angelegtes Lock namens mutex.', 'Ausgelassener Code.', 'Lock holen.', 'Der kritische Abschnitt.', 'Lock freigeben.'],
      tok: { '1': 'Der Kontostand wird um 1 erhöht.', '// some globally-allocated lock ’mutex’': 'Buch-Kommentar: ein global angelegtes Lock namens mutex.' } },
    INTR: { code: ['void lock() {', '  DisableInterrupts();', '}', 'void unlock() {', '  EnableInterrupts();', '}'],
      lines: ['lock: den kritischen Abschnitt betreten.', 'Interrupts aus: Kein Wechsel kann stören.', 'Ende von lock.', 'unlock: den Abschnitt verlassen.', 'Interrupts wieder an.', 'Ende von unlock.'], tok: {} },
    FLAG: { code: ['typedef struct __lock_t { int flag; } lock_t;', '', 'void init(lock_t *mutex) {', '  // 0 -> lock is available, 1 -> held', '  mutex->flag = 0;', '}', '', 'void lock(lock_t *mutex) {', '  while (mutex->flag == 1) // TEST the flag', '    ; // spin-wait (do nothing)', '  mutex->flag = 1; // now SET it!', '}', '', 'void unlock(lock_t *mutex) {', '  mutex->flag = 0;', '}'],
      lines: ['Das Lock ist nur ein Flag.', 'Leerzeile.', 'Initialisierung.', 'Kommentar: 0 frei, 1 gehalten.', 'Anfangs frei.', 'Ende von init.', 'Leerzeile.', 'lock: Lock holen.', 'Flag prüfen: Solange gehalten …', '… warten, ohne etwas zu tun.', 'Flag setzen – nicht atomar mit der Prüfung.', 'Ende von lock.', 'Leerzeile.', 'unlock: Lock freigeben.', 'Flag zurück auf 0.', 'Ende von unlock.'],
      tok: { '->': 'Pfeil: Feld flag des Locks.', '0@5': 'Wert 0: Das Lock ist anfangs frei.', '1@9': 'Vergleich mit 1: Ist das Lock gehalten?', '1@11': 'Wert 1: Jetzt ist das Lock gehalten.', '0@15': 'Wert 0: Das Lock ist wieder frei.', ';': 'Leere Anweisung: Der Schleifenrumpf tut nichts.', '{@1': 'Beginn der Struktur.', '}@1': 'Ende der Struktur.', '// 0 -> lock is available, 1 -> held': 'Buch-Kommentar: 0 heißt frei, 1 heißt gehalten.', '// TEST the flag': 'Buch-Kommentar: das Flag prüfen.', '// spin-wait (do nothing)': 'Buch-Kommentar: aktiv warten, nichts tun.', '// now SET it!': 'Buch-Kommentar: jetzt setzen!', '0@1': 'Wert 0 heißt: frei.' } },
    TAS: { code: ['int TestAndSet(int *old_ptr, int new) {', '  int old = *old_ptr; // fetch old value at old_ptr', '  *old_ptr = new; // store ’new’ into old_ptr', '  return old; // return the old value', '}'],
      lines: ['Atomarer Hardware-Befehl, als C-Code gezeigt.', 'Alten Wert holen.', 'Neuen Wert schreiben.', 'Alten Wert zurückgeben.', 'Ende von TestAndSet.'],
      tok: { '*@2': 'Stern: liest den Wert an der Adresse.', '*@3': 'Stern: schreibt an die Adresse.', '// fetch old value at old_ptr': 'Buch-Kommentar: alten Wert holen.', '// store ’new’ into old_ptr': 'Buch-Kommentar: neuen Wert speichern.', '// return the old value': 'Buch-Kommentar: alten Wert zurückgeben.' } },
    SPINLOCK: { code: ['typedef struct __lock_t {', '  int flag;', '} lock_t;', '', 'void init(lock_t *lock) {', '  // 0: lock is available, 1: lock is held', '  lock->flag = 0;', '}', '', 'void lock(lock_t *lock) {', '  while (TestAndSet(&lock->flag, 1) == 1)', '    ; // spin-wait (do nothing)', '}', '', 'void unlock(lock_t *lock) {', '  lock->flag = 0;', '}'],
      lines: ['Beginn der Lock-Struktur.', 'Das Flag.', 'Ende der Struktur.', 'Leerzeile.', 'Initialisierung.', 'Kommentar: 0 frei, 1 gehalten.', 'Anfangs frei.', 'Ende von init.', 'Leerzeile.', 'lock: Lock holen.', 'Atomar 1 setzen und alten Wert prüfen; war er 1 …', '… weiter spinnen.', 'Ende von lock.', 'Leerzeile.', 'unlock: Lock freigeben.', 'Flag zurück auf 0.', 'Ende von unlock.'],
      tok: { '->': 'Pfeil: Feld flag des Locks.', '0@7': 'Wert 0: Das Lock ist anfangs frei.', '1@11': 'Neuer Wert 1 bzw. Vergleich: war schon gehalten?', '0@16': 'Wert 0: Das Lock ist wieder frei.', ';': 'Leere Anweisung: Der Schleifenrumpf tut nichts.', 'lock@5': 'Zeiger auf das Lock.', 'lock@15': 'Zeiger auf das Lock.', '// 0: lock is available, 1: lock is held': 'Buch-Kommentar: 0 frei, 1 gehalten.', '// spin-wait (do nothing)': 'Buch-Kommentar: aktiv warten, nichts tun.' } },
    CAS: { code: ['int CompareAndSwap(int *ptr, int expected, int new) {', '  int original = *ptr;', '  if (original == expected)', '    *ptr = new;', '  return original;', '}'],
      lines: ['Atomarer Hardware-Befehl, als C-Code gezeigt.', 'Aktuellen Wert merken.', 'Ist er der erwartete Wert …', '… dann den neuen Wert schreiben.', 'Immer den Originalwert zurückgeben.', 'Ende von CompareAndSwap.'],
      tok: { '*@2': 'Stern: liest den Wert an der Adresse.', '*@4': 'Stern: schreibt an die Adresse.' } },
    CASLOCK: { code: ['void lock(lock_t *lock) {', '  while (CompareAndSwap(&lock->flag, 0, 1) == 1)', '    ; // spin', '}'],
      lines: ['lock mit Compare-and-Swap.', 'Ist flag 0, auf 1 setzen; war es 1, weiter.', 'Spinnen.', 'Ende von lock.'],
      tok: { 'lock@1': 'Name der Funktion bzw. Zeiger auf das Lock.', '->': 'Pfeil: Feld flag des Locks.', '0': 'expected: Das Lock soll frei sein.', '1@2': 'new: 1 setzen bzw. Vergleich mit 1 (gehalten).', ';': 'Leere Anweisung: Der Schleifenrumpf tut nichts.', '// spin': 'Buch-Kommentar: spinnen.' } },
    LLSC: { code: ['void lock(lock_t *lock) {', '  while (1) {', '    while (LoadLinked(&lock->flag) == 1)', '      ; // spin until it’s zero', '    if (StoreConditional(&lock->flag, 1) == 1)', '      return; // if set-to-1 was success: done', '    // otherwise: try again', '  }', '}', '', 'void unlock(lock_t *lock) {', '  lock->flag = 0;', '}'],
      lines: ['lock mit Load-Linked und Store-Conditional.', 'Endlosschleife: so lange versuchen, bis es klappt.', 'Warten, bis flag 0 ist.', 'Spinnen.', 'Versuchen, flag auf 1 zu setzen; klappt es …', '… ist das Lock geholt.', 'Kommentar: sonst neu versuchen.', 'Ende der Endlosschleife.', 'Ende von lock.', 'Leerzeile.', 'unlock: Lock freigeben.', 'Flag zurück auf 0.', 'Ende von unlock.'],
      tok: { 'lock@1': 'Name der Funktion bzw. Zeiger auf das Lock.', 'lock@11': 'Zeiger auf das Lock.', '->': 'Pfeil: Feld flag des Locks.', '1@2': 'Immer wahr: Endlosschleife.', '1@3': 'Vergleich mit 1: Ist das Lock gehalten?', '1@5': 'Wert 1 bzw. Rückgabe 1 heißt Erfolg.', '0@12': 'Wert 0: Das Lock ist wieder frei.', ';': 'Leere Anweisung: Der Schleifenrumpf tut nichts.', '// spin until it’s zero': 'Buch-Kommentar: spinnen, bis es null ist.', '// if set-to-1 was success: done': 'Buch-Kommentar: Hat das Setzen geklappt, fertig.', '// otherwise: try again': 'Buch-Kommentar: sonst noch einmal.' } },
    TICKET: { code: ['typedef struct __lock_t {', '  int ticket;', '  int turn;', '} lock_t;', '', 'void lock_init(lock_t *lock) {', '  lock->ticket = 0;', '  lock->turn = 0;', '}', '', 'void lock(lock_t *lock) {', '  int myturn = FetchAndAdd(&lock->ticket);', '  while (lock->turn != myturn)', '    ; // spin', '}', '', 'void unlock(lock_t *lock) {', '  lock->turn = lock->turn + 1;', '}'],
      lines: ['Beginn der Lock-Struktur.', 'Nächste freie Ticketnummer.', 'Wer gerade dran ist.', 'Ende der Struktur.', 'Leerzeile.', 'Initialisierung.', 'Tickets starten bei 0.', 'Ticket 0 ist zuerst dran.', 'Ende von lock_init.', 'Leerzeile.', 'lock: Ticket ziehen.', 'Eigene Nummer holen, ticket atomar um 1 erhöhen.', 'Warten, bis die eigene Nummer dran ist.', 'Spinnen.', 'Ende von lock.', 'Leerzeile.', 'unlock: den Nächsten dranlassen.', 'turn um 1 erhöhen.', 'Ende von unlock.'],
      tok: { 'lock@6': 'Zeiger auf das Lock.', 'lock@11': 'Name der Funktion bzw. Zeiger auf das Lock.', 'lock@17': 'Zeiger auf das Lock.', '->': 'Pfeil: Feld des Locks.', '0': 'Beide Zähler starten bei 0.', '1': 'Plus 1: Der Nächste ist dran.', ';': 'Leere Anweisung: Der Schleifenrumpf tut nichts.', '// spin': 'Buch-Kommentar: spinnen.' } },
    YIELD: { code: ['void init() {', '  flag = 0;', '}', '', 'void lock() {', '  while (TestAndSet(&flag, 1) == 1)', '    yield(); // give up the CPU', '}', '', 'void unlock() {', '  flag = 0;', '}'],
      lines: ['Initialisierung.', 'Lock anfangs frei.', 'Ende von init.', 'Leerzeile.', 'lock: Lock holen.', 'Atomar setzen; war es schon gehalten …', '… die CPU abgeben statt spinnen.', 'Ende von lock.', 'Leerzeile.', 'unlock: Lock freigeben.', 'Flag zurück auf 0.', 'Ende von unlock.'],
      tok: { '0': 'Wert 0 heißt: Das Lock ist frei.', '1': 'Wert 1 heißt: Das Lock ist gehalten.', '// give up the CPU': 'Buch-Kommentar: die CPU abgeben.' } },
    QUEUE: { code: ['typedef struct __lock_t {', '  int flag;', '  int guard;', '  queue_t *q;', '} lock_t;', '', 'void lock_init(lock_t *m) {', '  m->flag = 0;', '  m->guard = 0;', '  queue_init(m->q);', '}', '', 'void lock(lock_t *m) {', '  while (TestAndSet(&m->guard, 1) == 1)', '    ; //acquire guard lock by spinning', '  if (m->flag == 0) {', '    m->flag = 1; // lock is acquired', '    m->guard = 0;', '  } else {', '    queue_add(m->q, gettid());', '    m->guard = 0;', '    park();', '  }', '}', '', 'void unlock(lock_t *m) {', '  while (TestAndSet(&m->guard, 1) == 1)', '    ; //acquire guard lock by spinning', '  if (queue_empty(m->q))', '    m->flag = 0; // let go of lock; no one wants it', '  else', '    unpark(queue_remove(m->q)); // hold lock', '                              // (for next thread!)', '  m->guard = 0;', '}'],
      lines: ['Beginn der Lock-Struktur.', 'Das eigentliche Lock.', 'Schutz für flag und Warteschlange.', 'Warteschlange der Schlafenden.', 'Ende der Struktur.', 'Leerzeile.', 'Initialisierung.', 'Lock frei.', 'guard frei.', 'Leere Warteschlange.', 'Ende von lock_init.', 'Leerzeile.', 'lock: Lock holen.', 'guard holen …', '… durch kurzes Spinnen.', 'Ist das Lock frei …', '… nehmen wir es.', 'guard freigeben.', 'Sonst:', 'Sich selbst in die Warteschlange stellen.', 'guard freigeben.', 'Schlafen legen.', 'Ende der Fallunterscheidung.', 'Ende von lock.', 'Leerzeile.', 'unlock: Lock freigeben.', 'guard holen …', '… durch kurzes Spinnen.', 'Wartet niemand …', '… wird das Lock frei.', 'Sonst:', 'Den Nächsten wecken – das Lock bleibt gehalten.', 'Kommentar: für den nächsten Thread.', 'guard freigeben.', 'Ende von unlock.'],
      tok: { '->': 'Pfeil: Feld des Locks.', '0': 'Wert 0 heißt: frei.', '1': 'Wert 1 heißt: gehalten.', '*@4': 'Stern: q ist ein Zeiger auf die Warteschlange.', ';': 'Leere Anweisung: Der Schleifenrumpf tut nichts.', '//acquire guard lock by spinning': 'Buch-Kommentar: guard durch Spinnen holen.', '// lock is acquired': 'Buch-Kommentar: Lock geholt.', '// let go of lock; no one wants it': 'Buch-Kommentar: Lock loslassen, niemand will es.', '// hold lock': 'Buch-Kommentar: Lock bleibt gehalten.', '// (for next thread!)': 'Buch-Kommentar: für den nächsten Thread!' } },
    FUTEX: { code: ['void mutex_lock (int *mutex) {', '  int v;', '  // Bit 31 was clear, we got the mutex (fastpath)', '  if (atomic_bit_test_set (mutex, 31) == 0)', '    return;', '  atomic_increment (mutex);', '  while (1) {', '    if (atomic_bit_test_set (mutex, 31) == 0) {', '      atomic_decrement (mutex);', '      return;', '    }', '    // Have to wait. First to make sure futex value', '    // we are monitoring is negative (locked).', '    v = *mutex;', '    if (v >= 0)', '      continue;', '    futex_wait (mutex, v);', '  }', '}'],
      lines: ['Linux-Lock: ein int als Lock und Zähler.', 'Hilfsvariable.', 'Kommentar: schneller Weg, wenn Bit 31 frei war.', 'Bit 31 setzen; war es frei …', '… haben wir das Lock sofort.', 'Sonst: als Wartender mitzählen.', 'Endlosschleife.', 'Noch einmal versuchen, Bit 31 zu setzen.', 'Geklappt: Wartezähler wieder verringern.', 'Lock geholt.', 'Ende des if-Blocks.', 'Kommentar: Wir müssen warten.', 'Kommentar: Erst prüfen, ob das Lock gehalten ist.', 'Aktuellen Wert lesen.', 'Nicht negativ heißt: frei geworden.', 'Dann sofort neu versuchen.', 'Sonst schlafen, solange der Wert v bleibt.', 'Ende der Schleife.', 'Ende von mutex_lock.'],
      tok: { '*@1': 'Stern: mutex ist ein Zeiger auf den int.', '*@14': 'Stern: liest den Wert, auf den mutex zeigt.', '31': 'Bit 31: das höchste Bit zeigt „gehalten“ an.', '0': 'Rückgabe 0: Das Bit war frei bzw. nicht negativ.', '1@7': 'Immer wahr: Endlosschleife.', '// Bit 31 was clear, we got the mutex (fastpath)': 'Buch-Kommentar: Bit 31 war frei, Lock geholt (schneller Weg).', '// Have to wait. First to make sure futex value': 'Buch-Kommentar: Wir müssen warten; erst den futex-Wert prüfen …', '// we are monitoring is negative (locked).': 'Buch-Kommentar: … ob er negativ, also gesperrt, ist.' } }
  };
  FIX.forEach(function (x) { if (typeof x.code === 'string') { var sh = SHARED[x.code]; x.code = sh.code; x.lines = sh.lines; x.tok = Object.assign({}, sh.tok, x.tok || {}); } });

  function intOpts(v) { var o = [String(v)]; [v + 1, v - 1, v + 2, v + 3, 0].forEach(function (c) { if (o.length < 4 && c >= 0 && o.indexOf(String(c)) < 0) o.push(String(c)); }); return o; }

  var GEN = [
    { id: 'g1', t: 't4', s: 4, title: 'Ticket Lock: wer ist dran?', f: function (r) {
      var turn = u.ri(r, 0, 6), ticket = turn + u.ri(r, 1, 5), wait = ticket - turn;
      var code = ['// lock->ticket = ' + ticket + ', lock->turn = ' + turn, 'int myturn = FetchAndAdd(&lock->ticket);', 'while (lock->turn != myturn)', '  ; // spin'];
      var lines = ['Kommentar: Zustand des Ticket Locks vor dem Aufruf.', 'myturn wird ' + ticket + ', ticket steigt auf ' + (ticket + 1) + '.', 'Warten, bis turn gleich myturn ist.', 'Spinnen.'];
      var tok = { 'lock': 'Zeiger auf das Ticket Lock.', '->': 'Pfeil: Feld des Locks.', ';': 'Leere Anweisung: Der Schleifenrumpf tut nichts.', '// spin': 'Kommentar: spinnen.' }; tok['// lock->ticket = ' + ticket + ', lock->turn = ' + turn] = 'Kommentar: ticket ist ' + ticket + ', turn ist ' + turn + '.';
      return { code: code, lines: lines, tok: tok, q: 'Wie viele **unlock()**-Aufrufe muss dieser Thread abwarten, bis er drin ist?', a: intOpts(wait), w: ['myturn ist ' + ticket + ', turn ist ' + turn + '.', 'Jedes unlock erhöht turn um genau 1.', 'Gefragt ist der Abstand.'], e: 'myturn = ' + ticket + ', turn = ' + turn + ' → **' + wait + '** unlocks.' };
    } },
    { id: 'g2', t: 't3', s: 0, title: 'Test-and-Set-Spur', f: function (r) {
      var f0 = u.ri(r, 0, 1);
      var code = ['int flag = ' + f0 + ';', 'int r = TestAndSet(&flag, 1);'];
      var lines = ['flag ist ' + f0 + (f0 ? ' – das Lock ist gehalten.' : ' – das Lock ist frei.'), 'Atomar: alten Wert holen, 1 schreiben.'];
      var tok = { 'flag': 'Lock-Variable: 0 frei, 1 gehalten.', 'r': 'Rückgabe von TestAndSet: der alte Wert.', '1@2': 'Neuer Wert: 1.' }; tok[f0 + '@1'] = f0 ? 'Startwert 1: Das Lock ist gehalten.' : 'Startwert 0: Das Lock ist frei.';
      var right = 'r = ' + f0 + ', flag = 1';
      var opts = [right]; ['r = ' + (1 - f0) + ', flag = 1', 'r = ' + f0 + ', flag = 0', 'r = 1, flag = 0', 'r = 0, flag = 0'].forEach(function (x) { if (opts.length < 4 && opts.indexOf(x) < 0) opts.push(x); });
      return { code: code, lines: lines, tok: tok, q: 'Welche Werte haben **r** und **flag** danach?', a: opts, w: ['Zurück kommt der alte Wert.', 'TestAndSet schreibt immer 1.', 'flag ist danach immer 1.'], e: 'Alter Wert **' + f0 + '** zurück, flag ist **1** → ' + (f0 ? 'schon gehalten, weiter spinnen.' : 'Lock geholt.') };
    } },
    { id: 'g3', t: 't4', s: 3, title: 'Fetch-and-Add', f: function (r) {
      var t0 = u.ri(r, 0, 9), n = u.ri(r, 2, 4), names = ['A', 'B', 'C', 'D'].slice(0, n), k = u.ri(r, 0, n - 1);
      var code = ['// lock->ticket = ' + t0];
      names.forEach(function (x) { code.push(x + ': my_' + x + ' = FetchAndAdd(&lock->ticket);'); });
      var lines = ['Kommentar: Startwert von ticket.'].concat(names.map(function (x, i) { return 'Thread ' + x + ' bekommt ' + (t0 + i) + ', ticket wird ' + (t0 + i + 1) + '.'; }));
      var tok = { 'lock': 'Zeiger auf das Ticket Lock.', '->': 'Pfeil: Feld des Locks.', ':': 'Doppelpunkt: trennt den Thread-Namen vom Aufruf.' }; tok['// lock->ticket = ' + t0] = 'Kommentar: ticket startet bei ' + t0 + '.';
      names.forEach(function (x) { tok[x] = 'Thread ' + x + '.'; tok['my_' + x] = 'Ticketnummer von Thread ' + x + '.'; });
      return { code: code, lines: lines, tok: tok, q: 'Die Threads laufen in dieser Reihenfolge. Welche Ticketnummer bekommt **Thread ' + names[k] + '**?', a: intOpts(t0 + k), w: ['FetchAndAdd gibt den alten Wert zurück.', 'Jeder Aufruf erhöht ticket um 1.', 'Zähle ab dem Startwert.'], e: 'Startwert ' + t0 + ', und vor Thread ' + names[k] + ' ziehen ' + k + ' Threads → **' + (t0 + k) + '**.' };
    } }
  ];

  OSTEP.codeq = OSTEP.codeq || {};
  OSTEP.codeq[28] = { fix: FIX, gen: GEN };
})();
