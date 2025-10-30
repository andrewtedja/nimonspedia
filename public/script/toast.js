function showToast(msg, type = "info") {
	const toast = document.createElement("div");
	toast.className = `toast ${type}`;
	toast.textContent = msg;
	document.body.appendChild(toast);
	setTimeout(() => toast.remove(), 3000);
}
