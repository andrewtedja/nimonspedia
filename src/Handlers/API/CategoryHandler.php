<?php

namespace App\Handlers\API;

use App\Core\Request;
use App\Core\HTTPStatusCode;
use App\Handlers\AbstractAPIHandler;
use App\Services\CategoryService;

class CategoryHandler extends AbstractAPIHandler
{

    public function __construct(
        private CategoryService $categoryService
    )
    {
        parent::__construct();
    }


    public function handleGetAllCategory(Request $request): void
    {
        try {
            $categories = $this->categoryService->getAllCategory();

            // response pakai json: status 200 (OK), message sukses, data array users
            $this->json(HTTPStatusCode::from(200), "succesfully fetched all categories", $categories);

        } catch (\Exception $e) {

            // response pakai json: status 500 (internal server error), error message, tanpa data
            $this->json(HTTPStatusCode::InternalServerError, "failed to fetch categories: ". $e->getMessage());
        }
    }
}