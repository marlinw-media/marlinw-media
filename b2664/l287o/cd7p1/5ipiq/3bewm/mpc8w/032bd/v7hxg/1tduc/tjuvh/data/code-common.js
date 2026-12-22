/* Code-Aufgaben: gemeinsamer Tokenizer + Erklärungen für Operatoren/Satzzeichen (für alle Kapitel) */
(function () {
  var RE = /\/\/[^\n]*|#(?=\s|$)[^\n]*|"(?:\\.|[^"\\])*"|#\w+|\.\.\.|[A-Za-z_]\w*|0x[0-9a-fA-F]+|\d+|->|==|!=|<=|>=|\+\+|--|\+=|-=|&&|\|\||\s+|./g;
  var KW = { 'void': 1, 'int': 1, 'char': 1, 'long': 1, 'return': 1, 'while': 1, 'if': 1, 'else': 1, 'for': 1, 'volatile': 1, 'struct': 1, 'typedef': 1, 'NULL': 1, 'sizeof': 1, 'unsigned': 1 };
  /* zerlegt eine Zeile in Tokens: [text, art] – art: ws | com | str | pre | num | kw | fn | id | op */
  OSTEP.ctok = function (line) {
    var raw = String(line).match(RE) || [], out = [];
    raw.forEach(function (t, i) {
      var k;
      if (/^\s+$/.test(t)) k = 'ws';
      else if (t.indexOf('//') === 0 || /^#(\s|$)/.test(t)) k = 'com';
      else if (t[0] === '"') k = 'str';
      else if (t[0] === '#') k = 'pre';
      else if (/^(0x[0-9a-f]+|\d+)$/i.test(t)) k = 'num';
      else if (KW[t]) k = 'kw';
      else if (/^[A-Za-z_]\w*$/.test(t)) { var j = i + 1; while (j < raw.length && /^\s+$/.test(raw[j])) j++; k = raw[j] === '(' ? 'fn' : 'id'; }
      else k = 'op';
      out.push([t, k]);
    });
    return out;
  };
  OSTEP.codeKind = { com: 'Kommentar', str: 'Text', pre: 'Präprozessor', num: 'Wert', kw: 'C-Schlüsselwort', fn: 'Funktion', id: 'Name', op: 'Operator / Zeichen' };
  /* allgemeine Bedeutung von Zeichen – Aufgaben können sie pro Zeile genauer erklären */
  OSTEP.codePunct = {
    '(': 'Runde Klammer auf: Danach folgen Parameter, Argumente oder eine Bedingung.',
    ')': 'Runde Klammer zu: Ende der Parameter, Argumente oder Bedingung.',
    '{': 'Geschweifte Klammer auf: Beginn eines Code-Blocks (Funktionsrumpf oder Schleifenrumpf).',
    '}': 'Geschweifte Klammer zu: Ende des Code-Blocks.',
    '[': 'Eckige Klammer: Platz im Array bzw. Größe des Arrays.',
    ']': 'Eckige Klammer zu: Ende des Index.',
    ';': 'Semikolon: Ende einer Anweisung.',
    ',': 'Komma: trennt Parameter, Argumente oder mehrere Variablen voneinander.',
    '*': 'Stern: markiert einen Zeiger.',
    '&': 'Adressoperator: übergibt die Adresse der Variable statt einer Kopie.',
    '=': 'Zuweisung: Der Wert rechts wird in die Variable links geschrieben.',
    '==': 'Vergleich auf Gleichheit – nicht verwechseln mit = (Zuweisung).',
    '!=': 'Vergleich: ungleich.',
    '<': 'Vergleich: kleiner als.',
    '>': 'Vergleich: größer als.',
    '<=': 'Vergleich: kleiner oder gleich.',
    '>=': 'Vergleich: größer oder gleich.',
    '+': 'Plus: addiert.',
    '-': 'Minus: subtrahiert.',
    '%': 'Modulo: Rest der Division – lässt einen Index im Kreis laufen.',
    '++': 'Um 1 erhöhen.',
    '--': 'Um 1 verringern.',
    '+=': 'Dazuzählen: x += y heißt x = x + y.',
    '-=': 'Abziehen: x -= y heißt x = x − y.',
    '->': 'Pfeil: greift über einen Zeiger auf ein Feld einer Struktur zu.',
    '.': 'Punkt: greift auf ein Feld einer Struktur zu.',
    '!': 'Nicht: kehrt eine Bedingung um.',
    '&&': 'Und: beide Bedingungen müssen wahr sein.',
    '||': 'Oder: mindestens eine Bedingung muss wahr sein.',
    ':': 'Doppelpunkt.'
  };
  /* Erklärung für ein Token in Zeile li (0-basiert) einer Aufgabe */
  OSTEP.codeExplain = function (n, it, tok, li) {
    var T = it.tok || {}, Dct = (OSTEP.codeDict || {})[n] || {};
    return T[tok + '@' + (li + 1)] || T[tok] || Dct[tok] || OSTEP.codePunct[tok] || '';
  };
})();
