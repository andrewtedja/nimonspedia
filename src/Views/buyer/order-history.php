<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title><?= htmlspecialchars($title ?? 'Buyer - Order History') ?></title>
    <link rel="stylesheet" href="/style/navbar.css">
    <link rel="stylesheet" href="/style/toast.css">
    <link rel="stylesheet" href="/style/checkout.css">
    <link rel="stylesheet" href="/style/order-history.css">
</head>

<body>
    <header>
        <?php include __DIR__ . '/../components/navbar.php'; ?>
    </header>
    <div class="order-history-page">
        <h2>Riwayat Pembelian</h2>

        <div class="controls-and-filters">
            <div class="filter-group-inline">
                <label for="status-filter">Status:</label>
                <select id="status-filter" onchange="fetchOrders(1)">
                    <option value="all">Semua Status</option>
                    <option value="waiting_approval">Waiting Approval</option>
                    <option value="approved">Approved</option>
                    <option value="on_delivery">On Delivery</option>
                    <option value="received">Received</option>
                    <option value="rejected">Rejected</option>
                </select>
                <label for="limit-select">Tampilkan per halaman:</label>
                <select id="limit-select" onchange="fetchOrders()">
                    <option value="2">2</option>
                    <option value="4">4</option>
                    <option value="8" selected>8</option>
                    <option value="12">12</option>
                    <option value="20">20</option>
                </select>
            </div>

            <div class="filter-group-inline">
                <label for="sort-by">Urutkan:</label>
                <select id="sort-by" onchange="fetchOrders(1)">
                    <option value="newest">Tanggal (Terbaru)</option>
                    <option value="oldest">Tanggal (Terlama)</option>
                </select>
            </div>
        </div>

        <div id="order-loading" class="loading-state">
            <div class="loader-spinner"></div>
            <p>Memuat riwayat pemesanan...</p>
        </div>

        <div id="order-empty-state" class="empty-state" style="display:none;">
            <h2>Anda belum pernah melakukan pembelian.</h2>
            <a href="/" class="btn btn-primary">Mulai Belanja</a>
        </div>

        <div id="order-list-container" class="order-list-container" style="display:none;">
        </div>

        <div id="order-pagination-controls" class="pagination-controls">
        </div>

        <div id="detail-modal" class="modal-overlay" style="display:none;">
            <div class="modal-content">
            </div>
        </div>
    </div>

    <div id="pagination-controls" class="pagination-controls">
    </div>

    <script src="/script/toast.js"></script>
    <script src="/script/order_history.js"></script>
</body>

</html>