/* ==========================================================
   ۱. دیتابیس محصولات و توابع پایه
   ========================================================== */
const DEFAULT_PRODUCTS = [
  { id: 1, name: "سرم ویتامین C", brand: "Skin Code", code: "S-101", price: 650000, category: "Facial Skin Care", desc: "روشن‌کننده و ضد لک.", image: "images/cat-facial-skincare.jpg" },
  { id: 2, name: "کرم پودر", brand: "Golden Rose", code: "G-201", price: 480000, category: "Face Makeup", desc: "پوشش طبیعی و یکدست.", image: "images/cat-face-makeup.jpg" },
  { id: 3, name: "ریمل حجم‌دهنده", brand: "Essence", code: "E-301", price: 320000, category: "Eye and Eyebrow Makeup", desc: "حجم و کشیدگی فوق‌العاده.", image: "images/cat-eye-makeup.jpg" },
  { id: 4, name: "رژ لب مات", brand: "NOTE", code: "N-401", price: 250000, category: "Lip Makeup", desc: "رنگ ثابت و ماندگار.", image: "images/cat-lip-makeup.jpg" },
  { id: 5, name: "لوسیون بدن", brand: "Vaseline", code: "V-501", price: 280000, category: "Body Care", desc: "آبرسانی عمیق.", image: "images/cat-body-care.jpg" }
];

const CATEGORY_NAMES_FA = {
  "Facial Skin Care": "مراقبت از پوست صورت",
  "Face Makeup": "آرایش صورت",
  "Eye and Eyebrow Makeup": "آرایش چشم و ابرو",
  "Lip Makeup": "آرایش لب",
  "Body Care": "مراقبت از بدن"
};

function getProductsDB() {
  try {
    let stored = localStorage.getItem('negin_products');
    if (!stored || stored === "[]" || stored === "null") {
      localStorage.setItem('negin_products', JSON.stringify(DEFAULT_PRODUCTS));
      return [...DEFAULT_PRODUCTS];
    }
    let parsed = JSON.parse(stored);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem('negin_products', JSON.stringify(DEFAULT_PRODUCTS));
      return [...DEFAULT_PRODUCTS];
    }
    return parsed;
  } catch (e) {
    localStorage.setItem('negin_products', JSON.stringify(DEFAULT_PRODUCTS));
    return [...DEFAULT_PRODUCTS];
  }
}
let PRODUCTS = getProductsDB();

const KEYS = { cart: 'negin_cart', wish: 'negin_wishlist', users: 'negin_users', user: 'negin_current_user', theme: 'negin_theme' };
const fmt = n => n.toLocaleString('fa-IR') + ' تومان';

// تنظیمات EmailJS
const EMAILJS_SERVICE_ID = 'service_hdsq05h';
const EMAILJS_TEMPLATE_ID = 'template_grfghef';
const EMAILJS_PUBLIC_KEY = '4XxlVDivuaPQERkxB';

function showToast(msg) { 
  let t = document.getElementById('toast'); 
  if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); } 
  t.textContent = msg; 
  t.style.cssText = 'position:fixed;bottom:90px;left:50%;transform:translateX(-50%);background:#3E2723;color:#fff;padding:10px 20px;border-radius:30px;z-index:9999;font-family:inherit;font-size:14px;transition:0.3s;box-shadow:0 4px 15px rgba(0,0,0,0.2);'; 
  setTimeout(() => t.remove(), 2500); 
}

function readLS(key, fallback) { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; } }
function writeLS(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

/* ==========================================================
   ۲. اتصال به ربات تلگرام
   ========================================================== */
function sendTelegramMessage(message) {
  const BOT_TOKEN = '9023409058:AAG3VWZ7m9HOzv3fWJxK3zpexkJOV_MzKfQ'; 
  const CHAT_ID = '8263676566'; 
  
  fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: CHAT_ID, text: message })
  }).catch(err => console.log('خطا در ارسال به تلگرام:', err));
}

/* ==========================================================
   ۳. سبد خرید و علاقه‌مندی‌ها
   ========================================================== */
const getCart = () => readLS(KEYS.cart, []);
const saveCart = c => { writeLS(KEYS.cart, c); updateBadges(); };
function addToCart(id) { 
  const cart = getCart(); 
  const item = cart.find(i => i.id === id); 
  if (item) item.qty++; else cart.push({ id, qty: 1 }); 
  saveCart(cart); 
  const p = PRODUCTS.find(x => x.id === id); 
  if(p) showToast(`✅ «${p.name}» به سبد اضافه شد`); 
  if (document.getElementById('cartItems')) renderCart(); 
}
function removeFromCart(id) { saveCart(getCart().filter(i => i.id !== id)); if (document.getElementById('cartItems')) renderCart(); }
function setQty(id, qty) { 
  if (qty < 1) return removeFromCart(id); 
  const cart = getCart(); 
  const it = cart.find(i => i.id === id); 
  if (it) { it.qty = qty; saveCart(cart); if (document.getElementById('cartItems')) renderCart(); } 
}
const getCartCount = () => getCart().reduce((s, i) => s + i.qty, 0);

const getWishlist = () => readLS(KEYS.wish, []);
function isInWishlist(id) { return getWishlist().includes(id); }
function toggleWishlist(id) { 
  const w = getWishlist(); 
  const idx = w.indexOf(id); 
  if (idx >= 0) { w.splice(idx, 1); showToast('🤍 از علاقه‌مندی حذف شد'); } 
  else { w.push(id); showToast('❤️ به علاقه‌مندی اضافه شد'); } 
  writeLS(KEYS.wish, w); updateBadges(); 
  if (document.getElementById('categoryGrid')) initCategoryPage();
  if (document.getElementById('wishlistGrid')) renderWishlist(); 
}

/* ==========================================================
   ۴. تم و نشانگرها
   ========================================================== */
function applyTheme() { 
  const dark = localStorage.getItem(KEYS.theme) === 'dark'; 
  document.body.classList.toggle('dark', dark); 
  const btn = document.getElementById('themeBtn'); 
  if (btn) btn.textContent = dark ? '☀️' : '🌙'; 
}
function toggleTheme() { 
  const cur = localStorage.getItem(KEYS.theme); 
  localStorage.setItem(KEYS.theme, cur === 'dark' ? 'light' : 'dark'); 
  applyTheme(); 
}
function updateBadges() { 
  document.querySelectorAll('.badge').forEach(b => { 
    if (b.classList.contains('wish-badge')) return; 
    b.textContent = getCartCount(); 
  }); 
  document.querySelectorAll('.wish-badge').forEach(b => { 
    b.textContent = getWishlist().length; 
  }); 
}

/* ==========================================================
   ۵. احراز هویت (ورود/ثبت‌نام)
   ========================================================== */
const getUsers = () => readLS(KEYS.users, []);
const getCurrentUser = () => readLS(KEYS.user, null);
function updateUserDisplay() { 
  const btn = document.getElementById('userBtnBottom'); 
  if (!btn) return; 
  const user = getCurrentUser(); 
  const label = btn.querySelector('.nav-text'); 
  
  if (user) { 
    if (label) label.textContent = user.username; 
    btn.href = '#'; 
    btn.onclick = e => { 
      e.preventDefault(); 
      if (confirm(`از حساب ${user.username} خارج می‌شوید؟`)) { 
        localStorage.removeItem(KEYS.user); 
        updateUserDisplay(); 
        showToast('👋 خارج شدید'); 
      } 
    }; 
  } else { 
    if (label) label.textContent = 'حساب کاربری'; 
    btn.href = 'login.html'; 
    btn.onclick = null; 
  } 
}

function register({ username, email, password }) {
  if (getUsers().some(u => u.email.toLowerCase() === email.toLowerCase())) {
    return { ok: false, msg: 'این ایمیل قبلاً ثبت شده' };
  }

  const user = { username, email, password };
  const users = getUsers();
  users.push(user);
  writeLS(KEYS.users, users);
  writeLS(KEYS.user, { username, email });

  // 👇 ارسال پیام ثبت‌نام به تلگرام
  sendTelegramMessage(`🔔 کاربر جدید ثبت‌نام کرد!\n\n👤 نام کاربری: ${username}\n📧 ایمیل: ${email}`);

  return { ok: true, msg: `✅ خوش آمدید ${username}!` };
}

function login({ email, password }) { 
  const u = getUsers().find(x => x.email.toLowerCase() === email.toLowerCase() && x.password === password); 
  if (!u) return { ok: false, msg: 'ایمیل یا رمز اشتباه است' }; 
  writeLS(KEYS.user, { username: u.username, email: u.email }); 
  return { ok: true, msg: `✅ خوش آمدید ${u.username}!` }; 
}

/* ==========================================================
   ۶. رندر صفحات (محصولات، دسته‌بندی، سبد و...)
   ========================================================== */
function productCardHTML(p) { 
  const w = isInWishlist(p.id); 
  return `<div class="product-card">
    <a class="product-img" href="product.html?id=${p.id}"><img src="${p.image}" alt="${p.name}" onerror="this.src='images/logo.png'"></a>
    <div class="product-info">
      <h3><a href="product.html?id=${p.id}">${p.name}</a></h3>
      <p class="product-desc">${p.desc}</p>
      <div class="product-footer">
        <span class="price">${fmt(p.price)}</span>
        <div style="display:flex; gap:5px;">
          <button class="btn-cart" data-add="${p.id}">افزودن</button>
          <button class="wishlist-btn" data-wish="${p.id}" style="background:none;border:none;font-size:18px;cursor:pointer;">${w ? '❤️' : '🤍'}</button>
        </div>
      </div>
    </div>
  </div>`; 
}

function initCategoryPage() {
  const grid = document.getElementById('categoryGrid'); 
  if (!grid) return;
  const catName = new URLSearchParams(location.search).get('cat');
  const decodedCatName = catName ? decodeURIComponent(catName).trim() : '';
  
  const displayName = CATEGORY_NAMES_FA[decodedCatName] || decodedCatName || 'محصولات';
  if (document.getElementById('categoryTitle')) document.getElementById('categoryTitle').textContent = displayName;

  const catProducts = PRODUCTS.filter(p => p.category && p.category.trim() === decodedCatName);

  if (catProducts.length === 0) { 
    if (document.getElementById('noCategoryProducts')) document.getElementById('noCategoryProducts').style.display = 'block'; 
    grid.innerHTML = ''; 
  } else { 
    if (document.getElementById('noCategoryProducts')) document.getElementById('noCategoryProducts').style.display = 'none'; 
    grid.innerHTML = catProducts.map(productCardHTML).join(''); 
  }
}

function initProductPage() { 
  const box = document.getElementById('productDetail'); if (!box) return; 
  const id = parseInt(new URLSearchParams(location.search).get('id')); 
  const p = PRODUCTS.find(x => x.id === id); 
  if (!p) { box.innerHTML = `<div style="text-align:center; padding:50px;"><h3>محصول پیدا نشد 🧐</h3></div>`; return; } 
  
  document.title = p.name + ' | 𝓝𝓮𝓰𝓲𝓷'; 
  const w = isInWishlist(p.id); 
  box.innerHTML = `
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px; align-items: center;">
      <div><img src="${p.image}" alt="${p.name}" style="width: 100%; border-radius: 20px; box-shadow: var(--shadow);" onerror="this.src='images/logo.png'"></div>
      <div>
        <span style="background: var(--primary-light); color: var(--primary); padding: 5px 15px; border-radius: 20px; font-size: 13px;">${CATEGORY_NAMES_FA[p.category] || p.category}</span>
        <h1 style="font-size: 32px; margin: 15px 0;">${p.name}</h1>
        <div style="display: flex; gap: 20px; color: var(--gray); font-size: 15px; margin-bottom: 15px;">
          <span>برند: <strong>${p.brand || 'نامشخص'}</strong></span>
          <span>کد کالا: <strong>${p.code || '---'}</strong></span>
        </div>
        <p style="color: var(--gray); font-size: 16px; line-height: 2; margin-bottom: 20px;">${p.desc}</p>
        <div style="font-size: 28px; color: var(--primary); font-weight: bold; margin-bottom: 25px;">${fmt(p.price)}</div>
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <button class="btn btn-primary" data-add="${p.id}" style="padding: 12px 25px;">🛒 افزودن به سبد</button>
          <button class="btn btn-outline" data-wish="${p.id}" style="border: 2px solid var(--primary); color: var(--primary); padding: 12px 25px; background:none;">${w ? '❤️ در علاقه‌مندی' : '🤍 علاقه‌مندی'}</button>
        </div>
      </div>
    </div>`; 
}

function renderWishlist() {
  const grid = document.getElementById('wishlistGrid'); 
  const empty = document.getElementById('emptyWishlist'); 
  if (!grid) return;
  const wish = getWishlist();
  if (wish.length === 0) { grid.innerHTML = ''; if (empty) empty.style.display = 'block'; } 
  else { if (empty) empty.style.display = 'none'; grid.innerHTML = wish.map(id => PRODUCTS.find(p => p.id === id)).filter(Boolean).map(productCardHTML).join(''); }
}

function renderCart() { 
  const itemsEl = document.getElementById('cartItems'); 
  if (!itemsEl) return; 
  const cart = getCart(); 
  const summary = document.getElementById('cartSummary'); 
  
  if (cart.length === 0) { 
    itemsEl.innerHTML = `<div style="text-align:center; padding:50px; background:#fff; border-radius:20px;"><h3>سبد خرید شما خالی است 🛒</h3><a href="index.html" class="btn btn-primary" style="margin-top:20px;">مشاهده محصولات</a></div>`; 
    if (summary) summary.style.display = 'none'; return; 
  } 
  
  itemsEl.innerHTML = cart.map(item => { 
    const p = PRODUCTS.find(x => x.id === item.id); 
    if (!p) return ''; 
    return `<div class="cart-item">
      <img src="${p.image}" class="cart-item-img" alt="${p.name}" onerror="this.src='images/logo.png'">
      <div class="cart-item-info"><h4 class="cart-item-name">${p.name}</h4><span style="color:var(--primary); font-weight:bold;">${fmt(p.price)}</span></div>
      <div class="qty-control"><button data-dec="${p.id}">−</button><span>${item.qty}</span><button data-inc="${p.id}">+</button></div>
      <div class="cart-item-subtotal">${fmt(p.price * item.qty)}</div>
      <button data-remove="${p.id}" style="background:none;border:none;font-size:20px;cursor:pointer;">🗑️</button>
    </div>`; 
  }).join(''); 
  
  if (summary) { 
    summary.style.display = 'block'; 
    let total = cart.reduce((s, i) => { const p = PRODUCTS.find(x => x.id === i.id); return s + (p ? p.price * i.qty : 0); }, 0); 
    document.getElementById('subtotal').textContent = fmt(total); 
    document.getElementById('total').textContent = fmt(total); 
  } 
}

function initSlider() { 
  const slides = document.querySelectorAll('.slide'); 
  const dotsBox = document.getElementById('sliderDots'); 
  if (!slides.length || !dotsBox) return; 
  dotsBox.innerHTML = Array.from(slides).map((_, i) => `<button class="dot ${i === 0 ? 'active' : ''}" data-dot="${i}"></button>`).join(''); 
  let idx = 0; 
  const show = i => { 
    idx = (i + slides.length) % slides.length; 
    slides.forEach((s, j) => s.classList.toggle('active', j === idx)); 
    document.querySelectorAll('.dot').forEach((d, j) => d.classList.toggle('active', j === idx)); 
  }; 
  if(document.getElementById('prevSlide')) document.getElementById('prevSlide').onclick = () => show(idx - 1); 
  if(document.getElementById('nextSlide')) document.getElementById('nextSlide').onclick = () => show(idx + 1); 
  dotsBox.onclick = e => { const dot = e.target.closest('.dot'); if (dot) show(parseInt(dot.dataset.dot)); }; 
  setInterval(() => show(idx + 1), 5000); 
}

/* ==========================================================
   ۷. رویدادهای کلیک سراسری
   ========================================================== */
document.addEventListener('click', e => { 
  const add = e.target.closest('[data-add]'); 
  if (add) { addToCart(parseInt(add.dataset.add)); return; } 
  const wish = e.target.closest('[data-wish]'); 
  if (wish) { e.preventDefault(); toggleWishlist(parseInt(wish.dataset.wish)); return; } 
  const inc = e.target.closest('[data-inc]'); 
  if (inc) { const id = parseInt(inc.dataset.inc); const it = getCart().find(i => i.id === id); if (it) setQty(id, it.qty + 1); return; }
  const dec = e.target.closest('[data-dec]'); 
  if (dec) { const id = parseInt(dec.dataset.dec); const it = getCart().find(i => i.id === id); if (it) setQty(id, it.qty - 1); return; }
  const rem = e.target.closest('[data-remove]'); 
  if (rem) { removeFromCart(parseInt(rem.dataset.remove)); showToast('🗑️ حذف شد'); return; }
});

/* ==========================================================
   ۸. راه‌اندازی اولیه
   ========================================================== */
document.addEventListener('DOMContentLoaded', () => { 
  applyTheme(); 
  updateBadges(); 
  updateUserDisplay(); 
  initSlider(); 
  initProductPage(); 
  initCategoryPage(); 
  renderWishlist(); 
  renderCart(); 
  
  const themeBtn = document.getElementById('themeBtn'); 
  if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

  // اسلایدر ورود و ثبت‌نام
  const btnLoginTab = document.getElementById('btnLoginTab');
  const btnRegisterTab = document.getElementById('btnRegisterTab');
  const authSlider = document.getElementById('authSlider');

  if (btnLoginTab && btnRegisterTab && authSlider) {
    btnLoginTab.addEventListener('click', () => {
      authSlider.classList.remove('show-register');
      btnLoginTab.classList.add('active');
      btnRegisterTab.classList.remove('active');
    });
    btnRegisterTab.addEventListener('click', () => {
      authSlider.classList.add('show-register');
      btnRegisterTab.classList.add('active');
      btnLoginTab.classList.remove('active');
    });
  }

  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', e => {
      e.preventDefault(); 
      const msg = document.getElementById('loginMsg'); 
      const email = loginForm.email.value.trim(); 
      const pass = loginForm.password.value;
      if (!email || !pass) { msg.textContent = '⚠️ فیلدها را پر کنید'; msg.className = 'form-msg error'; return; }
      const res = login({ email, password: pass }); 
      msg.textContent = res.msg; 
      msg.className = 'form-msg ' + (res.ok ? 'success' : 'error');
      if (res.ok) { updateUserDisplay(); setTimeout(() => { location.href = 'index.html'; }, 1200); }
    });
  }

  const regForm = document.getElementById('registerForm');
  if (regForm) {
    regForm.addEventListener('submit', e => {
      e.preventDefault(); 
      const msg = document.getElementById('registerMsg'); 
      const u = regForm.username.value.trim(); 
      const em = regForm.email.value.trim(); 
      const p1 = regForm.password.value; 
      const p2 = regForm.confirm.value;
      
      if (!u || !em || !p1 || !p2) { msg.textContent = '⚠️ فیلدها را پر کنید'; msg.className = 'form-msg error'; return; }
      if (u.length < 3) { msg.textContent = '⚠️ نام کاربری حداقل ۳ کاراکتر'; msg.className = 'form-msg error'; return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { msg.textContent = '⚠️ ایمیل معتبر نیست'; msg.className = 'form-msg error'; return; }
      if (p1.length < 6) { msg.textContent = '⚠️ رمز حداقل ۶ کاراکتر'; msg.className = 'form-msg error'; return; }
      if (p1 !== p2) { msg.textContent = '⚠️ رمزها یکسان نیستند'; msg.className = 'form-msg error'; return; }
      
      const res = register({ username: u, email: em, password: p1 }); 
      msg.textContent = res.msg; 
      msg.className = 'form-msg ' + (res.ok ? 'success' : 'error');
      if (res.ok) { updateUserDisplay(); setTimeout(() => { location.href = 'index.html'; }, 1200); }
    });
  }

  // --- فرم تماس با ما (اتصال به تلگرام و ایمیل) ---
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      const msgEl = document.getElementById('contactMsg');
      const name = contactForm.name.value.trim();
      const email = contactForm.email.value.trim();
      const text = contactForm.message.value.trim();
      
      if (!name || !email || !text) return setFormMsg(msgEl, '⚠️ همه فیلدها را پر کنید', 'error');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setFormMsg(msgEl, '⚠️ ایمیل معتبر نیست', 'error');
      
      setFormMsg(msgEl, '⏳ در حال ارسال...', 'success'); 
      
      // ارسال تلگرام
      sendTelegramMessage(`📬 پیام جدید از فرم تماس!\n\n👤 نام: ${name}\n📧 ایمیل: ${email}\n📝 متن: ${text}`);

      // ارسال ایمیل
      if (typeof emailjs !== 'undefined') {
          emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
            name: name, email: email, message: text
          }).then(() => {
            setFormMsg(msgEl, '✅ پیام شما ارسال شد.', 'success');
            contactForm.reset();
          }).catch((error) => {
            setFormMsg(msgEl, '✅ پیام شما ثبت شد (خطا در ایمیل خودکار).', 'success');
            contactForm.reset();
          });
      } else {
          setTimeout(() => {
              setFormMsg(msgEl, '✅ پیام شما با موفقیت ثبت شد.', 'success');
              contactForm.reset();
          }, 1000);
      }
    });
  }
});

function setFormMsg(el, msg, type) { el.textContent = msg; el.className = 'form-msg ' + (type || ''); }