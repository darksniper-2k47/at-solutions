// Admin page — add / remove laptops. Talks to /api/*, which commits to GitHub.

const $ = (id) => document.getElementById(id);

const state = {
  token: sessionStorage.getItem('at_token') || '',
  imageBase64: '',
  imageName: ''
};

function message(el, text, kind) {
  el.innerHTML = text ? `<div class="msg msg-${kind}">${text}</div>` : '';
}

function show(id) { $(id).classList.remove('hidden'); }
function hide(id) { $(id).classList.add('hidden'); }

// ---------- Login ----------
async function signIn(password) {
  const response = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password })
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Sign in failed.');

  state.token = data.token;
  sessionStorage.setItem('at_token', data.token);
}

function enterAdmin() {
  hide('login-panel');
  show('add-panel');
  show('list-panel');
  show('help-panel');
  loadProducts();
}

$('login-btn').addEventListener('click', async () => {
  const password = $('password').value;
  if (!password) return message($('login-msg'), 'Enter your password.', 'err');

  message($('login-msg'), 'Checking...', 'busy');

  try {
    await signIn(password);
    message($('login-msg'), '', 'ok');
    enterAdmin();
  } catch (err) {
    message($('login-msg'), err.message, 'err');
  }
});

$('password').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') $('login-btn').click();
});

// ---------- Photo picking (with downscale so uploads stay small) ----------
$('photo').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  state.imageName = file.name;
  $('photo-label').textContent = file.name;

  const reader = new FileReader();

  reader.onload = () => {
    const img = new Image();

    img.onload = () => {
      // Resize down to max 1400px on the long edge — keeps the repo light
      const max = 1400;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);

      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      state.imageBase64 = dataUrl.split(',')[1];
      state.imageName = state.imageName.replace(/\.[^.]+$/, '') + '.jpg';

      const preview = $('photo-preview');
      preview.src = dataUrl;
      preview.classList.remove('hidden');
    };

    img.onerror = () => message($('add-msg'), "That file isn't a photo we can read.", 'err');
    img.src = reader.result;
  };

  reader.readAsDataURL(file);
});

// ---------- Save a laptop ----------
$('save-btn').addEventListener('click', async () => {
  const name = $('name').value.trim();

  if (!name) return message($('add-msg'), 'Enter the laptop name.', 'err');
  if (!state.imageBase64) return message($('add-msg'), 'Choose a photo first.', 'err');

  message($('add-msg'), 'Saving... this takes a few seconds.', 'busy');
  $('save-btn').disabled = true;

  try {
    const response = await fetch('/api/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${state.token}`
      },
      body: JSON.stringify({
        name,
        note: $('note').value,
        price: $('price').value,
        imageBase64: state.imageBase64,
        imageName: state.imageName
      })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not save.');

    message($('add-msg'), 'Saved. The website updates in about a minute.', 'ok');

    // Reset the form for the next laptop
    $('name').value = '';
    $('price').value = '';
    $('note').value = '';
    $('photo').value = '';
    $('photo-label').textContent = 'Tap to choose a photo';
    $('photo-preview').classList.add('hidden');
    state.imageBase64 = '';
    state.imageName = '';

    loadProducts();
  } catch (err) {
    message($('add-msg'), err.message, 'err');
  } finally {
    $('save-btn').disabled = false;
  }
});

// ---------- List + remove ----------
async function loadProducts() {
  message($('list-msg'), 'Loading...', 'busy');

  try {
    const response = await fetch('/api/products');
    const products = await response.json();

    if (!response.ok) throw new Error(products.error || 'Could not load.');

    message($('list-msg'), '', 'ok');
    $('list').innerHTML = products.length
      ? products.map(itemHtml).join('')
      : '<p style="color:var(--text-3);font-size:0.9rem;">No laptops on the site yet.</p>';

    $('list').querySelectorAll('[data-remove]').forEach((btn) => {
      btn.addEventListener('click', () => removeProduct(btn.dataset.remove, btn.dataset.name));
    });
    $('list').querySelectorAll('[data-status]').forEach((btn) => {
      btn.addEventListener('click', () => setStatus(btn.dataset.id, btn.dataset.status));
    });
  } catch (err) {
    message($('list-msg'), err.message, 'err');
  }
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function itemHtml(p) {
  return `
    <div class="list-item">
      <img class="list-thumb" src="${escapeHtml(p.image)}" alt="">
      <div class="list-body">
        <div class="list-name">${escapeHtml(p.name)}</div>
        <div class="list-price">${p.price ? escapeHtml(p.price) : 'Ask on WhatsApp'}</div>
        <div class="list-note">${escapeHtml(p.note || '')}</div>
      </div>
      <div class="list-actions">
        ${statusButton(p, 'sold', 'Sold', 'Not sold')}
        ${statusButton(p, 'hidden', 'Hide', 'Show')}
        <button class="btn-danger" data-remove="${escapeHtml(p.id)}" data-name="${escapeHtml(p.name)}">Delete</button>
      </div>
    </div>`;
}

function statusButton(p, status, label, undoLabel) {
  const on = p.status === status;
  return `<button class="btn-status" data-id="${escapeHtml(p.id)}" data-status="${on ? '' : status}" aria-pressed="${on}">${on ? undoLabel : label}</button>`;
}

async function setStatus(id, status) {
  message($('list-msg'), 'Saving...', 'busy');

  try {
    const response = await fetch('/api/products', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${state.token}` },
      body: JSON.stringify({ id, status })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not save.');

    loadProducts();
  } catch (err) {
    message($('list-msg'), err.message, 'err');
  }
}

async function removeProduct(id, name) {
  if (!confirm(`Remove "${name}" from the website?`)) return;

  message($('list-msg'), 'Removing...', 'busy');

  try {
    const response = await fetch(`/api/products?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${state.token}` }
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not remove.');

    loadProducts();
  } catch (err) {
    message($('list-msg'), err.message, 'err');
  }
}

// Already signed in this session? Skip the login panel.
if (state.token) enterAdmin();
