<?php

namespace App\Handlers;

use App\Core\Response;

abstract class AbstractPageHandler extends AbstractHandler
{
    public function __construct()
    {
        parent::__construct();
    }

    protected function view(string $viewPath, array $data = []): void
    {
        Response::render($viewPath, $data);
    }
}