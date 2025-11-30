<?php

namespace App\Handlers\Page;

use App\Core\Request;
use App\Core\Validator;
use App\Handlers\AbstractPageHandler;
use App\Services\CategoryService;
use App\Services\ProductService;
use App\Services\StoreService;
use Exception;

class StorePageHandler extends AbstractPageHandler
{
    public function __construct(
        private StoreService $storeService,
        private ProductService $productService,
        private CategoryService $categoryService
    )
    {
        parent::__construct();
    }


    public function handleGetStoreDetail(Request $request): void
    {
        $store_id = $request->params("id", null);

        if ($store_id === null) {
            throw new \Exception("invalid store ID");
        }

        $store = $this->storeService->getStoreByID($store_id);

        if($store) {
            $categories = $this->categoryService->getAllCategory();
            $this->view('store-detail', [
                "store_id" => $store_id,
                "store_logo_path" => $store->store_logo_path,
                "store_name" => $store->store_name,
                "store_description" => Validator::sanitizeRichText($store->store_description),
                "category" => $categories
            ]);
        } else {
            throw new \Exception("invalid store ID");
        }
    }

}