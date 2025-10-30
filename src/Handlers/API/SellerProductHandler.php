<?php

namespace App\Handlers\API;

use App\Core\Request;
use App\Core\HTTPStatusCode;
use App\Handlers\AbstractAPIHandler;
use App\Services\ProductService;

use App\Core\Paginator;

class SellerProductHandler extends AbstractAPIHandler
{

    public function __construct(
        private ProductService $productService
    )
    {
        parent::__construct();
    }

    public function handleCreateProduct(Request $request): void
    {
        if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'SELLER') {
            $this->json(HTTPStatusCode::from(401), 'Unauthorized');
            return;
        }

        try {
            // File validation
            if (!isset($_FILES['main_image_path']) || $_FILES['main_image_path']['error'] !== UPLOAD_ERR_OK) {
                throw new \Exception("Foto produk wajib diupload");
            }

            $file = $_FILES['main_image_path'];
            $allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
            $allowedExts = ['jpg', 'jpeg', 'png', 'webp'];
            
            $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
            if (!in_array($file['type'], $allowedTypes) || !in_array($ext, $allowedExts)) {
                throw new \Exception("Format file tidak didukung");
            }

            if ($file['size'] > 2 * 1024 * 1024) { // 2MB
                throw new \Exception("Ukuran file maksimal 2MB");
            }

            // Upload directory
            $uploadDir = $_SERVER['DOCUMENT_ROOT'] . '/uploads/products/';
            if (!is_dir($uploadDir)) {
                mkdir($uploadDir, 0755, true);
            }

            // Generate filename
            $slug = preg_replace('/[^a-z0-9]+/i', '-', strtolower($_POST['product_name']));
            $filename = $slug . '-' . uniqid() . '.' . $ext;
            $filePath = '/uploads/products/' . $filename;
            
            if (!move_uploaded_file($file['tmp_name'], $_SERVER['DOCUMENT_ROOT'] . $filePath)) {
                throw new \Exception("Gagal upload file");
            }

            // Get seller's store ID
            $sellerId = $_SESSION['user_id'];
            $storeId = $this->productService->getStoreIdBySeller($sellerId);

            // Prepare product data
            $data = [
                'product_name' => $_POST['product_name'],
                'description' => $_POST['description'] ?? '',
                'price' => (float)$_POST['price'],
                'stock' => (int)$_POST['stock'],
                'main_image_path' => $filePath,
                'store_id' => $storeId
            ];

            // Handle categories
            $categoryId = $_POST['category_id'] ?? null;
            $categoryIds = $categoryId ? [(int)$categoryId] : [];

            $productId = $this->productService->createProduct($data, $categoryIds);
            
            $this->json(HTTPStatusCode::from(201), 'Product created successfully', ['product_id' => $productId]);
        } catch (\Exception $e) {
            $this->json(HTTPStatusCode::from(400), $e->getMessage());
        }
    }


    public function handleGetSellerProducts(Request $request): void
    {
        if (
            !isset($_SESSION['user_id']) ||
            !isset($_SESSION['role']) ||
            $_SESSION['role'] !== 'SELLER'
        ) {
            $this->json(HTTPStatusCode::from(401), 'Unauthorized');
            return;
        }

        try {
            $sellerId = $_SESSION['user_id'];
            $categoryId = $request->query('category_id');

            $products = $this->productService->getProductsBySeller($sellerId, $categoryId);
            $this->json(HTTPStatusCode::from(200), 'Success', $products);
        } catch (\Exception $e) {
            $this->json(HTTPStatusCode::from(500), $e->getMessage());
        }
    }

    public function handleDeleteProductById(Request $request): void
    {
        if (
            empty($_SESSION['user_id']) ||
            ($_SESSION['role'] ?? null) !== 'SELLER'
        ) {
            $this->json(HTTPStatusCode::from(401), 'Unauthorized');
            return;
        }

        try {
            $productId = (int) $request->params('id');
            if (!$productId) {
                $this->json(HTTPStatusCode::from(400), 'Missing product_id');
                return;
            }

            // Get seller's store ID
            $sellerId = $_SESSION['user_id'];
            $success = $this->productService->deleteProduct($productId, $sellerId);
            
            $this->json(
                HTTPStatusCode::from($success ? 200 : 400),
                $success ? 'Product deleted successfully' : 'Failed to delete product'
            );
        } catch (\Exception $e) {
            $this->json(HTTPStatusCode::from(500), $e->getMessage());
        }
    }
}