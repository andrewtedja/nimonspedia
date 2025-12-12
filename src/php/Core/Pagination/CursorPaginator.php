<?php

namespace App\Core\Pagination;

use App\Core\Pagination\PaginatorInterface;

/**
 * pagination module (curosr-based pagination)
 */
class CursorPaginator implements PaginatorInterface
{
    private int $limit;
    private bool $hasNext;
    private ?int $afterId;
    private ?int $beforeId;
    private bool $isForward;

    /**
     * @param int $totalItems Jumlah total item yang ada
     * @param int $page Nomor halaman yang diminta (dari Request)
     * @param int $limit Batas item per halaman
     */
    public function __construct(int $limit, bool $hasNext, ?int $afterId, ?int $beforeId, bool $isForward)
    {
        $this->limit = $this->sanitizeLimit($limit);
        $this->hasNext = $hasNext;

        $this->afterId = $afterId;
        $this->beforeId = $beforeId;

        $this->isForward = $isForward;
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

    public function getLimit(): int
    {
        return $this->limit;
    }


    public function getMetadata(): array
    {
        return [
            "limit" => $this->limit,
            "has_next" => $this->hasNext,
            "after_cursor_id" => $this->afterId,
            "before_cursor_id" => $this->beforeId,
            "is_forward" => $this->isForward
        ];
    }
}