const contentDiv = document.getElementById('product-content');
let price = 0;
document.addEventListener('DOMContentLoaded', () => {
    fetchProductDetail(PRODUCT_ID);
});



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

    price = product.price

    const headerHtml = `
        <div class="detail-header">
            <div class="product-gallery">
                <img src="${product.main_image_path || '/public/images/default.jpg'}" alt="${product.product_name}" onerror="this.src='/assets/placeholder.jpg'">
            </div>
            <div class="product-summary">
                <h1>${product.product_name}</h1>
                <p class="price">${formatRupiah(product.price)}</p>
                <p class="${stockStatusClass} stock-status">Status Stok: ${stockStatusText}</p>

                <div class="product-description">
                    <h2>Deskripsi Produk</h2>
                    <div>${product.description || 'Tidak ada deskripsi tersedia.'}</div>
                </div>
                ${renderStoreInfo(product.store)}
            </div>
            ${renderAddToCartForm(product.product_id, product.stock, isOutOfStock, product.price)}
        </div>
    `;

    // TODO: ts below
    // <p>Kategori: <strong>${product.categories.map(c => c.name).join(', ') || 'Belum Ada'}</strong></p>

    // const descriptionHtml = `
    //     <div class="product-description">
    //         <h3>Deskripsi Produk</h3>
    //         <div>${product.description || 'Tidak ada deskripsi tersedia.'}</div>
    //     </div>
    // `;

    contentDiv.innerHTML = headerHtml;// + descriptionHtml;

    const gallery = contentDiv.querySelector('.product-gallery');
    const img = gallery.querySelector('img');

    gallery.addEventListener('mouseenter', () => {
        img.style.transform = 'scale(2)';
        gallery.style.cursor = 'zoom-out';
    });

    gallery.addEventListener('mouseleave', () => {
        img.style.transform = 'scale(1)';
        img.style.transformOrigin = 'center center';
        gallery.style.cursor = 'zoom-in';
    });

    gallery.addEventListener('mousemove', e => {
        const rect = gallery.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        img.style.transformOrigin = `${x}% ${y}%`;
    });
}

function renderStoreInfo(store) {
    return `
        <div class="store-info">
            <div class="store-header">
                <h3>Informasi Toko</h3>
                <button type="button" class="store-chat-btn btn btn-secondary" data-store-id="${store.store_id}">
                    Chat
                </button>
            </div>
            <p><strong>Nama Toko:</strong> <a href="/store/${store.store_id}">${store.store_name}</a></p>
            <p><strong>Deskripsi:</strong></p>
            <div class="store-description">
            <p>${store.store_description || 'Tidak ada deskripsi toko.'}</p>
            </div>
        </div>
    `;
}

function renderAddToCartForm(productId, maxStock, isOutOfStock, price, storeId) {

    const disabledAttr = isOutOfStock ? 'disabled' : '';

    return `
        <div class="cart-form">
            <h4> Atur jumlah pembelian</h4>
            <form id="add-to-cart-form">
                <div class="quantity-controls">
                    <label for="quantity"></label>
                    <button type="button" aria-label="qty-add" id="qty-minus" ${disabledAttr}>-</button>
                    <input type="number" id="quantity" name="quantity" value="1" min="1" max="${maxStock}" ${disabledAttr} required>
                    <button type="button" aria-label="qty-minus" id="qty-plus" ${disabledAttr}>+</button>
                    <span id="qty-error" class="text-danger"></span>
                    <p>Stok: ${maxStock} </p>
                </div>

                <div class="cart-subtotal-container">
                    <p>Subtotal:</p>
                    <p id="cartSubtotal" class="cart-subtotal">${formatRupiah(price)}</p>
                </div>

                <button type="submit" aria-label="submit-cart" class="submit-btn btn btn-primary btn-lg" ${disabledAttr}>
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
    const subtotal = document.getElementById('cartSubtotal');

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
    subtotal.innerHTML = formatRupiah(price * qtyInput.value);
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

        if (!IS_LOGGED_IN) window.location.href = '/login';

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

contentDiv.addEventListener("click", function (e) {
    if (e.target.classList.contains("store-chat-btn") || e.target.closest(".store-chat-btn")) {
        e.preventDefault();

        if (!IS_LOGGED_IN) {
            showToast("Silakan login terlebih dahulu untuk chat dengan penjual.", "error");
            window.location.href = "/login";
            return;
        }

        const btn = e.target.classList.contains("store-chat-btn") ? e.target : e.target.closest(".store-chat-btn");
        const storeId = btn.dataset.storeId;
        if (storeId) {
            window.location.href = `/chat?store_id=${storeId}`;
        } else {
            showToast("Gagal membuka chat. Store ID tidak ditemukan.", "error");
        }
    }
});
