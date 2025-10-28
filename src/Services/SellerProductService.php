<?php

namespace App\Services;

use App\Models\Product;
use App\Repositories\ProductRepository;
use App\Repositories\StoreRepository;
use App\Repositories\SellerProductRepository;

// Seller dapat menambahkan produk baru ke tokonya
// Seller dapat melihat daftar semua produk dari tokonya
// Seller dapat mengedit informasi produk di tokonya
// Seller dapat menghapus produk dari tokonya (soft delete)

class SellerProductService extends ProductService
{
    private SellerProductRepository $sellerProductRepo;
    private StoreRepository $storeRepo;

    public function __construct(
        SellerProductRepository $sellerProductRepo,
        StoreRepository $storeRepo
    ) {
        parent::__construct($sellerProductRepo);

        $this->sellerProductRepo = $sellerProductRepo;
        $this->storeRepo = $storeRepo;
    }


    // Dashboard stats (product responsibility)
    public function getDashboardStats(int $sellerId): array {
        $store = $this->storeRepo->findByUserId($sellerId);
        if (!$store) {
            throw new \Exception("Store not found for this seller.");
        }

        $storeId = $store->store_id;

        return [
            'unique_products_count' => $this->sellerProductRepo->countUniqueProductsByStore($store->store_id),
            'low_stock_products' => $this->sellerProductRepo->countLowStock($store->store_id),
        ];
    }


    // Seller dapat menambahkan produk baru ke tokonya
    public function createProduct(array $data, int $sellerId): Product
    {
        $store = $this->storeRepo->findByUserId($sellerId);
        if (!$store) {
            throw new \Exception("Store not found for this seller.");
        }

        $product = new Product([
            'store_id' => $store->store_id,
            'product_name' => $data['product_name'],
            'description' => $data['description'] ?? '',
            'price' => (int) $data['price'],
            'stock' => (int) $data['stock'],
            'main_image_path' => $data['main_image_path'] ?? null,
        ]);

        $productId = $this->sellerProductRepo->save($product);
        $product->product_id = $productId;
        return $product;
    }

    // Seller dapat melihat daftar semua produk dari tokonya
    public function getAllSellerProducts(int $sellerId): array
    {
        $store = $this->storeRepo->findByUserId($sellerId);
        return $this->sellerProductRepo->findByStore($store->store_id);
    }

    // Seller dapat mengedit informasi produk di tokonya
    public function updateProduct(Product $product): bool
    {
        return $this->sellerProductRepo->update($product);
    }

    // (SOFT) Delete Product
    public function deleteProduct(int $productId): bool
    {
        $product = $this->sellerProductRepo->findById($productId);
        if (!$product) return false;

        $product->deleted_at = new \DateTime();
        return $this->sellerProductRepo->softDelete($product);
    }
}
