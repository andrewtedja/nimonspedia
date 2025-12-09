<?php

namespace App\Core\Pagination;

use App\Core\Pagination\PaginatorInterface;

/**
 * pagination module (offset-based pagination)
 */
class Paginator implements PaginatorInterface
{
    private int $currentPage;
    private int $limit;
    private int $offset;
    private int $totalItems;
    private int $totalPages;

    /**
     * @param int $totalItems Jumlah total item yang ada
     * @param int $page Nomor halaman yang diminta (dari Request)
     * @param int $limit Batas item per halaman
     */
    public function __construct(int $totalItems, int $page, int $limit)
    {
        $this->totalItems = $totalItems;
        $this->limit = $this->sanitizeLimit($limit);
        $this->totalPages = ceil($this->totalItems / $this->limit);
        $this->currentPage = $this->sanitizePage($page);

        $this->offset = ($this->currentPage - 1) * $this->limit;

        if ($this->offset < 0) {
            $this->offset = 0;
        }
    }

    protected function sanitizeLimit(int $limit): int
    {
        return $limit;
        $allowedLimits = [4, 8, 12, 20];
        if (in_array($limit, $allowedLimits)) {
            return $limit;
        }

        return 8;
    }

    protected function sanitizePage(int $page): int
    {
        if ($page < 1) {
            return 1;
        }
        if ($this->totalPages > 0 && $page > $this->totalPages) {
            return $this->totalPages;
        }
        return $page;
    }

    /**
     * get SQL LIMIT
     */
    public function getLimit(): int
    {
        return $this->limit;
    }

    /**
     * get SQL OFFSET
     */
    public function getOffset(): int
    {
        return $this->offset;
    }

    public function getMetadata(): array
    {
        return [
            "current_page" => $this->currentPage,
            "total_pages" => (int)$this->totalPages,
            "total_items" => $this->totalItems
        ];
    }
}