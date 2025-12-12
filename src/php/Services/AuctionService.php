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
        if ($auction == null) return null;
        $auction->product = $this->productService->getProductByID($auction->product_id);
        $latestBid = $this->auctionBidsService->getLatestAuctionBidsByAuctionId($auctionId);
        if($latestBid) {
            $auction->last_bid_at = $latestBid->bid_time;
            $auction->bidders = $this->auctionBidsService->getAuctionBidsCountByAuctionId($auction->auction_id);
        }
        return $auction;
    }

    public function cancelAuctionById(int $auctionId): ?int
    {
        $auction = $this->auctionRepository->findById($auctionId);
        if ($auction == null) return null;

        // Check if bids exist
        $bidCount = $this->auctionBidsService->getAuctionBidsCountByAuctionId($auctionId);
        if ($bidCount > 0) {
            throw new \Exception("Cannot cancel auction with existing bids.");
        }

        $auction->status = 'cancelled';
        return $this->auctionRepository->update($auction);
    }

    public function getAuctionByProductId(int $productId): ?Auction
    {
        $auction = $this->auctionRepository->findByProductId($productId);
        if ($auction == null) return null;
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


    public function createAuction($productId, $startingPrice, $minIncrement, $quantity, $startDateTime): int {

        // Refactoring to check active auctions first.
        $product = $this->productService->getProductByID($productId);
        if (!$product) {
            throw new \Exception("Product not found");
        }

        $activeAuctionsResponse = $this->auctionRepository->findActiveOrScheduledByStoreId($product->store_id);
        if (count($activeAuctionsResponse) > 0) {
             throw new \Exception("Limit 1 active/scheduled auction rule violation. You already have an auction.");
        }

        $auction = new Auction();
        $auction->product_id = $productId;
        $auction->starting_price = $startingPrice;
        $auction->current_price = $startingPrice;
        $auction->min_increment = $minIncrement;
        $auction->quantity = $quantity;
        $auction->start_time = $startDateTime;

        $auction->status = "scheduled";
        $id = $this->auctionRepository->save($auction);
        return $id;
    }



}
