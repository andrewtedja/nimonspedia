<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Order Management - Nimonspedia</title>
    <link rel="stylesheet" href="/style/seller-order.css">

</head>
<body>
    <?php include __DIR__ . '/../components/navbar.php'; ?>

    <div class="container">
        <div class="page-header">
            <h1>Manajemen Pesanan</h1>
            <p>Lihat dan kelola pesanan dari store Anda</p>
        </div>

        <div class="filters-section">
            <div class="status-tabs">
                <button class="tab-btn active" data-status="all">All Orders</button>
                <button class="tab-btn" data-status="waiting_approval">Waiting Approval</button>
                <button class="tab-btn" data-status="approved">Approved</button>
                <button class="tab-btn" data-status="on_delivery">On Delivery</button>
                <button class="tab-btn" data-status="received">Received</button>
                <button class="tab-btn" data-status="rejected">Rejected</button>
            </div>

            <div class="search-box">
                <input type="text" id="searchInput" placeholder="Search by Order ID or Buyer Name...">
            </div>
        </div>

        <div class="orders-container">
            <div id="loadingState" class="loading-state">
                <div class="spinner"></div>
                <p>Loading orders...</p>
            </div>

            <div id="emptyState" class="empty-state hidden" >
                <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
                    <circle cx="60" cy="60" r="50" fill="#f3f4f6"/>
                    <path d="M60 35v30M60 75h.01" stroke="#9ca3af" stroke-width="4" stroke-linecap="round"/>
                </svg>
                <h3>No Orders Found</h3>
                <p id="emptyStateMessage">No orders match your current filters</p>
            </div>

            <div id="ordersTable" class="hidden">
                <table class="orders-table">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Tanggal</th>
                            <th>Pembeli</th>
                            <th>Products</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="ordersTableBody">
                        <!--CONTAINER BUAT ORDER -->
                    </tbody>
                </table>

                <!-- Pagination -->
                <div class="pagination-container">
                    <div class="pagination-info">
                        <span id="paginationInfo"></span>
                    </div>
                    <div class="pagination-controls">
                        <button id="prevPage" class="pagination-btn">Previous</button>
                        <div id="pageNumbers" class="page-numbers"></div>
                        <button id="nextPage" class="pagination-btn">Next</button>
                    </div>
                    <div class="items-per-page">
                        <label>Items per page:</label>
                        <select id="limitSelect">
                            <option value="4">4</option>
                            <option value="8">8</option>
                            <option value="12" selected>12</option>
                            <option value="20">20</option>
                        </select>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Order Detail Modal -->
    <div id="orderDetailModal" class="modal hidden">
        <div class="modal-content">
            <div class="modal-header">
                <h2>Order Details</h2>
                <span class="close-btn">&times;</span>
            </div>
            <div class="modal-body" id="orderDetailContent">
                <!-- CONTAINER BUAT ORDER DETAILS -->
            </div>
        </div>
    </div>

    <!-- Reject Modal -->
    <div id="rejectModal" class="modal hidden">
        <div class="modal-content modal-small">
            <div class="modal-header">
                <h2>Reject Order</h2>
                <span class="close-btn">&times;</span>
            </div>
            <div class="modal-body">
                <p>Please provide a reason for rejecting this order:</p>
                <textarea id="rejectReason" rows="4" placeholder="Enter rejection reason..." required></textarea>
                <div class="error-message hidden" id="rejectError" ></div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" id="cancelReject">Cancel</button>
                <button class="btn btn-danger" id="confirmReject">Reject Order</button>
            </div>
        </div>
    </div>

    <!-- Approve Modal -->
    <div id="approveModal" class="modal hidden">
        <div class="modal-content modal-small">
            <div class="modal-header">
            <h2>Approve Order</h2>
            <span class="close-btn">&times;</span>
            </div>
            <div class="modal-body">
            <p>Are you sure you want to approve this order?</p>
            </div>
            <div class="modal-footer">
            <button class="btn btn-secondary" id="cancelApprove">Cancel</button>
            <button class="btn btn-primary" id="confirmApprove">Approve Order</button>
            </div>
        </div>
    </div>


    <!-- Delivery Modal -->
    <div id="deliveryModal" class="modal hidden">
        <div class="modal-content modal-small">
            <div class="modal-header">
                <h2>Set Delivery Time</h2>
                <span class="close-btn">&times;</span>
            </div>
            <div class="modal-body">
                <p>Select estimated delivery date and time:</p>
                <input type="datetime-local" id="deliveryTime" required>
                <div class="error-message hidden" id="deliveryError" ></div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" id="cancelDelivery">Cancel</button>
                <button class="btn btn-primary" id="confirmDelivery">Set Delivery</button>
            </div>
        </div>
    </div>

    <!-- Toast Notification -->
    <div id="toast" class="toast hidden"></div>

    <script src="/script/seller_order.js"></script>
</body>
</html>