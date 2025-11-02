<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title><?= htmlspecialchars($title ?? 'Buyer - Checkout') ?></title>
    <link rel="stylesheet" href="/style/toast.css">
    <link rel="stylesheet" href="/style/product-detail.css">
    <link rel="stylesheet" href="/style/checkout.css">
</head>

<body>
    <header>
        <?php include __DIR__ . '/../components/navbar.php'; ?>
    </header>

    <div class="checkout-page">
        <h2>Konfirmasi Checkout</h2>

        <!-- Loading State Area -->
        <div id="checkout-loading" class="loading-state">
            <div class="loader-spinner"></div>
            <p>Memuat ringkasan transaksi...</p>
        </div>

        <!-- Konten Checkout (Akan diisi oleh JS) -->
        <div id="checkout-content" style="display: none;">

            <div class="checkout-layout">

                <!-- Kolom Kiri: Ringkasan Order dan Alamat -->
                <section class="order-summary">
                    <h3>1. Alamat Pengiriman</h3>
                    <div class="shipping-info-card">
                        <p id="shipping-address-text"><?= htmlspecialchars($userAddress) ?></p>
                        <button id="edit-address-btn" class="btn btn-sm" onclick="openAddressModal()">Ubah Alamat</button>
                        <!-- Catatan: Alamat ini harus dapat diubah di sini dan data yang diubah
                         akan dikirim ke API /process, namun tidak mengubah profil user permanen. -->
                    </div>

                    <h3>2. Item Pesanan</h3>
                    <div id="item-summary-list">
                        <!-- Ringkasan item per toko akan dirender di sini -->
                    </div>
                </section>

                <!-- Kolom Kanan: Detail Pembayaran -->
                <aside class="payment-details-panel">
                    <h3>Detail Pembayaran</h3>

                    <!-- Balance Info -->
                    <div class="balance-info-box">
                        <p>Balance Anda Saat Ini:</p>
                        <h4 id="current-balance" class="price-normal"></h4>
                        <hr>
                        <p>Total Pembayaran Order:</p>
                        <h4 id="order-grand-total" class="price-total">Rp 0</h4>
                        <hr>
                        <p>Sisa Balance Setelah Checkout:</p>
                        <h4 id="remaining-balance" class="price-warning">Rp 0</h4>
                    </div>

                    <!-- Warning/Top-up Link -->
                    <div id="balance-warning" class="alert warning" style="display:none;">
                        Balance tidak cukup. <a href="#">Top-up Balance</a>
                    </div>

                    <!-- Tombol Konfirmasi -->
                    <button id="confirm-checkout-btn" class="btn btn-primary btn-lg btn-sm" disabled onclick="openConfirmationModal()">
                        Bayar Sekarang
                    </button>
                </aside>
            </div>
        </div>
    </div>

    <div id="confirmation-modal" class="modal-overlay" style="display:none;">
        <div class="modal-content">
            <h4>Konfirmasi Pembelian</h4>
            <p>Anda akan membayar <strong id="modal-grand-total">Rp 0</strong> dari Balance Anda.</p>
            <p>Setelah ini, pesanan Anda akan menunggu konfirmasi penjual.</p>
            <div class="modal-actions">
                <button class="cancel btn btn-secondary" onclick="closeConfirmationModal()">Batal</button>
                <button id="modal-process-btn" class="accept btn btn-primary">Ya, Proses Pembayaran</button>
            </div>
        </div>
    </div>

    <div id="address-modal" class="modal-overlay" style="display:none;">
        <div class="modal-content">
            <h4>Ubah Alamat Pengiriman</h4>
            <textarea id="temp-shipping-address" rows="4"><?= htmlspecialchars($userAddress) ?></textarea>
            <div class="modal-actions">
                <button class="cancel btn btn-secondary" onclick="closeAddressModal()">Batal</button>
                <button class="accept btn btn-primary" onclick="saveAddress()">Simpan Alamat</button>
            </div>
        </div>
    </div>


    <script>
        let balance = <?= $userBalance ?>;
        let address = "<?= $userAddress ?>";
    </script>
    <script src="/script/toast.js"></script>
    <script src="/script/checkout.js"></script>
</body>

</html>