<?php

use App\Core\HTTPMethod;

require_once __DIR__ . '/../src/Core/Autoloader.php';

// autoloader register
$autoloader = new App\Core\Autoloader(__DIR__ . '/../src/');
$autoloader->register();

$router = new App\Core\Router();

$router->addRoute(HTTPMethod::GET, '/api/health', [App\Controllers\HealthController::class, 'check']);

$router->serve();