/* Kapitel 31 – Code-Test: Code aus dem Buch (Abb. 31.1–31.17) + erzeugte Varianten.
   Format wie k30-code.js: code, lines (je Zeile ein kurzer Satz), tok („wort@zeile“ hat Vorrang), q, a (a[0] richtig), w, e, t/s. */
(function () {
  var u = OSTEP.u;
  OSTEP.codeDict = OSTEP.codeDict || {};
  OSTEP.codeDict[31] = {
    'void': 'Bedeutet „kein Wert“; void * ist ein Zeiger auf beliebige Daten.',
    'int': 'C-Datentyp für ganze Zahlen.',
    'char': 'C-Datentyp für Zeichen; char *argv[] ist die Liste der Argumente.',
    'return': 'Beendet die Funktion und gibt den Wert dahinter zurück.',
    'NULL': 'Leerer Zeiger, der auf nichts zeigt.',
    'while': 'Schleife, die die Bedingung nach jedem Durchlauf **erneut prüft**.',
    'if': 'Führt den nächsten Befehl nur aus, wenn die Bedingung wahr ist.',
    'else': 'Sonst-Zweig: läuft, wenn die if-Bedingung falsch ist.',
    'for': 'Zählschleife: Startwert, Bedingung und Schritt.',
    'typedef': 'Gibt einem Datentyp einen eigenen Namen.',
    'struct': 'Fasst mehrere Felder zu einer Struktur zusammen.',
    '#include': 'Bindet eine Header-Datei mit Deklarationen ein.',
    'sem_t': 'Datentyp einer Semaphore (POSIX).',
    'sem_init': 'Initialisiert eine Semaphore: Adresse, Teilen-Flag, Anfangswert.',
    'sem_wait': 'Verringert den Wert um 1 und wartet, falls er dann negativ ist.',
    'sem_post': 'Erhöht den Wert um 1 und weckt einen Wartenden, falls es einen gibt.',
    'printf': 'Gibt Text auf dem Bildschirm aus.',
    'Pthread_create': 'Erzeugt einen neuen Thread, der die angegebene Funktion ausführt.',
    'pthread_t': 'Typ für das Handle eines Threads.',
    'pthread_cond_t': 'Typ einer Condition Variable (POSIX).',
    'pthread_mutex_t': 'Typ eines POSIX-Locks (Mutex).',
    'child': 'Funktion, die der Kind-Thread ausführt.',
    'main': 'Startfunktion des Programms – hier läuft der Elternteil.',
    'arg': 'Argument, das der Thread beim Start bekommt (hier nicht benutzt).',
    'argc': 'Anzahl der Kommandozeilen-Argumente.',
    'argv': 'Liste der Kommandozeilen-Argumente.',
    'buffer': 'Der gemeinsame Puffer mit MAX Plätzen.',
    'fill': 'Index des nächsten Platzes, in den put schreibt.',
    'use': 'Index des nächsten Platzes, aus dem get liest.',
    'MAX': 'Anzahl der Plätze im Puffer.',
    'put': 'Legt einen Wert in den Puffer.',
    'get': 'Holt einen Wert aus dem Puffer.',
    'tmp': 'Hilfsvariable: der gerade geholte Wert.',
    'empty': 'Semaphore: zählt freie Plätze, Producer warten darauf.',
    'full': 'Semaphore: zählt belegte Plätze, Consumer warten darauf.',
    'mutex': 'Binäre Semaphore (Startwert 1), die als Lock um put/get dient.',
    'producer': 'Funktion der Producer-Threads.',
    'consumer': 'Funktion der Consumer-Threads.',
    'loops': 'Wie oft die Schleife läuft.',
    'i': 'Schleifenzähler.',
    'rwlock_t': 'Typ des Reader-Writer-Locks.',
    '_rwlock_t': 'Interner Name der Struktur des Reader-Writer-Locks.',
    'rw': 'Zeiger auf den Reader-Writer-Lock.',
    'writelock': 'Semaphore: ein Schreiber oder die ganze Gruppe der Leser.',
    'readers': 'Zählt, wie viele Leser gerade im kritischen Abschnitt sind.',
    'rwlock_init': 'Setzt den Reader-Writer-Lock auf den Anfangszustand.',
    'rwlock_acquire_readlock': 'Holt den Lese-Lock.',
    'rwlock_release_readlock': 'Gibt den Lese-Lock wieder ab.',
    'rwlock_acquire_writelock': 'Holt den Schreib-Lock.',
    'rwlock_release_writelock': 'Gibt den Schreib-Lock wieder ab.',
    'get_forks': 'Holt die beiden Gabeln des Philosophen p.',
    'put_forks': 'Legt die beiden Gabeln des Philosophen p zurück.',
    'forks': 'Fünf Semaphore, eine pro Gabel, jede mit Startwert 1.',
    'left': 'Nummer der linken Gabel: left(p) = p.',
    'right': 'Nummer der rechten Gabel: right(p) = (p + 1) % 5.',
    'p': 'Nummer des Philosophen (0 bis 4).',
    'Zem_t': 'Typ der selbst gebauten Semaphore (Zemaphore).',
    '__Zem_t': 'Interner Name der Struktur der Zemaphore.',
    'Zem_init': 'Setzt den Anfangswert der Zemaphore und initialisiert Lock und CV.',
    'Zem_wait': 'Wartet, solange value ≤ 0 ist, und verringert value dann.',
    'Zem_post': 'Erhöht value und weckt einen Wartenden.',
    'Cond_init': 'Initialisiert die Condition Variable.',
    'Mutex_init': 'Initialisiert das Lock.',
    'Mutex_lock': 'Holt das Lock.',
    'Mutex_unlock': 'Gibt das Lock frei.',
    'Cond_wait': 'Gibt das Lock frei, schläft und holt das Lock beim Aufwachen wieder.',
    'Cond_signal': 'Weckt **einen** Thread, der auf der Condition Variable wartet.',
    'cond': 'Die Condition Variable, auf der Zem_wait schläft.',
    '...': 'Auslassung: Hier steht Code, der für die Aufgabe keine Rolle spielt.'
  };

  var I = function (o) { return o; };
  var FIX = [
    I({ id: 'f1', t: 't1', s: 2, title: 'Abb. 31.1 · Semaphore initialisieren',
      code: ['#include <semaphore.h>', 'sem_t s;', 'sem_init(&s, 0, 1);'],
      lines: ['Bindet die Deklarationen für Semaphore ein.', 'Deklariert die Semaphore s.', 'Initialisiert s: geteilt zwischen Threads eines Prozesses, Anfangswert 1.'],
      tok: { '<@1': 'Spitze Klammer: Header aus dem System-Verzeichnis.', 'semaphore@1': 'Name der Header-Datei semaphore.h.', '.@1': 'Punkt im Dateinamen semaphore.h.', 'h@1': 'Endung .h steht für Header-Datei.', '>@1': 'Ende des Header-Namens.', 's': 'Die Semaphore.', '0@3': 'Teilen-Flag 0: nur zwischen Threads **desselben Prozesses**.', '1@3': 'Anfangswert 1.' },
      q: 'Was bedeutet die **0** in Zeile 3?', a: ['Die Semaphore wird zwischen Threads desselben Prozesses geteilt', 'Der Anfangswert ist 0', 'Es dürfen 0 Threads warten', 'Die Semaphore ist gesperrt'],
      w: ['Der Anfangswert ist das dritte Argument, hier 1.', 'Die Zahl der Wartenden gibt man nicht vor.', 'Ob sie frei ist, bestimmt der Anfangswert.'],
      e: 'Das zweite Argument 0 heißt: Die Semaphore wird nur von Threads **desselben Prozesses** benutzt.' }),
    I({ id: 'f2', t: 't1', s: 3, title: 'Abb. 31.2 · wait und post (Bedeutung)',
      code: ['int sem_wait(sem_t *s) {', '  // Wert von s um 1 verringern', '  // warten, falls der Wert negativ ist', '}', 'int sem_post(sem_t *s) {', '  // Wert von s um 1 erhöhen', '  // wartet jemand: einen davon wecken', '}'],
      lines: ['Beginn von sem_wait.', 'Schritt 1: Der Wert sinkt um 1.', 'Schritt 2: Ist der Wert jetzt negativ, schläft der Aufrufer.', 'Ende von sem_wait.', 'Beginn von sem_post.', 'Schritt 1: Der Wert steigt um 1.', 'Schritt 2: Wartet jemand, wird genau einer geweckt.', 'Ende von sem_post.'],
      tok: { 's': 'Zeiger auf die Semaphore.', '// Wert von s um 1 verringern': 'Kommentar: Bedeutung des ersten Schritts von sem_wait.', '// warten, falls der Wert negativ ist': 'Kommentar: Nur bei negativem Wert wird gewartet.', '// Wert von s um 1 erhöhen': 'Kommentar: Bedeutung des ersten Schritts von sem_post.', '// wartet jemand: einen davon wecken': 'Kommentar: sem_post weckt höchstens einen Thread.' },
      q: 'Wann muss der Aufrufer von **sem_wait** warten?', a: ['Wenn der Wert nach dem Verringern negativ ist', 'Immer', 'Wenn der Wert nach dem Verringern 0 ist', 'Nie – nur sem_post wartet'],
      w: ['Bei einem Startwert ≥ 1 kehrt sem_wait sofort zurück.', 'Bei 0 kehrt sem_wait noch sofort zurück.', 'sem_post wartet nie.'],
      e: 'sem_wait verringert zuerst und wartet nur, wenn der Wert dann **negativ** ist.' }),
    I({ id: 'f3', t: 't2', s: 0, title: 'Abb. 31.3 · binäre Semaphore = Lock',
      code: ['sem_t m;', 'sem_init(&m, 0, X); // init to X', '', 'sem_wait(&m);', '// critical section here', 'sem_post(&m);'],
      lines: ['Deklariert die Semaphore m.', 'Initialisiert m mit dem gesuchten Wert X.', 'Leerzeile.', 'Lock holen: Wert sinkt um 1.', 'Hier liegt der kritische Abschnitt.', 'Lock freigeben: Wert steigt um 1.'],
      tok: { 'm': 'Die Semaphore, die als Lock dient.', '0@2': 'Teilen-Flag 0: Threads eines Prozesses.', 'X': 'Der gesuchte Anfangswert.', '// init to X': 'Buch-Kommentar: Mit welchem Wert X initialisieren.', '// critical section here': 'Buch-Kommentar: Hier steht der kritische Abschnitt.' },
      q: 'Welchen Wert muss **X** haben, damit m als Lock funktioniert?', a: ['1', '0', '2', '−1'],
      w: ['Mit 0 würde schon der erste Thread warten.', 'Mit 2 kämen zwei Threads gleichzeitig hinein.', 'Negativ initialisiert man nicht.'],
      e: 'Mit **1** kommt genau ein Thread durch (1 → 0), jeder weitere wartet.' }),
    I({ id: 'f4', t: 't2', s: 3, title: 'Abb. 31.6 · Elternteil wartet auf Kind', code: 'PARENT',
      q: 'Welchen Wert muss **X** in Zeile 7 haben, damit der Elternteil auf das Kind wartet?', a: ['0', '1', '2', '−1'],
      w: ['Mit 1 liefe der Elternteil sofort weiter.', 'Mit 2 liefe der Elternteil sofort weiter.', 'Negativ initialisiert man nicht.'],
      e: 'Mit **0** wird der Wert beim sem_wait des Elternteils negativ, und er wartet auf sem_post des Kindes.' }),
    I({ id: 'f5', t: 't2', s: 3, title: 'Abb. 31.6 · Elternteil wartet auf Kind', code: 'PARENT',
      q: 'X = 0. Das Kind läuft **komplett durch**, bevor der Elternteil Zeile 11 erreicht. Welchen Wert hat s nach Zeile 3?', a: ['1', '0', '−1', '2'],
      w: ['sem_post hat den Wert erhöht.', 'Negativ wird er nur, wenn jemand wartet.', 'Nur ein sem_post wurde ausgeführt.'],
      e: 'sem_post erhöht von 0 auf **1** – später geht der Elternteil ohne Warten durch.' }),
    I({ id: 'f6', t: 't3', s: 0, title: 'Abb. 31.10 · empty und full',
      code: ['void *producer(void *arg) {', '  for (i = 0; i < loops; i++) {', '    sem_wait(&empty);  // Line P1', '    put(i);            // Line P2', '    sem_post(&full);   // Line P3', '  }', '}', 'int main(...) {', '  sem_init(&empty, 0, MAX);', '  sem_init(&full, 0, 0);', '}'],
      lines: ['Producer-Funktion.', 'loops-mal einen Wert erzeugen.', 'Auf einen freien Platz warten.', 'Wert i in den Puffer legen.', 'Melden: ein Platz mehr belegt.', 'Ende der Schleife.', 'Ende des Producers.', 'Hauptprogramm (gekürzt).', 'empty startet mit MAX: alle Plätze frei.', 'full startet mit 0: noch nichts belegt.', 'Ende von main.'],
      tok: { '0@2': 'Startwert 0 für den Zähler.', '<': 'Kleiner als: Schleife läuft, solange i < loops.', '++': 'i um 1 erhöhen.', '// Line P1': 'Buch-Markierung P1.', '// Line P2': 'Buch-Markierung P2.', '// Line P3': 'Buch-Markierung P3.', '0@9': 'Teilen-Flag 0: Threads eines Prozesses.', '0@10': 'Erste 0: Teilen-Flag, zweite 0: Anfangswert.' },
      q: 'Mit welchen Werten starten **empty** und **full** (Zeilen 9 und 10)?', a: ['empty = MAX, full = 0', 'empty = 0, full = MAX', 'beide 1', 'beide 0'],
      w: ['Dann würde der Producer sofort warten.', 'Das wäre ein Lock, kein Zähler für Plätze.', 'Mit empty = 0 könnte nie jemand etwas ablegen.'],
      e: 'Anfangs sind alle MAX Plätze frei (**empty = MAX**) und keiner belegt (**full = 0**).' }),
    I({ id: 'f7', t: 't3', s: 1, title: 'Abb. 31.9 · put und get',
      code: ['int buffer[MAX];', 'int fill = 0;', 'int use = 0;', 'void put(int value) {', '  buffer[fill] = value;       // Line F1', '  fill = (fill + 1) % MAX;    // Line F2', '}', 'int get() {', '  int tmp = buffer[use];      // Line G1', '  use = (use + 1) % MAX;      // Line G2', '  return tmp;', '}'],
      lines: ['Der Puffer mit MAX Plätzen.', 'put schreibt als Nächstes an Platz 0.', 'get liest als Nächstes an Platz 0.', 'put legt value in den Puffer.', 'Wert an Platz fill schreiben.', 'fill einen Platz weiter, nach dem letzten wieder 0.', 'Ende von put.', 'get holt einen Wert.', 'Wert an Platz use lesen.', 'use einen Platz weiter, nach dem letzten wieder 0.', 'Den gelesenen Wert zurückgeben.', 'Ende von get.'],
      tok: { '0@2': 'Startplatz 0 für put.', '0@3': 'Startplatz 0 für get.', 'value': 'Der Wert, den put in den Puffer legt.', '1@6': 'Einen Platz weiter.', '1@10': 'Einen Platz weiter.', '%': 'Modulo: der Index läuft im Kreis.', '// Line F1': 'Buch-Markierung F1: hier wird geschrieben.', '// Line F2': 'Buch-Markierung F2: hier wird fill erhöht.', '// Line G1': 'Buch-Markierung G1: hier wird gelesen.', '// Line G2': 'Buch-Markierung G2: hier wird use erhöht.' },
      q: 'MAX = 10, zwei Producer rufen fast gleichzeitig put auf. Wo kann ein Wert verloren gehen?', a: ['In Zeile 5 (F1): beide schreiben an denselben Platz, bevor fill erhöht wird', 'In Zeile 9 (G1): get liest doppelt', 'In Zeile 1: der Puffer ist zu klein', 'Nirgends – put ist atomar'],
      w: ['G1 gehört zu get, nicht zu den Producern.', 'Die Größe ist nicht das Problem.', 'put besteht aus zwei getrennten Schritten.'],
      e: 'Wird Pa nach F1 vor F2 unterbrochen, schreibt Pb an **denselben Platz** und überschreibt den Wert.' }),
    I({ id: 'f8', t: 't3', s: 2, title: 'Abb. 31.11 · Mutex falsch platziert',
      code: ['void *producer(void *arg) {', '  sem_wait(&mutex);  // Line P0 (NEW)', '  sem_wait(&empty);  // Line P1', '  put(i);            // Line P2', '  sem_post(&full);   // Line P3', '  sem_post(&mutex);  // Line P4 (NEW)', '}', 'void *consumer(void *arg) {', '  sem_wait(&mutex);  // Line C0 (NEW)', '  sem_wait(&full);   // Line C1', '  int tmp = get();   // Line C2', '  sem_post(&empty);  // Line C3', '  sem_post(&mutex);  // Line C4 (NEW)', '}'],
      lines: ['Producer (Schleife ausgelassen).', 'Lock holen – noch **vor** dem Warten auf empty.', 'Auf einen freien Platz warten, Lock bleibt gehalten.', 'Wert ablegen.', 'Belegten Platz melden.', 'Lock freigeben.', 'Ende des Producers.', 'Consumer (Schleife ausgelassen).', 'Lock holen – noch **vor** dem Warten auf full.', 'Auf einen belegten Platz warten, Lock bleibt gehalten.', 'Wert holen.', 'Freien Platz melden.', 'Lock freigeben.', 'Ende des Consumers.'],
      tok: { '// Line P0 (NEW)': 'Buch-Markierung P0: neu eingefügtes Lock-Holen.', '// Line P1': 'Buch-Markierung P1.', '// Line P2': 'Buch-Markierung P2.', '// Line P3': 'Buch-Markierung P3.', '// Line P4 (NEW)': 'Buch-Markierung P4: neu eingefügtes Lock-Freigeben.', '// Line C0 (NEW)': 'Buch-Markierung C0: neu eingefügtes Lock-Holen.', '// Line C1': 'Buch-Markierung C1.', '// Line C2': 'Buch-Markierung C2.', '// Line C3': 'Buch-Markierung C3.', '// Line C4 (NEW)': 'Buch-Markierung C4: neu eingefügtes Lock-Freigeben.' },
      q: 'Der Consumer läuft zuerst, der Puffer ist leer. Warum hängt das Programm?', a: ['Der Consumer schläft in Zeile 10 mit gehaltenem mutex, der Producer hängt in Zeile 2', 'Der Producer schläft in Zeile 3, weil empty 0 ist', 'get in Zeile 11 liest einen leeren Puffer', 'sem_post in Zeile 13 fehlt'],
      w: ['empty ist anfangs MAX – dort wartet der Producer nicht.', 'Bis Zeile 11 kommt der Consumer gar nicht.', 'Die Zeile ist da, wird aber nie erreicht.'],
      e: 'Der Consumer hält **mutex** und wartet auf full, der Producer wartet auf mutex – ein klassischer **Deadlock**.' }),
    I({ id: 'f9', t: 't3', s: 3, title: 'Abb. 31.12 · Mutex richtig platziert',
      code: ['void *producer(void *arg) {', '  sem_wait(&empty);  // Line P1', '  sem_wait(&mutex);  // Line P1.5 (lock)', '  put(i);            // Line P2', '  sem_post(&mutex);  // Line P2.5 (unlock)', '  sem_post(&full);   // Line P3', '}', 'void *consumer(void *arg) {', '  sem_wait(&full);   // Line C1', '  sem_wait(&mutex);  // Line C1.5 (lock)', '  int tmp = get();   // Line C2', '  sem_post(&mutex);  // Line C2.5 (unlock)', '  sem_post(&empty);  // Line C3', '}'],
      lines: ['Producer (Schleife ausgelassen).', 'Zuerst auf einen freien Platz warten – ohne Lock.', 'Dann das Lock holen.', 'Wert ablegen: der kritische Abschnitt.', 'Lock sofort wieder freigeben.', 'Belegten Platz melden.', 'Ende des Producers.', 'Consumer (Schleife ausgelassen).', 'Zuerst auf einen belegten Platz warten – ohne Lock.', 'Dann das Lock holen.', 'Wert holen: der kritische Abschnitt.', 'Lock sofort wieder freigeben.', 'Freien Platz melden.', 'Ende des Consumers.'],
      tok: { '// Line P1': 'Buch-Markierung P1.', '// Line P1.5 (lock)': 'Buch-Markierung P1.5: Lock holen.', '// Line P2': 'Buch-Markierung P2.', '// Line P2.5 (unlock)': 'Buch-Markierung P2.5: Lock freigeben.', '// Line P3': 'Buch-Markierung P3.', '// Line C1': 'Buch-Markierung C1.', '// Line C1.5 (lock)': 'Buch-Markierung C1.5: Lock holen.', '// Line C2': 'Buch-Markierung C2.', '// Line C2.5 (unlock)': 'Buch-Markierung C2.5: Lock freigeben.', '// Line C3': 'Buch-Markierung C3.' },
      q: 'Warum gibt es hier keinen Deadlock mehr?', a: ['Gewartet wird auf empty/full, bevor das Lock geholt wird – niemand schläft mit dem Lock', 'Weil es zwei Locks gibt', 'Weil empty mit 0 startet', 'Weil put atomar ist'],
      w: ['Es gibt weiterhin nur einen mutex.', 'empty startet mit MAX.', 'put ist nicht atomar – deshalb braucht es den mutex.'],
      e: 'Der mutex umgibt nur noch put und get, darum schläft niemand mehr **mit gehaltenem Lock**.' }),
    I({ id: 'f10', t: 't4', s: 1, title: 'Abb. 31.13 · Reader-Writer-Lock',
      code: ['void rwlock_acquire_readlock(rwlock_t *rw) {', '  sem_wait(&rw->lock);', '  rw->readers++;', '  if (rw->readers == 1) // first reader gets writelock', '    sem_wait(&rw->writelock);', '  sem_post(&rw->lock);', '}', 'void rwlock_release_readlock(rwlock_t *rw) {', '  sem_wait(&rw->lock);', '  rw->readers--;', '  if (rw->readers == 0) // last reader lets it go', '    sem_post(&rw->writelock);', '  sem_post(&rw->lock);', '}', 'void rwlock_acquire_writelock(rwlock_t *rw) {', '  sem_wait(&rw->writelock);', '}'],
      lines: ['Ein Leser will hinein.', 'readers schützen: lock holen.', 'Ein Leser mehr.', 'Ist es der erste Leser …', 'Dann holt er den writelock für alle Leser.', 'lock freigeben.', 'Ende von acquire_readlock.', 'Ein Leser geht.', 'readers schützen: lock holen.', 'Ein Leser weniger.', 'Ist es der letzte Leser …', 'Dann gibt er den writelock frei.', 'lock freigeben.', 'Ende von release_readlock.', 'Ein Schreiber will hinein.', 'Er wartet auf den writelock.', 'Ende von acquire_writelock.'],
      tok: { 'lock': 'Binäre Semaphore, die den Zähler readers schützt.', '->': 'Pfeil: Feld der Struktur, auf die rw zeigt.', '++': 'readers um 1 erhöhen.', '--': 'readers um 1 verringern.', '1@4': 'readers == 1: Das ist der erste Leser.', '0@11': 'readers == 0: Das war der letzte Leser.', '// first reader gets writelock': 'Buch-Kommentar: Der erste Leser holt den writelock.', '// last reader lets it go': 'Buch-Kommentar: Der letzte Leser gibt den writelock frei.' },
      q: 'Welche Zeile sorgt dafür, dass ein Schreiber wartet, solange Leser drin sind?', a: ['Zeile 5: der erste Leser holt den writelock', 'Zeile 2: sem_wait(&rw->lock)', 'Zeile 3: rw->readers++', 'Zeile 13: sem_post(&rw->lock)'],
      w: ['lock schützt nur den Zähler readers.', 'Der Zähler allein sperrt niemanden aus.', 'Das gibt nur lock wieder frei.'],
      e: 'Der erste Leser hält den **writelock**, bis der letzte Leser ihn in Zeile 12 freigibt.' }),
    I({ id: 'f11', t: 't5', s: 3, title: 'Abb. 31.16 · Abhängigkeit brechen',
      code: ['void get_forks(int p) {', '  if (p == 4) {', '    sem_wait(&forks[right(p)]);', '    sem_wait(&forks[left(p)]);', '  } else {', '    sem_wait(&forks[left(p)]);', '    sem_wait(&forks[right(p)]);', '  }', '}'],
      lines: ['Philosoph p will beide Gabeln.', 'Sonderfall: Philosoph 4.', 'Er holt zuerst die rechte Gabel.', 'Danach die linke Gabel.', 'Alle anderen Philosophen …', 'holen zuerst die linke Gabel.', 'Danach die rechte Gabel.', 'Ende der Fallunterscheidung.', 'Ende von get_forks.'],
      tok: { '4@2': 'Philosoph Nummer 4 – der mit der höchsten Nummer.' },
      q: 'Was ändert dieser Code gegenüber der kaputten Version aus Abb. 31.15?', a: ['Philosoph 4 holt zuerst rechts, dann links', 'Alle holen zuerst rechts', 'Philosoph 4 isst nie', 'Es gibt eine sechste Gabel'],
      w: ['Dann gäbe es wieder einen Kreis.', 'Er isst ganz normal.', 'Es bleiben fünf Gabeln.'],
      e: 'Weil Philosoph 4 **andersherum** greift, kann sich kein Kreis aus Wartenden mehr schließen.' }),
    I({ id: 'f12', t: 't6', s: 1, title: 'Abb. 31.17 · Zemaphore',
      code: ['void Zem_wait(Zem_t *s) {', '  Mutex_lock(&s->lock);', '  while (s->value <= 0)', '    Cond_wait(&s->cond, &s->lock);', '  s->value--;', '  Mutex_unlock(&s->lock);', '}', 'void Zem_post(Zem_t *s) {', '  Mutex_lock(&s->lock);', '  s->value++;', '  Cond_signal(&s->cond);', '  Mutex_unlock(&s->lock);', '}'],
      lines: ['Zem_wait: das Gegenstück zu sem_wait.', 'Lock holen.', 'Schleife: läuft, solange value nicht positiv ist.', 'Schläft und gibt dabei das Lock frei.', 'Erst jetzt wird value verringert.', 'Lock freigeben.', 'Ende von Zem_wait.', 'Zem_post: das Gegenstück zu sem_post.', 'Lock holen.', 'value erhöhen.', 'Einen Wartenden wecken.', 'Lock freigeben.', 'Ende von Zem_post.'],
      tok: { 's': 'Zeiger auf die Zemaphore.', 'lock': 'Das Lock (Mutex) der Zemaphore.', 'value': 'Der Wert der Zemaphore.', '->': 'Pfeil: Feld der Struktur, auf die s zeigt.', '<=': 'Kleiner oder gleich: value ist 0 oder weniger.', '0@3': 'Grenze 0: bei value ≤ 0 wird gewartet.', '--': 'value um 1 verringern.', '++': 'value um 1 erhöhen.' },
      q: 'Warum wird value bei der Zemaphore nie negativ?', a: ['Zem_wait wartet, solange value ≤ 0 ist, und verringert erst danach (Zeile 5)', 'Weil Zem_post value immer auf 1 setzt', 'Weil das Lock value schützt', 'Weil Cond_wait value erhöht'],
      w: ['Zem_post erhöht nur um 1.', 'Das Lock verhindert Races, aber nicht negative Werte.', 'Cond_wait ändert value nicht.'],
      e: 'Verringert wird erst, wenn value positiv ist – anders als bei Dijkstras Semaphore.' })
  ];

  var SHARED = {
    PARENT: { code: ['void *child(void *arg) {', '  printf("child\\n");', '  sem_post(&s); // signal here: child is done', '  return NULL;', '}', 'int main(int argc, char *argv[]) {', '  sem_init(&s, 0, X); // what should X be?', '  printf("parent: begin\\n");', '  pthread_t c;', '  Pthread_create(&c, NULL, child, NULL);', '  sem_wait(&s); // wait here for child', '  printf("parent: end\\n");', '}'],
      lines: ['Funktion des Kind-Threads.', 'Das Kind druckt „child“.', 'Das Kind meldet „fertig“: s steigt um 1.', 'Das Kind kehrt zurück.', 'Ende von child.', 'Hier läuft der Elternteil.', 'Initialisiert s mit dem gesuchten Wert X.', 'Der Elternteil druckt „parent: begin“.', 'Variable für das Handle des Kindes.', 'Erzeugt den Kind-Thread.', 'Der Elternteil wartet, bis das Kind fertig ist.', 'Erst danach druckt er „parent: end“.', 'Ende von main.'],
      tok: { 's': 'Die Semaphore für die Reihenfolge Kind → Elternteil.', 'c': 'Handle (pthread_t) des Kind-Threads.', 'X': 'Der gesuchte Anfangswert.', '0@7': 'Teilen-Flag 0: Threads eines Prozesses.', 'NULL@10': 'Hier: Standard-Attribute bzw. kein Argument.', '"child\\n"': 'Ausgabetext „child“, \\n = Zeilenumbruch.', '"parent: begin\\n"': 'Ausgabetext „parent: begin“, \\n = Zeilenumbruch.', '"parent: end\\n"': 'Ausgabetext „parent: end“, \\n = Zeilenumbruch.', '// signal here: child is done': 'Buch-Kommentar: Hier meldet das Kind „fertig“.', '// what should X be?': 'Buch-Kommentar: Welcher Anfangswert ist richtig.', '// wait here for child': 'Buch-Kommentar: Hier wartet der Elternteil auf das Kind.' } }
  };
  FIX.forEach(function (x) { if (typeof x.code === 'string') { var sh = SHARED[x.code]; x.code = sh.code; x.lines = sh.lines; x.tok = Object.assign({}, sh.tok, x.tok || {}); } });

  function intOpts(v, cands) { var o = [String(v)]; cands.concat([v + 1, v - 1, v + 2, -v, v - 2]).forEach(function (c) { if (o.length < 4 && o.indexOf(String(c)) < 0) o.push(String(c)); }); return o; }

  var GEN = [
    { id: 'g1', t: 't1', s: 4, title: 'Semaphore-Spur', f: function (r) {
      var s0 = u.ri(r, 0, 2), n = u.ri(r, 3, 5), ops = [], v = s0, code = ['sem_init(&s, 0, ' + s0 + ');'], lines = ['s startet mit dem Wert ' + s0 + '.'], tok = { 's': 'Die Semaphore.' };
      tok['0@1'] = 'Teilen-Flag 0: Threads eines Prozesses.'; if (s0 !== 0) tok[s0 + '@1'] = 'Anfangswert ' + s0 + '.'; else tok['0@1'] = 'Erste 0: Teilen-Flag, zweite 0: Anfangswert.';
      var thr = ['T1', 'T2', 'T3', 'T4', 'T5'];
      for (var i = 0; i < n; i++) {
        var post = i > 0 && u.ri(r, 0, 2) === 0, th = thr[i];
        v += post ? 1 : -1;
        code.push(th + ': ' + (post ? 'sem_post(&s);' : 'sem_wait(&s);'));
        lines.push(th + (post ? ' erhöht s auf ' : ' verringert s auf ') + v + (post ? '.' : (v < 0 ? ' und wartet.' : ' und läuft weiter.')));
        tok[th] = 'Thread ' + th + '.';
      }
      tok[':'] = 'Doppelpunkt: trennt den Thread-Namen vom Aufruf.';
      var waiting = Math.max(0, -v), askW = v < 0 && u.ri(r, 0, 1);
      if (askW) return { code: code, lines: lines, tok: tok, q: 'Wie viele Threads **warten** nach diesen Aufrufen?', a: intOpts(waiting, [n, waiting + 1, 0]).slice(0, 4), w: [1, 2, 3].map(function () { return 'Wert negativ heißt: Betrag des Werts = Zahl der Wartenden.'; }), e: 's endet bei ' + v + ', also warten **' + waiting + '** Threads.' };
      return { code: code, lines: lines, tok: tok, q: 'Welchen Wert hat **s** nach diesen Aufrufen?', a: intOpts(v, [s0, -v]), w: [1, 2, 3].map(function () { return 'Jedes sem_wait zieht 1 ab, jedes sem_post zählt 1 dazu.'; }), e: 'Die Spur endet bei **' + v + '** – tippe die Zeilen an, um jeden Schritt zu sehen.' };
    } },
    { id: 'g2', t: 't5', s: 1, title: 'Gabeln eines Philosophen', f: function (r) {
      var p = u.ri(r, 0, 4), fix = u.ri(r, 0, 1), L = p, R = (p + 1) % 5, first = fix && p === 4 ? R : L, second = fix && p === 4 ? L : R;
      var code = ['int left(int p)  { return p; }', 'int right(int p) { return (p + 1) % 5; }', '// Philosoph ' + p + (fix ? ' (Abb. 31.16)' : ' (Abb. 31.15)'), fix && p === 4 ? 'sem_wait(&forks[right(' + p + ')]);' : 'sem_wait(&forks[left(' + p + ')]);', fix && p === 4 ? 'sem_wait(&forks[left(' + p + ')]);' : 'sem_wait(&forks[right(' + p + ')]);'];
      var lines = ['left(p) liefert einfach p.', 'right(p) liefert (p + 1) % 5.', 'Welcher Philosoph und welche Variante.', 'Holt zuerst Gabel ' + first + '.', 'Holt danach Gabel ' + second + '.'];
      var tok = { '1@2': 'Eins weiter nach rechts.', '5@2': 'Fünf Gabeln: Modulo 5 lässt die Nummer im Kreis laufen.', '%': 'Modulo: nach Gabel 4 kommt wieder Gabel 0.' };
      tok['// Philosoph ' + p + (fix ? ' (Abb. 31.16)' : ' (Abb. 31.15)')] = 'Kommentar: Philosoph ' + p + ' in der ' + (fix ? 'reparierten' : 'kaputten') + ' Variante.';
      tok[p + '@4'] = 'Philosoph ' + p + '.'; tok[p + '@5'] = 'Philosoph ' + p + '.';
      var right = 'Erst Gabel ' + first + ', dann Gabel ' + second, opts = [right, 'Erst Gabel ' + second + ', dann Gabel ' + first, 'Erst Gabel ' + p + ', dann Gabel ' + (p + 1), 'Erst Gabel ' + ((p + 4) % 5) + ', dann Gabel ' + p];
      var seen = {}, a = []; opts.forEach(function (o) { if (!seen[o]) { seen[o] = 1; a.push(o); } }); var k = 0; while (a.length < 4) { var o2 = 'Erst Gabel ' + k + ', dann Gabel ' + ((k + 2) % 5); if (!seen[o2]) { seen[o2] = 1; a.push(o2); } k++; }
      return { code: code, lines: lines, tok: tok, q: 'Welche Gabeln holt Philosoph ' + p + ' in welcher Reihenfolge?', a: a.slice(0, 4), w: [1, 2, 3].map(function () { return 'left(' + p + ') = ' + L + ' und right(' + p + ') = (' + p + ' + 1) % 5 = ' + R + '.'; }), e: 'left(' + p + ') = ' + L + ', right(' + p + ') = ' + R + ', also **' + right + '**.' };
    } },
    { id: 'g3', t: 't6', s: 0, title: 'Throttling', f: function (r) {
      var k = u.ri(r, 2, 6), n = u.ri(r, k + 2, k + 12), askW = u.ri(r, 0, 1);
      var code = ['sem_t s;', 'sem_init(&s, 0, ' + k + '); // höchstens ' + k + ' gleichzeitig', '// ' + n + ' Threads führen aus:', 'sem_wait(&s);', '// speicherintensive Region', 'sem_post(&s);'];
      var lines = ['Die Semaphore, die die Region drosselt.', 'Startwert ' + k + ': so viele Threads dürfen gleichzeitig hinein.', 'Kommentar: ' + n + ' Threads wollen in die Region.', 'Platz in der Region holen – bei Wert < 0 warten.', 'Hier braucht jeder Thread viel Speicher.', 'Platz in der Region freigeben.'];
      var tok = { 's': 'Die Semaphore für das Throttling.', '0@2': 'Teilen-Flag 0: Threads eines Prozesses.' };
      tok[k + '@2'] = 'Höchstzahl ' + k + ' gleichzeitiger Threads.'; tok['// höchstens ' + k + ' gleichzeitig'] = 'Kommentar: Bedeutung des Startwerts.'; tok['// ' + n + ' Threads führen aus:'] = 'Kommentar: So viele Threads laufen diesen Code.'; tok['// speicherintensive Region'] = 'Kommentar: der Bereich, der nicht überlastet werden soll.';
      var v = askW ? n - k : k;
      return { code: code, lines: lines, tok: tok, q: askW ? 'Alle ' + n + ' Threads kommen gleichzeitig an. Wie viele **warten** in sem_wait?' : 'Alle ' + n + ' Threads kommen gleichzeitig an. Wie viele sind **gleichzeitig** in der Region?', a: intOpts(v, askW ? [n, k] : [n, n - k]), w: [1, 2, 3].map(function () { return 'Die Semaphore lässt ' + k + ' hinein, die übrigen warten.'; }), e: askW ? n + ' − ' + k + ' = **' + v + '** Threads warten.' : 'Genau **' + k + '** – so viele erlaubt der Startwert.' };
    } }
  ];

  OSTEP.codeq = OSTEP.codeq || {};
  OSTEP.codeq[31] = { fix: FIX, gen: GEN };
})();
