document.addEventListener('DOMContentLoaded', () => {
    currentState.limit = parseInt(document.getElementById('limit-select-store').value);

    fetchStoreProducts();
});

let currentState = {
    page: 1,
    limit: 8,
    search: '',
    min_price: null,
    max_price: null

};

let debounceTimeout;
function debounce(func, delay) {
    clearTimeout(debounceTimeout);
    debounceTimeout = setTimeout(func, delay);
}

function debounceSearchStore() {
    debounce(() => {
        const searchInput = document.getElementById('product-search').value;
        if (currentState.search !== searchInput) {
            currentState.search = searchInput;
            currentState.page = 1;
            fetchStoreProducts();
        }
    }, 500);
}

function fetchStoreProducts(page = currentState.page) {
    renderLoadingSkeleton(currentState.limit);

    currentState.page = page;
    currentState.limit = parseInt(document.getElementById('limit-select-store').value);

    const params = new URLSearchParams();
    params.set('store_id', STORE_ID);
    params.set('page', currentState.page);
    params.set('limit', currentState.limit);
    if (currentState.search) params.set('search', currentState.search);

    const url = `/api/products?${params.toString()}`;

    const xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);

    xhr.onload = function() {
        if (xhr.status >= 200 && xhr.status < 300) {
            try {
                const data = JSON.parse(xhr.responseText);

                renderProductGrid(data.data || []);
                renderPagination(data.pagination);
            } catch (e) {
                console.error('JSON Parse Error:', e);
                displayError('Gagal memproses data produk toko.');
            }
        } else {
            displayError(`Server Error: ${xhr.status}`);
        }
    };

    xhr.onerror = function() {
        displayError('Kesalahan koneksi jaringan.');
    };

    xhr.send();
}


function renderLoadingSkeleton(count) {
    const grid = document.getElementById('store-product-grid');
    grid.innerHTML = '';
    for (let i = 0; i < count; i++) {
        grid.innerHTML += `
            <div class="skeleton-card">
                <div class="skeleton-image"></div>
                <div class="skeleton-text long"></div>
                <div class="skeleton-text short"></div>
                <div class="skeleton-text price"></div>
            </div>
        `;
    }
    document.getElementById('store-empty-state').style.display = 'none';
}

function renderProductGrid(products) {
    const grid = document.getElementById('store-product-grid');
    grid.innerHTML = '';

    if (products.length === 0) {
        document.getElementById('store-empty-state').style.display = 'block';
        return;
    }

    document.getElementById('store-empty-state').style.display = 'none';

    products.forEach(product => {
        const isOutOfStock = product.stock <= 0;
        const cardClass = isOutOfStock ? 'product-card out-of-stock' : 'product-card';
        const stockLabel = isOutOfStock ? '<span class="stock-label">Habis</span>' : '';
        const addToCartButton = IS_LOGGED_IN ?
            `<button class="btn btn-sm" onclick="addToCart(${product.product_id})" ${isOutOfStock ? 'disabled' : ''}>+ Keranjang</button>` :
            `<p class="login-prompt"><a href="/login">Login</a></p>`; // Guest user

        grid.innerHTML += `
            <div class="${cardClass}">
                ${stockLabel}
                <div class="product-image-container">
                    <img src="${product.main_image_path || '/public/images/default.jpg'}" alt="${product.product_name}">
                </div>
                <div class="product-info">
                    <h4 class="product-name"><a href="/product/${product.product_id}">${product.product_name}</a></h4>
                    <p class="product-price">Rp ${new Intl.NumberFormat('id-ID').format(product.price)}</p>
                    ${addToCartButton}
                </div>
            </div>
        `;
    });
}

function renderPagination(metadata) {
    const controls = document.getElementById('store-pagination-controls');
    controls.innerHTML = '';

    if (metadata.total_pages <= 1) {
        return;
    }

    const { current_page, total_pages } = metadata;

    controls.innerHTML += `<button onclick="fetchStoreProducts(${current_page - 1})" ${current_page === 1 ? 'disabled' : ''}>&laquo; Sebelumnya</button>`;

    for (let i = 1; i <= total_pages; i++) {
        const activeClass = i === current_page ? 'active' : '';
        controls.innerHTML += `<a href="#" onclick="event.preventDefault(); fetchStoreProducts(${i})" class="${activeClass}">${i}</a>`;
    }

    controls.innerHTML += `<button onclick="fetchStoreProducts(${current_page + 1})" ${current_page === total_pages ? 'disabled' : ''}>Berikutnya &raquo;</button>`;
}

function displayError(message) {
    const grid = document.getElementById('store-product-grid');
    grid.innerHTML = `<div class="alert error">${message}</div>`;
    document.getElementById('store-empty-state').style.display = 'none';
}

function addToCart(productId) {
    console.log(`Adding product ${productId} to cart from store page...`);
}