/*
 * Mathe-Tests mit Rechenschritten im Schema der Schulblätter (Matheplan 5.5.1 bis 5.5.3):
 *   make()      «Halbschriftlich und schriftlich rechnen», alle vier Rechenarten
 *   make("md")  «Mal und geteilt»: nur Multiplikation und Division, dazwischen Fachbegriffe
 * Gleicher Aufbau wie data/rechenarten.js.
 *
 * Block «digits» = Häuschenblatt: cols (CSS-Spalten), rows (Zellen: null, Text oder Feld), cls (Klasse pro Zeile).
 * Felder mit d: 1 sind einzelne Ziffern; nx = nächstes Feld beim Tippen; small = Übertrag;
 * opt = darf leer bleiben (zählt dann nicht); calc = Rechnung fürs Fehlerprotokoll.
 */
(function () {
  "use strict";
  const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmt = (n) => (n >= 10000 ? String(n).replace(/\B(?=(\d{3})+$)/g, "'") : String(n));
  const until = (f, ok) => { let x; do x = f(); while (!ok(...x)); return x; };
  const PLACE = ["Einer", "Zehner", "Hunderter", "Tausender", "Zehntausender", "Hunderttausender"];
  /** Ziffer an der Stelle i (0 = Einer) */
  const dig = (n, i) => Math.floor(n / 10 ** i) % 10;
  const len = (n) => String(n).length;
  /** Stellenwerte, grösste zuerst: 163 → [100, 60, 3] */
  const parts = (n) => [...String(n)].map((d, i, a) => d * 10 ** (a.length - 1 - i)).filter(Boolean);

  // ---------- Rechnen wie auf dem Blatt ----------
  /** Überträge in jede Spalte beim Addieren */
  const addCarries = (a, b) => { const c = [0]; for (let i = 0; i < Math.max(len(a), len(b)); i++) c.push(dig(a, i) + dig(b, i) + c[i] > 9 ? 1 : 0); return c; };
  /** Überträge beim Subtrahieren durch Ergänzen */
  const subCarries = (a, b) => { const c = [0]; for (let i = 0; i < len(a); i++) c.push(dig(b, i) + c[i] > dig(a, i) ? 1 : 0); return c; };
  /** Behaltene Zahlen bei einstelliger Multiplikation */
  const mulCarries = (f, n) => { const c = [0]; for (let i = 0; i < len(n); i++) c.push(Math.floor((f * dig(n, i) + c[i]) / 10)); return c; };
  /** Schritte der schriftlichen Division: { e: Spalte, part, q, prod, rest } */
  const divSteps = (a, b) => {
    const s = String(a), out = [];
    let part = 0, started = false;
    for (let e = 0; e < s.length; e++) {
      part = part * 10 + Number(s[e]);
      if (!started && part < b) continue;
      started = true;
      const q = Math.floor(part / b);
      out.push({ e, part, q, prod: q * b, rest: part - q * b });
      part -= q * b;
    }
    return out;
  };
  const sum = (a) => a.reduce((x, y) => x + y, 0);

  function make(mode) {
    const md = mode === "md";
    /** welche Aufgaben in welchem Test vorkommen */
    const on = (k) => (md ? ["terms", "hMul", "sMul1", "sMul2", "calcTerms", "hDiv", "sDiv1", "sDiv2", "probe", "story"] : ["hAdd", "hSub", "sAdd", "sSub", "hMul", "sMul1", "sMul2", "hDiv", "sDiv1", "sDiv2"]).includes(k);
    const R = (a) => a[Math.floor(Math.random() * a.length)];
    const fields = {}, tasks = [];
    let fid = 0;
    const F = (ans, skill, extra = {}) => { const id = "f" + ++fid; fields[id] = Object.assign({ ans, skill, kind: "num", show: typeof ans === "number" ? fmt(ans) : String(ans) }, extra); return { f: id }; };
    const task = (pts, level, title, blocks, steps) => tasks.push({ n: tasks.length + 1, pts, level, title, blocks, steps });
    const swap = (A, B) => { fields[A.f].swap = B.f; fields[B.f].swap = A.f; };

    /** Zeile mit fester Breite w, rechtsbündig um «off» nach links geschoben; cells: Text oder Feld */
    const line = (w, cells, off = 0) => { const r = Array(w).fill(null); cells.forEach((c, i) => { r[w - off - cells.length + i] = c; }); return r; };
    const given = (n) => [...String(n)];
    /** Ziffernfelder einer Zahl; rtl: beim Tippen von rechts nach links weiterspringen */
    const digits = (n, skill, calc, rtl) => {
      const cs = given(n).map((d) => F(Number(d), skill, { d: 1, calc }));
      const order = rtl ? cs.slice().reverse() : cs;
      order.forEach((c, i) => { if (order[i + 1]) fields[c.f].nx = order[i + 1].f; });
      return cs;
    };
    /** Übertragszeile: Felder in den Spalten from…to (0 = Einer) */
    const carryRow = (w, c, from, to, calc) => { const r = Array(w).fill(null); for (let i = from; i <= to; i++) r[w - 1 - i] = F(c[i] || 0, "ueber", { d: 1, small: 1, calc, opt: c[i] ? 0 : 1 }); return r; };
    const grid = (w, rows, cls) => ({ kind: "digits", cols: `repeat(${w}, var(--c))`, rows, cls });
    const sign = (r, s) => { r[0] = s; return r; };
    const MD_TERMS = ["Faktor", "Produkt", "Dividend", "Divisor", "Quotient"];
    const choice = (ans, skill, options, extra) => F(ans, skill, Object.assign({ kind: "choice", options, wide: 1 }, extra));
    /** Nur im Test «Mal und geteilt»: Wie heisst eine der Zahlen in dieser Rechnung? */
    const termQ = (k, a, b, blocks, steps) => {
      if (!md) return;
      const c = k === "mul" ? a * b : a / b, names = k === "mul" ? ["Faktor", "Faktor", "Produkt"] : ["Dividend", "Divisor", "Quotient"];
      const i = int(0, 2), v = [a, b, c][i];
      blocks.push({ kind: "lines", items: [[`Wie heisst die Zahl ${fmt(v)} in dieser Rechnung?`, choice(names[i], "begriff", MD_TERMS)]] });
      steps.push(`${fmt(v)} ist ${names[i] === "Produkt" ? "das" : "der"} ${names[i]}: ${names.join(", ")}.`);
    };

    // ---------- Schriftlich ----------
    const writtenAdd = (a, b, blocks, steps) => {
      const s = a + b, w = len(s) + 1, calc = `${a} + ${b} = ${s}`, c = addCarries(a, b), n = Math.max(len(a), len(b));
      blocks.push({ kind: "text", text: `${fmt(a)} + ${fmt(b)} =`, cls: "calc-head" });
      blocks.push(grid(w, [line(w, given(a)), sign(line(w, given(b)), "+"), carryRow(w, c, 1, len(s) - 1, calc), line(w, digits(s, "sAdd", calc, true))], ["", "", "carry ln", "res"]));
      steps.push(`${fmt(a)} + ${fmt(b)} = ${fmt(s)}. ` + Array.from({ length: n }, (_, i) => {
        const x = dig(a, i) + dig(b, i) + c[i];
        return `${PLACE[i]}: ${dig(a, i)} + ${dig(b, i)}${c[i] ? " + 1" : ""} = ${x}${x > 9 ? `, schreibe ${x % 10}, behalte 1` : ""}`;
      }).join(" · "));
    };
    const writtenSub = (a, b, blocks, steps) => {
      const s = a - b, w = len(a) + 1, calc = `${a} − ${b} = ${s}`, c = subCarries(a, b);
      blocks.push({ kind: "text", text: `${fmt(a)} − ${fmt(b)} =`, cls: "calc-head" });
      blocks.push(grid(w, [line(w, given(a)), sign(line(w, given(b)), "−"), carryRow(w, c, 1, len(a) - 1, calc), line(w, digits(s, "sSub", calc, true))], ["", "", "carry ln", "res"]));
      steps.push(`${fmt(a)} − ${fmt(b)} = ${fmt(s)}. ` + Array.from({ length: len(a) }, (_, i) => {
        const from = dig(b, i) + c[i], to = dig(a, i) + 10 * c[i + 1];
        return `${PLACE[i]}: ${c[i] ? `${dig(b, i)} + 1 = ${from}, ` : ""}«${from} bis ${to} sind ${to - from}»${c[i + 1] ? ", behalte 1" : ""}`;
      }).join(" · "));
    };
    const mulText = (f, n) => {
      const c = mulCarries(f, n);
      return Array.from({ length: len(n) }, (_, i) => {
        const x = f * dig(n, i) + c[i], last = i === len(n) - 1;
        return `${f} · ${dig(n, i)} = ${f * dig(n, i)}${c[i] ? `, plus ${c[i]} = ${x}` : ""}${x > 9 && !last ? `, schreibe ${x % 10}, behalte ${c[i + 1]}` : ""}`;
      }).join(" · ");
    };
    const writtenMul1 = (f, n, blocks, steps) => {
      const p = f * n, w = len(n) + 2, calc = `${f} · ${n} = ${p}`;
      blocks.push(grid(w, [line(w, [String(f), "·", ...given(n)]), carryRow(w, mulCarries(f, n), 1, len(n) - 1, calc), line(w, digits(p, "sMul", calc, true))], ["", "carry ln", "res"]));
      steps.push(`${f} · ${fmt(n)} = ${fmt(p)}`, mulText(f, n));
    };
    const writtenMul2 = (f, n, blocks, steps) => {
      const p = f * n, e = f % 10, z = Math.floor(f / 10), p1 = e * n, p2 = z * n, w = len(n) + 4, calc = `${f} · ${n} = ${p}`;
      const c = addCarries(p1, p2 * 10);
      blocks.push(grid(w, [
        line(w, [...given(f), "·", ...given(n)]),
        line(w, digits(e ? p1 : "0".repeat(len(n)), "sMul", calc, true)),
        sign(line(w, [...digits(p2, "sMul", calc, true), "•"]), "+"),
        carryRow(w, c, 2, len(p) - 1, calc),
        line(w, digits(p, "sMul", calc, true)),
      ], ["ln", "", "", "carry ln", "res"]));
      steps.push(`${f} · ${fmt(n)} = ${fmt(p)}`, `1. Zeile, mal ${e}: ${e ? mulText(e, n) : "lauter Nullen"}`,
        `2. Zeile, mal ${z} (eigentlich ${z}0, darum der Punkt): ${mulText(z, n)}`,
        `Beide Zeilen addieren: ${fmt(p1)} + ${fmt(p2 * 10)} = ${fmt(p)}`);
    };
    const writtenDiv = (a, b, blocks, steps) => {
      const q = a / b, n = len(a), qn = len(q), calc = `${a} : ${b} = ${q}`, S = divSteps(a, b), w = n + 2 + qn;
      const row = () => Array(w).fill(null);
      /** Zahl so eintragen, dass ihre letzte Ziffer in Spalte end steht (Spalte 0 = Minuszeichen) */
      const put = (r, cells, end) => { cells.forEach((c, i) => { r[end - cells.length + 1 + i] = c; }); return r; };
      const head = put(row(), given(a), n);
      head[n + 1] = `: ${b} =`;
      const Q = given(q).map((d) => F(Number(d), "sDiv", { d: 1, calc }));
      Q.forEach((c, i) => { head[n + 2 + i] = c; });
      const rows = [head], cls = ["head"];
      S.forEach((s, i) => {
        const pr = digits(s.prod, "sDiv", calc), r = put(row(), pr, s.e + 1);
        r[s.e + 1 - pr.length] = "−";
        rows.push(r); cls.push("lu");
        const next = S[i + 1];
        if (next) {
          const ds = digits(String(s.rest) + String(a)[next.e], "sDiv", calc);
          if (!s.rest) fields[ds[0].f].opt = 1;
          rows.push(put(row(), ds, next.e + 1)); cls.push("");
        } else { rows.push(put(row(), [F(s.rest, "sDiv", { d: 1, calc })], s.e + 1)); cls.push(""); }
      });
      blocks.push({ kind: "digits", cols: `repeat(${n + 1}, var(--c)) auto repeat(${qn}, var(--c))`, rows, cls });
      steps.push(`${fmt(a)} : ${b} = ${fmt(q)}`);
      S.forEach((s, i) => steps.push(`${b} hat in ${s.part} ${s.q}-mal Platz: ${s.q} · ${b} = ${s.prod}. ${s.part} − ${s.prod} = ${s.rest}${S[i + 1] ? `, die ${String(a)[S[i + 1].e]} herunterholen: ${S[i + 1].part}` : ". Es geht auf"}.`));
      steps.push(`Probe: ${fmt(q)} · ${b} = ${fmt(a)}`);
    };

    const noZero = (n) => !String(n).includes("0");

    // Fachbegriffe beschriften (nur «Mal und geteilt»)
    if (on("terms")) {
      const blocks = [], steps = [];
      const [a, b] = until(() => [int(3, 9), int(4, 12)], (x, y) => x !== y), [d, q] = until(() => [int(3, 9), int(4, 12)], (x, y) => x !== y);
      blocks.push({ kind: "table", cls: "terms", head: [String(a), "·", String(b), "=", String(a * b)], rows: [[choice("Faktor", "begriff", MD_TERMS), "", choice("Faktor", "begriff", MD_TERMS), "", choice("Produkt", "begriff", MD_TERMS)]] });
      blocks.push({ kind: "table", cls: "terms", head: [String(d * q), ":", String(d), "=", String(q)], rows: [[choice("Dividend", "begriff", MD_TERMS), "", choice("Divisor", "begriff", MD_TERMS), "", choice("Quotient", "begriff", MD_TERMS)]] });
      blocks.push({ kind: "lines", items: [["Das Ergebnis einer Multiplikation heisst", choice("Produkt", "begriff", MD_TERMS)], ["Das Ergebnis einer Division heisst", choice("Quotient", "begriff", MD_TERMS)]] });
      steps.push("Multiplikation: Faktor mal Faktor gleich Produkt", "Division: Dividend geteilt durch Divisor gleich Quotient");
      task(4, "G", "Wie heissen die Zahlen? Wähle den richtigen Fachbegriff.", blocks, steps);
    }

    // 1. Halbschriftlich addieren
    if (on("hAdd")) {
      const [a, b] = until(() => [int(123, 689), int(112, 289)], (x, y) => noZero(x) && noZero(y) && sum(addCarries(x, y)) >= 1);
      const A = parts(a), B = parts(b);
      const items = A.map((x, i) => { const l = F(x, "hAdd"), r = F(B[i], "hAdd"); swap(l, r); return [l, "+", r, "=", F(x + B[i], "hAdd")]; });
      items.push([`Zusammen: ${a} + ${b} =`, F(a + b, "hAdd")]);
      task(4, "G", `Rechne halbschriftlich: ${a} + ${b}. Zerlege in Hunderter, Zehner und Einer.`, [{ kind: "lines", cls: "calc", items }],
        [...A.map((x, i) => `${x} + ${B[i]} = ${x + B[i]}`), `${A.map((x, i) => x + B[i]).join(" + ")} = ${a + b}`]);
    }

    // 2. Halbschriftlich subtrahieren
    if (on("hSub")) {
      const blocks = [], steps = [];
      [until(() => [int(121, 189), int(32, 89)], (x, y) => noZero(y) && x - y > 20),
        until(() => [int(512, 978), int(123, 389)], (x, y) => noZero(x) && noZero(y) && x - y > 100 && sum(subCarries(x, y)) >= 1)].forEach(([a, b]) => {
        let rest = a;
        const items = parts(b).map((p, i) => {
          const r = rest - p, it = [i ? F(rest, "hSub") : String(rest), "−", F(p, "hSub"), "=", F(r, "hSub")];
          steps.push(`${rest} − ${p} = ${r}`);
          rest = r;
          return it;
        });
        steps[steps.length - 1] += `. Also ${a} − ${b} = ${a - b}`;
        blocks.push({ kind: "text", text: `${a} − ${b} =`, cls: "calc-head" }, { kind: "lines", cls: "calc", items });
      });
      task(4, "G", "Rechne halbschriftlich. Zieh Schritt für Schritt ab: zuerst die grösste Stelle, am Schluss die Einer.", blocks, steps);
    }

    // 3. Schriftlich addieren
    if (on("sAdd")) {
      const blocks = [], steps = [];
      writtenAdd(...until(() => [int(2134, 5987), int(1234, 3987)], (x, y) => x + y < 10000 && sum(addCarries(x, y)) === 2), blocks, steps);
      writtenAdd(...until(() => [int(23456, 68987), int(3456, 28987)], (x, y) => x + y < 100000 && sum(addCarries(x, y)) >= 3), blocks, steps);
      task(5, "G", "Addiere schriftlich. Schreibe den Übertrag in die kleinen Felder. Wo es keinen gibt, bleibt das Feld leer.", blocks, steps);
    }

    // 4. Schriftlich subtrahieren
    if (on("sSub")) {
      const blocks = [], steps = [];
      writtenSub(...until(() => [int(4123, 9876), int(1234, 5876)], (x, y) => x - y >= 1000 && sum(subCarries(x, y)) >= 1 && sum(subCarries(x, y)) <= 2), blocks, steps);
      writtenSub(...until(() => [int(41023, 98765), int(12345, 58765)], (x, y) => x - y >= 10000 && String(x).includes("0") && sum(subCarries(x, y)) >= 3), blocks, steps);
      task(5, "G", "Subtrahiere schriftlich durch Ergänzen («6 bis 15 sind 9»). Schreibe den Übertrag in die kleinen Felder.", blocks, steps);
    }

    // 5. Halbschriftlich multiplizieren
    if (on("hMul")) {
      const blocks = [], steps = [];
      const calc = (a, f) => {
        blocks.push({ kind: "text", text: `${a} · ${f} =`, cls: "calc-head" });
        const ps = parts(a), items = ps.map((p) => { const l = F(p, "hMul"), r = F(f, "hMul"); swap(l, r); return [l, "·", r, "=", F(p * f, "hMul")]; });
        items.push([`Zusammen: ${a} · ${f} =`, F(a * f, "hMul")]);
        blocks.push({ kind: "lines", cls: "calc", items });
        steps.push(...ps.map((p) => `${p} · ${f} = ${p * f}`), `${ps.map((p) => p * f).join(" + ")} = ${a * f}`);
      };
      calc(...until(() => [int(23, 89), 10 * int(2, 6)], (x) => noZero(x)));
      calc(...until(() => [int(123, 489), int(3, 8)], (x) => noZero(x)));
      const [x, y] = until(() => [int(34, 89), 10 * int(3, 7)], (n) => noZero(n)), [z, e] = parts(x);
      const right = `${z} · ${y} + ${e} · ${y}`;
      blocks.push({ kind: "lines", items: [[`Welche Zerlegung von ${x} · ${y} stimmt?`, F(right, "faktor", { kind: "choice", wide: 1, long: 1, options: shuffle([right, `${z} · ${y} + ${e} · 10`, `${z} · ${y} + ${e}`]) })]] });
      steps.push(`Ein Faktor darf nicht verändert werden: Die ${y} bleibt in jeder Zeile gleich. ${x} · ${y} = ${right}`);
      task(5, "G", "Rechne halbschriftlich. Zerlege nur den ersten Faktor, der zweite bleibt gleich.", blocks, steps);
    }

    // 6. Schriftlich multiplizieren, einstellig
    if (on("sMul1")) {
      const blocks = [], steps = [];
      const [f, n] = until(() => [int(3, 9), int(1234, 9876)], (x, y) => mulCarries(x, y).slice(1, 4).filter(Boolean).length >= 2);
      writtenMul1(f, n, blocks, steps);
      termQ("mul", f, n, blocks, steps);
      task(4, "G", "Multipliziere schriftlich. Schreibe die Zahl, die du behältst, in das kleine Feld unter der nächsten Ziffer.", blocks, steps);
    }

    // 7. Schriftlich multiplizieren, zweistellig
    if (on("sMul2")) {
      const blocks = [], steps = [];
      const tens = Math.random() < 0.25;
      const [f, n] = until(() => [tens ? 10 * int(3, 9) : int(2, 9) * 10 + int(2, 9), int(1234, 8976)], (x, y) => y % 10 > 0 && (tens || sum(addCarries((x % 10) * y, Math.floor(x / 10) * y * 10)) >= 1));
      writtenMul2(f, n, blocks, steps);
      termQ("mul", f, n, blocks, steps);
      task(6, "G", "Multipliziere schriftlich: zuerst mit den Einern, dann mit den Zehnern (darum der Punkt am Schluss). Addiere die beiden Zeilen.", blocks, steps);
    }

    // Rechnen mit Fachbegriffen (nur «Mal und geteilt»)
    if (on("calcTerms")) {
      const steps = [];
      const z = (n) => n * 10 ** int(0, 1);
      const items = shuffle([
        () => { const a = z(int(12, 45)), b = 10 * int(2, 9); steps.push(`${fmt(a)} · ${b} = ${fmt(a * b)}`); return [`Die Faktoren sind ${fmt(a)} und ${b}. Das Produkt ist`, F(a * b, "fach")]; },
        () => { const d = int(3, 9), q = 10 * int(12, 90); steps.push(`${fmt(d * q)} : ${d} = ${q}`); return [`Der Dividend ist ${fmt(d * q)}, der Divisor ist ${d}. Der Quotient ist`, F(q, "fach")]; },
        () => { const a = int(12, 89), b = 10 * int(2, 9); steps.push(`Rückwärts: ${fmt(a * b)} : ${b} = ${a}`); return [`Das Produkt ist ${fmt(a * b)}, ein Faktor ist ${b}. Der andere Faktor ist`, F(a, "fach")]; },
        () => { const d = int(3, 9), q = int(105, 250); steps.push(`Rückwärts: ${q} · ${d} = ${fmt(d * q)}`); return [`Der Divisor ist ${d}, der Quotient ist ${q}. Der Dividend ist`, F(d * q, "fach")]; },
      ]).map((f) => f());
      task(4, "G", "Rechne mit den Fachbegriffen (im Kopf oder halbschriftlich).", [{ kind: "lines", items }], steps);
    }

    // 8. Halbschriftlich dividieren
    if (on("hDiv")) {
      const blocks = [], steps = [];
      {
        const b = int(2, 4), m = Math.floor(9 / b), [q] = until(() => [Number([1, 2, 3].map(() => int(1, m)).join(""))], (x) => x % 111 > 0), a = q * b, ps = parts(a);
        const items = ps.map((p) => [F(p, "hDiv"), ":", F(b, "hDiv"), "=", F(p / b, "hDiv")]);
        items.push([`Zusammen: ${a} : ${b} =`, F(q, "hDiv")]);
        blocks.push({ kind: "text", text: `${a} : ${b} =  (zerlege in Hunderter, Zehner und Einer)`, cls: "calc-head" }, { kind: "lines", cls: "calc", items });
        steps.push(...ps.map((p) => `${p} : ${b} = ${p / b}`), `${ps.map((p) => p / b).join(" + ")} = ${q}`);
      }
      {
        const b = 10 * int(2, 9), h = 100 * int(1, 6), z = 10 * int(1, 9), a = (h + z) * b;
        blocks.push({ kind: "text", text: `${fmt(a)} : ${b} =  (der erste Teil ist schon gewählt)`, cls: "calc-head" }, { kind: "lines", cls: "calc", items: [
          [`${fmt(h * b)} : ${b} =`, F(h, "hDiv")], [F(z * b, "hDiv"), `: ${b} =`, F(z, "hDiv")], [`Zusammen: ${fmt(a)} : ${b} =`, F(h + z, "hDiv")]] });
        steps.push(`${fmt(h * b)} : ${b} = ${h} (auf beiden Seiten eine Null streichen: ${fmt((h * b) / 10)} : ${b / 10})`, `Es bleiben ${fmt(a)} − ${fmt(h * b)} = ${fmt(z * b)}. ${fmt(z * b)} : ${b} = ${z}`, `${h} + ${z} = ${h + z}`);
      }
      task(5, "G", "Rechne halbschriftlich. Zerlege den Dividenden, der Divisor bleibt gleich.", blocks, steps);
    }

    const divTitle = "Dividiere schriftlich. Schreibe jeden Schritt auf: multiplizieren, subtrahieren, nächste Ziffer herunterholen.";
    // 9. Schriftlich dividieren, einstellig
    if (on("sDiv1")) {
      const blocks = [], steps = [];
      const [q, b] = until(() => [int(123, 987), int(3, 9)], (x, y) => x * y >= 1000 && divSteps(x * y, y).slice(0, -1).some((s) => s.rest > 0));
      writtenDiv(q * b, b, blocks, steps);
      termQ("div", q * b, b, blocks, steps);
      task(5, "G", divTitle, blocks, steps);
    }
    // 10. Schriftlich dividieren, zweistellig
    if (on("sDiv2")) {
      const blocks = [], steps = [];
      const [q, b] = until(() => [int(1123, 5987), int(12, 25)], (x, y) => y !== 20 && x * y >= 10000 && x * y < 100000 && divSteps(x * y, y).length === 4 && String(x).split("0").length <= 2);
      writtenDiv(q * b, b, blocks, steps);
      termQ("div", q * b, b, blocks, steps);
      task(7, "E", divTitle + ` Tipp: Schreibe zuerst die ${b}er-Reihe auf ein Blatt.`, blocks, steps);
    }

    // Probe (nur «Mal und geteilt»)
    if (on("probe")) {
      const steps = [];
      const [q, b] = until(() => [int(112, 980), int(3, 9)], (x, y) => x * y < 10000);
      const Q = F(q, "probe"), B = F(b, "probe");
      swap(Q, B);
      const [w, wb] = until(() => [int(112, 980), int(3, 9)], (x, y) => x * y < 10000);
      const wrong = Math.random() < 0.5, shown = wrong ? w + R([-10, 10, 100, -100, 1, -1]) : w;
      const items = [
        [`${fmt(q * b)} : ${b} = ${q}. Probe:`, Q, "·", B, "=", F(q * b, "probe")],
        ["Bei der Probe zu einer Division multiplizierst du den Quotienten mit dem", choice("Divisor", "begriff", MD_TERMS)],
        [`Stimmt die Rechnung ${fmt(w * wb)} : ${wb} = ${shown}? Mach die Probe.`, F(wrong ? "falsch" : "richtig", "probe", { kind: "choice", options: ["richtig", "falsch"] })],
      ];
      steps.push(`Probe: ${q} · ${b} = ${fmt(q * b)}, also stimmt die Rechnung.`, "Quotient · Divisor = Dividend",
        `${shown} · ${wb} = ${fmt(shown * wb)}${wrong ? `, nicht ${fmt(w * wb)}: falsch. Richtig ist ${w}.` : ": richtig."}`);
      task(4, "E", "Mit der Probe prüfst du, ob eine Division stimmt. Rechne sie mit einer Multiplikation rückwärts.", [{ kind: "lines", cls: "calc", items }], steps);
    }

    // Textaufgaben (nur «Mal und geteilt»)
    if (on("story")) {
      const blocks = [], steps = [];
      const MUL = [
        () => { const a = int(14, 36), b = int(345, 1290); return [`🚲 Eine Schule kauft ${a} Velos zu je ${fmt(b)} Fr. Wie viel kostet das?`, a, b, "Fr."]; },
        () => { const a = int(12, 52), b = int(128, 365); return [`📦 Ein Lastwagen bringt ${a} Kisten mit je ${b} Äpfeln. Wie viele Äpfel sind das?`, a, b, "Äpfel"]; },
        () => { const a = int(24, 48), b = int(1250, 2900); return [`🎮 Ein Spiel wird jeden Tag ${fmt(b)}-mal heruntergeladen. Wie oft in ${a} Tagen?`, a, b, "Downloads"]; },
      ];
      const DIV = [
        () => { const b = int(12, 28), q = int(145, 860); return [`🏆 ${b} Kinder teilen einen Preis von ${fmt(b * q)} Fr. gerecht. Wie viel bekommt jedes Kind?`, b * q, b, "Fr."]; },
        () => { const b = int(6, 9), q = int(1123, 4680); return [`🥚 ${fmt(b * q)} Eier werden in Schachteln zu ${b} Stück verpackt. Wie viele Schachteln gibt es?`, b * q, b, "Schachteln"]; },
        () => { const b = int(14, 25), q = int(215, 980); return [`🚌 ${fmt(b * q)} Personen fahren mit Bussen zum Festival, in jedem Bus sitzen ${b}. Wie viele Busse braucht es?`, b * q, b, "Busse"]; },
      ];
      [["mul", R(MUL)()], ["div", R(DIV)()]].forEach(([k, [t, a, b, u]]) => {
        const c = k === "mul" ? a * b : a / b, A = F(a, "text"), B = F(b, "text");
        if (k === "mul") swap(A, B);
        blocks.push({ kind: "text", text: t }, { kind: "lines", cls: "calc", items: [
          [A, F(k === "mul" ? "·" : ":", "text", { kind: "choice", op: 1, options: ["·", ":"] }), B, "=", F(c, "text"), u],
          ["Das Ergebnis heisst", choice(k === "mul" ? "Produkt" : "Quotient", "begriff", MD_TERMS)]] });
        steps.push(`${fmt(a)} ${k === "mul" ? "·" : ":"} ${b} = ${fmt(c)} ${u}, das Ergebnis heisst ${k === "mul" ? "Produkt" : "Quotient"}.`);
      });
      task(6, "E", "Schreibe die Geschichte als Rechnung auf und rechne schriftlich auf einem Blatt.", blocks, steps);
    }

    return { tasks, fields, max: sum(tasks.map((x) => x.pts)) };
  }

  const SKILLS = {
    hAdd: "halbschriftlich addieren", hSub: "halbschriftlich subtrahieren", hMul: "halbschriftlich multiplizieren", hDiv: "halbschriftlich dividieren",
    sAdd: "schriftlich addieren", sSub: "schriftlich subtrahieren", sMul: "schriftlich multiplizieren", sDiv: "schriftlich dividieren",
    ueber: "Überträge notieren", faktor: "Regel: Ein Faktor bleibt gleich",
    begriff: "Fachbegriffe (Faktor, Produkt, Dividend, Divisor, Quotient)", fach: "Rechnen mit Fachbegriffen", probe: "Probe zur Division", text: "Textaufgaben",
  };
  window.RECHENWEGE = { make, SKILLS };
})();
