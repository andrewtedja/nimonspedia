<?php

namespace App\Models;

class AuctionBids extends BaseModel
{
    public int $bid_id;
    public int $auction_id;
    public int $bidder_id;
    public int $bid_amount;
    public \DateTime $bid_time;

    public function __construct(array $data = [])
    {
        foreach ($data as $key => $value) {
            if (property_exists($this, $key)) {
                if (in_array($key, ['created_at', 'updated_at', 'deleted_at', 'bid_time']) && is_string($value)) {
                    $this->$key = new \DateTime($value);
                } else {
                    $this->$key = $value;
                }
            }
        }

        if (!isset($this->created_at)) {
            $this->created_at = new \DateTime();
        }
        if (!isset($this->updated_at)) {
            $this->updated_at = new \DateTime();
        }
        if (!isset($this->bid_time)) {
            $this->updated_at = new \DateTime();
        }
    }
}