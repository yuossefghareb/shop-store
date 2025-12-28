document.addEventListener('DOMContentLoaded', function () {
    loadCart();
});

function loadCart() {
    const cartItemsContainer = document.querySelector('.cart-items-section');
    const cart = JSON.parse(localStorage.getItem('cart')) || [];

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<div class="cart-empty">Your cart is empty. <a href="products.html">Go Shopping</a></div>';
        updateSummary(0, 0, 0);
        return;
    }

    let html = `
        <div class="cart-table-header">
            <div class="col-product">PRODUCT</div>
            <div class="col-quantity">QUANTITY</div>
            <div class="col-price">PRICE</div>
            <div class="col-total">TOTAL</div>
        </div>
    `;

    let subtotal = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;

        html += `
            <div class="cart-item" data-id="${item.id}">
                <div class="item-product">
                    <div class="item-image">
                        <img src="${item.thumbnail}" alt="${item.title}">
                    </div>
                    <div class="item-details">
                        <h3>${item.title}</h3>
                        <button class="btn-remove" onclick="removeFromCart(${item.id})"><span class="remove-icon">🗑</span> Remove</button>
                    </div>
                </div>
                <div class="item-quantity">
                    <div class="quantity-controls">
                        <button onclick="updateQuantity(${item.id}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button onclick="updateQuantity(${item.id}, 1)">+</button>
                    </div>
                </div>
                <div class="item-price">$${item.price.toFixed(2)}</div>
                <div class="item-total">$${itemTotal.toFixed(2)}</div>
            </div>
        `;
    });

    html += '<a href="products.html" class="continue-shopping"> &larr; Continue Shopping</a>';

    cartItemsContainer.innerHTML = html;

    updateSummary(subtotal);
}

function updateSummary(subtotal) {
    const taxRate = 0.08;
    const tax = subtotal * taxRate;
    const total = subtotal + tax;

    const summaryCard = document.querySelector('.summary-card');
    if (!summaryCard) return;

    const values = summaryCard.querySelectorAll('.summary-value');
    if (values.length >= 3) {
        values[0].textContent = '$' + subtotal.toFixed(2); // Subtotal
        values[2].textContent = '$' + tax.toFixed(2); // Tax
    }

    const totalEl = summaryCard.querySelector('.total-value');
    if (totalEl) {
        totalEl.textContent = '$' + total.toFixed(2);
    }
}

function updateQuantity(id, change) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const itemIndex = cart.findIndex(item => item.id === id);

    if (itemIndex > -1) {
        cart[itemIndex].quantity += change;

        if (cart[itemIndex].quantity <= 0) {
            cart.splice(itemIndex, 1);
        }

        localStorage.setItem('cart', JSON.stringify(cart));
        loadCart();
    }
}

function removeFromCart(id) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart = cart.filter(item => item.id !== id);
    localStorage.setItem('cart', JSON.stringify(cart));
    loadCart();
}
