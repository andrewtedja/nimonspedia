<?php

namespace App\Services;

use App\Models\Category;
use App\Repositories\CategoryRepository;

class CategoryService
{

    public function __construct(
        private CategoryRepository $categoryRepository
    ) {}

    public function getAllCategory(): array
    {
        return $this->categoryRepository->findAll();
    }

    public function getCategoryById(int $categoryId): ?Category
    {
        return $this->categoryRepository->findById($categoryId);
    }

}