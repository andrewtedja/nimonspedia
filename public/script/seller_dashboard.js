let quill = null;

// Initialize - make sure edit elements are hidden on page load
document.addEventListener("DOMContentLoaded", function () {
	// Hide all edit elements initially
	const nameInput = document.getElementById("storeNameInput");
	const editor = document.getElementById("editor");
	const editButtons = document.querySelector(".edit-buttons");

	if (nameInput) nameInput.classList.add("hidden");
	if (editor) editor.classList.add("hidden");
	if (editButtons) editButtons.classList.add("hidden");
});

// Enable edit mode
function enableEditMode() {
	// Hide display elements
	document.getElementById("storeNameDisplay").classList.add("hidden");
	document.getElementById("storeDescriptionDisplay").classList.add("hidden");

	// Show input elements
	document.getElementById("storeNameInput").classList.remove("hidden");

	const editor = document.getElementById("editor");
	editor.classList.remove("hidden");
	editor.classList.add("active");

	// Initialize Quill only once
	if (!quill) {
		quill = new Quill("#editor", {
			theme: "snow",
			placeholder: "Tulis deskripsi toko Anda...",
			modules: {
				toolbar: [
					["bold", "italic", "underline"],
					[{ list: "ordered" }, { list: "bullet" }],
					["link"],
					["clean"],
				],
			},
		});
	}

	// Load existing description
	const desc = document
		.getElementById("storeDescriptionDisplay")
		.innerHTML.trim();
	quill.root.innerHTML = desc;

	// Show edit buttons
	document.querySelector(".edit-buttons").classList.remove("hidden");

	// Hide edit button
	document.querySelector(".btn-edit").style.display = "none";
}

// Cancel edit
function cancelEdit() {
	// Show display elements
	document.getElementById("storeNameDisplay").classList.remove("hidden");
	document
		.getElementById("storeDescriptionDisplay")
		.classList.remove("hidden");

	// Hide input elements
	document.getElementById("storeNameInput").classList.add("hidden");

	const editor = document.getElementById("editor");
	editor.classList.remove("active");
	editor.classList.add("hidden");

	// Hide edit buttons
	document.querySelector(".edit-buttons").classList.add("hidden");

	// Show edit button
	document.querySelector(".btn-edit").style.display = "block";
}

// Save store info
function saveStoreInfo() {
	const storeName = document.getElementById("storeNameInput").value.trim();
	const storeDescription = quill.root.innerHTML.trim();

	if (!storeName) {
		showToast("Nama toko tidak boleh kosong!", "error");
		return;
	}

	const formData = new FormData();
	formData.append("store_name", storeName);
	formData.append("store_description", storeDescription);

	const xhr = new XMLHttpRequest();
	xhr.open("POST", "/api/seller/store/update", true);

	xhr.onreadystatechange = function () {
		if (xhr.readyState === 4) {
			if (xhr.status === 200) {
				try {
					const result = JSON.parse(xhr.responseText);

					if (result.success) {
						document.getElementById(
							"storeNameDisplay"
						).textContent = storeName;
						document.getElementById(
							"storeDescriptionDisplay"
						).innerHTML = storeDescription;
						showToast(
							"Informasi toko berhasil diperbarui!",
							"success"
						);
						cancelEdit();
					} else {
						showToast(
							result.message || "Gagal memperbarui toko",
							"error"
						);
					}
				} catch (e) {
					console.error("Invalid JSON:", xhr.responseText);
					showToast("Response server tidak valid", "error");
				}
			} else {
				showToast("Gagal terhubung ke server", "error");
			}
		}
	};

	xhr.send(formData);
}
