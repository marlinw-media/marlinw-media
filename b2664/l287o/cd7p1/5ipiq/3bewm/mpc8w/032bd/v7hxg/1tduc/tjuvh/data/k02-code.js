/* Kapitel 2 – Code-Test: cpu.c, mem.c, threads.c und io.c aus dem Buch (Abb. 2.1–2.6) + erzeugte Varianten.
   Format wie k31-code.js: code, lines (je Zeile ein kurzer Satz), tok („wort@zeile“ hat Vorrang), q, a (a[0] richtig), w, e, t/s. */
(function () {
  var u = OSTEP.u;
  OSTEP.codeDict = OSTEP.codeDict || {};
  OSTEP.codeDict[2] = {
    'int': 'C-Datentyp für ganze Zahlen.',
    'char': 'C-Datentyp für Zeichen; char * ist ein Text.',
    'void': 'Bedeutet „kein Wert“; void * ist ein Zeiger auf beliebige Daten.',
    'volatile': 'Der Compiler darf Zugriffe auf diese Variable nicht wegoptimieren.',
    'return': 'Beendet die Funktion und gibt den Wert dahinter zurück.',
    'if': 'Führt den nächsten Block nur aus, wenn die Bedingung wahr ist.',
    'while': 'Schleife, die so lange läuft, wie die Bedingung wahr ist.',
    'for': 'Zählschleife: Start, Bedingung und Schritt.',
    'sizeof': 'Liefert die Größe eines Typs in Bytes.',
    'NULL': 'Leerer Zeiger.',
    '#include': 'Bindet eine Header-Datei mit Deklarationen ein.',
    'main': 'Startfunktion des Programms.',
    'argc': 'Anzahl der Kommandozeilen-Argumente (inklusive Programmname).',
    'argv': 'Liste der Kommandozeilen-Argumente; argv[1] ist das erste echte.',
    'printf': 'Gibt Text auf dem Bildschirm aus.',
    'fprintf': 'Gibt Text in einen bestimmten Ausgabekanal aus.',
    'stderr': 'Der Fehlerkanal (Standard-Fehlerausgabe).',
    'exit': 'Beendet das Programm sofort mit dem angegebenen Status.',
    'str': 'Der Text, den cpu immer wieder druckt.',
    'Spin': 'Hilfsfunktion des Buchs: wartet etwa eine Sekunde.',
    'p': 'Zeiger auf den mit malloc reservierten Speicher.',
    'malloc': 'Reserviert Speicher auf dem Heap.',
    'assert': 'Bricht das Programm ab, wenn die Bedingung falsch ist.',
    'getpid': 'Liefert die Prozess-ID (PID) des laufenden Prozesses.',
    'counter': 'Gemeinsamer Zähler, den beide Threads erhöhen.',
    'loops': 'Wie oft jeder Thread counter erhöht.',
    'worker': 'Funktion, die jeder der beiden Threads ausführt.',
    'arg': 'Argument des Threads (hier nicht benutzt).',
    'i': 'Schleifenzähler.',
    'atoi': 'Wandelt einen Text in eine ganze Zahl um.',
    'pthread_t': 'Typ für das Handle eines Threads.',
    'p1': 'Handle des ersten Threads.',
    'p2': 'Handle des zweiten Threads.',
    'Pthread_create': 'Wrapper um pthread_create: erzeugt einen Thread.',
    'Pthread_join': 'Wrapper um pthread_join: wartet auf das Ende des Threads.',
    'fd': 'Dateideskriptor der geöffneten Datei.',
    'open': 'Öffnet bzw. erzeugt eine Datei und liefert einen Dateideskriptor.',
    'O_WRONLY': 'Flag: nur zum Schreiben öffnen.',
    'O_CREAT': 'Flag: Datei anlegen, falls sie fehlt.',
    'O_TRUNC': 'Flag: vorhandenen Inhalt löschen.',
    'S_IRWXU': 'Rechte: Der Besitzer darf lesen, schreiben und ausführen.',
    'rc': 'Rückgabewert von write: Zahl der geschriebenen Bytes.',
    'write': 'Schreibt Daten in die Datei.',
    'close': 'Schließt die Datei.',
    '|': 'Bitweises Oder: kombiniert mehrere Flags.',
    'prompt': 'Die Eingabeaufforderung der Shell.',
    'cpu': 'Das Programm cpu aus Abbildung 2.1.',
    'mem': 'Das Programm mem aus Abbildung 2.3.',
    'threads': 'Das Programm threads aus Abbildung 2.5.',
    'gcc': 'Der C-Compiler.',
    'o': 'Option -o: Name des fertigen Programms.',
    'Wall': 'Option -Wall: alle Warnungen anzeigen.',
    'A': 'Argument A: der Text, den diese Instanz druckt.',
    'B': 'Argument B für die zweite Instanz.',
    'C': 'Argument C für die dritte Instanz.',
    'D': 'Argument D für die vierte Instanz.'
  };

  var I = function (o) { return o; };
  var INC = { '<': 'Spitze Klammer: Header aus dem System-Verzeichnis.', '.': 'Punkt im Dateinamen.', 'h': 'Endung .h steht für Header-Datei.', '>': 'Ende des Header-Namens.', '/': 'Schrägstrich: Unterordner sys.', 'stdio': 'Header für Ein- und Ausgabe.', 'stdlib': 'Header für exit, malloc und atoi.', 'unistd': 'Header für getpid und write.', 'sys': 'Unterordner sys der System-Header.', 'time': 'Header für Zeitfunktionen.', 'assert@4': 'Header für assert.', 'assert@3': 'Header für assert.', 'fcntl': 'Header für open und seine Flags.', 'types': 'Header für Systemtypen.', '"common.h"': 'Hilfsdatei des Buchs mit Spin.', '"common_threads.h"': 'Hilfsdatei des Buchs mit den Pthread-Wrappern.' };
  var FIX = [
    I({ id: 'f1', t: 't1', s: 0, title: 'Abb. 2.1 · cpu.c', code: 'CPU',
      q: 'Was passiert, wenn man cpu ohne Argument startet?', a: ['Es druckt eine Nutzungsmeldung und beendet sich', 'Es druckt endlos nichts', 'Es stürzt ab', 'Es druckt endlos A'],
      w: ['Die Prüfung in Zeile 10 greift vorher.', 'Es beendet sich sauber mit exit(1).', 'A wird nur gedruckt, wenn man A übergibt.'],
      e: 'argc ist dann 1, nicht 2 → **usage**-Meldung und exit(1).' }),
    I({ id: 'f2', t: 't1', s: 0, title: 'Abb. 2.1 · cpu.c', code: 'CPU',
      q: 'Was macht ./cpu "A"?', a: ['Es druckt etwa jede Sekunde A – endlos', 'Es druckt einmal A', 'Es druckt A, B, C, D', 'Es druckt nichts'],
      w: ['while (1) hört nie auf.', 'Nur das übergebene A.', 'printf druckt str.'],
      e: 'Spin(1) wartet etwa eine Sekunde, dann wird **A** gedruckt – in einer Endlosschleife.' }),
    I({ id: 'f3', t: 't1', s: 1, title: 'Abb. 2.2 · viele Programme', code: 'RUN4',
      q: 'Was zeigt die Ausgabe, wenn man vier Instanzen von cpu startet?', a: ['Alle vier laufen scheinbar gleichzeitig – die CPU ist virtualisiert', 'Nur A läuft', 'Sie laufen strikt nacheinander', 'Es gibt einen Fehler'],
      w: ['Alle vier drucken.', 'Die Buchstaben wechseln sich ab.', 'Die Ausgabe ist normal.'],
      e: 'Das OS erzeugt die **Illusion vieler CPUs**: Alle Programme laufen scheinbar gleichzeitig.' }),
    I({ id: 'f4', t: 't1', s: 2, title: 'Abb. 2.3 · mem.c', code: 'MEM',
      q: 'Was macht Zeile 9 (a1)?', a: ['Sie reserviert Speicher für einen int', 'Sie druckt die Adresse', 'Sie setzt den Wert auf 0', 'Sie startet einen Thread'],
      w: ['Das macht a2.', 'Das macht a3.', 'Hier gibt es keine Threads.'],
      e: 'malloc(sizeof(int)) holt **Speicher für eine ganze Zahl** und liefert seine Adresse in p.' }),
    I({ id: 'f5', t: 't1', s: 3, title: 'Abb. 2.3 · mem.c', code: 'MEM',
      q: 'Zwei Instanzen drucken beide die Adresse 0x200000. Warum stören sie sich nicht?', a: ['Jeder Prozess hat seinen eigenen virtuellen Adressraum', 'Weil sie nacheinander laufen', 'Weil p immer 0 ist', 'Sie stören sich doch'],
      w: ['Sie laufen gleichzeitig.', 'p zählt hoch.', 'Beide zählen unabhängig.'],
      e: 'Gleiche **virtuelle** Adresse, aber das OS bildet sie auf verschiedenen physischen Speicher ab.' }),
    I({ id: 'f6', t: 't1', s: 2, title: 'Abb. 2.3 · mem.c', code: 'MEM',
      q: 'Was druckt Zeile 17 beim dritten Schleifendurchlauf?', a: ['p: 3', 'p: 2', 'p: 0', 'p: 0x200000'],
      w: ['Vor dem Drucken wird erhöht.', 'Start ist 0, dann +1 pro Durchlauf.', 'Gedruckt wird der Wert, nicht die Adresse.'],
      e: 'a3 setzt 0, jeder Durchlauf addiert 1 vor dem Drucken → im dritten **p: 3**.' }),
    I({ id: 'f7', t: 't2', s: 0, title: 'Abb. 2.5 · threads.c', code: 'THR',
      q: 'Welchen Endwert erwartet man bei ./threads 1000?', a: ['2000', '1000', '0', '1'],
      w: ['Es sind zwei Threads.', 'Jeder zählt.', 'Jeder Durchlauf addiert 1.'],
      e: 'Zwei Threads × 1000 = **2000** – das Buch zeigt genau diese Ausgabe.' }),
    I({ id: 'f8', t: 't2', s: 1, title: 'Abb. 2.5 · threads.c', code: 'THR',
      q: 'Mit 100000 kommt 143012 statt 200000 heraus. Warum?', a: ['counter++ ist nicht atomar – zwei Threads überschreiben sich', 'Weil loops falsch gelesen wird', 'Weil join fehlt', 'Weil printf zu früh druckt'],
      w: ['atoi liest den Wert richtig.', 'join steht in Zeile 28–29.', 'Gedruckt wird nach join.'],
      e: 'Laden, Erhöhen, Speichern laufen **nicht atomar** – Erhöhungen gehen verloren.' }),
    I({ id: 'f9', t: 't2', s: 0, title: 'Abb. 2.5 · threads.c', code: 'THR',
      q: 'Woher kommt der Wert von loops?', a: ['Vom Kommandozeilen-Argument, umgewandelt mit atoi', 'Er ist fest 1000', 'Vom Benutzer per Tastatur während des Laufs', 'Von counter'],
      w: ['Er ist variabel.', 'Es gibt keine Tastatureingabe.', 'counter ist der Zähler.'],
      e: 'Zeile 22: **loops = atoi(argv[1])** – z. B. 1000 bei ./threads 1000.' }),
    I({ id: 'f10', t: 't2', s: 3, title: 'Abb. 2.6 · io.c', code: 'IO',
      q: 'Was steht nach dem Lauf in /tmp/file?', a: ['hello world und ein Zeilenumbruch', 'Nichts', 'Die Zahl 12', 'Der alte Inhalt plus hello world'],
      w: ['write schreibt 12 Bytes.', '12 ist nur die Länge.', 'O_TRUNC löscht den alten Inhalt.'],
      e: 'Die Datei wird angelegt bzw. geleert und bekommt **hello world\\n**.' }),
    I({ id: 'f11', t: 't2', s: 3, title: 'Abb. 2.6 · io.c', code: 'IO',
      q: 'Warum ist 12 die richtige Länge in Zeile 12?', a: ['hello world hat 11 Zeichen plus 1 für den Zeilenumbruch', 'Weil 12 Zeilen geschrieben werden', 'Weil der Deskriptor 12 ist', 'Zufall'],
      w: ['Es ist eine Zeile.', 'Der Deskriptor ist fd.', 'Die Länge ist genau gezählt.'],
      e: '„hello world“ = 11 Zeichen, **\\n** ist 1 Zeichen → **12** Bytes.' }),
    I({ id: 'f12', t: 't2', s: 3, title: 'Abb. 2.6 · io.c', code: 'IO',
      q: 'Was prüft Zeile 11?', a: ['Dass open geklappt hat', 'Dass die Datei leer ist', 'Dass 12 Bytes geschrieben wurden', 'Dass die Datei geschlossen ist'],
      w: ['Leer ist sie wegen O_TRUNC sowieso.', 'Das prüft Zeile 13.', 'Geschlossen wird erst in Zeile 14.'],
      e: 'open liefert bei Fehler −1; **fd > −1** heißt: Die Datei ist offen.' })
  ];

  var SHARED = {
    CPU: { code: ['#include <stdio.h>', '#include <stdlib.h>', '#include <sys/time.h>', '#include <assert.h>', '#include "common.h"', '', 'int', 'main(int argc, char *argv[])', '{', '  if (argc != 2) {', '    fprintf(stderr, "usage: cpu <string>\\n");', '    exit(1);', '  }', '  char *str = argv[1];', '  while (1) {', '    Spin(1);', '    printf("%s\\n", str);', '  }', '  return 0;', '}'],
      lines: ['Bindet printf ein.', 'Bindet exit ein.', 'Bindet Zeitfunktionen ein.', 'Bindet assert ein.', 'Hilfsdatei des Buchs mit Spin.', 'Leerzeile.', 'Rückgabetyp von main.', 'Hier startet das Programm.', 'Beginn von main.', 'Genau ein Argument erwartet?', 'Sonst: Hinweis zur Benutzung ausgeben.', 'Mit Status 1 beenden.', 'Ende der Prüfung.', 'Das Argument merken.', 'Endlosschleife.', 'Etwa eine Sekunde warten.', 'Das Argument drucken.', 'Ende der Schleife.', 'Wird nie erreicht.', 'Ende von main.'],
      tok: Object.assign({ '2@10': 'Programmname plus ein Argument.', '1@12': 'Status 1: Fehler.', '1@14': 'Index 1: das erste echte Argument.', '1@15': 'Immer wahr: Endlosschleife.', '1@16': 'Eine Sekunde.', '0@19': 'Rückgabe 0: Erfolg.', '"usage: cpu <string>\\n"': 'Hinweis: cpu braucht einen Text als Argument.', '"%s\\n"': 'Format: einen Text drucken, dann Zeilenumbruch.', '*@8': 'Stern: argv ist eine Liste von Zeigern.', '*@14': 'Stern: str ist ein Text-Zeiger.' }, INC) },
    RUN4: { code: ['prompt> ./cpu A & ./cpu B & ./cpu C & ./cpu D &', '[1] 7353', '[2] 7354', '[3] 7355', '[4] 7356', 'A', 'B', 'D', 'C', 'A'],
      lines: ['Vier Instanzen von cpu im Hintergrund starten.', 'Job 1 hat die PID 7353.', 'Job 2 hat die PID 7354.', 'Job 3 hat die PID 7355.', 'Job 4 hat die PID 7356.', 'Ausgabe von Instanz A.', 'Ausgabe von Instanz B.', 'Ausgabe von Instanz D.', 'Ausgabe von Instanz C.', 'Wieder A – alle laufen weiter.'],
      tok: { '>': 'Ende der Eingabeaufforderung.', '.': 'Punkt: das aktuelle Verzeichnis.', '/': 'Schrägstrich: Pfadtrenner.', '&': 'Und-Zeichen: Programm im Hintergrund starten.', '[': 'Eckige Klammer: Job-Nummer der Shell.', ']': 'Ende der Job-Nummer.', '1@2': 'Job-Nummer 1.', '2@3': 'Job-Nummer 2.', '3@4': 'Job-Nummer 3.', '4@5': 'Job-Nummer 4.', '7353': 'PID von Job 1.', '7354': 'PID von Job 2.', '7355': 'PID von Job 3.', '7356': 'PID von Job 4.', 'A@6': 'Gedruckt von der Instanz mit A.', 'B@7': 'Gedruckt von der Instanz mit B.', 'D@8': 'Gedruckt von der Instanz mit D.', 'C@9': 'Gedruckt von der Instanz mit C.', 'A@10': 'Wieder die Instanz mit A.' } },
    MEM: { code: ['#include <unistd.h>', '#include <stdio.h>', '#include <stdlib.h>', '#include "common.h"', '', 'int', 'main(int argc, char *argv[])', '{', '  int *p = malloc(sizeof(int)); // a1', '  assert(p != NULL);', '  printf("(%d) address pointed to by p: %p\\n",', '         getpid(), p); // a2', '  *p = 0; // a3', '  while (1) {', '    Spin(1);', '    *p = *p + 1;', '    printf("(%d) p: %d\\n", getpid(), *p); // a4', '  }', '  return 0;', '}'],
      lines: ['Bindet getpid ein.', 'Bindet printf ein.', 'Bindet malloc ein.', 'Hilfsdatei des Buchs mit Spin.', 'Leerzeile.', 'Rückgabetyp von main.', 'Hier startet das Programm.', 'Beginn von main.', 'a1: Speicher für einen int reservieren.', 'Prüfen, dass malloc geklappt hat.', 'a2: PID und Adresse des Speichers drucken …', '… mit getpid und p als Werten.', 'a3: den Wert auf 0 setzen.', 'Endlosschleife.', 'Etwa eine Sekunde warten.', 'Den Wert um 1 erhöhen.', 'a4: PID und aktuellen Wert drucken.', 'Ende der Schleife.', 'Wird nie erreicht.', 'Ende von main.'],
      tok: Object.assign({ '*@9': 'Stern: p ist ein Zeiger.', '*@13': 'Stern: schreibt in den Speicher, auf den p zeigt.', '*@16': 'Stern: liest bzw. schreibt den Wert, auf den p zeigt.', '*@17': 'Stern: liest den Wert, auf den p zeigt.', '*@7': 'Stern: argv ist eine Liste von Zeigern.', '0@13': 'Startwert 0.', '1@14': 'Immer wahr: Endlosschleife.', '1@15': 'Eine Sekunde.', '1@16': 'Der Wert steigt um 1.', '0@19': 'Rückgabe 0: Erfolg.', '"(%d) address pointed to by p: %p\\n"': 'Ausgabe: PID und Adresse, auf die p zeigt.', '"(%d) p: %d\\n"': 'Ausgabe: PID und Wert von p.', '// a1': 'Markierung a1 aus dem Buch.', '// a2': 'Markierung a2 aus dem Buch.', '// a3': 'Markierung a3 aus dem Buch.', '// a4': 'Markierung a4 aus dem Buch.' }, INC) },
    THR: { code: ['#include <stdio.h>', '#include <stdlib.h>', '#include "common.h"', '#include "common_threads.h"', '', 'volatile int counter = 0;', 'int loops;', '', 'void *worker(void *arg) {', '  int i;', '  for (i = 0; i < loops; i++) {', '    counter++;', '  }', '  return NULL;', '}', '', 'int main(int argc, char *argv[]) {', '  if (argc != 2) {', '    fprintf(stderr, "usage: threads <value>\\n");', '    exit(1);', '  }', '  loops = atoi(argv[1]);', '  pthread_t p1, p2;', '  printf("Initial value : %d\\n", counter);', '', '  Pthread_create(&p1, NULL, worker, NULL);', '  Pthread_create(&p2, NULL, worker, NULL);', '  Pthread_join(p1, NULL);', '  Pthread_join(p2, NULL);', '  printf("Final value : %d\\n", counter);', '  return 0;', '}'],
      lines: ['Bindet printf ein.', 'Bindet exit und atoi ein.', 'Hilfsdatei des Buchs.', 'Hilfsdatei mit den Pthread-Wrappern.', 'Leerzeile.', 'Gemeinsamer Zähler, startet bei 0.', 'Anzahl der Durchläufe pro Thread.', 'Leerzeile.', 'Funktion der beiden Threads.', 'Schleifenzähler.', 'loops-mal wiederholen.', 'counter erhöhen – nicht atomar.', 'Ende der Schleife.', 'Nichts zurückgeben.', 'Ende von worker.', 'Leerzeile.', 'Hier startet das Programm.', 'Genau ein Argument erwartet?', 'Sonst: Hinweis zur Benutzung ausgeben.', 'Mit Status 1 beenden.', 'Ende der Prüfung.', 'Das Argument als Zahl in loops speichern.', 'Handles für zwei Threads.', 'Startwert drucken.', 'Leerzeile.', 'Thread 1 erzeugen.', 'Thread 2 erzeugen.', 'Auf Thread 1 warten.', 'Auf Thread 2 warten.', 'Endwert drucken.', 'Erfolgreich beenden.', 'Ende von main.'],
      tok: Object.assign({ '0@6': 'Startwert 0.', '0@11': 'Startwert 0 für den Zähler.', '2@18': 'Programmname plus ein Argument.', '1@20': 'Status 1: Fehler.', '1@22': 'Index 1: das erste echte Argument.', '0@31': 'Rückgabe 0: Erfolg.', 'NULL': 'Kein Wert bzw. Standardwerte.', '"usage: threads <value>\\n"': 'Hinweis: threads braucht eine Zahl als Argument.', '"Initial value : %d\\n"': 'Ausgabe des Startwerts.', '"Final value : %d\\n"': 'Ausgabe des Endwerts.', '*@9': 'Stern: Zeiger-Typen.', '*@17': 'Stern: argv ist eine Liste von Zeigern.' }, INC) },
    IO: { code: ['#include <stdio.h>', '#include <unistd.h>', '#include <assert.h>', '#include <fcntl.h>', '#include <sys/types.h>', '', 'int main(int argc, char *argv[]) {', '  int fd = open("/tmp/file",', '                O_WRONLY|O_CREAT|O_TRUNC,', '                S_IRWXU);', '  assert(fd > -1);', '  int rc = write(fd, "hello world\\n", 12);', '  assert(rc == 12);', '  close(fd);', '  return 0;', '}'],
      lines: ['Bindet printf ein.', 'Bindet write und close ein.', 'Bindet assert ein.', 'Bindet open und die Flags ein.', 'Bindet Systemtypen ein.', 'Leerzeile.', 'Hier startet das Programm.', 'Die Datei /tmp/file öffnen …', '… zum Schreiben, anlegen, leeren …', '… mit Rechten für den Besitzer.', 'Prüfen, dass open geklappt hat.', '12 Bytes schreiben.', 'Prüfen, dass alle 12 Bytes geschrieben wurden.', 'Datei schließen.', 'Erfolgreich beenden.', 'Ende von main.'],
      tok: Object.assign({ '"/tmp/file"': 'Pfad der Datei, die geschrieben wird.', '"hello world\\n"': 'Der Text: 11 Zeichen plus Zeilenumbruch.', '-@11': 'Minus: −1 ist der Fehlerwert von open.', '1@11': 'Teil von −1.', '>@11': 'Größer als: fd muss größer als −1 sein.', '12': 'Länge des Textes in Bytes.', '0@15': 'Rückgabe 0: Erfolg.', '*@7': 'Stern: argv ist eine Liste von Zeigern.' }, INC) }
  };
  FIX.forEach(function (x) { if (typeof x.code === 'string') { var sh = SHARED[x.code]; x.code = sh.code; x.lines = sh.lines; x.tok = Object.assign({}, sh.tok, x.tok || {}); } });

  function intOpts(v, c) { var o = [String(v)]; c.concat([v + 1, v * 2, v - 1, v + 2]).forEach(function (x) { if (o.length < 4 && x >= 0 && o.indexOf(String(x)) < 0) o.push(String(x)); }); return o; }

  var GEN = [
    { id: 'g1', t: 't2', s: 0, title: 'threads.c mit eigener Zahl', f: function (r) {
      var n = u.pick(r, [50, 100, 200, 500, 1000, 2000, 5000]), v = 2 * n;
      var code = ['prompt> ./threads ' + n, 'Initial value : 0', 'Final value : ?'];
      var lines = ['threads mit loops = ' + n + ' starten.', 'Startwert von counter.', 'Gesucht: der Endwert ohne Race Condition.'];
      var tok = { '>': 'Ende der Eingabeaufforderung.', '.': 'Punkt: das aktuelle Verzeichnis.', '/': 'Schrägstrich: Pfadtrenner.', 'Initial': 'Ausgabe: Startwert.', 'Final': 'Ausgabe: Endwert.', 'value': 'Ausgabe: Wert.', ':': 'Doppelpunkt vor dem Wert.', '0@2': 'counter startet bei 0.', '?': 'Der gesuchte Endwert.' }; tok[n + '@1'] = 'Argument: so oft zählt jeder Thread.';
      return { code: code, lines: lines, tok: tok, q: 'Welcher Endwert wäre korrekt?', a: intOpts(v, [n, n + 1]), w: ['Es sind zwei Threads.', 'Jeder Thread zählt loops-mal.', 'Rechne 2 × N.'], e: 'Zwei Threads × ' + n + ' = **' + v + '** – bei großen Werten kommt oft weniger heraus.' };
    } },
    { id: 'g2', t: 't1', s: 3, title: 'mem.c zweimal', f: function (r) {
      var a = u.ri(r, 1000, 30000), b = a + 1, k = u.ri(r, 2, 6), who = u.ri(r, 0, 1);
      var code = ['prompt> ./mem & ./mem &', '(' + a + ') address pointed to by p: 0x200000', '(' + b + ') address pointed to by p: 0x200000', '// … jede Instanz läuft ' + k + ' Sekunden …'];
      var lines = ['Zwei Instanzen von mem im Hintergrund starten.', 'Instanz ' + a + ' meldet ihre Adresse.', 'Instanz ' + b + ' meldet dieselbe virtuelle Adresse.', 'Kommentar: Beide zählen ' + k + '-mal hoch.'];
      var tok = { '>': 'Ende der Eingabeaufforderung.', '.': 'Punkt: das aktuelle Verzeichnis.', '/': 'Schrägstrich: Pfadtrenner.', '&': 'Und-Zeichen: Programm im Hintergrund starten.', '(': 'Klammer um die PID.', ')': 'Ende der PID.', 'address': 'Ausgabe: Adresse.', 'pointed': 'Ausgabe: zeigt.', 'to': 'Ausgabe: auf.', 'by': 'Ausgabe: von.', 'p': 'Ausgabe: der Zeiger p.', ':': 'Doppelpunkt vor dem Wert.', '0x200000': 'Die virtuelle Adresse – in beiden Prozessen gleich.' }; tok[a] = 'PID der ersten Instanz.'; tok[b] = 'PID der zweiten Instanz.'; tok['// … jede Instanz läuft ' + k + ' Sekunden …'] = 'Kommentar: Jede Instanz zählt ' + k + '-mal.';
      return { code: code, lines: lines, tok: tok, q: 'Welchen Wert druckt Prozess **' + (who ? b : a) + '** nach ' + k + ' Durchläufen?', a: intOpts(k, [2 * k, 0]), w: ['Jeder Prozess hat seinen eigenen Speicher.', 'Die Instanzen zählen nicht gemeinsam.', 'Jeder Durchlauf addiert 1.'], e: 'Eigener Adressraum → jeder zählt für sich: **p: ' + k + '**.' };
    } },
    { id: 'g3', t: 't2', s: 3, title: 'write und seine Länge', f: function (r) {
      var W = ['hello', 'world', 'OSTEP', 'disk', 'persist', 'file', 'data'], w1 = u.pick(r, W), w2 = u.pick(r, W), txt = w1 + ' ' + w2, len = txt.length + 1;
      var code = ['int fd = open("/tmp/file", O_WRONLY|O_CREAT|O_TRUNC, S_IRWXU);', 'int rc = write(fd, "' + txt + '\\n", N);', 'assert(rc == N);'];
      var lines = ['Datei zum Schreiben öffnen, anlegen und leeren.', 'Den Text schreiben – N ist die Länge in Bytes.', 'Prüfen, dass alles geschrieben wurde.'];
      var tok = { '"/tmp/file"': 'Pfad der Datei.', 'N': 'Die gesuchte Länge des Textes in Bytes.' }; tok['"' + txt + '\\n"'] = 'Der Text: ' + txt.length + ' Zeichen plus Zeilenumbruch.';
      return { code: code, lines: lines, tok: tok, q: 'Welchen Wert muss **N** haben?', a: intOpts(len, [txt.length, len + 1]), w: ['Das Leerzeichen zählt mit.', '\\n ist ein Zeichen.', 'Zähle alle Zeichen.'], e: '„' + txt + '“ = ' + txt.length + ' Zeichen + 1 für \\n = **' + len + '**.' };
    } }
  ];

  OSTEP.codeq = OSTEP.codeq || {};
  OSTEP.codeq[2] = { fix: FIX, gen: GEN };
})();
