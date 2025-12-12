<?php

namespace App\Handlers\API;

use App\Core\Request;
use App\Core\HTTPStatusCode;
use App\Handlers\AbstractAPIHandler;
use App\Services\AuctionService;
use App\Services\AuctionBidsService;
use App\Services\FeatureFlagService;

class AuctionHandler extends AbstractAPIHandler
{

    public function __construct(
        private AuctionService $auctionService,
        private AuctionBidsService $auctionBidsService,
    )
    {
        parent::__construct();
    }

    public function handleGetAllAuctionsPaginated(Request $request): void
    {
        try {
            $limit = $request->query("limit", 4);
            $search = $request->query("search", '');
            $status = $request->query("status", '');
            $afterCursor = $request->query("after_id", null);
            $beforeCursor = $request->query("before_id", null);

            [$results, $pagination] = $this->auctionService->getPaginatedAuction($limit, $search, $status, $afterCursor, $beforeCursor);

            $this->json(HTTPStatusCode::from(200), "succesfully fetched all paginated auction", $results, $pagination);
        } catch (\Exception $e) {
            $this->json(HTTPStatusCode::InternalServerError, "failed to fetch products: ". $e->getMessage());
        }
    }

    public function handleGetAuctionById(Request $request): void
    {
        try {
            $auction_id = $request->params("id", null);

            if ($auction_id === null) {
                $this->json(HTTPStatusCode::InternalServerError, "Invalid auction ID: " . $auction_id);
                return;
            }

            $auction = $this->auctionService->getAuctionById($auction_id);
            $auction_r = (array) $auction;
            $auction_r["server_time"] = date('Y-m-d H:i:s');
            if(isset($auction_r["last_bid_at"])) {
                $auction_r["last_bid_at"] = $auction_r["last_bid_at"]->format('Y-m-d H:i:s');
            }
            if ($auction) {
                $this->json(HTTPStatusCode::from(200), "succesfully fetched auction", $auction_r);
            } else {
                $this->json(HTTPStatusCode::from(404), "Invalid auction ID");
            }

        } catch (\Exception $e) {

            $this->json(HTTPStatusCode::InternalServerError, "failed to fetch auction: ". $e->getMessage());
        }
    }

    public function handleGetAuctionByProductId(Request $request): void
    {
        try {
            $product_id = $request->params("id", null);

            if ($product_id === null) {
                $this->json(HTTPStatusCode::InternalServerError, "Invalid product ID: " . $product_id);
                return;
            }

            $auction = $this->auctionService->getAuctionByProductId($product_id);
            if ($auction) {
                $this->json(HTTPStatusCode::from(200), "succesfully fetched auctiuon", $auction);
            } else {
                $this->json(HTTPStatusCode::from(404), "Invalid auction ID");
            }

        } catch (\Exception $e) {

            // response pakai json: status 500 (internal server error), error message, tanpa data
            $this->json(HTTPStatusCode::InternalServerError, "failed to fetch auction: ". $e->getMessage());
        }
    }

    public function handleCreateAuction(Request $request): void
    {

        try {
            $productId = $request->form("product_id", null);
            $startingPrice = $request->form("starting_price", null);
            $minIncrement = $request->form("min_increment", null);
            $quantity = $request->form("qty", 1);
            $startTime = $request->form("start_time", null);

            if($productId <= 0 || $startingPrice <= 0 || $minIncrement <= 0) {
            $this->json(HTTPStatusCode::BadRequest, 'Invalid input parameters');
            return;
            }

            // validate flags
            $sellerId = $_SESSION['user_id'];
            try {
                $featureCheck = FeatureFlagService::checkAuction($sellerId);
            } catch (\Throwable $e) {
                $this->json(HTTPStatusCode::InternalServerError, 'Internal error: ' . $e->getMessage());
                return;
            }

            if (!$featureCheck['is_enabled']) {
                $message = 'Auction feature is currently disabled';

                if ($featureCheck['reason']) {
                    $blockedBy = $featureCheck['blocked_by'] === 'global' ? 'globally' : 'for your account';
                    $message .= " {$blockedBy}. Reason: {$featureCheck['reason']}";
                }

                $this->json(HTTPStatusCode::Forbidden, $message);
                return;
            }

            $startDateTime = new \DateTime($startTime);

            if(!$productId) {
                $this->json(HTTPStatusCode::BadRequest, 'Failed. Product ID is required.');
            }

            $id = $this->auctionService->createAuction($productId, $startingPrice, $minIncrement, $quantity, $startDateTime);

            $this->json(HTTPStatusCode::Created, 'Success', $id);

        } catch (\Exception $e) {
            $this->json(HTTPStatusCode::from(500), $e->getMessage());
        }
    }

    public function handleCancelAuctionById(Request $request): void
    {
        try {
            $auction_id = $request->params("id", null);

            if ($auction_id === null) {
                $this->json(HTTPStatusCode::InternalServerError, "Invalid auction ID: " . $auction_id);
                return;
            }

            $res = $this->auctionService->cancelAuctionById($auction_id);
            if ($res) {
                $this->json(HTTPStatusCode::from(200), "succesfully cancelled auctiuon");
            } else {
                $this->json(HTTPStatusCode::from(404), "Invalid auction ID");
            }

        } catch (\Exception $e) {

            // response pakai json: status 500 (internal server error), error message, tanpa data
            $this->json(HTTPStatusCode::InternalServerError, "failed to cancel auction: ". $e->getMessage());
        }
    }

    public function handleStopAuctionById(Request $request): void
    {
        try {
            $auction_id = $request->params("id", null);

            if ($auction_id === null) {
                $this->json(HTTPStatusCode::InternalServerError, "Invalid auction ID: " . $auction_id);
                return;
            }

            $res = $this->auctionService->cancelAuctionById($auction_id);
            if ($res) {
                $this->json(HTTPStatusCode::from(200), "succesfully cancelled auctiuon");
            } else {
                $this->json(HTTPStatusCode::from(404), "Invalid auction ID");
            }

        } catch (\Exception $e) {

            // response pakai json: status 500 (internal server error), error message, tanpa data
            $this->json(HTTPStatusCode::InternalServerError, "failed to cancel auction: ". $e->getMessage());
        }
    }


    public function handleGetBidHistory(Request $request): void
    {
        try {
            $auctionId = $request->params("id", null);

            if ($auctionId === null) {
                $this->json(HTTPStatusCode::BadRequest, "Invalid auction ID");
                return;
            }

            $bids = $this->auctionBidsService->getBidHistory($auctionId);

            $this->json(HTTPStatusCode::OK, "Successfully fetched bid history", ["bids" => $bids]);

        } catch (\Exception $e) {
            $this->json(HTTPStatusCode::InternalServerError, "Failed to fetch bid history: " . $e->getMessage());
        }
    }

}
