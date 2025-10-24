<?php

namespace App\Handlers;

use App\Core\Response;
use App\Core\HTTPStatusCode;

abstract class AbstractHandler
{
    protected Response $response;

    public function __construct()
    {
        $this->response = new Response();
    }

    protected function view(string $viewPath, array $data = []): void
    {
        Response::render($viewPath, $data);
    }

    protected function json(HTTPStatusCode $statusCode, string $message, ?array $data = null): void
    {
        Response::json($statusCode, $message, $data);
    }

    protected function redirect(string $url): void
    {
        Response::redirect($url);
    }
}