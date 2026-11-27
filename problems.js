// ამოცანების გენერატორები — მათემატიკა 1.1, დასკვნითი გამოცდის სავარჯიშო ვარიანტი.
// თითოეული თემა (I–XVI) აგენერირებს ახალ ამოცანას შემთხვევითი რიცხვებით.
// ამოცანის ფორმატი:
//   { type: 'mc',  q, choices: [4 LaTeX სტრიქონი], answer: სწორი სტრიქონი, sol }
//   { type: 'num', q, answer: რიცხვი, sol }
// q და sol არის HTML ტექსტი, სადაც ფორმულები $...$ შორისაა.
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
  // x^p
  const xp = (p, v = 'x') => (p === 0 ? '' : p === 1 ? v : `${v}^{${p}}`);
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

  function mc(q, answer, wrongs, sol) {
    const seen = new Set([answer]);
    const ds = [];
    for (const w of wrongs) {
      if (w != null && !seen.has(w)) { seen.add(w); ds.push(w); }
      if (ds.length === 3) break;
    }
    if (ds.length < 3) throw new Error('not enough distractors');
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

  function t1() {
    const kind = pick(['sum', 'diff', 'ab', 'lin', 'len', 'len']);
    if (kind === 'len') {
      const trip = pick([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11],
        [3, 4, 12, 13], [2, 10, 11, 15], [1, 12, 12, 17], [8, 9, 12, 17], [3, 4, 0, 5], [5, 12, 0, 13],
        [8, 15, 0, 17], [9, 12, 0, 15], [6, 8, 0, 10], [7, 24, 0, 25]]);
      const d = trip[3];
      const v = shuffle(trip.slice(0, 3)).map((x) => (Math.random() < 0.25 ? -x : x));
      const sumAbs = v.reduce((s, x) => s + Math.abs(x), 0);
      const maxAbs = Math.max(...v.map(Math.abs));
      return mcNum(
        L`$\vec a=${vec(v)}$ ვექტორის სიგრძე $|\vec a|$ ტოლია:`,
        d, [d * d, sumAbs, maxAbs, d + 2],
        L`$|\vec a|=\sqrt{a_x^2+a_y^2+a_z^2}=\sqrt{${v.map((x) => pn(x) + '^2').join('+')}}=\sqrt{${d * d}}=${d}$`
      );
    }
    if (kind === 'ab') {
      const A = rv(), B = rv();
      const ans = add(B, A, 1, -1);
      return mc(
        L`$A(${A.join(';')})$ და $B(${B.join(';')})$. $\vec{AB}$ ვექტორის კოორდინატებია:`,
        vec(ans), [vec(add(A, B, 1, -1)), vec(add(A, B)), vec(perturb(ans)), vec(perturb(ans))],
        L`ვექტორის კოორდინატები = ბოლოს კოორდინატებს გამოკლებული სათავის კოორდინატები: $\vec{AB}=\{${B.map((x, i) => x + '-' + pn(A[i])).join(',\ ')}\}=${vec(ans)}$`
      );
    }
    const a = rv(), b = rv();
    if (kind === 'sum') {
      const ans = add(a, b);
      return mc(
        L`თუ $\vec a=${vec(a)}$ და $\vec b=${vec(b)}$, მაშინ $\vec a+\vec b$ ტოლია:`,
        vec(ans), [vec(add(a, b, 1, -1)), vec(add(a, b, -1, 1)), vec(perturb(ans)), vec(perturb(ans))],
        L`ვკრებთ შესაბამის კოორდინატებს: $\vec a+\vec b=\{${a.map((x, i) => x + '+' + pn(b[i])).join(',\ ')}\}=${vec(ans)}$`
      );
    }
    if (kind === 'diff') {
      const ans = add(a, b, 1, -1);
      return mc(
        L`თუ $\vec a=${vec(a)}$ და $\vec b=${vec(b)}$, მაშინ $\vec a-\vec b$ ტოლია:`,
        vec(ans), [vec(add(a, b)), vec(add(a, b, -1, 1)), vec(perturb(ans)), vec(perturb(ans))],
        L`ვაკლებთ შესაბამის კოორდინატებს: $\vec a-\vec b=\{${a.map((x, i) => x + '-' + pn(b[i])).join(',\ ')}\}=${vec(ans)}$`
      );
    }
    // lin: α·a ± β·b
    const al = pick([2, 3]);
    const be = pick([1, 2, -1, -2, 3]);
    const ans = add(a, b, al, be);
    const bTex = (be > 0 ? '+' : '-') + (Math.abs(be) === 1 ? '' : Math.abs(be)) + L`\vec b`;
    return mc(
      L`თუ $\vec a=${vec(a)}$ და $\vec b=${vec(b)}$, მაშინ $${al}\vec a${bTex}$ ტოლია:`,
      vec(ans), [vec(add(a, b)), vec(add(a, b, al, -be)), vec(add(a, b, 1, be)), vec(perturb(ans)), vec(perturb(ans))],
      L`$${al}\vec a=${vec(a.map((x) => al * x))}$, $${be}\vec b=${vec(b.map((x) => be * x))}$, ჯამი: $${vec(ans)}$`
    );
  }

  // ─────────────── II. სკალარული ნამრავლი / IV. ვექტორული ნამრავლი ───────────────
  function angleProblem(cross) {
    const phi = pick([30, 45, 60]);
    let aTex, n, ans, trig;
    // dot: cos; cross: sin. sin30=cos60=1/2, sin45=cos45, sin60=cos30
    const half = cross ? phi === 30 : phi === 60;
    const r3 = cross ? phi === 60 : phi === 30;
    if (half) {
      let m; do { m = R(2, 10); n = R(2, 9); } while ((m * n) % 2);
      aTex = String(m); ans = (m * n) / 2; trig = L`\frac{1}{2}`;
    } else if (phi === 45) {
      const k = R(1, 5); n = R(2, 9);
      aTex = sqrtTex(k, 2); ans = k * n; trig = L`\frac{\sqrt{2}}{2}`;
    } else if (r3) {
      let k; do { k = R(1, 5); n = R(2, 9); } while ((k * n) % 2);
      aTex = sqrtTex(k, 3); ans = (3 * k * n) / 2; trig = L`\frac{\sqrt{3}}{2}`;
    }
    const f = cross ? L`\sin` : L`\cos`;
    const what = cross ? L`|\vec a\times\vec b|` : L`\vec a\cdot\vec b`;
    return num(
      L`$|\vec a|=${aTex}$, $|\vec b|=${n}$, ხოლო $\vec a$ და $\vec b$ ვექტორებს შორის კუთხე $\varphi=${phi}^\circ$. $${what}=$`,
      ans,
      L`$${what}=|\vec a|\,|\vec b|${f}\varphi=${aTex}\cdot ${n}\cdot ${trig}=${ans}$`
    );
  }

  function t2() {
    if (Math.random() < 0.45) {
      const a = [R(-3, 5), R(-3, 5), R(-3, 5)], b = [R(-3, 5), R(-3, 5), R(-3, 5)];
      const ans = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      return num(
        L`$\vec a=${vec(a)}$ და $\vec b=${vec(b)}$ ვექტორების სკალარული ნამრავლი $\vec a\cdot\vec b$ ტოლია:`,
        ans,
        L`$\vec a\cdot\vec b=a_xb_x+a_yb_y+a_zb_z=${a.map((x, i) => pn(x) + L`\cdot ` + pn(b[i])).join('+')}=${ans}$`
      );
    }
    return angleProblem(false);
  }

  // ───────────────────────── III. შერეული ნამრავლი ─────────────────────────
  const det3 = (a, b, c) =>
    a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);

  function t3() {
    const vol = Math.random() < 0.35;
    const rc = () => (Math.random() < 0.45 ? 0 : R(1, 5));
    let a, b, c, d;
    do {
      a = [rc(), rc(), rc()]; b = [rc(), rc(), rc()]; c = [rc(), rc(), rc()];
      d = det3(a, b, c);
    } while (Math.abs(d) > 40 || (d === 0 && (vol || Math.random() < 0.85)));
    const vs = L`$\vec a=${vec(a)}$, $\vec b=${vec(b)}$, $\vec c=${vec(c)}$`;
    const m = L`\begin{vmatrix}${a.join('&')}\\${b.join('&')}\\${c.join('&')}\end{vmatrix}`;
    if (vol) {
      return num(vs + ' ვექტორებზე აგებული პარალელეპიპედის მოცულობა ტოლია:', Math.abs(d),
        L`$V=|(\vec a,\vec b,\vec c)|=\left|${m}\right|=|${d}|=${Math.abs(d)}$`);
    }
    return num(vs + L` ვექტორების შერეული ნამრავლი $(\vec a,\vec b,\vec c)$ ტოლია:`, d,
      L`შერეული ნამრავლი ტოლია კოორდინატებისგან შედგენილი დეტერმინანტის: $(\vec a,\vec b,\vec c)=${m}=${d}$`);
  }

  function t4() { return angleProblem(true); }

  // ───────────────────────── V. ზღვარი (ჩასმით) ─────────────────────────
  function t5() {
    const kind = pick(['quad', 'quad', 'cubic', 'rat', 'rat', 'sqrt']);
    let x0, f, ans;
    if (kind === 'quad') {
      const a = R(1, 3), b = R(-5, 5), c = R(-9, 9);
      x0 = R(-3, 4);
      f = L`\left(${poly([[a, 'x^{2}'], [b, 'x'], [c, '']])}\right)`;
      ans = a * x0 * x0 + b * x0 + c;
    } else if (kind === 'cubic') {
      const b = R(-5, 5), c = R(-9, 20);
      x0 = R(-2, 2);
      f = L`\left(${poly([[1, 'x^{3}'], [b, 'x'], [c, '']])}\right)`;
      ans = x0 ** 3 + b * x0 + c;
    } else if (kind === 'rat') {
      let p, q, r, Rv;
      do {
        x0 = R(0, 4); r = R(1, 5); p = R(1, 8); Rv = R(1, 7);
        q = Rv * (x0 + r) - p * x0;
      } while (q === 0 || Math.abs(q) > 20);
      f = L`\frac{${lin(p, q)}}{${lin(1, r)}}`;
      ans = Rv;
    } else {
      const s = R(1, 5), k = pick([1, 2, 3]);
      x0 = s * s;
      f = L`\left(\sqrt{x}+${k === 1 ? '' : k}x\right)`;
      ans = s + k * s * s;
    }
    return num(
      L`გამოთვალეთ ზღვარი: $\displaystyle\lim_{x\to ${x0}}${f}=$`,
      ans,
      L`ფუნქცია უწყვეტია $x=${x0}$ წერტილში, ამიტომ ზღვარი უდრის ფუნქციის მნიშვნელობას ამ წერტილში — უბრალოდ ჩავსვამთ $x=${x0}$: შედეგი $${ans}$.`
    );
  }

  // ───────────────────────── VI. 0/0 განუზღვრელობა ─────────────────────────
  function t6() {
    const kind = pick(['sq', 'sq', 'sq', 'sqneg', 'x0', 'gen']);
    let x0, num_, den, ans, sol;
    if (kind === 'sq') {
      const a = R(2, 15);
      x0 = a; num_ = `x^{2}-${a * a}`; den = `x-${a}`; ans = 2 * a;
      sol = L`$\frac{x^2-${a * a}}{x-${a}}=\frac{(x-${a})(x+${a})}{x-${a}}=x+${a}\to ${a}+${a}=${ans}$`;
    } else if (kind === 'sqneg') {
      const a = R(2, 9);
      x0 = -a; num_ = `x^{2}-${a * a}`; den = `x+${a}`; ans = -2 * a;
      sol = L`$\frac{x^2-${a * a}}{x+${a}}=\frac{(x-${a})(x+${a})}{x+${a}}=x-${a}\to -${a}-${a}=${ans}$`;
    } else if (kind === 'x0') {
      const k = nz(-9, 9);
      x0 = 0; num_ = poly([[1, 'x^{2}'], [k, 'x']]); den = 'x'; ans = k;
      sol = L`$\frac{x(${lin(1, k)})}{x}=${lin(1, k)}\to ${ans}$`;
    } else {
      let a, b;
      do { a = nz(-5, 6); b = nz(-6, 6); } while (a === b);
      x0 = a; num_ = poly([[1, 'x^{2}'], [-(a + b), 'x'], [a * b, '']]); den = lin(1, -a); ans = a - b;
      sol = L`მრიცხველს დავშლით მამრავლებად: $\frac{(${lin(1, -a)})(${lin(1, -b)})}{${lin(1, -a)}}=${lin(1, -b)}\to ${a}-${pn(b)}=${ans}$`;
    }
    return num(
      L`გამოთვალეთ ზღვარი: $\displaystyle\lim_{x\to ${x0}}\frac{${num_}}{${den}}=$`,
      ans,
      L`$x=${x0}$ ჩასმისას ვიღებთ $\frac{0}{0}$ განუზღვრელობას, ამიტომ ვამარტივებთ. ` + sol
    );
  }

  // ───────────────────────── VII. ზღვარი უსასრულობაში ─────────────────────────
  function lowerTerm(deg) {
    const c = nz(-9, 9);
    const p = deg > 1 && Math.random() < 0.5 ? R(1, deg - 1) : 0;
    return [c, xp(p)];
  }
  function t7() {
    const lim = L`\displaystyle\lim_{x\to\infty}`;
    if (Math.random() < 0.65) {
      const n = R(1, 4);
      let a, b, k;
      do { b = R(1, 6); k = nz(-4, 8); a = b * k; } while (Math.abs(a) > 12);
      const N = poly([[a, xp(n)], lowerTerm(n)]), D = poly([[b, xp(n)], lowerTerm(n)]);
      return mc(
        L`გამოთვალეთ ზღვარი: $${lim}\frac{${N}}{${D}}=$`,
        String(k), [String(a), '0', String(-k), '1', String(b), L`\infty`].filter((s) => s !== String(k)),
        L`მრიცხველისა და მნიშვნელის ხარისხები ტოლია, ამიტომ ზღვარი უდრის უფროსი წევრების კოეფიციენტების შეფარდებას: $\frac{${a}}{${b}}=${k}$`
      );
    }
    const n2 = R(2, 4), n1 = R(1, n2 - 1);
    const a = nz(-9, 9), b = R(1, 6);
    const N = poly([[a, xp(n1)], lowerTerm(n1)]), D = poly([[b, xp(n2)], lowerTerm(n2)]);
    return mc(
      L`გამოთვალეთ ზღვარი: $${lim}\frac{${N}}{${D}}=$`,
      '0', [frac(a, b), String(a), '1', String(b), L`\infty`],
      L`მრიცხველის ხარისხი (${n1}) ნაკლებია მნიშვნელის ხარისხზე (${n2}), ამიტომ ზღვარი $0$-ის ტოლია.`
    );
  }

  // ───────────────────────── VIII. ძირითადი წარმოებულები ─────────────────────────
  function t8() {
    const kind = pick(['pow', 'inv', 'tan', 'cot', 'ax', 'const', 'sin', 'cos', 'exp', 'ln', 'sqrt']);
    const k = R(2, 9);
    let f, ans, w, rule;
    switch (kind) {
      case 'pow': {
        const n = R(2, 9);
        f = `x^{${n}}`; ans = n + xp(n - 1);
        w = [xp(n - 1), n + xp(n), L`\frac{x^{${n + 1}}}{${n + 1}}`];
        rule = L`(x^n)'=nx^{n-1}`; break;
      }
      case 'inv': {
        const n = R(2, 5);
        f = L`\frac{1}{x^{${n}}}`; ans = L`-\frac{${n}}{x^{${n + 1}}}`;
        w = [L`-\frac{${n}}{${xp(n - 1)}}`, L`-\frac{1}{x^{${n + 1}}}`, L`\frac{${n}}{x^{${n + 1}}}`];
        rule = L`\left(\frac{1}{x^n}\right)'=(x^{-n})'=-nx^{-n-1}=-\frac{n}{x^{n+1}}`; break;
      }
      case 'tan':
        f = L`${k}\tan x`; ans = L`\frac{${k}}{\cos^2 x}`;
        w = [L`-\frac{${k}}{\sin^2 x}`, L`\frac{1}{\cos^2 x}`, L`-\frac{${k}}{\cos^2 x}`];
        rule = L`(\tan x)'=\frac{1}{\cos^2 x}`; break;
      case 'cot':
        f = L`${k}\cot x`; ans = L`-\frac{${k}}{\sin^2 x}`;
        w = [L`\frac{${k}}{\sin^2 x}`, L`\frac{${k}}{\cos^2 x}`, L`-\frac{1}{\sin^2 x}`];
        rule = L`(\cot x)'=-\frac{1}{\sin^2 x}`; break;
      case 'ax':
        f = `${k}^{x}`; ans = L`${k}^{x}\ln ${k}`;
        w = [`${k}^{x}`, L`x\,${k}^{x-1}`, L`\frac{${k}^{x}}{\ln ${k}}`];
        rule = L`(a^x)'=a^x\ln a`; break;
      case 'const': {
        const c = R(2, 20);
        f = String(c); ans = '0';
        w = ['1', `${c}x`, String(c)];
        rule = L`(C)'=0`; break;
      }
      case 'sin':
        f = L`${k}\sin x`; ans = L`${k}\cos x`;
        w = [L`-${k}\cos x`, L`-${k}\sin x`, L`${k}\sin x`];
        rule = L`(\sin x)'=\cos x`; break;
      case 'cos':
        f = L`${k}\cos x`; ans = L`-${k}\sin x`;
        w = [L`${k}\sin x`, L`-${k}\cos x`, L`${k}\cos x`];
        rule = L`(\cos x)'=-\sin x`; break;
      case 'exp':
        f = `${k}e^{x}`; ans = `${k}e^{x}`;
        w = [String(k), L`${k}x\,e^{x-1}`, 'e^{x}'];
        rule = L`(e^x)'=e^x`; break;
      case 'ln':
        f = L`${k}\ln x`; ans = L`\frac{${k}}{x}`;
        w = [L`\frac{1}{${k}x}`, L`\frac{${k}}{\ln x}`, `${k}x`];
        rule = L`(\ln x)'=\frac{1}{x}`; break;
      default: // sqrt
        f = L`${k}\sqrt{x}`;
        ans = k % 2 ? L`\frac{${k}}{2\sqrt{x}}` : L`\frac{${k / 2}}{\sqrt{x}}`;
        w = [L`${frac(2 * k, 3)}x^{3/2}`, L`-\frac{${k}}{2\sqrt{x}}`, k % 2 ? L`\frac{${k}}{\sqrt{x}}` : L`\frac{${2 * k}}{\sqrt{x}}`];
        rule = L`(\sqrt{x})'=\frac{1}{2\sqrt{x}}`;
    }
    const fTex = f.startsWith(L`\frac`) ? L`\left(${f}\right)'` : `(${f})'`;
    return mc(L`გააწარმოეთ: $${fTex}=$`, ans, w,
      L`ვიყენებთ ფორმულას $${rule}$ (მუდმივი მამრავლი გადის წარმოებულის ნიშნის გარეთ). პასუხი: $${ans}$`);
  }

  // ───────────────────────── IX. ნამრავლის წარმოებული ─────────────────────────
  function t9() {
    const head = 'ნამრავლის გაწარმოების წესის გამოყენებით იპოვეთ წარმოებული: ';
    const kind = pick(['gen', 'gen', 'gen', 'gen', 'lin', 'sc']);
    if (kind === 'lin') {
      let a, b;
      do { a = nz(-6, 6); b = nz(-6, 6); } while (a === b || a + b === 0);
      const ans = poly([[2, 'x'], [a + b, '']]);
      return mc(
        head + L`$\big((${lin(1, a)})(${lin(1, b)})\big)'=$`, ans,
        ['1', poly([[2, 'x'], [-(a + b), '']]), poly([[2, 'x'], [a * b, '']]), poly([[1, 'x'], [a + b, '']])],
        L`$(uv)'=u'v+uv'=1\cdot(${lin(1, b)})+(${lin(1, a)})\cdot 1=${ans}$`
      );
    }
    if (kind === 'sc') {
      const k = R(2, 4);
      const ans = poly([[k, L`\cos^2 x`], [-k, L`\sin^2 x`]]);
      return mc(
        head + L`$(${k}\sin x\cos x)'=$`, ans,
        [poly([[k, L`\sin^2 x`], [-k, L`\cos^2 x`]]), poly([[k, L`\cos^2 x`], [k, L`\sin^2 x`]]), poly([[-k, L`\sin x\cos x`]])],
        L`$(uv)'=u'v+uv'$: $${k}\big(\cos x\cdot\cos x+\sin x\cdot(-\sin x)\big)=${ans}$`
      );
    }
    const isExp = Math.random() < 0.25;
    const c = R(1, 5), n = isExp ? 0 : R(1, 4);
    const g = isExp ? pick(['sin', 'cos']) : pick(['sin', 'cos', 'exp', 'ln']);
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
    return mc(
      head + L`$(${poly([[c, fb + G[g]]])})'=$`, ans,
      [poly([A, [-B[0], B[1]]]), W, poly([A]), poly([B])],
      L`$(uv)'=u'v+uv'$, სადაც $u=${poly([[c, fb]])}$, $u'=${poly([[fpc, fpb]])}$, $v=${G[g]}$, $v'=${vp}$. პასუხი: $${ans}$`
    );
  }

  // ───────────────────────── X. შეფარდების წარმოებული ─────────────────────────
  const sf = (n, den) => (n < 0 ? L`-\frac{${-n}}{${den}}` : L`\frac{${n}}{${den}}`);
  function t10() {
    const head = 'შეფარდების გაწარმოების წესის გამოყენებით იპოვეთ წარმოებული: ';
    const kind = pick(['lin', 'lin', 'x2', 'fn', 'fn', 'fn', 'xk', 'xe']);
    let f, ans, w;
    if (kind === 'lin') {
      let p, q, r, D;
      do { p = R(1, 4); q = Math.random() < 0.3 ? 0 : nz(-6, 6); r = nz(-6, 6); D = p * r - q; } while (D === 0);
      const den = L`(${lin(1, r)})^2`;
      f = L`\frac{${lin(p, q)}}{${lin(1, r)}}`;
      ans = sf(D, den);
      w = [sf(-D, den), sf(p * r + q, den), String(p), L`\frac{${poly([[2 * p, 'x'], [q + p * r, '']])}}{${den}}`];
    } else if (kind === 'x2') {
      const a = nz(-5, 5);
      const den = L`(${lin(1, a)})^2`;
      f = L`\frac{x^{2}}{${lin(1, a)}}`;
      ans = L`\frac{${poly([[1, 'x^{2}'], [2 * a, 'x']])}}{${den}}`;
      w = [L`\frac{${poly([[1, 'x^{2}'], [-2 * a, 'x']])}}{${den}}`, '2x', L`\frac{x^{2}}{${den}}`];
    } else if (kind === 'fn') {
      const n = pick([2, 3]);
      const xn = `x^{${n}}`, den = `x^{${n + 1}}`, lowx = (n === 2 ? '2x' : '3x^{2}');
      const fk = pick(['sin', 'cos', 'exp', 'ln']);
      if (fk === 'sin') {
        f = L`\frac{\sin x}{${xn}}`; ans = L`\frac{x\cos x-${n}\sin x}{${den}}`;
        w = [L`\frac{x\cos x+${n}\sin x}{${den}}`, L`\frac{${n}\sin x-x\cos x}{${den}}`, L`\frac{\cos x}{${lowx}}`];
      } else if (fk === 'cos') {
        f = L`\frac{\cos x}{${xn}}`; ans = L`-\frac{x\sin x+${n}\cos x}{${den}}`;
        w = [L`\frac{x\sin x-${n}\cos x}{${den}}`, L`\frac{${n}\cos x-x\sin x}{${den}}`, L`-\frac{\sin x}{${lowx}}`];
      } else if (fk === 'exp') {
        f = L`\frac{e^{x}}{${xn}}`; ans = L`\frac{xe^{x}-${n}e^{x}}{${den}}`;
        w = [L`\frac{xe^{x}+${n}e^{x}}{${den}}`, L`\frac{${n}e^{x}-xe^{x}}{${den}}`, L`\frac{e^{x}}{${lowx}}`];
      } else {
        f = L`\frac{\ln x}{${xn}}`; ans = L`\frac{1-${n}\ln x}{${den}}`;
        w = [L`\frac{${n}\ln x-1}{${den}}`, L`\frac{1+${n}\ln x}{${den}}`, L`\frac{1}{${n}x^{${n}}}`];
      }
    } else if (kind === 'xk') {
      const k = R(1, 9);
      const den = L`(x^{2}+${k})^2`;
      f = L`\frac{x}{x^{2}+${k}}`; ans = L`\frac{${k}-x^{2}}{${den}}`;
      w = [L`\frac{x^{2}-${k}}{${den}}`, L`\frac{1}{2x}`, L`\frac{3x^{2}+${k}}{${den}}`];
    } else {
      const n = R(2, 4);
      const d = n + xp(n - 1);
      f = L`\frac{x^{${n}}}{e^{x}}`; ans = L`\frac{${d}-x^{${n}}}{e^{x}}`;
      w = [L`\frac{${d}+x^{${n}}}{e^{x}}`, L`\frac{${d}}{e^{x}}`, L`\frac{x^{${n}}-${d}}{e^{x}}`];
    }
    return mc(head + L`$\left(${f}\right)'=$`, ans, w,
      L`$\left(\frac{u}{v}\right)'=\frac{u'v-uv'}{v^2}$. გამარტივების შემდეგ: $${ans}$`);
  }

  // ───────────────────────── XI. რთული ფუნქციის წარმოებული ─────────────────────────
  function t11() {
    const head = 'რთული ფუნქციის გაწარმოების წესის გამოყენებით იპოვეთ წარმოებული: ';
    const kind = pick(['cos', 'sin', 'exp', 'exp', 'ln', 'pow', 'pow', 'expn']);
    const k = R(2, 9);
    let f, ans, w;
    switch (kind) {
      case 'cos':
        f = L`\cos ${k}x`; ans = L`-${k}\sin ${k}x`;
        w = [L`${k}\sin ${k}x`, L`-\sin ${k}x`, L`${k}\cos ${k}x`]; break;
      case 'sin':
        f = L`\sin ${k}x`; ans = L`${k}\cos ${k}x`;
        w = [L`-${k}\cos ${k}x`, L`\cos ${k}x`, L`${k}\sin ${k}x`]; break;
      case 'exp': {
        let m; do { m = nz(-5, 9); } while (m === 1 || m === -1);
        const e = `e^{${m}x}`;
        f = e; ans = m + e;
        w = [L`${m}x\,e^{${m}x-1}`, e, (m < 0 ? '-' : '') + L`\frac{1}{${Math.abs(m)}}` + e, -m + e]; break;
      }
      case 'ln':
        f = L`\ln ${k}x`; ans = L`\frac{1}{x}`;
        w = [L`\frac{${k}}{x}`, L`\frac{1}{${k}x}`, L`${k}\ln x`]; break;
      case 'pow': {
        const a = R(2, 5), b = nz(-5, 5), n = R(2, 5);
        const inner = `(${lin(a, b)})`, pw = (p) => (p === 1 ? inner : `${inner}^{${p}}`);
        f = pw(n); ans = n * a + pw(n - 1);
        w = [n + pw(n - 1), n * a + pw(n), a + pw(n - 1)]; break;
      }
      default: {
        const n = R(2, 4);
        f = `e^{x^{${n}}}`; ans = n + xp(n - 1) + `e^{x^{${n}}}`;
        w = [`x^{${n}}e^{x^{${n}}-1}`, `e^{${n}${xp(n - 1)}}`, `e^{x^{${n}}}`];
      }
    }
    return mc(head + L`$\left(${f}\right)'=$`, ans, w,
      L`$\big(f(g(x))\big)'=f'(g(x))\cdot g'(x)$ — გარე ფუნქციის წარმოებული მრავლდება შიგა ფუნქციის წარმოებულზე. პასუხი: $${ans}$`);
  }

  // ─────────────── XII. უდიდესი/უმცირესი მნიშვნელობა სეგმენტზე ───────────────
  function t12() {
    const kind = pick(['lin', 'lin', 'sq', 'cube', 'quad', 'exp', 'sqrt', 'inv', 'ln']);
    const isMax = Math.random() < 0.5;
    const word = isMax ? 'უდიდესი' : 'უმცირესი';
    if (kind === 'ln') {
      const n = R(2, 4);
      return mc(
        L`$f(x)=\ln x$ ფუნქციის ${word} მნიშვნელობა $[1;e^{${n}}]$ სეგმენტზე ტოლია:`,
        isMax ? String(n) : '0', [isMax ? '0' : String(n), `e^{${n}}`, '1', 'e'],
        L`$\ln x$ ზრდადია, ამიტომ ${word} მნიშვნელობა მიიღწევა ${isMax ? L`მარჯვენა ბოლოში: $\ln e^{${n}}=${n}$` : L`მარცხენა ბოლოში: $\ln 1=0$`}.`
      );
    }
    let f, a, b, F, crit = [];
    switch (kind) {
      case 'lin': {
        const p = nz(-5, 5), q = R(-9, 9);
        f = lin(p, q); F = (x) => p * x + q; a = R(-2, 3); b = a + R(1, 4); break;
      }
      case 'sq': f = 'x^{2}'; F = (x) => x * x; a = R(-4, 3); b = a + R(1, 4); crit = [0]; break;
      case 'cube': f = 'x^{3}'; F = (x) => x ** 3; a = R(-3, 1); b = a + R(1, 3); break;
      case 'quad': {
        const k = 2 * nz(-4, 4);
        f = poly([[1, 'x^{2}'], [k, 'x']]); F = (x) => x * x + k * x; a = R(-4, 3); b = a + R(2, 4); crit = [-k / 2]; break;
      }
      case 'exp': {
        const c = pick([2, 3]);
        f = `${c}^{x}`; F = (x) => c ** x; a = R(0, 2); b = a + R(1, 2); break;
      }
      case 'sqrt': {
        const m = R(0, 3), n = R(m + 1, 6);
        f = L`\sqrt{x}`; F = (x) => Math.round(Math.sqrt(x)); a = m * m; b = n * n; break;
      }
      default: {
        const k = pick([6, 8, 12, 24, 30, 36, 60]);
        const divs = [];
        for (let i = 1; i <= k; i++) if (k % i === 0 && i <= 12) divs.push(i);
        do { a = pick(divs); b = pick(divs); } while (a >= b);
        f = L`\frac{${k}}{x}`; F = (x) => k / x;
      }
    }
    const inside = crit.filter((x) => x > a && x < b);
    const pts = [a, b, ...inside];
    const vals = pts.map(F);
    const ans = isMax ? Math.max(...vals) : Math.min(...vals);
    const list = pts.map((x) => L`$f(${x})=${F(x)}$`).join(', ');
    const critTxt = inside.length ? L` და კრიტიკულ წერტილში $x=${inside[0]}$ (სადაც $f'(x)=0$)` : '';
    return mcNum(
      L`$f(x)=${f}$ ფუნქციის ${word} მნიშვნელობა $[${a};${b}]$ სეგმენტზე ტოლია:`,
      ans, [...vals, a, b, isMax ? ans + Math.abs(b) : ans - Math.abs(a)],
      `ვითვლით მნიშვნელობებს სეგმენტის ბოლოებში${critTxt}: ${list}. ${word}: $${ans}$.`
    );
  }

  // ───────────────────────── XIII. განუსაზღვრელი ინტეგრალი ─────────────────────────
  function t13() {
    const kind = pick(['pow', 'lin', 'cos', 'sin', 'exp', 'inv', 'sqrt', 'invn', 'const', 'quad']);
    const k = R(2, 9);
    const C = ' + C';
    let f, ans, w, rule;
    switch (kind) {
      case 'pow': {
        const n = R(2, 9);
        f = `x^{${n}}\\,dx`; ans = L`\frac{x^{${n + 1}}}{${n + 1}}`;
        w = [n + xp(n - 1), `x^{${n + 1}}`, L`\frac{x^{${n}}}{${n}}`];
        rule = L`\int x^n\,dx=\frac{x^{n+1}}{n+1}+C`; break;
      }
      case 'lin': {
        const a = 2 * R(1, 4), b = nz(-9, 9);
        f = L`(${lin(a, b)})\,dx`; ans = poly([[a / 2, 'x^{2}'], [b, 'x']]);
        w = [poly([[a, 'x^{2}'], [b, 'x']]), String(a), poly([[a / 2, 'x^{2}']])];
        rule = L`\int x\,dx=\frac{x^2}{2}+C,\ \int dx=x+C`; break;
      }
      case 'cos':
        f = L`${k}\cos x\,dx`; ans = L`${k}\sin x`;
        w = [L`-${k}\sin x`, L`${k}\cos x`, L`-${k}\cos x`];
        rule = L`\int\cos x\,dx=\sin x+C`; break;
      case 'sin':
        f = L`${k}\sin x\,dx`; ans = L`-${k}\cos x`;
        w = [L`${k}\cos x`, L`-${k}\sin x`, L`${k}\sin x`];
        rule = L`\int\sin x\,dx=-\cos x+C`; break;
      case 'exp':
        f = L`${k}e^{x}\,dx`; ans = `${k}e^{x}`;
        w = [L`${k}x\,e^{x}`, L`\frac{${k}e^{x+1}}{x+1}`, 'e^{x}'];
        rule = L`\int e^x\,dx=e^x+C`; break;
      case 'inv':
        f = L`\frac{${k}\,dx}{x}`; ans = L`${k}\ln|x|`;
        w = [L`-\frac{${k}}{x^{2}}`, `${k}x`, L`\frac{${k}}{x^{2}}`];
        rule = L`\int\frac{dx}{x}=\ln|x|+C`; break;
      case 'sqrt': {
        const m = R(1, 3), kk = 3 * m;
        f = L`${kk}\sqrt{x}\,dx`; ans = `${2 * m}x^{3/2}`;
        w = [`${frac(3 * kk, 2)}x^{3/2}`, L`\frac{${kk}}{2\sqrt{x}}`, `${kk}x^{3/2}`];
        rule = L`\int\sqrt{x}\,dx=\int x^{1/2}dx=\frac{2}{3}x^{3/2}+C`; break;
      }
      case 'invn': {
        const n = R(2, 5);
        const d = (n - 1 === 1 ? '' : n - 1) + xp(n - 1);
        f = L`\frac{dx}{x^{${n}}}`; ans = L`-\frac{1}{${d}}`;
        w = [L`\frac{1}{${d}}`, L`\ln x^{${n}}`, L`-\frac{${n}}{x^{${n + 1}}}`];
        rule = L`\int x^{-n}dx=\frac{x^{-n+1}}{-n+1}+C`; break;
      }
      case 'const':
        f = L`${k}\,dx`; ans = `${k}x`;
        w = [String(k), L`\frac{x}{${k}}`, `${k}x^{2}`];
        rule = L`\int k\,dx=kx+C`; break;
      default: {
        const a = 3 * R(1, 3), b = 2 * nz(-3, 3), c = nz(-9, 9);
        f = L`(${poly([[a, 'x^{2}'], [b, 'x'], [c, '']])})\,dx`;
        ans = poly([[a / 3, 'x^{3}'], [b / 2, 'x^{2}'], [c, 'x']]);
        w = [poly([[a, 'x^{3}'], [b, 'x^{2}'], [c, 'x']]), poly([[2 * a, 'x'], [b, '']]), poly([[a / 3, 'x^{3}'], [b, 'x^{2}'], [c, 'x']])];
        rule = L`\int x^n\,dx=\frac{x^{n+1}}{n+1}+C`;
      }
    }
    return mc(L`გამოთვალეთ განუსაზღვრელი ინტეგრალი: $\displaystyle\int ${f}=$`, ans + C, w.map((s) => s + C),
      L`ვიყენებთ ფორმულას $${rule}$. პასუხი: $${ans}+C$`);
  }

  // ───────────────────────── XIV. განსაზღვრული ინტეგრალი ─────────────────────────
  function t14() {
    const kind = pick(['x', 'x2', 'kx', 'trig', 'lin', 'inv', 'poly', 'odd']);
    let lo, hi, f, F, ans, cands, sol = null;
    switch (kind) {
      case 'x': {
        const a = R(0, 3), b = a + 2 * R(1, 3);
        lo = a; hi = b; f = 'x'; F = L`\frac{x^2}{2}`; ans = (b * b - a * a) / 2;
        cands = [b * b - a * a, b * b / 2, b - a]; break;
      }
      case 'x2': {
        const a = R(0, 2), b = a + 3;
        lo = a; hi = b; f = 'x^{2}'; F = L`\frac{x^3}{3}`; ans = (b ** 3 - a ** 3) / 3;
        cands = [b ** 3 - a ** 3, b * b - a * a, b ** 3 / 3]; break;
      }
      case 'kx': {
        const k = 2 * R(1, 3), a = R(0, 3), b = a + R(1, 3);
        lo = a; hi = b; f = `${k}x`; F = poly([[k / 2, 'x^{2}']]); ans = (k * (b * b - a * a)) / 2;
        cands = [k * (b * b - a * a), k * (b - a), (k * b * b) / 2]; break;
      }
      case 'trig': {
        const k = R(2, 6);
        const v = pick([['sin', '\\pi', 2 * k, L`-${k}\cos x`], ['cos', '\\pi/2', k, L`${k}\sin x`],
          ['sin', '\\pi/2', k, L`-${k}\cos x`], ['cos', '\\pi', 0, L`${k}\sin x`]]);
        lo = 0; hi = v[1]; f = `${k}\\${v[0]} x`; F = v[3]; ans = v[2];
        cands = [2 * k, k, 0, -k, -2 * k]; break;
      }
      case 'lin': {
        const p = 2 * R(1, 3), q = R(1, 5), a = R(0, 2), b = a + R(1, 3);
        lo = a; hi = b; f = `(${lin(p, q)})`; F = poly([[p / 2, 'x^{2}'], [q, 'x']]);
        ans = (p * (b * b - a * a)) / 2 + q * (b - a);
        cands = [p * (b * b - a * a) + q * (b - a), (p * b * b) / 2 + q * b, p * (b - a) + q]; break;
      }
      case 'inv': {
        const n = R(1, 4);
        lo = 1; hi = n === 1 ? 'e' : `e^{${n}}`; f = null; F = L`\ln|x|`; ans = n;
        cands = [n + 1, n - 1, 0, 2 * n];
        sol = L`$\displaystyle\int_{1}^{${hi}}\frac{dx}{x}=\ln x\Big|_{1}^{${hi}}=${n}-0=${n}$`; break;
      }
      case 'poly': {
        const a = R(1, 3), c = R(1, 5), b = R(1, 3);
        lo = 0; hi = b; f = `(${poly([[3 * a, 'x^{2}'], [c, '']])})`; F = poly([[a, 'x^{3}'], [c, 'x']]);
        ans = a * b ** 3 + c * b;
        cands = [3 * a * b ** 3 + c * b, a * b ** 3, a * b ** 3 + c]; break;
      }
      default: {
        const n = pick([1, 3, 5]), a = R(1, 3);
        lo = -a; hi = a; f = xp(n); F = L`\frac{x^{${n + 1}}}{${n + 1}}`; ans = 0;
        cands = [(2 * a ** (n + 1)) / (n + 1), a ** (n + 1), -(a ** (n + 1)), a ** (n + 1) / (n + 1)];
        sol = L`ინტეგრალქვეშა ფუნქცია $${xp(n)}$ კენტია, ხოლო საზღვრები სიმეტრიულია, ამიტომ ინტეგრალი $0$-ის ტოლია (ან: $F(x)=${F}$, $F(${a})-F(${-a})=0$).`;
      }
    }
    const integrand = f === null ? L`\frac{dx}{x}` : L`${f}\,dx`;
    return mcNum(
      L`გამოთვალეთ განსაზღვრული ინტეგრალი: $\displaystyle\int_{${lo}}^{${hi}}${integrand}=$`,
      ans, cands,
      sol || L`ნიუტონ–ლაიბნიცის ფორმულა: $\int_a^b f(x)\,dx=F(b)-F(a)$, სადაც $F(x)=${F}$. $F(${hi})-F(${lo})=${ans}$`
    );
  }

  // ───────────────────────── XV. ფიგურის ფართობი ─────────────────────────
  function t15() {
    const kind = pick(['kx2', 'kx2', 'kx', 'x2c', 'lin', 'cap', 'cap', 'const']);
    const lines = (p, q) => (p === 0 && Math.random() < 0.6
      ? L`და $x=${q}$ წრფით`
      : L`და $x=${p}$, $x=${q}$ წრფეებით`);
    let curve, p, q, ans, cands, F, sol = null, txt;
    switch (kind) {
      case 'kx2': {
        let k;
        do { k = R(1, 3); p = R(0, 2); q = p + R(1, 4); } while ((k * (q ** 3 - p ** 3)) % 3);
        curve = L`$y=${poly([[k, 'x^{2}']])}$ პარაბოლით`; F = (k === 1 ? '' : k) + L`\frac{x^3}{3}`;
        ans = (k * (q ** 3 - p ** 3)) / 3; cands = [k * (q ** 3 - p ** 3), (k * (q * q - p * p)) / 2, k * q * q]; break;
      }
      case 'kx': {
        const k = R(1, 6); p = 0;
        do { q = R(2, 6); } while ((k * q * q) % 2);
        curve = L`$y=${poly([[k, 'x']])}$ წრფით`; F = poly([[k, L`\frac{x^2}{2}`]]);
        ans = (k * q * q) / 2; cands = [k * q * q, k * q, q * q]; break;
      }
      case 'x2c': {
        const c = R(1, 5); p = 0; q = pick([3, 3, 6]);
        curve = L`$y=x^{2}+${c}$ პარაბოლით`; F = L`\frac{x^3}{3}+${c}x`;
        ans = q ** 3 / 3 + c * q; cands = [q ** 3 + c * q, q ** 3 / 3, q * q + c]; break;
      }
      case 'lin': {
        const m = R(1, 4), c = R(1, 5);
        do { p = R(0, 2); q = p + R(1, 3); } while ((m * (q * q - p * p)) % 2);
        curve = L`$y=${lin(m, c)}$ წრფით`; F = poly([[m, L`\frac{x^2}{2}`], [c, 'x']]);
        ans = (m * (q * q - p * p)) / 2 + c * (q - p); cands = [m * (q * q - p * p) + c * (q - p), (m * q * q) / 2 + c * q, m * q + c]; break;
      }
      case 'cap': {
        let r, k;
        do { r = R(1, 3); k = R(1, 6); } while ((k * r ** 3) % 3 || k * r * r > 30);
        const c = k * r * r;
        ans = (4 * k * r ** 3) / 3;
        txt = L`$y=${c}-${poly([[k, 'x^{2}']])}$ პარაბოლით და $Ox$ ღერძით შემოსაზღვრული ფიგურის ფართობი ტოლია:`;
        cands = [ans / 2, 2 * c * r, 4 * k * r ** 3, ans + c];
        sol = L`პარაბოლა $Ox$ ღერძს კვეთს წერტილებში $x=\pm${r}$. $S=\displaystyle\int_{-${r}}^{${r}}(${c}-${poly([[k, 'x^{2}']])})\,dx=\Big(${c}x-${poly([[k, L`\frac{x^3}{3}`]])}\Big)\Big|_{-${r}}^{${r}}=${ans}$`;
        break;
      }
      default: {
        const c = R(2, 9); p = R(0, 3); q = p + R(1, 4);
        curve = L`$y=${c}$ წრფით`; F = `${c}x`;
        ans = c * (q - p); cands = [c, q - p, c * q, c + q - p];
      }
    }
    if (!txt) txt = `${curve}, $Ox$ ღერძით ${lines(p, q)} შემოსაზღვრული ფიგურის ფართობი ტოლია:`;
    return mcNum(txt, ans, cands,
      sol || L`$S=\displaystyle\int_{${p}}^{${q}} f(x)\,dx=F(${q})-F(${p})$, სადაც $F(x)=${F}$. $S=${ans}$`);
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

  function t16() {
    for (let tries = 0; tries < 100; tries++) {
      const nT = R(2, 3);
      const terms = [], keys = new Set();
      while (terms.length < nT) {
        const i = R(0, 4), j = R(0, 4);
        if (i + j < 1 || i + j > 6 || keys.has(i + ',' + j)) continue;
        keys.add(i + ',' + j);
        terms.push({ c: Math.random() < 0.75 ? R(1, 7) : -R(1, 7), i, j });
      }
      const v = pick(['x', 'y']), o = v === 'x' ? 'y' : 'x';
      if (!terms.some((t) => has(t, v))) continue;
      const ans = fmt2(comb(d2(terms, v)));
      const wrongs = [
        fmt2(comb(d2(terms, o))),
        fmt2(comb(terms.map((t) => (has(t, v) ? dterm(t, v) : t)))),
        fmt2(comb(terms.filter((t) => has(t, v)).map((t) => dterm(t, v, false)))),
        fmt2(comb([...d2(terms, v), ...d2(terms, o)])),
        fmt2(comb(terms.filter((t) => has(t, v)).map((t) => dterm(t, v, true, false)))),
      ];
      try {
        return mc(
          L`იპოვეთ ორი ცვლადის ფუნქციის კერძო წარმოებული: $z=${fmt2(terms)}$. $\dfrac{\partial z}{\partial ${v}}=$`,
          ans, shuffle(wrongs),
          L`$${v}$-ით გაწარმოებისას $${o}$ ითვლება მუდმივად; წევრები, რომლებიც $${v}$-ს არ შეიცავს, ნულდება. პასუხი: $${ans}$`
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
    ['XII', 'უდიდესი და უმცირესი მნიშვნელობა', t12],
    ['XIII', 'განუსაზღვრელი ინტეგრალი', t13],
    ['XIV', 'განსაზღვრული ინტეგრალი', t14],
    ['XV', 'ფიგურის ფართობი', t15],
    ['XVI', 'კერძო წარმოებულები', t16],
  ].map(([id, title, fn]) => ({
    id, title,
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
