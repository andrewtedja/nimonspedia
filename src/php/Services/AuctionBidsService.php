<?php

namespace App\Services;

use App\Models\AuctionBids;
use App\Repositories\AuctionBidsRepository;
use App\Core\Pagination\CursorPaginator;
class AuctionBidsService
{

    public function __construct(
        private AuctionBidsRepository $auctionBidsRepository
    ) {}

    public function getAllAuctionBids(): array
    {
        return $this->auctionBidsRepository->findAll();
    }

    public function getAuctionBidsById(int $bidsId): ?AuctionBids
    {
        return $this->auctionBidsRepository->findById($bidsId);
    }

    public function getAuctionBidsByAuctionId(int $auctionId): array
    {
        return $this->auctionBidsRepository->findAllByAuctionId($auctionId);
    }

    public function getLatestAuctionBidsByAuctionId(int $auctionId): ?AuctionBids
    {
        return $this->auctionBidsRepository->findLatestByAuctionId($auctionId);
    }

    public function getAuctionBidsCountByAuctionId(int $auctionId): int
    {
        return $this->auctionBidsRepository->countAllByAuctionId($auctionId);
    }


    public function getBidHistory(int $auctionId): array
    {
        return $this->auctionBidsRepository->getBidsByAuctionId($auctionId);
    }
}
