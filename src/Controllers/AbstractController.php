<?php

namespace App\Controllers;

use App\Core\Response;
use App\Core\HTTPStatusCode;

abstract class AbstractController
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

    protected function json(string $message, array $data = [], HTTPStatusCode $statusCode = HTTPStatusCode::OK): void
    {
        Response::json($message, $data, $statusCode);
    }

    protected function redirect(string $url): void
    {
        Response::redirect($url);
    }
}