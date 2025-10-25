<?php

namespace App\Handlers;

use App\Core\Response;

abstract class AbstractHandler
{

    public function __construct(){}

    protected function redirect(string $url): void
    {
        Response::redirect($url);
    }
}