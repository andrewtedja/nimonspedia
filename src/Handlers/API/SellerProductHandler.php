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