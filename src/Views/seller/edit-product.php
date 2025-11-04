<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8" />
    <title>Edit Produk</title>
    <link rel="stylesheet" href="/style/seller-modal.css" />
    <link rel="stylesheet" href="/style/edit-product.css" />
    <link rel="stylesheet" href="/style/add-product.css" />
    <link rel="stylesheet" href="/style/toast.css" />
    <link rel="stylesheet" href="/style/navbar.css" />
    <link href="https://cdn.jsdelivr.net/npm/quill@2.0.3/dist/quill.snow.css" rel="stylesheet" />
</head>
<body>
    <header>
        <?php include __DIR__ . '/../components/navbar.php'; ?>
    </header>
    <main class="add-product-container">
        <div class="add-product-inner">
            <div class="add-product-header">
                <button type="button" class="back-button" aria-label="Kembali" onclick="window.location.href='/seller/products'">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
                <h2>Edit Produk</h2>
            </div>

            <form id="editProductForm" class="form-grid" enctype="multipart/form-data">
                <input type="hidden" name="product_id" value="<?= htmlspecialchars($product->product_id) ?>">

                <div class="form-card">
                    <div class="form-group">
                        <label class="form-label" for="product_name">Nama Produk <span class="required">*</span></label>
                        <input id="product_name" type="text" name="product_name" class="form-input" value="<?= htmlspecialchars($product->product_name) ?>" required />
                    </div>

                    <div class="form-group">
                        <label class="form-label" for="category">Kategori <span class="required">*</span></label>
                        <div id="category-filter-list">
                            <?php if ($categories): ?>
                                <?php foreach ($categories as $k => $v): ?>
                                    <div class="checkbox-wrapper-13">
                                    <input id="<?= $k?>" type="checkbox" name="category" <?=in_array($v->category_id, $selectedCategory) ? 'checked' : '' ?> value="<?= htmlspecialchars($v->category_id, ENT_QUOTES, 'UTF-8') ?>"/>
                                    <label for="<?= $k ?>"><?= htmlspecialchars($v->name) ?></label>
                                    </div>
                                <?php endforeach; ?>
                            <?php endif; ?>
                        </div>
                    </div>

                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label" for="price">Harga (Rp) <span class="required">*</span></label>
                            <input id="price" type="number" name="price" class="form-input" value="<?= htmlspecialchars($product->price) ?>" min="1000" required />
                        </div>

                        <div class="form-group">
                            <label class="form-label" for="stock">Stok <span class="required">*</span></label>
                            <input id="stock" type="number" name="stock" class="form-input" value="<?= htmlspecialchars($product->stock) ?>" min="0" required />
                        </div>
                    </div>

                    <div class="form-group">
                        <label class="form-label" for="descInput">Deskripsi Produk</label>
                        <div id="editor"><?= $product->description ?></div>
                        <input type="hidden" name="description" id="descInput">
                    </div>

                    <div class="button-group">
                        <button type="button" class="btn btn-secondary" onclick="window.location.href='/seller/products'">Batal</button>
                        <button type="submit" class="btn btn-primary">Simpan Perubahan</button>
                    </div>
                </div>

                <aside class="image-sidebar">
                    <h3>Foto Produk</h3>
                    <div class="image-upload-area">
                        <input type="file" name="main_image_path" accept="image/*" style="display: none;" />
                        <?php if ($product->main_image_path): ?>
                            <img src="<?= htmlspecialchars($product->main_image_path) ?>" alt="Current product image" class="preview-image" onerror="this.src='/assets/placeholder.jpg'">
                            <p class="preview-text">Klik untuk ganti foto</p>
                        <?php else: ?>
                            <div class="image-upload-content">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                                </svg>
                                <p>Klik untuk upload foto</p>
                            </div>
                        <?php endif; ?>
                    </div>
                </aside>
            </form>

            <div id="confirmModal" class="modal hidden">
                <div class="modal-content">
                    <p>Apakah anda yakin ingin menyimpan perubahan?</p>
                    <div class="modal-actions">
                        <button id="confirmYes">Ya</button>
                        <button id="confirmNo">Tidak</button>
                    </div>
                </div>
            </div>
        </div>
    </main>

    <script src="https://cdn.jsdelivr.net/npm/quill@2.0.3/dist/quill.min.js"></script>
    <script src="/script/toast.js"></script>
    <script src="/script/edit_product.js"></script>
</body>
</html>