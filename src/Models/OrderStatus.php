<?php

namespace App\Models;

enum OrderStatus: string
{
    case WAITING_APPROVAL = 'waiting_approval';
    case APPROVED = 'approved';
    case REJECTED = 'rejected';
    case ON_DELIVERY = 'on_delivery';
    case RECEIVED = 'received';
}
