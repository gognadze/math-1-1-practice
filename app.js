// გვერდის ლოგიკა: მთავარი გვერდი, თემის ვარჯიში, სრული ვარიანტი.
(function () {
  'use strict';
  const { TOPICS } = window.MathProblems;
  const THEORY = window.MathTheory;
  const app = document.getElementById('app');
  const LABELS = ['ა', 'ბ', 'გ', 'დ'];

  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // ყველა ფორმულა „დიდი“ (display) სტილით, რომ წილადები კარგად იკითხებოდეს
  const big = (s) => String(s).replace(/\$([^$]+)\$/g, (_, m) => '$\\displaystyle ' + m + '$');
  function tex(el) {
    if (window.renderMathInElement) {
      window.renderMathInElement(el, { delimiters: [{ left: '$', right: '$', display: false }], throwOnError: false });
    }
  }
  function parseNum(s) {
    s = String(s).trim().replace(/[−–]/g, '-').replace(',', '.').replace(/\s+/g, '');
    if (!s) return NaN;
    const m = s.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
    if (m) return parseFloat(m[1]) / parseFloat(m[2]);
    return /^-?\d+(\.\d+)?$/.test(s) ? parseFloat(s) : NaN;
  }

  // ერთი ამოცანის ბარათი. instant=true — პასუხი მაშინვე მოწმდება (თემის რეჟიმი).
  function makeCard(p, { num = '', instant = false, onAnswer = null } = {}) {
    const el = document.createElement('section');
    el.className = 'card';
    el.innerHTML = `<div class="qhead">${num ? `<span class="qnum">${num}</span>` : ''}<div class="q">${big(p.q)}</div></div>`;
    const state = { choice: null, value: '', done: false };
    let choiceBtns = [], input = null, hint = null;

    if (p.type === 'mc') {
      const box = document.createElement('div');
      box.className = 'choices';
      p.choices.forEach((c, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'choice';
        b.innerHTML = `<span class="lbl">${LABELS[i]})</span><span>${big('$' + c + '$')}</span>`;
        b.addEventListener('click', () => {
          if (state.done) return;
          state.choice = c;
          choiceBtns.forEach((x) => x.classList.toggle('selected', x === b));
          if (instant) finish();
        });
        choiceBtns.push(b);
        box.appendChild(b);
      });
      el.appendChild(box);
    } else {
      const row = document.createElement('div');
      row.className = 'numrow';
      input = document.createElement('input');
      input.type = 'text';
      input.inputMode = 'decimal';
      input.autocomplete = 'off';
      input.placeholder = 'პასუხი';
      input.setAttribute('aria-label', 'პასუხი');
      input.addEventListener('input', () => { state.value = input.value; if (hint) hint.hidden = true; });
      row.appendChild(input);
      if (instant) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn';
        b.textContent = 'შემოწმება';
        b.addEventListener('click', () => tryFinish());
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter') tryFinish(); });
        row.appendChild(b);
      }
      el.appendChild(row);
      hint = document.createElement('div');
      hint.className = 'hint';
      hint.hidden = true;
      hint.textContent = 'შეიყვანეთ რიცხვი (მაგ.: 12, -4, 4.5 ან 9/2)';
      el.appendChild(hint);
    }

    function answered() {
      return p.type === 'mc' ? state.choice !== null : !Number.isNaN(parseNum(state.value));
    }
    function correct() {
      if (p.type === 'mc') return state.choice === p.answer;
      const v = parseNum(state.value);
      return Math.abs(v - p.answer) < 1e-6;
    }
    function tryFinish() {
      if (!answered()) { hint.hidden = false; return; }
      finish();
    }
    function finish() {
      if (state.done) return;
      state.done = true;
      const ok = answered() && correct();
      el.classList.add(ok ? 'ok' : 'bad');
      if (p.type === 'mc') {
        choiceBtns.forEach((b, i) => {
          b.disabled = true;
          const c = p.choices[i];
          if (c === p.answer) b.classList.add('correct');
          else if (c === state.choice) b.classList.add('wrong');
        });
      } else {
        input.disabled = true;
        el.querySelectorAll('.numrow button').forEach((b) => (b.disabled = true));
        if (answered()) input.classList.add(ok ? 'correct' : 'wrong');
        if (hint) hint.hidden = true;
      }
      const fb = document.createElement('div');
      fb.className = 'feedback';
      const shown = p.type === 'mc' ? p.answer : String(p.answer);
      let verdict;
      if (ok) verdict = '<div class="verdict ok">✓ სწორია!</div>';
      else if (!answered()) verdict = `<div class="verdict bad">პასუხი არ არის გაცემული. სწორი პასუხი: $${shown}$</div>`;
      else verdict = `<div class="verdict bad">✗ არასწორია. სწორი პასუხი: $${shown}$</div>`;
      fb.innerHTML = big(verdict) + `<div class="sol-title">ამოხსნა:</div><div class="sol">${big(p.sol)}</div>`;
      el.appendChild(fb);
      tex(fb);
      if (onAnswer) onAnswer(ok);
    }
    tex(el);
    return { el, finish, correct: () => answered() && correct() };
  }

  // ───────── მთავარი გვერდი ─────────
  function renderHome() {
    document.title = 'მათემატიკა 1.1 — სავარჯიშო';
    app.innerHTML = `
      <h1>მათემატიკა 1.1 სავარჯიშოები</h1>
      <p class="lead">ამოცანები იგივე ტიპისაა, რაც სავარჯიშო ვარიანტში, ოღონდ რიცხვები ყოველ ჯერზე იცვლება — შეგიძლიათ ივარჯიშოთ რამდენჯერაც გინდათ.</p>
      <div class="hero">
        <div><h3>სრული ვარიანტი</h3><p>16 ამოცანა — თითო თითოეული თემიდან. შედეგს ბოლოს ნახავთ.</p></div>
        <a class="btn" href="#exam" style="text-decoration:none">დაწყება</a>
      </div>
      <div class="hero" style="margin-top:12px">
        <div><h3>თეორია</h3><p>წარმოებულებისა და ინტეგრალების ცხრილები, გაწარმოების წესები, ვექტორები, ზღვრები — ყველაფერი, რაც ამოხსნისთვის გჭირდებათ.</p></div>
        <a class="btn secondary" href="#theory" style="text-decoration:none">გახსნა</a>
      </div>
      <h2>სავარჯიშოები თემების მიხედვით</h2>
      <div class="topics">${TOPICS.map((t) => `<button type="button" class="topic" data-id="${t.id}"><b>${t.id}</b><span>${esc(t.title)}</span></button>`).join('')}</div>`;
    app.querySelectorAll('.topic').forEach((b) => b.addEventListener('click', () => { location.hash = 'topic/' + b.dataset.id; }));
  }

  // ───────── თემის ვარჯიში ─────────
  function renderTopic(id) {
    const t = TOPICS.find((x) => x.id === id);
    if (!t) return renderHome();
    document.title = `${t.id}. ${t.title} — მათემატიკა 1.1`;
    let right = 0, total = 0;
    app.innerHTML = `
      <div class="bar"><a class="back" href="#">← ყველა თემა</a>
        <a class="back" href="#theory/${THEORY.FOR_TOPIC[t.id]}">თეორია ამ თემაზე →</a></div>
      <div class="bar"><h1>${t.id}. ${esc(t.title)}</h1><span class="stat"></span></div>
      <div id="slot"></div>
      <div class="actions"><button type="button" class="btn" id="next" hidden>შემდეგი ამოცანა →</button></div>`;
    const slot = app.querySelector('#slot');
    const next = app.querySelector('#next');
    const stat = app.querySelector('.stat');
    const upd = () => { stat.textContent = total ? `სწორი: ${right} / ${total}` : ''; };
    function newProblem() {
      next.hidden = true;
      const card = makeCard(t.generate(), {
        instant: true,
        onAnswer(ok) { total++; if (ok) right++; upd(); next.hidden = false; next.focus(); },
      });
      slot.replaceChildren(card.el);
      const inp = card.el.querySelector('input');
      if (inp) inp.focus();
    }
    next.addEventListener('click', newProblem);
    upd();
    newProblem();
  }

  // ───────── სრული ვარიანტი ─────────
  function renderExam() {
    document.title = 'სრული ვარიანტი — მათემატიკა 1.1';
    app.innerHTML = `
      <a class="back" href="#">← მთავარი</a>
      <div class="bar"><h1>სრული ვარიანტი</h1><span class="stat">16 ამოცანა</span></div>
      <div id="score"></div><div id="list"></div>
      <div class="actions"><button type="button" class="btn" id="submit">დასრულება და შემოწმება</button>
      <button type="button" class="btn secondary" id="again">ახალი ვარიანტი</button></div>`;
    const list = app.querySelector('#list');
    const cards = TOPICS.map((t) => makeCard(t.generate(), { num: t.id + '.' }));
    cards.forEach((c) => list.appendChild(c.el));
    const submit = app.querySelector('#submit');
    submit.addEventListener('click', () => {
      cards.forEach((c) => c.finish());
      const n = cards.filter((c) => c.correct()).length;
      const score = app.querySelector('#score');
      score.innerHTML = `<div class="score"><span>შედეგი: <strong>${n} / ${cards.length}</strong></span>
        <button type="button" class="btn" id="again2">ახალი ვარიანტი</button></div>`;
      score.querySelector('#again2').addEventListener('click', renderExam);
      submit.hidden = true;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    app.querySelector('#again').addEventListener('click', () => { renderExam(); window.scrollTo(0, 0); });
  }

  // ───────── თეორია ─────────
  function renderTheory(sectionId) {
    document.title = 'თეორია — მათემატიკა 1.1';
    const S = THEORY.SECTIONS;
    app.innerHTML = `
      <a class="back" href="#">← მთავარი</a>
      <h1>თეორია</h1>
      <p class="lead">ფორმულები და წესები, რომლებიც საჭიროა სავარჯიშოების ამოსახსნელად.</p>
      <nav class="toc">${S.map((s, i) => `<button type="button" data-id="${s.id}">${i + 1}. ${esc(s.title)}</button>`).join('')}</nav>
      ${S.map((s, i) => `<section class="card theory" id="th-${s.id}"><h2>${i + 1}. ${esc(s.title)}</h2>${big(s.html)}</section>`).join('')}`;
    tex(app);
    const go = (id, smooth) => {
      const el = document.getElementById('th-' + id);
      if (el) el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
    };
    app.querySelectorAll('.toc button').forEach((b) => b.addEventListener('click', () => {
      history.replaceState(null, '', '#theory/' + b.dataset.id);
      go(b.dataset.id, true);
    }));
    if (sectionId) requestAnimationFrame(() => go(sectionId, false));
  }

  // GoatCounter: თითოეული „გვერდი“ (#topic/III, #theory, #exam ...) ცალკე ითვლება
  function track(h) {
    const path = '/' + (h.startsWith('theory') ? 'theory' : h);
    let tries = 0;
    const send = () => {
      if (window.goatcounter && window.goatcounter.count) {
        window.goatcounter.count({ path, title: document.title });
      } else if (tries++ < 20) setTimeout(send, 500);
    };
    send();
  }

  function route() {
    const h = location.hash.replace(/^#\/?/, '');
    window.scrollTo(0, 0);
    setTimeout(() => track(h), 0);
    if (h === 'exam') renderExam();
    else if (h.startsWith('topic/')) renderTopic(h.slice(6));
    else if (h === 'theory' || h.startsWith('theory/')) renderTheory(h.slice(7));
    else renderHome();
  }
  window.addEventListener('hashchange', route);
  route();
})();
