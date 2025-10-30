<?php
$username = $username ?? ($_SESSION['name'] ?? 'User');
$initial = strtoupper(substr($username, 0, 1));
$currentPath = $_SERVER['REQUEST_URI'] ?? '';
?>
<nav class="navbar">
    <div class="navbar-inner">
        <div class="navbar-left">
            <!-- <a href="/seller/dashboard" class="navbar-logo">
                <img src="/assets/logo.png" alt="Logo" />
            </a> -->
            <a href="/seller/dashboard" class="navbar-brand">Nimonspedia Seller</a>
        </div>

        <div class="navbar-center">
            <a href="/seller/dashboard" class="nav-link <?= str_starts_with($currentPath, '/seller/dashboard') ? 'active' : '' ?>">
                <!-- home icon -->
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                    <path d="M12 3l9 8h-3v10H6V11H3z"/>
                </svg>
                Dashboard
            </a>

            <a href="/seller/products" class="nav-link <?= str_starts_with($currentPath, '/seller/products') ? 'active' : '' ?>">
                <!-- box icon -->
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                    <path d="M3 7l9-4 9 4v10l-9 4-9-4V7zm9 2.18L5.24 7 12 4.82 18.76 7 12 9.18zm0 9.64l6-2.67V9.64l-6 2.67v6.51z"/>
                </svg>
                Produk
            </a>

            <a href="/seller/orders" class="nav-link <?= str_starts_with($currentPath, '/seller/orders') ? 'active' : '' ?>">
                <!-- cart icon -->
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                    <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zm10
                    0c-1.1 0-1.99.9-1.99 2S15.9 22 17 22s2-.9 2-2-.9-2-2-2zM7.16
                    14l.84-2h8.59c.75 0 1.41-.41 1.75-1.03l3.58-6.49A.996.996 0
                    0 0 20.99 3H5.21l-.94-2H1v2h2l3.6 7.59L5.25
                    13c-.1.33-.15.67-.15 1 0 1.1.9 2 2 2h12v-2H7.42c-.14
                    0-.25-.11-.26-.25z"/>
                </svg>
                Pesanan
            </a>
        </div>


        <div class="navbar-right">
            <div class="profile-menu">
                <button class="profile-btn" id="profileBtn" aria-label="Profile menu">
                    <span class="profile-avatar"><?= htmlspecialchars($initial) ?></span>
                    <span class="profile-name"><?= htmlspecialchars($username) ?></span>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                        stroke="currentColor" fill="none" width="16" height="16">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M19 9l-7 7-7-7" />
                    </svg>
                </button>

                <div class="dropdown hidden" id="profileDropdown">
                    <a href="/logout" class="logout">Logout</a>
                </div>
            </div>
        </div>
    </div>
</nav>

<script src="/script/seller-navbar.js"></script>