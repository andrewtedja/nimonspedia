<?php

use App\Core\HTTPMethod;
use App\Core\Database;
use App\Core\DIContainer;
use App\Repositories\UserRepository;
use App\Services\UserService;

require_once __DIR__ . '/../src/Core/Autoloader.php';

// autoloader register
$autoloader = new App\Core\Autoloader(__DIR__ . '/../src/');
$autoloader->register();

$config = require __DIR__ . '/../config/database.php';

$container = new DIContainer();
// register core services
$container->set(Database::class, fn() => new Database(
    $config['host'],
    $config['port'],
    $config['database'],
    $config['user'],
    $config['password']
));

// repositories
$container->set(App\Repositories\UserRepository::class, fn($c) => new App\Repositories\UserRepository($c->get(Database::class)));

// services
$container->set(App\Services\UserService::class, fn($c) => new App\Services\UserService($c->get(UserRepository::class)));

// handlers
$container->set(App\Handlers\Page\TestPageHandler::class, fn($c) => new App\Handlers\Page\TestPageHandler($c->get(UserService::class)));
$container->set(App\Handlers\API\TestAPIHandler::class, fn($c) => new App\Handlers\API\TestAPIHandler($c->get(UserService::class)));

$router = new App\Core\Router($container);

// API routes
$router->addRoute(HTTPMethod::GET, '/api/health', [App\Handlers\API\HealthHandler::class, 'handleCheck']);
$router->addRoute(HTTPMethod::GET, '/api/test', [App\Handlers\API\TestAPIHandler::class, 'handleTestAPI']);

// non-API routes
$router->addRoute(HTTPMethod::GET, '/test', [App\Handlers\Page\TestPageHandler::class, 'handleTest']);

$router->serve();