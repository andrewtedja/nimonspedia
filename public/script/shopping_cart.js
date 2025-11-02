document.addEventListener('DOMContentLoaded', () => {
	const confirmYes = document.getElementById("confirmYes");
	const confirmNo = document.getElementById("confirmNo");
	const modal = document.getElementById("confirmModal");


	confirmYes.addEventListener("click", () => {
		modal.classList.add("hidden");
		removeItem();
	});

	confirmNo.addEventListener("click", () => {
		modal.classList.add("hidden");
	});

    fetchCartItems();
});

function formatRupiah(number) {
    return 'Rp ' + new Intl.NumberFormat('id-ID').format(number);
}

let cartItemIdToDelete = -1;


let debounceTimeout = {};
const DEBOUNCE_DELAY = 500;

function debounceUpdateQuantity(cartItemId, newQuantity) {
    clearTimeout(debounceTimeout[cartItemId]);

    let subtotal = document.getElementById(`subtotal-${cartItemId}`);
    const price = parseInt(subtotal.getAttribute('data-price'));

    if (!isNaN(price)) {
        subtotal.textContent = `${formatRupiah(price*newQuantity)}`;
    }

    // new timeout
    debounceTimeout[cartItemId] = setTimeout(() => {
        delete debounceTimeout[cartItemId]
        updateItemQuantity(cartItemId, newQuantity);
    }, DEBOUNCE_DELAY);
}

function fetchCartItems() {
    document.getElementById('cart-loading').style.display = 'block';
    document.getElementById('cart-content-wrapper').style.display = 'none';
    document.getElementById('cart-empty-state').style.display = 'none';

    const xhr = new XMLHttpRequest();
    xhr.open('GET', '/api/cart', true);

    xhr.onload = function() {
        document.getElementById('cart-loading').style.display = 'none';

        if (xhr.status === 200) {
            try {
                const data = JSON.parse(xhr.responseText);

                if (data.total_unique_items === 0) {
                    renderEmptyState();
                } else {
                    renderCartContent(data.data);
                }
                updateCartBadge(data.total_unique_items);
            } catch (e) {
                console.error('JSON Parse Error:', e);
                displayError('Gagal memproses data keranjang.');
            }
        } else {
            displayError('Gagal memuat keranjang. Silakan coba lagi.');
        }
    };
    xhr.onerror = function() {
        document.getElementById('cart-loading').style.display = 'none';
        displayError('Kesalahan koneksi jaringan.');
    };
    xhr.send();
}

function updateItemQuantity(cartItemId, newQuantity) {
    const xhr = new XMLHttpRequest();
    xhr.open('PATCH', '/api/cart', true);
    xhr.setRequestHeader('Content-Type', 'application/json');

    xhr.onload = function() {
        if (xhr.status === 200) {
            const data = JSON.parse(xhr.responseText);
            showToast('Kuantitas berhasil diperbarui.');
        } else {
            const input = document.getElementById(`qty-input-${cartItemId}`);
            input.value = input.getAttribute('data-old-qty');

            const data = JSON.parse(xhr.responseText);
            showToast(data.message || 'Gagal mengubah kuantitas.', 'error');

        }

        if (Object.keys(debounceTimeout).length === 0) {
            fetchCartItems();
        }
    };

    xhr.send(JSON.stringify({
        cart_item_id: cartItemId,
        quantity: newQuantity
    }));
}

function removeItem() {

    let cartItemId = cartItemIdToDelete;
    if (cartItemId < 0) { return; }
    const xhr = new XMLHttpRequest();
    xhr.open('DELETE', `/api/cart/${cartItemId}`, true);

    const btn = document.getElementById(`remove-btn-${cartItemId}`);
    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '...';

    xhr.onload = function() {
        if (xhr.status === 200) {
            showToast('Item berhasil dihapus.');
            fetchCartItems();
        } else {
            showToast('Gagal menghapus item.', 'error');
            btn.disabled = false;
            btn.innerHTML = originalText;
        }
    };
    xhr.send();
}

function renderEmptyState() {
    document.getElementById('cart-empty-state').style.display = 'block';
    document.getElementById('cart-content-wrapper').style.display = 'none';
    document.getElementById('checkout-button').disabled = true;
}

function renderCartContent(cartGroups) {
    const listContainer = document.querySelector('.cart-items-list');
    listContainer.innerHTML = '';

    let grandTotal = 0
    let totalUniqueItems = 0

    console.log(cartGroups);
    cartGroups.forEach(group => {
        totalPrice = 0
        group.items.forEach(item => {
            totalPrice += item.product.price * item.quantity
        });
        const storeGroupDiv = document.createElement('div');
        storeGroupDiv.className = 'store-group';
        storeGroupDiv.innerHTML = `<div class="store-header">${group.store_name} (Total: ${formatRupiah(totalPrice)})</div>`;


        group.items.forEach(item => {
            storeGroupDiv.innerHTML += `
                <div class="cart-item-card">
                    <img src="${item.product.main_image_path || '/public/images/default.jpg'}" alt="${item.product.product_name}" class="item-image">

                    <div class="item-details">
                        <h4><a href="/product/${item.product_id}">${item.product.product_name}</a></h4>
                        <p class="item-price-info">Harga Satuan: <strong>${formatRupiah(item.product.price)}</strong></p>
                    </div>

                    <div class="item-actions">
                        <div class="quantity-selector">
                            <button type="button" onclick="changeQuantity(${item.cart_item_id}, -1)">-</button>
                            <input type="number" id="qty-input-${item.cart_item_id}"
                                data-old-qty="${item.quantity}"
                                data-max-stock="${item.product.stock}"
                                value="${item.quantity}" min="1"
                                oninput="handleQuantityChange(${item.cart_item_id}, this.value)">
                            <button type="button" onclick="changeQuantity(${item.cart_item_id}, 1)">+</button>
                        </div>

                        <div class="item-subtotal">
                            <span data-price="${item.product.price}" id="subtotal-${item.cart_item_id}">${formatRupiah(item.product.price * item.quantity)}</span>
                        </div>

                        <button type="button" id="remove-btn-${item.cart_item_id}"
                            class="remove-item-btn" onclick="confirmDeletion(${item.cart_item_id})">
                            &times;
                        </button>
                    </div>
                </div>
            `;
        });
        grandTotal += totalPrice;
        totalUniqueItems += group.items.length;
        listContainer.appendChild(storeGroupDiv);
    });

    document.getElementById('summary-unique-items').textContent = totalUniqueItems;
    document.getElementById('summary-grand-total-price').textContent = formatRupiah(grandTotal);
    document.getElementById('checkout-button').disabled = false;
    document.getElementById('cart-content-wrapper').style.display = 'flex';
}

function changeQuantity(cartItemId, delta) {
    const input = document.getElementById(`qty-input-${cartItemId}`);
    const maxStock = parseInt(input.getAttribute('data-max-stock'));
    let newQuantity = parseInt(input.value) + delta;

    if (newQuantity < 1) newQuantity = 1;
    if (newQuantity > maxStock) newQuantity = maxStock;

    if (newQuantity !== parseInt(input.value)) {
        input.value = newQuantity;
        handleQuantityChange(cartItemId, newQuantity);
    }
}

function confirmDeletion(cartItemId) {
    event.stopPropagation();
	const modal = document.getElementById("confirmModal");
	modal.classList.remove("hidden");
    cartItemIdToDelete = cartItemId;
}

function handleQuantityChange(cartItemId, value) {
    const input = document.getElementById(`qty-input-${cartItemId}`);
    const newQuantity = parseInt(value);
    const maxStock = parseInt(input.getAttribute('data-max-stock'));

    // sanitize
    if (isNaN(newQuantity) || newQuantity < 1) {
        input.value = 1;
        newQuantity = 1;
    }
    if (newQuantity > maxStock) {
        input.value = maxStock;
        newQuantity = maxStock;
        showToast(`Stok maksimal hanya ${maxStock} item.`, 'warning');
    }

    // debounce update and api call
    if (parseInt(input.getAttribute('data-old-qty')) !== newQuantity) {
        input.setAttribute('data-old-qty', newQuantity);
        debounceUpdateQuantity(cartItemId, newQuantity);
    }
}

function updateCartBadge(count) {
    const badge = document.getElementById('cart-badge');
    if (badge) {
        badge.textContent = count;
    }
}

function displayError(message) {
    document.getElementById('cart-content-wrapper').style.display = 'none';
    document.getElementById('cart-loading').style.display = 'none';
    document.getElementById('cart-empty-state').innerHTML = `<div class="alert error">${message}</div>`;
    document.getElementById('cart-empty-state').style.display = 'block';
}