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
document.querySelectorAll('article.card, figure').forEach(c => c.onclick = () => popup(c));

// Falling leaves on the home page
if (document.querySelector('a.card')) {
  for (let i = 0; i < 14; i++) setTimeout(() => {
    const l = document.createElement('span');
    l.className = 'leaf';
    l.textContent = '\u{1F343}';
    l.style.left = Math.random() * 95 + 'vw';
    l.style.animationDuration = 5 + Math.random() * 5 + 's';
    l.onanimationend = () => l.remove();
    document.body.appendChild(l);
  }, i * 350);
}

// Back to top button
const top_ = document.createElement('button');
top_.id = 'top'; top_.textContent = '\u2191'; top_.setAttribute('aria-label', 'Back to top');
top_.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
document.body.appendChild(top_);
window.addEventListener('scroll', () => top_.style.display = scrollY > 300 ? 'block' : 'none');
