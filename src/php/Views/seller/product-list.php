<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title><?= htmlspecialchars($title ?? 'Seller - Product Management') ?></title>
    <link rel="stylesheet" href="/style/seller-modal.css">
    <link rel="stylesheet" href="/style/product-management.css">
    <link rel="stylesheet" href="/style/toast.css" />
    <link rel="stylesheet" href="/style/navbar.css" />
</head>
<body>
    <?php include __DIR__ . '/../components/navbar.php'; ?>
    <main>
        <div class="header-bar">
            <h1>Kelola Produk</h1>
            <a href="/seller/products/new" class="add-product-btn">  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="18" height="18">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                </svg> Tambah Produk Baru</a>
        </div>

        <div class="toolbar">
            <input
                type="text"
                id="searchInput"
                placeholder="Cari produk..."
                value="<?= htmlspecialchars($search ?? '') ?>"
            >

            <form method="GET" action="/seller/products" id="filterForm">
                <?php if (!empty($sort)): ?>
                    <input type="hidden" name="sort" value="<?= htmlspecialchars($sort) ?>">
                <?php endif; ?>
                <?php if (!empty($search)): ?>
                    <input type="hidden" name="search" value="<?= htmlspecialchars($search) ?>">
                <?php endif; ?>

                <select name="category_id" id="category_id" onchange="this.form.submit()">
                    <option value="">Semua Kategori</option>
                    <?php foreach ($categories as $cat): ?>
                        <option value="<?= $cat->category_id ?>"
                            <?= ($selectedCategory == $cat->category_id) ? 'selected' : '' ?>>
                            <?= htmlspecialchars($cat->name) ?>
                        </option>
                    <?php endforeach; ?>
                </select>
            </form>
             <form method="GET" action="/seller/products" id="sortForm">
                <?php if (!empty($selectedCategory)): ?>
                    <input type="hidden" name="category_id" value="<?= $selectedCategory ?>">
                <?php endif; ?>
                <?php if (!empty($search)): ?>
                    <input type="hidden" name="search" value="<?= htmlspecialchars($search) ?>">
                <?php endif; ?>

                <select name="sort" id="sort" onchange="this.form.submit()">
                    <option value="">Urutkan: Nama (A-Z)</option>
                    <option value="name_asc" <?= ($sort ?? '') === 'name_asc' ? 'selected' : '' ?>>Nama (A-Z)</option>
                    <option value="name_desc" <?= ($sort ?? '') === 'name_desc' ? 'selected' : '' ?>>Nama (Z-A)</option>
                    <option value="price_asc" <?= ($sort ?? '') === 'price_asc' ? 'selected' : '' ?>>Harga (Terendah)</option>
                    <option value="price_desc" <?= ($sort ?? '') === 'price_desc' ? 'selected' : '' ?>>Harga (Tertinggi)</option>
                    <option value="stock_asc" <?= ($sort ?? '') === 'stock_asc' ? 'selected' : '' ?>>Stok (Terendah)</option>
                    <option value="stock_desc" <?= ($sort ?? '') === 'stock_desc' ? 'selected' : '' ?>>Stok (Tertinggi)</option>
                </select>
            </form>
        </div>

        <section class="table-container">
            <?php if (empty($products)) : ?>
                <p>No products yet.</p>
                <a href="/seller/products/new" class="add-product-btn">Tambah Produk Pertama</a>
            <?php else : ?>
                <table id="product-table">
                    <thead>
                        <tr>
                            <th>Produk</th>
                            <th>Kategori</th>
                            <th>Harga</th>
                            <th>Stok</th>
                            <!-- <th>Status</th> -->
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                    <?php foreach ($products as $p): ?>
                        <tr data-id="<?= htmlspecialchars($p->product_id) ?>">
                            <td data-label="Produk">
                                <img
                                    src="<?= htmlspecialchars($p->main_image_path) ?>"
                                    alt="<?= htmlspecialchars($p->product_name) ?>"
                                    onerror="this.src='/assets/placeholder.jpg'"
                                >
                                <?= htmlspecialchars($p->product_name) ?>
                            </td>
                            <td data-label="Kategori"><?= htmlspecialchars($p->category ?? '-') ?></td>
                            <td data-label="Harga">Rp <?= number_format($p->price, 0, ',', '.') ?></td>
                            <td data-label="Stok"><?= htmlspecialchars($p->stock) ?></td>
                            <!-- <td data-label="Order Status">
                            </td> -->

                            <td data-label="Actions">
                                <a href="/seller/edit?product_id=<?= htmlspecialchars($p->product_id) ?>" class="edit-btn" title="Edit">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M12 20h9" />
                                        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
                                    </svg>
                                </a>

                                <button class="delete-btn" title="Delete">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                                        <polyline points="3 6 5 6 21 6" />
                                        <path d="M19 6l-2 14H7L5 6" />
                                        <path d="M10 11v6M14 11v6M9 6V4h6v2" />
                                    </svg>
                                </button>
                                <button class="auction-btn"
                                    data-id="<?= $p->product_id ?>"
                                    data-name="<?= htmlspecialchars($p->product_name) ?>"
                                    title="Auction">
                                    <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24">
                                    <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 10h16m-8-3V4M7 7V4m10 3V4M5 20h14a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1Zm3-7h.01v.01H8V13Zm4 0h.01v.01H12V13Zm4 0h.01v.01H16V13Zm-8 4h.01v.01H8V17Zm4 0h.01v.01H12V17Zm4 0h.01v.01H16V17Z"/>
                                    </svg>
                                </button>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
                </table>
            <?php endif; ?>
        </section>
        <div id="confirmModal" class="modal hidden">
            <div class="modal-content">
                <p>Apakah anda yakin ingin menghapus produk ini?</p>
                <div class="modal-actions">
                <button id="confirmYes">Ya</button>
                <button id="confirmNo">Tidak</button>
                </div>
            </div>
        </div>
        <!-- Auction Modal -->
<div id="auctionModal" class="modal hidden">
    <div class="modal-content">
        <h2>Set Auction for Product</h2>

        <form id="auctionForm">
            <input type="hidden" id="auctionProductId">

            <label>Jam Mulai Lelang</label>
            <input type="datetime-local" id="auctionStartTime" required>

            <label>Kuantitas Barang</label>
            <input type="number" id="auctionQty" min="1" required>

            <label>Minimum Increment</label>
            <input type="number" id="auctionIncrement" min="1" required>

            <label>Starting Price</label>
            <input type="number" id="auctionStartPrice" min="1" required>

            <button type="submit" class="save-auction-btn">Simpan</button>
            <button type="button" id="auctionCancelBtn">Batal</button>
        </form>

        <div id="auctionResult" class="hidden">
            <h3>Lelang sedang berlangsung</h3>
            <button type="button" id="closeBtn" class="close-auction-btn">Tutup</button>
            <!-- <p><strong>Pemenang:</strong> <span id="auctionWinner"></span></p>
            <p><strong>Harga Akhir:</strong> <span id="auctionFinalPrice"></span></p>

            <button type="new" class="save-auction-btn">Simpan</button>
            <button type="button" id="auctionCancelBtn">Batal</button> -->
        </div>
    </div>
</div>


        <!-- TOAST -->
        <?php if (isset($_GET['success'])): ?>
        <script>
        document.addEventListener("DOMContentLoaded", () => {
            showToast("Produk berhasil ditambahkan!", "success");
        });
        </script>
        <?php elseif (isset($_GET['error'])): ?>
        <script>
        document.addEventListener("DOMContentLoaded", () => {
            showToast("Gagal menambahkan produk.", "error");
        });
        </script>
        <?php endif; ?>

    </main>

    <script src="/script/toast.js"></script>
    <script src="/script/product-management.js"></script>
</body>
</html>
