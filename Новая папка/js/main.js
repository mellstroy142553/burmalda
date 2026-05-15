// ---------- ТОВАРЫ ----------
const products = [
    { id: 1, name: "Краска Paritet для кухонь и ванн, белый, 10 л", category: "краска", price: 4000, oldPrice: 4888, img: "https://cdn.vseinstrumenti.ru/images/goods/stroitelnye-materialy/otdelochnye-materialy/4994718/560x504/64807284.jpg", discount: false },
    { id: 2, name: "Штукатурка гипсовая Rotband 30кг", category: "цемент", price: 467, oldPrice: 590, img: "https://cdn.lemanapro.ru/lmru/image/upload/c_pad/q_auto/f_auto/w_1000/h_1000/v1602833753/lmcode/4fSoWzub90yCREhp0Q4--Q/10073940.jpg", discount: true },
    { id: 3, name: "Перфоратор BOSCH GBH 2-28", category: "инструмент", price: 25777, oldPrice: 30000, img: "https://cdn.vseinstrumenti.ru/images/goods/stroitelnyj-instrument/perforatory/1712/560x504/52202757.jpg", discount: false },
    { id: 4, name: "Грунтовка Ceresit CT17 10л", category: "цемент", price: 5052, oldPrice: 5680, img: "https://cdn.vseinstrumenti.ru/images/goods/stroitelnye-materialy/otdelochnye-materialy/2392768/560x504/108618818.jpg", discount: false },
    { id: 5, name: "Клей для плитки Litokol K17EVO (25кг)", category: "клей", price: 777, oldPrice: 1650, img: "https://cdn.lemanapro.ru/lmru/image/upload/c_pad/q_auto/f_auto/w_1000/h_1000/v1750949777/lmcode/siN0_kz2NUy2f9-Q-Y-Eyw/10274240.png", discount: true },
    { id: 6, name: "Шуруповерт Makita DDF483", category: "инструмент", price: 6500, oldPrice: 8888, img: "https://cdn.vseinstrumenti.ru/images/goods/stroitelnyj-instrument/shurupoverty/964589/560x504/52439261.jpg", discount: false },
    { id: 7, name: "Ламинат Дуб Фрост 33 класс, 8 мм", category: "пол", price: 898, oldPrice: 1312, img: "https://img.santehnica.ru/files/images/resized/products/9/4/9431310-943131_2.1711527741.900x900.jpg", discount: false },
    { id: 8, name: "Плинтус ПВХ 58 мм", category: "пол", price: 282, oldPrice: 444, img: "https://cdn.vseinstrumenti.ru/images/goods/stroitelnye-materialy/otdelochnye-materialy/3071114/560x504/57684962.jpg", discount: true },
    { id: 9, name: "Набор инструментов 146 пр.", category: "инструмент", price: 399, oldPrice: 567, img: "https://cdn.vseinstrumenti.ru/images/goods/ruchnoj-instrument/nabory-ruchnogo-instrumenta/948989/560x504/178442541.jpg", discount: true }
];

// Состояние сравнения
let compareList = [];
let currentCategory = "all";
let searchQuery = "";

// DOM элементы
const productsContainer = document.getElementById("productsContainer");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const compareCountSpan = document.getElementById("compareCount");
const comparePanelCountSpan = document.getElementById("comparePanelCount");
const compareItemsListDiv = document.getElementById("compareItemsList");
const comparePanel = document.getElementById("comparePanel");
const openComparePanelBtn = document.getElementById("openComparePanelBtn");
const closeComparePanelBtn = document.getElementById("closeComparePanelBtn");
const promoModal = document.getElementById("promoModal");
const promoTriggerBtn = document.getElementById("promoTriggerBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const closeModalBtn2 = document.getElementById("closeModalBtn2");

// ---------- Работа со сравнением ----------
function saveCompareToLocal() {
    localStorage.setItem("compareListBuild", JSON.stringify(compareList));
    updateCompareUI();
}

function loadCompareFromLocal() {
    const stored = localStorage.getItem("compareListBuild");
    if (stored) {
        compareList = JSON.parse(stored);
        compareList = compareList.filter(id => products.some(p => p.id === id));
    } else {
        compareList = [];
    }
    updateCompareUI();
}

function updateCompareUI() {
    compareCountSpan.innerText = compareList.length;
    comparePanelCountSpan.innerText = compareList.length;
    if (compareItemsListDiv) {
        if (compareList.length === 0) {
            compareItemsListDiv.innerHTML = "<span style='padding:12px; color:#5e6f8d;'><i class='fas fa-info-circle'></i> Добавьте товары для сравнения (до 4 шт.)</span>";
        } else {
            compareItemsListDiv.innerHTML = compareList.map(id => {
                const prod = products.find(p => p.id === id);
                if (!prod) return '';
                return `
                    <div class="compare-item">
                        <img src="${prod.img}" style="width:48px; height:48px; object-fit:cover; border-radius:14px;" alt="">
                        <div style="flex:1; font-size:0.75rem; font-weight:600; line-height:1.2;">${prod.name}</div>
                        <strong style="color:#2c7a6e;">${prod.price.toLocaleString()}₽</strong>
                        <button class="remove-compare" data-id="${prod.id}"><i class="fas fa-trash-alt"></i></button>
                    </div>
                `;
            }).join('');
            // вешаем обработчики удаления
            document.querySelectorAll('.remove-compare').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = parseInt(btn.dataset.id);
                    compareList = compareList.filter(i => i !== id);
                    saveCompareToLocal();
                    renderProducts();
                    updateCompareUI();
                });
            });
        }
    }
}

function toggleCompare(productId) {
    const exists = compareList.includes(productId);
    if (exists) {
        compareList = compareList.filter(id => id !== productId);
    } else {
        if (compareList.length >= 4) {
            alert("⚠️ Максимум 4 товара для сравнения! Удалите один из текущих.");
            return;
        }
        compareList.push(productId);
    }
    saveCompareToLocal();
    renderProducts();
    updateCompareUI();
}

// ---------- Рендер товаров ----------
function renderProducts() {
    let filtered = [...products];
    
    // фильтрация по категории + акции
    if (currentCategory === "акции") {
        filtered = filtered.filter(p => p.discount === true);
    } else if (currentCategory !== "all") {
        if (currentCategory === "цемент") filtered = filtered.filter(p => p.category === "цемент");
        else if (currentCategory === "краска") filtered = filtered.filter(p => p.category === "краска");
        else if (currentCategory === "клей") filtered = filtered.filter(p => p.category === "клей");
        else if (currentCategory === "пол") filtered = filtered.filter(p => p.category === "пол");
        else if (currentCategory === "инструмент") filtered = filtered.filter(p => p.category === "инструмент");
    }
    
    // поиск
    if (searchQuery.trim() !== "") {
        const q = searchQuery.trim().toLowerCase();
        filtered = filtered.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
    }

    if (filtered.length === 0) {
        productsContainer.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:70px; background:white; border-radius:32px;">🔨 Ничего не найдено, измените запрос или категорию</div>`;
        return;
    }

    productsContainer.innerHTML = filtered.map(product => {
        const isInCompare = compareList.includes(product.id);
        let categoryDisplay = "";
        if (product.category === "цемент") categoryDisplay = "Цемент/смеси";
        else if (product.category === "краска") categoryDisplay = "Краска";
        else if (product.category === "клей") categoryDisplay = "Клей/герметики";
        else if (product.category === "пол") categoryDisplay = "Пол";
        else if (product.category === "инструмент") categoryDisplay = "Инструмент";
        else categoryDisplay = "Отделочные";

        let discountHtml = "";
        if (product.discount && product.oldPrice) {
            discountHtml = `<span class="discount-badge">🔥 -${Math.round((1 - product.price/product.oldPrice)*100)}%</span>`;
        } else if (product.discount) {
            discountHtml = `<span class="discount-badge">🔥 Акция</span>`;
        }

        return `
            <div class="product-card" data-id="${product.id}">
                <div class="product-img">
                    <img src="${product.img}" alt="${product.name}" loading="lazy" onerror="this.src='https://placehold.co/400x300?text=Стройка'">
                </div>
                <div class="product-info">
                    <div class="product-category">${categoryDisplay}</div>
                    <div class="product-title">${product.name}</div>
                    <div class="price">
                        ${product.price.toLocaleString()} ₽
                        ${product.oldPrice ? `<span class="old-price">${product.oldPrice.toLocaleString()} ₽</span>` : ''}
                        ${discountHtml}
                    </div>
                    <div class="actions">
                        <button class="btn-compare ${isInCompare ? 'active' : ''}" data-id="${product.id}">${isInCompare ? '✓ В сравнении' : '📊 Сравнить'}</button>
                        <button class="btn-buy" data-name="${product.name.replace(/'/g, "\\'")}" data-price="${product.price}">🛒 Купить</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    // вешаем события на кнопки сравнения
    document.querySelectorAll('.btn-compare').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(btn.dataset.id);
            toggleCompare(id);
        });
    });
    
    // кнопки купить
    document.querySelectorAll('.btn-buy').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const name = btn.dataset.name;
            const price = btn.dataset.price;
            alert(`✅ "${name}" Поздравляем с успешной покупкой!\n💰 Сумма: ${Number(price).toLocaleString()} ₽\n🚚 Быстрая доставка по всему городу!`);
        });
    });
}

// Поиск
function performSearch() {
    searchQuery = searchInput.value;
    renderProducts();
}

// Обработчики категорий
const categoryBtns = document.querySelectorAll('.category-btn');
categoryBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        categoryBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentCategory = btn.dataset.cat;
        renderProducts();
    });
});

// Панель сравнения
openComparePanelBtn.addEventListener('click', () => {
    comparePanel.classList.add('open');
});
closeComparePanelBtn.addEventListener('click', () => comparePanel.classList.remove('open'));

// Модалка акций
function closeModalFunc() { promoModal.style.display = 'none'; }
promoTriggerBtn.addEventListener('click', () => promoModal.style.display = 'flex');
if (closeModalBtn) closeModalBtn.addEventListener('click', closeModalFunc);
if (closeModalBtn2) closeModalBtn2.addEventListener('click', closeModalFunc);
window.addEventListener('click', (e) => { if (e.target === promoModal) closeModalFunc(); });

// Баннер + акции
const promoBannerDiv = document.getElementById("promoBanner");
if (promoBannerDiv) {
    promoBannerDiv.addEventListener('click', () => {
        const actionTab = Array.from(categoryBtns).find(btn => btn.dataset.cat === "акции");
        if (actionTab) actionTab.click();
        promoModal.style.display = 'flex';
    });
}

searchBtn.addEventListener('click', performSearch);
searchInput.addEventListener('keyup', (e) => { if (e.key === 'Enter') performSearch(); });

// Инициализация
loadCompareFromLocal();
renderProducts();