let currentPage = 1;
let currentLimit = 12;
let currentStatus = "all";
let currentSearch = "";
let currentOrderId = null;
let debounceTimer = null;

// Reusable toggle
function toggleModal(id, show = true) {
	const modal = document.getElementById(id);
	if (!modal) {
		console.warn(`Modal with id "${id}" not found`);
		return;
	}

	modal.classList.toggle("hidden", !show);
}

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

	// Modal close buttons
	document.querySelectorAll(".close-btn").forEach((btn) => {
		btn.addEventListener("click", () => {
			closeAllModals();
		});
	});

	// Cancel buttons
	const cancelReject = document.getElementById("cancelReject");
	if (cancelReject) {
		cancelReject.addEventListener("click", closeAllModals);
	}

	const cancelApprove = document.getElementById("cancelApprove");
	if (cancelApprove) {
		cancelApprove.addEventListener("click", closeAllModals);
	}

	const cancelDelivery = document.getElementById("cancelDelivery");
	if (cancelDelivery) {
		cancelDelivery.addEventListener("click", closeAllModals);
	}

	// Confirm buttons
	const confirmReject = document.getElementById("confirmReject");
	if (confirmReject) {
		confirmReject.addEventListener("click", handleRejectConfirm);
	}

	const confirmApprove = document.getElementById("confirmApprove");
	if (confirmApprove) {
		confirmApprove.addEventListener("click", handleApproveConfirm);
	}

	const confirmDelivery = document.getElementById("confirmDelivery");
	if (confirmDelivery) {
		confirmDelivery.addEventListener("click", handleDeliveryConfirm);
	}

	// Close modal on outside click
	window.addEventListener("click", (e) => {
		if (e.target.classList.contains("modal")) {
			closeAllModals();
		}
	});
}

// Load orders dr API
function loadOrders() {
	showLoading();

	const params = new URLSearchParams({
		page: currentPage,
		limit: currentLimit,
		status: currentStatus,
	});

	if (currentSearch) {
		params.append("search", currentSearch);
	}

	const xhr = new XMLHttpRequest();
	xhr.open("GET", `/api/seller/orders?${params.toString()}`, true);

	xhr.onreadystatechange = function () {
		if (xhr.readyState === 4) {
			if (xhr.status === 200) {
				let data;
				try {
					data = JSON.parse(xhr.responseText);
				} catch (e) {
					console.error("Invalid JSON:", xhr.responseText);
					showError("Invalid server response");
					return;
				}

				if (data.success) {
					displayOrders(data.data.orders);
					if (data.pagination) displayPagination(data.pagination);
				} else {
					showError("Failed to load orders");
				}
			} else {
				showError("Failed to connect to server");
			}
		}
	};

	xhr.send();
}

// Display orders in table
function displayOrders(orders) {
	const tbody = document.getElementById("ordersTableBody");
	const loadingState = document.getElementById("loadingState");
	const emptyState = document.getElementById("emptyState");
	const ordersTable = document.getElementById("ordersTable");

	// Hide loading
	if (loadingState) loadingState.classList.add("hidden");

	if (orders.length === 0) {
		if (emptyState) emptyState.classList.remove("hidden");
		if (ordersTable) ordersTable.classList.add("hidden");
		updateEmptyStateMessage();
		return;
	}

	if (emptyState) emptyState.classList.add("hidden");
	if (ordersTable) ordersTable.classList.remove("hidden");

	tbody.innerHTML = orders
		.map(
			(order) => `
        <tr>
            <td><span class="order-id">TKP-${order.order_id}</span></td>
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
							)}" class="product-thumb"
							onerror="this.src='/assets/placeholder.jpg'"
							>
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
                <button class="btn btn-primary btn-sm" onclick="openApproveModal(${order.order_id})">Approve</button>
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
	const paginationInfo = document.getElementById("paginationInfo");

	if (prevBtn) prevBtn.disabled = pagination.current_page === 1;
	if (nextBtn)
		nextBtn.disabled = pagination.current_page === pagination.total_pages;

	// Update pagination info
	if (paginationInfo) {
		const start = (pagination.current_page - 1) * pagination.per_page + 1;
		const end = Math.min(
			pagination.current_page * pagination.per_page,
			pagination.total
		);
		paginationInfo.textContent = `Showing ${start}-${end} of ${pagination.total} orders`;
	}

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

	if (pageNumbers) {
		pageNumbers.innerHTML = pages
			.map(
				(page) => `
			<button class="page-number ${page === pagination.current_page ? "active" : ""}"
					onclick="goToPage(${page})">${page}</button>
		`
			)
			.join("");
	}
}

// View order detail
function viewOrderDetail(orderId) {
	const xhr = new XMLHttpRequest();
	xhr.open("GET", `/api/seller/orders/${orderId}`, true);

	xhr.onreadystatechange = function () {
		if (xhr.readyState === 4) {
			if (xhr.status === 200) {
				try {
					const data = JSON.parse(xhr.responseText);
					if (data.success) {
						displayOrderDetail(data.data);
						toggleModal("orderDetailModal", true);
					} else {
						showError(
							data.message || "Failed to load order details"
						);
					}
				} catch (e) {
					console.error("Invalid JSON:", xhr.responseText);
					showError("Invalid JSON response");
				}
			} else {
				showError("Failed to load order details");
			}
		}
	};

	xhr.send();
}

// Display UI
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
			order.confirmed_at || order.delivery_time || order.received_at
				? `
		<div class="order-detail-section">
			<h3>Order Progress</h3>
			${
				order.confirmed_at
					? `
				<div class="detail-item">
					<span class="detail-label">Confirmed At</span>
					<span class="detail-value">${formatDate(order.confirmed_at)}</span>
				</div>`
					: ""
			}
			${
				order.delivery_time
					? `
				<div class="detail-item">
					<span class="detail-label">Estimated Delivery</span>
					<span class="detail-value">${formatDate(order.delivery_time)}</span>
				</div>`
					: ""
			}
			${
				order.received_at
					? `
				<div class="detail-item">
					<span class="detail-label">Received At</span>
					<span class="detail-value">${formatDate(order.received_at)}</span>
				</div>`
					: ""
			}
		</div>`
				: ""
		}
        ${
			order.reject_reason
				? `
		<div class="order-detail-section">
			<h3>Rejection Information</h3>
			<div class="detail-item">
				<span class="detail-label">Reason</span>
				<span class="detail-value" style="color: #dc2626;">
					${escapeHtml(order.reject_reason)}
				</span>
			</div>
		</div>`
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
						)}" class="product-detail-img"
						onerror="this.src='/assets/placeholder.jpg'"
						>
                        <div class="product-detail-info">
                            <div class="product-detail-name">${escapeHtml(
								item.product_name
							)}</div>
                            <div class="product-detail-meta">Quantity: ${
								item.quantity
							} x Rp ${formatPrice(item.price_at_order)}</div>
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

// Approve
function openApproveModal(orderId) {
	currentOrderId = orderId;
	toggleModal("approveModal", true);
}

function handleApproveConfirm() {
	const btn = document.getElementById("confirmApprove");
	if (!btn) return;

	btn.disabled = true;
	btn.textContent = "Approving...";

	const xhr = new XMLHttpRequest();
	xhr.open("POST", `/api/seller/orders/${currentOrderId}/approve`, true);
	xhr.setRequestHeader("Content-Type", "application/json");

	xhr.onreadystatechange = function () {
		if (xhr.readyState === 4) {
			btn.disabled = false;
			btn.textContent = "Approve Order";

			if (xhr.status === 200) {
				try {
					const data = JSON.parse(xhr.responseText);
					if (data.success) {
						showToast("Order approved successfully", "success");
						closeAllModals();
						loadOrders();
					} else {
						showToast(
							data.error || "Failed to approve order",
							"error"
						);
					}
				} catch (e) {
					console.error("Parse error:", e);
					console.error("Response:", xhr.responseText);
					showToast("Invalid JSON from server", "error");
				}
			} else {
				console.error("HTTP Status:", xhr.status);
				console.error("Response:", xhr.responseText);
				showToast("Failed to connect to server", "error");
			}
		}
	};

	xhr.send();
}

// Reject
function openRejectModal(orderId) {
	currentOrderId = orderId;
	const rejectReason = document.getElementById("rejectReason");
	const rejectError = document.getElementById("rejectError");

	if (rejectReason) rejectReason.value = "";
	if (rejectError) rejectError.classList.add("hidden");

	toggleModal("rejectModal", true);
}

function handleRejectConfirm() {
	const reason = document.getElementById("rejectReason").value.trim();
	const errorEl = document.getElementById("rejectError");

	if (!reason) {
		if (errorEl) {
			errorEl.textContent = "Please provide a reason for rejection";
			errorEl.classList.remove("hidden");
		}
		return;
	}

	const btn = document.getElementById("confirmReject");
	if (!btn) return;

	btn.disabled = true;
	btn.textContent = "Rejecting...";

	const xhr = new XMLHttpRequest();
	xhr.open("POST", `/api/seller/orders/${currentOrderId}/reject`, true);
	xhr.setRequestHeader("Content-Type", "application/json");

	xhr.onreadystatechange = function () {
		if (xhr.readyState === 4) {
			btn.disabled = false;
			btn.textContent = "Reject Order";

			// LOG SEMUA RESPONSE
			console.log("=== REJECT ORDER DEBUG ===");
			console.log("Status:", xhr.status);
			console.log("Response Text:", xhr.responseText);
			console.log("=========================");

			if (xhr.status === 200) {
				try {
					const data = JSON.parse(xhr.responseText);
					if (data.success) {
						showToast(
							"Order rejected and buyer refunded",
							"success"
						);
						closeAllModals();
						loadOrders();
					} else {
						if (errorEl) {
							errorEl.textContent =
								data.error || "Failed to reject order";
							errorEl.classList.remove("hidden");
						}
					}
				} catch (e) {
					console.error("JSON Parse Error:", e);
					if (errorEl) {
						errorEl.textContent =
							"Invalid JSON response: " + xhr.responseText;
						errorEl.classList.remove("hidden");
					}
				}
			} else {
				// TAMPILKAN ERROR 500
				if (errorEl) {
					errorEl.textContent = `Server Error (${xhr.status}): ${xhr.responseText}`;
					errorEl.classList.remove("hidden");
				}
			}
		}
	};

	xhr.send(JSON.stringify({ reject_reason: reason }));
}
// Delivery
function openDeliveryModal(orderId) {
	currentOrderId = orderId;

	const deliveryTimeInput = document.getElementById("deliveryTime");
	const deliveryError = document.getElementById("deliveryError");

	// Validation: can't choose before today
	const now = new Date();
	now.setMinutes(now.getMinutes() - now.getTimezoneOffset());

	if (deliveryTimeInput) {
		deliveryTimeInput.min = now.toISOString().slice(0, 16);
		deliveryTimeInput.value = "";
	}

	if (deliveryError) deliveryError.classList.add("hidden");

	toggleModal("deliveryModal", true);
}

function handleDeliveryConfirm() {
	const deliveryTime = document.getElementById("deliveryTime").value;
	const errorEl = document.getElementById("deliveryError");

	if (!deliveryTime) {
		if (errorEl) {
			errorEl.textContent = "Please select a delivery time";
			errorEl.classList.remove("hidden");
		}
		return;
	}

	const btn = document.getElementById("confirmDelivery");
	if (!btn) return;

	btn.disabled = true;
	btn.textContent = "Setting...";

	const xhr = new XMLHttpRequest();
	xhr.open("POST", `/api/seller/orders/${currentOrderId}/delivery`, true);
	xhr.setRequestHeader("Content-Type", "application/json");

	xhr.onreadystatechange = function () {
		if (xhr.readyState === 4) {
			btn.disabled = false;
			btn.textContent = "Set Delivery";

			if (xhr.status === 200) {
				try {
					const data = JSON.parse(xhr.responseText);
					if (data.success) {
						showToast("Order is now on delivery", "success");
						closeAllModals();
						loadOrders();
					} else {
						if (errorEl) {
							errorEl.textContent =
								data.error || "Failed to set delivery";
							errorEl.classList.remove("hidden");
						}
					}
				} catch (e) {
					if (errorEl) {
						errorEl.textContent = "Invalid JSON";
						errorEl.classList.remove("hidden");
					}
				}
			} else {
				if (errorEl) {
					errorEl.textContent = "Failed to connect to server";
					errorEl.classList.remove("hidden");
				}
			}
		}
	};

	xhr.send(JSON.stringify({ delivery_time: deliveryTime }));
}

// Utility buat pagin
function goToPage(page) {
	currentPage = page;
	loadOrders();
}

function showLoading() {
	const loadingState = document.getElementById("loadingState");
	const emptyState = document.getElementById("emptyState");
	const ordersTable = document.getElementById("ordersTable");

	if (loadingState) loadingState.classList.remove("hidden");
	if (emptyState) emptyState.classList.add("hidden");
	if (ordersTable) ordersTable.classList.add("hidden");
}

function updateEmptyStateMessage() {
	const messageEl = document.getElementById("emptyStateMessage");
	if (!messageEl) return;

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
		modal.classList.add("hidden");
	});
	currentOrderId = null;
}

function showToast(message, type = "success") {
	const toast = document.getElementById("toast");
	if (!toast) return;

	toast.textContent = message;
	toast.className = `toast ${type}`;
	toast.classList.remove("hidden");
	toast.style.display = "block";

	setTimeout(() => {
		toast.classList.add("hidden");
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
