<?php

namespace App\Services;

use App\Models\Category;
use App\Models\Product;
use App\Core\Paginator;
use App\Repositories\ProductRepository;
use App\Repositories\StoreRepository;
use App\Repositories\CategoryRepository;
use App\Repositories\OrderRepository;

class ProductService
{
    public function __construct(
        private ProductRepository $productRepository,
        private StoreRepository $storeRepository,
        private ?OrderRepository $orderRepository = null
    ) {}

    public function getAllProducts(): array
    {
        return $this->productRepository->findAll();
    }

    public function getAllProductsPaginated(int $page, int $limit, array $search = [], array $category = [], ?int $minPrice = null, ?int $maxPrice = null, ?int $storeId = null): array
    {
        $totalItems = $this->productRepository->countTotalProducts($search, $category, $minPrice, $maxPrice, $storeId);
        $paginator = new Paginator($totalItems, $page, $limit);
        $result = $this->productRepository->findPaginatedProducts($paginator->getLimit(), $paginator->getOffset(), $search, $category, $minPrice, $maxPrice, $storeId);

        $storeSet = [];
        foreach ($result as $product)  {
            if(!isset($storeSet[$product->store_id])) {
                $storeSet[$product->store_id] = $this->storeRepository->findById($product->store_id);
            }
            $product->store = $storeSet[$product->store_id];
        }

        return [$result, $paginator];
    }

    public function getProductByID(int $productId): ?Product
    {
        $product = $this->productRepository->findById($productId);

        // hydrate store for a single product. its fine
        $product->store = $this->storeRepository->findById($product->store_id);

        return $product;

    }

    // ======================== FOR SELLER ========================

    // Helper to get store id by seller id
    public function getStoreIdBySeller(int $sellerId): int
    {
        $store = $this->storeRepository->findByUserId($sellerId);
        if (!$store) {
            throw new \Exception("Store not found for seller");
        }
        return $store->store_id;
    }

    // Get products by seller
    public function getProductsBySeller(int $sellerId, ?int $categoryId = null, ?string $search = null, ?string $sort = null): array
    {
        if (!$this->storeRepository) {
            throw new \Exception("StoreRepository not available");
        }

        $store = $this->storeRepository->findByUserId($sellerId);
        if (!$store) {
            throw new \Exception("Store not found for this seller");
        }

        return $this->productRepository->findByStore($store->store_id, $categoryId, $search, $sort);
    }

    // Create product dngn relation category
    public function createProduct(array $data, array $categoryIds = []): int
    {
        // Validation
        if (empty($data['product_name']) || strlen($data['product_name']) > 200) {
            throw new \Exception("Product name is required and must be less than 200 characters");
        }

        if (!isset($data['price']) || $data['price'] < 1000) {
            throw new \Exception("Price must be at least 1000");
        }

        if (!isset($data['stock']) || $data['stock'] < 0) {
            throw new \Exception("Stock cannot be negative");
        }

        // Build Product model
        $product = new Product();
        $product->store_id = $data['store_id'];
        $product->product_name = trim($data['product_name']);
        $product->description = $data['description'] ?? null;
        $product->price = (float)$data['price'];
        $product->stock = (int)$data['stock'];
        $product->main_image_path = $data['main_image_path'];

        // Save product using productRepository (not productRepo)
        return $this->productRepository->save($product, $categoryIds);
    }

    // Delete product (soft delete) + delete local image
    public function deleteProduct(int $productId, int $sellerId): bool
    {
        // Cek kalo produk ada
        $product = $this->productRepository->findById($productId);
        if (!$product) {
            throw new \Exception("Product not found");
        }

        // Cek kalo store ada 
        $storeId = $this->getStoreIdBySeller($sellerId);
        if ($product->store_id !== $storeId) {
            throw new \Exception("Product does not belong to this seller");
        }

        // Cek pending orders (cascade validation)
        if ($this->orderRepository !== null) {
            try {
                if ($this->orderRepository->hasPendingOrderWithProduct($productId)) {
                    throw new \Exception("Cannot delete product: it has pending orders");
                }
            } catch (\Exception $e) {
                // Log error tapi lanjutkan jika method tidak ada
                error_log("Order check failed: " . $e->getMessage());
            }
        }

        // Check if file exists + delete
        if (!empty($product->main_image_path)) {
            $filePath = $_SERVER['DOCUMENT_ROOT'] . $product->main_image_path;
            if (file_exists($filePath)) {
                if (!unlink($filePath)) {
                    error_log("Failed to delete product image: {$filePath}");
                }
            } else {
                error_log("Image file not found for product #{$productId}: {$filePath}");
            }
        }

        $result = $this->productRepository->softDelete($product);
        
        if (!$result) {
            throw new \Exception("Failed to delete product from database");
        }
        
        return $result;
    }

    // for edit
    // GET Product:id dari Seller
    public function getProductByIdAndSeller(int $productId, int $sellerId): ?Product
    {
        if (!$this->storeRepository) {
            throw new \Exception("StoreRepository not available");
        }

        $store = $this->storeRepository->findByUserId($sellerId);
        if (!$store) {
            return null;
        }

        $product = $this->productRepository->findById($productId);
        if (!$product || $product->store_id !== $store->store_id) {
            return null;
        }

        return $product;
    }

    // GET category dari Product
    public function getProductCategory(int $productId): ?Category
    {
        return $this->productRepository->findProductCategory($productId);
    }

    public function getAllProductCategories(int $productId): array
    {
        return $this->productRepository->findAllProductCategories($productId);
    }

    // UPDATE Product
    public function updateProduct(array $data, array $categoryIds = []): bool
    {
        if (empty($data['product_name']) || strlen($data['product_name']) > 200) {
            throw new \Exception("Product name is required and must be less than 200 characters");
        }

        if (!isset($data['price']) || $data['price'] < 1000) {
            throw new \Exception("Price must be at least 1000");
        }

        if (!isset($data['stock']) || $data['stock'] < 0) {
            throw new \Exception("Stock cannot be negative");
        }

        $product = new Product($data);
        return $this->productRepository->update($product, $categoryIds);
    }

    // GET Dashboard Stats (untuk seller dashboarrd)
    public function getDashboardStats(int $sellerId): array
    {
        if (!$this->storeRepository) {
            throw new \Exception("StoreRepository not available");
        }

        // Ambil store_id berdasarkan seller_id
        $store = $this->storeRepository->findByUserId($sellerId);
        if (!$store) {
            throw new \Exception("Store not found for this seller");
        }

        // Hitung total produk unik & stok rendah
        $uniqueProductsCount = $this->productRepository->countUniqueProductsByStore($store->store_id);
        $lowStockProducts = $this->productRepository->countLowStock($store->store_id, 10);

        return [
            'unique_products_count' => $uniqueProductsCount,
            'low_stock_products' => $lowStockProducts,
        ];
    }
}