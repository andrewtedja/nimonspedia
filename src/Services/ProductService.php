<?php

namespace App\Services;

use App\Models\Product;
use App\Core\Paginator;
use App\Repositories\ProductRepository;

class ProductService
{
    public function __construct(
        private ProductRepository $productRepository
    ) {}

    public function getAllProducts(): array
    {
        return $this->productRepository->findAll();
    }

    public function getAllProductsPaginated(int $page, int $limit, string $search = '', string $category = '', ?int $minPrice = null, ?int $maxPrice = null): array
    {
        $totalItems = $this->productRepository->countTotalProducts($search, $category, $minPrice, $maxPrice);
        $paginator = new Paginator($totalItems, $page, $limit);
        return [$this->productRepository->findPaginatedProducts($paginator->getLimit(), $paginator->getOffset(), $search, $category, $minPrice, $maxPrice), $paginator];
    }

    public function getProductByID(int $productId): ?Product
    {
        return $this->productRepository->findById($productId);
    }

}