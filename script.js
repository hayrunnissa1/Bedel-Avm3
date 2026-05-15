/* ===== CART STATE ===== */
const Cart = (() => {
  const KEY = 'bedelAvm_cart';

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; }
    catch { return []; }
  }

  function save(items) {
    localStorage.setItem(KEY, JSON.stringify(items));
  }

  function getAll() { return load(); }

  function add(product) {
    const items = load();
    const idx = items.findIndex(i => i.id === product.id);
    if (idx > -1) {
      items[idx].qty += 1;
    } else {
      items.push({ ...product, qty: 1 });
    }
    save(items);
    updateBadge();
    return items;
  }

  function remove(id) {
    const items = load().filter(i => i.id !== id);
    save(items);
    updateBadge();
    return items;
  }

  function updateQty(id, qty) {
    const items = load();
    const idx = items.findIndex(i => i.id === id);
    if (idx > -1) {
      if (qty <= 0) { items.splice(idx, 1); }
      else { items[idx].qty = qty; }
    }
    save(items);
    updateBadge();
    return items;
  }

  function totalCount() {
    return load().reduce((s, i) => s + i.qty, 0);
  }

  function totalPrice() {
    return load().reduce((s, i) => s + i.price * i.qty, 0);
  }

  function updateBadge() {
    const badge = document.querySelector('.cart-badge');
    if (badge) badge.textContent = totalCount();
  }

  return { getAll, add, remove, updateQty, totalCount, totalPrice, updateBadge };
})();

/* ===== TOAST ===== */
function showToast(msg, type = 'success') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const t = document.createElement('div');
  t.className = `toast toast--${type}`;
  t.innerHTML = `<span>${type === 'success' ? '✅' : '❌'}</span> ${msg}`;
  container.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

/* ===== NAVBAR ACTIVE LINK ===== */
function setActiveNav() {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar__links a[data-page]').forEach(a => {
    a.classList.toggle('active', a.dataset.page === page);
  });
  Cart.updateBadge();
}

/* ===== HOME PAGE ===== */
const PRODUCTS = [
  { id: 1,  name: 'Kablosuz Kulaklık',  price: 349,  oldPrice: 499,  emoji: '🎧', category: 'elektronik', badge: 'İndirim', rating: 4.5 },
  { id: 2,  name: 'Akıllı Saat',        price: 899,  oldPrice: 1199, emoji: '⌚', category: 'elektronik', badge: 'Yeni',    rating: 4.7 },
  { id: 3,  name: 'Spor Ayakkabı',      price: 599,  oldPrice: null, emoji: '👟', category: 'giyim',      badge: null,      rating: 4.3 },
  { id: 4,  name: 'Sırt Çantası',       price: 279,  oldPrice: 350,  emoji: '🎒', category: 'aksesuar',   badge: 'İndirim', rating: 4.6 },
  { id: 5,  name: 'Kahve Makinesi',     price: 1250, oldPrice: null, emoji: '☕', category: 'ev',         badge: 'Çok Satan',rating: 4.8 },
  { id: 6,  name: 'Yoga Matı',          price: 189,  oldPrice: 240,  emoji: '🧘', category: 'spor',       badge: 'İndirim', rating: 4.2 },
  { id: 7,  name: 'Kitap Seti (5 adet)',price: 320,  oldPrice: null, emoji: '📚', category: 'kitap',      badge: null,      rating: 4.9 },
  { id: 8,  name: 'Bluetooth Hoparlör', price: 499,  oldPrice: 649,  emoji: '🔊', category: 'elektronik', badge: 'İndirim', rating: 4.4 },
];

function renderProducts(list) {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  if (list.length === 0) {
    grid.innerHTML = '<p style="color:var(--gray-500);grid-column:1/-1;text-align:center;padding:2rem">Bu kategoride ürün bulunamadı.</p>';
    return;
  }

  grid.innerHTML = list.map(p => `
    <div class="product-card">
      ${p.badge ? `<span class="product-card__badge">${p.badge}</span>` : ''}
      <div class="product-card__img-placeholder">${p.emoji}</div>
      <div class="product-card__body">
        <div class="product-card__name">${p.name}</div>
        <div class="product-card__rating">${'★'.repeat(Math.floor(p.rating))}${'☆'.repeat(5 - Math.floor(p.rating))} <small style="color:var(--gray-500)">(${p.rating})</small></div>
        <div class="product-card__price">
          ${p.price.toLocaleString('tr-TR')} ₺
          ${p.oldPrice ? `<span class="product-card__old-price">${p.oldPrice.toLocaleString('tr-TR')} ₺</span>` : ''}
        </div>
        <button class="product-card__add" onclick="handleAddToCart(${p.id})">🛒 Sepete Ekle</button>
      </div>
    </div>
  `).join('');
}

function handleAddToCart(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  Cart.add({ id: p.id, name: p.name, price: p.price, emoji: p.emoji });
  showToast(`"${p.name}" sepete eklendi!`);
}

function initHome() {
  if (!document.getElementById('productsGrid')) return;

  renderProducts(PRODUCTS);

  document.querySelectorAll('.cat-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.cat-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      const cat = pill.dataset.cat;
      const filtered = cat === 'hepsi' ? PRODUCTS : PRODUCTS.filter(p => p.category === cat);
      renderProducts(filtered);
    });
  });
}

/* ===== REGISTER PAGE ===== */
function initRegister() {
  const form = document.getElementById('registerForm');
  if (!form) return;

  const pwInput  = document.getElementById('password');
  const pw2Input = document.getElementById('password2');
  const toggleBtns = form.querySelectorAll('.toggle-pw');

  toggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.target);
      const isText = target.type === 'text';
      target.type = isText ? 'password' : 'text';
      btn.textContent = isText ? '👁' : '🙈';
    });
  });

  pwInput.addEventListener('input', updateStrength);

  function updateStrength() {
    const val = pwInput.value;
    const fill = document.getElementById('strengthFill');
    const label = document.getElementById('strengthLabel');
    if (!fill) return;
    let score = 0;
    if (val.length >= 8) score++;
    if (/[A-Z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;
    const levels = [
      { pct: '0%',   color: '#ccc',   text: '' },
      { pct: '25%',  color: '#e63946', text: 'Zayıf' },
      { pct: '50%',  color: '#f9a825', text: 'Orta' },
      { pct: '75%',  color: '#2196f3', text: 'İyi' },
      { pct: '100%', color: '#2ecc71', text: 'Güçlü' },
    ];
    const lvl = levels[score];
    fill.style.width = lvl.pct;
    fill.style.background = lvl.color;
    if (label) label.textContent = lvl.text;
  }

  function validate(field, cond, msg) {
    const group = field.closest('.form-group');
    const errEl = group.querySelector('.error-msg');
    const valid = cond(field.value);
    group.classList.toggle('has-error', !valid);
    if (errEl) errEl.textContent = msg;
    return valid;
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok = [
      validate(form.firstName,  v => v.trim().length >= 2,                            'En az 2 karakter girin.'),
      validate(form.lastName,   v => v.trim().length >= 2,                            'En az 2 karakter girin.'),
      validate(form.email,      v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),          'Geçerli bir e-posta girin.'),
      validate(form.phone,      v => v === '' || /^[0-9\s\+\-]{7,15}$/.test(v),     'Geçerli bir telefon girin.'),
      validate(pwInput,         v => v.length >= 6,                                   'En az 6 karakter girin.'),
      validate(pw2Input,        v => v === pwInput.value,                             'Şifreler eşleşmiyor.'),
    ];

    const terms = document.getElementById('terms');
    if (terms && !terms.checked) {
      showToast('Kullanım koşullarını kabul etmelisiniz.', 'error');
      return;
    }

    if (ok.every(Boolean)) {
      showToast('Kayıt başarılı! Hoş geldiniz 🎉');
      setTimeout(() => { window.location.href = 'index.html'; }, 1800);
    }
  });

  form.querySelectorAll('input').forEach(input => {
    input.addEventListener('input', () => {
      input.closest('.form-group').classList.remove('has-error');
    });
  });
}

/* ===== CART PAGE ===== */
const COUPONS = { 'BEDEL10': 10, 'HOSGELDIN': 15, 'KAMPANYA20': 20 };
let appliedDiscount = 0;

function renderCart() {
  const container = document.getElementById('cartItems');
  const emptyEl   = document.getElementById('cartEmpty');
  if (!container) return;

  const items = Cart.getAll();

  if (items.length === 0) {
    container.innerHTML = '';
    if (emptyEl) emptyEl.style.display = 'block';
    updateSummary();
    return;
  }

  if (emptyEl) emptyEl.style.display = 'none';

  container.innerHTML = items.map(item => `
    <div class="cart-item" data-id="${item.id}">
      <div class="cart-item__img">${item.emoji}</div>
      <div class="cart-item__info">
        <div class="cart-item__name">${item.name}</div>
        <div class="cart-item__meta">Birim fiyat: ${item.price.toLocaleString('tr-TR')} ₺</div>
        <div class="cart-item__price">${(item.price * item.qty).toLocaleString('tr-TR')} ₺</div>
        <div class="qty-ctrl">
          <button onclick="changeQty(${item.id}, ${item.qty - 1})">−</button>
          <span>${item.qty}</span>
          <button onclick="changeQty(${item.id}, ${item.qty + 1})">+</button>
        </div>
      </div>
      <button class="cart-item__remove" onclick="removeItem(${item.id})" title="Kaldır">🗑</button>
    </div>
  `).join('');

  updateSummary();
}

function changeQty(id, qty) {
  Cart.updateQty(id, qty);
  renderCart();
}

function removeItem(id) {
  Cart.remove(id);
  showToast('Ürün sepetten kaldırıldı.', 'error');
  renderCart();
}

function updateSummary() {
  const subtotal = Cart.totalPrice();
  const shipping = subtotal > 500 ? 0 : 29.90;
  const disc = Math.round(subtotal * appliedDiscount / 100);
  const total = subtotal + shipping - disc;

  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

  set('summarySubtotal', subtotal.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) + ' ₺');
  set('summaryShipping', shipping === 0 ? 'Ücretsiz' : shipping.toFixed(2) + ' ₺');
  set('summaryDiscount', disc > 0 ? '-' + disc.toLocaleString('tr-TR') + ' ₺' : '—');
  set('summaryTotal', total.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) + ' ₺');

  const discRow = document.getElementById('discountRow');
  if (discRow) discRow.style.display = disc > 0 ? 'flex' : 'none';
}

function initCart() {
  if (!document.getElementById('cartItems')) return;

  renderCart();

  const couponBtn = document.getElementById('applyCoupon');
  if (couponBtn) {
    couponBtn.addEventListener('click', () => {
      const code = (document.getElementById('couponInput').value || '').trim().toUpperCase();
      if (COUPONS[code]) {
        appliedDiscount = COUPONS[code];
        showToast(`Kupon uygulandı! %${appliedDiscount} indirim kazandınız.`);
        updateSummary();
      } else {
        showToast('Geçersiz kupon kodu.', 'error');
      }
    });
  }

  const checkoutBtn = document.getElementById('checkoutBtn');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (Cart.getAll().length === 0) {
        showToast('Sepetiniz boş!', 'error');
        return;
      }
      showToast('Siparişiniz alındı! Teşekkürler 🎉');
    });
  }
}

/* ===== INIT ===== */
document.addEventListener('DOMContentLoaded', () => {
  setActiveNav();
  initHome();
  initRegister();
  initCart();
});
