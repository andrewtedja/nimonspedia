<?php

namespace App\Handlers\API;

use App\Core\Request;
use App\Core\HTTPStatusCode;
use App\Handlers\AbstractAPIHandler;
use App\Services\ProductService;

class ProductHandler extends AbstractAPIHandler
{

    public function __construct(
        private ProductService $productService
    )
    {
        parent::__construct();
    }


    public function handleGetAllProduct(Request $request): void
    {

        try {
            $products = $this->productService->getAllProducts();

            // response pakai json: status 200 (OK), message sukses, data array users
            $this->json(HTTPStatusCode::from(200), "succesfully fetched all products", $products);

        } catch (\Exception $e) {

            // response pakai json: status 500 (internal server error), error message, tanpa data
            $this->json(HTTPStatusCode::InternalServerError, "failed to fetch products: ". $e->getMessage());
        }
    }
}