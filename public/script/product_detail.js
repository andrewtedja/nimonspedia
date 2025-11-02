const contentDiv = document.getElementById('product-content');
document.addEventListener('DOMContentLoaded', () => {
    fetchProductDetail(PRODUCT_ID);
});

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('show');
    }, 10); // delay untuk transisi

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300); // Hapus dari DOM
    }, 4000);
}

function formatRupiah(number) {
    return 'Rp ' + new Intl.NumberFormat('id-ID').format(number);
}

function fetchProductDetail(id) {
    document.getElementById('product-skeleton').style.display = 'block';
    document.getElementById('product-content').style.display = 'none';

    const xhr = new XMLHttpRequest();
    xhr.open('GET', `/api/products/${id}`, true);

    xhr.onload = function () {
        try {
            if (xhr.status >= 200 && xhr.status < 300) {
                const data = JSON.parse(xhr.responseText);
                document.getElementById('product-skeleton').style.display = 'none';
                renderProductContent(data.data);
                document.getElementById('product-content').style.display = 'block';
            } else {
                throw new Error('Gagal memuat data produk.');
            }
        } catch (error) {
            console.error('Fetch Error:', error);
            document.getElementById('product-skeleton').innerHTML =
                `<div class="alert error">Error: ${error.message}</div>`;
        }
    };

    xhr.onerror = function () {
        console.error('Network error while fetching product detail');
        document.getElementById('product-skeleton').innerHTML =
            `<div class="alert error">Terjadi kesalahan koneksi.</div>`;
    };

    xhr.send();
}

function renderProductContent(product) {
    const isOutOfStock = product.stock <= 0;
    const stockStatusClass = isOutOfStock ? 'stock-sold-out' : 'stock-available';
    const stockStatusText = isOutOfStock ? 'Habis' : `Tersedia: ${product.stock}`;

    const headerHtml = `
        <div class="detail-header">
            <div class="product-gallery">
                <img src="${product.main_image_path || '/public/images/default.jpg'}" alt="${product.product_name}">
            </div>
            <div class="product-summary">
                <h1>${product.product_name}</h1>
                <p class="price">${formatRupiah(product.price)}</p>
                <p class="${stockStatusClass} stock-status">Status Stok: ${stockStatusText}</p>

                ${renderStoreInfo(product.store)}
                ${renderAddToCartForm(product.product_id, product.stock, isOutOfStock)}
            </div>
        </div>
    `;

    // TODO: ts below
    // <p>Kategori: <strong>${product.categories.map(c => c.name).join(', ') || 'Belum Ada'}</strong></p>

    const descriptionHtml = `
        <div class="product-description">
            <h3>Deskripsi Produk</h3>
            <div>${product.description || 'Tidak ada deskripsi tersedia.'}</div>
        </div>
    `;

    contentDiv.innerHTML = headerHtml + descriptionHtml;
}

function renderStoreInfo(store) {
    return `
        <div class="store-info">
            <h4>Informasi Toko</h4>
            <p><strong>Nama Toko:</strong> <a href="/store/${store.store_id}">${store.store_name}</a></p>
            <p><strong>Deskripsi:</strong> ${store.store_description || 'Tidak ada deskripsi toko.'}</p>
        </div>
    `;
}

function renderAddToCartForm(productId, maxStock, isOutOfStock) {
    if (!IS_LOGGED_IN) {
        return `
            <div class="cart-form">
                <div class="alert warning">
                    Anda perlu <a href="/login" class="link-primary">Login</a> untuk menambahkan produk ke keranjang.
                </div>
            </div>
        `;
    }

    const disabledAttr = isOutOfStock ? 'disabled' : '';

    return `
        <div class="cart-form">
            <form id="add-to-cart-form">
                <div class="quantity-controls">
                    <label for="quantity">Jumlah:</label>
                    <button type="button" id="qty-minus" ${disabledAttr}>-</button>
                    <input type="number" id="quantity" name="quantity" value="1" min="1" max="${maxStock}" ${disabledAttr} required>
                    <button type="button" id="qty-plus" ${disabledAttr}>+</button>
                    <span id="qty-error" class="text-danger" style="color: red;"></span>
                </div>

                <button type="submit" class="btn btn-primary btn-lg" ${disabledAttr}>
                    ${isOutOfStock ? 'Stok Habis' : 'Tambah ke Keranjang'}
                </button>
                <input type="hidden" name="product_id" value="${productId}">
            </form>
        </div>
    `;
}

contentDiv.addEventListener('click', (e) => {
    const qtyInput = document.getElementById('quantity');
    const maxStock = parseInt(qtyInput.getAttribute('max'));

    if (e.target.id === 'qty-plus' && !e.target.disabled) {
        let currentVal = parseInt(qtyInput.value);
        if (currentVal < maxStock) {
            qtyInput.value = currentVal + 1;
        }
    } else if (e.target.id === 'qty-minus' && !e.target.disabled) {
        let currentVal = parseInt(qtyInput.value);
        if (currentVal > 1) {
            qtyInput.value = currentVal - 1;
        }
    }
});

contentDiv.addEventListener('input', (e) => {
    if (e.target.id === 'quantity') {
        const qtyInput = e.target;
        const maxStock = parseInt(qtyInput.getAttribute('max'));
        const currentVal = parseInt(qtyInput.value);
        const errorSpan = document.getElementById('qty-error');

        if (currentVal > maxStock) {
            qtyInput.value = maxStock;
            errorSpan.textContent = `Max: ${maxStock}`;
        } else if (currentVal < 1) {
            qtyInput.value = 1;
            errorSpan.textContent = `Min: 1`;
        } else {
            errorSpan.textContent = '';
        }
    }
});

contentDiv.addEventListener('submit', function (e) {
    if (e.target.id === 'add-to-cart-form') {
        e.preventDefault();

        const form = e.target;
        const productId = form.querySelector('input[name="product_id"]').value;
        const quantity = form.querySelector('input[name="quantity"]').value;

        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/cart', true);
        xhr.setRequestHeader('Content-Type', 'application/json');

        xhr.onload = function () {
            try {
                const result = JSON.parse(xhr.responseText);
                if (xhr.status >= 200 && xhr.status < 300) {
                    showToast(`Berhasil menambahkan ${quantity} item ke keranjang!`);
                    fetchCart()
                } else {
                    showToast(result.message || 'Gagal menambahkan ke keranjang.', 'error');
                }
            } catch (e) {
                console.error('Invalid JSON:', e);
                showToast('Respon server tidak valid.', 'error');
            }
        };

        xhr.onerror = function () {
            console.error('Add to cart failed: network error');
            showToast('Terjadi kesalahan koneksi.', 'error');
        };

        const payload = JSON.stringify({
            product_id: productId,
            quantity: parseInt(quantity)
        });
        xhr.send(payload);
    }
});
