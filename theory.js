// თეორია: ფორმულები და წესები, რომლებიც საჭიროა სავარჯიშოების ამოსახსნელად.
// თითოეული სექცია: { id, title, html }. ფორმულები $...$ შორისაა (KaTeX).
(function (global) {
  'use strict';
  const L = String.raw;

  // ცხრილი: [სათაური, ფორმულა]
  const rows = (pairs) => '<table class="ftable">' +
    pairs.map(([l, f]) => `<tr><th>${l}</th><td>${f}</td></tr>`).join('') + '</table>';
  // ფორმულების ბადე
  const grid = (fs) => '<div class="fgrid">' + fs.map((f) => `<div>$${f}$</div>`).join('') + '</div>';
  const note = (t) => `<p class="note">${t}</p>`;
  const ex = (t) => `<div class="example"><b>მაგალითი.</b> ${t}</div>`;

  // ფუნქციის გრაფიკი SVG-ში დაშტრიხული ფართობით.
  // o: { xmin, xmax, ymin, ymax, f, g?, a, b, ticks: [[x, 'ტექსტი']], labels: [[x, y, 'ტექსტი']], vlines: [x] }
  let clipN = 0;
  function plot(o) {
    const W = 300, H = 220, P = 22;
    const sx = (x) => P + ((x - o.xmin) / (o.xmax - o.xmin)) * (W - 2 * P);
    const sy = (y) => H - P - ((y - o.ymin) / (o.ymax - o.ymin)) * (H - 2 * P);
    const pts = (fn, x0, x1, n = 120) => {
      const out = [];
      for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; out.push(`${sx(x).toFixed(1)},${sy(fn(x)).toFixed(1)}`); }
      return out;
    };
    const lower = o.g || (() => 0);
    const area = [...pts(o.f, o.a, o.b), ...pts(lower, o.a, o.b).reverse()].join(' ');
    const id = 'pc' + clipN++;
    const x0 = sx(0), y0 = sy(0);
    const arrow = (x, y, dir) => (dir === 'r'
      ? `<path d="M${x},${y} l-7,-3.5 v7 z" class="ax-fill"/>`
      : `<path d="M${x},${y} l-3.5,7 h7 z" class="ax-fill"/>`);
    let s = `<svg class="plot" viewBox="0 0 ${W} ${H}" role="img">
      <defs><clipPath id="${id}"><rect x="${P}" y="${P - 8}" width="${W - 2 * P}" height="${H - 2 * P + 8}"/></clipPath></defs>
      <polygon points="${area}" class="area"/>
      <line x1="${P - 6}" y1="${y0}" x2="${W - P + 10}" y2="${y0}" class="ax"/>${arrow(W - P + 12, y0, 'r')}
      <line x1="${x0}" y1="${H - P + 6}" x2="${x0}" y2="${P - 12}" class="ax"/>${arrow(x0, P - 14, 'u')}
      <text x="${W - P + 8}" y="${y0 + 16}" class="lbl">x</text><text x="${x0 + 7}" y="${P - 6}" class="lbl">y</text>
      <text x="${x0 - 12}" y="${y0 + 14}" class="lbl small">O</text>`;
    for (const v of o.vlines || []) s += `<line x1="${sx(v)}" y1="${y0}" x2="${sx(v)}" y2="${sy(o.f(v))}" class="dash"/>`;
    s += `<g clip-path="url(#${id})"><polyline points="${pts(o.f, o.xmin, o.xmax, 200).join(' ')}" class="curve"/>`;
    if (o.g) s += `<polyline points="${pts(o.g, o.xmin, o.xmax, 200).join(' ')}" class="curve curve2"/>`;
    s += '</g>';
    for (const [x, t, dx = 0] of o.ticks || []) {
      s += `<line x1="${sx(x)}" y1="${y0 - 3}" x2="${sx(x)}" y2="${y0 + 3}" class="ax"/><text x="${sx(x) + dx}" y="${y0 + 15}" text-anchor="middle" class="lbl small">${t}</text>`;
    }
    for (const [x, y, t, cls] of o.labels || []) s += `<text x="${sx(x)}" y="${sy(y)}" class="lbl ${cls || ''}">${t}</text>`;
    return s + '</svg>';
  }
  const fig = (svg, cap) => `<figure class="fig">${svg}<figcaption>${cap}</figcaption></figure>`;

  const SECTIONS = [
    {
      id: 'vectors',
      title: 'ვექტორები: ძირითადი მოქმედებები',
      html: L`<p>ვთქვათ, $\vec a=\{a_x,a_y,a_z\}$ და $\vec b=\{b_x,b_y,b_z\}$.</p>` + rows([
        ['შეკრება', L`$\vec a+\vec b=\{a_x+b_x,\ a_y+b_y,\ a_z+b_z\}$`],
        ['გამოკლება', L`$\vec a-\vec b=\{a_x-b_x,\ a_y-b_y,\ a_z-b_z\}$`],
        ['რიცხვზე გამრავლება', L`$\lambda\vec a=\{\lambda a_x,\ \lambda a_y,\ \lambda a_z\}$`],
        ['ვექტორი ორი წერტილით', L`$A(x_1;y_1;z_1)$, $B(x_2;y_2;z_2)$: $\ \vec{AB}=\{x_2-x_1,\ y_2-y_1,\ z_2-z_1\}$`],
        ['სიგრძე (მოდული)', L`$|\vec a|=\sqrt{a_x^2+a_y^2+a_z^2}$`],
        ['მანძილი წერტილებს შორის', L`$|AB|=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2+(z_2-z_1)^2}$`],
      ]) +
        note(L`$\vec{AB}$-ის საპოვნელად <b>ბოლოს</b> ($B$) კოორდინატებს ვაკლებთ <b>სათავის</b> ($A$) კოორდინატებს. $\vec{BA}=-\vec{AB}$.`) +
        ex(L`$\vec a=\{2,3,6\}$: $\ |\vec a|=\sqrt{2^2+3^2+6^2}=\sqrt{49}=7$. $\ \ 2\vec a-\vec b$, სადაც $\vec b=\{1,1,1\}$: $\{4-1,\ 6-1,\ 12-1\}=\{3,5,11\}$.`),
    },
    {
      id: 'trig',
      title: 'ტრიგონომეტრიული ფუნქციების მნიშვნელობები',
      html: `<div class="scroll"><table class="ttable">
        <tr><th>$\\varphi$</th><td>$0^\\circ$</td><td>$30^\\circ$</td><td>$45^\\circ$</td><td>$60^\\circ$</td><td>$90^\\circ$</td><td>$180^\\circ$</td></tr>
        <tr><th>რადიანი</th><td>$0$</td><td>$\\frac{\\pi}{6}$</td><td>$\\frac{\\pi}{4}$</td><td>$\\frac{\\pi}{3}$</td><td>$\\frac{\\pi}{2}$</td><td>$\\pi$</td></tr>
        <tr><th>$\\sin\\varphi$</th><td>$0$</td><td>$\\frac12$</td><td>$\\frac{\\sqrt2}{2}$</td><td>$\\frac{\\sqrt3}{2}$</td><td>$1$</td><td>$0$</td></tr>
        <tr><th>$\\cos\\varphi$</th><td>$1$</td><td>$\\frac{\\sqrt3}{2}$</td><td>$\\frac{\\sqrt2}{2}$</td><td>$\\frac12$</td><td>$0$</td><td>$-1$</td></tr>
        <tr><th>$\\tan\\varphi$</th><td>$0$</td><td>$\\frac{\\sqrt3}{3}$</td><td>$1$</td><td>$\\sqrt3$</td><td>—</td><td>$0$</td></tr>
      </table></div>` +
        note(L`გამოთვლებში ხშირად გამოგადგებათ: $\sqrt2\cdot\sqrt2=2$, $\ \sqrt3\cdot\sqrt3=3$.`),
    },
    {
      id: 'dot',
      title: 'სკალარული ნამრავლი',
      html: rows([
        ['კოორდინატებით', L`$\vec a\cdot\vec b=a_xb_x+a_yb_y+a_zb_z$`],
        ['სიგრძეებითა და კუთხით', L`$\vec a\cdot\vec b=|\vec a|\,|\vec b|\cos\varphi$`],
        ['კუთხე ვექტორებს შორის', L`$\cos\varphi=\dfrac{\vec a\cdot\vec b}{|\vec a|\,|\vec b|}$`],
        ['პერპენდიკულარობა', L`$\vec a\perp\vec b\iff\vec a\cdot\vec b=0$`],
        ['ვექტორის კვადრატი', L`$\vec a\cdot\vec a=|\vec a|^2$`],
      ]) +
        note('სკალარული ნამრავლის შედეგი <b>რიცხვია</b> (არა ვექტორი).') +
        ex(L`$\vec a=\{2,3,1\}$, $\vec b=\{3,-1,2\}$: $\ \vec a\cdot\vec b=2\cdot3+3\cdot(-1)+1\cdot2=5$. $\quad|\vec a|=6$, $|\vec b|=5$, $\varphi=60^\circ$: $\ \vec a\cdot\vec b=6\cdot5\cdot\frac12=15$.`),
    },
    {
      id: 'cross',
      title: 'ვექტორული ნამრავლი',
      html: L`<p>$\vec a\times\vec b$ არის <b>ვექტორი</b>, რომელიც მართობულია როგორც $\vec a$-ს, ისე $\vec b$-ს.</p>` +
        L`<p><b>კოორდინატებით</b> — დეტერმინანტის პირველი სტრიქონით გაშლით:</p>` +
        L`<div class="scroll formula">$\vec a\times\vec b=\begin{vmatrix}\vec i&\vec j&\vec k\\ a_x&a_y&a_z\\ b_x&b_y&b_z\end{vmatrix}=\vec i\,(a_yb_z-a_zb_y)-\vec j\,(a_xb_z-a_zb_x)+\vec k\,(a_xb_y-a_yb_x)$</div>` +
        L`<div class="scroll formula">$\vec a\times\vec b=\{a_yb_z-a_zb_y,\ \ a_zb_x-a_xb_z,\ \ a_xb_y-a_yb_x\}$</div>` +
        rows([
          ['მოდული (სიგრძე)', L`$|\vec a\times\vec b|=|\vec a|\,|\vec b|\sin\varphi$`],
          ['პარალელოგრამის ფართობი', L`$S=|\vec a\times\vec b|$`],
          ['სამკუთხედის ფართობი', L`$S=\frac12|\vec a\times\vec b|$`],
          ['ანტიკომუტატიურობა', L`$\vec b\times\vec a=-\,\vec a\times\vec b$`],
          ['კოლინეარობა', L`$\vec a\parallel\vec b\iff\vec a\times\vec b=\vec 0$`],
        ]) +
        ex(L`$\vec a=\{1,2,0\}$, $\vec b=\{3,1,0\}$: $\ \vec a\times\vec b=\{2\cdot0-0\cdot1,\ 0\cdot3-1\cdot0,\ 1\cdot1-2\cdot3\}=\{0,0,-5\}$, $\ |\vec a\times\vec b|=5$.`) +
        ex(L`$|\vec a|=6$, $|\vec b|=5$, $\varphi=30^\circ$: $\ |\vec a\times\vec b|=6\cdot5\cdot\sin30^\circ=6\cdot5\cdot\frac12=15$.`),
    },
    {
      id: 'mixed',
      title: 'შერეული ნამრავლი და დეტერმინანტი',
      html: L`<div class="scroll formula">$(\vec a,\vec b,\vec c)=(\vec a\times\vec b)\cdot\vec c=\begin{vmatrix}a_x&a_y&a_z\\ b_x&b_y&b_z\\ c_x&c_y&c_z\end{vmatrix}$</div>` +
        rows([
          ['მე-2 რიგის დეტერმინანტი', L`$\begin{vmatrix}a&b\\ c&d\end{vmatrix}=ad-bc$`],
        ]) +
        L`<p><b>მე-3 რიგის დეტერმინანტის გაშლა I სტრიქონით</b> (თითოეული მე-2 რიგის დეტერმინანტი იხსნება ფორმულით $ad-bc$):</p>` +
        L`<div class="scroll formula">$\begin{aligned}\begin{vmatrix}a_1&a_2&a_3\\ b_1&b_2&b_3\\ c_1&c_2&c_3\end{vmatrix}&=a_1\begin{vmatrix}b_2&b_3\\ c_2&c_3\end{vmatrix}-a_2\begin{vmatrix}b_1&b_3\\ c_1&c_3\end{vmatrix}+a_3\begin{vmatrix}b_1&b_2\\ c_1&c_2\end{vmatrix}\\[6pt] &=a_1(b_2c_3-b_3c_2)-a_2(b_1c_3-b_3c_1)+a_3(b_1c_2-b_2c_1)\end{aligned}$</div>` +
        rows([
          ['ნიშნების წესი', L`გაშლა შეიძლება <b>ნებისმიერი</b> სტრიქონით ან სვეტით; ელემენტის ნიშანი $(-1)^{i+j}$: $\ \begin{pmatrix}+&-&+\\ -&+&-\\ +&-&+\end{pmatrix}$`],
          ['სარიუსის წესი', L`<div class="scroll">$\Delta=a_1b_2c_3+a_2b_3c_1+a_3b_1c_2-a_3b_2c_1-a_1b_3c_2-a_2b_1c_3$</div>`],
          ['პარალელეპიპედის მოცულობა', L`$V=|(\vec a,\vec b,\vec c)|$`],
          ['პირამიდის (ტეტრაედრის) მოცულობა', L`$V=\frac16|(\vec a,\vec b,\vec c)|$`],
          ['კომპლანარობა', L`$\vec a,\vec b,\vec c$ ერთ სიბრტყეშია $\iff(\vec a,\vec b,\vec c)=0$`],
        ]) +
        note('რჩევა: გაშალეთ იმ სტრიქონით ან სვეტით, სადაც ყველაზე მეტი ნულია. თუ მთავარი დიაგონალის ქვემოთ (ან ზემოთ) ყველა ელემენტი ნულია, დეტერმინანტი დიაგონალის ელემენტების ნამრავლია.') +
        ex(L`$\begin{vmatrix}1&3&2\\ 0&2&5\\ 0&0&3\end{vmatrix}=1\cdot2\cdot3=6$; $\quad\begin{vmatrix}3&1&0\\ 2&4&0\\ 0&0&3\end{vmatrix}=3\cdot\begin{vmatrix}3&1\\ 2&4\end{vmatrix}=3\cdot(12-2)=30$ (გაშლა III სვეტით).`),
    },
    {
      id: 'limits',
      title: 'ზღვრები',
      html: `<h3>1. უწყვეტი ფუნქცია — პირდაპირი ჩასმა</h3>` +
        L`<p>თუ $x=x_0$ ჩასმისას განუზღვრელობა არ მიიღება, $\displaystyle\lim_{x\to x_0}f(x)=f(x_0)$.</p>` +
        ex(L`$\displaystyle\lim_{x\to3}(x^2+2x-4)=9+6-4=11$.`) +
        L`<h3>2. განუზღვრელობა $\frac00$ — დაშლა მამრავლებად და შეკვეცა</h3>` +
        rows([
          ['კვადრატების სხვაობა', L`$a^2-b^2=(a-b)(a+b)$`],
          ['კვადრატული სამწევრი', L`$ax^2+bx+c=a(x-x_1)(x-x_2)$, სადაც $x_{1,2}=\dfrac{-b\pm\sqrt{b^2-4ac}}{2a}$`],
          ['ვიეტის თეორემა', L`$x^2+px+q$: $\ x_1+x_2=-p$, $\ x_1x_2=q$`],
          ['საერთო მამრავლი', L`$x^2+kx=x(x+k)$`],
        ]) +
        ex(L`$\displaystyle\lim_{x\to8}\frac{x^2-64}{x-8}=\lim_{x\to8}\frac{(x-8)(x+8)}{x-8}=\lim_{x\to8}(x+8)=16$.`) +
        L`<h3>3. განუზღვრელობა $\frac{\infty}{\infty}$ — რაციონალური ფუნქცია</h3>` +
        L`<p>როცა $x\to\infty$, მრავალწევრი უსასრულოდ იზრდება, ამიტომ წილადში მრიცხველიც და მნიშვნელიც უსასრულობისკენ მიისწრაფვის. პირდაპირ „ჩასმა“ შეუძლებელია — წილადი უნდა გარდავქმნათ:</p>
        <ol class="steps">
          <li>ვპოულობთ $x$-ის <b>უმაღლეს ხარისხს</b> მთელ წილადში (მრიცხველსა და მნიშვნელს შორის უდიდესს).</li>
          <li>მრიცხველისა და მნიშვნელის <b>თითოეულ წევრს</b> ვყოფთ ამ ხარისხზე (ეს წილადის მნიშვნელობას არ ცვლის).</li>
          <li>ვიყენებთ ფაქტს: $\displaystyle\lim_{x\to\infty}\frac{C}{x^k}=0$ ($k>0$) — მუდმივი გაყოფილი უსასრულოდ დიდ რიცხვზე ნულისკენ მიისწრაფვის.</li>
          <li>ვითვლით, რაც დარჩა მრიცხველსა და მნიშვნელში.</li>
        </ol>
        <p>შედეგი დამოკიდებულია მრიცხველის ხარისხზე $n$-სა და მნიშვნელის ხარისხზე $m$-ზე:</p>` +
        L`<div class="scroll formula">$ {\displaystyle\lim_{x\to\infty}\frac{a_nx^n+\dots}{b_mx^m+\dots}=\begin{cases}0, & n\lt m\\[4pt] \dfrac{a_n}{b_m}, & n=m\\[4pt] \pm\infty, & n\gt m\end{cases}}$</div><ul class="cases"><li>$n\lt m$ — ზღვარი $0$-ია: მნიშვნელი „უფრო სწრაფად“ იზრდება.</li><li>$n=m$ — ზღვარი უფროსი კოეფიციენტების შეფარდებაა: $\dfrac{a_n}{b_m}$.</li><li>$n\gt m$ — ზღვარი $+\infty$ ან $-\infty$-ია: მრიცხველი „უფრო სწრაფად“ იზრდება.</li></ul>` +
        ex(L`$n=m$. $\ \displaystyle\lim_{x\to\infty}\frac{6x^3+1}{2x^3-x}$. უმაღლესი ხარისხია $x^3$; ვყოფთ ყველა წევრს $x^3$-ზე: $\ \displaystyle\frac{6+\dfrac{1}{x^3}}{2-\dfrac{1}{x^2}}\ \to\ \frac{6+0}{2-0}=3$.`) +
        ex(L`$n\lt m$. $\ \displaystyle\lim_{x\to\infty}\frac{3x+5}{x^2+4}$. უმაღლესი ხარისხია $x^2$: $\ \displaystyle\frac{\dfrac{3}{x}+\dfrac{5}{x^2}}{1+\dfrac{4}{x^2}}\ \to\ \frac{0+0}{1+0}=0$.`) +
        ex(L`$n\gt m$. $\ \displaystyle\lim_{x\to\infty}\frac{x^2+3}{2x-1}$. უმაღლესი ხარისხია $x^2$: $\ \displaystyle\frac{1+\dfrac{3}{x^2}}{\dfrac{2}{x}-\dfrac{1}{x^2}}$. მრიცხველი მიისწრაფვის $1$-კენ, მნიშვნელი კი — $0$-კენ (დადებითი მნიშვნელობებით). $1$-ის გაყოფა სულ უფრო მცირე დადებით რიცხვზე უსასრულოდ დიდ რიცხვს იძლევა, ამიტომ ზღვარი $=+\infty$.`) +
        note(L`როცა $n\gt m$, ნიშანს ($+\infty$ თუ $-\infty$) უფროსი კოეფიციენტების ნიშნები განსაზღვრავს: მაგალითად, $\displaystyle\lim_{x\to\infty}\frac{-x^2+1}{x+2}=-\infty$, რადგან $-1$ და $1$ განსხვავებული ნიშნისაა.`),
    },
    {
      id: 'derivtable',
      title: 'წარმოებულების ცხრილი',
      html: grid([
        L`(C)'=0`, L`(x)'=1`, L`(x^n)'=n\,x^{n-1}`, L`(\sqrt{x})'=\frac{1}{2\sqrt{x}}`,
        L`\left(\frac1x\right)'=-\frac{1}{x^2}`, L`\left(\frac{1}{x^n}\right)'=-\frac{n}{x^{n+1}}`,
        L`(e^x)'=e^x`, L`(a^x)'=a^x\ln a`, L`(\ln x)'=\frac1x`, L`(\log_a x)'=\frac{1}{x\ln a}`,
        L`(\sin x)'=\cos x`, L`(\cos x)'=-\sin x`, L`(\tan x)'=\frac{1}{\cos^2x}`, L`(\cot x)'=-\frac{1}{\sin^2x}`,
      ]) +
        note(L`$\tan x$ და $\cot x$ ქართულ სახელმძღვანელოებში ხშირად აღინიშნება როგორც $\operatorname{tg}x$ და $\operatorname{ctg}x$. ფესვები და წილადები ჯობია ჯერ ხარისხად ჩაიწეროს: $\sqrt x=x^{1/2}$, $\ \frac{1}{x^n}=x^{-n}$.`) +
        `<h3>რთული ფუნქციის ვერსიები ($u=u(x)$)</h3>` +
        grid([
          L`(u^n)'=n\,u^{n-1}\cdot u'`, L`(e^u)'=e^u\cdot u'`, L`(\ln u)'=\frac{u'}{u}`,
          L`(\sin u)'=\cos u\cdot u'`, L`(\cos u)'=-\sin u\cdot u'`, L`(\sqrt u)'=\frac{u'}{2\sqrt u}`,
          L`(\sin kx)'=k\cos kx`, L`(\cos kx)'=-k\sin kx`, L`(e^{kx})'=k\,e^{kx}`,
          L`(\ln kx)'=\frac1x`, L`\big((ax+b)^n\big)'=na\,(ax+b)^{n-1}`, L`\left(e^{x^n}\right)'=nx^{n-1}e^{x^n}`,
        ]),
    },
    {
      id: 'rules',
      title: 'გაწარმოების წესები',
      html: rows([
        ['ჯამი / სხვაობა', L`$(u\pm v)'=u'\pm v'$`],
        ['მუდმივი მამრავლი', L`$(C\cdot u)'=C\cdot u'$`],
        ['ნამრავლი', L`$(u\cdot v)'=u'v+uv'$`],
        ['შეფარდება', L`$\left(\dfrac uv\right)'=\dfrac{u'v-uv'}{v^2}$`],
        ['მუდმივი გაყოფილი ფუნქციაზე', L`$\left(\dfrac Cv\right)'=-\dfrac{C\,v'}{v^2}$`],
        ['რთული ფუნქცია', L`$\big(f(g(x))\big)'=f'(g(x))\cdot g'(x)$`],
      ]) +
        note(L`შეფარდების ფორმულაში რიგს აქვს მნიშვნელობა: მრიცხველში ჯერ $u'v$, შემდეგ <b>მინუს</b> $uv'$. რთულ ფუნქციაში არ დაგავიწყდეთ შიგა ფუნქციის წარმოებულზე გამრავლება.`) +
        ex(L`$(x^2\cos x)'=2x\cos x+x^2\cdot(-\sin x)=2x\cos x-x^2\sin x$.`) +
        ex(L`$\left(\dfrac{x}{x+3}\right)'=\dfrac{1\cdot(x+3)-x\cdot1}{(x+3)^2}=\dfrac{3}{(x+3)^2}$.`) +
        ex(L`$\big((3x+2)^4\big)'=4(3x+2)^3\cdot3=12(3x+2)^3$.`),
    },
    {
      id: 'partial',
      title: 'ორი ცვლადის ფუნქციის კერძო წარმოებულები',
      html: rows([
        [L`$\dfrac{\partial z}{\partial x}$`, L`ვაწარმოებთ $x$-ით, ხოლო $y$ ითვლება <b>მუდმივად</b>`],
        [L`$\dfrac{\partial z}{\partial y}$`, L`ვაწარმოებთ $y$-ით, ხოლო $x$ ითვლება <b>მუდმივად</b>`],
      ]) +
        note('წევრი, რომელიც გასაწარმოებელ ცვლადს არ შეიცავს, მუდმივია და მისი წარმოებული 0-ია. დანარჩენი — ჩვეულებრივი წესებით.') +
        ex(L`$z=x^4-3xy+y^2$: $\ \dfrac{\partial z}{\partial x}=4x^3-3y$, $\ \ \dfrac{\partial z}{\partial y}=-3x+2y$.`),
    },
    {
      id: 'extremum',
      title: 'ფუნქციის უდიდესი და უმცირესი მნიშვნელობა სეგმენტზე',
      html: L`<p>$[a;b]$ სეგმენტზე უწყვეტი ფუნქცია უდიდეს და უმცირეს მნიშვნელობას აღწევს ან სეგმენტის ბოლოებში, ან კრიტიკულ წერტილებში.</p>
        <ol class="steps">
          <li>ვიპოვოთ $f'(x)$.</li>
          <li>ვიპოვოთ კრიტიკული წერტილები: $f'(x)=0$ (ან $f'$ არ არსებობს). დავტოვოთ მხოლოდ ისინი, რომლებიც $(a;b)$ შუალედს ეკუთვნის.</li>
          <li>გამოვთვალოთ $f(a)$, $f(b)$ და $f$ კრიტიკულ წერტილებში.</li>
          <li>მიღებული რიცხვებიდან უდიდესი — $\max$, უმცირესი — $\min$.</li>
        </ol>` +
        rows([
          [L`$f'(x)>0$`, 'ფუნქცია ზრდადია: $\\min=f(a)$, $\\max=f(b)$'],
          [L`$f'(x)\lt 0$`, 'ფუნქცია კლებადია: $\\max=f(a)$, $\\min=f(b)$'],
        ]) +
        ex(L`$f(x)=x^2+4x$, $[1;3]$: $f'(x)=2x+4=0\Rightarrow x=-2\notin[1;3]$. $f(1)=5$, $f(3)=21$ $\Rightarrow$ $\min=5$, $\max=21$.`),
    },
    {
      id: 'inttable',
      title: 'განუსაზღვრელი ინტეგრალების ცხრილი',
      html: grid([
        L`\int 0\,dx=C`, L`\int dx=x+C`, L`\int x^n\,dx=\frac{x^{n+1}}{n+1}+C\ \ (n\ne-1)`,
        L`\int\frac{dx}{x}=\ln|x|+C`, L`\int\frac{dx}{x^2}=-\frac1x+C`, L`\int\sqrt x\,dx=\frac23x^{3/2}+C`,
        L`\int e^x\,dx=e^x+C`, L`\int a^x\,dx=\frac{a^x}{\ln a}+C`,
        L`\int\sin x\,dx=-\cos x+C`, L`\int\cos x\,dx=\sin x+C`,
        L`\int\frac{dx}{\cos^2x}=\tan x+C`, L`\int\frac{dx}{\sin^2x}=-\cot x+C`,
        L`\int\frac{dx}{1+x^2}=\arctan x+C`, L`\int\frac{dx}{\sqrt{1-x^2}}=\arcsin x+C`,
        L`\int e^{kx}dx=\frac1k\,e^{kx}+C`, L`\int\sin kx\,dx=-\frac1k\cos kx+C`, L`\int\cos kx\,dx=\frac1k\sin kx+C`,
      ]) +
        '<h3>თვისებები</h3>' +
        rows([
          ['ჯამი / სხვაობა', L`$\int(f\pm g)\,dx=\int f\,dx\pm\int g\,dx$`],
          ['მუდმივი მამრავლი', L`$\int C\,f(x)\,dx=C\int f(x)\,dx$`],
          ['შემოწმება', L`თუ $\int f(x)\,dx=F(x)+C$, მაშინ $F'(x)=f(x)$`],
        ]) +
        ex(L`$\int(6x^2+2x-3)\,dx=6\cdot\frac{x^3}{3}+2\cdot\frac{x^2}{2}-3x+C=2x^3+x^2-3x+C$.`),
    },
    {
      id: 'definite',
      title: 'განსაზღვრული ინტეგრალი',
      html: L`<div class="scroll formula">$\displaystyle\int_a^b f(x)\,dx=F(x)\Big|_a^b=F(b)-F(a)$ &nbsp; (ნიუტონ–ლაიბნიცის ფორმულა, $F'=f$)</div>` +
        rows([
          ['ტოლი საზღვრები', L`$\displaystyle\int_a^a f(x)\,dx=0$`],
          ['საზღვრების გაცვლა', L`$\displaystyle\int_a^b f(x)\,dx=-\int_b^a f(x)\,dx$`],
          ['ადიტიურობა', L`$\displaystyle\int_a^b f\,dx=\int_a^c f\,dx+\int_c^b f\,dx$`],
        ]) +
        note(L`სასარგებლო მნიშვნელობები: $\ln1=0$, $\ \ln e=1$, $\ \ln e^n=n$, $\ \sin0=0$, $\ \cos0=1$, $\ \sin\pi=0$, $\ \cos\pi=-1$, $\ \sin\frac\pi2=1$, $\ \cos\frac\pi2=0$.`) +
        ex(L`$\displaystyle\int_1^4x^2\,dx=\frac{x^3}{3}\Big|_1^4=\frac{64}{3}-\frac13=21$; $\quad\displaystyle\int_0^\pi3\sin x\,dx=-3\cos x\Big|_0^\pi=3+3=6$.`),
    },
    {
      id: 'area',
      title: 'ბრტყელი ფიგურის ფართობი',
      html: '<div class="figs">' +
        fig(plot({ xmin: -0.6, xmax: 4.6, ymin: -0.8, ymax: 5.2, f: (x) => 1 + 0.22 * x * x, a: 1, b: 4,
          vlines: [1, 4], ticks: [[1, 'a'], [4, 'b']], labels: [[2.2, 4.4, 'y = f(x)']] }),
          L`$f(x)\ge0$ $[a;b]$-ზე:<br>$S=\displaystyle\int_a^b f(x)\,dx$`) +
        fig(plot({ xmin: -3, xmax: 3, ymin: -5, ymax: 3.5, f: (x) => x * x - 4, a: -2, b: 2,
          ticks: [[-2, 'a'], [2, 'b']], labels: [[0.5, 2.6, 'y = f(x)']] }),
          L`$f(x)\le0$ $[a;b]$-ზე:<br>$S=-\displaystyle\int_a^b f(x)\,dx$`) +
        fig(plot({ xmin: -2, xmax: 3.6, ymin: -0.8, ymax: 6.2, f: (x) => x + 2, g: (x) => x * x, a: -1, b: 2,
          vlines: [-1, 2], ticks: [[-1, 'a'], [2, 'b']], labels: [[2.45, 3.6, 'y = f(x)'], [-1.95, 4.6, 'y = g(x)', 'c2']] }),
          L`ორ წირს შორის ($f\ge g$):<br>$S=\displaystyle\int_a^b\big(f(x)-g(x)\big)\,dx$`) +
        '</div>' +
        note(L`თუ საზღვრები ($x=a$, $x=b$) მოცემული არ არის, ისინი გადაკვეთის წერტილებია: მაგალითად, პარაბოლისა და $Ox$ ღერძის შემთხვევაში ვხსნით განტოლებას $f(x)=0$.`) +
        '<div class="figs">' +
        fig(plot({ xmin: -1, xmax: 7, ymin: -4, ymax: 40, f: (x) => x * x, a: 0, b: 6,
          vlines: [6], ticks: [[6, '6']], labels: [[3.1, 33, 'y = x²']] }),
          L`<b>მაგალითი.</b> $y=x^2$, $Ox$ ღერძი და $x=6$:<br>$S=\displaystyle\int_0^6x^2\,dx=\frac{x^3}{3}\Big|_0^6=\frac{216}{3}=72$.`) +
        fig(plot({ xmin: -1.7, xmax: 1.7, ymin: -1.2, ymax: 7, f: (x) => 6 - 6 * x * x, a: -1, b: 1,
          ticks: [[-1, '−1'], [1, '1']], labels: [[0.3, 6.6, 'y = 6 − 6x²']] }),
          L`<b>მაგალითი.</b> $y=6-6x^2$ და $Ox$: $\ 6-6x^2=0\Rightarrow x=\pm1$;<br>$S=\displaystyle\int_{-1}^{1}(6-6x^2)\,dx=(6x-2x^3)\Big|_{-1}^{1}=4-(-4)=8$.`) +
        '</div>',
    },
  ];

  // რომელი თეორიული სექცია ეხება თითოეულ თემას
  const FOR_TOPIC = {
    I: 'vectors', II: 'dot', III: 'mixed', IV: 'cross', V: 'limits', VI: 'limits', VII: 'limits',
    VIII: 'derivtable', IX: 'rules', X: 'rules', XI: 'rules', XII: 'extremum',
    XIII: 'inttable', XIV: 'definite', XV: 'area', XVI: 'partial',
  };

  global.MathTheory = { SECTIONS, FOR_TOPIC, plot };
})(typeof window !== 'undefined' ? window : globalThis);
