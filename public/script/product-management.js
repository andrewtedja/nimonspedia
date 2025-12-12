// Delete Product
document.addEventListener("DOMContentLoaded", function () {
	const deleteButtons = document.querySelectorAll(".delete-btn");

	deleteButtons.forEach((btn) => {
		btn.addEventListener("click", function () {
			const row = btn.closest("tr");
			const productId = row.dataset.id;

			const modal = document.getElementById("confirmModal");
			modal.classList.remove("hidden");

			const btnYes = document.getElementById("confirmYes");
			const btnNo = document.getElementById("confirmNo");

			btnYes.onclick = null;
			btnNo.onclick = null;

			btnYes.onclick = function () {
				modal.classList.add("hidden");
				btn.textContent = "Loading...";
				btn.classList.add("disabled");

				const xhr = new XMLHttpRequest();

				xhr.open("DELETE", "/api/seller/products/" + productId, true);
				xhr.onload = function () {
					// reload otomatis
					if (xhr.status === 200) {
						row.remove();
						showToast("Produk berhasil dihapus!", "success");
						setTimeout(() => window.location.reload(), 1000);
					} else {
						showToast("Gagal menghapus produk.", "error");
						btn.classList.remove("disabled");
					}
				};
				xhr.send();
				btn.classList.add("disabled");
			};

			btnNo.onclick = function () {
				modal.classList.add("hidden");
			};
		});
	});
	const auctionButtons = document.querySelectorAll(".auction-btn");
    const modal = document.getElementById("auctionModal");
    const form = document.getElementById("auctionForm");
    const cancelBtn = document.getElementById("auctionCancelBtn");

    const closeBtn = document.getElementById("closeBtn");
    closeBtn.addEventListener("click", () => {
		modal.classList.add("hidden");
		form.classList.remove("hidden");
		resultBox.classList.add("hidden");
    });

    const resultBox = document.getElementById("auctionResult");

    auctionButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const id = btn.dataset.id;

            document.getElementById("auctionProductId").value = id;

            // reset form
            form.reset();
            resultBox.classList.add("hidden");

            const xhr = new XMLHttpRequest();
            xhr.open("GET", "/api/seller/auctions-product/" + id, true);
            xhr.onreadystatechange = function () {
                if (xhr.readyState === 4) {
                    if (xhr.status === 200) {
                        try {
                            const data = JSON.parse(xhr.responseText);

                            // if (data.exists) {
                                // document.getElementById("auctionWinner").textContent = data.winner_id;
                                // document.getElementById("auctionFinalPrice").textContent = data.current_price;
								form.classList.add("hidden");
                                resultBox.classList.remove("hidden");
                            // }
                        } catch (err) {
                            console.error("Invalid JSON response", err);
                        }
                    } else if (xhr.status == 404 ) {
						console.log("gaada")
					} else {
						console.log("error")
					}
                }
            };
            xhr.send();

            modal.classList.remove("hidden");
        });
    });

    // Close modal
    cancelBtn.onclick = () => {
		modal.classList.add("hidden");
		form.classList.remove("hidden");
		resultBox.classList.add("hidden");
	};

    // Submit auction form
    form.addEventListener("submit", function (e) {
        e.preventDefault();

        var time =  document.getElementById("auctionStartTime").value
        var dt = new Date(time);
        const payload = {
            product_id: document.getElementById("auctionProductId").value,
            start_time: dt.toISOString(),
            qty: document.getElementById("auctionQty").value,
            min_increment: document.getElementById("auctionIncrement").value,
            starting_price: document.getElementById("auctionStartPrice").value
        };


        // console.log(time);
        // console.log(dt);
        // console.log(dt.toISOString());

        const xhr = new XMLHttpRequest();
        xhr.open("POST", "/api/seller/auctions", true);
        xhr.setRequestHeader("Content-Type", "application/json");

        xhr.onreadystatechange = function () {
            if (xhr.readyState === 4) {

                if (xhr.status === 200) {
                    try {
                        const res = JSON.parse(xhr.responseText);

                        if (res.success) {
                            showToast("Auction saved!", "success");
                            modal.classList.add("hidden");
                        } else {
                            showToast("Failed to save auction.", "error");
                        }

                    } catch (err) {
                        console.error("Invalid JSON", err);
                        showToast("Invalid response", "error");
                    }

                } else {
                    showToast("Error saving auction.", "error");
                }
            }
        };

        xhr.send(JSON.stringify(payload));
    });
});

// Debouncing Search
const searchInput = document.getElementById("searchInput");
let debounceTimer;

searchInput.addEventListener("input", () => {
	clearTimeout(debounceTimer);

	debounceTimer = setTimeout(() => {
		const search = searchInput.value.trim();
		const category = document.getElementById("category_id").value;

		const params = new URLSearchParams();
		if (search) params.set("search", search);
		if (category) params.set("category_id", category);

		window.location.href = "/seller/products?" + params.toString();
	}, 400); // 400ms debounce

});
