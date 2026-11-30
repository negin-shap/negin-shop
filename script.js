/* ==========================================================
   ۱. دیتابیس محصولات و توابع پایه
   ========================================================== */
const DEFAULT_PRODUCTS = [
  { id: 1, name: "سرم ویتامین C", brand: "Skin Code", code: "S-101", price: 650000, category: "Facial Skin Care", desc: "روشن‌کننده و ضد لک.", image: "images/widamin c.png" },
  { id: 2, name: "پنگک", brand: "Golden Rose", code: "G-201", price: 480000, category: "Face Makeup", desc: "پوشش طبیعی و یکدست.", image: "images/pegeg.png" },
  { id: 3, name: "ریمل حجم‌دهنده", brand: "Essence", code: "E-301", price: 320000, category: "Eye and Eyebrow Makeup", desc: "حجم و کشیدگی فوق‌العاده.", image: "images/cat-eye-makeup.jpg" },
  { id: 4, name: "رژ لب مات", brand: "NOTE", code: "N-401", price: 250000, category: "Lip Makeup", desc: "رنگ ثابت و ماندگار.", image: "images/cat-lip-makeup.jpg" },
  { id: 5, name: "لوسیون بدن", brand: "Vaseline", code: "V-501", price: 280000, category: "Body Care", desc: "آبرسانی عمیق.", image: "images/cat-body-care.jpg" }
];

const CATEGORY_NAMES_FA = {
  "Facial Skin Care": "مراقبت از پوست صورت",
  "Face Makeup": "آرایش صورت",
  "Eye and Eyebrow Makeup": "آرایش چشم و ابرو",
  "Lip Makeup": "آرایش لب",
  "Body Care": "مراقبت از بدن",
  "Hair Removal and Shaving": "اصلاح مو و اپیلاسیون",
  "Hair Care": "مراقبت از مو",
  "Oral and Dental Hygiene": "بهداشت دهان و دندان",
  "Women's Hygiene": "بهداشت بانوان",
  "Personal Hygiene": "بهداشت شخصی",
  "Perfumes and Fragrances": "عطر و خوشبوکننده",
  "Nail Care and Nail Products": "مراقبت و محصولات ناخن",
  "Baby and Child Care": "مراقبت از نوزاد و کودک",
  "Makeup Tools and Accessories": "ابزار و لوازم آرایشی"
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
   ۲. سبد خرید و علاقه‌مندی‌ها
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
   ۳. تم و نشانگرها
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
   ۴. احراز هویت (ورود/ثبت‌نام)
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


/* ==========================================================
   ۵. رندر صفحات (محصولات، دسته‌بندی، سبد و...)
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
   ۶. رویدادهای کلیک سراسری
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
   ۷. راه‌اندازی اولیه، اسلایدر لاگین و پنل مدیریت
   ========================================================== */
let editingProductId = null; // برای تشخیص حالت ویرایش در پنل ادمین

document.addEventListener('DOMContentLoaded', () => { 
  // راه‌اندازی تم، نشانگرها و صفحات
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

  // --- منطق اسلایدر ورود و ثبت‌نام ---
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

  // --- منطق پنل مدیریت (admin.html) ---
  const adminList = document.getElementById('adminProductList');
  if (adminList) {
    const renderAdmin = () => {
      adminList.innerHTML = '';
      let stored = localStorage.getItem('negin_products');
      let currentProducts = stored ? JSON.parse(stored) : [];

      if (!currentProducts || currentProducts.length === 0) {
          currentProducts = DEFAULT_PRODUCTS; 
          localStorage.setItem('negin_products', JSON.stringify(currentProducts));
      }

      currentProducts.forEach(p => {
        adminList.innerHTML += `
          <div style="display: flex; align-items: center; justify-content: space-between; border: 1px solid var(--border); padding: 10px; border-radius: 10px; background:#fff; margin-bottom: 5px;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <img src="${p.image}" style="width: 40px; height: 40px; border-radius: 5px; object-fit: cover;" onerror="this.src='images/logo.png'">
              <div>
                <span style="font-weight: bold; display: block; color: #333;">${p.name}</span>
                <span style="font-size: 12px; color: var(--gray);">${p.brand || '---'} | ${p.code || '---'}</span>
              </div>
            </div>
            <div style="display: flex; gap: 5px;">
              <button type="button" onclick="editProduct(${p.id})" style="background: #2196F3; color: white; border: none; padding: 8px 12px; border-radius: 8px; cursor: pointer; font-family: inherit;">ویرایش</button>
              <button type="button" onclick="deleteProduct(${p.id})" style="background: #ff4d4f; color: white; border: none; padding: 8px 12px; border-radius: 8px; cursor: pointer; font-family: inherit;">حذف</button>
            </div>
          </div>
        `;
      });
    };
    renderAdmin();

    const form = document.getElementById('addProductForm');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        let stored = localStorage.getItem('negin_products');
        let currentProducts = stored ? JSON.parse(stored) : [...DEFAULT_PRODUCTS];

        if (editingProductId) {
          const index = currentProducts.findIndex(p => p.id === editingProductId);
          if (index !== -1) {
            currentProducts[index] = {
              ...currentProducts[index],
              name: document.getElementById('pName').value,
              price: Number(document.getElementById('pPrice').value),
              category: document.getElementById('pCategory').value,
              brand: document.getElementById('pBrand').value || "نامشخص",
              image: document.getElementById('pImage').value,
              desc: document.getElementById('pDesc').value
            };
          }
          showToast('✅ تغییرات ذخیره شد!');
          editingProductId = null; 
          form.querySelector('button[type="submit"]').textContent = 'ثبت محصول'; 
        } else {
          const newProduct = { 
            id: Date.now(), 
            name: document.getElementById('pName').value, 
            price: Number(document.getElementById('pPrice').value), 
            category: document.getElementById('pCategory').value, 
            brand: document.getElementById('pBrand').value || "نامشخص", 
            code: "NEW-" + Math.floor(Math.random() * 1000), 
            image: document.getElementById('pImage').value, 
            desc: document.getElementById('pDesc').value, 
            tag: "جدید" 
          };
          currentProducts.push(newProduct);
          showToast('✅ محصول ثبت شد!');
        }
        
        localStorage.setItem('negin_products', JSON.stringify(currentProducts));
        PRODUCTS = currentProducts; 
        form.reset(); 
        renderAdmin(); 
      });
    }
  }
});

// توابع سراسری برای دکمه‌های پنل ادمین
window.editProduct = function(id) {
  let currentProducts = JSON.parse(localStorage.getItem('negin_products')) || PRODUCTS;
  const product = currentProducts.find(p => p.id === id);
  if (!product) return;

  document.getElementById('pName').value = product.name;
  document.getElementById('pPrice').value = product.price;
  document.getElementById('pCategory').value = product.category;
  document.getElementById('pBrand').value = product.brand || '';
  document.getElementById('pImage').value = product.image;
  document.getElementById('pDesc').value = product.desc;

  editingProductId = id;
  const submitBtn = document.querySelector('#addProductForm button[type="submit"]');
  if (submitBtn) submitBtn.textContent = 'ذخیره تغییرات';
  document.getElementById('addProductForm').scrollIntoView({ behavior: 'smooth' });
};

window.deleteProduct = function(id) {
  if (confirm('آیا از حذف این محصول مطمئن هستید؟')) {
    let currentProducts = JSON.parse(localStorage.getItem('negin_products')) || PRODUCTS;
    currentProducts = currentProducts.filter(p => p.id !== id);
    if(currentProducts.length === 0) currentProducts = DEFAULT_PRODUCTS; 

    localStorage.setItem('negin_products', JSON.stringify(currentProducts));
    showToast('🗑️ محصول حذف شد.');
    location.reload(); 
  }
};
/* ==========================================================
   منطق کارکرد کادر جستجو (Search Modal)
   ========================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const openSearchBtn = document.getElementById('openSearchBtn');
  const closeSearchBtn = document.getElementById('closeSearchBtn');
  const searchModal = document.getElementById('searchModal');
  const modalSearchInput = document.getElementById('modalSearchInput');
  const modalSearchResults = document.getElementById('modalSearchResults');

  if (openSearchBtn && searchModal) {
    // باز کردن کادر
    openSearchBtn.addEventListener('click', (e) => {
      e.preventDefault();
      searchModal.classList.add('active');
      setTimeout(() => modalSearchInput.focus(), 100); // فوکوس روی اینپوت
    });

    // بستن کادر
    closeSearchBtn.addEventListener('click', () => {
      searchModal.classList.remove('active');
    });

    // بستن با کلیک بیرون از کادر
    searchModal.addEventListener('click', (e) => {
      if (e.target === searchModal) {
        searchModal.classList.remove('active');
      }
    });

    // جستجوی لحظه‌ای
    modalSearchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim();
      
      if (query.length < 2) {
        modalSearchResults.innerHTML = '<p style="width:100%; text-align:center; color:var(--gray);">حداقل ۲ حرف بنویسید...</p>';
        return;
      }

      // فیلتر محصولات
      const results = PRODUCTS.filter(p => 
        p.name.toLowerCase().includes(query) || 
        p.brand.toLowerCase().includes(query) || 
        p.category.toLowerCase().includes(query)
      );

      if (results.length === 0) {
        modalSearchResults.innerHTML = '<p style="width:100%; text-align:center; color:var(--gray);">محصولی یافت نشد! ❌</p>';
      } else {
        // استفاده از تابع ساخت کارت محصول که قبلا نوشتیم
        modalSearchResults.innerHTML = results.map(productCardHTML).join('');
      }
    });
  }
});