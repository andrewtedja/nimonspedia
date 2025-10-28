<?php

namespace App\Handlers\API;

use App\Core\Request;
use App\Core\HTTPStatusCode;
use App\Handlers\AbstractAPIHandler;
use App\Services\ProductService;

use App\Core\Paginator;

class ProductHandler extends AbstractAPIHandler
{

    public function __construct(
        private ProductService $productService
    )
    {
        parent::__construct();
    }


    public function handleGetAllProducts(Request $request): void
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

    public function handleGetAllProductsPaginated(Request $request): void
    {
        try {
            $page = $request->query("page", 1);
            $limit = $request->query("limit", 4);
            $search_raw = $request->query("search", '');
            $category_raw = $request->query("category", '');
            $minPrice = $request->query("min_price", null);
            $maxPrice = $request->query("max_price", null);

            $search = $search_raw ? explode(' ', $search_raw) : [];
            $category = $category_raw ? explode(' ', $category_raw) : [];
            [$products, $pagination] = $this->productService->getAllProductsPaginated($page, $limit, $search, $category, $minPrice, $maxPrice);

            // echo implode(" ", $pagination->getMetadata());
            // response pakai json: status 200 (OK), message sukses, data array users
            $this->json(HTTPStatusCode::from(200), "succesfully fetched all products", $products, $pagination);

        } catch (\Exception $e) {

            // response pakai json: status 500 (internal server error), error message, tanpa data
            $this->json(HTTPStatusCode::InternalServerError, "failed to fetch products: ". $e->getMessage());
        }
    }
}