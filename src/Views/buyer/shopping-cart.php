<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="Halaman shopping cart buyer Nimonspedia">
    <title><?= htmlspecialchars($title ?? 'Buyer - Shopping Cart') ?></title>
    <link rel="stylesheet" href="/style/toast.css">
    <link rel="stylesheet" href="/style/navbar.css">
    <link rel="stylesheet" href="/style/seller-modal.css">
    <link rel="stylesheet" href="/style/product-detail.css">
    <link rel="stylesheet" href="/style/shopping-cart.css">
</head>

<body>

    <?php include __DIR__ . '/../components/navbar.php'; ?>

    <div class="shopping-cart-page">
        <h2>Keranjang Belanja</h2>

        <main class="main-cart-content">
            <div id="cart-loading" class="loading-state">
                <div class="loader-spinner"></div>
                <p>Memuat keranjang Anda...</p>
            </div>


            <div id="cart-content-wrapper" class="cart-content-wrapper">
                <div id="cart-empty-state" class="empty-state">
                    <h2>Keranjang Anda kosong!</h2>
                    <p>Ayo jelajahi produk-produk menarik di Nimonspedia.</p>
                    <a href="/" class="btn btn-primary btn-lg">Mulai Belanja</a>
                </div>

                <section id="cart-items-list" class="cart-items-list">
                </section>

                <aside class="cart-summary-panel">
                    <h3>Ringkasan Belanja</h3>
                    <div class="summary-details">
                        <p>Total Item Unik: <span id="summary-unique-items">0</span></p>
                        <div class="summary-grand-total">
                            <h4>Grand Total:</h4>
                            <h4 id="summary-grand-total-price">Rp 0</h4>
                        </div>
                    </div>

                    <button id="checkout-button" class="btn btn-primary btn-lg" disabled onclick="window.location.href='/checkout'">
                        Lanjut ke Checkout
                    </button>

                    <p id="checkout-disabled-reason" class="text-danger"></p>
                </aside>
            </div>
        </main>
    </div>
    <div id="confirmModal" class="modal hidden">
        <div class="modal-content">
            <p>Apakah anda yakin ingin menghapus barang dari cart?</p>
            <div class="modal-actions">
                <button id="confirmYes">Ya</button>
                <button id="confirmNo">Tidak</button>
            </div>
        </div>
    </div>

    <script src="/script/toast.js"></script>
    <script src="/script/shopping_cart.js"></script>
</body>

</html>