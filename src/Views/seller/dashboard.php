<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= htmlspecialchars($title ?? 'Dashboard Seller') ?></title>
    <link rel="stylesheet" href="/style/toast.css" />
    <link rel="stylesheet" href="/style/navbar.css">
    <link rel="stylesheet" href="/style/seller-dashboard.css">
    <link href="https://cdn.quilljs.com/1.3.6/quill.snow.css" rel="stylesheet">
</head>
<body>
    <header>
        <?php include __DIR__ . '/../components/navbar.php'; ?>
    </header>

    <main class="main-content">
        <section class="store-info-card">
            <div class="store-header">
              <div class="store-logo">
                <div class="logo-preview">
                    <?php if (!empty($data['store_logo_path'])): ?>
                    <img id="storeLogoPreview" src="<?= htmlspecialchars($data['store_logo_path']) ?>" alt="Store Logo" onerror="this.src='/assets/placeholder.jpg'">
                    <?php else: ?>
                    <svg id="storeLogoPreview" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="40" height="40" fill="#bbb">
                        <path d="M4 4h16v4H4zm0 6h16v10H4zm2 2v6h12v-6z"/>
                    </svg>
                    <?php endif; ?>
                </div>

                <input type="file" id="storeLogoInput" accept="image/png, image/jpeg, image/webp" class="hidden" />
                <button id="btnChangeLogo" class="btn-edit-logo hidden" onclick="triggerLogoInput()">Change Logo</button>
            </div>

                <div class="store-details">
                    <h1 id="storeNameDisplay"><?= htmlspecialchars($data['store_name']) ?></h1>
                    <input id="storeNameInput"
                        type="text"
                        value="<?= htmlspecialchars($data['store_name']) ?>"
                        class="hidden edit-field" />

                    <div id="storeDescriptionDisplay" class="store-description">
                        <?= $data['store_description'] ?>
                    </div>

                    <div class="store-meta">
                        <?php
                            $joinedDate = $data['joined_date'];
                            if ($joinedDate instanceof DateTime) {
                                $joinedDate = $joinedDate->format('d M Y');
                            }
                        ?>
                        <span class="joined">Bergabung: <?= htmlspecialchars($joinedDate) ?></span>
                    </div>

                    <div id="editor" class="hidden"></div>
                    <input type="hidden" id="storeDescriptionHidden" name="store_description" />

                    <div class="edit-buttons hidden">
                        <button class="btn-save" onclick="saveStoreInfo()">Simpan</button>
                        <button class="btn-cancel" onclick="cancelEdit()">Batal</button>
                    </div>
                </div>

                <div class="store-actions">
                    <button class="btn-edit" onclick="enableEditMode()">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                            <path d="M3 17.25V21h3.75l11.06-11.06-3.75-3.75L3 17.25zM20.71
                            7.04a1.003 1.003 0 0 0 0-1.42l-2.34-2.34a1.003
                            1.003 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 1.84-1.82z"/>
                        </svg>
                        Edit Info
                    </button>
                    <a href="/api/seller/export" class="btn btn-success" id="export-csv-link">
                        Export Data CSV
                    </a>
                </div>
            </div>
        </section>

        <section class="stats-grid">
            <div class="stat-card">
                <div class="stat-icon box-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                        <path d="M3 7l9-4 9 4v10l-9 4-9-4V7zm9 2.18L5.24 7 12 4.82
                        18.76 7 12 9.18zm0 9.64l6-2.67V9.64l-6 2.67v6.51z"/>
                    </svg>
                </div>
                <div class="stat-content">
                    <h3>Total Produk Unik</h3>
                    <p class="stat-number"><?= number_format($data['total_products']) ?></p>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-icon cart-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                        <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9
                        2-2-.9-2-2-2zm10 0c-1.1 0-1.99.9-1.99
                        2S15.9 22 17 22s2-.9 2-2-.9-2-2-2zM7.16
                        14l.84-2h8.59c.75 0 1.41-.41
                        1.75-1.03l3.58-6.49A.996.996 0
                        0 0 20.99 3H5.21l-.94-2H1v2h2l3.6
                        7.59L5.25 13c-.1.33-.15.67-.15
                        1 0 1.1.9 2 2 2h12v-2H7.42c-.14
                        0-.25-.11-.26-.25z"/>
                    </svg>
                </div>
                <div class="stat-content">
                    <h3>Pesanan Pending</h3>
                    <p class="stat-number"><?= number_format($data['pending_orders']) ?></p>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-icon warning-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                    <path d="M3 7l9-4 9 4v10l-9 4-9-4V7zm9 2.18L5.24 7 12 4.82 18.76 7 12 9.18zM11 11v4.59l-1.3-1.3-1.4 1.42 3.7 3.7 3.7-3.7-1.4-1.42-1.3 1.3V11h-2z"/>
                    </svg>
                </div>
                <div class="stat-content">
                    <h3>Stok Menipis</h3>
                    <p class="stat-number"><?= number_format($data['low_stock_products']) ?></p>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-icon money-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                        <path d="M3 17h2v2H3v-2zm4-4h2v6H7v-6zm4-4h2v10h-2V9zm4
                        2h2v8h-2v-8zm4-4h2v12h-2V7z"/>
                    </svg>
                </div>
                <div class="stat-content">
                    <h3>Total Pendapatan</h3>
                    <p class="stat-number">Rp <?= number_format($data['total_revenue'], 0, ',', '.') ?></p>
                </div>
            </div>
        </section>

        <!-- Quick Actions -->
        <section class="quick-actions">
            <h2>Aksi Cepat</h2>
            <div class="action-buttons">
                <a href="/seller/products" class="action-btn btn-green">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                        <path d="M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4
                        8h14v-2H7v2zm0-4h14v-2H7v2zm0-6v2h14V7H7z"/>
                    </svg>
                    Kelola Produk
                </a>
                <a href="/seller/orders" class="action-btn btn-blue">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                        <path d="M21 2H3v20l3-1.5 3 1.5 3-1.5
                        3 1.5 3-1.5 3 1.5V2zM8 15H6v-2h2v2zm0-4H6V9h2v2zm0-4H6V5h2v2zm10
                        8H10v-2h8v2zm0-4H10V9h8v2zm0-4H10V5h8v2z"/>
                    </svg>
                    Lihat Orders
                </a>
                <a href="/seller/products/new" class="action-btn btn-purple">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                        <path d="M19 13H13v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
                    </svg>
                    Tambah Produk Baru
                </a>
            </div>
        </section>

        <section class="recent-orders">
            <h2>Pesanan Terbaru</h2>
            <div class="orders-table">
                <?php if (empty($data['recent_orders'])): ?>
                    <p class="no-orders">Belum ada pesanan</p>
                <?php else: ?>
                    <table>
                        <thead>
                            <tr>
                                <th>No. Pesanan</th>
                                <th>Pembeli</th>
                                <th>Total</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach ($data['recent_orders'] as $order): ?>
                                <tr>
                                    <td>TKP-<?= htmlspecialchars($order->order_id) ?></td>
                                    <td><?= htmlspecialchars($order->buyer_name ?? 'N/A') ?></td>
                                    <td>Rp <?= number_format($order->total_price, 0, ',', '.') ?></td>
                                    <td>
                                        <?php
                                        $statusValue = $order->order_status ?? $order->status ?? null;
                                        $statusClass = match($statusValue) {
                                            'waiting_approval' => 'badge-pending',
                                            'approved' => 'badge-processing',
                                            'on_delivery' => 'badge-shipped',
                                            'received' => 'badge-delivered',
                                            'rejected' => 'badge-rejected',
                                            default => 'badge-pending'
                                        };

                                        $statusText = match($statusValue) {
                                            'waiting_approval' => 'Waiting Approval',
                                            'approved'         => 'Approved',
                                            'on_delivery'      => 'On Delivery',
                                            'received'         => 'Received',
                                            'rejected'         => 'Rejected',
                                            default            => ($statusValue !== null ? ucfirst((string)$statusValue) : 'Unknown')
                                        };
                                        ?>
                                        <span class="badge <?= $statusClass ?>">
                                            <?= htmlspecialchars($statusText) ?>
                                        </span>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                <?php endif; ?>
            </div>
        </section>
    </main>

    <script src="/script/toast.js"></script>
    <script src="https://cdn.quilljs.com/1.3.6/quill.js"></script>
    <script src="/script/seller_dashboard.js"></script>
</body>
</html>
