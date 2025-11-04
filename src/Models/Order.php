<?php

namespace App\Models;

class Order
{
    public ?int $order_id = null;
    public int $buyer_id;
    public int $store_id;
    public ?Store $store;
    public int $total_price;
    public string $shipping_address;
    public string $order_status = OrderStatus::WAITING_APPROVAL->value;
    public ?string $reject_reason = null;
    public ?\DateTime $confirmed_at = null;
    public ?\DateTime $delivery_time = null;
    public ?\DateTime $received_at = null;
    public ?\DateTime $created_at = null;

    public ?string $buyer_name = null;
    public ?string $buyer_email = null;
    public ?string $status = null;
    public ?array $orderItems;

    public function __construct(array $data = [])
    {
        foreach ($data as $key => $value) {
            if (property_exists($this, $key)) {
                if (in_array($key, ['created_at', 'confirmed_at', 'delivery_time', 'received_at']) && is_string($value)) {
                    $this->$key = new \DateTime($value);
                } else {
                    $this->$key = $value;
                }
            }
            if (in_array($key, ['status'])) {
                $this->order_status = OrderStatus::from($value)->value;
            }
        }
    }
}