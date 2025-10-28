<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title><?= htmlspecialchars($title ?? 'Seller - Product Management') ?></title>
    <link rel="stylesheet" href="/style/product-management.css">
</head>
<body>
    <h2>Kelola Produk</h2>
    
    <form method="GET" action="/seller/products">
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

    <?php if (empty($products)) : ?>
        <p>No products yet. <a href="/seller/products/add">Add your first product</a></p>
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
                // Todo: status
                <?php foreach ($products as $p): ?>
                    <tr data-id="<?= htmlspecialchars($p->product_id) ?>">
                        <td><?= htmlspecialchars($p->product_name) ?></td>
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

    <script>
        document.addEventListener("DOMContentLoaded", function() {
            const deleteButtons = document.querySelectorAll(".delete-btn");

            deleteButtons.forEach(btn => {
                btn.addEventListener("click", function() {
                    const row = btn.closest("tr");
                    const productId = row.dataset.id;

                    if (confirm("Are you sure you want to delete this product?")) {
                        const xhr = new XMLHttpRequest();
                        xhr.open("DELETE", "/api/seller/products/" + productId, true);
                        xhr.onload = function() {
                            if (xhr.status === 200) {
                                alert("Product deleted successfully");
                                window.location.reload(); 
                            } else {
                                alert("Failed to delete product");
                            }
                        };
                        xhr.send();
                    }
                });
            });
        });
        </script>
</body>
</html>
