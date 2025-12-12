<?php
$loggedIn = isset($_SESSION['login']);
$username = $_SESSION['name'] ?? 'Guest';
$role = $_SESSION['role'] ?? '';
$initial = strtoupper(substr($username, 0, 1));
$currentPath = $_SERVER['REQUEST_URI'] ?? '';
$cartCount = 2;
$balance = 1234001;
?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="stylesheet" href="/style/navbar.css" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
        href="https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,200..1000;1,200..1000&display=swap"
        rel="stylesheet" />
</head>
<body>
<nav class="navbar">
    <div class="navbar-inner">
        <div class="navbar-left">
            <a href="/" class="navbar-brand" id="navbarBrand">Nimonspedia</a>
        </div>

        <div class="navbar-center" id="navbarCenter">
            <?php if ($loggedIn && $role === "SELLER"): ?>
                <a aria-label="seller dashboard" href="/seller/dashboard" class="nav-link <?= str_starts_with($currentPath, '/seller/dashboard') ? 'active' : '' ?>">
                    <!-- home icon -->
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                        <path d="M12 3l9 8h-3v10H6V11H3z" />
                    </svg>
                    Dashboard
                </a>

                <a aria-label="seller products" href="/seller/products" class="nav-link <?= str_starts_with($currentPath, '/seller/products') ? 'active' : '' ?>">
                    <!-- box icon -->
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                        <path d="M3 7l9-4 9 4v10l-9 4-9-4V7zm9 2.18L5.24 7 12 4.82 18.76 7 12 9.18zm0 9.64l6-2.67V9.64l-6 2.67v6.51z" />
                    </svg>
                    Produk
                </a>

                <a aria-label="seller orders" href="/seller/orders" class="nav-link <?= str_starts_with($currentPath, '/seller/orders') ? 'active' : '' ?>">
                    <!-- cart icon -->
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                        <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zm10
                    0c-1.1 0-1.99.9-1.99 2S15.9 22 17 22s2-.9 2-2-.9-2-2-2zM7.16
                    14l.84-2h8.59c.75 0 1.41-.41 1.75-1.03l3.58-6.49A.996.996 0
                    0 0 20.99 3H5.21l-.94-2H1v2h2l3.6 7.59L5.25
                    13c-.1.33-.15.67-.15 1 0 1.1.9 2 2 2h12v-2H7.42c-.14
                    0-.25-.11-.26-.25z" />
                    </svg>
                    Pesanan
                </a>
                <a href="#" class="nav-link logout" onclick="return handleLogout()">Logout</a>
            <?php endif; ?>
        </div>

        <div class="navbar-right">
            <div class="profile-menu">
                <?php
                $userId = $_SESSION['user_id'] ?? 0;
                $auctionFlag = \App\Services\FeatureFlagService::checkAuction($userId);
                if ($auctionFlag['is_enabled']):
                ?>
                <a aria-label="auctions" href="/auction" class="nav-link <?= str_starts_with($currentPath, '/auction') ? 'active' : '' ?>">
                    Lelang
                </a>
                <?php endif; ?>
                <?php
                $checkoutFlag = \App\Services\FeatureFlagService::checkCheckout($userId);
                if ($loggedIn):
                ?>
                    <?php if ($role === "BUYER"): ?>
                        <?php if ($checkoutFlag['is_enabled']): ?>
                        <a aria-label="cart" href="/cart" class="nav-link <?= str_starts_with($currentPath, '/cart') ? 'active' : '' ?>">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                                <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zm10
                                0c-1.1 0-1.99.9-1.99 2S15.9 22 17 22s2-.9 2-2-.9-2-2-2zM7.16
                                14l.84-2h8.59c.75 0 1.41-.41 1.75-1.03l3.58-6.49A.996.996 0
                                0 0 20.99 3H5.21l-.94-2H1v2h2l3.6 7.59L5.25
                                13c-.1.33-.15.67-.15 1 0 1.1.9 2 2 2h12v-2H7.42c-.14
                                0-.25-.11-.26-.25z" />
                            </svg>
                                <span id='cartBadge' class="cart-badge"></span>
                        </a>
                        <?php endif; ?>
                        <button aria-label="profile balance" class="profile-balance" id="profileBalance"></button>
                    <?php elseif($role === "SELLER"): ?>
                        <button aria-label="store balance" class="profile-balance" id="storeBalance">
                        </button>
                    <?php endif; ?>
                    <button class="profile-btn" id="profileBtn" aria-label="Profile menu">
                        <span class="profile-avatar"><?= htmlspecialchars($initial) ?></span>
                        <span id="profileName" class="profile-name"><?= htmlspecialchars($username) ?></span>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                            stroke="currentColor" fill="none" width="16" height="16">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>
                <?php else: ?>
                    <a class="login-button" href="/login" aria-label="login">
                        Masuk
                    </a>
                    <a class="daftar-button" href="/register" aria-label="Daftar">
                        Daftar
                    </a>

                <?php endif; ?>

                <div class="dropdown hidden" id="profileDropdown">
                    <?php if ($loggedIn && $role === 'BUYER'): ?>
                        <a href="/profile" class="profile" aria-label="profile">Profile</a>
                        <?php if ($checkoutFlag['is_enabled']): ?>
                        <a href="/orders" class="profile" aria-label="orders">Pembelian</a>
                        <?php endif; ?>
                    <?php else: ?>
                    <?php endif; ?>
                    <a href="#" onclick="return handleLogout()" class="logout" aria-label="logout">Logout</a>
                </div>
                <?php if ($role === 'SELLER'): ?>
                    <div class="hamburger-container">
                        <button class="hamburger" id="hamburgerBtn" aria-label="Toggle menu">
                            <span class="hamburger-line"></span>
                            <span class="hamburger-line"></span>
                            <span class="hamburger-line"></span>
                        </button>
                    </div>
                <?php endif; ?>
            </div>

        </div>
    </div>
    <?php if ($loggedIn && $role === 'BUYER'): ?>
        <div id="topupModal" class="topup-modal">
            <div class="topup-modal-content">
                <span id="closeModal" class="close">&times;</span>
                <h2>Top Up Saldo</h2>

                <label for="amount" class="label">Masukkan nominal top up</label>
                <div class="input-group">
                    <span class="currency">Rp</span>
                    <input type="number" id="amount" placeholder="0" min="1000" />
                </div>

                <button aria-label="Confirm button" id="confirmTopup" class="confirm-btn">Konfirmasi</button>
            </div>
        </div>
    <?php endif; ?>
    <script src="/script/navbar.js"></script>
</nav>

</body>

</html>
