/* Kapitel 30 – Code-Test: Code aus dem Buch (Abb. 30.2–30.15) + erzeugte Varianten.
   Jede Aufgabe: code (Zeilen), lines (Erklärung je Zeile), tok (Erklärungen für Wörter/Werte, „wort@zeile“ hat Vorrang),
   q, a (a[0] richtig), w (Gründe für a[1..3]), e (Erklärung), t/s (Thema/Abschnitt für Tipp & Nachlesen). */
(function () {
  var u = OSTEP.u;
  OSTEP.codeDict = OSTEP.codeDict || {};
  /* Wörterbuch für Kapitel 30: gilt in allen Aufgaben, sofern die Aufgabe nichts Genaueres angibt */
  OSTEP.codeDict[30] = {
    'void': 'Bedeutet „kein Wert“; void * ist ein Zeiger auf beliebige Daten.',
    'int': 'C-Datentyp für ganze Zahlen.',
    'char': 'C-Datentyp für ein Zeichen; char *argv[] ist die Liste der Kommandozeilen-Argumente.',
    'volatile': 'Wert wird bei jedem Zugriff neu gelesen, weil ihn ein anderer Thread ändert.',
    'return': 'Beendet die Funktion und gibt den Wert dahinter an den Aufrufer zurück.',
    'NULL': 'Leerer Zeiger, der auf nichts zeigt.',
    'while': 'Schleife, die die Bedingung nach jedem Durchlauf **erneut prüft**.',
    'if': 'Prüft die Bedingung nur **einmal** und danach nicht wieder.',
    'for': 'Zählschleife: Startwert; Bedingung; Schritt – hier läuft sie loops-mal.',
    '#define': 'Legt eine Konstante fest: Überall, wo der Name im Code steht, wird der Wert eingesetzt.',
    'printf': 'Gibt Text auf dem Bildschirm aus.',
    'assert': 'Bricht das Programm ab, wenn die Bedingung falsch ist.',
    'pthread_t': 'Typ für das Handle eines Threads – damit kann man den Thread später ansprechen.',
    'pthread_mutex_t': 'Typ eines POSIX-Locks (Mutex).',
    'pthread_cond_t': 'Typ einer Condition Variable (POSIX).',
    'mutex_t': 'Kurzform im Buch für ein Lock (Mutex).',
    'cond_t': 'Kurzform im Buch für eine Condition Variable.',
    'PTHREAD_MUTEX_INITIALIZER': 'Statischer Startwert für ein Lock: macht es sofort benutzbar (frei).',
    'PTHREAD_COND_INITIALIZER': 'Statischer Startwert für eine Condition Variable: leere Warteschlange.',
    'Pthread_create': 'Erzeugt einen neuen Thread, der die angegebene Funktion ausführt.',
    'Pthread_mutex_lock': 'Wrapper: holt das Lock – wartet, falls es ein anderer Thread hält.',
    'Pthread_mutex_unlock': 'Wrapper: gibt das Lock wieder frei.',
    'Pthread_cond_wait': 'Gibt das Lock frei, schläft und holt das Lock beim Aufwachen wieder.',
    'Pthread_cond_signal': 'Weckt **einen** wartenden Thread – wartet keiner, passiert nichts.',
    'pthread_cond_broadcast': 'Weckt **alle** Threads, die auf der Condition Variable warten.',
    'done': 'Zustandsvariable: 0 heißt Kind läuft noch, 1 heißt Kind ist fertig.',
    'thr_exit': 'Selbst gebaute Funktion: das Kind meldet „fertig“ und weckt den Elternteil.',
    'thr_join': 'Selbst gebaute Funktion: der Elternteil wartet, bis das Kind fertig ist.',
    'child': 'Funktion, die der Kind-Thread ausführt.',
    'main': 'Startfunktion des Programms – hier läuft der Elternteil (main-Thread).',
    'arg': 'Argument, das der Thread beim Start bekommt (hier nicht benutzt).',
    'argc': 'Anzahl der Kommandozeilen-Argumente.',
    'argv': 'Liste der Kommandozeilen-Argumente.',
    'buffer': 'Der gemeinsame Puffer, in den Producer schreiben und aus dem Consumer lesen.',
    'count': 'Zählt die belegten Plätze im Puffer (0 = leer).',
    'put': 'Legt einen Wert in den Puffer.',
    'get': 'Holt einen Wert aus dem Puffer.',
    'value': 'Der Wert, den put in den Puffer legt.',
    'tmp': 'Hilfsvariable: der gerade aus dem Puffer geholte Wert.',
    'loops': 'Wie oft die Schleife läuft.',
    'i': 'Schleifenzähler.',
    'mutex': 'Das Lock, das den Puffer und count schützt.',
    'cond': 'Die **eine** Condition Variable, auf der Producer **und** Consumer warten.',
    'empty': 'Condition Variable „Platz frei“: Producer warten darauf, Consumer signalisieren sie.',
    'fill': 'Condition Variable „Wert da“: Consumer warten darauf, Producer signalisieren sie.',
    'producer': 'Funktion der Producer-Threads: erzeugen Werte und legen sie in den Puffer.',
    'consumer': 'Funktion der Consumer-Threads: holen Werte aus dem Puffer.',
    'MAX': 'Anzahl der Plätze im Puffer.',
    'fill_ptr': 'Index des nächsten Platzes, in den put schreibt.',
    'use_ptr': 'Index des nächsten Platzes, aus dem get liest.',
    'bytesLeft': 'Wie viele Bytes im Heap noch frei sind.',
    'MAX_HEAP_SIZE': 'Gesamtgröße des Heaps – anfangs ist alles frei.',
    'size': 'Anzahl der Bytes, um die es geht.',
    'ptr': 'Zeiger auf den Speicherbereich.',
    'allocate': 'Fordert size Bytes an – wartet, bis genug frei ist.',
    'free': 'Gibt size Bytes zurück und signalisiert den Wartenden (hier selbst geschrieben).',
    '...': 'Auslassung: Hier steht weiterer Code, der für die Aufgabe keine Rolle spielt.',
    '// c1': 'Markierung c1 aus dem Buch: Consumer holt das Lock.',
    '// c2': 'Markierung c2: Consumer prüft, ob der Puffer leer ist.',
    '// c3': 'Markierung c3: Consumer wartet (schläft).',
    '// c4': 'Markierung c4: Consumer holt einen Wert.',
    '// c5': 'Markierung c5: Consumer signalisiert.',
    '// c6': 'Markierung c6: Consumer gibt das Lock frei.'
  };

  var I = function (o) { return o; };
  var FIX = [
    I({ id: 'f1', t: 't1', s: 1, title: 'Abb. 30.2 · Warten durch Drehen',
      code: ['volatile int done = 0;', 'void *child(void *arg) {', '  printf("child\\n");', '  done = 1;', '  return NULL;', '}', 'int main(int argc, char *argv[]) {', '  printf("parent: begin\\n");', '  pthread_t c;', '  Pthread_create(&c, NULL, child, NULL);', '  while (done == 0)', '    ; // spin', '  printf("parent: end\\n");', '}'],
      lines: ['Gemeinsame Zustandsvariable done, anfangs 0: Das Kind ist noch nicht fertig.', 'Beginn der Funktion child – sie läuft im Kind-Thread.', 'Das Kind druckt „child“.', 'Das Kind meldet „fertig“: done wird 1.', 'Das Kind ist fertig und kehrt zurück (kein Rückgabewert).', 'Ende von child.', 'Beginn von main – hier läuft der Elternteil.', 'Der Elternteil druckt „parent: begin“.', 'Variable c für das Handle des Kind-Threads.', 'Erzeugt den Kind-Thread, der child ausführt.', 'Schleife: läuft, solange done noch 0 ist.', 'Leerer Schleifenrumpf: Der Elternteil **dreht sich** und prüft sofort wieder.', 'Erst wenn done 1 ist, druckt der Elternteil „parent: end“.', 'Ende von main.'],
      tok: { '0@1': 'Anfangswert 0: Das Kind ist noch nicht fertig.', '1@4': 'Neuer Wert 1: Das Kind ist fertig.', '0@11': 'Vergleich mit 0: noch nicht fertig → weiter drehen.', 'c': 'Handle (pthread_t) des Kind-Threads – hier ist c **keine** Condition Variable.', ';@12': 'Leere Anweisung: Die Schleife tut nichts außer done zu prüfen.', '// spin': 'Kommentar aus dem Buch: Hier wird gedreht (aktives Warten).', '"child\\n"@3': 'Ausgabetext „child“, \\n = Zeilenumbruch.', '"parent: begin\\n"': 'Ausgabetext „parent: begin“, \\n = Zeilenumbruch.', '"parent: end\\n"': 'Ausgabetext „parent: end“, \\n = Zeilenumbruch.', 'NULL@10': 'Hier: Standard-Attribute bzw. kein Argument für child.' },
      q: 'Was macht der Elternteil in den Zeilen 11–12?', a: ['Er dreht sich und prüft done immer wieder – das verschwendet CPU-Zeit', 'Er schläft, bis das Kind ihn weckt', 'Er wartet mit pthread_join auf das Kind', 'Er beendet den Kind-Thread'],
      w: ['Ohne Condition Variable schläft hier niemand – der Schleifenrumpf ist leer.', 'pthread_join kommt in diesem Code gar nicht vor.', 'Er beendet niemanden, er wartet nur.'],
      e: 'Die leere while-Schleife lässt den Elternteil **drehen** und CPU-Zeit verschwenden.' }),
    I({ id: 'f2', t: 't1', s: 3, title: 'Abb. 30.3 · join mit Condition Variable', code: 'JOIN',
      q: 'In welcher Zeile wird das Lock m freigegeben, **während** der Elternteil schläft?', a: ['Zeile 13 – Pthread_cond_wait gibt m beim Einschlafen frei', 'Zeile 14 – Pthread_mutex_unlock', 'Zeile 8 – im Kind', 'Gar nicht – der Elternteil hält m beim Schlafen'],
      w: ['Zeile 14 läuft erst nach dem Aufwachen.', 'Zeile 8 gehört zu thr_exit – dort gibt das Kind sein eigenes Lock frei.', 'Dann könnte das Kind in Zeile 5 das Lock nie bekommen.'],
      e: 'Pthread_cond_wait gibt m beim Einschlafen **atomar frei** und holt es beim Aufwachen wieder.' }),
    I({ id: 'f3', t: 't1', s: 4, title: 'Abb. 30.3 · join mit Condition Variable', code: 'JOIN',
      q: 'Das Kind ist schon komplett durchgelaufen (done = 1). Welche Zeilen von thr_join führt der Elternteil aus?', a: ['11, 12 und 14 – die Schleife wird übersprungen', '11, 12, 13 und 14', 'Nur Zeile 13', 'Keine – er bleibt in Zeile 13 hängen'],
      w: ['Zeile 13 läuft nur, wenn done == 0 ist.', 'Vorher muss er das Lock holen und done prüfen.', 'done ist 1 – er muss gar nicht warten.'],
      e: 'Weil done schon 1 ist, ist die while-Bedingung falsch und Zeile 13 wird **übersprungen**.' }),
    I({ id: 'f4', t: 't2', s: 0, title: 'Abb. 30.4 · ohne Zustandsvariable',
      code: ['void thr_exit() {', '  Pthread_mutex_lock(&m);', '  Pthread_cond_signal(&c);', '  Pthread_mutex_unlock(&m);', '}', 'void thr_join() {', '  Pthread_mutex_lock(&m);', '  Pthread_cond_wait(&c, &m);', '  Pthread_mutex_unlock(&m);', '}'],
      lines: ['Das Kind meldet „fertig“ – aber ohne done.', 'Lock m holen.', 'Einen Wartenden wecken – schläft niemand, geht das Signal verloren.', 'Lock m freigeben.', 'Ende von thr_exit.', 'Der Elternteil will warten.', 'Lock m holen.', 'Schlafen – **ohne** vorher zu prüfen, ob das Kind schon fertig ist.', 'Lock m freigeben (nach dem Aufwachen).', 'Ende von thr_join.'],
      tok: { 'm': 'Das Lock (Mutex), das zu c gehört.', 'c': 'Die Condition Variable, auf der der Elternteil wartet.' },
      q: 'Das Kind ruft thr_exit auf, **bevor** der Elternteil thr_join erreicht. Was passiert in Zeile 8?', a: ['Der Elternteil schläft für immer – das Signal aus Zeile 3 ging ins Leere', 'Der Elternteil läuft sofort weiter', 'Zeile 8 wird übersprungen', 'Das Kind wird erneut gestartet'],
      w: ['Ohne done kann er nicht sehen, dass das Kind fertig ist.', 'wait steht hier ohne Bedingung – es wird immer aufgerufen.', 'Davon steht nichts im Code.'],
      e: 'Ohne **done** geht das frühe Signal verloren, und der Elternteil wartet ewig.' }),
    I({ id: 'f5', t: 't2', s: 1, title: 'Abb. 30.5 · ohne Lock (kein echter Code)',
      code: ['void thr_exit() {', '  done = 1;', '  Pthread_cond_signal(&c);', '}', 'void thr_join() {', '  if (done == 0)', '    Pthread_cond_wait(&c);', '}'],
      lines: ['Das Kind meldet „fertig“ – ohne Lock.', 'done wird 1.', 'Einen Wartenden wecken – wartet niemand, passiert nichts.', 'Ende von thr_exit.', 'Der Elternteil will warten – ohne Lock.', 'Prüft einmal, ob das Kind noch nicht fertig ist.', 'Schläft, falls ja (Gedankenexperiment ohne Mutex).', 'Ende von thr_join.'],
      tok: { '1@2': 'Neuer Wert 1: Das Kind ist fertig.', '0@6': 'Vergleich mit 0: Kind noch nicht fertig.', 'c': 'Die Condition Variable, auf der der Elternteil wartet.', 'Pthread_cond_wait@7': 'Nur mit c – in echt verlangt wait immer auch einen Mutex.' },
      q: 'Wo genau liegt der gefährliche Moment?', a: ['Zwischen Zeile 6 (done == 0 geprüft) und Zeile 7 (wait)', 'Zwischen Zeile 2 und Zeile 3', 'Vor Zeile 6', 'Nach Zeile 7'],
      w: ['Dass das Kind erst done setzt und dann signalisiert, ist gewollt.', 'Vorher hat der Elternteil noch nichts geprüft – dann sähe er done = 1.', 'Dann schläft er bereits und wird geweckt.'],
      e: 'Wird der Elternteil zwischen Prüfen und wait unterbrochen, verpasst er das Signal und **schläft für immer**.' }),
    I({ id: 'f6', t: 't3', s: 1, title: 'Abb. 30.6 · put und get (v1)',
      code: ['int buffer;', 'int count = 0; // anfangs leer', 'void put(int value) {', '  assert(count == 0);', '  count = 1;', '  buffer = value;', '}', 'int get() {', '  assert(count == 1);', '  count = 0;', '  return buffer;', '}'],
      lines: ['Der Puffer: eine einzige Ganzzahl.', 'count = 0 heißt: Puffer leer.', 'put legt value in den Puffer.', 'Der Puffer **muss leer** sein – sonst bricht das Programm ab.', 'Puffer als voll markieren.', 'Wert hineinlegen.', 'Ende von put.', 'get holt den Wert heraus.', 'Der Puffer **muss voll** sein – sonst bricht das Programm ab.', 'Puffer als leer markieren.', 'Den Wert zurückgeben.', 'Ende von get.'],
      tok: { 'buffer@1': 'Der Puffer – hier nur ein einziger Wert.', '0@2': 'Anfangswert 0: leer.', '// anfangs leer': 'Kommentar aus dem Buch: count = 0 bedeutet leer.', '0@4': 'put verlangt count == 0 (leer).', '1@5': 'count = 1: jetzt voll.', '1@9': 'get verlangt count == 1 (voll).', '0@10': 'count = 0: jetzt wieder leer.' },
      q: 'Ein Consumer ruft get() auf, während der Puffer **leer** ist. Welche Zeile schlägt an?', a: ['Zeile 9: assert(count == 1)', 'Zeile 4: assert(count == 0)', 'Zeile 10: count = 0', 'Keine – get liefert einfach 0'],
      w: ['Zeile 4 gehört zu put.', 'Bis Zeile 10 kommt er nicht – die Assertion davor bricht ab.', 'Die Assertion in Zeile 9 verhindert genau das.'],
      e: 'get verlangt einen vollen Puffer, darum schlägt bei leerem Puffer **assert(count == 1)** an.' }),
    I({ id: 'f7', t: 't3', s: 3, title: 'Abb. 30.8 · Consumer: eine CV und if', code: 'CONS_IF',
      q: 'Zwei Consumer, ein Producer. Welche Änderung behebt Problem 1 („Tc2 schleicht sich rein“)?', a: ['In Zeile 5 if durch while ersetzen', 'In Zeile 8 das signal entfernen', 'In Zeile 4 ein zweites Lock holen', 'Zeile 7 vor Zeile 5 schieben'],
      w: ['Dann würde niemand mehr geweckt.', 'Ein zweites Lock hilft nicht – es fehlt die erneute Prüfung.', 'Dann würde get ganz ohne Prüfung aufgerufen.'],
      e: 'Mit **while** prüft ein geweckter Consumer count neu und schläft bei leerem Puffer wieder ein.' }),
    I({ id: 'f8', t: 't4', s: 1, title: 'Abb. 30.10 · Consumer: eine CV und while', code: 'CONS_WHILE',
      q: 'Zwei Consumer schlafen, der Producer füllt den Puffer und schläft dann selbst. Welche Zeile kann jetzt den **falschen** Thread wecken?', a: ['Zeile 8 (c5): Pthread_cond_signal(&cond)', 'Zeile 6 (c3): Pthread_cond_wait', 'Zeile 4 (c1): Pthread_mutex_lock', 'Zeile 10: printf'],
      w: ['wait weckt niemanden – es legt schlafen.', 'lock weckt niemanden.', 'printf gibt nur aus.'],
      e: 'Mit nur **einer** CV kann das signal in c5 einen Consumer statt des Producers wecken.' }),
    I({ id: 'f9', t: 't4', s: 2, title: 'Abb. 30.12 · zwei Condition Variables',
      code: ['cond_t empty, fill;', 'mutex_t mutex;', 'void *producer(void *arg) {', '  ...', '  Pthread_mutex_lock(&mutex);', '  while (count == 1)', '    Pthread_cond_wait(&empty, &mutex);', '  put(i);', '  Pthread_cond_signal(&fill);', '  Pthread_mutex_unlock(&mutex);', '}', 'void *consumer(void *arg) {', '  ...', '  Pthread_mutex_lock(&mutex);', '  while (count == 0)', '    Pthread_cond_wait(&fill, &mutex);', '  int tmp = get();', '  Pthread_cond_signal(&empty);', '  Pthread_mutex_unlock(&mutex);', '}'],
      lines: ['Zwei Condition Variables: empty („Platz frei“) und fill („Wert da“).', 'Ein Lock für Puffer und count.', 'Producer-Funktion.', 'Ausgelassen: die for-Schleife über loops.', 'Lock holen.', 'Schleife: läuft, solange der Puffer voll ist.', 'Wartet schlafend auf **empty** und gibt dabei das Lock frei.', 'Wert i in den Puffer legen.', '**fill** signalisieren: weckt einen Consumer.', 'Lock freigeben.', 'Ende des Producers.', 'Consumer-Funktion.', 'Ausgelassen: die for-Schleife über loops.', 'Lock holen.', 'Schleife: läuft, solange der Puffer leer ist.', 'Wartet schlafend auf **fill** und gibt dabei das Lock frei.', 'Wert holen.', '**empty** signalisieren: weckt einen Producer.', 'Lock freigeben.', 'Ende des Consumers.'],
      tok: { '1@6': 'count == 1: Der Puffer (ein Platz) ist voll.', '0@15': 'count == 0: Der Puffer ist leer.' },
      q: 'Warum kann ein Consumer hier nie versehentlich einen anderen Consumer wecken?', a: ['Consumer signalisieren nur empty (Zeile 18) – darauf warten nur Producer (Zeile 7)', 'Weil while benutzt wird', 'Weil es nur einen Mutex gibt', 'Weil Consumer nie signalisieren'],
      w: ['while löst Problem 1 (neu prüfen), nicht das Wecken des Falschen.', 'Der Mutex entscheidet nicht, wer geweckt wird.', 'Doch – in Zeile 18.'],
      e: 'Consumer signalisieren nur **empty**, und darauf warten nur Producer.' }),
    I({ id: 'f10', t: 't4', s: 3, title: 'Abb. 30.13 · Ringpuffer',
      code: ['int buffer[MAX];', 'int fill_ptr = 0;', 'int use_ptr  = 0;', 'int count    = 0;', 'void put(int value) {', '  buffer[fill_ptr] = value;', '  fill_ptr = (fill_ptr + 1) % MAX;', '  count++;', '}', 'int get() {', '  int tmp = buffer[use_ptr];', '  use_ptr = (use_ptr + 1) % MAX;', '  count--;', '  return tmp;', '}'],
      lines: ['Der Puffer: ein Array mit MAX Plätzen.', 'Hier schreibt put als Nächstes hin – anfangs Platz 0.', 'Hier liest get als Nächstes – anfangs Platz 0.', 'Anzahl belegter Plätze – anfangs 0 (leer).', 'put legt value in den Puffer.', 'Wert an Platz fill_ptr schreiben.', 'fill_ptr einen Platz weiter – nach dem letzten wieder auf 0.', 'Ein Platz mehr belegt.', 'Ende von put.', 'get holt einen Wert.', 'Wert an Platz use_ptr lesen.', 'use_ptr einen Platz weiter – nach dem letzten wieder auf 0.', 'Ein Platz weniger belegt.', 'Den gelesenen Wert zurückgeben.', 'Ende von get.'],
      tok: { '0@2': 'Startplatz 0 für put.', '0@3': 'Startplatz 0 für get.', '0@4': 'Anfangs ist nichts belegt.', '1@7': 'Einen Platz weiter.', '1@12': 'Einen Platz weiter.', '%': 'Modulo: Rest der Division durch MAX – der Index läuft im Kreis (…, MAX − 1, 0, 1, …).' },
      q: 'Wozu dient „% MAX“ in Zeile 7?', a: ['fill_ptr springt nach dem letzten Platz wieder auf 0 – der Puffer ist ein Ring', 'Es begrenzt count auf MAX', 'Es teilt den Wert durch MAX', 'Es verhindert, dass der Producer schläft'],
      w: ['count wird in Zeile 8 einfach erhöht – dass er nicht über MAX geht, regelt die Warte-Bedingung count == MAX.', '% ist der Rest der Division, nicht die Division.', 'Schlafen regelt die Condition Variable, nicht put.'],
      e: 'Durch % MAX springt fill_ptr nach dem letzten Platz wieder auf 0.' }),
    I({ id: 'f11', t: 't5', s: 0, title: 'Abb. 30.15 · Speicherverwaltung',
      code: ['int bytesLeft = MAX_HEAP_SIZE;', 'cond_t c;', 'mutex_t m;', 'void *allocate(int size) {', '  Pthread_mutex_lock(&m);', '  while (bytesLeft < size)', '    Pthread_cond_wait(&c, &m);', '  void *ptr = ...; // Speicher vom Heap', '  bytesLeft -= size;', '  Pthread_mutex_unlock(&m);', '  return ptr;', '}', 'void free(void *ptr, int size) {', '  Pthread_mutex_lock(&m);', '  bytesLeft += size;', '  Pthread_cond_signal(&c); // wen??', '  Pthread_mutex_unlock(&m);', '}'],
      lines: ['Freie Bytes – anfangs der ganze Heap.', 'Eine Condition Variable für alle, die auf Speicher warten.', 'Das Lock für bytesLeft.', 'allocate fordert size Bytes an.', 'Lock holen.', 'Schleife: läuft, solange nicht genug Speicher frei ist.', 'Schläft und gibt dabei das Lock frei.', 'Speicher vom Heap nehmen (Details ausgelassen).', 'Die genommenen Bytes abziehen.', 'Lock freigeben.', 'Zeiger auf den Speicher zurückgeben.', 'Ende von allocate.', 'free gibt size Bytes zurück.', 'Lock holen.', 'Die zurückgegebenen Bytes dazuzählen.', 'Weckt **einen** Wartenden – womöglich den falschen.', 'Lock freigeben.', 'Ende von free.'],
      tok: { 'c': 'Die Condition Variable, auf der allocate wartet.', 'm': 'Das Lock, das bytesLeft schützt.', '// Speicher vom Heap': 'Kommentar: Hier würde wirklich Speicher vom Heap genommen – im Buch ausgelassen.', '// wen??': 'Buch-Kommentar: Unklar ist, welchen Wartenden signal wecken soll.', '-=': 'Abziehen: bytesLeft = bytesLeft − size.', '+=': 'Dazuzählen: bytesLeft = bytesLeft + size.', '<': 'Kleiner als: Es ist weniger frei als gebraucht.' },
      q: 'Welche Änderung schlagen Lampson und Redell vor, damit immer der passende Thread weiterkommt?', a: ['Zeile 16: pthread_cond_broadcast statt Pthread_cond_signal', 'Zeile 6: if statt while', 'Zeile 15: bytesLeft -= size', 'Zeile 14: ein zweites Lock holen'],
      w: ['Dann würde nach dem Aufwachen nicht mehr neu geprüft.', 'Dann würde der Speicher falsch gezählt.', 'Ein Lock entscheidet nicht, wen signal weckt.'],
      e: '**broadcast** weckt alle Wartenden, und jeder prüft in Zeile 6 selbst, ob genug frei ist.' })
  ];

  /* gemeinsam benutzte Codestücke */
  var SHARED = {
    JOIN: { code: ['int done = 0;', 'pthread_mutex_t m = PTHREAD_MUTEX_INITIALIZER;', 'pthread_cond_t c = PTHREAD_COND_INITIALIZER;', 'void thr_exit() {', '  Pthread_mutex_lock(&m);', '  done = 1;', '  Pthread_cond_signal(&c);', '  Pthread_mutex_unlock(&m);', '}', 'void thr_join() {', '  Pthread_mutex_lock(&m);', '  while (done == 0)', '    Pthread_cond_wait(&c, &m);', '  Pthread_mutex_unlock(&m);', '}'],
      lines: ['Zustandsvariable done, anfangs 0: Kind noch nicht fertig.', 'Das Lock m, sofort benutzbar.', 'Die Condition Variable c, anfangs wartet niemand.', 'Das Kind ruft thr_exit auf, wenn es fertig ist.', 'Lock m holen.', 'done = 1: Kind ist fertig.', 'Einen Wartenden auf c wecken (den Elternteil, falls er schläft).', 'Lock m freigeben.', 'Ende von thr_exit.', 'Der Elternteil ruft thr_join auf, um zu warten.', 'Lock m holen.', 'Schleife: läuft, solange das Kind nicht fertig ist (done == 0).', 'Schläft: m wird dabei frei und beim Aufwachen wieder geholt.', 'Lock m freigeben.', 'Ende von thr_join.'],
      tok: { '0@1': 'Anfangswert 0: Kind noch nicht fertig.', '1@6': 'Neuer Wert 1: Kind fertig.', '0@12': 'Vergleich mit 0: Kind noch nicht fertig → warten.', 'm': 'Das Lock (Mutex), das done und c schützt.', 'c': 'Die Condition Variable, auf der der Elternteil wartet.' } },
    CONS_IF: { code: ['void *consumer(void *arg) {', '  int i;', '  for (i = 0; i < loops; i++) {', '    Pthread_mutex_lock(&mutex);         // c1', '    if (count == 0)                     // c2', '      Pthread_cond_wait(&cond, &mutex); // c3', '    int tmp = get();                    // c4', '    Pthread_cond_signal(&cond);         // c5', '    Pthread_mutex_unlock(&mutex);       // c6', '    printf("%d\\n", tmp);', '  }', '}'],
      lines: ['Consumer-Funktion.', 'Schleifenzähler i.', 'loops-mal einen Wert holen.', 'c1: Lock holen.', 'c2: Puffer leer – mit if nur **einmal** geprüft.', 'c3: Wenn ja, auf cond schlafen.', 'c4: Wert holen – ohne erneute Prüfung nach dem Aufwachen!', 'c5: cond signalisieren – weckt irgendeinen Wartenden.', 'c6: Lock freigeben.', 'Den geholten Wert ausgeben.', 'Ende der Schleife.', 'Ende des Consumers.'],
      tok: { '0@3': 'Startwert 0 für den Zähler.', '0@5': 'count == 0: Puffer leer.', '<': 'Kleiner als: Schleife läuft, solange i < loops.', '++': 'i um 1 erhöhen.', '"%d\\n"': 'Format: %d setzt eine ganze Zahl (tmp) ein, \\n = Zeilenumbruch.' } },
    CONS_WHILE: { code: ['void *consumer(void *arg) {', '  int i;', '  for (i = 0; i < loops; i++) {', '    Pthread_mutex_lock(&mutex);         // c1', '    while (count == 0)                  // c2', '      Pthread_cond_wait(&cond, &mutex); // c3', '    int tmp = get();                    // c4', '    Pthread_cond_signal(&cond);         // c5', '    Pthread_mutex_unlock(&mutex);       // c6', '    printf("%d\\n", tmp);', '  }', '}'],
      lines: ['Consumer-Funktion.', 'Schleifenzähler i.', 'loops-mal einen Wert holen.', 'c1: Lock holen.', 'c2: Solange der Puffer leer ist – nach jedem Aufwachen **neu** geprüft (while).', 'c3: auf cond schlafen.', 'c4: Wert holen – jetzt sicher, dass einer da ist.', 'c5: cond signalisieren – mit nur einer CV kann das auch einen Consumer wecken.', 'c6: Lock freigeben.', 'Den geholten Wert ausgeben.', 'Ende der Schleife.', 'Ende des Consumers.'],
      tok: { '0@3': 'Startwert 0 für den Zähler.', '0@5': 'count == 0: Puffer leer.', '<': 'Kleiner als: Schleife läuft, solange i < loops.', '++': 'i um 1 erhöhen.', '"%d\\n"': 'Format: %d setzt eine ganze Zahl (tmp) ein, \\n = Zeilenumbruch.' } }
  };
  FIX.forEach(function (x) { if (typeof x.code === 'string') { var sh = SHARED[x.code]; x.code = sh.code; x.lines = sh.lines; x.tok = Object.assign({}, sh.tok, x.tok || {}); } });

  /* Generatoren: neuer Code bei jedem Test */
  var GEN = [
    { id: 'g1', t: 't4', s: 3, title: 'Ringpuffer: put()-Spur', f: function (r) {
      var max = u.ri(r, 3, 6), f0 = u.ri(r, 0, max - 1), k = u.ri(r, 2, 4), vals = [], code = ['#define MAX ' + max, 'int fill_ptr = ' + f0 + ';'], lines = ['Der Puffer hat ' + max + ' Plätze (0 bis ' + (max - 1) + ').', 'put schreibt als Nächstes an Platz ' + f0 + '.'], tok = {};
      tok[max + '@1'] = 'Anzahl der Plätze: ' + max + '.'; tok[f0 + '@2'] = 'Aktueller Schreibplatz: ' + f0 + '.';
      var p = f0;
      for (var i = 0; i < k; i++) { var v = 10 * (i + 1); vals.push(v); code.push('put(' + v + ');'); lines.push('Schreibt ' + v + ' an Platz ' + p + ', danach fill_ptr = (' + p + ' + 1) % ' + max + ' = ' + ((p + 1) % max) + '.'); tok[v + '@' + (i + 3)] = 'Der Wert ' + v + ', der in den Puffer geschrieben wird.'; p = (p + 1) % max; }
      var right = String(p), wrong = [String(f0 + k), String(k % max), String((p + 1) % max), String((p + max - 1) % max)].filter(function (x, i, a) { return x !== right && a.indexOf(x) === i; }).slice(0, 3);
      while (wrong.length < 3) { var c = String(u.ri(r, 0, max)); if (c !== right && wrong.indexOf(c) < 0) wrong.push(c); }
      var W = {}; W[String(f0 + k)] = 'Ohne „% MAX“ gerechnet – der Index läuft aber im Kreis.'; W[String(k % max)] = 'Start ist fill_ptr = ' + f0 + ', nicht 0.';
      return { code: code, lines: lines, tok: tok, q: 'Ringpuffer wie in Abb. 30.13: put schreibt an fill_ptr und setzt fill_ptr = (fill_ptr + 1) % MAX. Welchen Wert hat **fill_ptr** nach diesen Aufrufen?', a: [right].concat(wrong), w: wrong.map(function (x) { return W[x] || 'Zähl Schritt für Schritt mit: jedes put → (fill_ptr + 1) % MAX.'; }), e: '(' + f0 + ' + ' + k + ') % ' + max + ' = **' + p + '** – jede put-Zeile zeigt beim Antippen den Zwischenschritt.' };
    } },
    { id: 'g2', t: 't4', s: 1, title: 'Producer/Consumer-Variante', f: function (r) {
      var kw = u.ri(r, 0, 1) ? 'while' : 'if', two = u.ri(r, 0, 1), cw = two ? 'fill' : 'cond', cs = two ? 'empty' : 'cond';
      var code = ['// 1 Producer, 2 Consumer, MAX = 1', '// Consumer (der Producer ist spiegelbildlich gebaut):', 'Pthread_mutex_lock(&mutex);', kw + ' (count == 0)', '  Pthread_cond_wait(&' + cw + ', &mutex);', 'int tmp = get();', 'Pthread_cond_signal(&' + cs + ');', 'Pthread_mutex_unlock(&mutex);'];
      var lines = ['Ausgangslage: ein Producer, zwei Consumer, ein Pufferplatz.', 'Der Producer wartet spiegelbildlich (auf ' + (two ? 'empty, signalisiert fill' : 'cond, signalisiert cond') + ').', 'Lock holen.', kw === 'if' ? 'Puffer leer – mit if nur **einmal** geprüft.' : 'Puffer leer – mit while nach dem Aufwachen **neu** geprüft.', 'Auf ' + cw + ' schlafen.', 'Wert holen.', cs + ' signalisieren – ' + (two ? 'darauf warten nur Producer.' : 'darauf warten Producer **und** Consumer.'), 'Lock freigeben.'];
      var tok = { '// 1 Producer, 2 Consumer, MAX = 1': 'Kommentar: die Ausgangslage dieser Aufgabe.', '// Consumer (der Producer ist spiegelbildlich gebaut):': 'Kommentar: Der Producer ist genauso aufgebaut.', '0@4': 'count == 0: Puffer leer.' };
      var O = ['Korrekt – keines der beiden Probleme', 'Problem 1: ein geweckter Consumer findet einen leeren Puffer (Assertion)', 'Problem 2: ein Consumer weckt einen Consumer – am Ende schlafen alle', 'Beide Probleme können auftreten'];
      var k = kw === 'while' ? (two ? 0 : 2) : (two ? 1 : 3);
      var why = ['Mit while und zwei CVs ist das die korrekte Lösung aus dem Buch.', 'Mit if prüft ein geweckter Consumer nicht neu, und ein anderer kann den Wert vorher holen.', 'Mit nur einer CV kann signal den falschen Thread wecken.', 'Mit if und nur einer CV sind beide Fehler möglich.'];
      return { code: code, lines: lines, tok: tok, q: 'Welche Aussage trifft auf diese Variante zu?', a: [O[k]].concat(O.filter(function (_, i) { return i !== k; })), w: [0, 1, 2, 3].filter(function (i) { return i !== k; }).map(function (i) { return why[i]; }), e: why[k] };
    } },
    { id: 'g3', t: 't2', s: 1, title: 'join-Variante', f: function (r) {
      var V = [['mit done und Lock', 0], ['ohne done', 1], ['ohne Lock', 2]], v = u.pick(r, V)[1], sc = v === 2 ? u.ri(r, 0, 1) : u.ri(r, 0, 1);
      var code, lines, tok = {};
      if (v === 0) { code = ['void thr_exit() {', '  Pthread_mutex_lock(&m);', '  done = 1;', '  Pthread_cond_signal(&c);', '  Pthread_mutex_unlock(&m);', '}', 'void thr_join() {', '  Pthread_mutex_lock(&m);', '  while (done == 0)', '    Pthread_cond_wait(&c, &m);', '  Pthread_mutex_unlock(&m);', '}']; lines = ['Das Kind meldet „fertig“.', 'Lock holen.', 'done = 1: Kind fertig.', 'Einen Wartenden wecken.', 'Lock freigeben.', 'Ende von thr_exit.', 'Der Elternteil wartet.', 'Lock holen.', 'Schleife: läuft, solange das Kind nicht fertig ist (done == 0).', 'Schläft und gibt dabei das Lock frei.', 'Lock freigeben.', 'Ende von thr_join.']; tok['1@3'] = 'Neuer Wert 1: Kind fertig.'; tok['0@9'] = 'Vergleich mit 0: Kind noch nicht fertig.'; }
      else if (v === 1) { code = ['void thr_exit() {', '  Pthread_mutex_lock(&m);', '  Pthread_cond_signal(&c);', '  Pthread_mutex_unlock(&m);', '}', 'void thr_join() {', '  Pthread_mutex_lock(&m);', '  Pthread_cond_wait(&c, &m);', '  Pthread_mutex_unlock(&m);', '}']; lines = ['Das Kind meldet „fertig“ – ohne done.', 'Lock holen.', 'Einen Wartenden wecken – wartet niemand, geht es verloren.', 'Lock freigeben.', 'Ende von thr_exit.', 'Der Elternteil wartet.', 'Lock holen.', 'Schlafen – ohne Prüfung, ob das Kind schon fertig ist.', 'Lock freigeben.', 'Ende von thr_join.']; }
      else { code = ['void thr_exit() {', '  done = 1;', '  Pthread_cond_signal(&c);', '}', 'void thr_join() {', '  if (done == 0)', '    Pthread_cond_wait(&c);', '}']; lines = ['Das Kind meldet „fertig“ – ohne Lock.', 'done = 1.', 'Einen Wartenden wecken.', 'Ende von thr_exit.', 'Der Elternteil wartet – ohne Lock.', 'Kind noch nicht fertig?', 'Schläft, falls ja (Gedankenexperiment ohne Mutex).', 'Ende von thr_join.']; tok['1@2'] = 'Neuer Wert 1: Kind fertig.'; tok['0@6'] = 'Vergleich mit 0: Kind noch nicht fertig.'; tok['Pthread_cond_wait@7'] = 'Hier nur mit c – in echt verlangt pthread_cond_wait immer auch einen Mutex.'; }
      tok.m = 'Das Lock, das zu c gehört.'; tok.c = 'Die Condition Variable, auf der der Elternteil wartet.';
      var S = v === 2 ? (sc ? 'Der Elternteil prüft done == 0 und wird **direkt vor wait unterbrochen**; dann läuft das Kind komplett durch.' : 'Das **Kind läuft zuerst komplett** durch, danach ruft der Elternteil thr_join auf.') : (sc ? 'Das **Kind läuft zuerst komplett** durch, danach ruft der Elternteil thr_join auf.' : 'Der **Elternteil** ruft thr_join auf, **bevor** das Kind läuft.');
      var O = ['Der Elternteil läuft sofort weiter', 'Der Elternteil schläft, bis das Kind signalisiert, und läuft dann weiter', 'Der Elternteil schläft für immer', 'Das Kind schläft für immer'];
      var k = v === 0 ? (sc ? 0 : 1) : v === 1 ? (sc ? 2 : 1) : (sc ? 2 : 0);
      var E = ['done ist schon 1 → kein wait.', 'done ist 0 → wait; das Kind setzt done und signalisiert → der Elternteil wacht auf.', 'Das Signal ging ins Leere, bevor der Elternteil wartete – niemand weckt ihn mehr.', 'Das Kind wartet in diesem Code nie.'];
      return { code: code, lines: lines, tok: tok, q: S + ' Was passiert?', a: [O[k]].concat(O.filter(function (_, i) { return i !== k; })), w: [0, 1, 2, 3].filter(function (i) { return i !== k; }).map(function (i) { return E[i] === E[3] ? E[3] : 'Spiel den Ablauf durch: done vorhanden, Lock vorhanden, wer läuft zuerst.'; }), e: E[k] };
    } },
    { id: 'g4', t: 't5', s: 0, title: 'Speicherverwaltung: wer kommt weiter?', f: function (r) {
      var a = 10 * u.ri(r, 6, 12), b = 10 * u.ri(r, 2, 4), mode = u.ri(r, 0, 2), x = mode === 0 ? 10 * u.ri(r, b / 10, a / 10 - 1) : mode === 1 ? a + b + 10 * u.ri(r, 0, 3) : 10 * u.ri(r, 1, b / 10 - 1);
      var code = ['// bytesLeft = 0, alle warten in allocate()', 'Ta: allocate(' + a + ');', 'Tb: allocate(' + b + ');', 'Tc: free(' + x + ');'];
      var lines = ['Ausgangslage: kein Speicher frei.', 'Thread Ta braucht ' + a + ' Bytes – schläft, weil 0 < ' + a + '.', 'Thread Tb braucht ' + b + ' Bytes – schläft ebenfalls.', 'Thread Tc gibt ' + x + ' Bytes zurück: bytesLeft wird ' + x + '.'];
      var tok = { '// bytesLeft = 0, alle warten in allocate()': 'Kommentar: Ausgangslage – kein Speicher frei.', 'Ta': 'Thread Ta.', 'Tb': 'Thread Tb.', 'Tc': 'Thread Tc.', ':': 'Doppelpunkt: trennt hier den Thread-Namen vom Aufruf (Schreibweise dieser Aufgabe).' };
      tok[a + '@2'] = 'Ta fordert ' + a + ' Bytes an.'; tok[b + '@3'] = 'Tb fordert ' + b + ' Bytes an.'; tok[x + '@4'] = 'Tc gibt ' + x + ' Bytes zurück.';
      var O = ['Nur Tb', 'Nur Ta', 'Beide', 'Keiner'], k = x >= a + b ? 2 : x >= b ? 0 : 3;
      var E = x >= a + b ? x + ' Bytes reichen für beide, denn ' + a + ' + ' + b + ' ≤ ' + x + '.' : x >= b ? x + ' Bytes reichen nur für Tb (' + b + '), nicht für Ta (' + a + ').' : x + ' Bytes reichen für keinen, denn schon Tb braucht ' + b + '.';
      return { code: code, lines: lines, tok: tok, q: 'Wer kann nach free(' + x + ') tatsächlich weitermachen (wenn alle Passenden geweckt werden)?', a: [O[k]].concat(O.filter(function (_, i) { return i !== k; })), w: [0, 1, 2, 3].filter(function (i) { return i !== k; }).map(function () { return 'Vergleiche die freien ' + x + ' Bytes mit dem Bedarf: Ta ' + a + ', Tb ' + b + '.'; }), e: E };
    } }
  ];

  OSTEP.codeq = OSTEP.codeq || {};
  OSTEP.codeq[30] = { fix: FIX, gen: GEN };
})();
