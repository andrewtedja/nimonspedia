const allElementsHidden = document.querySelectorAll(".hidden");
const clickedPembeli = document.getElementById("pembeli");
const clickedPenjual = document.getElementById("penjual");

const toggleHiddenClass = (action) => {
  allElementsHidden.forEach((element) => {
    if (action === "add") {
      element.classList.add("hidden");
    } else if (action === "remove") {
      element.classList.remove("hidden");
    }
  });
};

clickedPembeli.addEventListener("change", () => {
  if (clickedPembeli.checked) {
    toggleHiddenClass("add");
  }
});

if (clickedPenjual) {
  clickedPenjual.addEventListener("change", () => {
    if (clickedPenjual.checked) {
      toggleHiddenClass("remove");
    }
  });
}
