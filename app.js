// AT Solutions — site interactions
// Every enquiry routes to WhatsApp. No fake prices, no fake backend.

const SALES_WHATSAPP = '27742400053'; // 074 240 0053

function openWhatsApp(message) {
  const url = `https://wa.me/${SALES_WHATSAPP}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank', 'noopener');
}

// Any element with data-wa="message" opens a prefilled WhatsApp chat
document.querySelectorAll('[data-wa]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    openWhatsApp(el.dataset.wa);
  });
});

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
