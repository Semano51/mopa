const modeButton = document.getElementById("modeButton");

if (modeButton) {
  modeButton.addEventListener("click", changeMode);
}

function changeMode() {
  document.body.classList.toggle("dark-mode");
}

if (document.getElementById("experienceList")) {
  setupExperiencesPage();
}

if (document.getElementById("galleryGrid")) {
  setupGalleryPage();
}

if (document.getElementById("contactForm")) {
  setupContactPage();
}


function setupExperiencesPage() {
  const table = document.getElementById("cartTable");
  const totalText = document.getElementById("totalPrice");
  const message = document.getElementById("message");
  const resultMessage = document.getElementById("resultMessage");
  const searchForm = document.getElementById("searchForm");
  const searchInput = document.getElementById("searchInput");
  const clearButton = document.getElementById("clearButton");
  const continueButton = document.getElementById("continueButton");
  const addButtons = document.querySelectorAll("#experienceList button");
  const filterButtons = document.querySelectorAll("#filterRow button");
  const cards = document.querySelectorAll("#experienceList > div");

  let itinerary = [];

  try {
    itinerary = JSON.parse(localStorage.getItem("cart")) || [];
  } catch {
    itinerary = [];
  }

  function showItinerary() {
    if (itinerary.length === 0) {
      table.innerHTML = '<tr><td colspan="3" class="text-center">Your itinerary is empty.</td></tr>';
      totalText.textContent = "Total: M0";
      localStorage.removeItem("cart");
      localStorage.setItem("cartTotal", "0");
      return;
    }

    let total = 0;

    table.innerHTML = itinerary.map(function (item, index) {
      total += Number(item.price) || 0;
      return `
        <tr>
          <td>${escapeHTML(item.name)}</td>
          <td>M${Number(item.price) || 0}</td>
          <td>
            <button type="button" class="btn btn-sm btn-outline-danger" data-index="${index}">
              Remove
            </button>
          </td>
        </tr>`;
    }).join("");

    totalText.textContent = "Total: M" + total;
    localStorage.setItem("cart", JSON.stringify(itinerary));
    localStorage.setItem("cartTotal", String(total));
  }

  addButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const name = button.dataset.name;
      const price = Number(button.dataset.price);

      itinerary.push({ name: name, price: price });
      showItinerary();
      message.textContent = name + " added to your itinerary.";
    });
  });

  table.addEventListener("click", function (event) {
    const index = event.target.dataset.index;

    if (index === undefined) {
      return;
    }

    itinerary.splice(Number(index), 1);
    showItinerary();
    message.textContent = "";
  });

  clearButton.addEventListener("click", function () {
    itinerary = [];
    showItinerary();
    message.textContent = "Your itinerary has been cleared.";
  });

  continueButton.addEventListener("click", function () {
    if (itinerary.length === 0) {
      message.textContent = "Add an experience to your itinerary first.";
      return;
    }

    const names = itinerary.map(function (item) {
      return item.name;
    }).join(", ");

    localStorage.setItem("selectedPlace", names);
    window.location.href = "contact.html";
  });

  searchForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const words = searchInput.value.trim().toLowerCase();
    let count = 0;

    cards.forEach(function (card) {
      const found = card.textContent.toLowerCase().includes(words);
      card.style.display = found ? "" : "none";

      if (found) {
        count++;
      }
    });

    if (words) {
      resultMessage.textContent = "Found " + count + " experience" + (count === 1 ? "" : "s") + ".";
    } else {
      resultMessage.textContent = "";
    }
  });

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const category = button.dataset.filter;
      let count = 0;

      filterButtons.forEach(function (item) {
        item.classList.remove("active");
      });

      button.classList.add("active");

      cards.forEach(function (card) {
        const found = category === "all" || card.classList.contains(category);
        card.style.display = found ? "" : "none";

        if (found) {
          count++;
        }
      });

      if (category === "all") {
        resultMessage.textContent = "";
      } else {
        resultMessage.textContent = "Showing " + count + " matching experience" + (count === 1 ? "" : "s") + ".";
      }
    });
  });

  showItinerary();
}


function setupGalleryPage() {
  const filterButtons = document.querySelectorAll("#filterRow button");
  const photos = document.querySelectorAll("#galleryGrid > div");

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const category = button.dataset.filter;

      filterButtons.forEach(function (item) {
        item.classList.remove("active");
      });

      button.classList.add("active");

      photos.forEach(function (photo) {
        photo.hidden = category !== "all" && photo.dataset.category !== category;
      });
    });
  });
}


function setupContactPage() {
  const form = document.getElementById("contactForm");
  const savedPlace = localStorage.getItem("selectedPlace");

  if (savedPlace) {
    document.getElementById("selectedPlace").value = savedPlace;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();

    document.getElementById("formStatus").textContent =
      "Thanks, " + name + "! Your message is ready. Connect this form to a backend to receive submissions.";

    form.reset();
  });
}


function escapeHTML(text) {
  const span = document.createElement("span");
  span.textContent = text;
  return span.innerHTML;
}
