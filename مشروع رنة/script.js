import { auth, db } from './firebase-config.js';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from 'https://www.gstatic.com/firebasejs/10.11.0/firebase-auth.js';
import {
  ref,
  set,
  update,
  get,
  onValue
} from 'https://www.gstatic.com/firebasejs/10.11.0/firebase-database.js';

function showMessage(elementId, text, type = 'error', duration = 4000) {
  const messageBox = document.getElementById(elementId);
  if (!messageBox) return;
  messageBox.innerText = text;
  messageBox.className = '';
  messageBox.classList.add(type === 'success' ? 'msg-success' : 'msg-error');
  messageBox.style.display = 'block';

  clearTimeout(messageBox.hideTimeout);
  messageBox.hideTimeout = setTimeout(() => {
    messageBox.style.display = 'none';
  }, duration);
}

function parseFirebaseError(error) {
  if (!error || !error.code) return 'حدث خطأ غير متوقع. الرجاء المحاولة مرة أخرى.';
  const code = error.code.toLowerCase();
  if (code.includes('auth/email-already-in-use')) return 'هذا البريد مسجل بالفعل. الرجاء تسجيل الدخول.';
  if (code.includes('auth/invalid-email')) return 'البريد الإلكتروني غير صالح.';
  if (code.includes('auth/user-not-found')) return 'لم يتم العثور على حساب بهذا البريد.';
  if (code.includes('auth/wrong-password')) return 'كلمة المرور غير صحيحة.';
  if (code.includes('auth/weak-password')) return 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.';
  if (code.includes('auth/too-many-requests')) return 'محاولات متعددة خاطئة. الرجاء المحاولة لاحقاً.';
  return error.message || 'حدث خطأ أثناء الاتصال بخدمة Firebase.';
}

function updateAuthUI(user) {
  const loginText = document.querySelector('.login-text');
  if (loginText) {
    loginText.innerText = user ? `مرحبًا ${user.email.split('@')[0]}` : 'تسجيل الدخول';
  }

  const userMenu = document.querySelector('.user-sub-drop ul');
  if (userMenu) {
    let logoutItem = document.getElementById('logoutLink');
    if (user) {
      if (!logoutItem) {
        const logOutLi = document.createElement('li');
        logOutLi.innerHTML = '<a href="javascript:void(0)" id="logoutLink">تسجيل خروج</a>';
        userMenu.appendChild(logOutLi);
        logoutItem = document.getElementById('logoutLink');
      }
      logoutItem.addEventListener('click', handleLogout);
    } else if (logoutItem) {
      logoutItem.remove();
    }
  }
}

async function handleLogin(event) {
  event.preventDefault();
  const loginBtn = document.getElementById('loginBtn');
  const email = document.getElementById('userEmail').value.trim();
  const pass = document.getElementById('userPass').value.trim();

  if (!email || !pass) {
    showMessage('messageBox', 'يرجى ملء جميع الحقول أولًا.', 'error');
    return;
  }

  loginBtn.innerText = 'جاري التحقق...';
  loginBtn.disabled = true;

  try {
    await signInWithEmailAndPassword(auth, email, pass);
    showMessage('messageBox', 'تم تسجيل الدخول بنجاح! جاري التحويل...', 'success');
    setTimeout(() => {
      window.location.href = 'landing.html';
    }, 1000);
  } catch (error) {
    showMessage('messageBox', parseFirebaseError(error), 'error');
  } finally {
    loginBtn.innerText = 'دخول';
    loginBtn.disabled = false;
  }
}

async function handleRegister(event) {
  event.preventDefault();
  const registerBtn = document.getElementById('registerBtn');
  const email = document.getElementById('registerEmail').value.trim();
  const pass = document.getElementById('registerPass').value.trim();
  const city = document.getElementById('citySelect').value;
  const branch = document.getElementById('branchSelect').value;

  if (!email || !pass || !city || !branch) {
    showMessage('messageBox', 'يرجى ملء جميع الحقول واختيار المدينة والفرع.', 'error');
    return;
  }

  registerBtn.innerText = 'جاري التسجيل...';
  registerBtn.disabled = true;

  try {
    const credentials = await createUserWithEmailAndPassword(auth, email, pass);
    const user = credentials.user;
    await set(ref(db, `users/${user.uid}`), {
      email,
      city,
      branch,
      createdAt: Date.now(),
      role: 'customer'
    });
    showMessage('messageBox', 'تم إنشاء الحساب بنجاح! جاري التحويل...', 'success');
    setTimeout(() => {
      window.location.href = 'landing.html';
    }, 1000);
  } catch (error) {
    showMessage('messageBox', parseFirebaseError(error), 'error');
  } finally {
    registerBtn.innerText = 'إنشاء الحساب';
    registerBtn.disabled = false;
  }
}

async function handleLogout() {
  await signOut(auth);
  window.location.href = 'login.html';
}

function initAuthState() {
  onAuthStateChanged(auth, (user) => {
    updateAuthUI(user);
    if (user) {
      listenCartCount(user.uid);
      if (window.location.pathname.endsWith('login.html') || window.location.pathname.endsWith('register.html')) {
        window.location.href = 'landing.html';
      }
    }
  });
}

function listenCartCount(uid) {
  const countEl = document.querySelector('.cart-count');
  if (!countEl) return;
  const cartRef = ref(db, `carts/${uid}`);
  onValue(cartRef, (snapshot) => {
    const count = snapshot.exists() ? Object.keys(snapshot.val()).length : 0;
    countEl.innerText = count;
  });
}

async function seedProducts() {
  const productSeed = {
    iphone_17_pro_max: {
      title: 'آيفون ١٧ برو ماكس',
      description: 'أحدث إصدار من آبل بكاميرا احترافية وشاشة مذهلة.',
      price: 4399,
      image: './img/iphone 17 pro max.webp',
      rating: 5,
      reviews: 180,
      category: 'هواتف ذكية'
    },
    samsung_26_ultra: {
      title: 'سامسونج ٢٦ ألترا',
      description: 'ملك الأندرويد بشاشة مسطحة مذهلة!',
      price: 5099,
      image: './img/samsung 26 ultra.jpg',
      rating: 5,
      reviews: 350,
      category: 'هواتف ذكية'
    },
    huawei_matepad_air: {
      title: 'هواوي مات باد',
      description: 'شاشة PaperMatte مريحة للعين!',
      price: 3999,
      image: './img/huawai MatePad Air PaperMatte.jpg',
      rating: 4,
      reviews: 160,
      category: 'تابلت'
    },
    sony_wh1000xm4: {
      title: 'سماعة سوني XM4',
      description: 'عزل صوتي متفوق وصوت نقي!',
      price: 850,
      image: './img/Sony WH-1000XM4 On-Ear Headphones.jpg',
      rating: 5,
      reviews: 320,
      category: 'إكسسوارات'
    },
    anker_charger: {
      title: 'شاحن أنكر ٣ منافذ',
      description: 'شحن سريع لثلاثة أجهزة!',
      price: 79,
      image: './img/Anker PowerPort III 3-Port Charger.jpg',
      rating: 4,
      reviews: 85,
      category: 'إكسسوارات'
    },
    ipad_pro: {
      title: 'آيباد برو',
      description: 'أقوى تابلت من آبل بمعالج M4!',
      price: 3500,
      image: './img/ipad pro.jpg',
      rating: 5,
      reviews: 165,
      category: 'تابلت'
    }
  };

  await update(ref(db), { products: productSeed });
  renderProducts(productSeed);
}

async function loadProducts() {
  const shopGrid = document.querySelector('.products-grid');
  if (!shopGrid) return;

  const snapshot = await get(ref(db, 'products'));
  if (snapshot.exists()) {
    renderProducts(snapshot.val());
  } else {
    await seedProducts();
  }
}

function renderProducts(products) {
  const shopGrid = document.querySelector('.products-grid');
  if (!shopGrid) return;

  shopGrid.innerHTML = '';
  Object.entries(products).forEach(([id, product]) => {
    const ratingStars = '★★★★★'.slice(0, product.rating || 5);
    const card = document.createElement('article');
    card.className = 'product-card';
    card.dataset.productId = id;
    card.innerHTML = `
      <div class="product-img">
        <img src="${product.image}" alt="${product.title}">
      </div>
      <div class="product-rating">
        <span class="stars">${ratingStars}</span>
        <span class="rating-text">(${product.reviews || 0} تقييم)</span>
      </div>
      <h3>${product.title}</h3>
      <div class="price-box">
        <span class="new-price-orange">${product.price} ريال</span>
      </div>
      <p class="product-desc">${product.description}</p>
      <button class="buy-btn"><i class="fas fa-cart-plus"></i> أضف إلى السلة</button>
    `;
    shopGrid.appendChild(card);
  });
}

async function addToCart(productId) {
  const user = auth.currentUser;
  if (!user) {
    showMessage('messageBox', 'يرجى تسجيل الدخول لإضافة المنتج إلى السلة.', 'error');
    return;
  }

  const productSnapshot = await get(ref(db, `products/${productId}`));
  if (!productSnapshot.exists()) {
    showMessage('messageBox', 'المنتج غير متاح حالياً.', 'error');
    return;
  }

  const product = productSnapshot.val();
  const cartItemRef = ref(db, `carts/${user.uid}/${productId}`);
  const existingItem = await get(cartItemRef);

  if (existingItem.exists()) {
    await update(cartItemRef, {
      quantity: (existingItem.val().quantity || 1) + 1,
      updatedAt: Date.now()
    });
  } else {
    await set(cartItemRef, {
      title: product.title,
      price: product.price,
      image: product.image,
      quantity: 1,
      addedAt: Date.now()
    });
  }

  showMessage('messageBox', 'تمت إضافة المنتج إلى السلة بنجاح.', 'success');
}

function initPage() {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');

  initAuthState();

  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);

    const eyeIcon = document.getElementById('eyeIcon');
    const passInput = document.getElementById('userPass');
    if (eyeIcon && passInput) {
      eyeIcon.addEventListener('click', () => {
        const isPassword = passInput.type === 'password';
        passInput.type = isPassword ? 'text' : 'password';
        eyeIcon.classList.replace(isPassword ? 'fa-eye' : 'fa-eye-slash', isPassword ? 'fa-eye-slash' : 'fa-eye');
      });
    }
  }

  if (registerForm) {
    registerForm.addEventListener('submit', handleRegister);

    const registerEye = document.getElementById('registerEye');
    const passInput = document.getElementById('registerPass');
    if (registerEye && passInput) {
      registerEye.addEventListener('click', () => {
        const isPassword = passInput.type === 'password';
        passInput.type = isPassword ? 'text' : 'password';
        registerEye.classList.replace(isPassword ? 'fa-eye' : 'fa-eye-slash', isPassword ? 'fa-eye-slash' : 'fa-eye');
      });
    }
  }

  const shopGrid = document.querySelector('.products-grid');
  const currentPage = window.location.pathname.split('/').pop();
  const dynamicProductPages = ['shop.html', 'landing.html'];

  if (shopGrid && dynamicProductPages.includes(currentPage)) {
    loadProducts();
    document.addEventListener('click', (event) => {
      const buyButton = event.target.closest('.buy-btn');
      if (!buyButton) return;
      const card = buyButton.closest('.product-card');
      if (!card) return;
      addToCart(card.dataset.productId);
    });
  }
}

initPage();