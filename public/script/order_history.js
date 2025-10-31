document.addEventListener('DOMContentLoaded', () => {
    fetchOrders(1);

    document.getElementById('status-filter').addEventListener('change', () => fetchOrders(1));
    document.getElementById('sort-by').addEventListener('change', () => fetchOrders(1));
});

// --- State Management ---
let currentState = {
    page: 1,
    limit: parseInt(document.getElementById('limit-select').value),
    status: 'all',
    sort: 'newest'
};

let currentOrders = null;

// --- Utility Functions ---

function formatDate(dateString) {
    if (!dateString) return '-';
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('id-ID', options);
}

function formatRupiah(number) {
    return 'Rp ' + new Intl.NumberFormat('id-ID').format(number);
}

// Reimplementasi Toast (asumsi)
function showToast(message, type = 'success') {
    // [Implementation omitted for brevity]
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => { toast.classList.add('show'); }, 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

function fetchOrders(page = currentState.page) {
    currentState.page = page;
    currentState.status = document.getElementById('status-filter').value;
    currentState.sort = document.getElementById('sort-by').value;
    currentState.limit = parseInt(document.getElementById('limit-select').value);

    // Tampilkan Loading
    renderLoadingSkeleton(5);
    document.getElementById('order-list-container').style.display = 'none';
    document.getElementById('order-empty-state').style.display = 'none';

    const params = new URLSearchParams();
    params.set('page', currentState.page);
    params.set('limit', currentState.limit);
    params.set('status', currentState.status);
    params.set('sort', currentState.sort);

    const xhr = new XMLHttpRequest();
    xhr.open('GET', `/api/orders?${params.toString()}`, true);

    xhr.onload = function() {
        document.getElementById('order-loading').style.display = 'none';

        if (xhr.status === 200) {
            const data = JSON.parse(xhr.responseText);
            if (data.data && data.data.length > 0) {
                renderOrderList(data.data);
                currentOrders = data.data;
                renderPagination(data.pagination);
                document.getElementById('order-list-container').style.display = 'block';
            } else {
                renderEmptyState();
            }
        } else {
            displayError('Gagal memuat riwayat pesanan.');
        }
    };
    xhr.onerror = function() {
        displayError('Kesalahan koneksi jaringan saat memuat pesanan.');
    };
    xhr.send();
}

function confirmOrderReceived(orderId, deliveryTime) {
    const now = new Date();
    const delivery = new Date(deliveryTime);

    if (now < delivery) {
        if (!confirm('Peringatan: Estimasi waktu penerimaan belum tercapai. Konfirmasi sekarang berarti Anda menyatakan barang sudah diterima. Lanjutkan?')) {
            return;
        }
    } else {
        if (!confirm('Konfirmasi: Apakah Anda yakin barang telah Anda terima? Status tidak dapat diubah kembali.')) {
            return;
        }
    }

    const xhr = new XMLHttpRequest();
    xhr.open('POST', `/api/orders/${orderId}/receive`, true);

    const originalBtn = document.getElementById(`receive-btn-${orderId}`);
    originalBtn.disabled = true;
    originalBtn.textContent = 'Memproses...';

    xhr.onload = function() {
        if (xhr.status === 200) {
            showToast('Penerimaan dikonfirmasi! Dana diteruskan ke penjual.', 'success');
            // Refresh daftar untuk memperbarui status
            fetchOrders(currentState.page);
        } else {
            showToast('Gagal mengkonfirmasi penerimaan.', 'error');
            originalBtn.disabled = false;
            originalBtn.textContent = 'Konfirmasi Diterima';
        }
    };
    xhr.onerror = function() {
        showToast('Kesalahan koneksi saat konfirmasi.', 'error');
        originalBtn.disabled = false;
        originalBtn.textContent = 'Konfirmasi Diterima';
    };
    xhr.send();
}

// --- Rendering Functions ---

function renderLoadingSkeleton(count) {
    const container = document.getElementById('order-list-container');
    container.innerHTML = '';
    for (let i = 0; i < count; i++) {
        container.innerHTML += `
            <div class="order-skeleton">
                <div class="skeleton-line header"></div>
                <div class="skeleton-line item"></div>
                <div class="skeleton-line button"></div>
            </div>
        `;
    }
}

function renderOrderList(orders) {
    const container = document.getElementById('order-list-container');
    container.innerHTML = '';

    orders.forEach(order => {
        const itemPreview = order.orderItems[0]; // Ambil item pertama untuk preview

        const isReceivable = order.order_status === 'on_delivery';

        const orderCard = document.createElement('div');
        orderCard.className = 'order-card';
        orderCard.innerHTML = `
            <div class="order-header-summary">
                <div>
                    <p class="order-id-info">Order ID: <strong>#${order.order_id}</strong> | Toko: <strong>${order.store.store_name}</strong></p>
                    <p class="order-id-info">Tanggal: ${formatDate(order.created_at.date)}</p>
                </div>
                <span class="status-badge status-${order.order_status.toLowerCase().replace('_', '-')}">${order.order_status.replace('_', ' ')}</span>
            </div>

            <div class="item-preview-list">
                <img src="${itemPreview.product.image_path || '/public/images/default.jpg'}" alt="${itemPreview.product.product_name}">
                <div class="item-text-details">
                    ${'<p>'+itemPreview.product.product_name + (order.orderItems.length > 1 ? (' dan ' + (order.orderItems.length - 1) + ' produk lainnya') : '')+'</p>'}
                </div>
            </div>

            <div class="order-actions">
                <span class="order-total-price">Total: ${formatRupiah(order.total_price)}</span>

                <button class="btn btn-sm btn-secondary" onclick="openDetailModal(${order.order_id})">Detail</button>

                ${isReceivable ?
                    `<button id="receive-btn-${order.order_id}" class="btn btn-sm btn-success"
                        onclick="confirmOrderReceived(${order.order_id}, '${order.delivery_time}')">Konfirmasi Diterima</button>`
                    : ''
                }
            </div>
        `;
        container.appendChild(orderCard);
    });
}

function openDetailModal(orderId) {
    // Cari data order dari daftar yang sudah di-fetch (asumsi data order disimpan di global scope)
    const order = currentOrders.find(o => o.order_id === orderId);
    if (!order) return;

    const modal = document.getElementById('detail-modal');
    const modalContent = modal.querySelector('.modal-content');

    let itemRows = '';
    order.orderItems.forEach(item => {
        itemRows += `
            <p><strong>${item.product.product_name}</strong> (${item.quantity}x) @ ${formatRupiah(item.price_at_order)} = ${formatRupiah(item.subtotal)}</p>
        `;
    });

    // Tampilan Rejected Order
    let rejectionInfo = '';
    if (order.order_status === 'rejected') {
        rejectionInfo = `
            <div class="refund-info">
                <h4>Pesanan Ditolak</h4>
                <p>Alasan Penolakan: <strong>${order.reject_reason || 'Tidak ada alasan.'}</strong></p>
                <p>Dana dikembalikan (Refund): <strong>${formatRupiah(order.total_price)}</strong> (Balance Buyer)</p>
            </div>
        `;
    }

    // Tampilan Delivery Info
    let deliveryInfo = '';
    if (order.order_status === 'on_delivery' || order.order_status === 'approved') {
        deliveryInfo = `<p>Estimasi Pengiriman: <strong>${formatDate(order.delivery_time)}</strong></p>`;
    }


    modalContent.innerHTML = `
        <h3>Detail Order #${order.order_id}</h3>
        <p class="status-badge status-${order.order_status.toLowerCase().replace('_', '-')}">${order.order_status.replace('_', ' ')}</p>

        ${rejectionInfo}

        <div class="detail-section">
            <h4>Alamat & Waktu</h4>
            <p>Tanggal Pesan: ${formatDate(order.created_at.date)}</p>
            <p>Alamat Pengiriman: ${order.shipping_address}</p>
            ${deliveryInfo}
        </div>

        <div class="detail-section">
            <h4>Item (${order.orderItems.length} jenis)</h4>
            ${itemRows}
            <p><strong>Grand Total: ${formatRupiah(order.total_price)}</strong></p>
        </div>

        <div class="modal-actions">
            <button class="btn btn-secondary" onclick="closeDetailModal()">Tutup</button>
        </div>
    `;

    modal.style.display = 'flex';
}

function closeDetailModal() {
    document.getElementById('detail-modal').style.display = 'none';
}

function renderEmptyState() {
    document.getElementById('order-empty-state').style.display = 'block';
    document.getElementById('order-list-container').style.display = 'none';
    document.getElementById('order-pagination-controls').innerHTML = '';
}

function displayError(message) {
    document.getElementById('order-empty-state').innerHTML = `<div class="alert error">${message}</div>`;
    renderEmptyState();
}

function renderPagination(metadata) {
    // Logic render pagination (sama seperti di Discovery Page)
    const controls = document.getElementById('pagination-controls');
    controls.innerHTML = '';

    // if (metadata.total_pages <= 1) return;
    const { current_page, total_pages } = metadata;

    controls.innerHTML += `<button onclick="fetchOrders(${current_page - 1})" ${current_page === 1 ? 'disabled' : ''}>&laquo; Sebelumnya</button>`;

    for (let i = 1; i <= total_pages; i++) {
        const activeClass = i === current_page ? 'active' : '';
        controls.innerHTML += `<a href="#" onclick="event.preventDefault(); fetchOrders(${i})" class="${activeClass}">${i}</a>`;
    }


    controls.innerHTML += `<button onclick="fetchOrders(${current_page + 1})" ${current_page === total_pages ? 'disabled' : ''}>Berikutnya &raquo;</button>`;

}