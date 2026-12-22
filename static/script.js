
let products = [];

let productGrid = document.querySelector(".product-grid");

// Fetch products from DummyJSON
async function getProducts() {
    try {
        let response = await fetch("https://dummyjson.com/products");

        let data = await response.json();

        products = data.products;

        console.log(products);

        displayProducts();

    } catch (error) {
        console.log("Error:", error);
    }
}

// Display products on webpage
function displayProducts() {

    productGrid.innerHTML = "";

    products.forEach(function(product) {

        productGrid.innerHTML += `
            <div class="product-card">
                <img src="${product.thumbnail}" alt="${product.title}">
                <h3>${product.title}</h3>
                <p>Category: ${product.category}</p>
                <h4>₹${product.price}</h4>
            </div>
        `;

    });
}

// Start fetching products
getProducts();
