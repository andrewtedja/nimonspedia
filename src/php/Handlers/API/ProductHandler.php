<?php

namespace App\Handlers\API;

use App\Core\Request;
use App\Core\HTTPStatusCode;
use App\Handlers\AbstractAPIHandler;
use App\Services\ProductService;

use App\Core\Pagination\Paginator;
use App\Core\Validator;

class ProductHandler extends AbstractAPIHandler
{

    public function __construct(
        private ProductService $productService,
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

            $store_id = $request->query("store_id", null);

            $search = $search_raw ? explode(' ', $search_raw) : [];
            $category = $category_raw ? explode(' ', $category_raw) : [];
            [$products, $pagination] = $this->productService->getAllProductsPaginated($page, $limit, $search, $category, $minPrice, $maxPrice, $store_id);

            // echo implode(" ", $pagination->getMetadata());
            // response pakai json: status 200 (OK), message sukses, data array users
            $this->json(HTTPStatusCode::from(200), "succesfully fetched all products", $products, $pagination);

        } catch (\Exception $e) {

            // response pakai json: status 500 (internal server error), error message, tanpa data
            $this->json(HTTPStatusCode::InternalServerError, "failed to fetch products: ". $e->getMessage());
        }
    }

    public function handleGetProductById(Request $request): void
    {
        try {
            $product_id = $request->params("id", null);

            if ($product_id === null) {
                $this->json(HTTPStatusCode::InternalServerError, "Invalid product ID: " . $product_id);
                return;
            }

            $product = $this->productService->getProductByID($product_id);
            $product->description = Validator::sanitizeRichText($product->description);
            $product->store->store_description = Validator::sanitizeRichText($product->store->store_description);

            // response pakai json: status 200 (OK), message sukses, data array users
            if ($product) {
                $this->json(HTTPStatusCode::from(200), "succesfully fetched all products", $product);
            } else {
                $this->json(HTTPStatusCode::from(404), "Invalid product ID");
            }

        } catch (\Exception $e) {

            // response pakai json: status 500 (internal server error), error message, tanpa data
            $this->json(HTTPStatusCode::InternalServerError, "failed to fetch products: ". $e->getMessage());
        }
    }

    public function handleGetProductsByStoreId(Request $request): void
    {
        try {
            $page = $request->query("page", 1);
            $limit = $request->query("limit", 4);
            $search_raw = $request->query("search", '');
            $category_raw = $request->query("category", '');
            $store_id = $request->params("id", null);

            if ($store_id === null) {
                $this->json(HTTPStatusCode::InternalServerError, "Invalid store ID: " . $store_id);
                return;
            }

            $search = $search_raw ? explode(' ', $search_raw) : [];
            $category = $category_raw ? explode(' ', $category_raw) : [];

            [$products, $pagination] = $this->productService->getAllProductsPaginated($page, $limit, $search, $category, null, null, $store_id);

            // response pakai json: status 200 (OK), message sukses, data array users
            if ($products) {
                $this->json(HTTPStatusCode::from(200), "succesfully fetched all products", $products, $pagination);
            } else {
                $this->json(HTTPStatusCode::from(404), "Invalid store ID");
            }

        } catch (\Exception $e) {

            // response pakai json: status 500 (internal server error), error message, tanpa data
            $this->json(HTTPStatusCode::InternalServerError, "failed to fetch products: ". $e->getMessage());
        }
    }
}