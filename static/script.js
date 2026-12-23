
let products = [];
let cart = [];

// DOM Elements
let productGrid = document.querySelector(".product-grid");
let searchInput = document.querySelector("#searchInput");
let categoryFilter = document.querySelector("#categoryFilter");
let sortSelect = document.querySelector("#sortSelect");
let emptyState = document.querySelector("#emptyState");

// Product Modal
let addProductBtn = document.querySelector("#addProductBtn");
let productModal = document.querySelector("#productModal");
let productForm = document.querySelector("#productForm");

// Cart Elements
let openCartBtn = document.querySelector("#openCartBtn");
let closeCartBtn = document.querySelector("#closeCartBtn");
let cartDrawer = document.querySelector("#cartDrawer");
let cartOverlay = document.querySelector("#cartOverlay");
let cartItemsList = document.querySelector("#cartItemsList");


// 1. Fetch Products
async function getProducts() {
    try {
        let response = await fetch("https://dummyjson.com/products");

        if (!response.ok) {
            throw new Error("Failed to fetch products");
        }

        let data = await response.json();

        products = data.products;

        populateCategories();
        updateStats();
        displayProducts();

    } catch (error) {
        console.log("Error:", error);
    }
}


// 2. Populate Categories
function populateCategories() {
    let categories = [...new Set(products.map(p => p.category))];

    categoryFilter.innerHTML =
        '<option value="">All Categories</option>';

    categories.forEach(category => {
        categoryFilter.innerHTML += `
            <option value="${category}">${category}</option>
        `;
    });
}


// 3. Display Products
function displayProducts(productList = products) {
    productGrid.innerHTML = "";

    if (productList.length === 0) {
        emptyState.classList.remove("hidden");
        return;
    }

    emptyState.classList.add("hidden");

    productList.forEach(function(product) {
        productGrid.innerHTML += `
            <div class="product-card">

                <img src="${product.thumbnail}" alt="${product.title}">

                <h3>${product.title}</h3>

                <p>Category: ${product.category}</p>

                <h4>₹${product.price}</h4>

                <p>⭐ ${product.rating}</p>

                <button
                    class="btn btn-primary add-to-cart-btn"
                    data-id="${product.id}">
                    Add to Cart
                </button>

            </div>
        `;
    });
}


// 4. Search, Filter and Sort
function applyFilters() {
    let searchValue = searchInput.value.toLowerCase();
    let selectedCategory = categoryFilter.value;
    let sortValue = sortSelect.value;

    let filteredProducts = products.filter(function(product) {
        let matchesSearch = product.title
            .toLowerCase()
            .includes(searchValue);

        let matchesCategory =
            selectedCategory === "" ||
            product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    if (sortValue === "low") {
        filteredProducts.sort((a, b) => a.price - b.price);
    }
    else if (sortValue === "high") {
        filteredProducts.sort((a, b) => b.price - a.price);
    }
    else if (sortValue === "name") {
        filteredProducts.sort((a, b) =>
            a.title.localeCompare(b.title)
        );
    }

    displayProducts(filteredProducts);
}


// 5. Update Dashboard Statistics
function updateStats() {
    document.querySelector("#statTotalProducts").textContent =
        products.length;

    let categories = new Set(products.map(p => p.category));

    document.querySelector("#statCategories").textContent =
        categories.size;

    let totalPrice = products.reduce(
        (sum, p) => sum + p.price, 0
    );

    let averagePrice = products.length
        ? totalPrice / products.length
        : 0;

    document.querySelector("#statAvgPrice").textContent =
        "₹" + averagePrice.toFixed(2);

    let cartValue = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    document.querySelector("#statCartValue").textContent =
        "₹" + cartValue.toFixed(2);
}


// 6. Add Product to Cart
function addToCart(productId) {
    let product = products.find(p => p.id === productId);

    if (!product) return;

    let existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            thumbnail: product.thumbnail,
            quantity: 1
        });
    }

    updateCart();
    showToast("Product added to cart!");
}


// 7. Display Cart Items
function displayCart() {
    cartItemsList.innerHTML = "";

    if (cart.length === 0) {
        cartItemsList.innerHTML = `
            <p class="cart-empty-message">
                Your cart is empty.
            </p>
        `;
        return;
    }

    cart.forEach(function(item) {
        cartItemsList.innerHTML += `
            <div class="cart-item">

                <img
                    src="${item.thumbnail}"
                    alt="${item.title}"
                    class="cart-item-image"
                >

                <div class="cart-item-details">

                    <h4>${item.title}</h4>

                    <p>₹${item.price}</p>

                    <div class="quantity-controls">

                        <button
                            class="quantity-btn"
                            data-action="decrease"
                            data-id="${item.id}">
                            -
                        </button>

                        <span>${item.quantity}</span>

                        <button
                            class="quantity-btn"
                            data-action="increase"
                            data-id="${item.id}">
                            +
                        </button>

                    </div>

                </div>

                <button
                    class="remove-cart-item"
                    data-action="remove"
                    data-id="${item.id}">
                    Remove
                </button>

            </div>
        `;
    });
}


// 8. Update Cart Details
function updateCart() {
    // Total quantity of products
    let totalItems = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    // Subtotal
    let subtotal = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    // Discount (currently 0)
    let discount = 0;

    // Final Total
    let finalTotal = subtotal - discount;

    document.querySelector("#cartBadge").textContent = totalItems;

    document.querySelector("#cartItemCount").textContent = totalItems;

    document.querySelector("#cartSubtotal").textContent =
        "₹" + subtotal.toFixed(2);

    document.querySelector("#cartDiscount").textContent =
        "₹" + discount.toFixed(2);

    document.querySelector("#cartFinalTotal").textContent =
        "₹" + finalTotal.toFixed(2);

    displayCart();
    updateStats();
}


// 9. Increase / Decrease / Remove Cart Items
cartItemsList.addEventListener("click", function(event) {
    let button = event.target.closest("button[data-action]");

    if (!button) return;

    let productId = Number(button.dataset.id);
    let action = button.dataset.action;

    let item = cart.find(item => item.id === productId);

    if (!item) return;

    if (action === "increase") {
        item.quantity++;
    }

    else if (action === "decrease") {
        item.quantity--;

        if (item.quantity <= 0) {
            cart = cart.filter(item => item.id !== productId);
        }
    }

    else if (action === "remove") {
        cart = cart.filter(item => item.id !== productId);
    }

    updateCart();
});


// 10. Open Cart Drawer
function openCart() {
    cartDrawer.classList.add("open");
    cartOverlay.classList.remove("hidden");
}

openCartBtn.addEventListener("click", openCart);


// 11. Close Cart Drawer
function closeCart() {
    cartDrawer.classList.remove("open");
    cartOverlay.classList.add("hidden");
}

closeCartBtn.addEventListener("click", closeCart);

cartOverlay.addEventListener("click", closeCart);


// 12. Clear Cart
document.querySelector("#clearCartBtn")
    .addEventListener("click", function() {

        cart = [];

        updateCart();

        showToast("Cart cleared!");
    });


// 13. Checkout
document.querySelector("#checkoutBtn")
    .addEventListener("click", function() {

        if (cart.length === 0) {
            alert("Your cart is empty!");
            return;
        }

        let total = cart.reduce(
            (sum, item) => sum + item.price * item.quantity, 0
        );

        alert(
            "Order placed successfully!\nTotal Amount: ₹" +
            total.toFixed(2)
        );

        cart = [];

        updateCart();

        closeCart();
    });


// 14. Add Product Modal
addProductBtn.addEventListener("click", function() {
    productModal.classList.remove("hidden");
});

document.querySelector("#closeProductModalBtn")
    .addEventListener("click", function() {
        productModal.classList.add("hidden");
    });

document.querySelector("#cancelProductModalBtn")
    .addEventListener("click", function() {
        productModal.classList.add("hidden");
    });


// 15. Add New Product
productForm.addEventListener("submit", function(event) {
    event.preventDefault();

    let newProduct = {
        id: Date.now(),
        title: document.querySelector("#inputTitle").value,
        price: Number(document.querySelector("#inputPrice").value),
        category: document.querySelector("#inputCategory")
            .value.toLowerCase(),
        brand: document.querySelector("#inputBrand").value,
        rating: Number(document.querySelector("#inputRating").value) || 0,
        thumbnail: document.querySelector("#inputThumbnail").value ||
            "https://placehold.co/300x200?text=No+Image"
    };

    products.push(newProduct);

    populateCategories();
    updateStats();
    applyFilters();

    productForm.reset();
    productModal.classList.add("hidden");

    showToast("New product added!");
});


// 16. Search Event
searchInput.addEventListener("input", applyFilters);


// 17. Category Event
categoryFilter.addEventListener("change", applyFilters);


// 18. Sort Event
sortSelect.addEventListener("change", applyFilters);


// 19. Reload API
document.querySelector("#reloadApiBtn")
    .addEventListener("click", getProducts);


// 20. Reset Filters
document.querySelector("#resetFiltersBtn")
    .addEventListener("click", function() {

        searchInput.value = "";
        categoryFilter.value = "";
        sortSelect.value = "";

        displayProducts();
    });


// 21. Dismiss Banner
document.querySelector("#dismissBannerBtn")
    .addEventListener("click", function() {

        document.querySelector("#statusBanner")
            .classList.add("hidden");
    });


// 22. Toast Notification
function showToast(message) {
    let toastContainer = document.querySelector("#toastContainer");

    let toast = document.createElement("div");

    toast.className = "toast";
    toast.textContent = message;

    toastContainer.appendChild(toast);

    setTimeout(function() {
        toast.remove();
    }, 2500);
}


// 23. Product Grid Click Event
// Event delegation: handles dynamically created Add to Cart buttons
productGrid.addEventListener("click", function(event) {

    let button = event.target.closest(".add-to-cart-btn");

    if (!button) return;

    let productId = Number(button.dataset.id);

    addToCart(productId);
});


// 24. Initial Loading
getProducts();
updateCart();
