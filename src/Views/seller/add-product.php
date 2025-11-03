<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8" />
    <title>Tambah Produk Baru</title>
    <link rel="stylesheet" href="/style/navbar.css" />
    <link rel="stylesheet" href="/style/toast.css" />
    <link rel="stylesheet" href="/style/add-product.css" />
    <!-- Quill .js -->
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
                <h2>Tambah Produk Baru</h2>
            </div>

            <form id="addProductForm" class="form-grid" enctype="multipart/form-data">
                <div class="form-card">
                    <div class="form-group">
                        <label class="form-label" for="product_name">Nama Produk <span class="required" max="200">*</span></label>
                        <input id="product_name" type="text" name="product_name" class="form-input" placeholder="Contoh: Smartphone Android 5G" required />
                    </div>

                    <div class="form-group">
                        <label class="form-label" for="category">Kategori <span class="required">*</span></label>
                        <div id="category-filter-list">
                            <?php if ($categories): ?>
                                <?php foreach ($categories as $k => $v): ?>
                                    <div class="checkbox-wrapper-13">
                                    <input id="<?= $k?>" type="checkbox" name="category" value="<?= htmlspecialchars($v->category_id, ENT_QUOTES, 'UTF-8') ?>"/>
                                    <label for="<?= $k ?>"><?= htmlspecialchars($v->name) ?></label>
                                    </div>
                                <?php endforeach; ?>
                            <?php endif; ?>
                        </div>
                    </div>

                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label" for="price">Harga (Rp) <span class="required">*</span></label>
                            <input id="price" type="number" name="price" class="form-input" min="1000" placeholder="min: 1000" step="1" required  />
                        </div>

                        <div class="form-group">
                            <label class="form-label" for="stock">Stok <span class="required">*</span></label>
                            <input id="stock" type="number" name="stock" class="form-input" placeholder="0" min="0" step="1" required />
                        </div>
                    </div>

                    <div class="form-group">
                        <label class="form-label" for="descInput">Deskripsi Produk</label>

                        <!-- Quill Editor -->
                        <div id="editor"></div>
                        <input type="hidden" name="description" id="descInput" max="2000" >
                    </div>

                    <div class="button-group">
                        <button type="button" class="btn btn-secondary" onclick="window.location.href='/seller/products'">Batal</button>
                        <button type="submit" class="btn btn-primary">Simpan Produk</button>
                    </div>
                </div>

                <aside class="image-sidebar">
                    <h3>Foto Produk</h3>
                    <label for="main_image_path" class="image-upload-area" aria-label="Upload foto produk">
                        <input type="file" name="main_image_path" accept="image/*"  style="display: none;" />
                        <div class="image-upload-content">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                            </svg>
                            <p class="upload-text">Klik untuk upload foto</p>
                            <p class="upload-size">Max 2MB</p>
                        </div>
                    </label>
                </aside>
            </form>

            <div id="notifBox" class="hidden"></div>
        </div>
    </main>

    <script src="https://cdn.jsdelivr.net/npm/quill@2.0.3/dist/quill.min.js"></script>
    <script src="/script/toast.js"></script>
    <script src="/script/add_product.js"></script>
</body>
</html>