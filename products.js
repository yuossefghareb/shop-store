
const API_BASE = 'https://dummyjson.com/products';
const productsGrid = document.getElementById('product-grid');
const categoryFilters = document.getElementById('category-filters');
const loadMoreBtn = document.getElementById('load-more');

let currentCategory = 'all';
const limit = 50; 
const categories = [
    'smartphones',
    'laptops',
    'fragrances',
    'skincare',
    'groceries',
    'home-decoration',
    'furniture',
    'tops'
];
// Initialize
function init() {
    renderCategoryButtons();
    fetchProducts();   
}


function renderCategoryButtons() {
   
    categories.forEach(function (cat) {
        const btn = document.createElement('button');
        btn.className = 'filter-btn';
        btn.dataset.category = cat;
        btn.textContent = formatCategoryName(cat);

        btn.addEventListener('click', function () {
            handleFilterClick(cat, btn);
        });

        categoryFilters.appendChild(btn);
    });

    
    const allBtn = document.querySelector('.filter-btn[data-category="all"]');
    if (allBtn) {
        allBtn.addEventListener('click', function () {
            handleFilterClick('all', allBtn);
        });
    }
}


function fetchProducts() {
    productsGrid.innerHTML = ''; 

    let url = API_BASE + '?limit=' + limit;

    
    if (currentCategory !== 'all') {
        url = API_BASE + '/category/' + currentCategory + '?limit=' + limit;
    }

    fetch(url)
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {
            const products = data.products;

            if (products.length === 0) {
                productsGrid.innerHTML = '<div class="no-results">No products found.</div>';
                return;
            }

            renderProducts(products);
        })
        .catch(function (error) {
            console.error('Error fetching products:', error);
            productsGrid.innerHTML = '<div class="error">Failed to load products.</div>';
        });
}


function renderProducts(products) {
    products.forEach(function (product) {
        const card = document.createElement('div');
        card.className = 'product-card';

        
        let discountBadge = '';
        if (product.discountPercentage) {
            discountBadge = '<span class="badge discount">-' + Math.round(product.discountPercentage) + '%</span>';
        }

        card.innerHTML =
            '<div class="product-image-container">' +
            '<span class="wishlist-icon">♥</span>' +
            '<img src="' + product.thumbnail + '" alt="' + product.title + '" loading="lazy">' +
            discountBadge +
            '</div>' +
            '<div class="product-details">' +
            '<div class="product-meta">' +
            '<span class="product-category">' + product.category + '</span>' +
            '<span class="product-rating">★ ' + product.rating + '</span>' +
            '</div>' +
            '<h3>' + product.title + '</h3>' +
            '<p>' + product.description.substring(0, 60) + '...</p>' +
            '<div class="price-action">' +
            '<div class="price-container">' +
            '<span class="price">$' + product.price + '</span>' +
            '</div>' +
            '<button class="btn-add">Add to Cart</button>' +
            '</div>' +
            '</div>';

        
        const addBtn = card.querySelector('.btn-add');
        addBtn.addEventListener('click', function () {
            addToCart(product);
        });

        productsGrid.appendChild(card);
    });

    
    const loading = productsGrid.querySelector('.loading');
    if (loading) {
        loading.remove();
    }
}


function addToCart(product) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];

    
    const existingProductIndex = cart.findIndex(item => item.id === product.id);

    if (existingProductIndex > -1) {
        
        cart[existingProductIndex].quantity += 1;
    } else {
        
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            thumbnail: product.thumbnail,
            quantity: 1
        });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    alert(product.title + ' added to cart!');
}

function handleFilterClick(category, btnElement) {
    
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(function (btn) {
        btn.classList.remove('active');
    });

    
    btnElement.classList.add('active');

    
    currentCategory = category;
    fetchProducts();
}


function formatCategoryName(str) {
    return str.replace('-', ' ').replace(/\b\w/g, function (c) {
        return c.toUpperCase();
    });
}

// Start
init();
