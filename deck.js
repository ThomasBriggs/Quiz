/* Builds the slides from slides.js. You shouldn't need to edit this. */
(() => {
  const el = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids.filter(Boolean)); return n; };
  const Q = window.QUIZ;
  if (!Q) {
    document.body.append(el('div', 'error', 'slides.js could not be read. Check your last edit: a missing quote mark, comma or bracket is the usual cause.'));
    return;
  }
  document.title = Q.title;
  const slides = document.querySelector('.slides');
  const add = (cls, transition, ...kids) => {
    const s = el('section', '', el('div', 's ' + cls, ...kids));
    s.dataset.transition = transition;
    slides.append(s);
  };
  const text = (tag, cls, t) => t ? el(tag, cls, t) : null;
  const card = (label, title, sub) => add('', 'zoom', text('div', 'ribbon', label), text('h1', '', title), text('p', 'sub', sub));
  const head = (n, q) => el('div', 'qhead', el('div', 'num', String(n)), text('h2', '', q));
  const answers = round => {
    const list = round.questions.map((q, i) => ({ ...q, n: i + 1 })).filter(q => q.answer);
    if (!Q.showAnswers || !list.length) return;
    card(round.label, 'Answers', '');
    list.forEach(q => add('', 'slide', head(q.n, q.question), el('div', 'answer fragment zoom-in', q.answer)));
  };

  // Finds media/round2/<name>-1..4 and shows however many exist.
  const EXT = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'JPG', 'JPEG', 'PNG'];
  const find = name => new Promise(done => {
    let i = 0;
    const img = new Image();
    const next = () => { if (i >= EXT.length) return done(null); img.src = 'media/round2/' + name + '.' + EXT[i++]; };
    img.onload = () => done(img);
    img.onerror = next;
    next();
  });
  const photos = name => {
    const row = el('div', 'photos', ...[1, 2, 3].map(n => el('div', 'frame empty', name + '-' + n)));
    Promise.all([1, 2, 3, 4].map(n => find(name + '-' + n))).then(all => {
      const found = all.filter(Boolean);
      if (found.length) row.replaceChildren(...found.map(i => el('div', 'frame', i)));
    });
    return row;
  };

  // Photo round answers: the photos again, then the answer on the next slide.
  const photoAnswers = round => {
    const list = round.questions.map((q, i) => ({ ...q, n: i + 1 })).filter(q => q.answer);
    if (!Q.showAnswers || !list.length) return;
    card(round.label, 'Answers', '');
    list.forEach(q => {
      add('photo', 'slide', head(q.n), photos('q' + q.n));
      add('', 'zoom', head(q.n), el('div', 'answer', q.answer));
    });
  };

  card('', Q.title, Q.subtitle);
  const { round1: A, round2: B, round3: C } = Q;
  card(A.label, A.title, A.subtitle);
  A.questions.forEach((q, i) => {
    const c = q.choices || [];
    add('', 'slide', head(i + 1, q.question), c.length ? el('div', 'choices fragment fade-up',
      ...c.map((t, j) => el('div', 'choice', el('b', '', String.fromCharCode(65 + j)), el('span', '', t)))) : null);
  });
  answers(A);
  card(B.label, B.title, B.subtitle);
  add('photo', 'slide', text('h2', '', B.exampleTitle), text('p', 'sub', B.exampleText), photos('example'));
  if (B.exampleAnswer) add('', 'zoom', text('h2', '', B.exampleTitle), el('div', 'answer', B.exampleAnswer));
  B.questions.forEach((q, i) => add('photo', 'slide', head(i + 1), photos('q' + (i + 1))));
  photoAnswers(B);
  card(C.label, C.title, C.subtitle);
  card('', Q.endTitle, Q.endText);

  // Scenery: hills, pines and a row of lights
  let pines = '<path fill="#1b4b55" d="M0 210Q400 90 820 190T1600 150V300H0z"/>';
  for (let i = 0; i < 26; i++) {
    const x = i * 64 + (i * 37) % 30, h = 70 + (i * 53) % 85, y = 270;
    for (let k = 0; k < 3; k++) {
      const t = y - h + k * h * .27, w = h * (.16 + k * .08);
      pines += `<path fill="#0f3a35" d="M${x} ${t}l${w} ${h * .42}h${-2 * w}z"/>`;
    }
  }
  document.getElementById('scene').innerHTML = pines + '<path fill="#dcebf0" d="M0 262Q300 225 700 262T1600 245V300H0z"/>';
  ['#ff4d5e', '#ffc857', '#4ddb8a', '#5bbcff'].flatMap((c, i, a) => Array.from({ length: 7 }, (_, k) => a[(i * 7 + k) % 4])).forEach(c => {
    const b = el('i'); b.style.setProperty('--c', c); document.getElementById('lights').append(b);
  });

  // Snow
  const cv = document.getElementById('snow'), g = cv.getContext('2d');
  const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
  size(); addEventListener('resize', size);
  const flakes = Array.from({ length: 130 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 3, p: Math.random() * 6 }));
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let last = 0;
  const draw = t => {
    const dt = Math.min(t - last, 50) / 1000; last = t;
    g.clearRect(0, 0, cv.width, cv.height);
    g.fillStyle = '#ffffffb0';
    for (const f of flakes) {
      f.y = (f.y + dt * f.r * .022) % 1.02;
      g.beginPath(); g.arc(f.x * cv.width + Math.sin(t / 1500 + f.p) * 18, f.y * cv.height, f.r, 0, 7); g.fill();
    }
    if (!still) requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);

  Reveal.initialize({ width: 1280, height: 720, margin: .05, center: false, hash: true, controls: false, progress: true, transitionSpeed: 'default' });
  document.addEventListener('click', e => {
    if (!Reveal.isOverview() && !e.target.closest('a, button, input, video, audio, .progress')) Reveal.next();
  });
})();
