<?php

use App\Core\HTTPMethod;
use App\Core\Database;
use App\Core\DIContainer;
use App\Core\Transaction\PdoTransactionControl;
use App\Core\Transaction\TransactionControlInterface;

require_once __DIR__ . '/../src/Core/Autoloader.php';
session_set_cookie_params([
    'secure' => true,
    'httponly' => true,
    'samesite' => 'Strict'
]);
session_start();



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

$container->set(TransactionControlInterface::class, fn() => new PdoTransactionControl(
    $container->get(Database::class)
));


// setup router
$router = new App\Core\Router($container);

// API routes
$router->addRoute(HTTPMethod::GET, '/api/health', [App\Handlers\API\HealthHandler::class, 'handleCheck']);
$router->addRoute(HTTPMethod::GET, '/api/test', [App\Handlers\API\TestAPIHandler::class, 'handleTestAPI']);
$router->addRoute(HTTPMethod::GET, '/api/features', [App\Handlers\API\FeatureFlagHandler::class, 'handleCheck']);
$router->addRoute(HTTPMethod::POST, '/api/test-form', [App\Handlers\API\TestAPIHandler::class, 'handleTestFormAPI']);
$router->addRoute(HTTPMethod::POST, '/api/auth/login', [App\Handlers\API\AuthHandler::class, 'handleLogin']);
$router->addRoute(HTTPMethod::POST, '/api/auth/register', [App\Handlers\API\AuthHandler::class, 'handleRegister']);
$router->addRoute(HTTPMethod::POST, '/api/auth/logout', [App\Handlers\API\AuthHandler::class, 'logout']);
$router->addRoute(HTTPMethod::GET, '/api/auth/self', [App\Handlers\API\AuthHandler::class, 'handleSelf']);
$router->addRoute(HTTPMethod::GET, '/api/products', [App\Handlers\API\ProductHandler::class, 'handleGetAllProductsPaginated']);
$router->addRoute(HTTPMethod::GET, '/api/products/(id)', [App\Handlers\API\ProductHandler::class, 'handleGetProductById']);
$router->addRoute(HTTPMethod::GET, '/api/store/(id)', [App\Handlers\API\ProductHandler::class, 'handleGetProductsByStoreId']);




// API buyer routes
$router->addRoute(HTTPMethod::GET, '/api/profile', [App\Handlers\API\BuyerProfileHandler::class, 'handleGetBuyerProfile'], [App\Core\Middlewares\BuyerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::POST, '/api/profile/balance', [App\Handlers\API\BuyerProfileHandler::class, 'handlePatchBuyerProfileBalance'], [App\Core\Middlewares\BuyerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::GET, '/api/profile/balance', [App\Handlers\API\BuyerProfileHandler::class, 'handleGetBuyerProfileBalance'], [App\Core\Middlewares\BuyerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::GET, '/api/profile/cart', [App\Handlers\API\BuyerProfileHandler::class, 'handleGetBuyerProfileCartUniqueItems'], [App\Core\Middlewares\BuyerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::PATCH, '/api/profile/data', [App\Handlers\API\BuyerProfileHandler::class, 'handlePatchBuyerProfileData'], [App\Core\Middlewares\BuyerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::PATCH, '/api/profile/password', [App\Handlers\API\BuyerProfileHandler::class, 'handlePatchBuyerProfilePassword'], [App\Core\Middlewares\BuyerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::GET, '/api/cart', [App\Handlers\API\BuyerTransactionHandler::class, 'handleGetCart'], [App\Core\Middlewares\BuyerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::POST, '/api/cart', [App\Handlers\API\BuyerTransactionHandler::class, 'handleAddCart'], [App\Core\Middlewares\BuyerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::PATCH, '/api/cart', [App\Handlers\API\BuyerTransactionHandler::class, 'handlePatchCart'], [App\Core\Middlewares\BuyerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::DELETE, '/api/cart/(id)', [App\Handlers\API\BuyerTransactionHandler::class, 'handleDeleteCartProduct'], [App\Core\Middlewares\BuyerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::POST, '/api/checkout', [App\Handlers\API\BuyerTransactionHandler::class, 'handleCheckout'], [App\Core\Middlewares\BuyerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::GET, '/api/orders', [App\Handlers\API\BuyerTransactionHandler::class, 'handleGetOrders'], [App\Core\Middlewares\BuyerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::POST,'/api/orders/(id)/receive', [App\Handlers\API\BuyerTransactionHandler::class, 'handleReceiveOrder'], [App\Core\Middlewares\BuyerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::GET,'/api/auctions', [App\Handlers\API\AuctionHandler::class, 'handleGetAllAuctionsPaginated']);
$router->addRoute(HTTPMethod::GET,'/api/auctions/(id)', [App\Handlers\API\AuctionHandler::class, 'handleGetAuctionById']);
$router->addRoute(HTTPMethod::GET,'/api/auctions/(id)/bids', [App\Handlers\API\AuctionHandler::class, 'handleGetBidHistory']);

// API seller routes
$router->addRoute(HTTPMethod::GET,'/api/seller/dashboard', [App\Handlers\API\SellerDashboardHandler::class, 'handleDashboard'], [App\Core\Middlewares\SellerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::GET, '/api/seller/products', [App\Handlers\API\SellerProductHandler::class, 'handleGetSellerProducts'], [App\Core\Middlewares\SellerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::DELETE, '/api/seller/products/(id)', [App\Handlers\API\SellerProductHandler::class, 'handleDeleteProductById'], [App\Core\Middlewares\SellerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::POST, '/api/seller/products', [App\Handlers\API\SellerProductHandler::class, 'handleCreateProduct'], [App\Core\Middlewares\SellerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::POST, '/api/seller/products/(id)/update', [App\Handlers\API\SellerProductHandler::class, 'handleUpdateProduct'], [App\Core\Middlewares\SellerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::POST, '/api/seller/store/update', [App\Handlers\API\SellerStoreHandler::class, 'handleUpdateStore'], [App\Core\Middlewares\SellerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::GET, '/api/seller/store/balance', [App\Handlers\API\SellerStoreHandler::class, 'handleGetStoreBalance'], [App\Core\Middlewares\SellerAPIMiddleware::class]);

$router->addRoute(HTTPMethod::POST,'/api/seller/auctions', [App\Handlers\API\AuctionHandler::class, 'handleCreateAuction'], [App\Core\Middlewares\SellerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::GET,'/api/seller/auctions/(id)', [App\Handlers\API\AuctionHandler::class, 'handleGetAuctionById'], [App\Core\Middlewares\SellerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::POST,'/api/seller/auctions/(id)/cancel', [App\Handlers\API\AuctionHandler::class, 'handleCancelAuctionById'], [App\Core\Middlewares\SellerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::GET,'/api/seller/auctions-product/(id)', [App\Handlers\API\AuctionHandler::class, 'handleGetAuctionByProductId'], [App\Core\Middlewares\SellerAPIMiddleware::class]);

$router->addRoute(HTTPMethod::GET, '/api/seller/orders', [App\Handlers\API\SellerOrderHandler::class, 'handleGetOrders'], [App\Core\Middlewares\SellerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::GET, '/api/seller/orders/(order_id)', [App\Handlers\API\SellerOrderHandler::class, 'handleGetOrderDetail'], [App\Core\Middlewares\SellerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::POST, '/api/seller/orders/(order_id)/approve', [App\Handlers\API\SellerOrderHandler::class, 'handleApproveOrder'], [App\Core\Middlewares\SellerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::POST, '/api/seller/orders/(order_id)/reject', [App\Handlers\API\SellerOrderHandler::class, 'handleRejectOrder'], [App\Core\Middlewares\SellerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::POST, '/api/seller/orders/(order_id)/delivery', [App\Handlers\API\SellerOrderHandler::class, 'handleSetDelivery'], [App\Core\Middlewares\SellerAPIMiddleware::class]);
$router->addRoute(HTTPMethod::GET, '/api/seller/export', [App\Handlers\API\SellerDashboardHandler::class, 'handleDataExport'], [App\Core\Middlewares\SellerAPIMiddleware::class]);


// API Chat
$router->addRoute(HTTPMethod::GET, '/api/chat/rooms', [App\Handlers\API\ChatHandler::class, 'handleGetRooms'], [App\Core\Middlewares\AuthAPIMiddleware::class]);
$router->addRoute(HTTPMethod::POST, '/api/chat/rooms', [App\Handlers\API\ChatHandler::class, 'handleCreateRoom'], [App\Core\Middlewares\AuthAPIMiddleware::class]);
$router->addRoute(HTTPMethod::GET, '/api/chat/(storeid)/(buyerid)/messages', [App\Handlers\API\ChatHandler::class, 'handleGetMessages'], [App\Core\Middlewares\AuthAPIMiddleware::class]);
$router->addRoute(HTTPMethod::POST, '/api/chat/(ayam)/(bebek)/messages', [App\Handlers\API\ChatHandler::class, 'handlePostMessage'], [App\Core\Middlewares\AuthAPIMiddleware::class]);
$router->addRoute(HTTPMethod::POST, '/api/chat/(anjing)/(kucing)/read', [App\Handlers\API\ChatHandler::class, 'handleMarkRead'], [App\Core\Middlewares\AuthAPIMiddleware::class]);


// non-API routes
$router->addRoute(HTTPMethod::GET, '/test', [App\Handlers\Page\TestPageHandler::class, 'handleTest']);
$router->addRoute(HTTPMethod::GET, '/test-form', [App\Handlers\Page\TestPageHandler::class, 'handleTestForm']);
$router->addRoute(HTTPMethod::GET, '/login', [App\Handlers\Page\AuthPageHandler::class, 'handleLogin']);
$router->addRoute(HTTPMethod::GET, '/register', [App\Handlers\Page\AuthPageHandler::class, 'handleRegister']);
$router->addRoute(HTTPMethod::GET, '/', [App\Handlers\Page\ProductPageHandler::class, 'handleProductDiscovery']);
$router->addRoute(HTTPMethod::GET, '/products/(id)', [App\Handlers\Page\ProductPageHandler::class, 'handleGetProductById']);
$router->addRoute(HTTPMethod::GET, '/store/(id)', [App\Handlers\Page\StorePageHandler::class, 'handleGetStoreDetail']);

// non-API buyer routes
$router->addRoute(HTTPMethod::GET, '/profile', [App\Handlers\Page\BuyerProfilePageHandler::class, 'handleProfile'], [App\Core\Middlewares\BuyerPageMiddleware::class]);
$router->addRoute(HTTPMethod::GET, '/cart', [App\Handlers\Page\BuyerTransactionPageHandler::class, 'handleShoppingCart'], [App\Core\Middlewares\BuyerPageMiddleware::class]);
$router->addRoute(HTTPMethod::GET, '/checkout', [App\Handlers\Page\BuyerTransactionPageHandler::class, 'handleCheckout'], [App\Core\Middlewares\BuyerPageMiddleware::class]);
$router->addRoute(HTTPMethod::GET, '/orders', [App\Handlers\Page\BuyerTransactionPageHandler::class, 'handleGetOrders'], [App\Core\Middlewares\BuyerPageMiddleware::class]);

// non-API seller routes
$router->addRoute(HTTPMethod::GET, '/seller/dashboard', [App\Handlers\Page\SellerDashboardPageHandler::class, 'handleDashboard'], [App\Core\Middlewares\SellerPageMiddleware::class]);
$router->addRoute(HTTPMethod::GET, '/seller/products', [App\Handlers\Page\SellerProductPageHandler::class, 'handleSellerProductList'], [App\Core\Middlewares\SellerPageMiddleware::class]);
$router->addRoute(HTTPMethod::GET, '/seller/products/new', [App\Handlers\Page\SellerAddProductPageHandler::class, 'handleAddProductPage'], [App\Core\Middlewares\SellerPageMiddleware::class]);
$router->addRoute(HTTPMethod::GET, '/seller/edit', [App\Handlers\Page\SellerEditProductPageHandler::class, 'handleEditProductPage'], [App\Core\Middlewares\SellerPageMiddleware::class]);
$router->addRoute(HTTPMethod::GET, '/seller/orders', [App\Handlers\Page\SellerOrderPageHandler::class, 'handleOrderManagement'], [App\Core\Middlewares\SellerPageMiddleware::class]);
$router->serve();
