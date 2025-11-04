function showToast(msg, type = "info") {
    let container = document.getElementById('toast-container');

	if (!container) {
		container = document.createElement("div");
		container.id = 'toast-container';

		document.body.appendChild(container);
	}

	const toast = document.createElement("div");

	toast.className = `toast ${type}`;
	toast.textContent = msg;
	container.appendChild(toast);
	setTimeout(() => toast.remove(), 3000);
}
