<?php

namespace App\Core;

use App\Core\Middlewares\MiddlewareInterface;
use App\Core\Request;

class Router
{
    // [METHOD => [URI => ['handler' => [Controller, Method], 'middleware' => [MiddlewareClass::class, ...]]]]
    protected array $routes = [];
    protected array $patternRoutes = [];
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
        $regex = preg_replace('#\((\w+)\)#', '(?P<$1>[^/]+)', $uri);


        if ($regex === $uri) {
            $this->routes[$method->name][$uri] = [
                'handler' => $handler,
                'middleware' => $middlewares
            ];
        } else {
            $regex = '#^' . $regex . '$#';
            $this->patternRoutes[$regex] = [
                'uri' => $uri,
                'method' => $method->name,
                'handler' => $handler,
                'middleware' => $middlewares
            ];
        }
    }

    public function serve(): void
    {
        $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
        $uri = strtok($_SERVER['REQUEST_URI'] ?? '/', '?');
        $uri = $this->normalizeUri($uri);
        $found = false;
        if (isset($this->routes[$method]) && array_key_exists($uri, $this->routes[$method])) {
            $route = $this->routes[$method][$uri];

            $this->executeMiddlewares($route['middleware']);

            $this->executeHandler($route['handler']);

            $found = true;
        } else {
            foreach ($this->patternRoutes as $pattern => $v) {
                // echo $pattern;
                if (isset($v['method']) && $v['method'] === $method && preg_match($pattern, $uri, $matches)) {

                    $params = array_filter(
                        $matches,
                        fn($k) => !is_int($k),
                        ARRAY_FILTER_USE_KEY
                    );

                    $this->executeMiddlewares($v['middleware'], $params);
                    $this->executeHandler($v['handler'], $params);

                    $found = true;
                    break;
                }
            }
        }

        if (!$found) {
            $this->handleNotFound();
        }
    }

    protected function executeMiddlewares(array $middlewares, $params = []): void
    {
        foreach ($middlewares as $middlewareClass) {
            if (!class_exists($middlewareClass)) {
                $this->handleError("Middleware class '{$middlewareClass}' not found.", 500);
                return;
            }

            $middleware = $this->container->get($middlewareClass);

            if (!$middleware instanceof MiddlewareInterface) {
                $this->handleError("Middleware '{$middlewareClass}' must implement MiddlewareInterface.", 500);
                return;
            }

            $request = new Request($params);

            try {
                $middleware->handle($request);
            } catch (\Exception $e) {
                $this->handleError("Request middleware error.", 500);
            }
        }
    }

    protected function executeHandler(array $handler, array $params = []): void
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

            $request = new Request($params);

            try {
                $controller->$methodName($request);
            } catch (\Exception $e) {
                $this->handleError("Request handling error.", 500);
            }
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