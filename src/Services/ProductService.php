<?php

namespace App\Services;

use App\Models\Product;
use App\Core\Paginator;
use App\Repositories\ProductRepository;
use App\Repositories\StoreRepository;

class ProductService
{
    public function __construct(
        private ProductRepository $productRepository,
        private ?StoreRepository $storeRepository = null
    ) {}

    public function getAllProducts(): array
    {
        return $this->productRepository->findAll();
    }

    public function getAllProductsPaginated(int $page, int $limit, array $search = [], array $category = [], ?int $minPrice = null, ?int $maxPrice = null, ?int $storeId = null): array
    {
        $totalItems = $this->productRepository->countTotalProducts($search, $category, $minPrice, $maxPrice, $storeId);
        $paginator = new Paginator($totalItems, $page, $limit);
        return [$this->productRepository->findPaginatedProducts($paginator->getLimit(), $paginator->getOffset(), $search, $category, $minPrice, $maxPrice, $storeId), $paginator];
    }

    public function getProductByID(int $productId): ?Product
    {
        $product = $this->productRepository->findById($productId);

        // hydrate store for a single product. its fine
        $product->store = $this->storeRepository->findById($product->store_id);

        return $product;

    }

    // ======================== FOR SELLER ========================

    public function getProductsBySeller(int $sellerId, ?int $categoryId = null, ?string $search = null): array
    {
        if (!$this->storeRepository) {
            throw new \Exception("StoreRepository not available");
        }

        $store = $this->storeRepository->findByUserId($sellerId);
        if (!$store) {
            throw new \Exception("Store not found for this seller");
        }

        return $this->productRepository->findByStore($store->store_id, $categoryId, $search);
    }

    public function deleteProduct(int $productId, int $sellerId): bool
    {
        if (!$this->storeRepository) {
            throw new \Exception("StoreRepository not available");
        }

        // Ambil store milik seller
        $store = $this->storeRepository->findByUserId($sellerId);
        if (!$store) {
            throw new \Exception("Store not found");
        }

        // Ambil product dan verifikasi kepemilikan
        $product = $this->productRepository->findById($productId);
        if (!$product || $product->store_id !== $store->store_id) {
            return false;
        }

        return $this->productRepository->softDelete($product);
    }

}