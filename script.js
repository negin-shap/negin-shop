/* ==========================================================
   ۱. دیتابیس و توابع پایه
   ========================================================== */
const DEFAULT_PRODUCTS = [
  { id: 1, name: "سرم ویتامین C", brand: "Skin Code", code: "S-101", price: 650000, category: "Facial Skin Care", desc: "روشن‌کننده و ضد لک.", image: "images/cat-facial-skincare.jpg" },
  { id: 2, name: "کرم پودر", brand: "Golden Rose", code: "G-201", price: 480000, category: "Face Makeup", desc: "پوشش طبیعی و یکدست.", image: "images/cat-face-makeup.jpg" },
  { id: 3, name: "ریمل حجم‌دهنده", brand: "Essence", code: "E-301", price: 320000, category: "Eye and Eyebrow Makeup", desc: "حجم و کشیدگی فوق‌العاده.", image: "images/cat-eye-makeup.jpg" },
  { id: 4, name: "رژ لب مات", brand: "NOTE", code: "N-401", price: 250000, category: "Lip Makeup", desc: "رنگ ثابت و ماندگار.", image: "images/cat-lip-makeup.jpg" },
  { id: 5, name: "لوسیون بدن", brand: "Vaseline", code: "V-501", price: 280000, category: "Body Care", desc: "آبرسانی عمیق.", image: "images/cat-body-care.jpg" }
];

function getProductsDB() {
  let stored = localStorage.getItem('negin_products');
  return stored ? JSON.parse(stored) : DEFAULT_PRODUCTS;
}
let PRODUCTS = getProductsDB();

const KEYS = { cart: 'negin_cart', wish: 'negin_wishlist', users: 'negin_users', user: 'negin_current_user', theme: 'negin_theme' };
const fmt = n => n.toLocaleString('fa-IR') + ' تومان';

function showToast(msg) { 
  let t = document.getElementById('toast'); 
  if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); } 
  t.textContent = msg; 
  t.style.cssText = 'position:fixed;bottom:90px;left:50%;transform:translateX(-50%);background:#3E2723;color:#fff;padding:10px 20px;border-radius:30px;z-index:9999;font-family:inherit;font-size:14px;transition:0.3s;'; 
  setTimeout(() => t.remove(), 2500); 
}
function readLS(key, fallback) { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; } }
function writeLS(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

/* ==========================================================
   ۲. اتصال به تلگرام
   ========================================================== */
function sendTelegramMessage(message) {
  const BOT_TOKEN = '9023409058:AAG3VWZ7m9HOzv3fWJxK3zpexkJOV_MzKfQ'; 
  const CHAT_ID = '8263676566'; 
  fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: CHAT_ID, text: message })
  }).catch(err => console.log('خطا:', err));
}

/* ==========================================================
   ۳. سبد خرید، علاقه‌مندی و تم
   ========================================================== */
const getCart = () => readLS(KEYS.cart, []);
const saveCart = c => { writeLS(KEYS.cart, c); updateBadges(); };
function addToCart(id) { const cart = getCart(); const item = cart.find(i => i.id === id); if (item) item.qty++; else cart.push({ id, qty: 1 }); saveCart(cart); if (document.getElementById('cartItems')) renderCart(); }
function removeFromCart(id) { saveCart(getCart().filter(i => i.id !== id)); if (document.getElementById('cartItems')) renderCart(); }
function setQty(id, qty) { if (qty < 1) return removeFromCart(id); const cart = getCart(); const it = cart.find(i => i.id === id); if (it) { it.qty = qty; saveCart(cart); if (document.getElementById('cartItems')) renderCart(); } }
const getCartCount = () => getCart().reduce((s, i) => s + i.qty, 0);

const getWishlist = () => readLS(KEYS.wish, []);
function isInWishlist(id) { return getWishlist().includes(id); }
function toggleWishlist(id) { const w = getWishlist(); const idx = w.indexOf(id); if (idx >= 0) w.splice(idx, 1); else w.push(id); writeLS(KEYS.wish, w); updateBadges(); if (document.getElementById('categoryGrid')) initCategoryPage(); if (document.getElementById('wishlistGrid')) renderWishlist(); }

function applyTheme() { const dark = localStorage.getItem(KEYS.theme) === 'dark'; document.body.classList.toggle('dark', dark); const btn = document.getElementById('themeBtn'); if (btn) btn.textContent = dark ? '☀️' : '🌙'; }
function toggleTheme() { const cur = localStorage.getItem(KEYS.theme); localStorage.setItem(KEYS.theme, cur === 'dark' ? 'light' : 'dark'); applyTheme(); }
function updateBadges() { document.querySelectorAll('.badge').forEach(b => { if (b.classList.contains('wish-badge')) return; b.textContent = getCartCount(); }); document.querySelectorAll('.wish-badge').forEach(b => { b.textContent = getWishlist().length; }); }

/* ==========================================================
   ۴. احراز هویت (ایمیل + شماره)
   ========================================================== */
const getUsers = () => readLS(KEYS.users, []);
const getCurrentUser = () => readLS(KEYS.user, null);
function updateUserDisplay() { 
  const btn = document.getElementById('userBtnBottom'); if (!btn) return; 
  const user = getCurrentUser(); const label = btn.querySelector('.nav-text'); 
  if (user) { if (label) label.textContent = user.username; btn.href = '#'; btn.onclick = e => { e.preventDefault(); if (confirm(`از حساب ${user.username} خارج می‌شوید؟`)) { localStorage.removeItem(KEYS.user); updateUserDisplay(); showToast('👋 خارج شدید'); } }; } 
  else { if (label) label.textContent = 'حساب کاربری'; btn.href = 'login.html'; btn.onclick = null; } 
}

function register({ username, email, phone, password }) {
  if (getUsers().some(u => u.email === email || u.phone === phone)) return { ok: false, msg: 'ایمیل یا شماره تماس قبلاً ثبت شده' };
  const user = { username, email, phone, password };
  const users = getUsers(); users.push(user); writeLS(KEYS.users, users); writeLS(KEYS.user, { username, email, phone });
  sendTelegramMessage(`🔔 کاربر جدید!\n\n👤 نام: ${username}\n📧 ایمیل: ${email}\n📞 شماره: ${phone}`);
  return { ok: true, msg: `✅ خوش آمدید ${username}!` };
}

function login({ identifier, password }) { 
  const u = getUsers().find(x => (x.email === identifier || x.phone === identifier) && x.password === password); 
  if (!u) return { ok: false, msg: 'ایمیل/شماره یا رمز اشتباه است' }; 
  writeLS(KEYS.user, { username: u.username, email: u.email, phone: u.phone }); 
  return { ok: true, msg: `✅ خوش آمدید ${u.username}!` }; 
}

/* ==========================================================
   ۵. رندر صفحات
   ========================================================== */
function productCardHTML(p) { 
  const w = isInWishlist(p.id); 
  return `<div class="product-card"><a class="product-img" href="product.html?id=${p.id}"><img src="${p.image}" alt="${p.name}" onerror="this.src='images/logo.png'"></a><div class="product-info"><h3><a href="product.html?id=${p.id}">${p.name}</a></h3><p class="product-desc">${p.desc}</p><div class="product-footer"><span class="price">${fmt(p.price)}</span><div style="display:flex; gap:5px;"><button class="btn-cart" data-add="${p.id}">افزودن</button><button class="wishlist-btn" data-wish="${p.id}" style="background:none;border:none;font-size:18px;cursor:pointer;">${w ? '❤️' : '🤍'}</button></div></div></div></div>`; 
}

function initCategoryPage() {
  const grid = document.getElementById('categoryGrid'); if (!grid) return;
  const catName = new URLSearchParams(location.search).get('cat');
  const decodedCatName = catName ? decodeURIComponent(catName).trim() : '';
  if (document.getElementById('categoryTitle')) document.getElementById('categoryTitle').textContent = decodedCatName || 'محصولات';
  const catProducts = PRODUCTS.filter(p => p.category && p.category.trim() === decodedCatName);
  grid.innerHTML = catProducts.length ? catProducts.map(productCardHTML).join('') : '<p style="text-align:center; width:100%;">محصولی یافت نشد.</p>';
}

function initProductPage() { 
  const box = document.getElementById('productDetail'); if (!box) return; 
  const id = parseInt(new URLSearchParams(location.search).get('id')); 
  const p = PRODUCTS.find(x => x.id === id); 
  if (!p) { box.innerHTML = `<h3 style="text-align:center;">پیدا نشد!</h3>`; return; } 
  const w = isInWishlist(p.id); 
  box.innerHTML = `<div style="display:grid; grid-template-columns:1fr 1fr; gap:40px; align-items:center;"><div><img src="${p.image}" style="width:100%; border-radius:20px;"></div><div><h1>${p.name}</h1><p>برند: ${p.brand} | کد: ${p.code}</p><p>${p.desc}</p><h2 style="color:var(--primary);">${fmt(p.price)}</h2><button class="btn btn-primary" data-add="${p.id}">افزودن به سبد</button> <button class="btn btn-outline" data-wish="${p.id}">${w ? '❤️' : '🤍'}</button></div></div>`; 
}

function renderWishlist() {
  const grid = document.getElementById('wishlistGrid'); const empty = document.getElementById('emptyWishlist'); if (!grid) return;
  const wish = getWishlist();
  if (wish.length === 0) { grid.innerHTML = ''; if (empty) empty.style.display = 'block'; } 
  else { if (empty) empty.style.display = 'none'; grid.innerHTML = wish.map(id => PRODUCTS.find(p => p.id === id)).filter(Boolean).map(productCardHTML).join(''); }
}

function renderCart() { 
  const itemsEl = document.getElementById('cartItems'); if (!itemsEl) return; 
  const cart = getCart(); const summary = document.getElementById('cartSummary'); 
  if (cart.length === 0) { itemsEl.innerHTML = `<div style="text-align:center; padding:50px; background:#fff; border-radius:20px;"><h3>سبد خرید خالی است 🛒</h3></div>`; if (summary) summary.style.display = 'none'; return; } 
  itemsEl.innerHTML = cart.map(item => { 
    const p = PRODUCTS.find(x => x.id === item.id); if (!p) return ''; 
    return `<div class="cart-item" style="display:flex; align-items:center; gap:15px; background:#fff; padding:15px; border-radius:15px; margin-bottom:15px;"><img src="${p.image}" style="width:70px; height:70px; border-radius:10px;"><div style="flex:1;"><h4>${p.name}</h4><span style="color:var(--primary);">${fmt(p.price)}</span></div><div class="qty-control"><button data-dec="${p.id}">−</button><span>${item.qty}</span><button data-inc="${p.id}">+</button></div><div style="color:var(--primary); font-weight:bold;">${fmt(p.price * item.qty)}</div><button data-remove="${p.id}" style="background:none;border:none;font-size:20px;">🗑️</button></div>`; 
  }).join(''); 
  if (summary) { 
    summary.style.display = 'block'; 
    let total = cart.reduce((s, i) => { const p = PRODUCTS.find(x => x.id === i.id); return s + (p ? p.price * i.qty : 0); }, 0); 
    if(document.getElementById('subtotal')) document.getElementById('subtotal').textContent = fmt(total); 
    if(document.getElementById('total')) document.getElementById('total').textContent = fmt(total); 
  } 
}

function initSlider() { 
  const slides = document.querySelectorAll('.slide'); const dotsBox = document.getElementById('sliderDots'); if (!slides.length || !dotsBox) return; 
  dotsBox.innerHTML = Array.from(slides).map((_, i) => `<button class="dot ${i === 0 ? 'active' : ''}" data-dot="${i}"></button>`).join(''); 
  let idx = 0; 
  const show = i => { idx = (i + slides.length) % slides.length; slides.forEach((s, j) => s.classList.toggle('active', j === idx)); document.querySelectorAll('.dot').forEach((d, j) => d.classList.toggle('active', j === idx)); }; 
  if(document.getElementById('prevSlide')) document.getElementById('prevSlide').onclick = () => show(idx - 1); 
  if(document.getElementById('nextSlide')) document.getElementById('nextSlide').onclick = () => show(idx + 1); 
  dotsBox.onclick = e => { const dot = e.target.closest('.dot'); if (dot) show(parseInt(dot.dataset.dot)); }; 
  setInterval(() => show(idx + 1), 5000); 
}

document.addEventListener('click', e => { 
  const add = e.target.closest('[data-add]'); if (add) { addToCart(parseInt(add.dataset.add)); return; } 
  const wish = e.target.closest('[data-wish]'); if (wish) { e.preventDefault(); toggleWishlist(parseInt(wish.dataset.wish)); return; } 
  const inc = e.target.closest('[data-inc]'); if (inc) { const id = parseInt(inc.dataset.inc); const it = getCart().find(i => i.id === id); if (it) setQty(id, it.qty + 1); return; }
  const dec = e.target.closest('[data-dec]'); if (dec) { const id = parseInt(dec.dataset.dec); const it = getCart().find(i => i.id === id); if (it) setQty(id, it.qty - 1); return; }
  const rem = e.target.closest('[data-remove]'); if (rem) { removeFromCart(parseInt(rem.dataset.remove)); return; }
});

/* ==========================================================
   ۶. راه‌اندازی اولیه، جستجو، فرم‌ها و خرید
   ========================================================== */
document.addEventListener('DOMContentLoaded', () => { 
  applyTheme(); updateBadges(); updateUserDisplay(); initSlider(); initProductPage(); initCategoryPage(); renderWishlist(); renderCart(); 
  
  const themeBtn = document.getElementById('themeBtn'); if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

  // --- اسلایدر لاگین ---
  const btnLoginTab = document.getElementById('btnLoginTab'); const btnRegisterTab = document.getElementById('btnRegisterTab'); const authSlider = document.getElementById('authSlider');
  if (btnLoginTab && btnRegisterTab && authSlider) {
    btnLoginTab.addEventListener('click', () => { authSlider.classList.remove('show-register'); btnLoginTab.classList.add('active'); btnRegisterTab.classList.remove('active'); });
    btnRegisterTab.addEventListener('click', () => { authSlider.classList.add('show-register'); btnRegisterTab.classList.add('active'); btnLoginTab.classList.remove('active'); });
  }

  // --- فرم ورود ---
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', e => {
      e.preventDefault(); const msg = document.getElementById('loginMsg'); const id = loginForm.identifier.value.trim(); const pass = loginForm.password.value;
      if (!id || !pass) return msg.textContent = 'فیلدها را پر کنید';
      const res = login({ identifier: id, password: pass }); msg.textContent = res.msg; msg.style.color = res.ok ? 'green' : 'red';
      if (res.ok) { updateUserDisplay(); setTimeout(() => location.href = 'index.html', 1000); }
    });
  }

  // --- فرم ثبت‌نام (با ایمیل و شماره) ---
  const regForm = document.getElementById('registerForm');
  if (regForm) {
    regForm.addEventListener('submit', e => {
      e.preventDefault(); const msg = document.getElementById('registerMsg'); 
      const u = regForm.username.value.trim(); const em = regForm.email.value.trim(); const ph = regForm.phone.value.trim(); const p1 = regForm.password.value; const p2 = regForm.confirm.value;
      if (!u || !em || !ph || !p1 || !p2) return msg.textContent = 'فیلدها را پر کنید';
      if (!/^09\d{9}$/.test(ph)) return msg.textContent = 'شماره تماس نامعتبر است';
      if (p1 !== p2) return msg.textContent = 'رمزها یکسان نیستند';
      const res = register({ username: u, email: em, phone: ph, password: p1 }); msg.textContent = res.msg; msg.style.color = res.ok ? 'green' : 'red';
      if (res.ok) { updateUserDisplay(); setTimeout(() => location.href = 'index.html', 1000); }
    });
  }

  // --- دکمه جستجو (مودال) ---
  const openSearchBtn = document.getElementById('openSearchBtn'); const searchModal = document.getElementById('searchModal'); const closeSearchBtn = document.getElementById('closeSearchBtn'); const modalSearchInput = document.getElementById('modalSearchInput'); const modalSearchResults = document.getElementById('modalSearchResults');
  if (openSearchBtn && searchModal) {
    openSearchBtn.addEventListener('click', () => { searchModal.classList.add('active'); setTimeout(() => modalSearchInput.focus(), 100); });
    closeSearchBtn.addEventListener('click', () => searchModal.classList.remove('active'));
    searchModal.addEventListener('click', (e) => { if (e.target === searchModal) searchModal.classList.remove('active'); });
    modalSearchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim();
      if (query.length < 2) { modalSearchResults.innerHTML = '<p style="text-align:center; width:100%;">حداقل ۲ حرف بنویسید...</p>'; return; }
      const results = PRODUCTS.filter(p => p.name.toLowerCase().includes(query) || (p.brand && p.brand.toLowerCase().includes(query)));
      if (results.length === 0) modalSearchResults.innerHTML = '<p style="text-align:center; width:100%;">محصولی یافت نشد!</p>';
      else modalSearchResults.innerHTML = results.map(productCardHTML).join('');
    });
  }

  // --- فرم تماس با ما (با شماره) ---
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault(); const msgEl = document.getElementById('contactMsg');
      const name = contactForm.name.value.trim(); const phone = contactForm.phone.value.trim(); const text = contactForm.message.value.trim();
      if (!name || !phone || !text) return msgEl.textContent = 'فیلدها را پر کنید';
      msgEl.textContent = '⏳ در حال ارسال...'; msgEl.style.color = 'green';
      sendTelegramMessage(`📬 پیام جدید از فرم تماس!\n\n👤 نام: ${name}\n📞 شماره: ${phone}\n📝 متن: ${text}`);
      setTimeout(() => { msgEl.textContent = '✅ پیام شما ارسال شد.'; contactForm.reset(); }, 1000);
    });
  }

  // --- خرید آنلاین (چک‌اوت) ---
  const checkoutBtn = document.getElementById('checkoutBtn'); const checkoutModal = document.getElementById('checkoutModal'); const checkoutForm = document.getElementById('checkoutForm');
  if (checkoutBtn && checkoutModal && checkoutForm) {
    checkoutBtn.addEventListener('click', (e) => { e.preventDefault(); if (getCart().length === 0) return showToast('سبد خرید خالی است!'); checkoutModal.style.display = 'flex'; });
    checkoutForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('coName').value; const phone = document.getElementById('coPhone').value; const address = document.getElementById('coAddress').value;
      const cart = getCart(); let total = cart.reduce((s, i) => { const p = PRODUCTS.find(x => x.id === i.id); return s + (p ? p.price * i.qty : 0); }, 0);
      let itemsList = ''; cart.forEach(item => { const p = PRODUCTS.find(x => x.id === item.id); if (p) itemsList += `- ${p.name} (${item.qty} عدد)\n`; });
      const orderMessage = `🛍️ **سفارش جدید!**\n\n👤 نام: ${name}\n📞 تلفن: ${phone}\n📍 آدرس: ${address}\n\n📦 **خرید:**\n${itemsList}\n💰 مبلغ: ${fmt(total)}`;
      sendTelegramMessage(orderMessage);
      showToast('✅ سفارش شما ثبت شد!'); checkoutModal.style.display = 'none'; checkoutForm.reset();
      localStorage.removeItem(KEYS.cart); updateBadges(); renderCart();
    });
  }
});