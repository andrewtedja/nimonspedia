<?php

namespace App\Handlers\API;

use App\Core\Request;
use App\Core\HTTPStatusCode;
use App\Handlers\AbstractAPIHandler;
use App\Services\ProductService;

use App\Core\Paginator;
use App\Core\Validator;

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

            $data = [
                'product_name' => $request->form('product_name', 'New Product'),
                'description' => Validator::sanitizeRichText($request->form("description", "")),
                'price' => (float)$request->form("price", 1000),
                'stock' => (int)$request->form('stock', 0),
                'main_image_path' => $filePath,
                'store_id' => $storeId
            ];

            // Handle categories
            $categoryIds = $request->form('categories', []);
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
            try {
                $success = $this->productService->deleteProduct($productId, $sellerId);
                
                if ($success) {
                    $this->json(HTTPStatusCode::from(200), 'Product deleted successfully');
                } else {
                    $this->json(HTTPStatusCode::from(500), 'Failed to delete product');
                }
            } catch (\Exception $serviceException) {
                // Error dari service (misal: unauthorized, pending orders, dll)
                $this->json(
                    HTTPStatusCode::from(400), 
                    $serviceException->getMessage()
                );
            }
        } catch (\Exception $e) {
            $this->json(HTTPStatusCode::from(500), $e->getMessage());
        }
    }

    public function handleUpdateProduct(Request $request): void
    {
        if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'SELLER') {
            $this->json(HTTPStatusCode::from(401), 'Unauthorized');
            return;
        }

        try {
            $productId = (int) $request->params('id');
            if (!$productId) {
                throw new \Exception("Invalid product ID");
            }

            $sellerId = $_SESSION['user_id'];
            $product = $this->productService->getProductByIdAndSeller($productId, $sellerId);

            if (!$product) {
                throw new \Exception("Product not found or unauthorized");
            }

            // Handle file upload if exists
            $filePath = $product->main_image_path; // Keep existing path by default
            if (isset($_FILES['main_image_path']) && $_FILES['main_image_path']['error'] === UPLOAD_ERR_OK) {
                $file = $_FILES['main_image_path'];
                $allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
                $allowedExts = ['jpg', 'jpeg', 'png', 'webp'];

                $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
                if (!in_array($file['type'], $allowedTypes) || !in_array($ext, $allowedExts)) {
                    throw new \Exception("Format file tidak didukung");
                }

                if ($file['size'] > 2 * 1024 * 1024) {
                    throw new \Exception("Ukuran file maksimal 2MB");
                }

                // Delete old image
                if ($product->main_image_path) {
                    $oldPath = $_SERVER['DOCUMENT_ROOT'] . $product->main_image_path;
                    if (file_exists($oldPath)) {
                        unlink($oldPath);
                    }
                }

                // Upload new image
                $uploadDir = $_SERVER['DOCUMENT_ROOT'] . '/uploads/products/';
                $slug = preg_replace('/[^a-z0-9]+/i', '-', strtolower($_POST['product_name']));
                $filename = $slug . '-' . uniqid() . '.' . $ext;
                $filePath = '/uploads/products/' . $filename;

                if (!move_uploaded_file($file['tmp_name'], $_SERVER['DOCUMENT_ROOT'] . $filePath)) {
                    throw new \Exception("Gagal upload file");
                }
            }

            $data = [
                'product_id' => $productId,
                'product_name' => $request->form('product_name', 'New Product'),
                'description' => Validator::sanitizeRichText($request->form("description", "")),
                'price' => (float)$request->form("price", 1000),
                'stock' => (int)$request->form('stock', 0),
                'main_image_path' => $filePath,
                'store_id' => $product->store_id
            ];

            $categoryIds = $request->form('categories', []);

            $success = $this->productService->updateProduct($data, $categoryIds);

            $this->json(
                HTTPStatusCode::from($success ? 200 : 400),
                $success ? 'Product updated successfully' : 'Failed to update product'
            );
        } catch (\Exception $e) {
            $this->json(HTTPStatusCode::from(400), $e->getMessage());
        }
    }
}