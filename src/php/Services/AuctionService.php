<?php

namespace App\Services;

use App\Core\Pagination\CursorPaginator;
use App\Models\Auction;
use App\Repositories\AuctionRepository;

class AuctionService
{

    public function __construct(
        private AuctionRepository $auctionRepository,
        private AuctionBidsService $auctionBidsService,
        private ProductService $productService
    ) {}

    public function getAllAuction(): array
    {
        return $this->auctionRepository->findAll();
    }

    public function getAuctionById(int $auctionId): ?Auction
    {
        $auction = $this->auctionRepository->findById($auctionId);
        $auction->product = $this->productService->getProductByID($auction->product_id);
        return $auction;
    }

    public function getPaginatedAuction(int $limit, string $search = "", string $status = '', ?int $afterCursor = null, ?int $beforeCursor = null): array
    {
        $repoData = $this->auctionRepository->findCursorPaginatedAuctions($search, $status, $limit, $afterCursor, $beforeCursor);
        $results = $repoData["results"];
        $pagination = new CursorPaginator($limit, $repoData["metadata"]["has_next"], $repoData["metadata"]["end_cursor"], $repoData["metadata"]["start_cursor"], $repoData["metadata"]["is_forward"]);

        foreach ($results as $auction) {
            $auction->product = $this->productService->getProductByID($auction->product_id);
            $auction->bidders = $this->auctionBidsService->getAuctionBidsCountByAuctionId($auction->auction_id);
        }

        return [$results, $pagination];
    }

}