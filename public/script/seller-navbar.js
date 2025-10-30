document.addEventListener("DOMContentLoaded", () => {
	const profileBtn = document.getElementById("profileBtn");
	const dropdown = document.getElementById("profileDropdown");

	if (!profileBtn || !dropdown) return;

	profileBtn.addEventListener("click", (e) => {
		e.stopPropagation();
		dropdown.classList.toggle("hidden");
	});

	document.addEventListener("click", (e) => {
		if (!dropdown.contains(e.target)) {
			dropdown.classList.add("hidden");
		}
	});

	document.addEventListener("keydown", (e) => {
		if (e.key === "Escape") {
			dropdown.classList.add("hidden");
		}
	});
});
