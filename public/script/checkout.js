
document.addEventListener('DOMContentLoaded', () => {
    fetchCheckoutSummary();

    document.getElementById("current-balance").innerText = formatRupiah(balance);
    // Attach event listener for final checkout processing
    document.getElementById('modal-process-btn').addEventListener('click', processCheckout);
});

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('show');
    }, 10);

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

function formatRupiah(number) {
    return 'Rp ' + new Intl.NumberFormat('id-ID').format(number);
}


let checkoutData = {
    grand_total: 0,
    user_balance: 0,
    shipping_address: document.getElementById('shipping-address-text').textContent.trim()
};

// --- Modal Functions ---

function openAddressModal() {
    const addressModal = document.getElementById('address-modal');
    const tempAddress = document.getElementById('temp-shipping-address');
    tempAddress.value = checkoutData.shipping_address;
    addressModal.style.display = 'flex';
}

function closeAddressModal() {
    document.getElementById('address-modal').style.display = 'none';
}

function saveAddress() {
    const newAddress = document.getElementById('temp-shipping-address').value.trim();
    if (newAddress) {
        checkoutData.shipping_address = newAddress;
        document.getElementById('shipping-address-text').textContent = newAddress;
        closeAddressModal();
    } else {
        showToast('Alamat pengiriman wajib diisi.', 'error');
    }
}

function openConfirmationModal() {
    document.getElementById('modal-grand-total').textContent = formatRupiah(checkoutData.grand_total);
    document.getElementById('confirmation-modal').style.display = 'flex';
}

function closeConfirmationModal() {
    document.getElementById('confirmation-modal').style.display = 'none';
}

// --- Fetching and Validation ---

function fetchCheckoutSummary() {
    document.getElementById('checkout-loading').style.display = 'block';

    const xhr = new XMLHttpRequest();
    xhr.open('GET', '/api/cart', true);

    xhr.onload = function() {
        document.getElementById('checkout-loading').style.display = 'none';

        if (xhr.status === 200) {
            try {
                const data = JSON.parse(xhr.responseText);
                if (data.data && data.data.length > 0) {
                    renderSummary(data.data);
                    document.getElementById('checkout-content').style.display = 'block';
                } else {
                    showToast('Keranjang kosong. Redirect ke home.', 'warning');
                    setTimeout(() => window.location.href = '/', 1500);
                }
            } catch (e) {
                displayError('Gagal memproses data ringkasan.');
            }
        } else {
            const errorData = JSON.parse(xhr.responseText);
            displayError(errorData.message || 'Gagal memuat ringkasan. Stok mungkin berubah/produk terhapus.');
        }
    };
    xhr.onerror = function() {
        document.getElementById('checkout-loading').style.display = 'none';
        displayError('Kesalahan koneksi jaringan.');
    };
    xhr.send();
}

function validateTransaction(grandTotal, userBalance) {
    const remainingBalance = userBalance - grandTotal;
    const isBalanceEnough = remainingBalance >= 0;

    document.getElementById('remaining-balance').textContent = formatRupiah(remainingBalance);
    document.getElementById('remaining-balance').className = isBalanceEnough ? 'price-total' : 'price-danger';

    if (!isBalanceEnough) {
        document.getElementById('balance-warning').style.display = 'block';
        document.getElementById('confirm-checkout-btn').disabled = true;
        showToast('Balance tidak cukup untuk melanjutkan checkout.', 'error');
    } else {
        document.getElementById('balance-warning').style.display = 'none';
        document.getElementById('confirm-checkout-btn').disabled = false;
    }
}

function processCheckout() {
    closeConfirmationModal();

    const processBtn = document.getElementById('modal-process-btn');
    processBtn.disabled = true;
    processBtn.textContent = 'Memproses...';

    const payload = {
        shipping_address: checkoutData.shipping_address,
        grand_total: checkoutData.grand_total
    };

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/checkout', true);
    xhr.setRequestHeader('Content-Type', 'application/json');

    xhr.onload = function() {
        processBtn.disabled = false;
        processBtn.textContent = 'Ya, Proses Pembayaran';

        if (xhr.status === 201) {
            showToast('Checkout Berhasil! Pesanan Anda sedang diproses.', 'success');
            setTimeout(() => window.location.href = '/orders?status=success', 2000);
        } else {
            const result = JSON.parse(xhr.responseText);
            showToast(result.message || 'Transaksi gagal.', 'error');
            fetchCheckoutSummary();
        }
    };
    xhr.onerror = function() {
        processBtn.disabled = false;
        processBtn.textContent = 'Ya, Proses Pembayaran';
        showToast('Kesalahan koneksi saat memproses pembayaran.', 'error');
    };

    xhr.send(JSON.stringify(payload));
}


function renderSummary(data) {
    const listContainer = document.getElementById('item-summary-list');
    listContainer.innerHTML = '';

    let grandTotal = 0
    data.forEach(group => {

        let localTotal = 0;
        group.items.forEach(item => {
            localTotal += (item.quantity * item.product.price);
        });
        grandTotal += localTotal;

        const groupDiv = document.createElement('div');
        groupDiv.className = 'store-group-checkout';
        groupDiv.innerHTML = `<div class="store-header-checkout">Toko: ${group.store_name} (Total: ${formatRupiah(localTotal)})</div>`;

        group.items.forEach(item => {
            groupDiv.innerHTML += `
                <div class="checkout-item-row">
                    <span class="item-name">${item.product.product_name} x ${item.quantity}</span>
                    <span class="item-subtotal">${formatRupiah(item.quantity * item.product.price)}</span>
                </div>
            `;

        });
        listContainer.appendChild(groupDiv);
    });

    checkoutData.grand_total = grandTotal;
    checkoutData.user_balance = balance;

    validateTransaction(grandTotal, balance);

    document.getElementById('order-grand-total').textContent = formatRupiah(grandTotal);
    document.getElementById('modal-grand-total').textContent = formatRupiah(grandTotal);

}

function displayError(message) {
    document.getElementById('checkout-content').style.display = 'none';
    document.getElementById('checkout-loading').style.display = 'none';
    const container = document.querySelector('.checkout-page');
    container.innerHTML += `<div class="alert error">${message}</div>`;
}