
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");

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

async function loadAdventureDirectory() {
  const directory = document.getElementById("adventure-list");

  if (!directory) return;

  try {
    const response = await fetch(SHEET_URL);

    if (!response.ok) {
      throw new Error("Could not load the adventure directory.");
    }

    const csvText = await response.text();
    const rows = parseCSV(csvText);
    const headers = rows.shift().map(header => header.trim());

    allAdventures = rows
      .map(row => {
        const item = {};
        headers.forEach((header, index) => {
          item[header] = row[index] || "";
        });
        return item;
      })
      .filter(item => item.Publish?.trim().toLowerCase() === "yes");

    if (allAdventures.length === 0) {
      directory.innerHTML =
        '<p class="directory-empty">New adventures are coming soon!</p>';
      return;
    }

    directory.innerHTML = allAdventures.map((item, index) => {
      const photos = getPhotos(item);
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

    createAdventureModal();

  } catch (error) {
    console.error("Adventure directory error:", error);
    directory.innerHTML =
      '<p class="directory-empty">Our adventures are taking a little detour. Please check back soon!</p>';
  }
}

// GET ALL PHOTOS FOR AN ADVENTURE

function getPhotos(item) {
  return (item["Photo Links"] || "")
    .split(/[\n,]+/)
    .map(photo => photo.trim())
    .filter(Boolean);
}

// CREATE THE DETAIL WINDOW

function createAdventureModal() {
  if (document.getElementById("adventure-modal")) return;

  const modal = document.createElement("div");

  modal.id = "adventure-modal";
  modal.className = "adventure-modal";
  modal.setAttribute("aria-hidden", "true");

  modal.innerHTML = `
    <div class="adventure-modal-content" role="dialog" aria-modal="true" aria-labelledby="modal-title">

      <button class="modal-close" aria-label="Close adventure details">
        &times;
      </button>

      <div id="modal-body"></div>

    </div>
  `;

  document.body.appendChild(modal);

  modal.addEventListener("click", event => {
    if (
      event.target === modal ||
      event.target.closest(".modal-close")
    ) {
      closeAdventureModal();
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeAdventureModal();
    }
  });
}

// OPEN THE SELECTED ADVENTURE

const directory = document.getElementById("adventure-list");

if (directory) {
  directory.addEventListener("click", event => {
    const link = event.target.closest("[data-adventure-index]");

    if (!link) return;

    event.preventDefault();

    const index = Number(link.dataset.adventureIndex);
    const adventure = allAdventures[index];

    if (adventure) {
      openAdventureModal(adventure);
    }
  });
}

function openAdventureModal(item) {
  const modal = document.getElementById("adventure-modal");
  const body = document.getElementById("modal-body");

  if (!modal || !body) return;

  const photos = getPhotos(item);

  const location = [item.City, item.Region]
    .filter(Boolean)
    .join(", ");

  const photoGallery = photos.length
    ? `
      <div class="modal-photo-gallery">
        ${photos.map((photo, index) => `
          <img
            src="${escapeHTML(photo)}"
            alt="${escapeHTML(item["Place Name"])} photo ${index + 1}"
            loading="lazy"
          >
        `).join("")}
      </div>
    `
    : "";

  const highlights = makeList(item.Highlights);
  const tips = makeList(item["Tips for Families"]);

  const website = safeWebsite(item.Website);

  body.innerHTML = `
    <div class="modal-heading">
      <p class="eyebrow">${escapeHTML(item.Category)}</p>

      <h2 id="modal-title">
        ${escapeHTML(item["Place Name"])}
      </h2>

      <p class="modal-location">
        ${escapeHTML(location)}
      </p>
    </div>

    ${photoGallery}

    <div class="modal-information">

      ${makeSection("About This Adventure", item.Description)}

      ${makeSection("Our Experience", item["Our Experience"])}

      ${highlights ? `
        <section class="modal-section">
          <h3>Adventure Highlights</h3>
          <ul>${highlights}</ul>
        </section>
      ` : ""}

      ${tips ? `
        <section class="modal-section">
          <h3>Tips for Families</h3>
          <ul>${tips}</ul>
        </section>
      ` : ""}

      <section class="modal-details">
        <h3>Good to Know</h3>

        ${detailRow("Category", item.Category)}
        ${detailRow("Location", location)}
        ${detailRow("Address", item.Address)}
        ${detailRow("Cost", item.Cost)}
        ${detailRow("Age Range", item["Age Range"])}

        ${website ? `
          <p class="modal-detail-row">
            <strong>Website:</strong>
            <a href="${escapeHTML(website)}" target="_blank" rel="noopener noreferrer">
              Visit Official Website ↗
            </a>
          </p>
        ` : ""}
      </section>

    </div>
  `;

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");

  modal.querySelector(".modal-close").focus();
}

function closeAdventureModal() {
  const modal = document.getElementById("adventure-modal");

  if (!modal) return;

  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

function makeSection(title, content) {
  if (!content || !content.trim()) return "";

  return `
    <section class="modal-section">
      <h3>${escapeHTML(title)}</h3>
      <p>${escapeHTML(content)}</p>
    </section>
  `;
}

function makeList(content) {
  if (!content || !content.trim()) return "";

  return content
    .split(/\n|;/)
    .map(item => item.trim())
    .filter(Boolean)
    .map(item => `<li>${escapeHTML(item.replace(/^[-•]\s*/, ""))}</li>`)
    .join("");
}

function detailRow(label, value) {
  if (!value || !value.trim()) return "";

  return `
    <p class="modal-detail-row">
      <strong>${escapeHTML(label)}:</strong>
      ${escapeHTML(value)}
    </p>
  `;
}

function safeWebsite(value) {
  if (!value || !value.trim()) return "";

  let url = value.trim();

  if (!/^https?:\/\//i.test(url)) {
    url = "https://" + url;
  }

  try {
    const parsed = new URL(url);

    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return "";
    }

    return parsed.href;
  } catch {
    return "";
  }
}

// CSV READER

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
    } else if ((char === "\n" || char === "\r") && !insideQuotes) {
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

// PROTECT TEXT INSERTED INTO HTML

function escapeHTML(value) {
  return String(value || "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

loadAdventureDirectory();
