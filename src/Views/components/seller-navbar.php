<?php
$username = $username ?? ($_SESSION['name'] ?? 'User');
$initial = strtoupper(substr($username, 0, 1));
?>
<nav class="navbar">
    <div class="navbar-inner">
        <div class="navbar-left">
            <!-- <a href="/seller/dashboard" class="navbar-logo">
                <img src="/assets/logo.png" alt="Logo" />
            </a> -->
            Tokopedia Seller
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