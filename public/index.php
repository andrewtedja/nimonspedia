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
$container->set(App\Handlers\UserHandler::class, fn($c) => new App\Handlers\UserHandler($c->get(UserService::class)));


$router = new App\Core\Router($container);

$router->addRoute(HTTPMethod::GET, '/api/health', [App\Handlers\HealthHandler::class, 'check']);
$router->addRoute(HTTPMethod::GET, '/api/users', [App\Handlers\UserHandler::class, 'getAllUsers']);

$router->serve();