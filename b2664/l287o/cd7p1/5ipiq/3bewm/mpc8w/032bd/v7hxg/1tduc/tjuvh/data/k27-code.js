/* Kapitel 27 – Code-Test: Code aus dem Buch (Abb. 27.1–27.4, Lock- und CV-Beispiele) + erzeugte Varianten.
   Format wie k31-code.js: code, lines (je Zeile ein kurzer Satz), tok („wort@zeile“ hat Vorrang), q, a (a[0] richtig), w, e, t/s. */
(function () {
  var u = OSTEP.u;
  OSTEP.codeDict = OSTEP.codeDict || {};
  OSTEP.codeDict[27] = {
    'void': 'Bedeutet „kein Wert“; void * ist ein Zeiger auf beliebige Daten.',
    'int': 'C-Datentyp für ganze Zahlen.',
    'long': 'long long int: ganze Zahl mit 64 Bit – groß genug für einen Zeiger.',
    'char': 'C-Datentyp für Zeichen; char *argv[] ist die Liste der Argumente.',
    'const': 'Der Wert hinter dem Zeiger wird nicht verändert.',
    'struct': 'Fasst mehrere Felder zu einer Struktur zusammen.',
    'typedef': 'Gibt einem Datentyp einen eigenen Namen.',
    'return': 'Beendet die Funktion und gibt den Wert dahinter zurück.',
    'NULL': 'Leerer Zeiger: hier „Standardwerte“ bzw. „kein Wert“.',
    'while': 'Schleife, die die Bedingung nach jedem Durchlauf **erneut prüft**.',
    'sizeof': 'Liefert die Größe eines Typs in Bytes.',
    '#include': 'Bindet eine Header-Datei mit Deklarationen ein.',
    'pthread_t': 'Typ für das Handle eines Threads.',
    'pthread_attr_t': 'Typ für Thread-Attribute wie Stackgröße oder Priorität.',
    'pthread_mutex_t': 'Typ eines POSIX-Locks (Mutex).',
    'pthread_cond_t': 'Typ einer Condition Variable (POSIX).',
    'pthread_create': 'Erzeugt einen neuen Thread, der start_routine ausführt.',
    'Pthread_create': 'Wrapper um pthread_create, der den Erfolg prüft.',
    'Pthread_join': 'Wrapper um pthread_join: wartet auf das Ende des Threads.',
    'pthread_mutex_lock': 'Holt das Lock; ist es belegt, wartet der Thread.',
    'pthread_mutex_unlock': 'Gibt das Lock frei.',
    'pthread_mutex_init': 'Initialisiert ein Lock zur Laufzeit.',
    'Pthread_mutex_lock': 'Wrapper: holt das Lock und prüft den Erfolg.',
    'Pthread_mutex_unlock': 'Wrapper: gibt das Lock frei.',
    'Pthread_cond_wait': 'Gibt das Lock frei, schläft und holt das Lock beim Aufwachen wieder.',
    'Pthread_cond_signal': 'Weckt einen Thread, der auf der Condition Variable wartet.',
    'PTHREAD_MUTEX_INITIALIZER': 'Startwert, der ein Lock statisch mit Standardwerten initialisiert.',
    'PTHREAD_COND_INITIALIZER': 'Startwert, der eine Condition Variable statisch initialisiert.',
    'thread': 'Adresse, unter der das Handle des neuen Threads gespeichert wird.',
    'attr': 'Attribute des Threads; NULL heißt Standardwerte.',
    'start_routine': 'Zeiger auf die Funktion, die der neue Thread ausführt.',
    'arg': 'Argument, das der Thread beim Start bekommt.',
    'mythread': 'Funktion, die der neue Thread ausführt.',
    'main': 'Startfunktion des Programms – hier läuft der Haupt-Thread.',
    'argc': 'Anzahl der Kommandozeilen-Argumente.',
    'argv': 'Liste der Kommandozeilen-Argumente.',
    'p': 'Handle des erzeugten Threads.',
    'rc': 'Rückgabewert (return code): 0 heißt Erfolg.',
    'myarg_t': 'Struktur für die Argumente: zwei ganze Zahlen a und b.',
    'myret_t': 'Struktur für die Rückgabewerte: zwei ganze Zahlen x und y.',
    'args': 'Die Argument-Struktur.',
    'rvals': 'Zeiger auf die Rückgabewerte des Threads.',
    'a': 'Erstes Feld der Argument-Struktur.',
    'b': 'Zweites Feld der Argument-Struktur.',
    'x': 'Erstes Feld der Rückgabe-Struktur.',
    'y': 'Zweites Feld der Rückgabe-Struktur.',
    'printf': 'Gibt Text auf dem Bildschirm aus.',
    'Malloc': 'Wrapper um malloc: reserviert Speicher auf dem Heap.',
    'free': 'Gibt Heap-Speicher wieder frei.',
    'assert': 'Bricht das Programm ab, wenn die Bedingung falsch ist.',
    'lock': 'Das Lock, das den kritischen Abschnitt schützt.',
    'cond': 'Die Condition Variable, auf der gewartet wird.',
    'ready': 'Zustandsvariable: 0 heißt „noch nicht so weit“, 1 heißt „fertig“.',
    'mutex': 'Zeiger auf das Lock, das der Wrapper holt.',
    'value': 'Der Wert, der direkt als Argument übergeben wurde.',
    'rvalue': 'Variable für den Rückgabewert des Threads.',
    'oops': 'Lokale Variable auf dem Stack des Threads.',
    '...': 'Auslassung: Hier steht Code, der für die Aufgabe keine Rolle spielt.'
  };

  var I = function (o) { return o; };
  var INC = { '<': 'Spitze Klammer: Header aus dem System-Verzeichnis.', '.': 'Punkt im Dateinamen.', 'h': 'Endung .h steht für Header-Datei.', '>': 'Ende des Header-Namens.' };
  var FIX = [
    I({ id: 'f1', t: 't1', s: 1, title: 'pthread_create', code: 'CREATE',
      q: 'Was ist start_routine in Zeile 4?', a: ['Ein Zeiger auf eine Funktion, die void * bekommt und void * zurückgibt', 'Eine ganze Zahl', 'Der Name des neuen Threads', 'Ein Lock'],
      w: ['Es ist ein Funktionszeiger.', 'Den Namen gibt es nicht; das Handle steht in thread.', 'Locks sind pthread_mutex_t.'],
      e: 'void *(*start_routine)(void *) ist ein **Funktionszeiger**: Argument void *, Rückgabe void *.' }),
    I({ id: 'f2', t: 't1', s: 2, title: 'Abb. 27.1 · Thread erzeugen', code: 'F1',
      q: 'Was gibt der neue Thread in Zeile 11 aus?', a: ['10 20', '20 10', 'a b', 'Nichts'],
      w: ['a ist 10, b ist 20.', 'Ausgegeben werden die Werte, nicht die Namen.', 'printf gibt etwas aus.'],
      e: 'args = { 10, 20 } → a = 10, b = 20 → Ausgabe **10 20**.' }),
    I({ id: 'f3', t: 't1', s: 2, title: 'Abb. 27.1 · Thread erzeugen', code: 'F1',
      q: 'Warum wird arg in Zeile 10 in (myarg_t *) umgewandelt?', a: ['Weil arg ein void * ist und man an die Felder a und b will', 'Weil arg eine Zahl ist', 'Damit der Thread schneller läuft', 'Das ist unnötig'],
      w: ['arg ist ein Zeiger.', 'Ein Cast ändert die Geschwindigkeit nicht.', 'Ohne Cast kommt man nicht an a und b.'],
      e: 'Der Thread bekommt nur ein **void ***; erst nach dem Cast weiß der Compiler, dass a und b darin stecken.' }),
    I({ id: 'f4', t: 't2', s: 1, title: 'Abb. 27.2 · auf den Thread warten', code: 'F2',
      q: 'Was gibt Zeile 17 aus?', a: ['returned 1 2', 'returned 10 20', 'returned 0 0', 'Nichts'],
      w: ['10 und 20 sind die Argumente, nicht die Rückgabe.', 'Der Thread setzt x = 1, y = 2.', 'printf gibt etwas aus.'],
      e: 'Der Thread setzt rvals->x = 1 und rvals->y = 2 → **returned 1 2**.' }),
    I({ id: 'f5', t: 't2', s: 2, title: 'Abb. 27.2 · auf den Thread warten', code: 'F2',
      q: 'Warum legt der Thread rvals mit Malloc an (Zeile 5)?', a: ['Heap-Speicher bleibt erhalten, wenn der Thread endet', 'Weil der Stack zu klein ist', 'Damit main kein free braucht', 'Weil Malloc schneller ist'],
      w: ['Es geht um die Lebensdauer, nicht um die Größe.', 'main ruft gerade free auf (Zeile 18).', 'Es geht nicht um Geschwindigkeit.'],
      e: 'Stack-Variablen verschwinden beim return; **Heap-Speicher** lebt weiter, bis free ihn freigibt.' }),
    I({ id: 'f6', t: 't2', s: 3, title: 'Gefährlich: Rückgabe vom Stack', code: 'OOPS',
      q: 'Was ist an Zeile 7 falsch?', a: ['Sie gibt die Adresse einer Stack-Variable zurück, die gleich ungültig wird', 'oops hat keinen Typ', 'printf fehlt', 'Nichts'],
      w: ['oops ist vom Typ myret_t.', 'printf steht in Zeile 3.', 'Der Kommentar in Zeile 4 warnt ausdrücklich.'],
      e: 'oops liegt auf dem **Stack** von mythread; nach dem return zeigt der Zeiger auf freigegebenen Speicher.' }),
    I({ id: 'f7', t: 't2', s: 2, title: 'Abb. 27.3 · einfachere Übergabe', code: 'F3',
      q: 'Was gibt main in Zeile 12 aus?', a: ['returned 101', 'returned 100', 'returned 0', 'returned 1'],
      w: ['Der Thread gibt value + 1 zurück.', 'Er gibt value + 1 zurück, nicht 0.', 'value ist 100, nicht 0.'],
      e: 'Übergeben wird 100, der Thread gibt **value + 1 = 101** zurück.' }),
    I({ id: 'f8', t: 't3', s: 0, title: 'Lock um einen kritischen Abschnitt', code: 'LOCK',
      q: 'Welche zwei Probleme hat dieser Code laut Buch?', a: ['Das Lock ist nicht initialisiert, und Fehlercodes werden nicht geprüft', 'Er hat zu viele Locks', 'x ist keine Variable', 'Es fehlt ein Thread'],
      w: ['Es ist nur ein Lock.', 'x ist die gemeinsame Variable.', 'Darum geht es nicht.'],
      e: 'Laut Buch fehlt die **Initialisierung**, und lock/unlock werden **ohne Fehlerprüfung** aufgerufen.' }),
    I({ id: 'f9', t: 't3', s: 1, title: 'Locks initialisieren', code: 'INIT',
      q: 'Was bedeutet NULL in Zeile 2?', a: ['Keine besonderen Attribute – Standardwerte', 'Das Lock ist gesperrt', 'Das Lock ist frei', 'Es gibt kein Lock'],
      w: ['Das zweite Argument sind die Attribute.', 'Frei ist es nach der Initialisierung ohnehin.', 'Das Lock ist &lock.'],
      e: 'Das zweite Argument sind optionale **Attribute**; NULL heißt: Standardwerte benutzen.' }),
    I({ id: 'f10', t: 't3', s: 2, title: 'Abb. 27.4 · ein Wrapper', code: 'WRAP',
      q: 'Was passiert, wenn pthread_mutex_lock in Zeile 3 scheitert?', a: ['assert bricht das Programm ab', 'Der Fehler bleibt unbemerkt', 'Der Wrapper versucht es endlos', 'Das Lock wird trotzdem gehalten'],
      w: ['Gerade das verhindert der Wrapper.', 'Er prüft nur einmal.', 'Bei Fehlschlag hält man es nicht.'],
      e: 'rc ist dann nicht 0 → **assert** schlägt fehl und beendet das Programm, statt still weiterzulaufen.' }),
    I({ id: 'f11', t: 't4', s: 1, title: 'Warten mit Condition Variable', code: 'WAIT',
      q: 'Warum steht in Zeile 4 while statt if?', a: ['Manche Implementierungen wecken grundlos – die Bedingung muss erneut geprüft werden', 'Weil while schneller ist', 'Weil if in C verboten ist', 'Damit das Lock frei bleibt'],
      w: ['Es geht um Korrektheit, nicht Tempo.', 'if gibt es natürlich.', 'Das Lock gibt wait selbst frei.'],
      e: 'Aufwachen ist nur ein **Hinweis**; bei Spurious Wakeups prüft while ready noch einmal.' }),
    I({ id: 'f12', t: 't4', s: 2, title: 'Signalisieren mit Condition Variable', code: 'SIG',
      q: 'Warum hält der Signalisierende in Zeile 1 das Lock?', a: ['Damit beim Ändern von ready und beim Signal keine Race Condition entsteht', 'Damit er selbst schlafen kann', 'Weil signal sonst nicht kompiliert', 'Das ist unnötig'],
      w: ['Er schläft hier nicht.', 'Es kompiliert auch ohne.', 'Das Buch sagt: immer mit Lock.'],
      e: 'Beim Signalisieren und Ändern von ready **immer das Lock halten** – sonst droht eine Race Condition.' })
  ];

  var SHARED = {
    CREATE: { code: ['#include <pthread.h>', 'int pthread_create(pthread_t *thread,', '                   const pthread_attr_t *attr,', '                   void *(*start_routine)(void *),', '                   void *arg);'],
      lines: ['Bindet die Deklarationen der Thread-Bibliothek ein.', 'Erstes Argument: wohin das Handle des neuen Threads kommt.', 'Zweites Argument: Attribute, meist NULL.', 'Drittes Argument: die Funktion, die der Thread ausführt.', 'Viertes Argument: das Argument für diese Funktion.'],
      tok: Object.assign({ 'pthread': 'Name der Header-Datei pthread.h.' }, INC) },
    F1: { code: ['#include <stdio.h>', '#include <pthread.h>', '', 'typedef struct {', '  int a;', '  int b;', '} myarg_t;', '', 'void *mythread(void *arg) {', '  myarg_t *args = (myarg_t *) arg;', '  printf("%d %d\\n", args->a, args->b);', '  return NULL;', '}', '', 'int main(int argc, char *argv[]) {', '  pthread_t p;', '  myarg_t args = { 10, 20 };', '', '  int rc = pthread_create(&p, NULL, mythread, &args);', '  ...', '}'],
      lines: ['Bindet printf ein.', 'Bindet die Thread-Bibliothek ein.', 'Leerzeile.', 'Beginn der Argument-Struktur.', 'Feld a.', 'Feld b.', 'Die Struktur heißt myarg_t.', 'Leerzeile.', 'Funktion des neuen Threads mit void *-Argument.', 'void * zurück in einen myarg_t-Zeiger umwandeln.', 'a und b ausgeben.', 'Nichts zurückgeben.', 'Ende von mythread.', 'Leerzeile.', 'Hier läuft der Haupt-Thread.', 'Variable für das Thread-Handle.', 'Argumente: a = 10, b = 20.', 'Leerzeile.', 'Thread erzeugen und die Adresse von args übergeben.', 'Ausgelassener Code.', 'Ende von main.'],
      tok: Object.assign({ 'stdio': 'Header für Ein- und Ausgabe.', 'pthread': 'Name der Header-Datei pthread.h.', '"%d %d\\n"': 'Format: zwei ganze Zahlen, dann Zeilenumbruch.', '->': 'Pfeil: Feld der Struktur, auf die args zeigt.', '10': 'Wert für a.', '20': 'Wert für b.', 'NULL@19': 'Keine besonderen Attribute.', 'NULL@12': 'Leerer Rückgabewert.', '*@15': 'Stern: argv ist eine Liste von Zeigern.' }, INC) },
    F2: { code: ['typedef struct { int a; int b; } myarg_t;', 'typedef struct { int x; int y; } myret_t;', '', 'void *mythread(void *arg) {', '  myret_t *rvals = Malloc(sizeof(myret_t));', '  rvals->x = 1;', '  rvals->y = 2;', '  return (void *) rvals;', '}', '', 'int main(int argc, char *argv[]) {', '  pthread_t p;', '  myret_t *rvals;', '  myarg_t args = { 10, 20 };', '  Pthread_create(&p, NULL, mythread, &args);', '  Pthread_join(p, (void **) &rvals);', '  printf("returned %d %d\\n", rvals->x, rvals->y);', '  free(rvals);', '  return 0;', '}'],
      lines: ['Argument-Struktur mit a und b.', 'Rückgabe-Struktur mit x und y.', 'Leerzeile.', 'Funktion des neuen Threads.', 'Rückgabe-Struktur auf dem Heap anlegen.', 'x auf 1 setzen.', 'y auf 2 setzen.', 'Zeiger auf die Rückgabe zurückgeben.', 'Ende von mythread.', 'Leerzeile.', 'Hier läuft der Haupt-Thread.', 'Variable für das Thread-Handle.', 'Zeiger, der die Rückgabe aufnehmen soll.', 'Argumente: 10 und 20.', 'Thread erzeugen.', 'Warten, bis der Thread fertig ist, und die Rückgabe holen.', 'Die Rückgabewerte ausgeben.', 'Heap-Speicher des Threads freigeben.', 'Programm erfolgreich beenden.', 'Ende von main.'],
      tok: { '->': 'Pfeil: Feld der Struktur, auf die rvals zeigt.', '1@6': 'Wert für x.', '2@7': 'Wert für y.', '10': 'Wert für a.', '20': 'Wert für b.', '0@19': 'Rückgabe 0: Erfolg.', '"returned %d %d\\n"': 'Ausgabetext mit zwei Zahlen.', 'NULL@15': 'Keine besonderen Attribute.', '*@8': 'Stern: Umwandlung in void *.', '*@16': 'Sterne: Adresse eines Zeigers als void **.', '*@11': 'Stern: argv ist eine Liste von Zeigern.' } },
    OOPS: { code: ['void *mythread(void *arg) {', '  myarg_t *args = (myarg_t *) arg;', '  printf("%d %d\\n", args->a, args->b);', '  myret_t oops; // ALLOCATED ON STACK: BAD!', '  oops.x = 1;', '  oops.y = 2;', '  return (void *) &oops;', '}'],
      lines: ['Funktion des neuen Threads.', 'Argument umwandeln.', 'a und b ausgeben.', 'Rückgabe-Struktur auf dem Stack anlegen – gefährlich.', 'x auf 1 setzen.', 'y auf 2 setzen.', 'Adresse der Stack-Variable zurückgeben – Fehler.', 'Ende von mythread.'],
      tok: { '"%d %d\\n"': 'Format: zwei ganze Zahlen, dann Zeilenumbruch.', '->': 'Pfeil: Feld der Struktur, auf die args zeigt.', '1@5': 'Wert für x.', '2@6': 'Wert für y.', '// ALLOCATED ON STACK: BAD!': 'Buch-Kommentar: auf dem Stack angelegt – schlecht!', '&@7': 'Adressoperator: Adresse von oops.', '*@7': 'Stern: Umwandlung in void *.' } },
    F3: { code: ['void *mythread(void *arg) {', '  long long int value = (long long int) arg;', '  printf("%lld\\n", value);', '  return (void *) (value + 1);', '}', 'int main(int argc, char *argv[]) {', '  pthread_t p;', '  long long int rvalue;', '  Pthread_create(&p, NULL, mythread, (void *) 100);', '  Pthread_join(p, (void **) &rvalue);', '  printf("returned %lld\\n", rvalue);', '  return 0;', '}'],
      lines: ['Funktion des neuen Threads.', 'Das Argument ist direkt eine Zahl.', 'Die Zahl ausgeben.', 'Zahl plus 1 als Rückgabe zurückgeben.', 'Ende von mythread.', 'Hier läuft der Haupt-Thread.', 'Variable für das Thread-Handle.', 'Variable für den Rückgabewert.', 'Thread mit der Zahl 100 als Argument erzeugen.', 'Warten und die Rückgabe in rvalue speichern.', 'Den Rückgabewert ausgeben.', 'Programm erfolgreich beenden.', 'Ende von main.'],
      tok: { '"%lld\\n"': 'Format: eine lange ganze Zahl, dann Zeilenumbruch.', '"returned %lld\\n"': 'Ausgabetext mit dem Rückgabewert.', '1@4': 'Der Thread addiert 1 zur Zahl.', '100': 'Die übergebene Zahl.', '0@12': 'Rückgabe 0: Erfolg.', 'NULL@9': 'Keine besonderen Attribute.', '*@4': 'Stern: Umwandlung in void *.', '*@9': 'Stern: Zahl als void * verpacken.', '*@10': 'Sterne: Adresse von rvalue als void **.', '*@6': 'Stern: argv ist eine Liste von Zeigern.' } },
    LOCK: { code: ['pthread_mutex_t lock;', 'pthread_mutex_lock(&lock);', 'x = x + 1; // or whatever your critical section is', 'pthread_mutex_unlock(&lock);'],
      lines: ['Deklariert ein Lock – aber initialisiert es nicht.', 'Lock holen, ohne den Rückgabewert zu prüfen.', 'Der kritische Abschnitt.', 'Lock freigeben, ebenfalls ohne Prüfung.'],
      tok: { 'x': 'Gemeinsame Variable im kritischen Abschnitt.', '1': 'Die Variable wird um 1 erhöht.', '// or whatever your critical section is': 'Buch-Kommentar: oder was auch immer dein kritischer Abschnitt ist.' } },
    INIT: { code: ['pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;', 'int rc = pthread_mutex_init(&lock, NULL);', 'assert(rc == 0); // always check success!'],
      lines: ['Weg 1: statisch mit Standardwerten initialisieren.', 'Weg 2: zur Laufzeit initialisieren.', 'Prüfen, dass die Initialisierung geklappt hat.'],
      tok: { '0': 'Rückgabe 0 heißt Erfolg.', 'NULL@2': 'Keine besonderen Attribute: Standardwerte.', '// always check success!': 'Buch-Kommentar: Erfolg immer prüfen!' } },
    WRAP: { code: ['// Keeps code clean; only use if exit() OK upon failure', 'void Pthread_mutex_lock(pthread_mutex_t *mutex) {', '  int rc = pthread_mutex_lock(mutex);', '  assert(rc == 0);', '}'],
      lines: ['Kommentar: hält den Code sauber, wenn Abbrechen okay ist.', 'Der Wrapper mit großem P.', 'Das eigentliche Lock holen und den Rückgabewert merken.', 'Abbrechen, falls es nicht geklappt hat.', 'Ende des Wrappers.'],
      tok: { '0': 'Rückgabe 0 heißt Erfolg.', '// Keeps code clean; only use if exit() OK upon failure': 'Buch-Kommentar: nur benutzen, wenn ein Abbruch bei Fehler okay ist.' } },
    WAIT: { code: ['pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;', 'pthread_cond_t cond = PTHREAD_COND_INITIALIZER;', 'Pthread_mutex_lock(&lock);', 'while (ready == 0)', '  Pthread_cond_wait(&cond, &lock);', 'Pthread_mutex_unlock(&lock);'],
      lines: ['Lock statisch initialisieren.', 'Condition Variable statisch initialisieren.', 'Lock holen.', 'Solange ready noch 0 ist …', '… schlafen (gibt das Lock frei, holt es beim Aufwachen wieder).', 'Lock freigeben.'],
      tok: { '0': 'Noch nicht so weit.' } },
    SIG: { code: ['Pthread_mutex_lock(&lock);', 'ready = 1;', 'Pthread_cond_signal(&cond);', 'Pthread_mutex_unlock(&lock);'],
      lines: ['Lock holen.', 'Zustand auf „fertig“ setzen.', 'Einen wartenden Thread wecken.', 'Lock freigeben.'],
      tok: { '1': 'Wert 1 heißt: fertig.' } }
  };
  FIX.forEach(function (x) { if (typeof x.code === 'string') { var sh = SHARED[x.code]; x.code = sh.code; x.lines = sh.lines; x.tok = Object.assign({}, sh.tok, x.tok || {}); } });

  function opts4(right, wrongs) { var o = [right]; wrongs.forEach(function (w) { if (o.length < 4 && o.indexOf(w) < 0) o.push(w); }); var k = 0; while (o.length < 4) { var f = right + ' ' + (++k); if (o.indexOf(f) < 0) o.push(f); } return o; }

  var GEN = [
    { id: 'g1', t: 't1', s: 2, title: 'Argumente übergeben', f: function (r) {
      var a = u.ri(r, 1, 99), b = u.ri(r, 1, 99); while (b === a) b = u.ri(r, 1, 99);
      var code = ['void *mythread(void *arg) {', '  myarg_t *args = (myarg_t *) arg;', '  printf("%d %d\\n", args->a, args->b);', '  return NULL;', '}', 'int main(int argc, char *argv[]) {', '  pthread_t p;', '  myarg_t args = { ' + a + ', ' + b + ' };', '  Pthread_create(&p, NULL, mythread, &args);', '  Pthread_join(p, NULL);', '}'];
      var lines = ['Funktion des neuen Threads.', 'void * in myarg_t * umwandeln.', 'a und b ausgeben.', 'Nichts zurückgeben.', 'Ende von mythread.', 'Hier läuft der Haupt-Thread.', 'Variable für das Thread-Handle.', 'Argumente: a = ' + a + ', b = ' + b + '.', 'Thread mit der Adresse von args erzeugen.', 'Warten, bis der Thread fertig ist.', 'Ende von main.'];
      var tok = { '"%d %d\\n"': 'Format: zwei ganze Zahlen, dann Zeilenumbruch.', '->': 'Pfeil: Feld der Struktur, auf die args zeigt.', 'NULL@4': 'Leerer Rückgabewert.', 'NULL@9': 'Keine besonderen Attribute.', 'NULL@10': 'Die Rückgabe interessiert hier nicht.', '*@6': 'Stern: argv ist eine Liste von Zeigern.' }; tok[a + '@8'] = 'Wert für a.'; tok[b + '@8'] = 'Wert für b.';
      return { code: code, lines: lines, tok: tok, q: 'Was gibt der Thread aus?', a: opts4(a + ' ' + b, [b + ' ' + a, 'a b', (a + b) + '']), w: ['Erst a, dann b.', 'Ausgegeben werden die Werte.', 'Es werden zwei Zahlen ausgegeben, keine Summe.'], e: 'a = ' + a + ', b = ' + b + ' → Ausgabe **' + a + ' ' + b + '**.' };
    } },
    { id: 'g2', t: 't2', s: 2, title: 'Zahl hin und zurück', f: function (r) {
      var v = u.ri(r, 2, 500), d = u.ri(r, 1, 9), ret = v + d;
      var code = ['void *mythread(void *arg) {', '  long long int value = (long long int) arg;', '  return (void *) (value + ' + d + ');', '}', 'int main(int argc, char *argv[]) {', '  pthread_t p;', '  long long int rvalue;', '  Pthread_create(&p, NULL, mythread, (void *) ' + v + ');', '  Pthread_join(p, (void **) &rvalue);', '  printf("returned %lld\\n", rvalue);', '}'];
      var lines = ['Funktion des neuen Threads.', 'Das Argument ist direkt eine Zahl.', 'Zahl plus ' + d + ' zurückgeben.', 'Ende von mythread.', 'Hier läuft der Haupt-Thread.', 'Variable für das Thread-Handle.', 'Variable für den Rückgabewert.', 'Thread mit der Zahl ' + v + ' erzeugen.', 'Warten und die Rückgabe in rvalue speichern.', 'Rückgabewert ausgeben.', 'Ende von main.'];
      var tok = { '"returned %lld\\n"': 'Ausgabetext mit dem Rückgabewert.', 'NULL': 'Keine besonderen Attribute.', '*@3': 'Stern: Umwandlung in void *.', '*@8': 'Stern: Zahl als void * verpacken.', '*@9': 'Sterne: Adresse von rvalue als void **.', '*@5': 'Stern: argv ist eine Liste von Zeigern.' }; tok[d + '@3'] = 'So viel addiert der Thread.'; tok[v + '@8'] = 'Die übergebene Zahl.';
      return { code: code, lines: lines, tok: tok, q: 'Was gibt main aus?', a: opts4('returned ' + ret, ['returned ' + v, 'returned ' + d, 'returned 0']), w: ['Der Thread addiert ' + d + '.', 'Gefragt ist die Summe.', 'Der Thread gibt etwas zurück.'], e: v + ' + ' + d + ' = **' + ret + '**.' };
    } },
    { id: 'g3', t: 't4', s: 1, title: 'Warten oder nicht?', f: function (r) {
      var rd = u.ri(r, 0, 1);
      var code = ['int ready = ' + rd + ';', 'Pthread_mutex_lock(&lock);', 'while (ready == 0)', '  Pthread_cond_wait(&cond, &lock);', 'Pthread_mutex_unlock(&lock);'];
      var lines = ['ready ist gerade ' + rd + '.', 'Lock holen.', 'Solange ready 0 ist …', '… schlafen und auf ein Signal warten.', 'Lock freigeben.'];
      var tok = { '0@3': 'Noch nicht so weit.' }; tok[rd + '@1'] = rd ? 'Schon fertig.' : 'Noch nicht fertig.';
      return { code: code, lines: lines, tok: tok, q: 'Schläft der Thread in Zeile 4?', a: rd ? ['Nein, ready ist schon 1', 'Ja, bis ein Signal kommt', 'Ja, für immer', 'Das Programm stürzt ab'] : ['Ja, bis ein anderer Thread ready = 1 setzt und signalisiert', 'Nein, ready ist schon 1', 'Nein, while läuft nie', 'Das Programm stürzt ab'], w: [rd ? 'Die Bedingung ready == 0 ist falsch.' : 'ready ist 0.', 'Prüfe die Bedingung in Zeile 3.', 'Hier gibt es keinen Fehler.'], e: rd ? 'ready ist **1** → die Schleife läuft nicht, kein Warten.' : 'ready ist **0** → der Thread schläft in Pthread_cond_wait, bis signalisiert wird.' };
    } }
  ];

  OSTEP.codeq = OSTEP.codeq || {};
  OSTEP.codeq[27] = { fix: FIX, gen: GEN };
})();
