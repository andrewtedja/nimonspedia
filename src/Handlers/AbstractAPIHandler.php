<?php

namespace App\Handlers;

use App\Core\HTTPStatusCode;
use App\Core\Response;

abstract class AbstractAPIHandler extends AbstractHandler
{
    public function __construct()
    {
        parent::__construct();
    }

    protected function json(HTTPStatusCode $statusCode, string $message, ?array $data = null): void
    {
        Response::json($statusCode, $message, $data);
    }
}