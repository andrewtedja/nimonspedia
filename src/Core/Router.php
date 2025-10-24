<?php

namespace App\Core;

use App\Core\Middleware\MiddlewareInterface;
use App\Core\Request;

enum HTTPMethod
{
    case GET;
    case POST;
    case PUT;
    case PATCH;
    case DELETE;
    case OPTIONS;
    case HEAD;
}

class Router
{
    // [METHOD => [URI => ['handler' => [Controller, Method], 'middleware' => [MiddlewareClass::class, ...]]]]
    protected array $routes = [];
    public function __construct(protected DIContainer $container) {}

    /**
     * Daftar rute baru
     *
     * @param HTTPMethod $method Metode HTTP
     * @param string $uri URI yang akan dicocokkan
     * @param array $handler Array [ClassName::class, 'methodName']
     * @param array $middlewares Daftar kelas Middleware yang akan dieksekusi
     */
    public function addRoute(HTTPMethod $method, string $uri, array $handler, array $middlewares = []): void
    {
        $uri = $this->normalizeUri($uri);
        $this->routes[$method->name][$uri] = [
            'handler' => $handler,
            'middleware' => $middlewares
        ];
    }

    public function serve(): void
    {
        $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
        $uri = strtok($_SERVER['REQUEST_URI'] ?? '/', '?');
        $uri = $this->normalizeUri($uri);

        if (isset($this->routes[$method]) && array_key_exists($uri, $this->routes[$method])) {
            $route = $this->routes[$method][$uri];

            $this->executeMiddlewares($route['middleware']);

            $this->executeHandler($route['handler']);
        } else {
            $this->handleNotFound();
        }
    }

    protected function executeMiddlewares(array $middlewares): void
    {
        foreach ($middlewares as $middlewareClass) {
            if (!class_exists($middlewareClass)) {
                $this->handleError("Middleware class '{$middlewareClass}' not found.", 500);
                return;
            }

            $middleware = new $middlewareClass();

            if (!$middleware instanceof MiddlewareInterface) {
                $this->handleError("Middleware '{$middlewareClass}' must implement MiddlewareInterface.", 500);
                return;
            }

            $middleware->handle();
        }
    }

    protected function executeHandler(array $handler): void
    {
        if (count($handler) === 2) {
            $controllerClass = $handler[0];
            $methodName = $handler[1];

            if (!class_exists($controllerClass)) {
                $this->handleError("Controller class '{$controllerClass}' not found.", 500);
                return;
            }

            $controller = $this->container->get($controllerClass);

            if (!method_exists($controller, $methodName)) {
                $this->handleError("Controller method '{$methodName}' not found in '{$controllerClass}'.", 500);
                return;
            }
            $request = new Request();

            $controller->$methodName($request);
        } else {
            $this->handleError("Invalid route handler format.", 500);
        }
    }

    protected function normalizeUri(string $uri): string
    {
        $uri = rtrim($uri, '/');
        return $uri === '' ? '/' : $uri;
    }

    protected function handleNotFound(): void
    {
        http_response_code(404);
        echo "<h1>404 Not Found</h1>";
        echo "<p>The requested URL was not found on this server.</p>";
    }

    protected function handleError(string $message, int $code): void
    {
        http_response_code($code);
        echo "<h1>HTTP {$code} Error</h1>";
        echo "<p>{$message}</p>";
    }
}