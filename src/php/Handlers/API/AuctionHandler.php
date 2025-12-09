<?php

namespace App\Handlers\API;

use App\Core\Request;
use App\Core\HTTPStatusCode;
use App\Handlers\AbstractAPIHandler;
use App\Services\AuctionService;

class AuctionHandler extends AbstractAPIHandler
{

    public function __construct(
        private AuctionService $auctionService,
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

}