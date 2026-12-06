// ამოცანების გენერატორები — მათემატიკა 1.1, დასკვნითი გამოცდის სავარჯიშო ვარიანტი.
// თითოეული თემა (I–XVI) აგენერირებს ახალ ამოცანას შემთხვევითი რიცხვებით.
// ამოცანის ფორმატი:
//   { type: 'mc',  q, choices: [4 LaTeX სტრიქონი], answer: სწორი სტრიქონი, sol }
//   { type: 'num', q, answer: რიცხვი, sol }
// q და sol არის HTML ტექსტი, სადაც ფორმულები $...$ შორისაა.
// sol — ამოხსნა ნაბიჯ-ნაბიჯ (დანომრილი სია).
(function (global) {
  'use strict';

  const L = String.raw;
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const nz = (a, b) => { let v; do { v = R(a, b); } while (v === 0); return v; };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };

  // p/q შეკვეცილი წილადი LaTeX-ში
  function frac(p, q) {
    if (q < 0) { p = -p; q = -q; }
    const g = gcd(p, q) || 1;
    p /= g; q /= g;
    if (q === 1) return String(p);
    return (p < 0 ? '-' : '') + L`\frac{${Math.abs(p)}}{${q}}`;
  }
  // ათწილადი რიცხვი → წილადი (მნიშვნელით 1,2,3,4,6)
  function rat(v) {
    for (const d of [1, 2, 3, 4, 6]) {
      const n = Math.round(v * d);
      if (Math.abs(n - v * d) < 1e-9) return frac(n, d);
    }
    return String(+v.toFixed(4));
  }
  // x^p
  const xp = (p, v = 'x') => (p === 0 ? '' : p === 1 ? v : `${v}^{${p}}`);
  // კოეფიციენტი ტანის წინ: 1 → '', -1 → '-'
  const cf = (k) => (k === 1 ? '' : k === -1 ? '-' : String(k));
  // მრავალწევრი: [[კოეფიციენტი, ტანი], ...] → "3x^{2} - x + 5"
  function poly(terms) {
    const t = terms.filter((x) => x[0] !== 0);
    if (!t.length) return '0';
    return t.map(([c, body], i) => {
      const a = Math.abs(c);
      const s = (a === 1 && body ? '' : String(a)) + body;
      if (i === 0) return (c < 0 ? '-' : '') + s;
      return (c < 0 ? ' - ' : ' + ') + s;
    }).join('');
  }
  const lin = (a, b, v = 'x') => poly([[a, v], [b, '']]);
  const vec = (v) => L`\{` + v.join(',\ ') + L`\}`;
  const pn = (x) => (x < 0 ? `(${x})` : String(x));
  const sqrtTex = (k, r) => (k === 1 ? '' : k) + L`\sqrt{${r}}`;
  // ამოხსნის ნაბიჯები
  const S = (...xs) => '<ol class="steps">' + xs.filter(Boolean).map((x) => `<li>${x}</li>`).join('') + '</ol>';

  // მრავალწევრში x=x0-ის ჩასმა: terms = [[c, p]] (c·x^p)
  function subst(terms, x0) {
    const t = terms.filter(([c]) => c !== 0);
    const expr = t.map(([c, p], i) => {
      const a = Math.abs(c);
      const body = p === 0 ? String(a) : (a === 1 ? '' : a + L`\cdot `) + (p === 1 ? pn(x0) : pn(x0) + `^{${p}}`);
      return (i === 0 ? (c < 0 ? '-' : '') : (c < 0 ? ' - ' : ' + ')) + body;
    }).join('');
    const vs = t.map(([c, p]) => c * x0 ** p);
    const vals = vs.map((v, i) => (i === 0 ? String(v) : v < 0 ? ' - ' + -v : ' + ' + v)).join('');
    return { expr, vals, value: vs.reduce((s, v) => s + v, 0) };
  }

  // LENIENT=true — ფიქსირებული (PDF-ის) ამოცანებისთვის: მცდარი ვარიანტები არ გვჭირდება
  let LENIENT = false;
  function mc(q, answer, wrongs, sol) {
    const seen = new Set([answer]);
    const ds = [];
    for (const w of wrongs) {
      if (w != null && !seen.has(w)) { seen.add(w); ds.push(w); }
      if (ds.length === 3) break;
    }
    if (ds.length < 3 && !LENIENT) throw new Error('not enough distractors');
    return { type: 'mc', q, choices: shuffle([answer, ...ds]), answer, sol };
  }
  // რიცხვითი პასუხიანი ტესტი: cands — ტიპური შეცდომები; დანარჩენს ავსებს მეზობელი რიცხვებით
  function mcNum(q, ans, cands, sol) {
    const s = new Set([ans]);
    const out = [];
    for (const c of shuffle(cands)) {
      if (Number.isInteger(c) && !s.has(c)) { s.add(c); out.push(c); }
      if (out.length === 3) break;
    }
    for (let k = 1; out.length < 3; k++) {
      for (const c of [ans + k, ans - k]) if (out.length < 3 && !s.has(c)) { s.add(c); out.push(c); }
    }
    return mc(q, String(ans), out.map(String), sol);
  }
  const num = (q, answer, sol) => ({ type: 'num', q, answer, sol });

  // ───────────────────────── I. ვექტორები ─────────────────────────
  const add = (a, b, s = 1, t = 1) => a.map((x, i) => s * x + t * b[i]);
  function perturb(v) {
    const w = v.slice();
    const i = R(0, 2);
    w[i] = Math.random() < 0.5 && w[i] !== 0 ? -w[i] : w[i] + pick([-2, -1, 1, 2]);
    return w;
  }
  const rv = () => [R(-3, 6), R(-3, 6), R(-3, 6)];
  const comps = (a, b, op) => L`\{` + a.map((x, i) => x + op + pn(b[i])).join(',\ ') + L`\}`;

  function t1(o = {}) {
    const kind = o.kind || pick(['sum', 'diff', 'ab', 'lin', 'len', 'len']);
    if (kind === 'len') {
      const trip = pick([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11],
        [3, 4, 12, 13], [2, 10, 11, 15], [1, 12, 12, 17], [8, 9, 12, 17], [3, 4, 0, 5], [5, 12, 0, 13],
        [8, 15, 0, 17], [9, 12, 0, 15], [6, 8, 0, 10], [7, 24, 0, 25]]);
      const v = o.v || shuffle(trip.slice(0, 3)).map((x) => (Math.random() < 0.25 ? -x : x));
      const d = Math.round(Math.sqrt(v.reduce((s, x) => s + x * x, 0)));
      const sumAbs = v.reduce((s, x) => s + Math.abs(x), 0);
      const maxAbs = Math.max(...v.map(Math.abs));
      return mcNum(
        L`$\vec a=${vec(v)}$ ვექტორის სიგრძე $|\vec a|$ ტოლია:`,
        d, [d * d, sumAbs, maxAbs, d + 2],
        S(
          L`ვექტორის სიგრძე (მოდული) არის კოორდინატების კვადრატების ჯამიდან კვადრატული ფესვი: $|\vec a|=\sqrt{a_x^2+a_y^2+a_z^2}$.`,
          L`ჩავსვათ კოორდინატები: $|\vec a|=\sqrt{${v.map((x) => pn(x) + '^2').join('+')}}$.`,
          L`კვადრატები: $${v.map((x) => pn(x) + '^2=' + x * x).join(',\ \ ')}$; ჯამი: $${v.map((x) => x * x).join('+')}=${d * d}$.`,
          L`$|\vec a|=\sqrt{${d * d}}=${d}$.`
        )
      );
    }
    if (kind === 'ab') {
      const A = o.A || rv(), B = o.B || rv();
      const ans = add(B, A, 1, -1);
      return mc(
        L`$A(${A.join(';')})$ და $B(${B.join(';')})$. $\vec{AB}$ ვექტორის კოორდინატებია:`,
        vec(ans), [vec(add(A, B, 1, -1)), vec(add(A, B)), vec(perturb(ans)), vec(perturb(ans))],
        S(
          L`ვექტორის კოორდინატების საპოვნელად ბოლოს ($B$) კოორდინატებს ვაკლებთ სათავის ($A$) კოორდინატებს: $\vec{AB}=\{x_B-x_A,\ y_B-y_A,\ z_B-z_A\}$.`,
          L`ჩავსვათ: $\vec{AB}=${comps(B, A, '-')}$.`,
          L`გამოვთვალოთ: $\vec{AB}=${vec(ans)}$.`,
          L`ყურადღება: $A-B$ (საპირისპირო რიგი) მოგვცემდა $\vec{BA}=${vec(add(A, B, 1, -1))}$ — ეს სხვა ვექტორია.`
        )
      );
    }
    const a = o.a || rv(), b = o.b || rv();
    if (kind === 'sum' || kind === 'diff') {
      const plus = kind === 'sum';
      const ans = plus ? add(a, b) : add(a, b, 1, -1);
      const op = plus ? '+' : '-';
      return mc(
        L`თუ $\vec a=${vec(a)}$ და $\vec b=${vec(b)}$, მაშინ $\vec a${op}\vec b$ ტოლია:`,
        vec(ans),
        plus ? [vec(add(a, b, 1, -1)), vec(add(a, b, -1, 1)), vec(perturb(ans)), vec(perturb(ans))]
          : [vec(add(a, b)), vec(add(a, b, -1, 1)), vec(perturb(ans)), vec(perturb(ans))],
        S(
          plus ? L`ვექტორების შეკრებისას ვკრებთ შესაბამის კოორდინატებს: $\vec a+\vec b=\{a_x+b_x,\ a_y+b_y,\ a_z+b_z\}$.`
            : L`ვექტორების გამოკლებისას ვაკლებთ შესაბამის კოორდინატებს: $\vec a-\vec b=\{a_x-b_x,\ a_y-b_y,\ a_z-b_z\}$.`,
          L`ჩავსვათ: $\vec a${op}\vec b=${comps(a, b, op)}$.`,
          L`გამოვთვალოთ თითოეული კოორდინატა: $\vec a${op}\vec b=${vec(ans)}$.`
        )
      );
    }
    // lin: α·a ± β·b
    const al = o.al ?? pick([2, 3]);
    const be = o.be ?? pick([1, 2, -1, -2, 3]);
    const ans = add(a, b, al, be);
    const bTex = (be > 0 ? '+' : '-') + (Math.abs(be) === 1 ? '' : Math.abs(be)) + L`\vec b`;
    const A2 = a.map((x) => al * x), B2 = b.map((x) => be * x);
    return mc(
      L`თუ $\vec a=${vec(a)}$ და $\vec b=${vec(b)}$, მაშინ $${al}\vec a${bTex}$ ტოლია:`,
      vec(ans), [vec(add(a, b)), vec(add(a, b, al, -be)), vec(add(a, b, 1, be)), vec(perturb(ans)), vec(perturb(ans))],
      S(
        L`ვექტორის რიცხვზე გამრავლებისას თითოეული კოორდინატა მრავლდება ამ რიცხვზე: $${al}\vec a=\{${a.map((x) => al + L`\cdot ` + pn(x)).join(',\ ')}\}=${vec(A2)}$.`,
        L`ანალოგიურად: $${cf(be)}\vec b=\{${b.map((x) => pn(be) + L`\cdot ` + pn(x)).join(',\ ')}\}=${vec(B2)}$.`,
        L`ახლა ვკრებთ შესაბამის კოორდინატებს: $${comps(A2, B2, '+')}=${vec(ans)}$.`
      )
    );
  }

  // ─────────────── II. სკალარული ნამრავლი / IV. ვექტორული ნამრავლი ───────────────
  function angleProblem(cross, o = {}) {
    const phi = o.phi || pick([30, 45, 60]);
    let aTex, n = o.n, ans, trig, calc;
    const given = n !== undefined;
    // dot: cos; cross: sin. sin30=cos60=1/2, sin45=cos45, sin60=cos30
    const half = cross ? phi === 30 : phi === 60;
    const r3 = cross ? phi === 60 : phi === 30;
    if (half) {
      let m = o.m;
      if (!given) do { m = R(2, 10); n = R(2, 9); } while ((m * n) % 2);
      aTex = String(m); ans = (m * n) / 2; trig = L`\frac{1}{2}`;
      calc = L`${m}\cdot ${n}\cdot\frac{1}{2}=\frac{${m * n}}{2}=${ans}`;
    } else if (phi === 45) {
      const k = given ? o.k : R(1, 5);
      if (!given) n = R(2, 9);
      aTex = sqrtTex(k, 2); ans = k * n; trig = L`\frac{\sqrt{2}}{2}`;
      calc = L`${aTex}\cdot ${n}\cdot\frac{\sqrt{2}}{2}=\frac{${k === 1 ? '' : k + L`\cdot `}${n}\cdot\sqrt{2}\cdot\sqrt{2}}{2}=\frac{${k * n}\cdot 2}{2}=${ans}`;
    } else if (r3) {
      let k = o.k;
      if (!given) do { k = R(1, 5); n = R(2, 9); } while ((k * n) % 2);
      aTex = sqrtTex(k, 3); ans = (3 * k * n) / 2; trig = L`\frac{\sqrt{3}}{2}`;
      calc = L`${aTex}\cdot ${n}\cdot\frac{\sqrt{3}}{2}=\frac{${k === 1 ? '' : k + L`\cdot `}${n}\cdot\sqrt{3}\cdot\sqrt{3}}{2}=\frac{${k * n}\cdot 3}{2}=\frac{${3 * k * n}}{2}=${ans}`;
    }
    const f = cross ? L`\sin` : L`\cos`;
    const what = cross ? L`|\vec a\times\vec b|` : L`\vec a\cdot\vec b`;
    return num(
      L`$|\vec a|=${aTex}$, $|\vec b|=${n}$, ხოლო $\vec a$ და $\vec b$ ვექტორებს შორის კუთხე $\varphi=${phi}^\circ$. $${what}=$`,
      ans,
      S(
        cross ? L`ვექტორული ნამრავლის მოდული (ვექტორებზე აგებული პარალელოგრამის ფართობი) გამოითვლება ფორმულით: $|\vec a\times\vec b|=|\vec a|\,|\vec b|\sin\varphi$.`
          : L`სკალარული ნამრავლი გამოითვლება ფორმულით: $\vec a\cdot\vec b=|\vec a|\,|\vec b|\cos\varphi$.`,
        L`ცხრილური მნიშვნელობა: $${f}${phi}^\circ=${trig}$.`,
        L`ჩავსვათ: $${what}=${calc}$.`
      )
    );
  }

  function t2(o = {}) {
    if (o.kind === 'comp' || (!o.kind && Math.random() < 0.45)) {
      const a = o.a || [R(-3, 5), R(-3, 5), R(-3, 5)], b = o.b || [R(-3, 5), R(-3, 5), R(-3, 5)];
      const pr = a.map((x, i) => x * b[i]);
      const ans = pr[0] + pr[1] + pr[2];
      return num(
        L`$\vec a=${vec(a)}$ და $\vec b=${vec(b)}$ ვექტორების სკალარული ნამრავლი $\vec a\cdot\vec b$ ტოლია:`,
        ans,
        S(
          L`კოორდინატებით მოცემული ვექტორების სკალარული ნამრავლი უდრის შესაბამისი კოორდინატების ნამრავლების ჯამს: $\vec a\cdot\vec b=a_xb_x+a_yb_y+a_zb_z$.`,
          L`ჩავსვათ: $\vec a\cdot\vec b=${a.map((x, i) => pn(x) + L`\cdot ` + pn(b[i])).join('+')}$.`,
          L`ნამრავლები: $${pr.map(pn).join('+')}=${ans}$.`
        )
      );
    }
    return angleProblem(false, o);
  }

  // ───────────────────────── III. შერეული ნამრავლი ─────────────────────────
  const det3 = (a, b, c) =>
    a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);

  function t3(o = {}) {
    const vol = o.vol ?? Math.random() < 0.35;
    const rc = () => (Math.random() < 0.45 ? 0 : R(1, 5));
    let a = o.a, b = o.b, c = o.c, d;
    if (a) d = det3(a, b, c);
    else do {
      a = [rc(), rc(), rc()]; b = [rc(), rc(), rc()]; c = [rc(), rc(), rc()];
      d = det3(a, b, c);
    } while (Math.abs(d) > 40 || (d === 0 && (vol || Math.random() < 0.85)));
    const vs = L`$\vec a=${vec(a)}$, $\vec b=${vec(b)}$, $\vec c=${vec(c)}$`;
    const m = L`\begin{vmatrix}${a.join('&')}\\${b.join('&')}\\${c.join('&')}\end{vmatrix}`;
    const m1 = b[1] * c[2] - b[2] * c[1], m2 = b[0] * c[2] - b[2] * c[0], m3 = b[0] * c[1] - b[1] * c[0];
    const minor = (p, q, r, s) => L`(${pn(p)}\cdot ${pn(q)}-${pn(r)}\cdot ${pn(s)})`;
    const steps = [
      L`შერეული ნამრავლი ტოლია ვექტორების კოორდინატებისგან შედგენილი დეტერმინანტის: $(\vec a,\vec b,\vec c)=${m}$.`,
      L`გავშალოთ პირველი სტრიქონის მიხედვით: $${a[0]}\cdot${minor(b[1], c[2], b[2], c[1])}-${a[1]}\cdot${minor(b[0], c[2], b[2], c[0])}+${a[2]}\cdot${minor(b[0], c[1], b[1], c[0])}$.`,
      L`ფრჩხილებში: $${a[0]}\cdot ${pn(m1)}-${a[1]}\cdot ${pn(m2)}+${a[2]}\cdot ${pn(m3)}=${pn(a[0] * m1)}-${pn(a[1] * m2)}+${pn(a[2] * m3)}=${d}$.`,
    ];
    if (vol) {
      return num(vs + ' ვექტორებზე აგებული პარალელეპიპედის მოცულობა ტოლია:', Math.abs(d),
        S(L`პარალელეპიპედის მოცულობა ტოლია შერეული ნამრავლის მოდულის: $V=|(\vec a,\vec b,\vec c)|$.`, ...steps,
          L`$V=|${d}|=${Math.abs(d)}$.`));
    }
    return num(vs + L` ვექტორების შერეული ნამრავლი $(\vec a,\vec b,\vec c)$ ტოლია:`, d, S(...steps));
  }

  function t4(o = {}) { return angleProblem(true, o); }

  // ───────────────────────── V. ზღვარი (ჩასმით) ─────────────────────────
  function t5(o = {}) {
    const kind = o.kind || pick(['quad', 'quad', 'cubic', 'rat', 'rat', 'sqrt']);
    let x0, f, ans, calc;
    if (kind === 'quad' || kind === 'cubic' || kind === 'poly') {
      let terms;
      if (o.terms) {
        terms = o.terms; x0 = o.x0;
      } else if (kind === 'quad') {
        terms = [[R(1, 3), 2], [R(-5, 5), 1], [R(-9, 9), 0]];
        x0 = R(-3, 4);
      } else {
        terms = [[1, 3], [R(-5, 5), 1], [R(-9, 20), 0]];
        x0 = R(-2, 2);
      }
      f = L`\left(${poly(terms.map(([c, p]) => [c, xp(p)]))}\right)`;
      const s = subst(terms, x0);
      ans = s.value;
      calc = L`$${s.expr}=${s.vals}=${ans}$`;
    } else if (kind === 'rat') {
      let p = o.p, q = o.q, r = o.r, Rv;
      if (p !== undefined) { x0 = o.x0; Rv = (p * x0 + q) / (x0 + r); }
      else do {
        x0 = R(0, 4); r = R(1, 5); p = R(1, 8); Rv = R(1, 7);
        q = Rv * (x0 + r) - p * x0;
      } while (q === 0 || Math.abs(q) > 20);
      f = L`\frac{${lin(p, q)}}{${lin(1, r)}}`;
      ans = Rv;
      const N = subst([[p, 1], [q, 0]], x0), D = subst([[1, 1], [r, 0]], x0);
      calc = L`$\frac{${N.expr}}{${D.expr}}=\frac{${N.vals}}{${D.vals}}=\frac{${N.value}}{${D.value}}=${ans}$ (მნიშვნელი $${D.value}\ne 0$, ამიტომ ჩასმა დასაშვებია)`;
    } else {
      const s = o.s ?? R(1, 5), k = o.k ?? pick([1, 2, 3]);
      x0 = s * s;
      f = L`\left(\sqrt{x}+${k === 1 ? '' : k}x\right)`;
      ans = s + k * s * s;
      calc = L`$\sqrt{${x0}}+${k === 1 ? '' : k + L`\cdot `}${x0}=${s}+${k * x0}=${ans}$`;
    }
    return num(
      L`გამოთვალეთ ზღვარი: $\displaystyle\lim_{x\to ${x0}}${f}=$`,
      ans,
      S(
        L`ფუნქცია განსაზღვრული და უწყვეტია $x=${x0}$ წერტილში (განუზღვრელობა არ წარმოიქმნება), ამიტომ ზღვარი უდრის ფუნქციის მნიშვნელობას ამ წერტილში.`,
        L`ჩავსვათ $x=${x0}$: ` + calc + '.'
      )
    );
  }

  // ───────────────────────── VI. 0/0 განუზღვრელობა ─────────────────────────
  function t6(o = {}) {
    const kind = o.kind || pick(['sq', 'sq', 'sq', 'sqneg', 'x0', 'gen']);
    let x0, num_, den, ans, steps;
    if (kind === 'sq' || kind === 'sqneg') {
      const a = o.a ?? (kind === 'sq' ? R(2, 15) : R(2, 9));
      const pos = kind === 'sq';
      x0 = pos ? a : -a; num_ = `x^{2}-${a * a}`; den = pos ? `x-${a}` : `x+${a}`; ans = pos ? 2 * a : -2 * a;
      const keep = pos ? `x+${a}` : `x-${a}`;
      steps = [
        L`მრიცხველი დავშალოთ კვადრატების სხვაობის ფორმულით $u^2-v^2=(u-v)(u+v)$: $x^2-${a * a}=x^2-${a}^2=(x-${a})(x+${a})$.`,
        L`შევკვეცოთ $(${den})$-ზე (როცა $x\to ${x0}$, $x\ne ${x0}$, ამიტომ შეკვეცა დასაშვებია): $\frac{(x-${a})(x+${a})}{${den}}=${keep}$.`,
        L`ახლა ჩავსვათ $x=${x0}$: $\displaystyle\lim_{x\to ${x0}}(${keep})=${pn(x0)}${pos ? '+' : '-'}${a}=${ans}$.`,
      ];
    } else if (kind === 'x0') {
      const k = o.k ?? nz(-9, 9);
      x0 = 0; num_ = poly([[1, 'x^{2}'], [k, 'x']]); den = 'x'; ans = k;
      steps = [
        L`მრიცხველში გავიტანოთ $x$ ფრჩხილებს გარეთ: $${num_}=x(${lin(1, k)})$.`,
        L`შევკვეცოთ $x$-ზე: $\frac{x(${lin(1, k)})}{x}=${lin(1, k)}$.`,
        L`ჩავსვათ $x=0$: $0${k < 0 ? '-' : '+'}${Math.abs(k)}=${ans}$.`,
      ];
    } else {
      let a = o.a, b = o.b;
      if (a === undefined) do { a = nz(-5, 6); b = nz(-6, 6); } while (a === b);
      x0 = a; num_ = poly([[1, 'x^{2}'], [-(a + b), 'x'], [a * b, '']]); den = lin(1, -a); ans = a - b;
      steps = [
        L`მრიცხველი ნულდება $x=${a}$-ზე, ამიტომ ის იყოფა $(${lin(1, -a)})$-ზე. ვიეტის თეორემით ფესვებია $x_1=${a}$ და $x_2=${b}$ (ჯამი $${a + b}$, ნამრავლი $${a * b}$), ანუ $${num_}=(${lin(1, -a)})(${lin(1, -b)})$.`,
        L`შევკვეცოთ: $\frac{(${lin(1, -a)})(${lin(1, -b)})}{${lin(1, -a)}}=${lin(1, -b)}$.`,
        L`ჩავსვათ $x=${a}$: $${pn(a)}${b < 0 ? '+' + -b : '-' + b}=${ans}$.`,
      ];
    }
    return num(
      L`გამოთვალეთ ზღვარი: $\displaystyle\lim_{x\to ${x0}}\frac{${num_}}{${den}}=$`,
      ans,
      S(L`$x=${x0}$ პირდაპირ ჩასმისას მრიცხველიც და მნიშვნელიც $0$-ია — გვაქვს $\frac{0}{0}$ განუზღვრელობა. საჭიროა გამოსახულების გამარტივება.`, ...steps)
    );
  }

  // ───────────────────────── VII. ზღვარი უსასრულობაში ─────────────────────────
  function lowerTerm(deg) {
    const c = nz(-9, 9);
    const p = deg > 1 && Math.random() < 0.5 ? R(1, deg - 1) : 0;
    return { c, p };
  }
  // c/x^k — როგორც წევრი (ნიშნით)
  const divT = (c, k) => (c < 0 ? ' - ' : ' + ') + L`\dfrac{${Math.abs(c)}}{${xp(k)}}`;
  const divLead = (c, k) => (k === 0 ? String(c) : (c < 0 ? '-' : '') + L`\dfrac{${Math.abs(c)}}{${xp(k)}}`);

  function t7(o = {}) {
    const lim = L`\displaystyle\lim_{x\to\infty}`;
    if (o.kind === 'eq' || (!o.kind && Math.random() < 0.65)) {
      const n = o.n ?? R(1, 4);
      let a = o.a, b = o.b, k;
      if (a === undefined) do { b = R(1, 6); k = nz(-4, 8); a = b * k; } while (Math.abs(a) > 12);
      k = frac(a, b);
      const lt1 = o.lt1 || lowerTerm(n), lt2 = o.lt2 || lowerTerm(n);
      const N = poly([[a, xp(n)], [lt1.c, xp(lt1.p)]]), D = poly([[b, xp(n)], [lt2.c, xp(lt2.p)]]);
      return mc(
        L`გამოთვალეთ ზღვარი: $${lim}\frac{${N}}{${D}}=$`,
        k, [String(a), '0', frac(-a, b), '1', String(b), L`\infty`].filter((s) => s !== k),
        S(
          L`როცა $x\to\infty$, მრიცხველიც და მნიშვნელიც უსასრულოდ იზრდება — გვაქვს $\frac{\infty}{\infty}$ განუზღვრელობა.`,
          L`მრიცხველიც და მნიშვნელიც გავყოთ $x$-ის უმაღლეს ხარისხზე, ანუ $${xp(n)}$-ზე: $\frac{${a}${divT(lt1.c, n - lt1.p)}}{${b}${divT(lt2.c, n - lt2.p)}}$.`,
          L`როცა $x\to\infty$, ყველა წილადი სახით $\frac{C}{x^k}$ მიისწრაფვის $0$-კენ.`,
          L`დარჩება უფროსი წევრების კოეფიციენტების შეფარდება: $\frac{${a}}{${b}}=${k}$.`
        )
      );
    }
    const n2 = o.n2 ?? R(2, 4), n1 = o.n1 ?? R(1, n2 - 1);
    const a = o.a ?? nz(-9, 9), b = o.b ?? R(1, 6);
    const lt1 = o.lt1 || lowerTerm(n1), lt2 = o.lt2 || lowerTerm(n2);
    const N = poly([[a, xp(n1)], [lt1.c, xp(lt1.p)]]), D = poly([[b, xp(n2)], [lt2.c, xp(lt2.p)]]);
    return mc(
      L`გამოთვალეთ ზღვარი: $${lim}\frac{${N}}{${D}}=$`,
      '0', [frac(a, b), String(a), '1', String(b), L`\infty`],
      S(
        L`გვაქვს $\frac{\infty}{\infty}$ განუზღვრელობა. მრიცხველის ხარისხია $${n1}$, მნიშვნელისა — $${n2}$.`,
        L`მრიცხველიც და მნიშვნელიც გავყოთ $x$-ის უმაღლეს ხარისხზე, ანუ $${xp(n2)}$-ზე: $\frac{${divLead(a, n2 - n1)}${divT(lt1.c, n2 - lt1.p)}}{${b}${divT(lt2.c, n2 - lt2.p)}}$.`,
        L`როცა $x\to\infty$, მრიცხველის ყველა წევრი მიისწრაფვის $0$-კენ, მნიშვნელი კი — $${b}$-კენ.`,
        L`ზღვარი: $\frac{0}{${b}}=0$. (წესი: თუ მრიცხველის ხარისხი ნაკლებია მნიშვნელის ხარისხზე, ზღვარი $0$-ია.)`
      )
    );
  }

  // ───────────────────────── VIII. ძირითადი წარმოებულები ─────────────────────────
  const CONST_RULE = L`მუდმივი მამრავლი გადის წარმოებულის ნიშნის გარეთ: $(k\cdot f(x))'=k\cdot f'(x)$.`;
  function t8(o = {}) {
    const kind = o.kind || pick(['pow', 'inv', 'tan', 'cot', 'ax', 'const', 'sin', 'cos', 'exp', 'ln', 'sqrt']);
    const k = o.k ?? R(2, 9);
    let f, ans, w, steps;
    const tab = (rule) => L`ცხრილიდან: $${rule}$.`;
    switch (kind) {
      case 'pow': {
        const n = o.n ?? R(2, 9);
        f = `x^{${n}}`; ans = n + xp(n - 1);
        w = [xp(n - 1), n + xp(n), L`\frac{x^{${n + 1}}}{${n + 1}}`];
        steps = [tab(L`(x^n)'=n\,x^{n-1}`), L`აქ $n=${n}$: $(x^{${n}})'=${n}\cdot x^{${n}-1}=${ans}$.`];
        break;
      }
      case 'inv': {
        const n = o.n ?? R(2, 5);
        f = L`\frac{1}{x^{${n}}}`; ans = L`-\frac{${n}}{x^{${n + 1}}}`;
        w = [L`-\frac{${n}}{${xp(n - 1)}}`, L`-\frac{1}{x^{${n + 1}}}`, L`\frac{${n}}{x^{${n + 1}}}`];
        steps = [
          L`ჩავწეროთ ხარისხის სახით: $\frac{1}{x^{${n}}}=x^{-${n}}$.`,
          tab(L`(x^n)'=n\,x^{n-1}`) + L` აქ $n=-${n}$.`,
          L`$(x^{-${n}})'=-${n}\cdot x^{-${n}-1}=-${n}x^{-${n + 1}}=${ans}$.`,
        ];
        break;
      }
      case 'tan':
        f = L`${k}\tan x`; ans = L`\frac{${k}}{\cos^2 x}`;
        w = [L`-\frac{${k}}{\sin^2 x}`, L`\frac{1}{\cos^2 x}`, L`-\frac{${k}}{\cos^2 x}`];
        steps = [CONST_RULE, tab(L`(\tan x)'=\frac{1}{\cos^2 x}`), L`$(${k}\tan x)'=${k}\cdot\frac{1}{\cos^2 x}=${ans}$.`];
        break;
      case 'cot':
        f = L`${k}\cot x`; ans = L`-\frac{${k}}{\sin^2 x}`;
        w = [L`\frac{${k}}{\sin^2 x}`, L`\frac{${k}}{\cos^2 x}`, L`-\frac{1}{\sin^2 x}`];
        steps = [CONST_RULE, tab(L`(\cot x)'=-\frac{1}{\sin^2 x}`), L`$(${k}\cot x)'=${k}\cdot\left(-\frac{1}{\sin^2 x}\right)=${ans}$.`];
        break;
      case 'ax':
        f = `${k}^{x}`; ans = L`${k}^{x}\ln ${k}`;
        w = [`${k}^{x}`, L`x\,${k}^{x-1}`, L`\frac{${k}^{x}}{\ln ${k}}`];
        steps = [
          tab(L`(a^x)'=a^x\ln a`) + ' — ეს მაჩვენებლიანი ფუნქციაა (ცვლადი ხარისხის მაჩვენებელშია), ამიტომ $(x^n)\'$-ის ფორმულა აქ არ გამოდგება.',
          L`აქ $a=${k}$: $(${k}^{x})'=${ans}$.`,
        ];
        break;
      case 'const': {
        const c = o.c ?? R(2, 20);
        f = String(c); ans = '0';
        w = ['1', `${c}x`, String(c)];
        steps = [L`$${c}$ მუდმივია — ის არ იცვლება $x$-ის ცვლილებისას.`, tab(L`(C)'=0`), L`$(${c})'=0$.`];
        break;
      }
      case 'sin':
        f = L`${k}\sin x`; ans = L`${k}\cos x`;
        w = [L`-${k}\cos x`, L`-${k}\sin x`, L`${k}\sin x`];
        steps = [CONST_RULE, tab(L`(\sin x)'=\cos x`), L`$(${k}\sin x)'=${k}\cdot\cos x=${ans}$.`];
        break;
      case 'cos':
        f = L`${k}\cos x`; ans = L`-${k}\sin x`;
        w = [L`${k}\sin x`, L`-${k}\cos x`, L`${k}\cos x`];
        steps = [CONST_RULE, tab(L`(\cos x)'=-\sin x`) + ' (ყურადღება ნიშანზე!)', L`$(${k}\cos x)'=${k}\cdot(-\sin x)=${ans}$.`];
        break;
      case 'exp':
        f = `${k}e^{x}`; ans = `${k}e^{x}`;
        w = [String(k), L`${k}x\,e^{x-1}`, 'e^{x}'];
        steps = [CONST_RULE, tab(L`(e^x)'=e^x`), L`$(${k}e^{x})'=${k}\cdot e^{x}=${ans}$.`];
        break;
      case 'ln':
        f = L`${k}\ln x`; ans = L`\frac{${k}}{x}`;
        w = [L`\frac{1}{${k}x}`, L`\frac{${k}}{\ln x}`, `${k}x`];
        steps = [CONST_RULE, tab(L`(\ln x)'=\frac{1}{x}`), L`$(${k}\ln x)'=${k}\cdot\frac{1}{x}=${ans}$.`];
        break;
      default: // sqrt
        f = L`${k}\sqrt{x}`;
        ans = k % 2 ? L`\frac{${k}}{2\sqrt{x}}` : L`\frac{${k / 2}}{\sqrt{x}}`;
        w = [L`${frac(2 * k, 3)}x^{3/2}`, L`-\frac{${k}}{2\sqrt{x}}`, k % 2 ? L`\frac{${k}}{\sqrt{x}}` : L`\frac{${2 * k}}{\sqrt{x}}`];
        steps = [
          CONST_RULE,
          L`$\sqrt{x}=x^{1/2}$, ამიტომ $(x^{1/2})'=\frac{1}{2}x^{-1/2}=\frac{1}{2\sqrt{x}}$.`,
          L`$(${k}\sqrt{x})'=${k}\cdot\frac{1}{2\sqrt{x}}=${ans}$.`,
        ];
    }
    const fTex = f.startsWith(L`\frac`) ? L`\left(${f}\right)'` : `(${f})'`;
    return mc(L`გააწარმოეთ: $${fTex}=$`, ans, w, S(...steps));
  }

  // ───────────────────────── IX. ნამრავლის წარმოებული ─────────────────────────
  const PROD_RULE = L`ნამრავლის წარმოებულის ფორმულა: $(u\cdot v)'=u'\cdot v+u\cdot v'$.`;
  function t9(o = {}) {
    const head = 'ნამრავლის გაწარმოების წესის გამოყენებით იპოვეთ წარმოებული: ';
    const kind = o.kind || pick(['gen', 'gen', 'gen', 'gen', 'lin', 'sc']);
    if (kind === 'lin') {
      let a = o.a, b = o.b;
      if (a === undefined) do { a = nz(-6, 6); b = nz(-6, 6); } while (a === b || a + b === 0);
      const ans = poly([[2, 'x'], [a + b, '']]);
      const u = lin(1, a), v = lin(1, b);
      return mc(
        head + L`$\big((${u})(${v})\big)'=$`, ans,
        ['1', poly([[2, 'x'], [-(a + b), '']]), poly([[2, 'x'], [a * b, '']]), poly([[1, 'x'], [a + b, '']])],
        S(
          PROD_RULE,
          L`აქ $u=${u}$, $v=${v}$; მათი წარმოებულები: $u'=1$, $v'=1$.`,
          L`ჩავსვათ: $1\cdot(${v})+(${u})\cdot 1=${v} + ${u}$.`,
          L`მსგავსი წევრების შეკრება: $${ans}$.`
        )
      );
    }
    if (kind === 'sc') {
      const k = o.k ?? R(2, 4);
      const ans = poly([[k, L`\cos^2 x`], [-k, L`\sin^2 x`]]);
      return mc(
        head + L`$(${k}\sin x\cos x)'=$`, ans,
        [poly([[k, L`\sin^2 x`], [-k, L`\cos^2 x`]]), poly([[k, L`\cos^2 x`], [k, L`\sin^2 x`]]), poly([[-k, L`\sin x\cos x`]])],
        S(
          PROD_RULE,
          L`აქ $u=${k}\sin x$, $v=\cos x$; $u'=${k}\cos x$, $v'=-\sin x$.`,
          L`ჩავსვათ: $${k}\cos x\cdot\cos x+${k}\sin x\cdot(-\sin x)$.`,
          L`გავამარტივოთ: $${ans}$.`
        )
      );
    }
    const isExp = o.isExp ?? (o.g ? false : Math.random() < 0.25);
    const c = o.c ?? R(1, 5), n = isExp ? 0 : o.n ?? R(1, 4);
    const g = o.g || (isExp ? pick(['sin', 'cos']) : pick(['sin', 'cos', 'exp', 'ln']));
    const G = { sin: L`\sin x`, cos: L`\cos x`, exp: 'e^{x}', ln: L`\ln x` };
    const fb = xp(n) + (isExp ? 'e^{x}' : '');
    const fpc = isExp ? c : c * n, fpb = isExp ? 'e^{x}' : xp(n - 1);
    const A = [fpc, fpb + G[g]]; // f'g
    let B, W; // B = f g',  W = f'g' (ტიპური შეცდომა)
    if (g === 'sin') { B = [c, fb + G.cos]; W = poly([[fpc, fpb + G.cos]]); }
    else if (g === 'cos') { B = [-c, fb + G.sin]; W = poly([[-fpc, fpb + G.sin]]); }
    else if (g === 'exp') { B = [c, fb + 'e^{x}']; W = poly([[fpc, fpb + 'e^{x}']]); }
    else { B = [c, xp(n - 1)]; W = n >= 2 ? poly([[c * n, xp(n - 2)]]) : L`\frac{${c}}{x}`; }
    const ans = poly([A, B]);
    const vp = { sin: L`\cos x`, cos: L`-\sin x`, exp: 'e^{x}', ln: L`\frac{1}{x}` }[g];
    const u = poly([[c, fb]]), up = poly([[fpc, fpb]]);
    const why = isExp ? L`$(e^x)'=e^x$` : L`$(x^n)'=nx^{n-1}$`;
    return mc(
      head + L`$(${poly([[c, fb + G[g]]])})'=$`, ans,
      [poly([A, [-B[0], B[1]]]), W, poly([A]), poly([B])],
      S(
        PROD_RULE,
        L`აქ $u=${u}$, $v=${G[g]}$.`,
        L`წარმოებულები: $u'=${up}$ (${why}), $v'=${vp}$.`,
        L`ჩავსვათ ფორმულაში: $u'v+uv'=(${up})\cdot ${G[g]}+(${u})\cdot ${g === 'cos' ? L`(-\sin x)` : vp}$.`,
        L`გავამარტივოთ${g === 'ln' ? L` (შევკვეცოთ $x$-ზე)` : ''}: $${ans}$.`
      )
    );
  }

  // ───────────────────────── X. შეფარდების წარმოებული ─────────────────────────
  const sf = (n, den) => (n < 0 ? L`-\frac{${-n}}{${den}}` : L`\frac{${n}}{${den}}`);
  const QUOT_RULE = L`შეფარდების წარმოებულის ფორმულა: $\left(\frac{u}{v}\right)'=\frac{u'v-uv'}{v^2}$.`;
  function t10(o = {}) {
    const head = 'შეფარდების გაწარმოების წესის გამოყენებით იპოვეთ წარმოებული: ';
    const kind = o.kind || pick(['lin', 'lin', 'x2', 'fn', 'fn', 'fn', 'xk', 'xe']);
    let f, ans, w, steps;
    const uv = (u, v, up, vp) => L`აქ $u=${u}$, $v=${v}$; წარმოებულები: $u'=${up}$, $v'=${vp}$.`;
    if (kind === 'lin') {
      let p = o.p, q = o.q, r = o.r, D = p * r - q;
      if (p === undefined) do { p = R(1, 4); q = Math.random() < 0.3 ? 0 : nz(-6, 6); r = nz(-6, 6); D = p * r - q; } while (D === 0);
      const v = lin(1, r), u = lin(p, q), den = L`(${v})^2`;
      f = L`\frac{${u}}{${v}}`;
      ans = sf(D, den);
      w = [sf(-D, den), sf(p * r + q, den), String(p), L`\frac{${poly([[2 * p, 'x'], [q + p * r, '']])}}{${den}}`];
      steps = [
        uv(u, v, String(p), '1'),
        L`ჩავსვათ: $\frac{${p === 1 ? '' : p}(${v})-(${u})\cdot 1}{${den}}$.`,
        L`გავხსნათ ფრჩხილები მრიცხველში: $${poly([[p, 'x'], [p * r, '']])}-(${u})=${D}$ ($x$-იანი წევრები ერთმანეთს აბათილებს).`,
        L`პასუხი: $${ans}$.`,
      ];
    } else if (kind === 'x2') {
      const a = o.a ?? nz(-5, 5);
      const v = lin(1, a), den = L`(${v})^2`;
      f = L`\frac{x^{2}}{${v}}`;
      ans = L`\frac{${poly([[1, 'x^{2}'], [2 * a, 'x']])}}{${den}}`;
      w = [L`\frac{${poly([[1, 'x^{2}'], [-2 * a, 'x']])}}{${den}}`, '2x', L`\frac{x^{2}}{${den}}`];
      steps = [
        uv('x^{2}', v, '2x', '1'),
        L`ჩავსვათ: $\frac{2x(${v})-x^{2}\cdot 1}{${den}}$.`,
        L`მრიცხველი: $${poly([[2, 'x^{2}'], [2 * a, 'x']])}-x^{2}=${poly([[1, 'x^{2}'], [2 * a, 'x']])}$.`,
        L`პასუხი: $${ans}$.`,
      ];
    } else if (kind === 'fn') {
      const n = o.n ?? pick([2, 3]);
      const xn = `x^{${n}}`, den = `x^{${n + 1}}`, lowx = n + xp(n - 1), x2n = `x^{${2 * n}}`, xm = xp(n - 1);
      const fk = o.fk || pick(['sin', 'cos', 'exp', 'ln']);
      const U = { sin: L`\sin x`, cos: L`\cos x`, exp: 'e^{x}', ln: L`\ln x` }[fk];
      const UP = { sin: L`\cos x`, cos: L`-\sin x`, exp: 'e^{x}', ln: L`\frac{1}{x}` }[fk];
      let numer, factored;
      if (fk === 'sin') {
        ans = L`\frac{x\cos x-${n}\sin x}{${den}}`;
        w = [L`\frac{x\cos x+${n}\sin x}{${den}}`, L`\frac{${n}\sin x-x\cos x}{${den}}`, L`\frac{\cos x}{${lowx}}`];
        numer = L`\cos x\cdot ${xn}-\sin x\cdot ${lowx}`; factored = L`${xm}(x\cos x-${n}\sin x)`;
      } else if (fk === 'cos') {
        ans = L`-\frac{x\sin x+${n}\cos x}{${den}}`;
        w = [L`\frac{x\sin x-${n}\cos x}{${den}}`, L`\frac{${n}\cos x-x\sin x}{${den}}`, L`-\frac{\sin x}{${lowx}}`];
        numer = L`-\sin x\cdot ${xn}-\cos x\cdot ${lowx}`; factored = L`-${xm}(x\sin x+${n}\cos x)`;
      } else if (fk === 'exp') {
        ans = L`\frac{xe^{x}-${n}e^{x}}{${den}}`;
        w = [L`\frac{xe^{x}+${n}e^{x}}{${den}}`, L`\frac{${n}e^{x}-xe^{x}}{${den}}`, L`\frac{e^{x}}{${lowx}}`];
        numer = L`e^{x}\cdot ${xn}-e^{x}\cdot ${lowx}`; factored = L`${xm}(xe^{x}-${n}e^{x})`;
      } else {
        ans = L`\frac{1-${n}\ln x}{${den}}`;
        w = [L`\frac{${n}\ln x-1}{${den}}`, L`\frac{1+${n}\ln x}{${den}}`, L`\frac{1}{${n}x^{${n}}}`];
        numer = L`\frac{1}{x}\cdot ${xn}-\ln x\cdot ${lowx}`; factored = L`${xm}(1-${n}\ln x)`;
      }
      f = L`\frac{${U}}{${xn}}`;
      steps = [
        uv(U, xn, UP, lowx),
        L`ჩავსვათ: $\frac{${numer}}{(${xn})^2}=\frac{${numer}}{${x2n}}$.`,
        L`მრიცხველში გავიტანოთ $${xm}$ ფრჩხილებს გარეთ: $\frac{${factored}}{${x2n}}$.`,
        L`შევკვეცოთ $${xm}$-ზე ($${x2n}:${xm}=${den}$): $${ans}$.`,
      ];
    } else if (kind === 'xk') {
      const k = o.k ?? R(1, 9);
      const v = `x^{2}+${k}`, den = L`(${v})^2`;
      f = L`\frac{x}{${v}}`; ans = L`\frac{${k}-x^{2}}{${den}}`;
      w = [L`\frac{x^{2}-${k}}{${den}}`, L`\frac{1}{2x}`, L`\frac{3x^{2}+${k}}{${den}}`];
      steps = [
        uv('x', v, '1', '2x'),
        L`ჩავსვათ: $\frac{1\cdot(${v})-x\cdot 2x}{${den}}$.`,
        L`მრიცხველი: $x^{2}+${k}-2x^{2}=${k}-x^{2}$.`,
        L`პასუხი: $${ans}$.`,
      ];
    } else {
      const n = o.n ?? R(2, 4);
      const d = n + xp(n - 1);
      f = L`\frac{x^{${n}}}{e^{x}}`; ans = L`\frac{${d}-x^{${n}}}{e^{x}}`;
      w = [L`\frac{${d}+x^{${n}}}{e^{x}}`, L`\frac{${d}}{e^{x}}`, L`\frac{x^{${n}}-${d}}{e^{x}}`];
      steps = [
        uv(`x^{${n}}`, 'e^{x}', d, 'e^{x}'),
        L`ჩავსვათ: $\frac{${d}\cdot e^{x}-x^{${n}}\cdot e^{x}}{(e^{x})^2}=\frac{e^{x}(${d}-x^{${n}})}{e^{2x}}$.`,
        L`შევკვეცოთ $e^{x}$-ზე: $${ans}$.`,
      ];
    }
    return mc(head + L`$\left(${f}\right)'=$`, ans, w, S(QUOT_RULE, ...steps));
  }

  // ───────────────────────── XI. რთული ფუნქციის წარმოებული ─────────────────────────
  const CHAIN_RULE = L`რთული ფუნქციის წარმოებული: $\big(f(g(x))\big)'=f'(g(x))\cdot g'(x)$ — გარე ფუნქციის წარმოებული (შიგა ფუნქცია უცვლელად რჩება) მრავლდება შიგა ფუნქციის წარმოებულზე.`;
  function t11(o = {}) {
    const head = 'რთული ფუნქციის გაწარმოების წესის გამოყენებით იპოვეთ წარმოებული: ';
    const kind = o.kind || pick(['cos', 'sin', 'exp', 'exp', 'ln', 'pow', 'pow', 'expn']);
    const k = o.k ?? R(2, 9);
    let f, ans, w, inner, gp, outer, mult;
    switch (kind) {
      case 'cos':
        f = L`\cos ${k}x`; ans = L`-${k}\sin ${k}x`;
        w = [L`${k}\sin ${k}x`, L`-\sin ${k}x`, L`${k}\cos ${k}x`];
        inner = `${k}x`; gp = String(k);
        outer = L`გარე ფუნქცია $\cos t$, $(\cos t)'=-\sin t$, ანუ $-\sin ${k}x$`;
        mult = L`-\sin ${k}x\cdot ${k}`; break;
      case 'sin':
        f = L`\sin ${k}x`; ans = L`${k}\cos ${k}x`;
        w = [L`-${k}\cos ${k}x`, L`\cos ${k}x`, L`${k}\sin ${k}x`];
        inner = `${k}x`; gp = String(k);
        outer = L`გარე ფუნქცია $\sin t$, $(\sin t)'=\cos t$, ანუ $\cos ${k}x$`;
        mult = L`\cos ${k}x\cdot ${k}`; break;
      case 'exp': {
        let m = o.m;
        if (m === undefined) do { m = nz(-5, 9); } while (m === 1 || m === -1);
        const e = `e^{${m}x}`;
        f = e; ans = m + e;
        w = [L`${m}x\,e^{${m}x-1}`, e, (m < 0 ? '-' : '') + L`\frac{1}{${Math.abs(m)}}` + e, -m + e];
        inner = `${m}x`; gp = String(m);
        outer = L`გარე ფუნქცია $e^t$, $(e^t)'=e^t$, ანუ $${e}$`;
        mult = L`${e}\cdot ${pn(m)}`; break;
      }
      case 'ln':
        f = L`\ln ${k}x`; ans = L`\frac{1}{x}`;
        w = [L`\frac{${k}}{x}`, L`\frac{1}{${k}x}`, L`${k}\ln x`];
        inner = `${k}x`; gp = String(k);
        outer = L`გარე ფუნქცია $\ln t$, $(\ln t)'=\frac{1}{t}$, ანუ $\frac{1}{${k}x}$`;
        mult = L`\frac{1}{${k}x}\cdot ${k}=\frac{${k}}{${k}x}`; break;
      case 'pow': {
        const a = o.a ?? R(2, 5), b = o.b ?? nz(-5, 5), n = o.n ?? R(2, 5);
        const inn = `(${lin(a, b)})`, pw = (p) => (p === 1 ? inn : `${inn}^{${p}}`);
        f = pw(n); ans = n * a + pw(n - 1);
        w = [n + pw(n - 1), n * a + pw(n), a + pw(n - 1)];
        inner = lin(a, b); gp = String(a);
        outer = L`გარე ფუნქცია $t^{${n}}$, $(t^{${n}})'=${n}${xp(n - 1, 't')}$, ანუ $${n}${pw(n - 1)}$`;
        mult = L`${n}${pw(n - 1)}\cdot ${a}`; break;
      }
      default: {
        const n = o.n ?? R(2, 4);
        f = `e^{x^{${n}}}`; ans = n + xp(n - 1) + `e^{x^{${n}}}`;
        w = [`x^{${n}}e^{x^{${n}}-1}`, `e^{${n}${xp(n - 1)}}`, `e^{x^{${n}}}`];
        inner = `x^{${n}}`; gp = n + xp(n - 1);
        outer = L`გარე ფუნქცია $e^t$, $(e^t)'=e^t$, ანუ $e^{x^{${n}}}$`;
        mult = L`e^{x^{${n}}}\cdot ${gp}`;
      }
    }
    return mc(head + L`$\left(${f}\right)'=$`, ans, w, S(
      CHAIN_RULE,
      L`შიგა ფუნქცია: $t=${inner}$, მისი წარმოებული $t'=${gp}$.`,
      outer + '.',
      L`გადავამრავლოთ: $${mult}=${ans}$.`
    ));
  }

  // ─────────────── XII. უდიდესი/უმცირესი მნიშვნელობა სეგმენტზე ───────────────
  function t12(o = {}) {
    const kind = o.kind || pick(['lin', 'lin', 'sq', 'cube', 'quad', 'exp', 'sqrt', 'inv', 'ln']);
    const isMax = o.isMax ?? Math.random() < 0.5;
    const seg = (lo, d) => { if (o.a !== undefined) { a = o.a; b = o.b; } else { a = lo; b = lo + d; } };
    const word = isMax ? 'უდიდესი' : 'უმცირესი';
    const THEORY = 'სეგმენტზე უწყვეტი ფუნქცია თავის უდიდეს და უმცირეს მნიშვნელობებს აღწევს ან სეგმენტის ბოლოებში, ან კრიტიკულ წერტილებში (სადაც $f\'(x)=0$).';
    if (kind === 'ln') {
      const n = o.n ?? R(2, 4);
      return mc(
        L`$f(x)=\ln x$ ფუნქციის ${word} მნიშვნელობა $[1;e^{${n}}]$ სეგმენტზე ტოლია:`,
        isMax ? String(n) : '0', [isMax ? '0' : String(n), `e^{${n}}`, '1', 'e'],
        S(
          THEORY,
          L`$f'(x)=\frac{1}{x}>0$, ანუ ფუნქცია ზრდადია და კრიტიკული წერტილები არ აქვს.`,
          L`მნიშვნელობები ბოლოებში: $f(1)=\ln 1=0$, $f(e^{${n}})=\ln e^{${n}}=${n}$.`,
          L`${word} მნიშვნელობა: $${isMax ? n : 0}$.`
        )
      );
    }
    let f, a, b, F, crit = [], dTex, mono;
    switch (kind) {
      case 'lin': {
        const p = o.p ?? nz(-5, 5), q = o.q ?? R(-9, 9);
        f = lin(p, q); F = (x) => p * x + q; seg(R(-2, 3), R(1, 4));
        dTex = String(p); mono = p > 0 ? 'ზრდადია' : 'კლებადია'; break;
      }
      case 'sq': f = 'x^{2}'; F = (x) => x * x; seg(R(-4, 3), R(1, 4)); crit = [0]; dTex = '2x'; break;
      case 'cube': f = 'x^{3}'; F = (x) => x ** 3; seg(R(-3, 1), R(1, 3)); dTex = L`3x^{2}\ge 0`; mono = 'ზრდადია'; break;
      case 'quad': {
        const k = o.k ?? 2 * nz(-4, 4);
        f = poly([[1, 'x^{2}'], [k, 'x']]); F = (x) => x * x + k * x; seg(R(-4, 3), R(2, 4)); crit = [-k / 2];
        dTex = lin(2, k); break;
      }
      case 'exp': {
        const c = o.c ?? pick([2, 3]);
        f = `${c}^{x}`; F = (x) => c ** x; seg(R(0, 2), R(1, 2));
        dTex = L`${c}^{x}\ln ${c}>0`; mono = 'ზრდადია'; break;
      }
      case 'sqrt': {
        const m = o.m ?? R(0, 3), n = o.n ?? R(m + 1, 6);
        f = L`\sqrt{x}`; F = (x) => Math.round(Math.sqrt(x)); a = m * m; b = n * n;
        dTex = L`\frac{1}{2\sqrt{x}}>0`; mono = 'ზრდადია'; break;
      }
      default: {
        const k = o.k ?? pick([6, 8, 12, 24, 30, 36, 60]);
        const divs = [];
        for (let i = 1; i <= k; i++) if (k % i === 0 && i <= 12) divs.push(i);
        if (o.a !== undefined) { a = o.a; b = o.b; }
        else do { a = pick(divs); b = pick(divs); } while (a >= b);
        f = L`\frac{${k}}{x}`; F = (x) => k / x;
        dTex = L`-\frac{${k}}{x^{2}}<0`; mono = 'კლებადია';
      }
    }
    const inside = crit.filter((x) => x > a && x < b);
    const pts = [a, b, ...inside];
    const vals = pts.map(F);
    const ans = isMax ? Math.max(...vals) : Math.min(...vals);
    let critStep;
    if (mono) critStep = L`$f'(x)=${dTex}$ — ფუნქცია სეგმენტზე ${mono}, ამიტომ საკმარისია ბოლოების შემოწმება.`;
    else {
      const c0 = crit[0];
      critStep = L`$f'(x)=${dTex}=0$ $\Rightarrow$ $x=${c0}$. ` +
        (inside.length ? L`ეს წერტილი ეკუთვნის $[${a};${b}]$ სეგმენტს, ამიტომ მასაც ვამოწმებთ.` : L`ეს წერტილი არ არის $(${a};${b})$ შუალედში, ამიტომ ვამოწმებთ მხოლოდ ბოლოებს.`);
    }
    const list = pts.map((x) => L`$f(${x})=${F(x)}$`).join(', ');
    return mcNum(
      L`$f(x)=${f}$ ფუნქციის ${word} მნიშვნელობა $[${a};${b}]$ სეგმენტზე ტოლია:`,
      ans, [...vals, a, b, isMax ? ans + Math.abs(b) : ans - Math.abs(a)],
      S(THEORY, critStep, `მნიშვნელობები: ${list}.`, `მათგან ${word}: $${ans}$.`)
    );
  }

  // ───────────────────────── XIII. განუსაზღვრელი ინტეგრალი ─────────────────────────
  function t13(o = {}) {
    const kind = o.kind || pick(['pow', 'lin', 'cos', 'sin', 'exp', 'inv', 'sqrt', 'invn', 'const', 'quad']);
    const k = o.k ?? R(2, 9);
    const C = ' + C';
    let f, integrand, ans, w, steps;
    const tab = (rule) => L`ცხრილიდან: $${rule}$.`;
    const KOUT = L`მუდმივი მამრავლი გადის ინტეგრალის ნიშნის გარეთ: $\int k f(x)\,dx=k\int f(x)\,dx$.`;
    switch (kind) {
      case 'pow': {
        const n = o.n ?? R(2, 9);
        integrand = `x^{${n}}`; f = `x^{${n}}\\,dx`; ans = L`\frac{x^{${n + 1}}}{${n + 1}}`;
        w = [n + xp(n - 1), `x^{${n + 1}}`, L`\frac{x^{${n}}}{${n}}`];
        steps = [tab(L`\int x^n\,dx=\frac{x^{n+1}}{n+1}+C`) + ' (ხარისხის მაჩვენებელი 1-ით იზრდება და ვყოფთ ახალ მაჩვენებელზე).',
          L`აქ $n=${n}$: $\int x^{${n}}dx=\frac{x^{${n}+1}}{${n}+1}+C=${ans}+C$.`];
        break;
      }
      case 'lin': {
        const a = o.a ?? 2 * R(1, 4), b = o.b ?? nz(-9, 9);
        integrand = lin(a, b); f = L`(${integrand})\,dx`; ans = poly([[a / 2, 'x^{2}'], [b, 'x']]);
        w = [poly([[a, 'x^{2}'], [b, 'x']]), String(a), poly([[a / 2, 'x^{2}']])];
        steps = [
          L`ჯამის ინტეგრალი უდრის ინტეგრალების ჯამს: $\int(${integrand})dx=${a}\int x\,dx${b < 0 ? '-' : '+'}${Math.abs(b)}\int dx$.`,
          tab(L`\int x\,dx=\frac{x^2}{2},\ \ \int dx=x`),
          L`$${a}\cdot\frac{x^2}{2}${b < 0 ? '-' : '+'}${Math.abs(b)}x+C=${ans}+C$.`,
        ];
        break;
      }
      case 'cos':
        integrand = L`${k}\cos x`; f = L`${k}\cos x\,dx`; ans = L`${k}\sin x`;
        w = [L`-${k}\sin x`, L`${k}\cos x`, L`-${k}\cos x`];
        steps = [KOUT, tab(L`\int\cos x\,dx=\sin x+C`), L`$${k}\int\cos x\,dx=${ans}+C$.`];
        break;
      case 'sin':
        integrand = L`${k}\sin x`; f = L`${k}\sin x\,dx`; ans = L`-${k}\cos x`;
        w = [L`${k}\cos x`, L`-${k}\sin x`, L`${k}\sin x`];
        steps = [KOUT, tab(L`\int\sin x\,dx=-\cos x+C`) + ' (ყურადღება ნიშანზე!)', L`$${k}\int\sin x\,dx=${k}\cdot(-\cos x)+C=${ans}+C$.`];
        break;
      case 'exp':
        integrand = `${k}e^{x}`; f = L`${k}e^{x}\,dx`; ans = `${k}e^{x}`;
        w = [L`${k}x\,e^{x}`, L`\frac{${k}e^{x+1}}{x+1}`, 'e^{x}'];
        steps = [KOUT, tab(L`\int e^x\,dx=e^x+C`), L`$${k}\int e^{x}dx=${ans}+C$.`];
        break;
      case 'inv':
        integrand = L`\frac{${k}}{x}`; f = L`\frac{${k}\,dx}{x}`; ans = L`${k}\ln|x|`;
        w = [L`-\frac{${k}}{x^{2}}`, `${k}x`, L`\frac{${k}}{x^{2}}`];
        steps = [KOUT, tab(L`\int\frac{dx}{x}=\ln|x|+C`) + L` (აქ $\int x^n dx$-ის ფორმულა არ გამოდგება, რადგან $n=-1$).`, L`$${k}\int\frac{dx}{x}=${ans}+C$.`];
        break;
      case 'sqrt': {
        const m = o.m ?? R(1, 3), kk = 3 * m;
        integrand = L`${kk}\sqrt{x}`; f = L`${kk}\sqrt{x}\,dx`; ans = `${2 * m}x^{3/2}`;
        w = [`${frac(3 * kk, 2)}x^{3/2}`, L`\frac{${kk}}{2\sqrt{x}}`, `${kk}x^{3/2}`];
        steps = [
          KOUT,
          L`ჩავწეროთ ხარისხის სახით: $\sqrt{x}=x^{1/2}$.`,
          L`$\int x^{1/2}dx=\frac{x^{1/2+1}}{1/2+1}=\frac{x^{3/2}}{3/2}=\frac{2}{3}x^{3/2}$.`,
          L`$${kk}\cdot\frac{2}{3}x^{3/2}+C=${ans}+C$.`,
        ];
        break;
      }
      case 'invn': {
        const n = o.n ?? R(2, 5);
        const d = (n - 1 === 1 ? '' : n - 1) + xp(n - 1);
        integrand = L`\frac{1}{x^{${n}}}`; f = L`\frac{dx}{x^{${n}}}`; ans = L`-\frac{1}{${d}}`;
        w = [L`\frac{1}{${d}}`, L`\ln x^{${n}}`, L`-\frac{${n}}{x^{${n + 1}}}`];
        steps = [
          L`ჩავწეროთ ხარისხის სახით: $\frac{1}{x^{${n}}}=x^{-${n}}$.`,
          tab(L`\int x^n\,dx=\frac{x^{n+1}}{n+1}+C`) + L` აქ $n=-${n}$.`,
          L`$\int x^{-${n}}dx=\frac{x^{-${n}+1}}{-${n}+1}+C=\frac{x^{-${n - 1}}}{-${n - 1}}+C=${ans}+C$.`,
        ];
        break;
      }
      case 'const':
        integrand = String(k); f = L`${k}\,dx`; ans = `${k}x`;
        w = [String(k), L`\frac{x}{${k}}`, `${k}x^{2}`];
        steps = [tab(L`\int k\,dx=kx+C`) + ' (მუდმივის პირველადი არის ეს მუდმივი გამრავლებული $x$-ზე).', L`$\int ${k}\,dx=${ans}+C$.`];
        break;
      default: {
        const a = o.a ?? 3 * R(1, 3), b = o.b ?? 2 * nz(-3, 3), c = o.c ?? nz(-9, 9);
        integrand = poly([[a, 'x^{2}'], [b, 'x'], [c, '']]);
        f = L`(${integrand})\,dx`;
        ans = poly([[a / 3, 'x^{3}'], [b / 2, 'x^{2}'], [c, 'x']]);
        w = [poly([[a, 'x^{3}'], [b, 'x^{2}'], [c, 'x']]), poly([[2 * a, 'x'], [b, '']]), poly([[a / 3, 'x^{3}'], [b, 'x^{2}'], [c, 'x']])];
        const sg = (v) => (v < 0 ? '-' : '+') + Math.abs(v);
        steps = [
          L`ვაინტეგრებთ თითოეულ წევრს ცალ-ცალკე, ფორმულით $\int x^n\,dx=\frac{x^{n+1}}{n+1}+C$.`,
          L`$${a}\int x^2dx${sg(b)}\int x\,dx${sg(c)}\int dx=${a}\cdot\frac{x^3}{3}${sg(b)}\cdot\frac{x^2}{2}${sg(c)}x+C$.`,
          L`გავამარტივოთ: $${ans}+C$.`,
        ];
      }
    }
    steps.push(L`შემოწმება: პასუხის წარმოებული უნდა მოგვცეს ინტეგრალქვეშა ფუნქცია — $(${ans})'=${integrand}$. ✓`);
    return mc(L`გამოთვალეთ განუსაზღვრელი ინტეგრალი: $\displaystyle\int ${f}=$`, ans + C, w.map((s) => s + C), S(...steps));
  }

  // ───────────────────────── XIV. განსაზღვრული ინტეგრალი ─────────────────────────
  const NL = L`ნიუტონ–ლაიბნიცის ფორმულა: $\displaystyle\int_a^b f(x)\,dx=F(b)-F(a)$, სადაც $F$ არის $f$-ის პირველადი ($F'=f$).`;
  // F(x)-ის ჩასმის ნაბიჯები: Fs(x) — ჩასმის ჩანაწერი, Fv(x) — რიცხვი
  function nlSteps(Ftex, Fs, Fv, lo, hi) {
    const vb = Fv(hi), va = Fv(lo);
    return [
      L`პირველადი: $F(x)=${Ftex}$.`,
      L`$F(${hi})=${Fs(hi)}=${rat(vb)}$, $\ F(${lo})=${Fs(lo)}=${rat(va)}$.`,
      L`$F(${hi})-F(${lo})=${rat(vb)}-${va < 0 ? '(' + rat(va) + ')' : rat(va)}=${rat(vb - va)}$.`,
    ];
  }
  function t14(o = {}) {
    const kind = o.kind || pick(['x', 'x2', 'kx', 'trig', 'lin', 'inv', 'poly', 'odd']);
    let lo, hi, f, ans, cands, steps;
    const AB = (lo0, d) => (o.a !== undefined ? [o.a, o.b] : [lo0, lo0 + d]);
    switch (kind) {
      case 'x': {
        const [a, b] = AB(R(0, 3), 2 * R(1, 3));
        lo = a; hi = b; f = 'x'; ans = (b * b - a * a) / 2;
        cands = [b * b - a * a, b * b / 2, b - a];
        steps = nlSteps(L`\frac{x^2}{2}`, (x) => L`\frac{${pn(x)}^2}{2}`, (x) => x * x / 2, lo, hi); break;
      }
      case 'x2': {
        const [a, b] = AB(R(0, 2), 3);
        lo = a; hi = b; f = 'x^{2}'; ans = (b ** 3 - a ** 3) / 3;
        cands = [b ** 3 - a ** 3, b * b - a * a, b ** 3 / 3];
        steps = nlSteps(L`\frac{x^3}{3}`, (x) => L`\frac{${pn(x)}^3}{3}`, (x) => x ** 3 / 3, lo, hi); break;
      }
      case 'kx': {
        const k = o.k ?? 2 * R(1, 3), [a, b] = AB(R(0, 3), R(1, 3));
        lo = a; hi = b; f = `${k}x`; ans = (k * (b * b - a * a)) / 2;
        cands = [k * (b * b - a * a), k * (b - a), (k * b * b) / 2];
        steps = nlSteps(L`${k}\cdot\frac{x^2}{2}=${poly([[k / 2, 'x^{2}']])}`, (x) => L`${k / 2 === 1 ? '' : k / 2 + L`\cdot `}${pn(x)}^2`, (x) => (k / 2) * x * x, lo, hi); break;
      }
      case 'trig': {
        const k = o.k ?? R(2, 6);
        const fn = o.fn || pick(['sin', 'cos']), full = o.full ?? Math.random() < 0.5;
        lo = 0; hi = full ? L`\pi` : L`\frac{\pi}{2}`;
        f = `${k}\\${fn} x`;
        const cosv = full ? -1 : 0, sinv = full ? 0 : 1;
        if (fn === 'sin') {
          ans = -k * cosv + k;
          steps = [
            L`პირველადი: $F(x)=-${k}\cos x$ (რადგან $(-\cos x)'=\sin x$).`,
            L`$F(${hi})=-${k}\cos ${hi}=-${k}\cdot ${pn(cosv)}=${-k * cosv}$, $\ F(0)=-${k}\cos 0=-${k}\cdot 1=-${k}$.`,
            L`$F(${hi})-F(0)=${-k * cosv}-(-${k})=${ans}$.`,
          ];
        } else {
          ans = k * sinv;
          steps = [
            L`პირველადი: $F(x)=${k}\sin x$ (რადგან $(\sin x)'=\cos x$).`,
            L`$F(${hi})=${k}\sin ${hi}=${k}\cdot ${sinv}=${k * sinv}$, $\ F(0)=${k}\sin 0=0$.`,
            L`$F(${hi})-F(0)=${k * sinv}-0=${ans}$.`,
          ];
        }
        cands = [2 * k, k, 0, -k, -2 * k]; break;
      }
      case 'lin': {
        const p = o.p ?? 2 * R(1, 3), q = o.q ?? R(1, 5), [a, b] = AB(R(0, 2), R(1, 3));
        lo = a; hi = b; f = `(${lin(p, q)})`;
        ans = (p * (b * b - a * a)) / 2 + q * (b - a);
        cands = [p * (b * b - a * a) + q * (b - a), (p * b * b) / 2 + q * b, p * (b - a) + q];
        steps = nlSteps(poly([[p / 2, 'x^{2}'], [q, 'x']]),
          (x) => L`${p / 2 === 1 ? '' : p / 2 + L`\cdot `}${pn(x)}^2+${q}\cdot ${pn(x)}`, (x) => (p / 2) * x * x + q * x, lo, hi); break;
      }
      case 'inv': {
        const n = o.n ?? R(1, 4);
        lo = 1; hi = n === 1 ? 'e' : `e^{${n}}`; f = null; ans = n;
        cands = [n + 1, n - 1, 0, 2 * n];
        steps = [
          L`პირველადი: $F(x)=\ln|x|$ (რადგან $(\ln x)'=\frac{1}{x}$).`,
          L`$F(${hi})=\ln ${hi}=${n}$ (ლოგარითმის განმარტებით $\ln e^{n}=n$), $\ F(1)=\ln 1=0$.`,
          L`$F(${hi})-F(1)=${n}-0=${n}$.`,
        ];
        break;
      }
      case 'poly': {
        const a = o.a ?? R(1, 3), c = o.c ?? R(1, 5), b = o.b ?? R(1, 3);
        lo = 0; hi = b; f = `(${poly([[3 * a, 'x^{2}'], [c, '']])})`;
        ans = a * b ** 3 + c * b;
        cands = [3 * a * b ** 3 + c * b, a * b ** 3, a * b ** 3 + c];
        steps = nlSteps(L`${3 * a}\cdot\frac{x^3}{3}+${c}x=${poly([[a, 'x^{3}'], [c, 'x']])}`,
          (x) => L`${a === 1 ? '' : a + L`\cdot `}${pn(x)}^3+${c}\cdot ${pn(x)}`, (x) => a * x ** 3 + c * x, lo, hi); break;
      }
      default: {
        const n = o.n ?? pick([1, 3, 5]), a = o.a ?? R(1, 3);
        lo = -a; hi = a; f = xp(n); ans = 0;
        cands = [(2 * a ** (n + 1)) / (n + 1), a ** (n + 1), -(a ** (n + 1)), a ** (n + 1) / (n + 1)];
        steps = nlSteps(L`\frac{x^{${n + 1}}}{${n + 1}}`, (x) => L`\frac{${pn(x)}^{${n + 1}}}{${n + 1}}`, (x) => x ** (n + 1) / (n + 1), lo, hi);
        steps.push(L`შენიშვნა: $${xp(n)}$ კენტი ფუნქციაა, ხოლო საზღვრები სიმეტრიულია ($-${a}$-დან $${a}$-მდე), ამიტომ ასეთი ინტეგრალი ყოველთვის $0$-ის ტოლია.`);
      }
    }
    const integrand = f === null ? L`\frac{dx}{x}` : L`${f}\,dx`;
    return mcNum(
      L`გამოთვალეთ განსაზღვრული ინტეგრალი: $\displaystyle\int_{${lo}}^{${hi}}${integrand}=$`,
      ans, cands, S(NL, ...steps)
    );
  }

  // ───────────────────────── XV. ფიგურის ფართობი ─────────────────────────
  // ამოცანას ერთვის ნახაზის პარამეტრები (გრაფიკი დაშტრიხული ფართობით), იხ. theory.js plot()
  function withPlot(prob, f, a, b) {
    const lo = Math.min(a, 0), hi = Math.max(b, 0), w = hi - lo || 1;
    let ymin = 0, ymax = 0;
    for (let i = 0; i <= 60; i++) { const y = f(a + ((b - a) * i) / 60); ymin = Math.min(ymin, y); ymax = Math.max(ymax, y); }
    const h = ymax - ymin || 1;
    // თუ წირი ღერძს სწორედ ამ წერტილში კვეთს, წარწერას ოდნავ შიგნით ვწევთ, რომ წირმა არ გადაფაროს
    const tick = (x) => [x, String(x).replace('-', '−'), Math.abs(f(x)) < 1e-9 ? (x < 0 ? 11 : -11) : 0];
    prob.plot = {
      xmin: lo - 0.22 * w, xmax: hi + 0.28 * w, ymin: ymin - 0.12 * h, ymax: ymax + 0.22 * h, f, a, b,
      vlines: [a, b].filter((x) => Math.abs(f(x)) > 1e-9), ticks: [a, b].filter((x) => x !== 0).map(tick),
    };
    return prob;
  }
  function t15(o = {}) {
    const kind = o.kind || pick(['kx2', 'kx2', 'kx', 'x2c', 'lin', 'cap', 'cap', 'const']);
    const lines = (p, q) => (p === 0 && (o.single ?? Math.random() < 0.6)
      ? L`და $x=${q}$ წრფით`
      : L`და $x=${p}$, $x=${q}$ წრფეებით`);
    const fixed = o.q !== undefined;
    let curve, fx, fn, p, q, ans, cands, steps, txt;
    switch (kind) {
      case 'kx2': {
        let k = o.k;
        if (fixed) { p = o.p; q = o.q; }
        else do { k = R(1, 3); p = R(0, 2); q = p + R(1, 4); } while ((k * (q ** 3 - p ** 3)) % 3);
        fx = poly([[k, 'x^{2}']]); fn = (x) => k * x * x;
        curve = L`$y=${fx}$ პარაბოლით`;
        ans = (k * (q ** 3 - p ** 3)) / 3; cands = [k * (q ** 3 - p ** 3), (k * (q * q - p * p)) / 2, k * q * q];
        steps = nlSteps((k === 1 ? '' : k) + L`\frac{x^3}{3}`, (x) => L`\frac{${k === 1 ? '' : k + L`\cdot `}${x}^3}{3}`, (x) => (k * x ** 3) / 3, p, q); break;
      }
      case 'kx': {
        const k = o.k ?? R(1, 6); p = 0;
        if (fixed) q = o.q;
        else do { q = R(2, 6); } while ((k * q * q) % 2);
        fx = poly([[k, 'x']]); fn = (x) => k * x;
        curve = L`$y=${fx}$ წრფით`;
        ans = (k * q * q) / 2; cands = [k * q * q, k * q, q * q];
        steps = nlSteps((k === 1 ? '' : k) + L`\frac{x^2}{2}`, (x) => L`\frac{${k === 1 ? '' : k + L`\cdot `}${x}^2}{2}`, (x) => (k * x * x) / 2, p, q); break;
      }
      case 'x2c': {
        const c = o.c ?? R(1, 5); p = 0; q = o.q ?? pick([3, 3, 6]);
        fx = `x^{2}+${c}`; fn = (x) => x * x + c;
        curve = L`$y=${fx}$ პარაბოლით`;
        ans = q ** 3 / 3 + c * q; cands = [q ** 3 + c * q, q ** 3 / 3, q * q + c];
        steps = nlSteps(L`\frac{x^3}{3}+${c}x`, (x) => L`\frac{${x}^3}{3}+${c}\cdot ${x}`, (x) => x ** 3 / 3 + c * x, p, q); break;
      }
      case 'lin': {
        const m = o.m ?? R(1, 4), c = o.c ?? R(1, 5);
        if (fixed) { p = o.p; q = o.q; }
        else do { p = R(0, 2); q = p + R(1, 3); } while ((m * (q * q - p * p)) % 2);
        fx = lin(m, c); fn = (x) => m * x + c;
        curve = L`$y=${fx}$ წრფით`;
        ans = (m * (q * q - p * p)) / 2 + c * (q - p); cands = [m * (q * q - p * p) + c * (q - p), (m * q * q) / 2 + c * q, m * q + c];
        steps = nlSteps((m === 1 ? '' : m) + L`\frac{x^2}{2}+${c}x`, (x) => L`\frac{${m === 1 ? '' : m + L`\cdot `}${x}^2}{2}+${c}\cdot ${x}`, (x) => (m * x * x) / 2 + c * x, p, q); break;
      }
      case 'cap': {
        let r = o.r, k = o.k;
        if (r === undefined) do { r = R(1, 3); k = R(1, 6); } while ((k * r ** 3) % 3 || k * r * r > 30);
        const c = k * r * r, kx = poly([[k, 'x^{2}']]);
        const Fr = c * r - (k * r ** 3) / 3;
        ans = (4 * k * r ** 3) / 3;
        txt = L`$y=${c}-${kx}$ პარაბოლით და $Ox$ ღერძით შემოსაზღვრული ფიგურის ფართობი ტოლია:`;
        cands = [ans / 2, 2 * c * r, 4 * k * r ** 3, ans + c];
        return withPlot(mcNum(txt, ans, cands, S(
          L`ვიპოვოთ პარაბოლის $Ox$ ღერძთან გადაკვეთის წერტილები: $${c}-${kx}=0$ $\Rightarrow$ $x^2=${r * r}$ $\Rightarrow$ $x=\pm${r}$.`,
          L`$[-${r};${r}]$ შუალედზე პარაბოლა $Ox$ ღერძის ზემოთაა, ამიტომ $S=\displaystyle\int_{-${r}}^{${r}}(${c}-${kx})\,dx$.`,
          L`ფუნქცია ლუწია, ამიტომ $S=2\displaystyle\int_{0}^{${r}}(${c}-${kx})\,dx$; პირველადი: $F(x)=${c}x-${poly([[k, L`\frac{x^3}{3}`]])}$.`,
          L`$F(${r})=${c}\cdot ${r}-\frac{${k === 1 ? '' : k + L`\cdot `}${r}^3}{3}=${c * r}-${rat((k * r ** 3) / 3)}=${rat(Fr)}$, $\ F(0)=0$.`,
          L`$S=2\cdot ${rat(Fr)}=${ans}$.`
        )), (x) => c - k * x * x, -r, r);
      }
      default: {
        const c = o.c ?? R(2, 9);
        if (fixed) { p = o.p; q = o.q; } else { p = R(0, 3); q = p + R(1, 4); }
        fx = String(c); fn = () => c;
        curve = L`$y=${c}$ წრფით`;
        ans = c * (q - p); cands = [c, q - p, c * q, c + q - p];
        steps = nlSteps(`${c}x`, (x) => L`${c}\cdot ${x}`, (x) => c * x, p, q);
        steps.push(L`(ფიგურა მართკუთხედია: სიგანე $${q}-${p}=${q - p}$, სიმაღლე $${c}$, ფართობი $${c}\cdot ${q - p}=${ans}$.)`);
      }
    }
    txt = `${curve}, $Ox$ ღერძით ${lines(p, q)} შემოსაზღვრული ფიგურის ფართობი ტოლია:`;
    return withPlot(mcNum(txt, ans, cands, S(
      L`$[${p};${q}]$ შუალედზე $f(x)=${fx}\ge 0$ (გრაფიკი $Ox$ ღერძის ზემოთაა), ამიტომ ფართობი ტოლია განსაზღვრული ინტეგრალის: $S=\displaystyle\int_{${p}}^{${q}}(${fx})\,dx$.`,
      ...steps,
      L`$S=${ans}$.`
    )), fn, p, q);
  }

  // ───────────────────────── XVI. კერძო წარმოებულები ─────────────────────────
  const fmt2 = (ts) => poly(ts.map((t) => [t.c, xp(t.i, 'x') + xp(t.j, 'y')]));
  const comb = (ts) => {
    const m = new Map();
    for (const t of ts) {
      const key = t.i + ',' + t.j;
      const e = m.get(key);
      if (e) e.c += t.c; else m.set(key, { ...t });
    }
    return [...m.values()].filter((t) => t.c !== 0);
  };
  const has = (t, v) => (v === 'x' ? t.i > 0 : t.j > 0);
  const dterm = (t, v, mul = true, drop = true) => (v === 'x'
    ? { c: mul ? t.c * t.i : t.c, i: drop ? t.i - 1 : t.i, j: t.j }
    : { c: mul ? t.c * t.j : t.c, i: t.i, j: drop ? t.j - 1 : t.j });
  const d2 = (ts, v) => ts.filter((t) => has(t, v)).map((t) => dterm(t, v));

  function t16(opt = {}) {
    for (let tries = 0; tries < 100; tries++) {
      const nT = R(2, 3);
      const terms = opt.terms ? opt.terms.map(([c, i, j]) => ({ c, i, j })) : [], keys = new Set();
      while (!opt.terms && terms.length < nT) {
        const i = R(0, 4), j = R(0, 4);
        if (i + j < 1 || i + j > 6 || keys.has(i + ',' + j)) continue;
        keys.add(i + ',' + j);
        terms.push({ c: Math.random() < 0.75 ? R(1, 7) : -R(1, 7), i, j });
      }
      const v = opt.v || pick(['x', 'y']);
      const o = v === 'x' ? 'y' : 'x';
      if (!terms.some((t) => has(t, v))) continue;
      const ans = fmt2(comb(d2(terms, v)));
      const wrongs = [
        fmt2(comb(d2(terms, o))),
        fmt2(comb(terms.map((t) => (has(t, v) ? dterm(t, v) : t)))),
        fmt2(comb(terms.filter((t) => has(t, v)).map((t) => dterm(t, v, false)))),
        fmt2(comb([...d2(terms, v), ...d2(terms, o)])),
        fmt2(comb(terms.filter((t) => has(t, v)).map((t) => dterm(t, v, true, false)))),
      ];
      const per = terms.map((t) => {
        const T = fmt2([t]);
        if (!has(t, v)) return L`$\frac{\partial}{\partial ${v}}\big(${T}\big)=0$ (არ შეიცავს $${v}$-ს — მუდმივია)`;
        const e = v === 'x' ? t.i : t.j;
        return L`$\frac{\partial}{\partial ${v}}\big(${T}\big)=${fmt2([dterm(t, v)])}$ ($${xp(e, v)}$-ის წარმოებული $${e === 1 ? '1' : e + xp(e - 1, v)}$)`;
      });
      try {
        return mc(
          L`იპოვეთ ორი ცვლადის ფუნქციის კერძო წარმოებული: $z=${fmt2(terms)}$. $\dfrac{\partial z}{\partial ${v}}=$`,
          ans, shuffle(wrongs),
          S(
            L`$\frac{\partial z}{\partial ${v}}$-ის პოვნისას $${o}$ ითვლება მუდმივ რიცხვად და ვაწარმოებთ მხოლოდ $${v}$-ით (ჩვეულებრივი წესებით).`,
            'ვაწარმოებთ თითოეულ წევრს:<ul class="sub">' + per.map((x) => `<li>${x}</li>`).join('') + '</ul>',
            L`შევკრიბოთ: $\frac{\partial z}{\partial ${v}}=${ans}$.`
          )
        );
      } catch (e) { /* ხელახლა */ }
    }
    throw new Error('t16 failed');
  }

  // ───────────────────────── თემების სია ─────────────────────────
  const TOPICS = [
    ['I', 'ვექტორები: მოქმედებები და სიგრძე', t1],
    ['II', 'სკალარული ნამრავლი', t2],
    ['III', 'შერეული ნამრავლი', t3],
    ['IV', 'ვექტორული ნამრავლი', t4],
    ['V', 'ზღვარი (ჩასმით)', t5],
    ['VI', 'ზღვარი: 0/0 განუზღვრელობა', t6],
    ['VII', 'ზღვარი უსასრულობაში', t7],
    ['VIII', 'ძირითადი წარმოებულები', t8],
    ['IX', 'ნამრავლის წარმოებული', t9],
    ['X', 'შეფარდების წარმოებული', t10],
    ['XI', 'რთული ფუნქციის წარმოებული', t11],
    ['XII', 'ფუნქციის უდიდესი და უმცირესი მნიშვნელობა', t12],
    ['XIII', 'განუსაზღვრელი ინტეგრალი', t13],
    ['XIV', 'განსაზღვრული ინტეგრალი', t14],
    ['XV', 'ფიგურის ფართობი', t15],
    ['XVI', 'კერძო წარმოებულები', t16],
  ].map(([id, title, fn]) => ({
    id, title,
    // ფიქსირებული რიცხვებით აგება (მაგ. PDF-ის ორიგინალი ამოცანები)
    build(o) {
      LENIENT = true;
      try { return fn(o); } finally { LENIENT = false; }
    },
    generate() {
      let err;
      for (let i = 0; i < 50; i++) {
        try { return fn(); } catch (e) { err = e; }
      }
      throw err;
    },
  }));

  global.MathProblems = { TOPICS };
})(typeof window !== 'undefined' ? window : globalThis);
