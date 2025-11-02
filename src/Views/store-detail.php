<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="stylesheet" href="/style/navbar.css" />
    <link rel="stylesheet" href="/style/toast.css" />
    <link rel="stylesheet" href="/style/product-discovery.css" />
    <link rel="stylesheet" href="/style/store-detail.css" />
    <title><?= htmlspecialchars($title ?? 'Store Detail') ?></title>
</head>

<body>
    <header>
        <?php include __DIR__ . '/components/navbar.php'; ?>
    </header>

    <div class="store-detail-page">
        <header class="store-profile">
            <img src="<?= $store_logo_path ?? '/public/images/default_store_logo.png' ?>" alt="<?= htmlspecialchars($store_name) ?> Logo" class="store-logo">
            <div class="store-info-text">
                <h1 id="store-name-header"><?= htmlspecialchars($store_name) ?></h1>
                <p id="store-description-text"><?= htmlspecialchars($store_description) ?></p>
            </div>
        </header>

        <hr>

        <section class="store-catalog">
            <h2>Katalog Produk</h2>

            <div class="search-controls">
                <input type="search" id="product-search" placeholder="Cari produk di toko ini..." onkeyup="debounceSearchStore()">

                <div id="filter-controls-store">
                </div>

                <label for="limit-select-store">Tampilkan:</label>
                <select id="limit-select-store" onchange="fetchStoreProducts()">
                    <option value="4">4</option>
                    <option value="8" selected>8</option>
                    <option value="12">12</option>
                    <option value="20">20</option>
                </select>
            </div>

            <div id="store-product-grid" class="product-grid">
            </div>

            <div id="store-empty-state" class="empty-state" style="display:none;">
                <h2>Produk tidak ditemukan</h2>
            </div>

            <div id="store-pagination-controls" class="pagination-controls">
            </div>
        </section>
    </div>

    <script>
        const STORE_ID = <?= $store_id ?>;
        const IS_LOGGED_IN = <?= json_encode(!empty($_SESSION['login'])) ?>;
    </script>

    <script src="/script/store_detail.js"></script>
    <script src="/script/toast.js"></script>
</body>

</html>