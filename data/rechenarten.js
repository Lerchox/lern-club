/*
 * Mathe-Test «Die vier Rechenarten»: Fachbegriffe, Merkregeln, Rechenwörter und Textaufgaben.
 * Gleicher Aufbau wie data/mathe-test.js (tasks, fields, max); jeder Test wird neu erzeugt.
 *
 * Neue Textaufgabe: Eintrag in STORIES (klar) oder TRICKY (das Signalwort führt in die Irre) bei der
 * passenden Rechenart: { n: () => [Zahl 1, Zahl 2], t: (a, b) => "Text", u: "Einheit", why?: "Erklärung" }
 * Die Rechnung lautet immer  Zahl 1  (Rechenzeichen)  Zahl 2.
 */
(function () {
  "use strict";
  const R = (a) => a[Math.floor(Math.random() * a.length)];
  const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const ten = (a, b) => 10 * int(a, b);
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const OPS = {
    add: { name: "Addition", sign: "+", word: "plus", terms: ["Summand", "Summand", "Summe"], f: (a, b) => a + b },
    sub: { name: "Subtraktion", sign: "−", word: "minus", terms: ["Minuend", "Subtrahend", "Differenz"], f: (a, b) => a - b },
    mul: { name: "Multiplikation", sign: "·", word: "mal", terms: ["Faktor", "Faktor", "Produkt"], f: (a, b) => a * b },
    div: { name: "Division", sign: ":", word: "geteilt durch", terms: ["Dividend", "Divisor", "Quotient"], f: (a, b) => a / b },
  };
  const KEYS = Object.keys(OPS);
  const NAMES = KEYS.map((k) => OPS[k].name);
  const SIGNS = KEYS.map((k) => OPS[k].sign);
  const TERMS = [...new Set(KEYS.flatMap((k) => OPS[k].terms))].sort();
  const RESULTS = KEYS.map((k) => OPS[k].terms[2]);

  /** Zahlenpaare, die im Kopf oder halbschriftlich gut gehen; alle drei Zahlen sind verschieden */
  const NUM = {
    add: () => { const a = int(24, 79); let b; do b = int(13, 68); while (b === a); return [a, b]; },
    sub: () => { let a, b; do { a = int(51, 98); b = int(13, 46); } while (a - b === b); return [a, b]; },
    mul: () => { const a = int(3, 9); let b; do b = int(4, 12); while (b === a); return [a, b]; },
    div: () => { const b = int(3, 9); let q; do q = int(4, 12); while (q === b); return [b * q, b]; },
  };
  const eq = (k, a, b) => `${a} ${OPS[k].sign} ${b} = ${OPS[k].f(a, b)}`;

  const WORDS = {
    add: ["addieren", "zusammenzählen", "hinzufügen"],
    sub: ["subtrahieren", "wegnehmen", "abziehen", "weniger"],
    mul: ["multiplizieren", "vervielfachen", "malnehmen", "vermehren", "verdoppeln"],
    div: ["dividieren", "teilen", "halbieren"],
  };

  /** Merkregeln (so wie auf den Plakaten) und ihre falschen Geschwister */
  const RULES = [
    ["Die beiden Summanden können vertauscht werden.", true, "3 + 2 ist gleich viel wie 2 + 3."],
    ["Die Faktoren können vertauscht werden.", true, "5 · 6 ist gleich viel wie 6 · 5."],
    ["Minuend und Subtrahend können vertauscht werden.", false, "8 − 2 = 6, aber 2 − 8 ist nicht 6."],
    ["Dividend und Divisor können vertauscht werden.", false, "12 : 3 = 4, aber 3 : 12 ist nicht 4."],
    ["Der Minuend ist grösser als der Subtrahend.", true, "Bei 8 − 2 ist 8 der Minuend und 2 der Subtrahend."],
    ["Der Subtrahend ist grösser als der Minuend.", false, "Umgekehrt: Bei 8 − 2 ist der Minuend (8) grösser."],
    ["Der Dividend ist grösser als der Divisor.", true, "Bei 12 : 3 ist 12 der Dividend und 3 der Divisor."],
    ["Der Divisor ist grösser als der Dividend.", false, "Umgekehrt: Bei 12 : 3 ist der Dividend (12) grösser."],
    ["Eine Zahl darf man nicht durch 0 dividieren.", true, "12 Nüsse auf 0 Kinder verteilen geht nicht."],
    ["Eine Zahl darf man durch 0 dividieren.", false, "12 Nüsse auf 0 Kinder verteilen geht nicht."],
    ["Verdoppeln heisst: mit 2 multiplizieren.", true, "Verdoppeln = · 2."],
    ["Halbieren heisst: 2 subtrahieren.", false, "Halbieren = durch 2 dividieren (: 2)."],
    ["Das Ergebnis einer Multiplikation heisst Summe.", false, "Es heisst Produkt. Die Summe gehört zur Addition."],
    ["Die Differenz ist der Unterschied zwischen zwei Zahlen.", true, "Der Unterschied zwischen 8 und 2 ist 6."],
  ];
  const RULE_PAIRS = [[0, 2], [1, 3], [4, 5], [6, 7], [8, 9], [10, 11, 12, 13]]; // aus jeder Gruppe eine

  const PHRASES = {
    add: [
      () => { const [a, b] = NUM.add(); return [`Addiere ${a} und ${b}.`, a, b]; },
      () => { const [a, b] = NUM.add(); return [`Zähle ${a} und ${b} zusammen.`, a, b]; },
      () => { const [a, b] = NUM.add(); return [`Füge zu ${a} noch ${b} hinzu.`, a, b]; },
    ],
    sub: [
      () => { const [a, b] = NUM.sub(); return [`Subtrahiere ${b} von ${a}.`, a, b]; },
      () => { const [a, b] = NUM.sub(); return [`Ziehe ${b} von ${a} ab.`, a, b]; },
      () => { const [a, b] = NUM.sub(); return [`Nimm ${b} von ${a} weg.`, a, b]; },
      () => { const [a, b] = NUM.sub(); return [`Welche Zahl ist um ${b} weniger als ${a}?`, a, b]; },
    ],
    mul: [
      () => { const [a, b] = NUM.mul(); return [`Multipliziere ${a} mit ${b}.`, a, b]; },
      () => { const a = int(16, 48); return [`Verdopple ${a}.`, a, 2]; },
      () => { const a = int(12, 33); return [`Verdreifache ${a}.`, a, 3]; },
      () => { const a = int(11, 25); return [`Vervierfache ${a}.`, a, 4]; },
      () => { const a = int(6, 20); return [`Vermehre ${a} auf das Fünffache.`, a, 5]; },
      () => { const [a, b] = NUM.mul(); return [`Vervielfache ${a} mit ${b}.`, a, b]; },
    ],
    div: [
      () => { const [a, b] = NUM.div(); return [`Dividiere ${a} durch ${b}.`, a, b]; },
      () => { const [a, b] = NUM.div(); return [`Teile ${a} durch ${b}.`, a, b]; },
      () => { const a = 2 * int(17, 48); return [`Halbiere ${a}.`, a, 2]; },
      () => { const a = 3 * int(11, 30); return [`Drittle ${a} (teile in drei gleiche Teile).`, a, 3]; },
      () => { const a = 4 * int(6, 20); return [`Wie gross ist der vierte Teil von ${a}?`, a, 4]; },
    ],
  };

  const STORIES = {
    add: [
      { n: () => [ten(12, 48), ten(5, 19)], u: "Fr.", t: (a, b) => `💰 Im Portemonnaie sind ${a} Fr. Zum Geburtstag kommen ${b} Fr. hinzu. Wie viel Geld ist es jetzt?` },
      { n: () => [int(120, 280), int(45, 95)], u: "Karten", t: (a, b) => `🃏 In der Sammlung sind ${a} Karten. Am Flohmarkt kommen ${b} Karten dazu. Wie viele sind es zusammen?` },
      { n: () => [ten(35, 80), ten(11, 30)], u: "Fr.", t: (a, b) => `📈 Jemand hat Aktien für ${a} Fr. gekauft. An der Börse gewinnen sie ${b} Fr. an Wert. Wie viel sind sie jetzt wert?` },
      { n: () => [int(46, 98), int(37, 85)], u: "km", t: (a, b) => `🚴 Auf der Velotour fährt die Familie am Samstag ${a} km und am Sonntag ${b} km. Wie weit ist sie insgesamt gefahren?` },
      { n: () => [int(180, 340), int(75, 160)], u: "Personen", t: (a, b) => `🏟️ Beim Match sitzen ${a} Personen auf der Tribüne, ${b} stehen am Spielfeldrand. Wie viele schauen zu?` },
    ],
    sub: [
      { n: () => [ten(30, 90), ten(8, 25)], u: "Fr.", t: (a, b) => `📉 Jemand hat Aktien für ${a} Fr. An der Börse verlieren sie ${b} Fr. an Wert. Wie viel sind sie noch wert?` },
      { n: () => [int(62, 95), int(18, 47)], u: "Fr.", t: (a, b) => `👛 Im Geldbeutel waren ${a} Fr. Auf dem Heimweg sind ${b} Fr. herausgefallen und verloren gegangen. Wie viel Geld ist noch da?` },
      { n: () => [ten(80, 150), ten(25, 60)], u: "V-Bucks", t: (a, b) => `🎮 Auf dem Konto sind ${a} V-Bucks. Ein Tanz kostet ${b} V-Bucks und wird gekauft. Wie viele V-Bucks bleiben übrig?` },
      { n: () => [int(210, 420), int(65, 180)], u: "Seiten", t: (a, b) => `📖 Ein Buch hat ${a} Seiten. ${b} Seiten sind schon gelesen. Wie viele Seiten fehlen noch?` },
      { n: () => [int(31, 38), int(12, 19)], u: "Grad", t: (a, b) => `🌡️ Am Nachmittag ist es ${a} Grad warm, in der Nacht nur ${b} Grad. Wie gross ist der Unterschied?` },
    ],
    mul: [
      { n: () => [ten(12, 45), 3], u: "Fr.", t: (a) => `📈 Jemand hat ${a} Fr. an der Börse angelegt. Nach ein paar Jahren hat sich das Geld verdreifacht. Wie viel ist es jetzt?` },
      { n: () => [int(26, 48), 2], u: "Punkte", t: (a) => `🎯 In der ersten Runde gab es ${a} Punkte. In der zweiten Runde wurde diese Punktzahl verdoppelt. Wie viele Punkte waren es in der zweiten Runde?` },
      { n: () => [int(6, 9), int(12, 18)], u: "Fr.", t: (a, b) => `🎬 ${a} Kinder gehen ins Kino. Jedes Ticket kostet ${b} Fr. Wie viel kostet das zusammen?` },
      { n: () => [int(5, 9), int(12, 24)], u: "Eier", t: (a, b) => `🥚 Der Bauer füllt ${a} Schachteln mit je ${b} Eiern. Wie viele Eier sind das?` },
      { n: () => [int(14, 32), 4], u: "Kaninchen", t: (a) => `🐇 Im Frühling lebten ${a} Kaninchen auf der Wiese. Bis im Herbst haben sie sich auf das Vierfache vermehrt. Wie viele sind es jetzt?` },
    ],
    div: [
      { n: () => { const b = int(3, 6); return [b * int(12, 25), b]; }, u: "Fr.", t: (a, b) => `🏴‍☠️ ${b} Kinder finden beim Spielen einen Schatz mit ${a} Fr. und teilen ihn gerecht. Wie viel bekommt jedes Kind?` },
      { n: () => [2 * ten(12, 45), 2], u: "Fr.", t: (a) => `📉 Aktien waren ${a} Fr. wert. Nach einem Börsencrash hat sich ihr Wert halbiert. Wie viel sind sie noch wert?` },
      { n: () => { const b = int(6, 9); return [b * int(11, 16), b]; }, u: "Packungen", t: (a, b) => `🥤 ${a} Flaschen werden in Packungen zu ${b} Stück verpackt. Wie viele Packungen gibt es?` },
      { n: () => { const b = int(4, 8); return [b * int(12, 20), b]; }, u: "Seiten", t: (a, b) => `📚 Ein Comic hat ${a} Seiten. Er soll in ${b} Tagen gelesen werden, jeden Tag gleich viele Seiten. Wie viele Seiten sind das pro Tag?` },
      { n: () => { const b = int(3, 7); return [b * int(11, 19), b]; }, u: "cm", t: (a, b) => `🎀 Ein Band ist ${a} cm lang. Es wird in ${b} gleich lange Stücke geschnitten. Wie lang ist ein Stück?` },
    ],
  };

  /** Hier steht ein Wort im Text, das zur falschen Rechenart verführt */
  const TRICKY = {
    add: [
      { n: () => [int(45, 90), int(12, 35)], u: "Karten", t: (a, b) => `🃏 Lina hat ${a} Karten. Das sind ${b} weniger als Noah hat. Wie viele Karten hat Noah?`, why: "Lina hat weniger, also hat Noah mehr: addieren!" },
      { n: () => [ten(15, 45), ten(6, 14)], u: "Fr.", t: (a, b) => `👛 Jemand hat ${b} Fr. verloren und hat jetzt noch ${a} Fr. Wie viel Geld war es am Anfang?`, why: "Am Anfang war das verlorene Geld noch da: wieder dazuzählen!" },
    ],
    sub: [
      { n: () => [int(60, 98), int(15, 38)], u: "Punkte", t: (a, b) => `🏀 Mia hat ${a} Punkte. Das sind ${b} mehr als Tim hat. Wie viele Punkte hat Tim?`, why: "Mia hat mehr, also hat Tim weniger: subtrahieren!" },
      { n: () => [ten(40, 80), ten(11, 29)], u: "Fr.", t: (a, b) => `📈 An der Börse hat jemand ${b} Fr. gewonnen und hat jetzt ${a} Fr. Wie viel Geld war es vorher?`, why: "Vorher fehlte der Gewinn noch: wieder abziehen!" },
    ],
    mul: [
      { n: () => [int(24, 65), 2], u: "Nüsse", t: (a) => `🐿️ Das Eichhörnchen hat die Hälfte seiner Nüsse gefressen. Das waren ${a} Nüsse. Wie viele Nüsse hatte es am Anfang?`, why: "Die Hälfte ist bekannt, das Ganze ist doppelt so viel: mal 2!" },
      { n: () => [int(12, 28), int(3, 6)], u: "Fr.", t: (a, b) => `🍕 ${b} Freunde teilen sich die Rechnung. Jeder bezahlt ${a} Fr. Wie hoch war die ganze Rechnung?`, why: "Der Anteil von einer Person ist bekannt, gesucht ist das Ganze: malnehmen!" },
    ],
    div: [
      { n: () => [3 * ten(11, 30), 3], u: "Fr.", t: (a) => `📈 An der Börse hat sich das Geld verdreifacht. Jetzt sind es ${a} Fr. Wie viel Geld war es am Anfang?`, why: "Am Anfang war es nur ein Drittel davon: durch 3 dividieren!" },
      { n: () => [2 * int(22, 48), 2], u: "Jahre", t: (a) => `👴 Der Grossvater ist ${a} Jahre alt. Er ist doppelt so alt wie seine Tochter. Wie alt ist die Tochter?`, why: "Die Tochter ist halb so alt: durch 2 dividieren!" },
    ],
  };

  function make() {
    const fields = {}, tasks = [];
    let fid = 0;
    const F = (ans, skill, extra = {}) => { const id = "f" + ++fid; fields[id] = Object.assign({ ans, skill, kind: "num", show: String(ans) }, extra); return { f: id }; };
    const C = (ans, skill, options, extra) => F(ans, skill, Object.assign({ kind: "choice", options }, extra));
    const task = (pts, level, title, blocks, steps) => tasks.push({ n: tasks.length + 1, pts, level, title, blocks, steps });

    // 1. Beschriften
    {
      const blocks = [], steps = [];
      shuffle(KEYS).forEach((k) => {
        const o = OPS[k], [a, b] = NUM[k]();
        blocks.push({ kind: "lines", items: [["Rechenart:", C(o.name, "art", NAMES, { wide: 1 })]] });
        blocks.push({ kind: "table", cls: "terms", head: [String(a), o.sign, String(b), "=", String(o.f(a, b))],
          rows: [[C(o.terms[0], "b:" + o.terms[0], TERMS, { wide: 1 }), "", C(o.terms[1], "b:" + o.terms[1], TERMS, { wide: 1 }), "", C(o.terms[2], "b:" + o.terms[2], TERMS, { wide: 1 })]] });
        steps.push(`${o.name}: ${o.terms[0]} ${o.word} ${o.terms[1]} gleich ${o.terms[2]}`);
      });
      task(8, "G", "Wie heisst die Rechenart, und wie heissen die Zahlen in der Rechnung? Wähle den richtigen Fachbegriff.", blocks, steps);
    }

    // 2. Begriff → Zahl
    {
      const steps = [];
      const items = shuffle(KEYS).map((k) => {
        const [a, b] = NUM[k](), o = OPS[k], v = [a, b, o.f(a, b)];
        const two = o.terms[0] === o.terms[1], i = two ? 2 : R([0, 1, 2]);
        steps.push(`${eq(k, a, b)}: ${two ? `${a} und ${b} sind die ${k === "add" ? "Summanden" : "Faktoren"}, ${v[2]} ist ${k === "add" ? "die Summe" : "das Produkt"}.` : `${a} ist der ${o.terms[0]}, ${b} der ${o.terms[1]} und ${v[2]} ${k === "sub" ? "die Differenz" : "der Quotient"}.`}`);
        const art = { Summe: "Die", Differenz: "Die", Produkt: "Das" }[o.terms[i]] || "Der";
        return [`${eq(k, a, b)}. ${art} ${o.terms[i]} ist`, F(v[i], "b:" + o.terms[i])];
      });
      task(4, "G", "Welche Zahl ist gemeint?", [{ kind: "lines", items }], steps);
    }

    // 3. Merkregeln
    {
      const pick = shuffle(RULE_PAIRS.map((g) => RULES[R(g)]));
      task(3, "G", "Richtig oder falsch?", [{ kind: "lines", items: pick.map(([s, ok]) => [s, C(ok ? "richtig" : "falsch", "regel", ["richtig", "falsch"])]) }],
        pick.map(([s, ok, x]) => `«${s}» ${ok ? "Richtig" : "Falsch"}: ${x}`));
    }

    // 4. Wörter → Rechenart
    {
      const all = shuffle(KEYS.flatMap((k) => WORDS[k].map((w) => [w, OPS[k].name])));
      task(5, "G", "Zu welcher Rechenart gehört das Wort?", [{ kind: "lines", cls: "two", items: all.map(([w, n]) => [`«${w}»`, C(n, "wort", NAMES, { wide: 1 })]) }],
        KEYS.map((k) => `${OPS[k].name} (${OPS[k].word}): ${WORDS[k].join(", ")}`));
    }

    // 5. Rechnen mit Fachbegriffen
    {
      const T = {
        add: [(a, b) => `Die Summanden sind ${a} und ${b}. Wie gross ist die Summe?`, (a, b) => `Berechne die Summe von ${a} und ${b}.`],
        sub: [(a, b) => `Der Minuend ist ${a}, der Subtrahend ist ${b}. Wie gross ist die Differenz?`, (a, b) => `Der Subtrahend ist ${b}, der Minuend ist ${a}. Wie gross ist die Differenz?`],
        mul: [(a, b) => `Die Faktoren sind ${a} und ${b}. Wie gross ist das Produkt?`, (a, b) => `Berechne das Produkt von ${a} und ${b}.`],
        div: [(a, b) => `Der Dividend ist ${a}, der Divisor ist ${b}. Wie gross ist der Quotient?`, (a, b) => `Der Divisor ist ${b}, der Dividend ist ${a}. Wie gross ist der Quotient?`],
      };
      const steps = [];
      const items = shuffle(KEYS).map((k) => { const [a, b] = NUM[k](); steps.push(`${OPS[k].terms[2]}: ${eq(k, a, b)}`); return [R(T[k])(a, b), F(OPS[k].f(a, b), "fach")]; });
      task(4, "G", "Rechne aus.", [{ kind: "lines", items }], steps);
    }

    // 6. Rechenwörter ausrechnen
    {
      const steps = [];
      const list = shuffle([["add", 1], ["sub", 1], ["mul", 2], ["div", 2]].flatMap(([k, n]) => shuffle(PHRASES[k]).slice(0, n).map((p) => [k, p()])));
      const items = list.map(([k, [s, a, b]]) => { steps.push(`${s} → ${eq(k, a, b)}`); return [s, F(OPS[k].f(a, b), "verb")]; });
      task(6, "G", "Was musst du rechnen? Schreibe das Ergebnis auf.", [{ kind: "lines", items }], steps);
    }

    // 7. Textaufgaben mit Fachbegriff fürs Ergebnis
    const story = (k, s, skill, blocks, steps, withTerm) => {
      const [a, b] = s.n(), o = OPS[k], c = o.f(a, b);
      const A = F(a, skill), O = C(o.sign, skill, SIGNS, { op: 1 }), B = F(b, skill), X = F(c, skill);
      if (k === "add" || k === "mul") { fields[A.f].swap = B.f; fields[B.f].swap = A.f; }
      blocks.push({ kind: "text", text: s.t(a, b) });
      blocks.push({ kind: "lines", cls: "calc", items: [[A, O, B, "=", X, s.u]].concat(withTerm ? [["Das Ergebnis dieser Rechenart heisst", C(o.terms[2], "b:" + o.terms[2], RESULTS, { wide: 1 })]] : []) });
      steps.push(`${eq(k, a, b)} ${s.u}. ${s.why || `${o.name}, das Ergebnis heisst ${o.terms[2]}.`}`);
    };
    {
      const blocks = [], steps = [];
      shuffle(KEYS).forEach((k) => story(k, R(STORIES[k]), "text", blocks, steps, true));
      task(10, "G", "Lies die Geschichte und schreibe sie als Rechnung auf. Wähle das Rechenzeichen und rechne aus.", blocks, steps);
    }

    // 8. Rückwärts
    {
      const T = {
        add: (a, b, c) => [`Die Summe ist ${c}, ein Summand ist ${a}. Der andere Summand ist`, b, `${c} − ${a} = ${b}`],
        sub: (a, b, c) => R([[`Der Subtrahend ist ${b}, die Differenz ist ${c}. Der Minuend ist`, a, `${c} + ${b} = ${a}`], [`Der Minuend ist ${a}, die Differenz ist ${c}. Der Subtrahend ist`, b, `${a} − ${c} = ${b}`]]),
        mul: (a, b, c) => [`Das Produkt ist ${c}, ein Faktor ist ${a}. Der andere Faktor ist`, b, `${c} : ${a} = ${b}`],
        div: (a, b, c) => R([[`Der Divisor ist ${b}, der Quotient ist ${c}. Der Dividend ist`, a, `${c} · ${b} = ${a}`], [`Der Dividend ist ${a}, der Quotient ist ${c}. Der Divisor ist`, b, `${a} : ${c} = ${b}`]]),
      };
      const steps = [];
      const items = shuffle(KEYS).map((k) => { const [a, b] = NUM[k](), [s, ans, x] = T[k](a, b, OPS[k].f(a, b)); steps.push(`${x} (Probe: ${eq(k, a, b)})`); return [s, F(ans, "zurueck")]; });
      task(4, "E", "Welche Zahl fehlt?", [{ kind: "lines", items }], steps);
    }

    // 9. Textaufgaben mit Falle
    {
      const blocks = [], steps = [];
      shuffle(KEYS).slice(0, 3).forEach((k) => story(k, R(TRICKY[k]), "falle", blocks, steps, false));
      task(6, "E", "Achtung, Falle! Ein Wort im Text führt dich vielleicht in die Irre. Überlege genau, was gesucht ist, und schreibe die Rechnung auf.", blocks, steps);
    }

    return { tasks, fields, max: tasks.reduce((a, t) => a + t.pts, 0) };
  }

  const SKILLS = Object.assign({
    art: "Rechenarten erkennen", regel: "Merkregeln", wort: "Rechenwörter zuordnen (z. B. vermehren, abziehen)", fach: "Rechnen mit Fachbegriffen",
    verb: "Rechenwörter ausrechnen (z. B. verdoppeln, halbieren)", zurueck: "fehlende Zahl rückwärts finden", text: "Geschichten in Rechnungen umwandeln", falle: "Geschichten mit Falle",
  }, Object.fromEntries(TERMS.map((x) => ["b:" + x, `Begriff «${x}»`])));

  window.RECHENARTEN = { make, SKILLS, OPS, WORDS, STORIES, TRICKY };
})();
