document.addEventListener('DOMContentLoaded', () => {
    loadInitialState();
    fetchProducts();

    document.getElementById('toggle-filter-btn').addEventListener('click', () => {
        document.getElementById('filter-content').classList.toggle('open');
    });
});

let currentState = {
    page: 1,
    limit: parseInt(document.getElementById('limit-select').value),
    search: '',
    categories: [],
    min_price: null,
    max_price: null
};

let debounceTimeout;
function debounce(func, delay) {
    clearTimeout(debounceTimeout);
    debounceTimeout = setTimeout(func, delay);
}

function debounceSearch() {
    debounce(() => {
        const searchInput = document.getElementById('product-search').value.trim();
        if (currentState.search !== searchInput) {
            currentState.search = searchInput;
            currentState.page = 1;
            updateURL({current_page: -1});
            fetchProducts();
        }
    }, 500);
}

function debounceFetch() {
    debounce(() => {
        currentState.page = 1;
        updateFilterState();
        fetchProducts();
    }, 500);
}

function loadInitialState() {
    const params = new URLSearchParams(window.location.search);
    currentState.page = parseInt(params.get('page')) || 1;
    currentState.limit = parseInt(params.get('limit')) || 8;
    currentState.search = params.get('search') || '';

    document.getElementById('product-search').value = currentState.search;
    document.getElementById('limit-select').value = currentState.limit;
}

function updateURL(metadata) {
    const params = new URLSearchParams();
    if (metadata.current_page > 1) params.set('page', metadata.current_page);
    if (currentState.limit !== 8) params.set('limit', currentState.limit);
    if (currentState.search) params.set('search', currentState.search);
    if (currentState.categories.length > 0) params.set('category', currentState.categories.join(' '));
    if (currentState.min_price) params.set('min_price', currentState.min_price);
    if (currentState.max_price) params.set('max_price', currentState.max_price);

    // ganti URL tanpa reload
    window.history.pushState(currentState, '', `?${params.toString()}`);
}

function updateFilterState() {
    const categoryCheckboxes = document.querySelectorAll('input[name="category"]:checked');
    currentState.categories = Array.from(categoryCheckboxes)
        .map(cb => cb.value)
        .filter(val => val !== 'all');

    currentState.min_price = parseInt(document.getElementById('min-price').value) || null;
    currentState.max_price = parseInt(document.getElementById('max-price').value) || null;

    currentState.limit = parseInt(document.getElementById('limit-select').value);
}

function resetFilters() {
    document.getElementById('product-search').value = '';
    document.getElementById('min-price').value = '';
    document.getElementById('max-price').value = '';

    currentState.page = 1;
    currentState.search = '';
    currentState.min_price = null;
    currentState.max_price = null;

    // reset checkbox
    document.querySelectorAll('input[name="category"]').forEach(cb => {
        cb.checked = (cb.value === 'all');
    });

    fetchProducts();
}

function handleProductClick(productId) {
    window.location.href = "/products/" + productId.toString();
}

function handleToLogin() {
    event.stopPropagation();
    window.location.href = '/login';
}

function fetchProducts(page = currentState.page) {
    renderLoadingSkeleton(currentState.limit);
    const urlParams = new URLSearchParams(window.location.search);

    // from browser url
    if (urlParams.has('page')) currentState.page = parseInt(urlParams.get('page'));
    if (urlParams.has('limit')) currentState.limit = parseInt(urlParams.get('limit'));
    if (urlParams.has('search')) currentState.search = urlParams.get('search');
    if (urlParams.has('category')) currentState.categories = urlParams.get('category').split('+');
    if (urlParams.has('min_price')) currentState.min_price = urlParams.get('min_price');
    if (urlParams.has('max_price')) currentState.max_price = urlParams.get('max_price');

    if (page !== null) currentState.page = page;

    updateFilterState();

    const params = new URLSearchParams();
    params.set('page', currentState.page);
    params.set('limit', currentState.limit);
    if (currentState.search) params.set('search', currentState.search);
    if (currentState.categories.length > 0) params.set('category', currentState.categories.join(' '));
    if (currentState.min_price) params.set('min_price', currentState.min_price);
    if (currentState.max_price) params.set('max_price', currentState.max_price);

    const url = `/api/products?${params.toString()}`;

    const xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);

    xhr.onload = function () {
        try {
            if (xhr.status >= 200 && xhr.status < 300) {
                const data = JSON.parse(xhr.responseText);

                renderProductGrid(data.data || []);
                renderPagination(data.pagination);
                updateURL(data.pagination);
            } else {
                console.error('Failed to fetch products:', xhr.status, xhr.statusText);
                showToast('Gagal memuat katalog produk.', 'error');
            }
        } catch (e) {
            showToast('Respon server tidak valid.', 'error');
        }
    };

    xhr.onerror = function () {
        console.error('Network error while fetching products');
        showToast('Terjadi kesalahan koneksi.', 'error');
    };

    xhr.send();
}


function renderLoadingSkeleton(count) {
    const grid = document.getElementById('product-grid');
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
    document.getElementById('empty-state').style.display = 'none';
}

function renderProductGrid(products) {
    const grid = document.getElementById('product-grid');
    grid.innerHTML = '';

    if (products.length === 0) {
        document.getElementById('empty-state').style.display = 'block';
        return;
    }

    document.getElementById('empty-state').style.display = 'none';

    products.forEach(product => {
        const isOutOfStock = product.stock <= 0;
        const cardClass = isOutOfStock ? 'product-card out-of-stock' : 'product-card';
        const stockLabel = isOutOfStock ? '<span class="stock-label">Habis</span>' : '';
        const addToCartButton = IS_LOGGED_IN ?
            `<button aria-label="tambah ke keranjang" class="btn cart" onclick="addToCart(${product.product_id})" ${isOutOfStock ? 'disabled' : ''}>
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                                <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zm10
                                0c-1.1 0-1.99.9-1.99 2S15.9 22 17 22s2-.9 2-2-.9-2-2-2zM7.16
                                14l.84-2h8.59c.75 0 1.41-.41 1.75-1.03l3.58-6.49A.996.996 0
                                0 0 20.99 3H5.21l-.94-2H1v2h2l3.6 7.59L5.25
                                13c-.1.33-.15.67-.15 1 0 1.1.9 2 2 2h12v-2H7.42c-.14
                                0-.25-.11-.26-.25z" />
                            </svg>
            </button>`
            :
            `<button aria-label="login" class="btn cart" onclick="handleToLogin()" ${isOutOfStock ? 'disabled' : ''}>
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                                <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zm10
                                0c-1.1 0-1.99.9-1.99 2S15.9 22 17 22s2-.9 2-2-.9-2-2-2zM7.16
                                14l.84-2h8.59c.75 0 1.41-.41 1.75-1.03l3.58-6.49A.996.996 0
                                0 0 20.99 3H5.21l-.94-2H1v2h2l3.6 7.59L5.25
                                13c-.1.33-.15.67-.15 1 0 1.1.9 2 2 2h12v-2H7.42c-.14
                                0-.25-.11-.26-.25z" />
                            </svg>
            </button>`;

        grid.innerHTML += `
            <div onclick='handleProductClick(${product.product_id})' class="${cardClass}">
                ${stockLabel}
                <div class="product-image-container">
                    <img loading="lazy" src="${product.main_image_path || '/public/images/default.jpg'}" alt="${product.product_name}" onerror="this.src='/assets/placeholder.jpg'">
                </div>
                <div class="product-info">
                    <h4 class="product-name">${product.product_name}</h4>
                    <div class="product-price-container">
                    <p class="product-price">Rp ${new Intl.NumberFormat('id-ID').format(product.price)}</p>
                    ${addToCartButton}
                    </div>
                    <p class="store-name"><a href="/store/${product.store_id}">${product.store.store_name}</a></p>
                </div>
            </div>
        `;
    });
}

function renderPagination(metadata) {
    const controls = document.getElementById('pagination-controls');
    controls.innerHTML = '';

    if (metadata.total_pages <= 1) {
        return;
    }

    const { current_page, total_pages } = metadata;

    controls.innerHTML += `<button aria-label="halaman sebelumnya" onclick="fetchProducts(${current_page - 1})" ${current_page === 1 ? 'disabled' : ''}>&laquo; Sebelumnya</button>`;

    const startPage = Math.max(1, current_page - 2);
    const endPage = Math.min(total_pages, current_page + 2);

    for (let i = startPage; i <= endPage; i++) {
        const activeClass = i === current_page ? 'active' : '';
        controls.innerHTML += `<a href="#" onclick="event.preventDefault(); fetchProducts(${i})" class="${activeClass}">${i}</a>`;
    }

    controls.innerHTML += `<button aria-label="halaman berikutnya" onclick="fetchProducts(${current_page + 1})" ${current_page === total_pages ? 'disabled' : ''}>Berikutnya &raquo;</button>`;
}

function addToCart(productId) {
    event.stopPropagation();
    console.log(`Adding product ${productId} to cart...`);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/cart', true);
    xhr.setRequestHeader('Content-Type', 'application/json');

    xhr.onload = function () {
        try {
            const result = JSON.parse(xhr.responseText);

            if (xhr.status >= 200 && xhr.status < 300) {
                // success
                showToast(`Berhasil menambahkan 1 item ke keranjang!`, 'success');
                fetchCart();
            } else {
                // error response
                showToast(result.message || 'Gagal menambahkan ke keranjang.', 'error');
            }
        } catch (e) {
            console.error('Invalid JSON response:', e);
            showToast('Respon server tidak valid.', 'error');
        }
    };

    xhr.onerror = function () {
        console.error('Add to cart failed: network error');
        showToast('Terjadi kesalahan koneksi.', 'error');
    };

    const data = JSON.stringify({
        product_id: productId,
        quantity: 1
    });
    xhr.send(data);
}
