// Fade in sections on scroll
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); }
}), { threshold: 0.05 });
document.querySelectorAll('main section').forEach(s => { s.classList.add('reveal'); io.observe(s); });

// Popup when a card or photo is clicked
function popup(el) {
  const m = document.createElement('div');
  m.className = 'modal';
  m.innerHTML = '<div role="dialog" aria-modal="true"><button aria-label="Close">&times;</button>' + el.innerHTML + '</div>';
  const close = () => { m.remove(); document.removeEventListener('keydown', esc); };
  const esc = e => { if (e.key === 'Escape') close(); };
  m.onclick = e => { if (e.target === m || e.target.tagName === 'BUTTON') close(); };
  document.addEventListener('keydown', esc);
  document.body.appendChild(m);
}
document.querySelectorAll('figure').forEach(c => c.onclick = () => popup(c));

// Background art, falling leaves and leaf cursor
(function () {
  const uri = svg => 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  const ns = 'xmlns="http://www.w3.org/2000/svg"';
  const leafCursor = fill => uri(`<svg ${ns} width="32" height="32" viewBox="0 0 32 32"><path d="M3 3C18 2 29 10 27 27C11 29 2 18 3 3Z" fill="${fill}" stroke="#2e2a22" stroke-width="1.5"/><path d="M4 4L30 30" fill="none" stroke="#2e2a22" stroke-width="1.5"/></svg>`);

  const css = document.createElement('style');
  css.textContent = `
    html{font-size:19px}
    header h1{font-size:3.2rem;font-weight:700}
    h2{font-size:2.1rem;font-weight:700}
    h3,summary,.brand{font-weight:700}
    html,body{cursor:${leafCursor('#8aa05a')} 3 3,auto}
    a,button,summary,article.card,figure,.tip{cursor:${leafCursor('#d9774a')} 3 3,pointer}
    .plant{position:fixed;bottom:0;width:min(280px,34vw);height:auto;z-index:-2;pointer-events:none;opacity:.35}
    .plant.l{left:0}.plant.r{right:0;transform:scaleX(-1)}
    .leaf{position:fixed;top:-40px;z-index:-1;pointer-events:none;opacity:.7;animation:fall linear infinite}
    @keyframes fall{0%{transform:translate(0,0) rotate(0)}50%{transform:translate(50px,55vh) rotate(180deg)}100%{transform:translate(-10px,112vh) rotate(360deg)}}
    @media (prefers-reduced-motion:reduce){.leaf{display:none}}`;
  document.head.appendChild(css);

  // Line-drawn leaf sprig, fern and flower
  const leaf = (x, y, a, k) => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${k})" d="M0 0C12-18 36-18 52 0C36 18 12 18 0 0ZM0 0H42"/>`;
  let art = '<path d="M60 520C70 400 40 300 90 130"/>';
  [[62,450,1],[57,380,.95],[58,310,.85],[66,240,.75],[78,180,.6]].forEach(([x, y, k]) => {
    art += leaf(x, y, -35, k) + leaf(x, y - 25, -145, k);
  });
  art += leaf(90, 130, -75, .6);
  art += '<path d="M130 520C140 440 160 380 230 320"/>';
  for (let i = 0; i < 7; i++) {
    const x = 140 + i * 13, y = 455 - i * 21, k = .7 - i * .07;
    art += leaf(x, y, -5, k) + leaf(x, y, -110, k);
  }
  art += '<path d="M100 520C105 470 120 430 135 405"/><circle cx="137" cy="390" r="6"/>';
  for (let i = 0; i < 6; i++) art += `<ellipse cx="137" cy="372" rx="7" ry="13" transform="rotate(${i * 60} 137 390)"/>`;

  ['l', 'r'].forEach(side => document.body.insertAdjacentHTML('beforeend',
    `<svg class="plant ${side}" viewBox="0 0 280 520" fill="none" stroke="#5b6b3a" stroke-width="1.3" stroke-linecap="round" aria-hidden="true">${art}</svg>`));

  // Leaves that never stop falling
  for (let i = 0; i < 16; i++) {
    const l = document.createElement('span');
    l.className = 'leaf';
    l.textContent = i % 3 ? '\u{1F343}' : '\u{1F342}';
    l.style.left = (i * 6.2 + Math.random() * 4) + 'vw';
    l.style.fontSize = 14 + Math.random() * 14 + 'px';
    const t = 9 + Math.random() * 9;
    l.style.animationDuration = t + 's';
    l.style.animationDelay = -Math.random() * t + 's';
    document.body.appendChild(l);
  }
})();

// Back to top button
const top_ = document.createElement('button');
top_.id = 'top'; top_.textContent = '\u2191'; top_.setAttribute('aria-label', 'Back to top');
top_.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
document.body.appendChild(top_);
window.addEventListener('scroll', () => top_.style.display = scrollY > 300 ? 'block' : 'none');

// Flip cards: name + picture in front, details behind
(function () {
  const css = document.createElement('style');
  css.textContent = `
    article.card,article.card:hover{background:none;border:0;box-shadow:none;padding:0;transform:none;perspective:1000px}
    .inner{display:grid;height:100%;transform-style:preserve-3d;transition:transform .7s}
    article.flipped .inner{transform:rotateY(180deg)}
    .face{grid-area:1/1;background:var(--card);border:1px solid var(--ink);padding:20px;box-shadow:6px 6px 0 #2e2a2222;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow-wrap:anywhere}
    .front{text-align:center}
    .back{transform:rotateY(180deg)}
    .hint{display:block;margin-top:8px;color:var(--clay);font-size:.8rem}`;
  document.head.appendChild(css);

  document.querySelectorAll('article.card').forEach(card => {
    const inner = document.createElement('div'), front = document.createElement('div'), back = document.createElement('div');
    inner.className = 'inner'; front.className = 'face front'; back.className = 'face back';
    const photo = card.querySelector('.photo'), name = card.querySelector('h3');
    if (photo) front.appendChild(photo);
    if (name) { front.appendChild(name); back.appendChild(name.cloneNode(true)); }
    while (card.firstChild) back.appendChild(card.firstChild);
    front.insertAdjacentHTML('beforeend', '<span class="hint">Click to flip &#8635;</span>');
    inner.append(front, back);
    card.appendChild(inner);
    card.tabIndex = 0;
    const flip = () => card.classList.toggle('flipped');
    card.addEventListener('click', flip);
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
  });
})();
