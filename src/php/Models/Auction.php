<?php

namespace App\Models;

class Auction extends BaseModel
{
    public ?int $auction_id = null;
    public int $product_id;
    public int $starting_price = 0;
    public int $current_price = 0;
    public int $min_increment;
    public int $quantity;
    public \DateTime $start_time;
    public ?\DateTime $end_time = null;
    public ?\DateTime $last_bid_at = null;
    public string $status;
    public ?int $winner_id;
    public ?int $bidders;
    public ?Product $product;

    public function __construct(array $data = [])
    {
        foreach ($data as $key => $value) {
            if (property_exists($this, $key)) {
                if (in_array($key, ['created_at', 'updated_at', 'deleted_at', 'start_time', 'end_time']) && is_string($value)) {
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
        if (!isset($this->start_time)) {
            $this->start_time = new \DateTime();
        }
    }
}