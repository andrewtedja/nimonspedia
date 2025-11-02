let currentPage = 1;
let currentLimit = 12;
let currentStatus = "all";
let currentSearch = "";
let currentOrderId = null;
let debounceTimer = null;

// Init
document.addEventListener("DOMContentLoaded", () => {
	initializeEventListeners();
	loadOrders();
});

// Event Listeners
function initializeEventListeners() {
	// Status tabs
	document.querySelectorAll(".tab-btn").forEach((btn) => {
		btn.addEventListener("click", (e) => {
			document
				.querySelectorAll(".tab-btn")
				.forEach((b) => b.classList.remove("active"));
			e.target.classList.add("active");
			currentStatus = e.target.dataset.status;
			currentPage = 1;
			loadOrders();
		});
	});

	// Search with debounce
	document.getElementById("searchInput").addEventListener("input", (e) => {
		clearTimeout(debounceTimer);
		debounceTimer = setTimeout(() => {
			currentSearch = e.target.value;
			currentPage = 1;
			loadOrders();
		}, 500);
	});

	// Pagination
	document.getElementById("prevPage").addEventListener("click", () => {
		if (currentPage > 1) {
			currentPage--;
			loadOrders();
		}
	});

	document.getElementById("nextPage").addEventListener("click", () => {
		currentPage++;
		loadOrders();
	});

	document.getElementById("limitSelect").addEventListener("change", (e) => {
		currentLimit = parseInt(e.target.value);
		currentPage = 1;
		loadOrders();
	});

	// Modal close
	document.querySelectorAll(".close-btn").forEach((btn) => {
		btn.addEventListener("click", () => {
			closeAllModals();
		});
	});

	// Cancel
	document
		.getElementById("cancelReject")
		.addEventListener("click", closeAllModals);
	document
		.getElementById("cancelDelivery")
		.addEventListener("click", closeAllModals);

	// Confirm
	document
		.getElementById("confirmReject")
		.addEventListener("click", handleRejectConfirm);
	document
		.getElementById("confirmDelivery")
		.addEventListener("click", handleDeliveryConfirm);

	// Close modal on outside click
	window.addEventListener("click", (e) => {
		if (e.target.classList.contains("modal")) {
			closeAllModals();
		}
	});
}

// Load orders dr API
async function loadOrders() {
	showLoading();

	const params = new URLSearchParams({
		page: currentPage,
		limit: currentLimit,
		status: currentStatus,
	});

	if (currentSearch) {
		params.append("search", currentSearch);
	}

	try {
		const response = await fetch(`/api/seller/orders?${params.toString()}`);
		const text = await response.text();
		let data;
		try {
			data = JSON.parse(text);
		} catch {
			console.error("Invalid JSON:", text);
			return;
		}

		if (data.success) {
			displayOrders(data.data.orders);
			if (data.pagination) {
				displayPagination(data.pagination);
			}
		} else {
			showError("Failed to load orders");
		}
	} catch (error) {
		console.error("Error loading orders:", error);
		showError("Failed to load orders");
	}
}

// Display orders in table
function displayOrders(orders) {
	const tbody = document.getElementById("ordersTableBody");
	const loadingState = document.getElementById("loadingState");
	const emptyState = document.getElementById("emptyState");
	const ordersTable = document.getElementById("ordersTable");

	loadingState.style.display = "none";

	if (orders.length === 0) {
		emptyState.style.display = "block";
		ordersTable.style.display = "none";
		updateEmptyStateMessage();
		return;
	}

	emptyState.style.display = "none";
	ordersTable.style.display = "block";

	tbody.innerHTML = orders
		.map(
			(order) => `
        <tr>
            <td><span class="order-id">#${order.order_id}</span></td>
            <td>${formatDate(order.created_at)}</td>
            <td>${escapeHtml(order.buyer_name)}</td>
            <td>
                <div class="product-list">
                    ${order.items
						.slice(0, 2)
						.map(
							(item) => `
                        <div class="product-item">
                            <img src="${item.image}" alt="${escapeHtml(
								item.product_name
							)}" class="product-thumb">
                            <span>${escapeHtml(item.product_name)} (${
								item.quantity
							}x)</span>
                        </div>
                    `
						)
						.join("")}
                    ${
						order.items.length > 2
							? `<span style="font-size: 12px; color: #666;">+${
									order.items.length - 2
							  } more</span>`
							: ""
					}
                </div>
            </td>
            <td><strong>Rp ${formatPrice(order.total_price)}</strong></td>
            <td><span class="status-badge status-${
				order.status
			}">${formatStatus(order.status)}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-info btn-sm" onclick="viewOrderDetail(${
						order.order_id
					})">Detail</button>
                    ${getActionButtons(order)}
                </div>
            </td>
        </tr>
    `
		)
		.join("");
}

// Get action buttons based on order status
function getActionButtons(order) {
	switch (order.status) {
		case "waiting_approval":
			return `
                <button class="btn btn-primary btn-sm" onclick="approveOrder(${order.order_id})">Approve</button>
                <button class="btn btn-danger btn-sm" onclick="openRejectModal(${order.order_id})">Reject</button>
            `;
		case "approved":
			return `<button class="btn btn-primary btn-sm" onclick="openDeliveryModal(${order.order_id})">Set Delivery</button>`;
		default:
			return "";
	}
}

// Display pagination
function displayPagination(pagination) {
	const prevBtn = document.getElementById("prevPage");
	const nextBtn = document.getElementById("nextPage");
	const pageNumbers = document.getElementById("pageNumbers");

	prevBtn.disabled = pagination.current_page === 1;
	nextBtn.disabled = pagination.current_page === pagination.total_pages;

	// Generate page numbers
	const pages = [];
	const maxPages = 5;
	let startPage = Math.max(1, pagination.current_page - 2);
	let endPage = Math.min(pagination.total_pages, startPage + maxPages - 1);

	if (endPage - startPage < maxPages - 1) {
		startPage = Math.max(1, endPage - maxPages + 1);
	}

	for (let i = startPage; i <= endPage; i++) {
		pages.push(i);
	}

	pageNumbers.innerHTML = pages
		.map(
			(page) => `
        <button class="page-number ${
			page === pagination.current_page ? "active" : ""
		}" 
                onclick="goToPage(${page})">${page}</button>
    `
		)
		.join("");
}

// View order detail
async function viewOrderDetail(orderId) {
	try {
		const response = await fetch(`/api/seller/orders/${orderId}`);
		const text = await response.text();

		let data;
		try {
			data = JSON.parse(text);
			console.log("Order detail loaded:", data);
		} catch (e) {
			console.error("Invalid JSON response:", text);
			showError("Server returned invalid JSON.");
			return;
		}

		if (data.success) {
			displayOrderDetail(data.data);
			document.getElementById("orderDetailModal").style.display = "block";
		} else {
			showError(data.message || "Failed to load order details");
		}
	} catch (error) {
		console.error("Error loading order detail:", error);
		showError("Failed to load order details");
	}
}

// Display order detail in modal
function displayOrderDetail(order) {
	const content = document.getElementById("orderDetailContent");

	content.innerHTML = `
        <div class="order-detail-section">
            <h3>Order Information</h3>
            <div class="detail-grid">
                <div class="detail-item">
                    <span class="detail-label">Order ID</span>
                    <span class="detail-value">#${order.order_id}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Status</span>
                    <span class="detail-value"><span class="status-badge status-${
						order.status
					}">${formatStatus(order.status)}</span></span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Order Date</span>
                    <span class="detail-value">${formatDate(
						order.created_at
					)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Total Price</span>
                    <span class="detail-value"><strong>Rp ${formatPrice(
						order.total_price
					)}</strong></span>
                </div>
            </div>
        </div>

        <div class="order-detail-section">
            <h3>Buyer Information</h3>
            <div class="detail-grid">
                <div class="detail-item">
                    <span class="detail-label">Name</span>
                    <span class="detail-value">${escapeHtml(
						order.buyer_name
					)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Email</span>
                    <span class="detail-value">${escapeHtml(
						order.buyer_email
					)}</span>
                </div>
                <div class="detail-item" style="grid-column: 1 / -1;">
                    <span class="detail-label">Shipping Address</span>
                    <span class="detail-value">${escapeHtml(
						order.shipping_address
					)}</span>
                </div>
            </div>
        </div>

        ${
			order.delivery_time
				? `
            <div class="order-detail-section">
                <h3>Delivery Information</h3>
                <div class="detail-item">
                    <span class="detail-label">Estimated Delivery</span>
                    <span class="detail-value">${formatDate(
						order.delivery_time
					)}</span>
                </div>
            </div>
        `
				: ""
		}

        ${
			order.reject_reason
				? `
            <div class="order-detail-section">
                <div class="detail-item">
                    <span class="detail-label">Rejection Reason</span>
                    <span class="detail-value" style="color: #dc2626;">${escapeHtml(
						order.reject_reason
					)}</span>
                </div>
            </div>
        `
				: ""
		}

        <div class="order-detail-section">
            <h3>Products</h3>
            <div class="product-detail-list">
                ${order.items
					.map(
						(item) => `
                    <div class="product-detail-item">
                        <img src="${item.image}" alt="${escapeHtml(
							item.product_name
						)}" class="product-detail-img">
                        <div class="product-detail-info">
                            <div class="product-detail-name">${escapeHtml(
								item.product_name
							)}</div>
                            <div class="product-detail-meta">Quantity: ${
								item.quantity
							} × Rp ${formatPrice(item.price_at_order)}</div>
                        </div>
                        <div class="product-detail-price">
                            Rp ${formatPrice(item.subtotal)}
                        </div>
                    </div>
                `
					)
					.join("")}
            </div>
        </div>
    `;
}

// Approve order
async function approveOrder(orderId) {
	if (!confirm("Are you sure you want to approve this order?")) {
		return;
	}

	try {
		const response = await fetch(`/api/seller/orders/${orderId}/approve`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
		});

		const data = await response.json();

		if (data.success) {
			showToast("Order approved successfully", "success");
			loadOrders();
		} else {
			showError(data.error || "Failed to approve order");
		}
	} catch (error) {
		console.error("Error approving order:", error);
		showError("Failed to approve order");
	}
}

// Open reject modal
function openRejectModal(orderId) {
	currentOrderId = orderId;
	document.getElementById("rejectReason").value = "";
	document.getElementById("rejectError").style.display = "none";
	document.getElementById("rejectModal").style.display = "block";
}

// Handle reject confirmation
async function handleRejectConfirm() {
	const reason = document.getElementById("rejectReason").value.trim();
	const errorEl = document.getElementById("rejectError");

	if (!reason) {
		errorEl.textContent = "Please provide a reason for rejection";
		errorEl.style.display = "block";
		return;
	}

	const btn = document.getElementById("confirmReject");
	btn.disabled = true;
	btn.textContent = "Rejecting...";

	try {
		const response = await fetch(
			`/api/seller/orders/${currentOrderId}/reject`,
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ reject_reason: reason }),
			}
		);

		const data = await response.json();

		if (data.success) {
			showToast("Order rejected and buyer refunded", "success");
			closeAllModals();
			loadOrders();
		} else {
			errorEl.textContent = data.error || "Failed to reject order";
			errorEl.style.display = "block";
		}
	} catch (error) {
		console.error("Error rejecting order:", error);
		errorEl.textContent = "Failed to reject order";
		errorEl.style.display = "block";
	} finally {
		btn.disabled = false;
		btn.textContent = "Reject Order";
	}
}

// Open delivery modal
function openDeliveryModal(orderId) {
	currentOrderId = orderId;

	// Set minimum date to today
	const now = new Date();
	now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
	document.getElementById("deliveryTime").min = now
		.toISOString()
		.slice(0, 16);
	document.getElementById("deliveryTime").value = "";

	document.getElementById("deliveryError").style.display = "none";
	document.getElementById("deliveryModal").style.display = "block";
}

// Handle delivery confirmation
async function handleDeliveryConfirm() {
	const deliveryTime = document.getElementById("deliveryTime").value;
	const errorEl = document.getElementById("deliveryError");

	if (!deliveryTime) {
		errorEl.textContent = "Please select a delivery time";
		errorEl.style.display = "block";
		return;
	}

	const btn = document.getElementById("confirmDelivery");
	btn.disabled = true;
	btn.textContent = "Setting...";

	try {
		const response = await fetch(
			`/api/seller/orders/${currentOrderId}/delivery`,
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ delivery_time: deliveryTime }),
			}
		);

		const data = await response.json();

		if (data.success) {
			showToast("Order is now on delivery", "success");
			closeAllModals();
			loadOrders();
		} else {
			errorEl.textContent = data.error || "Failed to set delivery";
			errorEl.style.display = "block";
		}
	} catch (error) {
		console.error("Error setting delivery:", error);
		errorEl.textContent = "Failed to set delivery";
		errorEl.style.display = "block";
	} finally {
		btn.disabled = false;
		btn.textContent = "Set Delivery";
	}
}

// Utility functions
function goToPage(page) {
	currentPage = page;
	loadOrders();
}

function showLoading() {
	document.getElementById("loadingState").style.display = "block";
	document.getElementById("emptyState").style.display = "none";
	document.getElementById("ordersTable").style.display = "none";
}

function updateEmptyStateMessage() {
	const messageEl = document.getElementById("emptyStateMessage");

	if (currentSearch) {
		messageEl.textContent = `No orders found for "${currentSearch}"`;
	} else if (currentStatus !== "all") {
		messageEl.textContent = `No ${formatStatus(
			currentStatus
		)} orders found`;
	} else {
		messageEl.textContent = "No orders found";
	}
}

function closeAllModals() {
	document.querySelectorAll(".modal").forEach((modal) => {
		modal.style.display = "none";
	});
	currentOrderId = null;
}

function showToast(message, type = "success") {
	const toast = document.getElementById("toast");
	toast.textContent = message;
	toast.className = `toast ${type}`;
	toast.style.display = "block";

	setTimeout(() => {
		toast.style.display = "none";
	}, 3000);
}

function showError(message) {
	showToast(message, "error");
}

function formatPrice(price) {
	return new Intl.NumberFormat("id-ID").format(price);
}

function formatDate(dateString) {
	const date = new Date(dateString);
	return date.toLocaleDateString("id-ID", {
		year: "numeric",
		month: "short",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	});
}

function formatStatus(status) {
	const statusMap = {
		waiting_approval: "Waiting Approval",
		approved: "Approved",
		on_delivery: "On Delivery",
		received: "Received",
		rejected: "Rejected",
	};
	return statusMap[status] || status;
}

function escapeHtml(text) {
	const div = document.createElement("div");
	div.textContent = text;
	return div.innerHTML;
}
