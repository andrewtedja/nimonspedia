document.addEventListener('DOMContentLoaded', () => {
    loadInitialState();
    fetchCategories();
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


async function fetchCategories() {
    // // Asumsi ada endpoint untuk mengambil daftar kategori
    // try {
    //     const response = await fetch('/api/products');
    //     const data = await response.json();

    //     const container = document.getElementById('category-filter-list');
    //     // Kosongkan dan tambahkan 'Semua Kategori' lagi jika sudah ada
    //     container.innerHTML = '<label><input type="checkbox" name="category" value="all" checked onchange="fetchProducts()"> Semua Kategori</label>';

    //     data.categories.forEach(cat => {
    //         const label = document.createElement('label');
    //         label.innerHTML = `<input type="checkbox" name="category" value="${cat.category_id}" onchange="fetchProducts()"> ${cat.name}`;
    //         container.appendChild(label);
    //     });
    // } catch (error) {
    //     console.error('Failed to load categories:', error);
    // }
}


async function fetchProducts(page = currentState.page) {
    renderLoadingSkeleton(currentState.limit);

    updateFilterState();
    currentState.page = page;

    const params = new URLSearchParams();
    params.set('page', currentState.page);
    params.set('limit', currentState.limit);
    if (currentState.search) params.set('search', currentState.search);
    if (currentState.categories.length > 0) params.set('category', currentState.categories.join(' '));
    if (currentState.min_price) params.set('min_price', currentState.min_price);
    if (currentState.max_price) params.set('max_price', currentState.max_price);

    try {
        const url = `/api/products?${params.toString()}`;
        const response = await fetch(url);
        const data = await response.json();

        // update DOM
        renderProductGrid(data.data || []);
        renderPagination(data.pagination);
        updateURL(data.pagination);

    } catch (error) {
        console.error('Error fetching products:', error);
        document.getElementById('product-grid').innerHTML = '<div class="alert error">Gagal memuat produk. Coba lagi.</div>';
    }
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
            `<button class="btn btn-sm" onclick="addToCart(${product.product_id})" ${isOutOfStock ? 'disabled' : ''}>+ Keranjang</button>` :
            `<button class="btn btn-sm" onclick="handleToLogin()" ${isOutOfStock ? 'disabled' : ''}>+ Keranjang</button>`;

        grid.innerHTML += `
            <div onclick='handleProductClick(${product.product_id})' class="${cardClass}">
                ${stockLabel}
                <div class="product-image-container">
                    <img loading="lazy" src="${product.main_image_path || '/public/images/default.jpg'}" alt="${product.product_name}">
                </div>
                <div class="product-info">
                    <h4 class="product-name">${product.product_name}</h4>
                    <p class="product-price">Rp ${new Intl.NumberFormat('id-ID').format(product.price)}</p>
                    <p class="store-name">Dari: <a href="/store/${product.store_id}">${product.store.store_name}</a></p>
                    ${addToCartButton}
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

    controls.innerHTML += `<button onclick="fetchProducts(${current_page - 1})" ${current_page === 1 ? 'disabled' : ''}>&laquo; Sebelumnya</button>`;

    const startPage = Math.max(1, current_page - 2);
    const endPage = Math.min(total_pages, current_page + 2);

    for (let i = startPage; i <= endPage; i++) {
        const activeClass = i === current_page ? 'active' : '';
        controls.innerHTML += `<a href="#" onclick="event.preventDefault(); fetchProducts(${i})" class="${activeClass}">${i}</a>`;
    }

    controls.innerHTML += `<button onclick="fetchProducts(${current_page + 1})" ${current_page === total_pages ? 'disabled' : ''}>Berikutnya &raquo;</button>`;
}

function addToCart(productId) {
    event.stopPropagation();
    console.log(`Adding product ${productId} to cart...`);
}