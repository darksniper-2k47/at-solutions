// AT Solutions — site interactions
// Every enquiry routes to WhatsApp. No fake prices, no fake backend.

const SALES_WHATSAPP = '27742400053'; // 074 240 0053

function openWhatsApp(message) {
  const url = `https://wa.me/${SALES_WHATSAPP}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank', 'noopener');
}

// Any element with data-wa="message" opens a prefilled WhatsApp chat.
// Delegated, so it also covers laptop cards rendered later from products.json.
document.addEventListener('click', (e) => {
  const trigger = e.target.closest('[data-wa]');
  if (!trigger) return;
  e.preventDefault();
  openWhatsApp(trigger.dataset.wa);
});

// ---------- Laptops in stock (from data/products.json) ----------
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function productCard(p) {
  const name = escapeHtml(p.name);
  const priceLine = p.price
    ? `<p class="product-price">${escapeHtml(p.price)}</p>`
    : '';
  const note = p.note ? `<p class="product-note">${escapeHtml(p.note)}</p>` : '<p class="product-note"></p>';

  const sold = p.status === 'sold';
  const action = sold
    ? '<p class="sold-tag">Sold</p>'
    : `<a class="btn btn-wa btn-block" data-wa="Hi AT Solutions, is the ${name} still available?${p.price ? '' : " What's the price?"}">
          ${p.price ? 'Order on WhatsApp' : 'Ask price on WhatsApp'}
        </a>`;

  return `
    <article class="product-card${sold ? ' sold' : ''}">
      <div class="product-media"><img src="${escapeHtml(p.image)}" alt="${name}" loading="lazy"></div>
      <div class="product-body">
        <h3 class="product-name">${name}</h3>
        ${priceLine}
        ${note}
        ${action}
      </div>
    </article>`;
}

async function loadProducts() {
  const grid = document.getElementById('shop-grid');
  if (!grid) return;

  try {
    // Cache-bust so a freshly deployed list shows up straight away
    const response = await fetch(`data/products.json?v=${Date.now()}`);
    if (!response.ok) throw new Error('could not load');

    const products = (await response.json()).filter((p) => p.status !== 'hidden');

    grid.innerHTML = products.length
      ? products.map(productCard).join('')
      : `<div class="shop-empty"><p>Stock changes fast. WhatsApp us on 074 240 0053 for what's available today.</p><a class="btn btn-wa" data-wa="Hi AT Solutions, what laptops do you have available today?">WhatsApp us on 074 240 0053</a></div>`;
  } catch (err) {
    grid.innerHTML = `<div class="shop-empty"><p>Stock changes fast. WhatsApp us on 074 240 0053 for what's available today.</p><a class="btn btn-wa" data-wa="Hi AT Solutions, what laptops do you have available today?">WhatsApp us on 074 240 0053</a></div>`;
  }
}

loadProducts();

// Mobile menu
const menuBtn = document.getElementById('mobile-menu-toggle');
const nav = document.getElementById('main-nav');

if (menuBtn && nav) {
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });

  nav.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

// Repair quote -> WhatsApp
const quoteBtn = document.getElementById('repair-quote-btn');

if (quoteBtn) {
  quoteBtn.addEventListener('click', () => {
    const issue = document.getElementById('repair-issue').value;
    const device = document.getElementById('repair-device').value.trim();

    let msg = 'Hi AT Solutions, I need a repair quote.';
    if (issue) msg += `\nProblem: ${issue}`;
    if (device) msg += `\nLaptop: ${device}`;

    openWhatsApp(msg);
  });
}

// Contact form -> WhatsApp
const contactForm = document.getElementById('contact-form');

if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('contact-name').value.trim();
    const text = document.getElementById('contact-msg').value.trim();
    openWhatsApp(`Hi AT Solutions, I'm ${name}.\n${text}`);
  });
}

// Scroll reveal — JS applies the hidden state, so content stays
// visible in browsers without IntersectionObserver (e.g. in-app browsers)
if ('IntersectionObserver' in window) {
  const targets = document.querySelectorAll(
    '.product-card, .repair-item, .parts-card, .quote-card, .merch-media, .about-media, .contact-card, .contact-form'
  );

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  targets.forEach((el) => {
    el.classList.add('reveal-init');
    observer.observe(el);
  });

  // Safety net: if nothing has revealed after 1.5s, show everything
  setTimeout(() => {
    document.querySelectorAll('.reveal-init:not(.revealed)').forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight) el.classList.add('revealed');
    });
  }, 1500);
}

// Tap a repair to pre-fill the quote form
document.querySelectorAll('.repair-item').forEach((item) => {
  item.addEventListener('click', () => {
    document.getElementById('repair-issue').value = item.textContent.trim();
    document.querySelectorAll('.repair-item').forEach((el) => el.setAttribute('aria-pressed', String(el === item)));
    document.querySelector('.quote-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
});

// Videos play only while on screen; reduced-motion users start them by hand
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const loops = document.querySelectorAll('video.loop');
const toggle = document.querySelector('.video-toggle');
let paused = calm;
const play = (v) => v.play().catch(() => {});
const onScreen = (v) => { const r = v.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; };

if ('IntersectionObserver' in window) {
  const videoObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting && !paused ? play(e.target) : e.target.pause()));
  }, { threshold: 0.25 });
  loops.forEach((v) => videoObserver.observe(v));
} else if (!calm) {
  loops.forEach(play);
}

if (toggle) {
  const label = () => {
    toggle.textContent = paused ? 'Play' : 'Pause';
    toggle.setAttribute('aria-label', `${toggle.textContent} videos`);
  };
  label();
  toggle.addEventListener('click', () => {
    paused = !paused;
    loops.forEach((v) => (!paused && onScreen(v) ? play(v) : v.pause()));
    label();
  });
}

// Brand marquee: one duplicate set makes the loop seamless
const track = document.querySelector('.brand-track');
if (track && !calm) {
  [...track.children].forEach((chip) => {
    const copy = chip.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    track.appendChild(copy);
  });
  track.classList.add('run');
}

// Phone tab bar: light up the section you're on
const tabs = [...document.querySelectorAll('.dock a[href^="#"]')];
if (tabs.length && 'IntersectionObserver' in window) {
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const id = e.target.id || 'top';
      tabs.forEach((t) => t.classList.toggle('on', t.hash === `#${id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('section').forEach((s) => spy.observe(s));
}