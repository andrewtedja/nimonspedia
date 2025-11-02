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

    <header class="store-header">
        <div class="store-profile">
            <img src="<?= $store_logo_path ?? '/public/images/default_store_logo.png' ?>" alt="<?= htmlspecialchars($store_name) ?> logo" class="store-logo">
            <div class="store-info-text">
                <h1 id="store-name-header"><?= htmlspecialchars($store_name) ?></h1>
                <div class="store-description-container">
                    <input type="checkbox" id="toggle-description" class="read-more-toggle">
                    <p id="store-description-text">
                        <?= htmlspecialchars($store_description) ?>
                    </p>
                    <label for="toggle-description" class="read-more-button"></label>
                </div>
            </div>
        </div>
    </header>

    <div class="discovery-layout">
        <aside class="sidebar-filter">
            <h3>Filter</h3>
            <button id="toggle-filter-btn" class="btn filter-toggle-mobile">Tampilkan Filter</button>
            <div id="filter-content" class="filter-content">

                <div class="filter-group">
                    <h4>Kategori</h4>
                    <div id="category-filter-list">
                        <?php if ($category): ?>
                            <?php foreach ($category as $k => $v): ?>
                                <div class="checkbox-wrapper-13">
                                <input id="<?= $k?>" type="checkbox" name="category" value="<?= htmlspecialchars($v->name, ENT_QUOTES, 'UTF-8') ?>"/>
                                <label for="<?= $k ?>"><?= htmlspecialchars($v->name) ?></label>
                                </div>
                            <?php endforeach; ?>
                        <?php endif; ?>
                    </div>
                </div>

                <div class="filter-group">
                    <h4>Rentang Harga (Rp)</h4>
                    <input type="number" id="min-price" placeholder="Harga Minimum" value="" min="0" onchange="debounceFetch()">
                    <input type="number" id="max-price" placeholder="Harga Maksimum" value="" min="0" onchange="debounceFetch()">
                </div>

                <div class="filter-button-group">
                    <button id="reset-filter-btn" class="btn btn-secondary" onclick="resetFilters()">Reset</button>
                    <button id="apply-filter-btn" class="btn btn-primary" onclick="fetchStoreProducts()">Terapkan</button>
                </div>
            </div>
        </aside>

        <section class="main-content">
            <div class="search-controls">
                <input type="search" id="product-search" placeholder="Cari produk berdasarkan nama..." onkeyup="debounceSearchStore()">

                <label for="limit-select">Tampilkan per halaman:</label>
                <select id="limit-select" onchange="fetchStoreProducts()">
                    <option value="4">4</option>
                    <option value="8" selected>8</option>
                    <option value="12">12</option>
                    <option value="20">20</option>
                </select>
            </div>

            <div id="product-grid" class="product-grid">
            </div>

            <div id="empty-state" class="empty-state" style="display:none;">
                <h2>Barang tidak ditemukan</h2>
                <p>Coba ubah kata kunci pencarian atau hapus filter Anda.</p>
            </div>

            <div id="pagination-controls" class="pagination-controls">
            </div>
        </section>
    </div>

    <script>
        const IS_LOGGED_IN = <?= json_encode(!empty($_SESSION['login'])) ?>;
        const STORE_ID = <?= $store_id ?>;
    </script>

    <script src="/script/store_detail.js"></script>
    <script src="/script/toast.js"></script>
</body>

</html>