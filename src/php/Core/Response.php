<?php

namespace App\Core;

use App\Core\Pagination\PaginatorInterface;

// response helper
class Response
{
    protected const VIEW_BASE_PATH = __DIR__ . '/../Views/';

    // send response JSON
    public static function json(HTTPStatusCode $statusCode, string $message, mixed $data, ?PaginatorInterface $pagination): void
    {
        http_response_code($statusCode->value);
        header('Content-Type: application/json');
        $status = array(
            "success" => ($statusCode->value < 300),
            "message" => $message,
            "data" => $data
        );

        if ($pagination) {
            $status["pagination"] = $pagination->getMetadata();
        }
        echo json_encode($status);
        exit;
    }

    // HTTP redirect
    public static function redirect(string $url): void
    {
        header("Location: {$url}");
        exit;
    }

    // load file View (templating PHP)
    public static function render(string $viewPath, array $data = []): void
    {
        $filePath = self::VIEW_BASE_PATH . $viewPath . '.php';

        if (!file_exists($filePath)) {
            throw new \Exception("View file not found: {$filePath}");
        }

        // ekstrak data array agar menjadi variabel lokal yang bisa diakses di dalam view
        extract($data);

        // ob for templating
        ob_start();
        require $filePath;
        $output = ob_get_clean();

        echo $output;
        exit;
    }
}