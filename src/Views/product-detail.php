<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="Halaman detail produk Nimonspedia">
    <link rel="stylesheet" href="/style/navbar.css" />
    <link rel="stylesheet" href="/style/toast.css" />
    <link rel="stylesheet" href="/style/product-detail.css" />
    <title><?= htmlspecialchars($title ?? 'Product Detail') ?></title>
</head>

<body>

    <?php include __DIR__ . '/components/navbar.php'; ?>

    <div class="product-detail-page">
        <div id="product-skeleton" class="product-skeleton">
            <div class="skeleton-main-info">
                <div class="skeleton-image large"></div>
                <div class="skeleton-info">
                    <div class="skeleton-text title"></div>
                    <div class="skeleton-text price"></div>
                    <div class="skeleton-text short"></div>
                    <div class="skeleton-text short mt-2"></div>
                    <div class="skeleton-text short w-50"></div>
                </div>
            </div>
            <div class="skeleton-description">
                <h4 class="skeleton-text w-30"></h4>
                <div class="skeleton-text long"></div>
                <div class="skeleton-text long"></div>
                <div class="skeleton-text short w-75"></div>
            </div>
        </div>

        <div id="product-content" style="display: none;">
        </div>
    </div>

    <script>
        const IS_LOGGED_IN = <?= json_encode(!empty($_SESSION['login'])) ?>;
        const PRODUCT_ID = <?= $product_id ?>;
    </script>

    <script src="/script/product_detail.js"></script>
    <script src="/script/toast.js"></script>

</body>

</html>