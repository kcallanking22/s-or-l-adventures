
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");

// MOBILE NAVIGATION

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", isOpen);
  });

  mainNav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// GOOGLE SHEETS ADVENTURE DIRECTORY

const SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vT_X4soMuxkT8_raqHOt9NgOVB-ULeMwZK6kyyinEnlldd63w_3LXusmIk5g5l28HJVxdAqJTj5dCJ5/pub?gid=0&single=true&output=csv";

let allAdventures = [];

const directory = document.getElementById("adventure-list");
const searchInput = document.getElementById("adventure-search");
const categoryFilter = document.getElementById("category-filter");

// LOAD ADVENTURES

async function loadAdventureDirectory() {
  if (!directory) return;

  try {
    const response = await fetch(SHEET_URL);

    if (!response.ok) {
      throw new Error("Could not load the adventure directory.");
    }

    const csvText = await response.text();
    const rows = parseCSV(csvText);

    if (rows.length < 2) {
      directory.innerHTML =
        '<p class="directory-empty">New adventures are coming soon!</p>';
      return;
    }

    const headers = rows.shift().map(header => header.trim());

    allAdventures = rows
      .map(row => {
        const item = {};

        headers.forEach((header, index) => {
          item[header] = row[index] || "";
        });

        return item;
      })
      .filter(item =>
        item.Publish?.trim().toLowerCase() === "yes"
      );

    createAdventureModal();
    renderAdventureDirectory();

  } catch (error) {
    console.error("Adventure directory error:", error);

    directory.innerHTML =
      '<p class="directory-empty">Our adventures are taking a little detour. Please check back soon!</p>';
  }
}

// SEARCH AND CATEGORY FILTERS

if (searchInput) {
  searchInput.addEventListener("input", () => {
    alert("Search is working!");
    renderAdventureDirectory();
  });
}

if (categoryFilter) {
  categoryFilter.addEventListener("change", () => {
    alert("Category filter is working!");
    renderAdventureDirectory();
  });
}

// DISPLAY FILTERED ADVENTURES

function renderAdventureDirectory() {
  if (!directory) return;

  const searchTerm = searchInput
    ? searchInput.value.trim().toLowerCase()
    : "";

  const selectedCategory = categoryFilter
    ? categoryFilter.value
    : "";

  const filteredAdventures = allAdventures
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => {
      const matchesSearch = [
        item["Place Name"],
        item.Category,
        item.City,
        item.Region,
        item.Description
      ]
        .join(" ")
        .toLowerCase()
        .includes(searchTerm);

      const matchesCategory =
        !selectedCategory || item.Category === selectedCategory;

      return matchesSearch && matchesCategory;
    });

  if (filteredAdventures.length === 0) {
    directory.innerHTML =
      '<p class="directory-empty">No adventures found. Try another search or category!</p>';
    return;
  }

  directory.innerHTML = filteredAdventures.map(({ item, index }) => {
    const photos = getPhotos(item["Photo Links"]);

    const photo = photos.length
      ? photos[0]
      : "assets/images/clipart/camper.png";

    const location = [item.City, item.Region]
      .filter(Boolean)
      .join(", ");

    return `
      <article class="adventure-card">
        <img
          src="${escapeHTML(photo)}"
          alt="${escapeHTML(item["Place Name"])}"
          loading="lazy"
        >

        <div class="adventure-card-content">
          <span class="adventure-card-category">
            ${escapeHTML(item.Category)}
          </span>

          <h3>${escapeHTML(item["Place Name"])}</h3>

          <p class="adventure-card-location">
            ${escapeHTML(location)}
          </p>

          <p>${escapeHTML(item.Description)}</p>

          <a
            class="adventure-card-link"
            href="#adventure-details"
            data-adventure-index="${index}"
          >
            EXPLORE THIS ADVENTURE →
          </a>
        </div>
      </article>
    `;
  }).join("");
}

// PHOTO LINKS

function getPhotos(value) {
  if (!value) return [];

  return value
    .split(/[\n,;]+/)
    .map(photo => {
      let cleaned = photo.trim();

      const markdownMatch = cleaned.match(/\]\((.*?)\)/);

      if (markdownMatch) {
        cleaned = markdownMatch[1];
      }

      if (
        cleaned.includes("github.com") &&
        cleaned.includes("/blob/")
      ) {
        cleaned = cleaned
          .replace("github.com/", "raw.githubusercontent.com/")
          .replace("/blob/", "/");
      }

      return cleaned;
    })
    .filter(Boolean);
}

// CREATE DETAIL WINDOW

function createAdventureModal() {
  if (document.getElementById("adventure-modal")) return;

  const modal = document.createElement("div");

  modal.id = "adventure-modal";
  modal.className = "adventure-modal";

  modal.innerHTML = `
    <div
      class="adventure-modal-content"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <button
        class="modal-close"
        type="button"
        aria-label="Close adventure details"
      >
        &times;
      </button>

      <div id="modal-content"></div>
    </div>
  `;

  document.body.appendChild(modal);

  modal.querySelector(".modal-close")
    .addEventListener("click", closeAdventureModal);

  modal.addEventListener("click", event => {
    if (event.target === modal) {
      closeAdventureModal();
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && modal.classList.contains("open")) {
      closeAdventureModal();
    }
  });
}

// OPEN DETAIL WINDOW

if (directory) {
  directory.addEventListener("click", event => {
    const link = event.target.closest("[data-adventure-index]");

    if (!link) return;

    event.preventDefault();

    const index = Number(link.dataset.adventureIndex);
    const adventure = allAdventures[index];

    if (!adventure) return;

    openAdventureModal(adventure);
  });
}

function openAdventureModal(item) {
  const modal = document.getElementById("adventure-modal");
  const content = document.getElementById("modal-content");

  if (!modal || !content) return;

  const photos = getPhotos(item["Photo Links"]);

  const location = [item.City, item.Region]
    .filter(Boolean)
    .join(", ");

  const highlights = makeList(item.Highlights);
  const tips = makeList(item["Tips for Families"]);

  const gallery = photos.length
    ? `
      <div class="modal-photo-gallery">
        ${photos.map(photo => `
          <img
            src="${escapeHTML(photo)}"
            alt="${escapeHTML(item["Place Name"])}"
            loading="lazy"
          >
        `).join("")}
      </div>
    `
    : "";

  content.innerHTML = `
    <div class="modal-heading">
      <span class="adventure-card-category">
        ${escapeHTML(item.Category)}
      </span>

      <h2 id="modal-title">
        ${escapeHTML(item["Place Name"])}
      </h2>

      <p class="modal-location">
        ${escapeHTML(location)}
      </p>
    </div>

    ${gallery}

    <div class="modal-information">

      ${item.Description ? `
        <section class="modal-section">
          <h3>About This Adventure</h3>
          <p>${escapeHTML(item.Description)}</p>
        </section>
      ` : ""}

      ${item["Our Experience"] ? `
        <section class="modal-section">
          <h3>Our Experience</h3>
          <p>${escapeHTML(item["Our Experience"])}</p>
        </section>
      ` : ""}

      ${highlights.length ? `
        <section class="modal-section">
          <h3>Adventure Highlights</h3>
          <ul>
            ${highlights.map(highlight =>
              `<li>${escapeHTML(highlight)}</li>`
            ).join("")}
          </ul>
        </section>
      ` : ""}

      ${tips.length ? `
        <section class="modal-section">
          <h3>Tips for Families</h3>
          <ul>
            ${tips.map(tip =>
              `<li>${escapeHTML(tip)}</li>`
            ).join("")}
          </ul>
        </section>
      ` : ""}

      <section class="modal-details">
        <h3>Good to Know</h3>

        ${item.Address ? `
          <p class="modal-detail-row">
            <strong>Address:</strong>
            ${escapeHTML(item.Address)}
          </p>
        ` : ""}

        ${item.Cost ? `
          <p class="modal-detail-row">
            <strong>Cost:</strong>
            ${escapeHTML(item.Cost)}
          </p>
        ` : ""}

        ${item["Age Range"] ? `
          <p class="modal-detail-row">
            <strong>Age Range:</strong>
            ${escapeHTML(item["Age Range"])}
          </p>
        ` : ""}

        ${item.Website ? `
          <p class="modal-detail-row">
            <strong>Website:</strong>
            <a
              href="${escapeHTML(safeWebsite(item.Website))}"
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit Website
            </a>
          </p>
        ` : ""}
      </section>

    </div>
  `;

  modal.classList.add("open");
  document.body.classList.add("modal-open");

  modal.querySelector(".modal-close").focus();
}

// CLOSE DETAIL WINDOW

function closeAdventureModal() {
  const modal = document.getElementById("adventure-modal");

  if (!modal) return;

  modal.classList.remove("open");
  document.body.classList.remove("modal-open");
}

// FORMAT LISTS

function makeList(value) {
  if (!value) return [];

  return value
    .split(/[\n;]+/)
    .map(item => item.trim())
    .filter(Boolean);
}

// FORMAT WEBSITE LINKS

function safeWebsite(value) {
  const website = String(value || "").trim();

  if (!website) return "";

  if (/^https?:\/\//i.test(website)) {
    return website;
  }

  return "https://" + website;
}

// CSV PARSER

function parseCSV(text) {
  const rows = [];
  let row = [];
  let value = "";
  let insideQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"' && insideQuotes && next === '"') {
      value += '"';
      i++;
    } else if (char === '"') {
      insideQuotes = !insideQuotes;
    } else if (char === "," && !insideQuotes) {
      row.push(value);
      value = "";
    } else if (
      (char === "\n" || char === "\r") &&
      !insideQuotes
    ) {
      if (char === "\r" && next === "\n") i++;

      row.push(value);

      if (row.some(cell => cell.trim() !== "")) {
        rows.push(row);
      }

      row = [];
      value = "";
    } else {
      value += char;
    }
  }

  row.push(value);

  if (row.some(cell => cell.trim() !== "")) {
    rows.push(row);
  }

  return rows;
}

// PROTECT HTML CONTENT

function escapeHTML(value) {
  return String(value || "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// START THE DIRECTORY

loadAdventureDirectory();
