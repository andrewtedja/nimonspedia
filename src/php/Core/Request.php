<?php

namespace App\Core;

// http request data/context wrapper
class Request
{
    protected array $get;
    protected array $post;
    protected array $files;
    protected string $method;
    protected array $params;

    public function __construct(array $param = [])
    {
        $this->get = $_GET;
        $this->post = $_POST;
        $this->files = $_FILES;
        $this->params = $param;
        $this->method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

        // handle JSON body untuk request non GET (AJAX POST/PUT)
        if (in_array($this->method, ['POST', 'PUT', 'PATCH', 'DELETE']) &&
            (isset($_SERVER['CONTENT_TYPE']) && strpos($_SERVER['CONTENT_TYPE'], 'application/json') !== false)) {
            $jsonBody = file_get_contents('php://input');
            $decodedBody = json_decode($jsonBody, true);
            if (is_array($decodedBody)) {
                $this->post = array_merge($this->post, $decodedBody);
            }
        }
    }

    public function method(): string
    {
        return $this->method;
    }

    // get nilai dari data POST atau JSON body
    public function form(string $key, $default = null)
    {
        return $this->post[$key] ?? $default;
    }

    // get nilai dari query string (GET)
    public function query(string $key, $default = null)
    {
        return $this->get[$key] ?? $default;
    }

    // get nilai dari param URI
    public function params(string $key, $default = null)
    {
        return $this->params[$key] ?? $default;
    }

    // get informasi file yang diunggah
    public function file(string $key): ?array
    {
        return $this->files[$key] ?? null;
    }

    // ambil semua data request (GET, POST/JSON)
    public function all(): array
    {
        return array_merge($this->get, $this->post);
    }
}