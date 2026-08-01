// Main Application Logic for Cyberware E-Commerce Website

let cart = JSON.parse(localStorage.getItem('cyber_cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('cyber_wishlist')) || [];
let currentUser = JSON.parse(localStorage.getItem('cyber_user')) || null;
let currentCategory = 'all';
let searchQuery = '';
let currentSort = 'default';
let appliedDiscount = 0;

document.addEventListener('DOMContentLoaded', () => {
  initSpiderWebCanvas();
  initCustomCursor();
  initTypingEffect();
  initEventListeners();
  checkUserSession();
  renderFlashDeals();
  initFlashDealsCountdown();
  initNavScrollHighlight();
  renderProducts();
  updateCartUI();
  updateWishlistUI();
});

/* 1. Spider Web Canvas Particle Background */
function initSpiderWebCanvas() {
  const canvas = document.getElementById('spider-web-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const mouse = { x: null, y: null, maxDist: 160 };

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  const particleCount = Math.floor((width * height) / 14000);
  const particles = [];

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.8,
      vy: (Math.random() - 0.5) * 0.8,
      radius: Math.random() * 1.8 + 1
    });
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      let p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#00ff41';
      ctx.fill();

      // Connect nearby particles
      for (let j = i + 1; j < particles.length; j++) {
        let p2 = particles[j];
        let dx = p.x - p2.x;
        let dy = p.y - p2.y;
        let dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(0, 255, 65, ${0.35 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }

      // Connect to mouse cursor
      if (mouse.x !== null && mouse.y !== null) {
        let mdx = p.x - mouse.x;
        let mdy = p.y - mouse.y;
        let mdist = Math.sqrt(mdx * mdx + mdy * mdy);

        if (mdist < mouse.maxDist) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(0, 255, 65, ${0.5 * (1 - mdist / mouse.maxDist)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(animate);
  }

  animate();
}

/* 2. Custom Glowing Neon Cursor */
function initCustomCursor() {
  const cursor = document.querySelector('.custom-cursor');
  const trail = document.querySelector('.cursor-trail');
  if (!cursor || !trail) return;

  let mouseX = 0, mouseY = 0;
  let trailX = 0, trailY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = `${mouseX}px`;
    cursor.style.top = `${mouseY}px`;
  });

  function renderTrail() {
    trailX += (mouseX - trailX) * 0.2;
    trailY += (mouseY - trailY) * 0.2;
    trail.style.left = `${trailX}px`;
    trail.style.top = `${trailY}px`;
    requestAnimationFrame(renderTrail);
  }
  renderTrail();

  // Hover enlargement for interactive elements
  const hoverables = 'a, button, input, select, .product-card, .pill-btn';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(hoverables)) {
      cursor.style.width = '38px';
      cursor.style.height = '38px';
      cursor.style.backgroundColor = 'rgba(0, 255, 65, 0.15)';
    }
  });

  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(hoverables)) {
      cursor.style.width = '22px';
      cursor.style.height = '22px';
      cursor.style.backgroundColor = 'transparent';
    }
  });
}

/* 3. Typing Subtitle Effect */
function initTypingEffect() {
  const textElement = document.querySelector('.typing-text');
  if (!textElement) return;

  const phrases = [
    "DIRECT NEURAL IMPLANTS & HUD GLASSES",
    "NEXT-GEN GAMING GEAR & HARDWARE",
    "QUANTUM ENCRYPTED CYBERWARE",
    "EXO-SUITS & BIONIC ACCESSORIES"
  ];

  let phraseIdx = 0;
  let charIdx = 0;
  let isDeleting = false;

  function type() {
    const currentPhrase = phrases[phraseIdx];

    if (isDeleting) {
      textElement.textContent = currentPhrase.substring(0, charIdx - 1);
      charIdx--;
    } else {
      textElement.textContent = currentPhrase.substring(0, charIdx + 1);
      charIdx++;
    }

    let typeSpeed = isDeleting ? 40 : 80;

    if (!isDeleting && charIdx === currentPhrase.length) {
      typeSpeed = 2200; // Pause at full text
      isDeleting = true;
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      phraseIdx = (phraseIdx + 1) % phrases.length;
      typeSpeed = 400;
    }

    setTimeout(type, typeSpeed);
  }

  type();
}

/* 4. Event Listeners & UI Controls */
function initEventListeners() {
  // Category Filtering
  document.querySelectorAll('.pill-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      currentCategory = e.target.dataset.category;
      renderProducts();
    });
  });

  // Live Search
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.toLowerCase();
      renderProducts();
    });
  }

  // Sort Selector
  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      renderProducts();
    });
  }

  // Cart & Wishlist Triggers
  const cartBtn = document.getElementById('cart-btn');
  const wishlistBtn = document.getElementById('wishlist-btn');
  const closeCartBtn = document.getElementById('close-cart-btn');
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const cartDrawer = document.getElementById('cart-drawer');

  if (cartBtn) cartBtn.addEventListener('click', openCart);
  if (wishlistBtn) wishlistBtn.addEventListener('click', openWishlistModal);
  if (closeCartBtn) closeCartBtn.addEventListener('click', closeDrawers);
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeDrawers);

  // Modal Close Trigger
  const closeModalBtn = document.getElementById('close-modal-btn');
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);

  // Promo Code Trigger
  const applyPromoBtn = document.getElementById('apply-promo-btn');
  if (applyPromoBtn) {
    applyPromoBtn.addEventListener('click', () => {
      const input = document.getElementById('promo-input');
      if (input && input.value.trim().toUpperCase() === 'CYBER2026') {
        appliedDiscount = 0.20; // 20% off
        showToast('⚡ Promo CYBER2026 Applied: 20% OFF!');
        updateCartUI();
      } else {
        showToast('❌ Invalid Promo Code. Try: CYBER2026');
      }
    });
  }

  // Checkout Button
  const checkoutBtn = document.getElementById('checkout-btn');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (cart.length === 0) {
        showToast('⚠️ Your cart is empty!');
        return;
      }
      closeDrawers();
      openCheckoutModal();
    });
  }
}

/* 4.5 Flash Deals Rendering & Countdown */
function renderFlashDeals() {
  const grid = document.getElementById('deals-grid');
  if (!grid) return;

  const deals = productsData.filter(p => p.isFlashDeal);

  grid.innerHTML = deals.map(product => {
    const isWishlisted = wishlist.includes(product.id);
    const savings = product.originalPrice ? (product.originalPrice - product.price) : 0;
    const stockLeft = product.stockLeft || 5;

    return `
      <div class="deal-card">
        <div class="deal-badge-ribbon">🔥 SAVE $${savings}</div>
        <button class="product-wishlist-btn ${isWishlisted ? 'active' : ''}" onclick="toggleWishlist(${product.id})">
          <i class="${isWishlisted ? 'fas' : 'far'} fa-heart"></i>
        </button>
        <div class="deal-img-wrap">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
          <span class="deal-discount-pill">-${product.discountPercent || 25}%</span>
        </div>
        <div class="deal-content">
          <div class="deal-meta">
            <span class="product-category">${product.category}</span>
            <span class="product-seller-tag"><i class="fas fa-bolt" style="color:var(--primary-color);"></i> FLASH SALE</span>
          </div>
          <h3 class="deal-name">${product.name}</h3>
          
          <div class="deal-price-box">
            <span class="deal-current-price">$${product.price}</span>
            <span class="deal-original-price">$${product.originalPrice}</span>
          </div>

          <div class="stock-progress-wrap">
            <div class="stock-text">
              <span>Hurry, Limited Stock!</span>
              <span class="stock-count"><strong>${stockLeft}</strong> left</span>
            </div>
            <div class="stock-bar">
              <div class="stock-fill" style="width: ${Math.min(100, stockLeft * 15)}%;"></div>
            </div>
          </div>

          <div class="deal-action-btns">
            <button class="btn btn-secondary deal-quick-btn" onclick="openQuickView(${product.id})">
              <i class="fas fa-eye"></i> QUICK VIEW
            </button>
            <button class="btn btn-primary deal-buy-btn" onclick="addToCart(${product.id})">
              <i class="fas fa-shopping-bag"></i> CLAIM DEAL
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function initFlashDealsCountdown() {
  const hoursEl = document.getElementById('deal-hours');
  const minsEl = document.getElementById('deal-minutes');
  const secsEl = document.getElementById('deal-seconds');
  if (!hoursEl || !minsEl || !secsEl) return;

  let totalSeconds = 5 * 3600 + 24 * 60 + 18;

  function updateTimer() {
    if (totalSeconds <= 0) {
      totalSeconds = 6 * 3600;
    }
    totalSeconds--;

    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;

    hoursEl.textContent = String(h).padStart(2, '0');
    minsEl.textContent = String(m).padStart(2, '0');
    secsEl.textContent = String(s).padStart(2, '0');
  }

  updateTimer();
  setInterval(updateTimer, 1000);
}

function initNavScrollHighlight() {
  const links = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section, footer');

  window.addEventListener('scroll', () => {
    let current = '';
    const scrollPos = window.scrollY + 200;

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });

    links.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });
}

/* 5. Render Product Cards */
function renderProducts() {
  const grid = document.getElementById('products-grid');
  if (!grid) return;

  let filtered = productsData.filter(p => {
    let matchesCategory;
    if (currentCategory === 'all') {
      matchesCategory = true;
    } else if (currentCategory === 'flash') {
      matchesCategory = p.isFlashDeal;
    } else if (currentCategory === 'wishlist') {
      matchesCategory = wishlist.includes(p.id);
    } else {
      matchesCategory = p.category === currentCategory;
    }
    const matchesSearch = p.name.toLowerCase().includes(searchQuery) || p.description.toLowerCase().includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  if (currentSort === 'price-low') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (currentSort === 'price-high') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (currentSort === 'rating') {
    filtered.sort((a, b) => b.rating - a.rating);
  }

  if (filtered.length === 0) {
    const emptyMsg = currentCategory === 'wishlist'
      ? `<div style="padding: 2rem 0;"><div style="font-size: 2.5rem; color: #ff3366; margin-bottom: 0.8rem;"><i class="far fa-heart"></i></div><h3>Your wishlist is empty.</h3><p style="margin-top: 0.5rem;">Click the heart icon on any cyberware item to save it to your wishlist!</p></div>`
      : `<h3>No cyberware items found matching your filter.</h3>`;
    grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-secondary);">${emptyMsg}</div>`;
    return;
  }

  grid.innerHTML = filtered.map(product => {
    const isWishlisted = wishlist.includes(product.id);
    return `
      <div class="product-card">
        <span class="product-badge">${product.badge}</span>
        <button class="product-wishlist-btn ${isWishlisted ? 'active' : ''}" onclick="toggleWishlist(${product.id})">
          <i class="${isWishlisted ? 'fas' : 'far'} fa-heart"></i>
        </button>
        <div class="product-image">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
          <div class="quick-view-overlay">
            <button class="btn btn-secondary" style="padding: 0.5rem 1rem; font-size: 0.8rem;" onclick="openQuickView(${product.id})">
              <i class="fas fa-eye"></i> QUICK VIEW
            </button>
          </div>
        </div>
        <div class="product-info">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="product-category">${product.category}</span>
            <span class="product-seller-tag"><i class="fas fa-store"></i> ${product.seller || 'Official'}</span>
          </div>
          <h3 class="product-name">${product.name}</h3>
          <div class="product-rating">
            <span>★ ${product.rating}</span>
            <span class="rating-count">(${product.reviews} reviews)</span>
          </div>
          <div class="product-price-row">
            <div class="price-box">
              <span class="current-price">$${product.price}</span>
              ${product.originalPrice ? `<span class="original-price">$${product.originalPrice}</span>` : ''}
            </div>
            <button class="add-cart-btn" onclick="addToCart(${product.id})" title="Add to Cart">
              <i class="fas fa-shopping-bag"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

/* 6. Cart & Wishlist Actions */
function addToCart(productId) {
  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ id: productId, quantity: 1 });
  }
  saveCart();
  updateCartUI();
  const product = productsData.find(p => p.id === productId);
  showToast(`🛒 Added "${product.name}" to cart!`);
}

function updateQuantity(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) {
    cart = cart.filter(i => i.id !== productId);
  }
  saveCart();
  updateCartUI();
}

function removeFromCart(productId) {
  cart = cart.filter(i => i.id !== productId);
  saveCart();
  updateCartUI();
}

function saveCart() {
  localStorage.setItem('cyber_cart', JSON.stringify(cart));
}

function updateCartUI() {
  const badge = document.getElementById('cart-badge');
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  if (badge) badge.textContent = totalItems;

  const cartList = document.getElementById('cart-items-list');
  if (!cartList) return;

  if (cart.length === 0) {
    cartList.innerHTML = `<p style="text-align:center; color: var(--text-secondary); margin-top: 3rem;">Your cyber cart is empty.</p>`;
  } else {
    cartList.innerHTML = cart.map(item => {
      const p = productsData.find(prod => prod.id === item.id);
      return `
        <div class="cart-item">
          <img src="${p.image}" alt="${p.name}" class="cart-item-img">
          <div class="cart-item-info">
            <div class="cart-item-title">${p.name}</div>
            <div class="cart-item-price">$${p.price}</div>
            <div class="qty-controls">
              <button class="qty-btn" onclick="updateQuantity(${p.id}, -1)">-</button>
              <span style="font-size:0.85rem;">${item.quantity}</span>
              <button class="qty-btn" onclick="updateQuantity(${p.id}, 1)">+</button>
            </div>
          </div>
          <button class="close-btn" style="font-size:1.1rem;" onclick="removeFromCart(${p.id})">&times;</button>
        </div>
      `;
    }).join('');
  }

  // Calculate totals
  const subtotal = cart.reduce((sum, item) => {
    const p = productsData.find(prod => prod.id === item.id);
    return sum + (p ? p.price * item.quantity : 0);
  }, 0);

  const discountVal = subtotal * appliedDiscount;
  const grandTotal = subtotal - discountVal;

  document.getElementById('cart-subtotal').textContent = `$${subtotal.toFixed(2)}`;
  document.getElementById('cart-discount').textContent = `-$${discountVal.toFixed(2)}`;
  document.getElementById('cart-total').textContent = `$${grandTotal.toFixed(2)}`;
}

/* Wishlist Actions & Modal */
function toggleWishlist(productId) {
  const idx = wishlist.indexOf(productId);
  if (idx > -1) {
    wishlist.splice(idx, 1);
    showToast('Removed from Wishlist');
  } else {
    wishlist.push(productId);
    showToast('❤️ Saved to Wishlist!');
  }
  localStorage.setItem('cyber_wishlist', JSON.stringify(wishlist));
  updateWishlistUI();
  renderProducts();
  renderFlashDeals();

  const modal = document.getElementById('modal-window');
  if (modal && modal.classList.contains('active') && document.querySelector('.wishlist-modal-container')) {
    openWishlistModal();
  }
}

function updateWishlistUI() {
  const badge = document.getElementById('wishlist-badge');
  if (badge) {
    badge.textContent = wishlist.length;
  }
}

function openWishlistModal() {
  const modal = document.getElementById('modal-window');
  const modalBody = document.getElementById('modal-body');
  if (!modal || !modalBody) return;

  const wishlistedProducts = productsData.filter(p => wishlist.includes(p.id));

  if (wishlistedProducts.length === 0) {
    modalBody.innerHTML = `
      <div style="text-align: center; padding: 2.5rem 1rem;">
        <div style="font-size: 3.5rem; color: #ff3366; margin-bottom: 1rem; animation: pulse 2s infinite;">
          <i class="far fa-heart"></i>
        </div>
        <h2 style="color: var(--text-primary); margin-bottom: 0.5rem;">YOUR WISHLIST IS EMPTY</h2>
        <p style="color: var(--text-secondary); margin-bottom: 1.5rem; max-width: 400px; margin-left: auto; margin-right: auto;">You haven't saved any cyberware items to your wishlist yet. Click the heart icon on any product to save it for later!</p>
        <button class="btn btn-primary" onclick="closeModal(); document.getElementById('shop').scrollIntoView({behavior: 'smooth'});">
          <i class="fas fa-bolt"></i> BROWSE CATALOG NOW
        </button>
      </div>
    `;
  } else {
    modalBody.innerHTML = `
      <div class="wishlist-modal-container">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; padding-bottom: 0.8rem; border-bottom: 1px solid var(--border-color); flex-wrap: wrap; gap: 10px;">
          <h2 style="color: #ff3366; margin: 0; display: flex; align-items: center; gap: 10px; font-size: 1.4rem;">
            <i class="fas fa-heart"></i> MY WISHLIST (${wishlistedProducts.length})
          </h2>
          <button class="btn btn-primary" style="padding: 0.45rem 0.9rem; font-size: 0.78rem;" onclick="addAllWishlistToCart()">
            <i class="fas fa-cart-plus"></i> ADD ALL TO CART
          </button>
        </div>

        <div class="wishlist-items-grid" style="display: grid; gap: 1rem; max-height: 420px; overflow-y: auto; padding-right: 5px;">
          ${wishlistedProducts.map(p => `
            <div class="wishlist-item-card" style="display: flex; align-items: center; gap: 1.2rem; background: var(--card-bg); border: 1px solid var(--border-color); padding: 0.9rem; border-radius: 6px;">
              <img src="${p.image}" alt="${p.name}" style="width: 75px; height: 75px; object-fit: cover; border-radius: 4px; border: 1px solid var(--border-color);">
              <div style="flex-grow: 1;">
                <span class="product-category" style="font-size: 0.7rem;">${p.category}</span>
                <h4 style="margin: 0.2rem 0; font-size: 1rem; color: #fff;">${p.name}</h4>
                <div style="color: var(--primary-color); font-weight: 800; font-size: 1.1rem;">$${p.price}</div>
              </div>
              <div style="display: flex; flex-direction: column; gap: 6px; min-width: 120px;">
                <button class="btn btn-primary" style="padding: 0.45rem 0.8rem; font-size: 0.75rem;" onclick="addToCart(${p.id})">
                  <i class="fas fa-shopping-bag"></i> ADD TO CART
                </button>
                <button class="btn btn-secondary" style="padding: 0.35rem 0.8rem; font-size: 0.72rem; border-color: #ff4444; color: #ff4444;" onclick="toggleWishlist(${p.id})">
                  <i class="fas fa-trash"></i> REMOVE
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  document.getElementById('drawer-backdrop').classList.add('active');
  modal.classList.add('active');
}

function addAllWishlistToCart() {
  if (wishlist.length === 0) return;
  wishlist.forEach(id => {
    const existing = cart.find(item => item.id === id);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ id: id, quantity: 1 });
    }
  });
  saveCart();
  updateCartUI();
  showToast(`🛒 Added all ${wishlist.length} wishlist items to your cart!`);
  closeModal();
}

/* 7. Drawers & Modals */
function openCart() {
  document.getElementById('drawer-backdrop').classList.add('active');
  document.getElementById('cart-drawer').classList.add('active');
}

function closeDrawers() {
  document.getElementById('drawer-backdrop').classList.remove('active');
  document.getElementById('cart-drawer').classList.remove('active');
  closeModal();
}

function openQuickView(productId) {
  const product = productsData.find(p => p.id === productId);
  if (!product) return;

  const modal = document.getElementById('modal-window');
  const modalBody = document.getElementById('modal-body');

  modalBody.innerHTML = `
    <div class="modal-product-grid">
      <div class="modal-img-wrap">
        <img src="${product.image}" alt="${product.name}">
      </div>
      <div>
        <span class="product-category">${product.category}</span>
        <h2 style="font-size: 1.6rem; margin: 0.3rem 0;">${product.name}</h2>
        <div class="product-rating" style="margin-bottom:1rem;">
          <span>★ ${product.rating}</span>
          <span class="rating-count">(${product.reviews} verified reviews)</span>
        </div>
        <p style="color:var(--text-secondary); font-size:0.9rem; margin-bottom:1rem;">${product.description}</p>
        
        <h4 style="color:var(--primary-color); font-size:0.9rem;">SPECIFICATIONS:</h4>
        <ul class="specs-list">
          ${product.specs.map(s => `<li>${s}</li>`).join('')}
        </ul>

        <div style="font-size: 1.8rem; font-weight:900; color:var(--primary-color); margin: 1.2rem 0;">
          $${product.price}
        </div>

        <button class="btn btn-primary" style="width:100%;" onclick="addToCart(${product.id}); closeModal();">
          <i class="fas fa-shopping-bag"></i> ADD TO CART NOW
        </button>
      </div>
    </div>
  `;

  document.getElementById('drawer-backdrop').classList.add('active');
  modal.classList.add('active');
}

function closeModal() {
  const modal = document.getElementById('modal-window');
  if (modal) modal.classList.remove('active');
  document.getElementById('drawer-backdrop').classList.remove('active');
}

function openCheckoutModal() {
  const modal = document.getElementById('modal-window');
  const modalBody = document.getElementById('modal-body');

  const subtotal = cart.reduce((sum, item) => {
    const p = productsData.find(prod => prod.id === item.id);
    return sum + (p ? p.price * item.quantity : 0);
  }, 0);
  const grandTotal = subtotal * (1 - appliedDiscount);

  modalBody.innerHTML = `
    <h2 style="color:var(--primary-color); margin-bottom:1.5rem; text-align:center;">CHECKOUT & PAYMENT</h2>
    <form id="checkout-form" onsubmit="processOrder(event, ${grandTotal})">
      <div class="form-group">
        <label>Full Name</label>
        <input type="text" class="form-control" required placeholder="e.g. Sivaguru K">
      </div>
      <div class="form-group">
        <label>Delivery Address</label>
        <input type="text" class="form-control" required placeholder="Street address, City, Postal Code">
      </div>
      <div class="form-group">
        <label>Payment Method</label>
        <select class="form-control" required>
          <option value="upi">UPI / Instant Transfer</option>
          <option value="card">Credit / Debit Card</option>
          <option value="crypto">Quantum Crypto Wallet</option>
          <option value="cod">Cash on Delivery</option>
        </select>
      </div>
      <div style="background:#0a0a0a; padding:1rem; border-radius:4px; margin-bottom:1.5rem;">
        <div style="display:flex; justify-between; font-weight:800; font-size:1.1rem; color:var(--primary-color);">
          <span>Total Amount Payable:</span>
          <span>$${grandTotal.toFixed(2)}</span>
        </div>
      </div>
      <button type="submit" class="btn btn-primary" style="width:100%;">
        CONFIRM ORDER & PAY NOW
      </button>
    </form>
  `;

  document.getElementById('drawer-backdrop').classList.add('active');
  modal.classList.add('active');
}

function processOrder(e, amount) {
  e.preventDefault();
  const modalBody = document.getElementById('modal-body');
  const orderId = 'CYB-' + Math.floor(100000 + Math.random() * 900000);

  modalBody.innerHTML = `
    <div class="invoice-card">
      <div class="invoice-icon"><i class="fas fa-check-circle"></i></div>
      <h2 style="color:var(--primary-color);">ORDER CONFIRMED!</h2>
      <p style="color:var(--text-secondary); margin: 0.5rem 0;">Thank you for your order.</p>
      <div style="background:#141414; padding:1rem; margin:1rem 0; border-radius:4px; font-family:monospace;">
        <div>Order ID: <strong style="color:var(--primary-color);">${orderId}</strong></div>
        <div>Amount Paid: <strong>$${amount.toFixed(2)}</strong></div>
        <div>Status: <span style="color:#00ff41;">Processing Express Shipping</span></div>
      </div>
      <button class="btn btn-primary" onclick="cart=[]; saveCart(); updateCartUI(); closeModal(); showToast('Order completed!');">
        BACK TO STORE
      </button>
    </div>
  `;
}

/* Toast System */
function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast-msg';
  toast.innerHTML = message;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

/* 8. User Login & Subscription Tier System */
function checkUserSession() {
  const loginOverlay = document.getElementById('login-overlay');
  if (!currentUser) {
    if (loginOverlay) loginOverlay.classList.add('active');
  } else {
    if (loginOverlay) loginOverlay.classList.remove('active');
    updateUserNavbarUI();
  }
}

function loginAs(role, username) {
  const finalUsername = username || (role === 'subscriber' ? 'VIP CyberTrader' : 'Free Explorer');
  currentUser = {
    username: finalUsername,
    role: role,
    loggedInAt: Date.now()
  };
  localStorage.setItem('cyber_user', JSON.stringify(currentUser));
  
  const loginOverlay = document.getElementById('login-overlay');
  if (loginOverlay) loginOverlay.classList.remove('active');
  
  updateUserNavbarUI();
  
  if (role === 'subscriber') {
    showToast(`⚡ Logged in as SUBSCRIBER (${finalUsername})! Buy & Sell enabled!`);
  } else {
    showToast(`🛒 Logged in as FREE USER (${finalUsername})! Buy mode active.`);
  }
}

function handleCustomLoginForm(e) {
  e.preventDefault();
  const nameInput = document.getElementById('custom-username-input');
  const roleSelect = document.getElementById('custom-role-select');
  if (nameInput && roleSelect) {
    loginAs(roleSelect.value, nameInput.value.trim());
  }
}

function logoutUser() {
  currentUser = null;
  localStorage.removeItem('cyber_user');
  updateUserNavbarUI();
  const loginOverlay = document.getElementById('login-overlay');
  if (loginOverlay) loginOverlay.classList.add('active');
  showToast('Logged out of Cyberware Terminal.');
}

function updateUserNavbarUI() {
  const badge = document.getElementById('user-tier-badge');
  const nameDisplay = document.getElementById('user-name-display');
  const sellBtn = document.getElementById('nav-sell-btn');

  if (!currentUser) {
    if (badge) {
      badge.textContent = 'NOT LOGGED IN';
      badge.className = 'tier-badge free-badge';
    }
    if (nameDisplay) nameDisplay.textContent = 'Guest';
    return;
  }

  if (nameDisplay) nameDisplay.textContent = currentUser.username;

  if (currentUser.role === 'subscriber') {
    if (badge) {
      badge.innerHTML = '<i class="fas fa-crown"></i> SUBSCRIBER ⚡';
      badge.className = 'tier-badge sub-badge';
    }
    if (sellBtn) {
      sellBtn.classList.add('subscriber-active');
      sellBtn.innerHTML = '<i class="fas fa-plus-circle"></i> SELL ITEM';
    }
  } else {
    if (badge) {
      badge.innerHTML = '<i class="fas fa-user"></i> FREE BUYER';
      badge.className = 'tier-badge free-badge';
    }
    if (sellBtn) {
      sellBtn.classList.remove('subscriber-active');
      sellBtn.innerHTML = '<i class="fas fa-lock"></i> SELL (SUBSCRIBER ONLY)';
    }
  }
}

/* 9. Selling & Role Permission Handlers */
function handleSellClick() {
  if (!currentUser) {
    checkUserSession();
    return;
  }

  if (currentUser.role === 'subscriber') {
    openSellModal();
  } else {
    openUpgradeModal();
  }
}

function openSellModal() {
  const modal = document.getElementById('modal-window');
  const modalBody = document.getElementById('modal-body');

  modalBody.innerHTML = `
    <div class="sell-modal-container">
      <div class="modal-header-tag"><i class="fas fa-crown" style="color:var(--subscriber-gold);"></i> SUBSCRIBER SELLER MARKETPLACE PORTAL</div>
      <h2 style="color:var(--primary-color); margin: 0.3rem 0 1rem 0;">LIST NEW CYBERWARE ITEM</h2>
      <p style="color:var(--text-secondary); font-size:0.85rem; margin-bottom:1.2rem;">Post your hardware item to the public storefront as <strong>${currentUser.username}</strong>.</p>
      
      <form id="sell-item-form" onsubmit="processNewSale(event)">
        <div class="form-group">
          <label>Product Name</label>
          <input type="text" id="sell-name" class="form-control" required placeholder="e.g. Quantum Plasma Pistol V2">
        </div>

        <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
          <div class="form-group">
            <label>Category</label>
            <select id="sell-category" class="form-control" required>
              <option value="cybernetics">Cybernetics</option>
              <option value="wearables">Wearables & HUD</option>
              <option value="gaming">Gaming Gear</option>
              <option value="quantum">Quantum Tech</option>
            </select>
          </div>
          <div class="form-group">
            <label>Selling Price ($)</label>
            <input type="number" id="sell-price" class="form-control" required min="1" placeholder="e.g. 599">
          </div>
        </div>

        <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
          <div class="form-group">
            <label>Original Price ($ optional)</label>
            <input type="number" id="sell-original-price" class="form-control" placeholder="e.g. 799">
          </div>
          <div class="form-group">
            <label>Image URL</label>
            <input type="url" id="sell-image" class="form-control" placeholder="https://images.unsplash.com/..." required>
          </div>
        </div>

        <!-- Quick Image Presets -->
        <div class="form-group">
          <label style="font-size:0.8rem; color:var(--text-secondary);">OR Select Quick Preset Image:</label>
          <div class="preset-img-pills">
            <button type="button" class="preset-pill" onclick="selectPresetImage('https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=600&q=80')">⚡ Cyber Chip</button>
            <button type="button" class="preset-pill" onclick="selectPresetImage('https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=600&q=80')">🕶️ HUD Visor</button>
            <button type="button" class="preset-pill" onclick="selectPresetImage('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80')">🥊 Haptic Glove</button>
            <button type="button" class="preset-pill" onclick="selectPresetImage('https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80')">⌨️ Neon Keyboard</button>
            <button type="button" class="preset-pill" onclick="selectPresetImage('https://images.unsplash.com/photo-1629654297299-c8506221ca97?auto=format&fit=crop&w=600&q=80')">💻 CyberDeck</button>
          </div>
        </div>

        <div class="form-group">
          <label>Product Description</label>
          <textarea id="sell-desc" class="form-control" rows="3" required placeholder="Describe features, performance specs, and condition..."></textarea>
        </div>

        <div class="form-group">
          <label>Specs (comma separated)</label>
          <input type="text" id="sell-specs" class="form-control" placeholder="e.g. 8K Micro-OLED, Wireless 2.4GHz, 2 Year Warranty">
        </div>

        <button type="submit" class="btn btn-primary" style="width:100%; font-weight:800; letter-spacing:1px; margin-top:0.5rem;">
          <i class="fas fa-rocket"></i> PUBLISH ITEM TO MARKETPLACE
        </button>
      </form>
    </div>
  `;

  document.getElementById('drawer-backdrop').classList.add('active');
  modal.classList.add('active');
}

function selectPresetImage(url) {
  const input = document.getElementById('sell-image');
  if (input) input.value = url;
}

function processNewSale(e) {
  e.preventDefault();
  const name = document.getElementById('sell-name').value.trim();
  const category = document.getElementById('sell-category').value;
  const price = parseFloat(document.getElementById('sell-price').value);
  const origPriceVal = document.getElementById('sell-original-price').value;
  const originalPrice = origPriceVal ? parseFloat(origPriceVal) : null;
  const image = document.getElementById('sell-image').value.trim();
  const description = document.getElementById('sell-desc').value.trim();
  const specsRaw = document.getElementById('sell-specs').value.trim();
  const specs = specsRaw ? specsRaw.split(',').map(s => s.trim()) : ["Condition: Mint / Brand New", "Seller Verified"];

  const newProduct = {
    id: Date.now(),
    name: name,
    category: category,
    price: price,
    originalPrice: originalPrice,
    rating: 5.0,
    reviews: 1,
    badge: "SUBSCRIBER SELLER",
    seller: `${currentUser.username} (Subscriber)`,
    image: image || "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=600&q=80",
    description: description,
    specs: specs
  };

  productsData.unshift(newProduct);

  // Save in custom products storage
  try {
    const savedCustom = JSON.parse(localStorage.getItem('cyber_custom_products')) || [];
    savedCustom.unshift(newProduct);
    localStorage.setItem('cyber_custom_products', JSON.stringify(savedCustom));
  } catch (err) {
    console.error("Storage error:", err);
  }

  renderProducts();
  closeModal();
  showToast(`🚀 Item "${name}" published for sale by ${currentUser.username}!`);
}

function openUpgradeModal() {
  const modal = document.getElementById('modal-window');
  const modalBody = document.getElementById('modal-body');

  modalBody.innerHTML = `
    <div class="upgrade-modal-container" style="text-align:center; padding: 1rem;">
      <div style="font-size:3.5rem; color:var(--subscriber-gold); margin-bottom: 0.5rem; animation: pulse 2s infinite;">
        <i class="fas fa-crown"></i>
      </div>
      <h2 style="color:var(--subscriber-gold); font-size:1.8rem;">SUBSCRIBER FEATURE ONLY</h2>
      <p style="color:var(--text-secondary); margin: 0.8rem 0 1.5rem 0;">
        You are currently logged in as a <strong>FREE USER</strong>. Free users can only <strong>BUY</strong> items.
      </p>

      <div class="upgrade-comparison-box">
        <div class="comp-col">
          <h4>FREE USER</h4>
          <ul>
            <li><i class="fas fa-check" style="color:var(--primary-color);"></i> Buy Products</li>
            <li><i class="fas fa-check" style="color:var(--primary-color);"></i> Shopping Cart & Wishlist</li>
            <li><i class="fas fa-times" style="color:#ff4444;"></i> List Items for Sale</li>
          </ul>
        </div>
        <div class="comp-col sub-comp">
          <h4 style="color:var(--subscriber-gold);">SUBSCRIBER USER ⚡</h4>
          <ul>
            <li><i class="fas fa-check" style="color:var(--subscriber-gold);"></i> Buy Products</li>
            <li><i class="fas fa-bolt" style="color:var(--subscriber-gold);"></i> <strong>SELL & LIST PRODUCTS</strong></li>
            <li><i class="fas fa-crown" style="color:var(--subscriber-gold);"></i> VIP Golden Seller Badge</li>
          </ul>
        </div>
      </div>

      <div style="margin-top:1.8rem; display:flex; flex-direction:column; gap:0.8rem;">
        <button class="btn btn-primary sub-btn-action" style="padding:1rem; font-size:1rem; font-weight:800;" onclick="upgradeToSubscriberNow()">
          <i class="fas fa-bolt"></i> UPGRADE TO SUBSCRIBER NOW (INSTANT FREE UPGRADE)
        </button>
        <button class="btn btn-secondary" onclick="closeModal()">
          CONTINUE AS FREE USER (BUY ONLY)
        </button>
      </div>
    </div>
  `;

  document.getElementById('drawer-backdrop').classList.add('active');
  modal.classList.add('active');
}

function upgradeToSubscriberNow() {
  if (!currentUser) {
    loginAs('subscriber', 'VIP CyberTrader');
  } else {
    currentUser.role = 'subscriber';
    localStorage.setItem('cyber_user', JSON.stringify(currentUser));
    updateUserNavbarUI();
  }
  closeModal();
  showToast('👑 Upgraded to SUBSCRIBER USER! You can now Buy AND Sell!');
  setTimeout(() => {
    openSellModal();
  }, 400);
}

function openUserModal() {
  const modal = document.getElementById('modal-window');
  const modalBody = document.getElementById('modal-body');

  modalBody.innerHTML = `
    <div style="text-align:center; padding: 1rem;">
      <h2 style="color:var(--primary-color); margin-bottom:0.5rem;">USER ACCOUNT TERMINAL</h2>
      <p style="color:var(--text-secondary); margin-bottom:1.5rem;">Logged in as: <strong>${currentUser ? currentUser.username : 'Guest'}</strong></p>
      
      <div style="background:#141414; border:1px solid #333; padding:1.2rem; border-radius:6px; margin-bottom:1.5rem; text-align:left;">
        <div style="margin-bottom:0.5rem;">Username: <strong>${currentUser ? currentUser.username : '-'}</strong></div>
        <div style="margin-bottom:0.5rem;">Current Tier: <strong style="color:${currentUser && currentUser.role === 'subscriber' ? 'var(--subscriber-gold)' : 'var(--primary-color)'};">${currentUser ? currentUser.role.toUpperCase() : '-'}</strong></div>
        <div>Privileges: <strong>${currentUser && currentUser.role === 'subscriber' ? 'BUY & SELL PRODUCTS' : 'ONLY BUY PRODUCTS'}</strong></div>
      </div>

      <div style="display:flex; flex-direction:column; gap:0.8rem;">
        ${currentUser && currentUser.role === 'free' ? `
          <button class="btn btn-primary sub-btn-action" onclick="upgradeToSubscriberNow()">
            <i class="fas fa-crown"></i> UPGRADE TO SUBSCRIBER (BUY & SELL)
          </button>
        ` : `
          <button class="btn btn-secondary" onclick="loginAs('free', '${currentUser ? currentUser.username : 'User'}'); closeModal();">
            <i class="fas fa-user"></i> SWITCH TO FREE USER (BUY ONLY)
          </button>
        `}
        <button class="btn btn-secondary" style="border-color:#ff4444; color:#ff4444;" onclick="logoutUser(); closeModal();">
          <i class="fas fa-sign-out-alt"></i> SWITCH USER / LOGOUT
        </button>
      </div>
    </div>
  `;

  document.getElementById('drawer-backdrop').classList.add('active');
  modal.classList.add('active');
}
