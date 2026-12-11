// Mobile menu
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
}

// Photos: use the real file if it exists, otherwise leave the warm placeholder with a hint label.
document.querySelectorAll('.photo[data-src]').forEach((el) => {
  const src = el.dataset.src;
  const img = new Image();
  img.onload = () => { el.style.backgroundImage = `url("${src}")`; el.style.setProperty('--img', `url("${src}")`); };
  img.onerror = () => el.classList.add('is-empty');
  img.src = src;
});

// Quiet fade-in on scroll
const items = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  items.forEach((i) => io.observe(i));
} else {
  items.forEach((i) => i.classList.add('in'));
}

// Contact form. If the form has a data-endpoint (Formspree, Netlify, etc.) it sends straight to Kelsey's inbox.
// With no endpoint it falls back to opening an email already written out.
const form = document.getElementById('inquiry');
if (form) {
  const status = document.getElementById('form-status');
  const submitBtn = form.querySelector('button[type="submit"]');
  const note = form.querySelector('.form-note');
  if (form.dataset.endpoint && note) note.textContent = 'I read every one of these myself and will write back soon.';
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const d = new FormData(form);
    const endpoint = form.dataset.endpoint;
    if (endpoint) {
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending…'; }
      try {
        const res = await fetch(endpoint, { method: 'POST', body: d, headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error('bad response');
        form.reset();
        status.textContent = 'Got it. Thank you! I’ll read this and write back myself.';
        if (submitBtn) submitBtn.textContent = 'Sent';
      } catch (e) {
        status.textContent = `That didn’t go through. Please try again, or write to ${form.dataset.to}.`;
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Send it my way'; }
      }
      return;
    }
    const lines = [
      `Name: ${d.get('name')}`,
      `Email: ${d.get('email')}`,
      `Where: ${d.get('where') || '—'}`,
      `Roughly when: ${d.get('when') || '—'}`,
      `How many people: ${d.get('guests') || '—'}`,
      `What kind of evening: ${d.get('kind')}`,
      '',
      `${d.get('story') || ''}`,
    ];
    const to = form.dataset.to;
    const subject = encodeURIComponent(`Dinner at our place — ${d.get('name')}`);
    const body = encodeURIComponent(lines.join('\n'));
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
    status.textContent = `Your email app should pop open with everything filled in. If not, write to ${to}.`;
  });
}

// Who-I-cook-for cards: tap or click one and it lights up (one at a time); tap again to put it out.
const cards = document.querySelectorAll('.card');
cards.forEach((c) => {
  c.setAttribute('tabindex', '0');
  const toggle = () => {
    const on = !c.classList.contains('lit');
    cards.forEach((o) => o.classList.remove('lit'));
    if (on) c.classList.add('lit');
  };
  c.addEventListener('click', toggle);
  c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
});

// Floating quick links: tucked away at the very top (the header is there), shown once you scroll.
const dock = document.querySelector('.dock');
if (dock) {
  const sync = () => dock.classList.toggle('away', window.scrollY < 140);
  window.addEventListener('scroll', sync, { passive: true });
  sync();
}

// Testimonials: click through with the arrows.
const quotes = document.querySelectorAll('.quote');
const quoteNav = document.querySelector('.quote-nav');
if (quoteNav && quotes.length > 1) {
  let at = 0;
  const count = quoteNav.querySelector('.quote-count');
  const show = (n) => {
    at = (n + quotes.length) % quotes.length;
    quotes.forEach((q, i) => q.classList.toggle('is-on', i === at));
    count.textContent = `${at + 1} / ${quotes.length}`;
  };
  quoteNav.hidden = false;
  quoteNav.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => show(at + Number(b.dataset.step))));
  show(0);
}
