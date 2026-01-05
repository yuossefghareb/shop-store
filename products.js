const API_BASE = 'https://dummyjson.com/products';

// DOM Elements
const aiPicksGrid = document.getElementById('ai-picks-grid');
const trendingGrid = document.getElementById('trending-grid');
const productGrid = document.getElementById('product-grid');
const cartCountElement = document.getElementById('cart-count');
const categoryFilters = document.getElementById('category-filters');

const categories = [
    'smartphones', 'laptops', 'fragrances', 'skincare',
    'groceries', 'home-decoration'
];
let currentCategory = 'all';

// Initialize
async function init() {
    updateCartCount();

    if (aiPicksGrid || trendingGrid) {
        await initHome();
    }

    if (productGrid) {
        await initProductsPage();
    }
}

async function fetchAllProducts() {
    try {
        const response = await fetch(`${API_BASE}?limit=100`);
        const data = await response.json();
        return data.products;
    } catch (error) {
        console.error('API Error:', error);
        return [];
    }
}

// --- Home Page Logic ---
async function initHome() {
    const products = await fetchAllProducts();
    if (products.length > 0) {
        const shuffled = [...products].sort(() => 0.5 - Math.random());
        renderSmartGrid(shuffled.slice(0, 4), aiPicksGrid);

        const trending = products.filter(p => p.rating >= 4.6).slice(0, 8);
        renderSmartGrid(trending, trendingGrid);
    }
}

// --- Products Page Logic ---
async function initProductsPage() {
    renderCategoryButtons();
    await fetchAndRenderProducts();
}

function renderCategoryButtons() {
    if (!categoryFilters) return;

    categoryFilters.className = 'categories-scroll'; // Ensure using new CSS class
    categoryFilters.innerHTML = '';

    // All Button
    const allBtn = document.createElement('button');
    allBtn.className = `category-pill ${currentCategory === 'all' ? 'active' : ''}`;
    allBtn.textContent = 'All Items';
    allBtn.onclick = () => handleFilterClick('all');
    categoryFilters.appendChild(allBtn);

    categories.forEach(cat => {
        const btn = document.createElement('button');
        btn.className = `category-pill ${currentCategory === cat ? 'active' : ''}`;
        btn.textContent = cat.replace('-', ' ');
        btn.style.textTransform = 'capitalize';
        btn.onclick = () => handleFilterClick(cat);
        categoryFilters.appendChild(btn);
    });
}

async function handleFilterClick(category) {
    currentCategory = category;
    renderCategoryButtons(); // Re-render to update active state
    await fetchAndRenderProducts();
}

async function fetchAndRenderProducts() {
    productGrid.innerHTML = '<div class="loading">Loading...</div>';

    let url = `${API_BASE}?limit=100`;
    if (currentCategory !== 'all') {
        url = `${API_BASE}/category/${currentCategory}`;
    }

    try {
        const response = await fetch(url);
        const data = await response.json();
        renderSmartGrid(data.products, productGrid);
    } catch (e) {
        productGrid.innerHTML = '<div class="error">Failed to load content</div>';
    }
}

function renderSmartGrid(products, container) {
    if (!container) return;
    container.innerHTML = '';

    if (products.length === 0) {
        container.innerHTML = '<div class="no-results">No products found.</div>';
        return;
    }

    products.forEach(product => {
        const card = createProductCard(product);
        container.appendChild(card);
    });
}

// --- Shared: Card Creator (Matches new CSS) ---
function createProductCard(product) {
    const div = document.createElement('div');
    div.className = 'product-card';

    div.innerHTML = `
        <div class="product-image">
            <img src="${product.thumbnail}" alt="${product.title}" loading="lazy">
        </div>
        <div class="product-info">
            <h3>${product.title}</h3>
            <p>${product.description.substring(0, 50)}...</p>
        </div>
        <div class="price-row">
            <span class="price">$${product.price}</span>
            <button class="add-btn" title="Add to Cart" onclick="addToCart(${product.id}, '${product.title.replace(/'/g, "\\'")}', ${product.price}, '${product.thumbnail}')">
                +
            </button>
        </div>
    `;
    return div;
}

// --- Cart Logic ---
function addToCart(id, title, price, thumbnail) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];

    const existingItem = cart.find(item => item.id === id);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ id, title, price, thumbnail, quantity: 1 });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();

    // Optional: Visual Feedback
    alert(`${title} added to cart!`);
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const count = cart.reduce((acc, item) => acc + item.quantity, 0);
    if (cartCountElement) {
        cartCountElement.textContent = count > 0 ? `(${count})` : '';
    }
}

// Run
init();
