/*
 * Musik: Notenlehre-Test (Prüfungsvorbereitung, Lernziele Notenlehre S. 6–29).
 * Deckt genau die 11 Lernziele ab. Jede Runde wird neu gemischt/erzeugt.
 * Fragetypen: choice (Antwort wählen), place (Note ins Notensystem setzen), bars (Taktstriche setzen).
 * Nur Deutsch (wie die Prüfung in der Schule).
 */
(function () {
  "use strict";
  const INK = "#1b1b3a";
  const FONT = `'Noto Music','Segoe UI Symbol','Apple Symbols','Noto Sans Symbols 2',serif`;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const GOALS = [
    { n: 1, p: "S. 6", t: "Ich weiss, warum wir Noten brauchen." },
    { n: 2, p: "S. 8", t: "Ich weiss, welche zwei Aufgaben die Noten haben." },
    { n: 3, p: "S. 8", t: "Ich weiss, wie Notenlinien und Zwischenräume nummeriert werden." },
    { n: 4, p: "S. 9", t: "Ich kenne die Tondauer (Notenwert)." },
    { n: 5, p: "S. 10", t: "Ich kann einen Notenschlüssel zeichnen." },
    { n: 6, p: "S. 10, 12, 19, 26", t: "Ich kenne die Noten g, h und das hohe und tiefe e und kann sie zeichnen." },
    { n: 7, p: "S. 14", t: "Ich weiss, wann der Notenhals nach unten und nach oben zeigt." },
    { n: 8, p: "S. 16", t: "Ich weiss, was eine Taktangabe ist und wie viele Schläge in einen Takt gehören." },
    { n: 9, p: "S. 16", t: "Ich kann Taktstriche mit Hilfe der Taktangabe einzeichnen." },
    { n: 10, p: "S. 17", t: "Ich kann eine Viertelpause zeichnen." },
    { n: 11, p: "S. 26", t: "Ich weiss, wie eine halbe Note aussieht." },
  ];

  // ---------- Notensystem (grösser als im Quiz, damit man gut tippen kann) ----------
  // Schritt s: 0 = 1. Linie (tiefes e), 1 = 1. Zwischenraum, 2 = 2. Linie (g) … 8 = 5. Linie
  const Y0 = 110, ST = 8, NX = 190;
  const yOf = (s) => Y0 - s * ST;
  function noteSvg(x, s, o = {}) {
    const y = yOf(s), col = o.color || INK, open = o.open;
    let out = "";
    if (s <= -2) for (let l = -2; l >= s; l -= 2) out += `<line x1="${x - 18}" y1="${yOf(l)}" x2="${x + 18}" y2="${yOf(l)}" stroke="${INK}" stroke-width="2"/>`;
    if (s >= 10) for (let l = 10; l <= s; l += 2) out += `<line x1="${x - 18}" y1="${yOf(l)}" x2="${x + 18}" y2="${yOf(l)}" stroke="${INK}" stroke-width="2"/>`;
    out += `<ellipse cx="${x}" cy="${y}" rx="10.5" ry="7.5" transform="rotate(-20 ${x} ${y})" fill="${open ? "#fff" : col}" stroke="${col}" stroke-width="2.6" ${o.ghost ? 'opacity="0.55"' : ""}/>`;
    const st = o.stem === undefined ? (s < 4 ? "ur" : "dl") : o.stem;
    if (st) {
      const up = st[0] === "u", right = st[1] === "r", sx = x + (right ? 9.5 : -9.5);
      out += `<line x1="${sx}" y1="${y + (up ? -2 : 2)}" x2="${sx}" y2="${up ? y - 50 : y + 50}" stroke="${col}" stroke-width="2.6"/>`;
    }
    return out;
  }
  /** opts: notes [{s, color, ghost, stem, open}], hl {s, color}, hit (Tippflächen), width, clef (Zeichen), time [a,b] */
  function staff(opts = {}) {
    const W = opts.width || 300;
    let out = "";
    if (opts.hl) {
      const s = opts.hl.s, c = opts.hl.color || "#ff4d6d";
      out += s % 2 === 0 ? `<line x1="8" y1="${yOf(s)}" x2="${W - 8}" y2="${yOf(s)}" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`
        : `<rect x="8" y="${yOf(s + 1)}" width="${W - 16}" height="${2 * ST}" fill="${c}" opacity="0.45"/>`;
    }
    for (let l = 0; l <= 8; l += 2) out += `<line x1="8" y1="${yOf(l)}" x2="${W - 8}" y2="${yOf(l)}" stroke="${INK}" stroke-width="1.8"/>`;
    if (opts.clef !== false) out += `<text x="12" y="${Y0 + 15}" font-size="100" font-family="${FONT}" fill="${INK}">${opts.clef || "𝄞"}</text>`;
    if (opts.time) out += `<text x="80" y="${yOf(6) + 3}" font-size="30" font-weight="900" font-family="serif" fill="${INK}">${opts.time[0]}</text><text x="80" y="${yOf(2) + 3}" font-size="30" font-weight="900" font-family="serif" fill="${INK}">${opts.time[1]}</text>`;
    (opts.notes || []).forEach((n) => (out += noteSvg(n.x || NX, n.s, n)));
    if (opts.hit) for (let s = -1; s <= 9; s++) out += `<rect class="hit" data-s="${s}" x="70" y="${yOf(s) - ST / 2}" width="${W - 80}" height="${ST}" fill="transparent"/>`;
    return `<svg class="staff big-staff ${opts.hit ? "tap" : ""}" viewBox="0 0 ${W} 140" xmlns="http://www.w3.org/2000/svg" role="img">${out}</svg>`;
  }
  /** Kleines Notensystem nur mit Zeichen (für Schlüssel-Auswahl) */
  const glyphBox = (g, size = 70, dy = 15) => `<svg class="staff mini" viewBox="0 0 110 140" xmlns="http://www.w3.org/2000/svg">${[0, 2, 4, 6, 8].map((l) => `<line x1="4" y1="${yOf(l)}" x2="106" y2="${yOf(l)}" stroke="${INK}" stroke-width="1.8"/>`).join("")}<text x="${g === "𝄞" ? 18 : 30}" y="${Y0 + dy}" font-size="${size}" font-family="${FONT}" fill="${INK}">${g}</text></svg>`;

  // Pausen und Notenwerte als kleine Bilder
  const QREST = (col = INK) => `<path d="M30 10 L42 26 L33 37 L44 52 C33 47 27 54 36 64" stroke="${col}" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
  const lines5 = [20, 30, 40, 50, 60].map((y) => `<line x1="6" y1="${y}" x2="74" y2="${y}" stroke="${INK}" stroke-width="1.4"/>`).join("");
  const sym = (kind) => {
    let s = "";
    if (kind === "qr") s = lines5 + `<g transform="translate(4 5) scale(0.8)">${QREST()}</g>`;
    else if (kind === "hr") s = lines5 + `<rect x="28" y="33" width="24" height="7" fill="${INK}"/>`;
    else if (kind === "wr") s = lines5 + `<rect x="28" y="30" width="24" height="7" fill="${INK}"/>`;
    else return window.Notation.valueSvg(kind);
    return `<svg class="note-value" viewBox="0 0 80 90" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  };

  // ---------- Taktstriche ----------
  const LEN = { w: 4, h: 2, q: 1, r: 1 };
  function tokSvg(k) {
    const x = 22, y = 58;
    let s;
    if (k === "r") s = `<g transform="translate(-6 8)">${QREST()}</g>`;
    else {
      s = `<ellipse cx="${x}" cy="${y}" rx="9" ry="6.5" transform="rotate(-20 ${x} ${y})" fill="${k === "q" ? INK : "#fff"}" stroke="${INK}" stroke-width="2.4"/>`;
      if (k !== "w") s += `<line x1="${x + 8}" y1="${y - 2}" x2="${x + 8}" y2="${y - 46}" stroke="${INK}" stroke-width="2.4"/>`;
    }
    return `<svg class="tok" viewBox="0 0 44 80" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  }
  /** Taktstrich-Aufgabe als HTML. bars: gesetzte Lücken; check: {correct:[…]} für die Korrekturansicht */
  function barsHtml(q, bars, mode) {
    const set = new Set(bars || []), cor = new Set(q.gaps);
    let h = `<div class="bars-row"><div class="bars-time"><b>${q.time[0]}</b><b>${q.time[1]}</b></div>`;
    q.tokens.forEach((k, i) => {
      h += tokSvg(k);
      if (i < q.tokens.length - 1) {
        let cls = set.has(i) ? "on" : "";
        if (mode === "check") cls = cor.has(i) ? (set.has(i) ? "on ok" : "on miss") : set.has(i) ? "on bad" : "";
        h += `<button class="gap ${cls}" data-g="${i}" ${mode === "check" ? "disabled" : ""} aria-label="Taktstrich"></button>`;
      }
    });
    return h + `<span class="end-bar"></span></div>`;
  }
  function makeBars() {
    for (;;) {
      const B = pick([2, 3, 4, 4]), M = B === 2 ? 4 : 3, tokens = [];
      for (let m = 0; m < M; m++) {
        let rem = B;
        while (rem > 0) {
          const c = [];
          if (B === 4 && rem === 4) c.push("w");
          if (rem >= 2) c.push("h", "h");
          c.push("q", "q", "q", "r");
          const k = pick(c);
          tokens.push(k); rem -= LEN[k];
        }
      }
      const gaps = []; let sum = 0;
      tokens.slice(0, -1).forEach((k, i) => { sum += LEN[k]; if (sum % B === 0) gaps.push(i); });
      if (tokens.length < M + 3 || !tokens.includes("h") || tokens.length > 11) continue;
      return { time: [B, 4], tokens, gaps };
    }
  }

  // ---------- Fragen ----------
  /** Auswahlfrage: opts[0] ist richtig, wird gemischt. Optionen: Text oder {h: html} */
  function choice(lz, q, opts, x, fig = "") {
    const order = shuffle(opts.map((_, i) => i));
    return { lz, kind: "choice", q, fig, opts: order.map((i) => opts[i]), answer: order.indexOf(0), x };
  }
  const lineLabel = (s) => (s % 2 === 0 ? `${s / 2 + 1}. Linie` : `${(s + 1) / 2}. Zwischenraum`);
  const NOTES = [
    { name: "g", s: 2, x: "Das g liegt auf der 2. Linie. Genau um diese Linie dreht sich die Schnecke des Violinschlüssels (G-Schlüssel)." },
    { name: "h", s: 4, x: "Das h liegt auf der 3. Linie, der Mittellinie." },
    { name: "tiefe e", s: 0, x: "Das tiefe e liegt auf der 1. Linie, der untersten." },
    { name: "hohe e", s: 7, x: "Das hohe e liegt im 4. Zwischenraum, dem obersten. Tipp: Die zwei e liegen 7 Stufen auseinander, eines auf einer Linie, das andere in einem Zwischenraum." },
  ];

  function make() {
    const Q = [];
    // 1 – warum Noten
    Q.push(pick([
      choice(1, "Warum brauchen wir Noten?", ["Damit man Musik aufschreiben kann und andere sie genau so nachspielen oder nachsingen können.", "Damit die Musik lauter klingt.", "Weil man ohne Noten kein Instrument halten kann.", "Damit man ein Lied nicht mehr üben muss."],
        "Noten halten Musik fest. So geht sie nicht vergessen und andere können sie spielen, auch wenn sie das Stück nie gehört haben."),
      choice(1, "Eine Melodie ist nur in deinem Kopf. Wobei helfen dir Noten?", ["Ich kann die Melodie aufschreiben, behalten und an andere weitergeben.", "Die Melodie wird automatisch schöner.", "Die Melodie wird schneller.", "Ich muss die Melodie dann nie mehr hören."],
        "Mit Noten wird Musik aufgeschrieben, wie Wörter mit Buchstaben. So kann man sie behalten und weitergeben."),
    ]));
    // 2 – zwei Aufgaben
    shuffle([
      choice(2, "Welche zwei Aufgaben haben die Noten?", ["Sie zeigen, wie hoch und wie lang ein Ton ist.", "Sie zeigen, wie laut und wie schnell ein Ton ist.", "Sie zeigen, welches Instrument spielt und wer singt.", "Sie zeigen, wie hoch und wie laut ein Ton ist."],
        "Eine Note zeigt die Tonhöhe (wo sie im Notensystem steht) und die Tondauer (wie sie aussieht)."),
      choice(2, "Woran erkennst du, wie HOCH ein Ton ist?", ["Daran, wo die Note im Notensystem steht.", "Daran, ob der Notenkopf schwarz oder weiss ist.", "Am Notenhals.", "An der Taktangabe."],
        "Je höher die Note im Notensystem steht, desto höher klingt der Ton. Das ist die Tonhöhe."),
      choice(2, "Woran erkennst du, wie LANG ein Ton ist?", ["Am Aussehen der Note: Notenkopf leer oder schwarz, mit oder ohne Hals.", "Daran, auf welcher Linie die Note steht.", "Am Notenschlüssel.", "Gar nicht, das muss man raten."],
        "Die Tondauer (Notenwert) sieht man an der Form: ganze Note leer ohne Hals, halbe Note leer mit Hals, Viertelnote schwarz mit Hals."),
    ]).slice(0, 2).forEach((q) => Q.push(q));
    // 3 – Linien und Zwischenräume
    Q.push(choice(3, "Wie werden die Notenlinien und Zwischenräume gezählt?", ["Von unten nach oben: 5 Linien und 4 Zwischenräume.", "Von oben nach unten: 5 Linien und 4 Zwischenräume.", "Von unten nach oben: 4 Linien und 5 Zwischenräume.", "Von oben nach unten: 5 Linien und 6 Zwischenräume."],
      "Man zählt immer von unten nach oben. Die unterste Linie ist die 1. Linie. Es gibt 5 Linien und dazwischen 4 Zwischenräume."));
    {
      const s = pick([0, 1, 2, 3, 5, 6, 7, 8]);
      // Ablenker: von oben gezählt (häufigster Fehler) und Nachbarn, nur gültige Stellen 0–8
      const wrong = [8 - s, s + 2, s - 2, s + 1, s - 1, s + 3, s - 3].filter((x) => x >= 0 && x <= 8 && x !== s)
        .map(lineLabel).filter((l, i, a) => a.indexOf(l) === i);
      Q.push(choice(3, "Was ist rot markiert?", [lineLabel(s), ...wrong.slice(0, 3)], `Von unten gezählt ist das der/die ${lineLabel(s)}.`, staff({ hl: { s }, clef: false })));
    }
    // 4 – Tondauer
    {
      const v = pick([["w", "Ganze Note", 4], ["h", "Halbe Note", 2], ["q", "Viertelnote", 1]]);
      const lab = (n, b) => `${n}: ${b} ${b === 1 ? "Schlag" : "Schläge"}`;
      const all = [["Ganze Note", 4], ["Halbe Note", 2], ["Viertelnote", 1], ["Halbe Note", 1], ["Viertelnote", 2], ["Ganze Note", 2]].map((o) => lab(...o));
      Q.push(choice(4, "Wie heisst diese Note und wie viele Schläge dauert sie?", [lab(v[1], v[2]), ...shuffle(all.filter((o) => o !== lab(v[1], v[2]))).slice(0, 3)],
        "Ganze Note = 4 Schläge (leer, ohne Hals). Halbe Note = 2 Schläge (leer, mit Hals). Viertelnote = 1 Schlag (schwarz, mit Hals).", sym(v[0])));
    }
    Q.push(pick([
      choice(4, "Wie viele Viertelnoten dauern so lange wie eine ganze Note?", ["4", "2", "3", "8"], "Eine ganze Note dauert 4 Schläge, eine Viertelnote 1 Schlag. Also 4 Viertel."),
      choice(4, "Wie viele Viertelnoten dauern so lange wie eine halbe Note?", ["2", "1", "3", "4"], "Eine halbe Note dauert 2 Schläge, also so lange wie 2 Viertelnoten."),
      choice(4, "Wie viele halbe Noten dauern so lange wie eine ganze Note?", ["2", "4", "1", "3"], "Eine ganze Note (4 Schläge) = 2 halbe Noten (je 2 Schläge)."),
    ]));
    // 5 – Notenschlüssel
    Q.push(choice(5, "Welches Zeichen ist der Violinschlüssel?", [{ h: glyphBox("𝄞", 100) }, { h: glyphBox("𝄢", 62, -28) }, { h: glyphBox("♯", 48, -26) }, { h: glyphBox("♭", 52, -22) }],
      "Der Violinschlüssel (G-Schlüssel) steht ganz am Anfang der Notenzeile. Seine Schnecke dreht sich um die 2. Linie."));
    Q.push(pick([
      choice(5, "Der Violinschlüssel heisst auch G-Schlüssel. Um welche Linie dreht sich seine Schnecke?", ["Um die 2. Linie, dort steht das g.", "Um die 1. Linie, dort steht das g.", "Um die 3. Linie, dort steht das h.", "Um die 5. Linie, ganz oben."],
        "Die Schnecke des Violinschlüssels kringelt sich um die 2. Linie. Darum heisst er G-Schlüssel: Er zeigt, wo das g steht."),
      choice(5, "Wo zeichnest du den Notenschlüssel hin?", ["Ganz am Anfang der Notenzeile.", "Am Ende der Notenzeile.", "Nach jedem Taktstrich.", "Über die erste Note."],
        "Der Notenschlüssel steht immer ganz vorne in jeder Notenzeile, noch vor der Taktangabe."),
    ]));
    // 6 – g, h, hohes und tiefes e
    {
      const n = pick(NOTES);
      Q.push(choice(6, "Wie heisst diese Note?", [n.name, ...NOTES.map((m) => m.name).filter((m) => m !== n.name)], n.x, staff({ notes: [{ s: n.s }] })));
    }
    shuffle(NOTES).forEach((n) => Q.push({ lz: 6, kind: "place", q: `Zeichne die Note: Wo steht das ${n.name}?`, s: n.s, x: n.x }));
    // 7 – Notenhals
    {
      const low = Math.random() < 0.5, s = low ? pick([0, 1, 2, 3]) : pick([5, 6, 7]);
      const good = low ? "ur" : "dl", bads = ["ur", "ul", "dr", "dl"].filter((x) => x !== good);
      const pic = (st) => ({ h: staff({ notes: [{ s, stem: st, x: 150 }], width: 220, clef: "𝄞" }) });
      Q.push(choice(7, `Welche Note ist richtig gezeichnet? (Die Note steht ${low ? "unter" : "über"} der Mittellinie.)`, [pic(good), ...bads.map(pic)],
        "Unter der Mittellinie (3. Linie) zeigt der Hals nach oben und steht rechts am Notenkopf. Ab der Mittellinie zeigt er nach unten und steht links am Notenkopf."));
    }
    Q.push(pick([
      choice(7, "Wann zeigt der Notenhals nach oben?", ["Wenn die Note unter der 3. Linie (Mittellinie) steht.", "Wenn die Note über der 3. Linie steht.", "Immer bei halben Noten.", "Wenn das Lied fröhlich ist."],
        "Tiefe Noten (unter der Mittellinie): Hals nach oben, rechts. Hohe Noten (über der Mittellinie): Hals nach unten, links. Auf der Mittellinie zeigt er meistens nach unten."),
      choice(7, "Der Notenhals zeigt nach unten. Auf welcher Seite des Notenkopfs steht er?", ["Links", "Rechts", "In der Mitte", "Das ist egal"],
        "Hals nach oben: rechts am Notenkopf. Hals nach unten: links am Notenkopf."),
    ]));
    // 8 – Taktangabe
    {
      const B = pick([2, 3, 4]);
      Q.push(choice(8, `Die Taktangabe ist ${B}/4. Wie viele Viertelschläge gehören in einen Takt?`, [String(B), ...shuffle([1, 2, 3, 4, 6, 8].filter((x) => x !== B)).slice(0, 3).map(String)],
        `Die obere Zahl sagt, wie viele Schläge in einen Takt gehören: ${B}. Die untere Zahl 4 sagt, dass ein Schlag eine Viertelnote ist.`,
        `<div class="bars-time big"><b>${B}</b><b>4</b></div>`));
    }
    Q.push(pick([
      choice(8, "Was sagt die OBERE Zahl der Taktangabe?", ["Wie viele Schläge in einen Takt gehören.", "Wie schnell man spielt.", "Wie viele Takte das Lied hat.", "Wie laut man spielt."], "Oben: Anzahl Schläge pro Takt. Unten: welcher Notenwert ein Schlag ist (4 = Viertel)."),
      choice(8, "Welche Noten füllen einen 4/4-Takt genau?", ["1 halbe Note und 2 Viertelnoten", "2 halbe Noten und 1 Viertelnote", "3 Viertelnoten", "1 ganze Note und 1 Viertelnote"], "Im 4/4-Takt braucht es 4 Schläge: halbe Note (2) + Viertel (1) + Viertel (1) = 4."),
      choice(8, "Welche Noten füllen einen 3/4-Takt genau?", ["1 halbe Note und 1 Viertelnote", "2 halbe Noten", "1 ganze Note", "2 Viertelnoten"], "Im 3/4-Takt braucht es 3 Schläge: halbe Note (2) + Viertelnote (1) = 3."),
    ]));
    // 9 – Taktstriche einzeichnen (2 Aufgaben)
    for (let k = 0; k < 2; k++) Q.push({ lz: 9, kind: "bars", q: "Setze die Taktstriche: Tippe in die Lücke, wo ein Takt fertig ist.", ...makeBars(),
      x: "Zähle die Schläge: ganze Note 4, halbe Note 2, Viertelnote und Viertelpause je 1. Sobald die Zahl oben in der Taktangabe erreicht ist, kommt ein Taktstrich. Am Schluss steht der Schlussstrich." });
    // 10 – Viertelpause
    Q.push(choice(10, "Welches Zeichen ist eine Viertelpause?", [{ h: sym("qr") }, { h: sym("hr") }, { h: sym("wr") }, { h: sym("q") }],
      "Die Viertelpause sieht aus wie ein kleiner Blitz mit einem Häkchen unten. Die ganze Pause hängt an der 4. Linie, die halbe Pause sitzt auf der 3. Linie."));
    Q.push(choice(10, "Wie lange dauert eine Viertelpause?", ["1 Schlag, gleich lang wie eine Viertelnote", "2 Schläge", "4 Schläge", "Einen halben Schlag"], "Eine Viertelpause ist 1 Schlag Stille, genau so lang wie eine Viertelnote."));
    // 11 – halbe Note
    Q.push(choice(11, "Welches ist eine halbe Note?", [{ h: sym("h") }, { h: sym("q") }, { h: sym("w") }, { h: sym("hr") }],
      "Die halbe Note hat einen leeren (weissen) Notenkopf mit Hals. Ohne Hals wäre es eine ganze Note, schwarz ausgemalt eine Viertelnote."));
    Q.push(choice(11, "Wie sieht eine halbe Note aus?", ["Leerer (weisser) Notenkopf mit Hals", "Schwarzer Notenkopf mit Hals", "Leerer Notenkopf ohne Hals", "Schwarzer Notenkopf mit Fähnchen"],
      "Halbe Note: leerer Kopf + Hals, 2 Schläge. Viertelnote: schwarzer Kopf + Hals. Ganze Note: leerer Kopf ohne Hals."));
    return { qs: Q, max: Q.length };
  }

  function check(q, a) {
    if (a == null) return false;
    if (q.kind === "bars") { const s = new Set(a); return s.size === q.gaps.length && q.gaps.every((g) => s.has(g)); }
    if (q.kind === "place") return a === q.s;
    return a === q.answer;
  }

  window.MUSIK_TEST = { GOALS, make, check, staff, barsHtml, lineLabel };
})();
