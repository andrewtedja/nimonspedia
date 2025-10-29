<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title><?= htmlspecialchars($title ?? 'Seller - Product Management') ?></title>
    <link rel="stylesheet" href="/style/product-management.css">
</head>
<body>
    <main>
        <h1>Kelola Produk</h1>
        
        <div class="toolbar">
            <input 
                type="text" 
                id="searchInput" 
                placeholder="Cari produk..."
                value="<?= htmlspecialchars($search ?? '') ?>"
            >

            <form method="GET" action="/seller/products" id="filterForm">
                <label for="category_id">Filter by Category:</label>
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
        </div>
        
        <section class="table-container">
            <?php if (empty($products)) : ?>
                <p>No products yet.</p>
                <a href="/seller/products/add">Tambah Produk Pertama</a>
            <?php else : ?>
                <table id="product-table">
                    <thead>
                        <tr>
                            <th>Produk</th>
                            <th>Kategori</th>
                            <th>Harga</th>
                            <th>Stok</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach ($products as $p): ?>
                            <tr data-id="<?= htmlspecialchars($p->product_id) ?>">
                                <td>
                                    <img 
                                        src="<?= htmlspecialchars($p->main_image_path) ?>" 
                                        alt="<?= htmlspecialchars($p->product_name) ?>"
                                    >
                                    <?= htmlspecialchars($p->product_name) ?>
                                </td>
                                <td><?= htmlspecialchars($p->category ?? '-') ?></td>
                                <td><?= number_format($p->price) ?></td>
                                <td><?= htmlspecialchars($p->stock) ?></td>
                                <td></td> 
                                <td>
                                    <button class="edit-btn">Edit</button>
                                    <button class="delete-btn">Delete</button>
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

    </main>

    <script src="/script/product-management.js"></script>

</body>
</html>
