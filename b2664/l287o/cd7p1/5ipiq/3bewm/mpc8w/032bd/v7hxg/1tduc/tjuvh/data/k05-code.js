/* Kapitel 5 – Code-Test: p1.c bis p4.c und Shell-Befehle aus dem Buch (Abb. 5.1–5.4) + erzeugte Varianten.
   Format wie k31-code.js: code, lines (je Zeile ein kurzer Satz), tok („wort@zeile“ hat Vorrang), q, a (a[0] richtig), w, e, t/s. */
(function () {
  var u = OSTEP.u;
  OSTEP.codeDict = OSTEP.codeDict || {};
  OSTEP.codeDict[5] = {
    'int': 'C-Datentyp für ganze Zahlen.',
    'char': 'C-Datentyp für Zeichen; char * ist ein Text.',
    'return': 'Beendet die Funktion und gibt den Wert dahinter zurück.',
    'if': 'Führt den nächsten Block nur aus, wenn die Bedingung wahr ist.',
    'else': 'Sonst-Zweig: läuft, wenn die if-Bedingung falsch ist.',
    'NULL': 'Leerer Zeiger.',
    '#include': 'Bindet eine Header-Datei mit Deklarationen ein.',
    'main': 'Startfunktion des Programms.',
    'argc': 'Anzahl der Kommandozeilen-Argumente.',
    'argv': 'Liste der Kommandozeilen-Argumente.',
    'printf': 'Gibt Text auf dem Bildschirm (Standardausgabe) aus.',
    'fprintf': 'Gibt Text in einen bestimmten Ausgabekanal aus.',
    'stderr': 'Der Fehlerkanal (Standard-Fehlerausgabe).',
    'exit': 'Beendet den Prozess sofort mit dem angegebenen Status.',
    'getpid': 'Liefert die Prozess-ID (PID) des aufrufenden Prozesses.',
    'fork': 'Erzeugt eine fast exakte Kopie des aufrufenden Prozesses.',
    'rc': 'Rückgabewert von fork: 0 im Kind, die PID des Kindes im Elternteil.',
    'wait': 'Wartet, bis ein Kindprozess fertig ist, und liefert dessen PID.',
    'rc_wait': 'Rückgabewert von wait: die PID des beendeten Kindes.',
    'execvp': 'Ersetzt das laufende Programm durch ein anderes.',
    'myargs': 'Argumentliste für das neue Programm.',
    'strdup': 'Legt eine Kopie des Textes an.',
    'close': 'Schließt einen Dateideskriptor.',
    'open': 'Öffnet eine Datei und liefert den kleinsten freien Dateideskriptor.',
    'STDOUT_FILENO': 'Dateideskriptor der Standardausgabe (normalerweise der Bildschirm).',
    'O_CREAT': 'Flag: Datei anlegen, falls sie fehlt.',
    'O_WRONLY': 'Flag: nur zum Schreiben öffnen.',
    'O_TRUNC': 'Flag: vorhandenen Inhalt löschen.',
    'S_IRWXU': 'Rechte: Der Besitzer darf lesen, schreiben und ausführen.',
    '|': 'Bitweises Oder: kombiniert mehrere Flags.',
    'prompt': 'Die Eingabeaufforderung der Shell.',
    'wc': 'Programm wc: zählt Zeilen, Wörter und Bytes.',
    'grep': 'Programm grep: sucht nach einem Muster.',
    'foo': 'Das Suchwort.',
    'file': 'Die Datei, in der gesucht wird.',
    'o': 'Option -o: nur die Treffer ausgeben, je Zeile einen.',
    'l': 'Option -l: nur Zeilen zählen.'
  };

  var I = function (o) { return o; };
  var INC = { '<': 'Spitze Klammer: Header aus dem System-Verzeichnis.', '.': 'Punkt im Dateinamen.', 'h': 'Endung .h steht für Header-Datei.', '>': 'Ende des Header-Namens.', '/': 'Schrägstrich: Unterordner sys.', 'stdio': 'Header für Ein- und Ausgabe.', 'stdlib': 'Header für exit.', 'unistd': 'Header für fork, getpid und exec.', 'sys': 'Unterordner sys der System-Header.', 'string': 'Header für strdup.', 'fcntl': 'Header für open und seine Flags.', 'stat': 'Header für die Rechte-Konstanten.' };
  INC['wait@4'] = 'Header für wait.'; INC['wait@5'] = 'Header für wait.'; INC['wait@7'] = 'Header für wait.';
  var FIX = [
    I({ id: 'f1', t: 't1', s: 2, title: 'Abb. 5.1 · p1.c', code: 'P1',
      q: 'Welchen Wert hat rc im Kindprozess?', a: ['0', 'Die PID des Kindes', 'Die PID des Elternteils', '−1'],
      w: ['Die bekommt der Elternteil.', 'Die bekommt niemand als rc.', '−1 käme nur, wenn fork scheitert – und dann gibt es kein Kind.'],
      e: 'fork liefert dem **Kind 0** und dem Elternteil die PID des Kindes.' }),
    I({ id: 'f2', t: 't1', s: 2, title: 'Abb. 5.1 · p1.c', code: 'P1',
      q: 'Der Elternteil hat PID 29146, das Kind 29147. Was druckt Zeile 17–18?', a: ['parent of 29147 (pid:29146)', 'parent of 29146 (pid:29147)', 'parent of 0 (pid:29146)', 'child (pid:29147)'],
      w: ['rc ist die PID des Kindes.', 'Im Elternteil ist rc nicht 0.', 'Das druckt das Kind.'],
      e: 'rc ist im Elternteil die **PID des Kindes** (29147), getpid liefert die eigene (29146).' }),
    I({ id: 'f3', t: 't1', s: 3, title: 'Abb. 5.1 · p1.c', code: 'P1',
      q: 'Kommt „child …“ immer nach „parent of …“?', a: ['Nein – der Scheduler entscheidet, wer zuerst läuft', 'Ja, immer', 'Ja, weil das Kind später erzeugt wird', 'Das Kind druckt nie etwas'],
      w: ['Das Buch zeigt beide Reihenfolgen.', 'Erzeugt heißt nicht zuerst ausgeführt.', 'Es druckt in Zeile 14.'],
      e: 'p1 ist **nicht deterministisch**: Je nach Scheduler kommt Eltern- oder Kindausgabe zuerst.' }),
    I({ id: 'f4', t: 't1', s: 2, title: 'Abb. 5.1 · p1.c', code: 'P1',
      q: 'Wann läuft Zeile 10?', a: ['Wenn fork scheitert (rc < 0)', 'Im Kind', 'Im Elternteil', 'Immer'],
      w: ['Das Kind nimmt den Zweig rc == 0.', 'Der Elternteil nimmt den else-Zweig.', 'Nur bei Fehler.'],
      e: 'Ein negativer Rückgabewert heißt: **fork ist gescheitert** – Fehlermeldung und exit(1).' }),
    I({ id: 'f5', t: 't2', s: 0, title: 'Abb. 5.2 · p2.c', code: 'P2',
      q: 'Warum druckt das Kind hier immer zuerst?', a: ['Der Elternteil wartet in Zeile 15 mit wait, bis das Kind fertig ist', 'Weil das Kind schneller ist', 'Weil fork das so festlegt', 'Tut es nicht'],
      w: ['Geschwindigkeit garantiert nichts.', 'fork legt keine Reihenfolge fest.', 'Mit wait ist es deterministisch.'],
      e: 'wait kehrt erst zurück, wenn das Kind **beendet** ist – also druckt der Elternteil zuletzt.' }),
    I({ id: 'f6', t: 't2', s: 0, title: 'Abb. 5.2 · p2.c', code: 'P2',
      q: 'Das Kind hat PID 29267. Welchen Wert hat rc_wait?', a: ['29267', '0', '29266', '−1'],
      w: ['0 bekommt das Kind von fork.', 'Das ist der Elternteil.', 'wait war erfolgreich.'],
      e: 'wait liefert die **PID des beendeten Kindes**: 29267.' }),
    I({ id: 'f7', t: 't2', s: 2, title: 'Abb. 5.3 · p3.c', code: 'P3',
      q: 'Warum wird Zeile 20 nie gedruckt?', a: ['execvp ersetzt das Programm – der alte Code läuft nicht weiter', 'Weil printf fehlerhaft ist', 'Weil der Elternteil sie löscht', 'Sie wird gedruckt'],
      w: ['printf ist in Ordnung.', 'Der Elternteil hat damit nichts zu tun.', 'Bei erfolgreichem exec nicht.'],
      e: 'Ein erfolgreiches exec **kehrt nie zurück**: Code und Daten werden durch wc ersetzt.' }),
    I({ id: 'f8', t: 't2', s: 2, title: 'Abb. 5.3 · p3.c', code: 'P3',
      q: 'Wozu dient Zeile 18?', a: ['NULL markiert das Ende der Argumentliste', 'Es löscht das Programm', 'Es startet wc', 'Es schließt die Datei'],
      w: ['Gelöscht wird nichts.', 'Das macht Zeile 19.', 'Hier wird keine Datei geschlossen.'],
      e: 'Der Kommentar sagt es: **mark end of array** – execvp erkennt so das Ende der Liste.' }),
    I({ id: 'f9', t: 't2', s: 2, title: 'Abb. 5.3 · p3.c', code: 'P3',
      q: 'Welches Programm läuft nach Zeile 19 im Kindprozess?', a: ['wc mit dem Argument p3.c', 'p3 von vorn', 'Die Shell', 'Gar keins'],
      w: ['exec startet ein anderes Programm.', 'Die Shell ist der Elternteil von p3.', 'wc läuft.'],
      e: 'myargs[0] ist "wc", myargs[1] ist "p3.c" → das Kind wird zu **wc p3.c**.' }),
    I({ id: 'f10', t: 't3', s: 1, title: 'Abb. 5.4 · p4.c', code: 'P4',
      q: 'Wohin geht die Ausgabe von wc?', a: ['In die Datei p4.output', 'Auf den Bildschirm', 'In stderr', 'Nirgendwohin'],
      w: ['Die Standardausgabe wurde geschlossen und neu belegt.', 'stderr bleibt unverändert, wc schreibt nach stdout.', 'Sie landet in der Datei.'],
      e: 'Nach close(STDOUT_FILENO) bekommt open den freien Deskriptor – printf von wc schreibt in **p4.output**.' }),
    I({ id: 'f11', t: 't3', s: 1, title: 'Abb. 5.4 · p4.c', code: 'P4',
      q: 'Warum bekommt open in Zeile 18 genau den Deskriptor der Standardausgabe?', a: ['UNIX sucht freie Deskriptoren ab null, und STDOUT_FILENO ist der erste freie', 'Weil open das immer tut', 'Weil O_CREAT das festlegt', 'Zufall'],
      w: ['Nur weil Zeile 17 ihn freigegeben hat.', 'Die Flags bestimmen nicht die Nummer.', 'Es ist garantiert.'],
      e: 'UNIX nimmt den **kleinsten freien** Deskriptor – nach close ist das STDOUT_FILENO.' }),
    I({ id: 'f12', t: 't3', s: 2, title: 'Pipes in der Shell', code: 'PIPE',
      q: 'Was macht das Zeichen | in diesem Befehl?', a: ['Es leitet die Ausgabe von grep als Eingabe an wc weiter', 'Es verknüpft zwei Dateien', 'Es ist ein logisches Oder', 'Es kommentiert den Rest aus'],
      w: ['Dateien werden nicht verknüpft.', 'In der Shell ist | eine Pipe.', 'Kommentare beginnen anders.'],
      e: 'Die **Pipe** verbindet die Ausgabe des einen Prozesses mit der Eingabe des nächsten.' })
  ];

  var P1 = ['#include <stdio.h>', '#include <stdlib.h>', '#include <unistd.h>', '', 'int main(int argc, char *argv[]) {', '  printf("hello (pid:%d)\\n", (int) getpid());', '  int rc = fork();', '  if (rc < 0) {', '    // fork failed', '    fprintf(stderr, "fork failed\\n");', '    exit(1);', '  } else if (rc == 0) {', '    // child (new process)', '    printf("child (pid:%d)\\n", (int) getpid());', '  } else {', '    // parent goes down this path (main)', '    printf("parent of %d (pid:%d)\\n",', '           rc, (int) getpid());', '  }', '  return 0;', '}'];
  var PT = { '"hello (pid:%d)\\n"': 'Ausgabetext „hello“ mit der eigenen PID.', '"fork failed\\n"': 'Fehlermeldung „fork failed“.', '"child (pid:%d)\\n"': 'Ausgabetext des Kindes mit seiner PID.', '"parent of %d (pid:%d)\\n"': 'Ausgabetext des Elternteils: PID des Kindes und eigene PID.', '"parent of %d (rc_wait:%d) (pid:%d)\\n"': 'Ausgabetext: Kind-PID, Rückgabe von wait, eigene PID.', '// fork failed': 'Buch-Kommentar: fork ist gescheitert.', '// fork failed; exit': 'Buch-Kommentar: fork gescheitert, beenden.', '// child (new process)': 'Buch-Kommentar: das Kind (neuer Prozess).', '// parent goes down this path (main)': 'Buch-Kommentar: Der Elternteil nimmt diesen Zweig.', '// parent goes down this path': 'Buch-Kommentar: Der Elternteil nimmt diesen Zweig.' };
  var SHARED = {
    P1: { code: P1,
      lines: ['Bindet printf ein.', 'Bindet exit ein.', 'Bindet fork und getpid ein.', 'Leerzeile.', 'Hier startet das Programm.', 'Einmal „hello“ mit der eigenen PID drucken.', 'Prozess kopieren – ab hier laufen zwei Prozesse.', 'Negativ: fork ist gescheitert.', 'Kommentar: fork gescheitert.', 'Fehlermeldung ausgeben.', 'Mit Status 1 beenden.', 'Null: Wir sind im Kind.', 'Kommentar: das Kind.', 'Das Kind druckt seine PID.', 'Sonst: Wir sind im Elternteil.', 'Kommentar: Elternteil.', 'Elternteil druckt die PID des Kindes …', '… und seine eigene PID.', 'Ende der Fallunterscheidung.', 'Erfolgreich beenden.', 'Ende von main.'],
      tok: Object.assign({ '0@8': 'Vergleich mit 0: negativ heißt Fehler.', '1@11': 'Status 1: Fehler.', '0@12': 'rc == 0: Das ist das Kind.', '0@20': 'Rückgabe 0: Erfolg.', 'int@6': 'Umwandlung der PID in int.', 'int@14': 'Umwandlung der PID in int.', 'int@18': 'Umwandlung der PID in int.', '*@5': 'Stern: argv ist eine Liste von Zeigern.' }, PT, INC) },
    P2: { code: ['#include <stdio.h>', '#include <stdlib.h>', '#include <unistd.h>', '#include <sys/wait.h>', '', 'int main(int argc, char *argv[]) {', '  printf("hello (pid:%d)\\n", (int) getpid());', '  int rc = fork();', '  if (rc < 0) { // fork failed; exit', '    fprintf(stderr, "fork failed\\n");', '    exit(1);', '  } else if (rc == 0) { // child (new process)', '    printf("child (pid:%d)\\n", (int) getpid());', '  } else { // parent goes down this path', '    int rc_wait = wait(NULL);', '    printf("parent of %d (rc_wait:%d) (pid:%d)\\n",', '           rc, rc_wait, (int) getpid());', '  }', '  return 0;', '}'],
      lines: ['Bindet printf ein.', 'Bindet exit ein.', 'Bindet fork und getpid ein.', 'Bindet wait ein.', 'Leerzeile.', 'Hier startet das Programm.', 'Einmal „hello“ mit der eigenen PID drucken.', 'Prozess kopieren.', 'Negativ: fork gescheitert.', 'Fehlermeldung ausgeben.', 'Mit Status 1 beenden.', 'Null: Wir sind im Kind.', 'Das Kind druckt seine PID.', 'Sonst: Wir sind im Elternteil.', 'Warten, bis das Kind fertig ist.', 'Elternteil druckt Kind-PID, Rückgabe von wait …', '… und seine eigene PID.', 'Ende der Fallunterscheidung.', 'Erfolgreich beenden.', 'Ende von main.'],
      tok: Object.assign({ '0@9': 'Vergleich mit 0: negativ heißt Fehler.', '1@11': 'Status 1: Fehler.', '0@12': 'rc == 0: Das ist das Kind.', '0@19': 'Rückgabe 0: Erfolg.', 'NULL@15': 'Der Exit-Status des Kindes interessiert nicht.', 'int@7': 'Umwandlung der PID in int.', 'int@13': 'Umwandlung der PID in int.', 'int@17': 'Umwandlung der PID in int.', 'wait@15': 'Wartet auf das Ende des Kindes und liefert seine PID.', '*@6': 'Stern: argv ist eine Liste von Zeigern.' }, PT, INC) },
    P3: { code: ['#include <stdio.h>', '#include <stdlib.h>', '#include <unistd.h>', '#include <string.h>', '#include <sys/wait.h>', '', 'int main(int argc, char *argv[]) {', '  printf("hello (pid:%d)\\n", (int) getpid());', '  int rc = fork();', '  if (rc < 0) { // fork failed; exit', '    fprintf(stderr, "fork failed\\n");', '    exit(1);', '  } else if (rc == 0) { // child (new process)', '    printf("child (pid:%d)\\n", (int) getpid());', '    char *myargs[3];', '    myargs[0] = strdup("wc"); // program: "wc"', '    myargs[1] = strdup("p3.c"); // arg: input file', '    myargs[2] = NULL; // mark end of array', '    execvp(myargs[0], myargs); // runs word count', '    printf("this shouldn’t print out");', '  } else { // parent goes down this path', '    int rc_wait = wait(NULL);', '    printf("parent of %d (rc_wait:%d) (pid:%d)\\n",', '           rc, rc_wait, (int) getpid());', '  }', '  return 0;', '}'],
      lines: ['Bindet printf ein.', 'Bindet exit ein.', 'Bindet fork, getpid und exec ein.', 'Bindet strdup ein.', 'Bindet wait ein.', 'Leerzeile.', 'Hier startet das Programm.', 'Einmal „hello“ drucken.', 'Prozess kopieren.', 'Negativ: fork gescheitert.', 'Fehlermeldung ausgeben.', 'Mit Status 1 beenden.', 'Null: Wir sind im Kind.', 'Das Kind druckt seine PID.', 'Platz für drei Argumente.', 'Argument 0: der Programmname wc.', 'Argument 1: die Datei p3.c.', 'Ende der Liste markieren.', 'Das Kind wird zu wc p3.c.', 'Wird nie erreicht, wenn exec klappt.', 'Sonst: Wir sind im Elternteil.', 'Warten, bis das Kind fertig ist.', 'Elternteil druckt Kind-PID und Rückgabe von wait …', '… und seine eigene PID.', 'Ende der Fallunterscheidung.', 'Erfolgreich beenden.', 'Ende von main.'],
      tok: Object.assign({ '0@10': 'Vergleich mit 0: negativ heißt Fehler.', '1@12': 'Status 1: Fehler.', '0@13': 'rc == 0: Das ist das Kind.', '3@15': 'Drei Plätze.', '0@16': 'Platz 0.', '1@17': 'Platz 1.', '2@18': 'Platz 2.', '0@19': 'Platz 0: der Programmname.', '0@26': 'Rückgabe 0: Erfolg.', 'NULL@18': 'Ende der Argumentliste.', 'NULL@22': 'Der Exit-Status des Kindes interessiert nicht.', '"wc"': 'Programmname wc.', '"p3.c"': 'Dateiname p3.c als Argument.', '"this shouldn’t print out"': 'Text, der nie erscheinen sollte.', '// program: "wc"': 'Buch-Kommentar: das Programm wc.', '// arg: input file': 'Buch-Kommentar: Argument, die Eingabedatei.', '// mark end of array': 'Buch-Kommentar: Ende der Liste markieren.', '// runs word count': 'Buch-Kommentar: startet den Wortzähler.', 'int@8': 'Umwandlung der PID in int.', 'int@14': 'Umwandlung der PID in int.', 'int@24': 'Umwandlung der PID in int.', 'wait@22': 'Wartet auf das Ende des Kindes und liefert seine PID.', '*@7': 'Stern: argv ist eine Liste von Zeigern.', '*@15': 'Stern: Liste von Text-Zeigern.' }, PT, INC) },
    P4: { code: ['int main(int argc, char *argv[]) {', '  int rc = fork();', '  if (rc < 0) {', '    // fork failed', '    fprintf(stderr, "fork failed\\n");', '    exit(1);', '  } else if (rc == 0) {', '    // child: redirect standard output to a file', '    close(STDOUT_FILENO);', '    open("./p4.output", O_CREAT|O_WRONLY|O_TRUNC,', '         S_IRWXU);', '    // now exec "wc"...', '    char *myargs[3];', '    myargs[0] = strdup("wc"); // program: wc', '    myargs[1] = strdup("p4.c"); // arg: file to count', '    myargs[2] = NULL; // mark end of array', '    execvp(myargs[0], myargs); // runs word count', '  } else {', '    // parent goes down this path (main)', '    int rc_wait = wait(NULL);', '  }', '  return 0;', '}'],
      lines: ['Hier startet das Programm (Header ausgelassen).', 'Prozess kopieren.', 'Negativ: fork gescheitert.', 'Kommentar: fork gescheitert.', 'Fehlermeldung ausgeben.', 'Mit Status 1 beenden.', 'Null: Wir sind im Kind.', 'Kommentar: Standardausgabe in eine Datei umleiten.', 'Standardausgabe schließen – ihr Deskriptor wird frei.', 'p4.output öffnen; sie bekommt den freien Deskriptor.', 'Rechte für die neue Datei.', 'Kommentar: jetzt wc starten.', 'Platz für drei Argumente.', 'Argument 0: wc.', 'Argument 1: p4.c.', 'Ende der Liste markieren.', 'Das Kind wird zu wc p4.c.', 'Sonst: Wir sind im Elternteil.', 'Kommentar: Elternteil.', 'Auf das Kind warten.', 'Ende der Fallunterscheidung.', 'Erfolgreich beenden.', 'Ende von main.'],
      tok: Object.assign({ '0@3': 'Vergleich mit 0: negativ heißt Fehler.', '1@6': 'Status 1: Fehler.', '0@7': 'rc == 0: Das ist das Kind.', '3@13': 'Drei Plätze.', '0@14': 'Platz 0.', '1@15': 'Platz 1.', '2@16': 'Platz 2.', '0@17': 'Platz 0: der Programmname.', '0@22': 'Rückgabe 0: Erfolg.', 'NULL@16': 'Ende der Argumentliste.', 'NULL@20': 'Der Exit-Status des Kindes interessiert nicht.', '"./p4.output"': 'Die Datei, in die umgeleitet wird.', '"wc"': 'Programmname wc.', '"p4.c"': 'Dateiname p4.c als Argument.', '// child: redirect standard output to a file': 'Buch-Kommentar: Kind leitet die Standardausgabe in eine Datei um.', '// now exec "wc"...': 'Buch-Kommentar: jetzt wc per exec starten.', '// program: wc': 'Buch-Kommentar: das Programm wc.', '// arg: file to count': 'Buch-Kommentar: die zu zählende Datei.', '// mark end of array': 'Buch-Kommentar: Ende der Liste markieren.', '// runs word count': 'Buch-Kommentar: startet den Wortzähler.', 'wait': 'Wartet auf das Ende des Kindes.', '*@1': 'Stern: argv ist eine Liste von Zeigern.', '*@13': 'Stern: Liste von Text-Zeigern.' }, PT) },
    PIPE: { code: ['prompt> grep -o foo file | wc -l'],
      lines: ['grep findet jedes foo, wc zählt die Zeilen – also die Treffer.'],
      tok: { '>': 'Ende der Eingabeaufforderung.', '-': 'Bindestrich: Danach folgt eine Option.', '|': 'Pipe: Ausgabe links wird Eingabe rechts.' } }
  };
  FIX.forEach(function (x) { if (typeof x.code === 'string') { var sh = SHARED[x.code]; x.code = sh.code; x.lines = sh.lines; x.tok = Object.assign({}, sh.tok, x.tok || {}); } });

  function intOpts(v, c) { var o = [String(v)]; c.concat([v + 1, v * 2, v - 1, v + 2]).forEach(function (x) { if (o.length < 4 && x > 0 && o.indexOf(String(x)) < 0) o.push(String(x)); }); return o; }

  var GEN = [
    { id: 'g1', t: 't1', s: 2, title: 'Mehrere fork()-Aufrufe', f: function (r) {
      var n = u.ri(r, 1, 4), v = Math.pow(2, n), code = ['int main(int argc, char *argv[]) {'], lines = ['Hier startet das Programm.'], tok = { '"hi\\n"': 'Ausgabetext hi.', '0': 'Rückgabe 0: Erfolg.', '*@1': 'Stern: argv ist eine Liste von Zeigern.' };
      for (var i = 0; i < n; i++) { code.push('  fork();'); lines.push('Jeder bestehende Prozess kopiert sich – danach ' + Math.pow(2, i + 1) + ' Prozesse.'); }
      code.push('  printf("hi\\n");', '  return 0;', '}'); lines.push('Jeder Prozess druckt einmal hi.', 'Erfolgreich beenden.', 'Ende von main.');
      return { code: code, lines: lines, tok: tok, q: 'Wie oft wird **hi** gedruckt?', a: intOpts(v, [n + 1, n]), w: ['Jeder fork verdoppelt die Zahl der Prozesse.', 'Auch die Kinder führen die folgenden fork-Aufrufe aus.', 'Rechne 2 hoch Anzahl der fork-Aufrufe.'], e: n + '× fork → 2^' + n + ' = **' + v + '** Prozesse, jeder druckt einmal.' };
    } },
    { id: 'g2', t: 't2', s: 0, title: 'fork und wait mit PIDs', f: function (r) {
      var P = u.ri(r, 1000, 40000), C = P + u.ri(r, 1, 9);
      var code = ['// Elternteil: PID ' + P + ', Kind: PID ' + C, 'int rc = fork();', 'if (rc == 0) {', '  printf("child (pid:%d)\\n", (int) getpid());', '} else {', '  int rc_wait = wait(NULL);', '  printf("parent of %d (rc_wait:%d) (pid:%d)\\n",', '         rc, rc_wait, (int) getpid());', '}'];
      var lines = ['Kommentar: die beiden PIDs.', 'Prozess kopieren.', 'Null: Wir sind im Kind.', 'Das Kind druckt seine PID.', 'Sonst: Elternteil.', 'Auf das Kind warten.', 'Elternteil druckt Kind-PID, Rückgabe von wait …', '… und seine eigene PID.', 'Ende der Fallunterscheidung.'];
      var tok = Object.assign({ '0@3': 'rc == 0: Das ist das Kind.', 'NULL': 'Der Exit-Status interessiert nicht.', 'int@4': 'Umwandlung der PID in int.', 'int@8': 'Umwandlung der PID in int.', 'wait@6': 'Wartet auf das Ende des Kindes und liefert seine PID.' }, PT); tok['// Elternteil: PID ' + P + ', Kind: PID ' + C] = 'Kommentar: Elternteil hat ' + P + ', Kind hat ' + C + '.';
      var right = 'parent of ' + C + ' (rc_wait:' + C + ') (pid:' + P + ')';
      return { code: code, lines: lines, tok: tok, q: 'Was druckt der **Elternteil**?', a: [right, 'parent of ' + P + ' (rc_wait:' + P + ') (pid:' + C + ')', 'parent of 0 (rc_wait:' + C + ') (pid:' + P + ')', 'parent of ' + C + ' (rc_wait:0) (pid:' + P + ')'], w: ['Die eigene PID ist ' + P + '.', 'rc ist im Elternteil die Kind-PID.', 'wait liefert die Kind-PID.'], e: 'rc = Kind-PID ' + C + ', rc_wait = ' + C + ', eigene PID ' + P + '.' };
    } },
    { id: 'g3', t: 't1', s: 2, title: 'Rückgabewert von fork', f: function (r) {
      var P = u.ri(r, 1000, 40000), C = P + u.ri(r, 1, 9), who = u.ri(r, 0, 1);
      var code = ['// Elternteil: PID ' + P, 'int rc = fork(); // das Kind bekommt PID ' + C, 'printf("rc = %d\\n", rc);'];
      var lines = ['Kommentar: PID des Elternteils.', 'Prozess kopieren; das Kind bekommt PID ' + C + '.', 'Beide Prozesse drucken ihr rc.'];
      var tok = { '"rc = %d\\n"': 'Ausgabetext mit dem Wert von rc.' }; tok['// Elternteil: PID ' + P] = 'Kommentar: Der Elternteil hat PID ' + P + '.'; tok['// das Kind bekommt PID ' + C] = 'Kommentar: Das Kind bekommt PID ' + C + '.';
      var v = who ? 0 : C;
      return { code: code, lines: lines, tok: tok, q: 'Was druckt der **' + (who ? 'Kindprozess' : 'Elternteil') + '**?', a: ['rc = ' + v, 'rc = ' + (who ? C : 0), 'rc = ' + P, 'rc = -1'], w: [who ? 'Die Kind-PID bekommt der Elternteil.' : '0 bekommt das Kind.', 'Die eigene PID liefert getpid, nicht fork.', '−1 käme nur bei einem Fehler.'], e: 'fork liefert dem Kind **0** und dem Elternteil die **Kind-PID** → ' + (who ? 'Kind: rc = 0.' : 'Elternteil: rc = ' + C + '.') };
    } }
  ];

  OSTEP.codeq = OSTEP.codeq || {};
  OSTEP.codeq[5] = { fix: FIX, gen: GEN };
})();
