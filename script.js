// 1. Global State
let cart = [];
try {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) cart = JSON.parse(savedCart);
} catch (e) {
    cart = [];
}

// 2. Menu Data
const menuData = {
    crepe: [
        { name: "كريب سوسيس", price: 70, desc: "سوسيس بلدي مع الخضروات والجبن" },
        { name: "كريب برجر", price: 70, desc: "لحم برجر مشوي مع الصوصات" },
        { name: "كريب كفتة", price: 70, desc: "كفتة بلدي مشوية على الجريل" },
        { name: "كريب بانيه", price: 60, desc: "دجاج بانيه مقرمش" },
        { name: "كريب زنجر", price: 75, desc: "دجاج زنجر حار ومقرمش" },
        { name: "كريب ستربس", price: 75, desc: "قطع استربس دجاج فاخرة" },
        { name: "كريب كوردون بلو", price: 75, desc: "دجاج محشو بالجبن واللانشون" },
        { name: "كريب شيش طاووق", price: 80, desc: "شيش طاووق متبل بخلطة كريبياطا" },
        { name: "كريب شاورما فراخ", price: 80, desc: "شاورما فراخ سوري" },
        { name: "كريب فاهيتا", price: 80, desc: "دجاج فاهيتا مع الفلفل والألوان" }
    ],
    pizza: [
        { name: "بيتزا مارجريتا", price: 80, desc: "صلصة طماطم وجبنة موتزاريلا" },
        { name: "بيتزا خضروات", price: 80, desc: "فلفل، طماطم، زيتون، مشروم" },
        { name: "بيتزا مشروم", price: 85, desc: "مشروم طازج مع الجبن" },
        { name: "بيتزا مكس جبن", price: 120, desc: "تشكيلة من أفخر أنواع الأجبان" },
        { name: "بيتزا فراخ", price: 100, desc: "قطع دجاج متبلة" },
        { name: "بيتزا شيش", price: 100, desc: "شيش طاووق على البيتزا" },
        { name: "بيتزا باربيكيو", price: 100, desc: "دجاج مع صوص الباربيكيو المميز" }
    ],
    burgers: [
        { name: "برجر فراخ", price: 90, desc: "ساندوتش برجر دجاج مع البطاطس" },
        { name: "كريبياطا برجر", price: 125, desc: "البرجر الخاص بنا مع إضافات مميزة" },
        { name: "وجبة عربي شاورما", price: 110, desc: "شاورما فراخ مع الثومية والبطاطس" },
        { name: "ساندوتش زنجر", price: 70, desc: "دجاج زنجر حار في خبز كايزر" },
        { name: "مكرونة نجرسكو", price: 70, desc: "مكرونة بالبشاميل والدجاج" }
    ],
    waffles: [
        { name: "وافل نوتيلا", price: 35, desc: "وافل ساخن مع شوكولاتة نوتيلا" },
        { name: "وافل نوتيلا فواكه", price: 45, desc: "نوتيلا مع قطع الفواكه الطازجة" },
        { name: "طاجن نوتيلا", price: 45, desc: "طاجن ساخن غارق في الشوكولاتة" },
        { name: "كريب شوكولاتة", price: 40, desc: "كريب حلو بالنوتيلا" }
    ]
};

// 3. Cart Toggle
window.toggleCart = function () {
    const modal = document.getElementById('cart-modal');
    if (modal) modal.classList.toggle('active');
};

// 4. Add to Cart
window.addToCart = function (btn, name, price) {
    const existing = cart.find(i => i.name === name);
    if (existing) {
        existing.qty++;
    } else {
        cart.push({ name, price: Number(price), qty: 1 });
    }
    saveCart();
    updateCartUI();

    if (btn) {
        const orig = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-check"></i> تم الإضافة!';
        btn.style.background = '#2ecc71';
        setTimeout(() => {
            btn.innerHTML = orig;
            btn.style.background = '';
        }, 1500);
    }
};

// 5. Update Quantity
window.updateQty = function (index, delta) {
    if (!cart[index]) return;
    cart[index].qty += delta;
    if (cart[index].qty <= 0) cart.splice(index, 1);
    saveCart();
    updateCartUI();
};

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartUI() {
    const cartCount = document.getElementById('cart-count');
    const itemsContainer = document.getElementById('cart-items-container');
    const cartFooter = document.getElementById('cart-footer');
    const totalPriceEl = document.getElementById('cart-total-price');

    if (!cartCount || !itemsContainer) return;

    const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);
    cartCount.innerText = totalItems;

    if (cart.length === 0) {
        itemsContainer.innerHTML = `
            <div class="empty-cart-msg">
                <i class="fas fa-shopping-basket"></i>
                <p>سلتك فارغة! ابدأ بإضافة بعض الأكلات الشهية.</p>
            </div>`;
        if (cartFooter) cartFooter.style.display = 'none';
    } else {
        if (cartFooter) cartFooter.style.display = 'block';
        itemsContainer.innerHTML = '';
        let total = 0;

        cart.forEach((item, index) => {
            total += item.price * item.qty;
            const el = document.createElement('div');
            el.className = 'cart-item';
            el.innerHTML = `
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>${item.price} ج.م</p>
                </div>
                <div class="cart-item-controls">
                    <button class="qty-btn" onclick="updateQty(${index}, -1)">-</button>
                    <span>${item.qty}</span>
                    <button class="qty-btn" onclick="updateQty(${index}, 1)">+</button>
                </div>
            `;
            itemsContainer.appendChild(el);
        });

        if (totalPriceEl) totalPriceEl.innerText = total;
    }
}

// 6. Checkout
window.handleCheckout = function (event) {
    event.preventDefault();

    const nameEl = document.getElementById('customer-name');
    const phoneEl = document.getElementById('customer-phone');
    const addressEl = document.getElementById('customer-address');
    if (!nameEl || !phoneEl || !addressEl) return;

    const name = nameEl.value.trim();
    const phone = phoneEl.value.trim();
    const address = addressEl.value.trim();

    if (!name || !phone || !address) {
        alert('يرجى ملء جميع البيانات');
        return;
    }

    let total = 0;
    cart.forEach(i => total += i.price * i.qty);

    const orderObj = {
        id: Date.now(),
        customer: { name, phone, address },
        items: [...cart],
        total,
        date: new Date().toLocaleString('ar-EG')
    };

    const submitBtn = event.target.querySelector('button[type="submit"]');
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الإرسال...';
    }

    fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderObj)
    })
        .then(res => res.json())
        .then(data => {
            cart = [];
            saveCart();
            updateCartUI();
            toggleCart();

            // Reset form
            if (nameEl) nameEl.value = '';
            if (phoneEl) phoneEl.value = '';
            if (addressEl) addressEl.value = '';

            showSuccessModal(data.id || orderObj.id);
        })
        .catch(() => {
            alert('❌ حدث خطأ أثناء الإرسال. تأكد من اتصالك وحاول مرة أخرى.');
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = 'إرسال الطلب للمطعم <i class="fas fa-paper-plane"></i>';
            }
        });
};

// 7. Success Modal after order
function showSuccessModal(orderId) {
    const trackingNum = String(orderId).slice(-6);
    const trackLink = `track.html?id=${orderId}`;

    const overlay = document.createElement('div');
    overlay.id = 'success-overlay';
    overlay.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0,0,0,0.92); backdrop-filter: blur(10px);
        z-index: 9999; display: flex; align-items: center; justify-content: center;
        padding: 20px; animation: fadeIn 0.3s ease;
    `;

    overlay.innerHTML = `
        <div style="
            background: #121212; border-radius: 28px; padding: 40px 35px;
            max-width: 420px; width: 100%; text-align: center;
            border: 1px solid rgba(255,255,255,0.08);
            box-shadow: 0 30px 60px rgba(0,0,0,0.6);
            animation: slideUp 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        ">
            <div style="font-size: 3.5rem; margin-bottom: 10px;">🎉</div>
            <h2 style="color: #2ecc71; font-size: 1.5rem; margin-bottom: 8px;">تم استلام طلبك!</h2>
            <p style="color: #aaa; margin-bottom: 25px; font-size: 0.95rem;">المطعم سيقوم بمراجعته والموافقة عليه قريباً</p>

            <div style="
                background: rgba(255,204,0,0.06); border: 2px dashed rgba(255,204,0,0.4);
                border-radius: 18px; padding: 20px; margin-bottom: 25px;
            ">
                <p style="color: #888; font-size: 0.8rem; margin-bottom: 8px;">رقم تتبع طلبك</p>
                <div style="
                    font-size: 2.2rem; font-weight: 900; color: #ffcc00;
                    letter-spacing: 6px; font-family: monospace;
                ">${trackingNum}</div>
                <p style="color: #666; font-size: 0.75rem; margin-top: 8px;">احتفظ بهذا الرقم لتتبع طلبك</p>
            </div>

            <a href="${trackLink}" style="
                display: block; background: linear-gradient(135deg, #ff4d4d, #c0392b);
                color: white; padding: 15px; border-radius: 14px; text-decoration: none;
                font-weight: 900; font-size: 1rem; margin-bottom: 12px;
                transition: transform 0.2s;
            " onmouseover="this.style.transform='scale(1.02)'" onmouseout="this.style.transform='scale(1)'">
                <i class="fas fa-location-arrow"></i> تتبع طلبي الآن
            </a>

            <button onclick="document.getElementById('success-overlay').remove()" style="
                background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1);
                color: #888; padding: 12px; border-radius: 14px; width: 100%;
                cursor: pointer; font-family: 'Cairo', sans-serif; font-size: 0.9rem;
                transition: background 0.2s;
            " onmouseover="this.style.background='rgba(255,255,255,0.1)'" onmouseout="this.style.background='rgba(255,255,255,0.06)'">
                متشكرين! هرجع للقائمة
            </button>
        </div>
        <style>
            @keyframes slideUp {
                from { opacity: 0; transform: translateY(40px) scale(0.95); }
                to { opacity: 1; transform: translateY(0) scale(1); }
            }
        </style>
    `;

    document.body.appendChild(overlay);
}

// 8. Init on DOM ready
document.addEventListener('DOMContentLoaded', () => {
    const menuGrid = document.getElementById('menu-grid');
    const tabBtns = document.querySelectorAll('.tab-btn');

    window.renderMenu = function (category) {
        if (!menuGrid) return;
        menuGrid.style.opacity = '0';
        setTimeout(() => {
            menuGrid.innerHTML = '';
            if (!menuData[category]) return;
            menuData[category].forEach((item, index) => {
                const card = document.createElement('div');
                card.className = 'menu-card';
                card.style.animationDelay = `${index * 0.07}s`;
                card.innerHTML = `
                    <div class="card-header">
                        <h3>${item.name}</h3>
                        <i class="fas fa-utensils"></i>
                    </div>
                    <p>${item.desc}</p>
                    <div class="price">
                        <span>${item.price} ج.م</span>
                        <button onclick="addToCart(this, '${item.name}', ${item.price})" class="add-to-cart" style="border:none; cursor:pointer;">
                            <i class="fas fa-cart-plus"></i> أضف للسلة
                        </button>
                    </div>
                `;
                menuGrid.appendChild(card);
            });
            menuGrid.style.opacity = '1';
        }, 250);
    };

    // Scroll reveal
    const observer = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
    }, { threshold: 0.1 });
    document.querySelectorAll('section').forEach(s => {
        s.classList.add('reveal');
        observer.observe(s);
    });

    // Tab switching
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderMenu(btn.dataset.category);
        });
    });

    // Mobile menu
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            const isOpen = navLinks.style.display === 'flex';
            navLinks.style.display = isOpen ? 'none' : 'flex';
            if (!isOpen) {
                Object.assign(navLinks.style, {
                    flexDirection: 'column', position: 'absolute',
                    top: '80px', left: '0', width: '100%',
                    background: 'var(--dark)', padding: '20px'
                });
            }
        });
    }

    renderMenu('crepe');
    updateCartUI();
});
