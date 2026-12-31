
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", isOpen);
  });

  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// GOOGLE SHEETS ADVENTURE DIRECTORY

const SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vT_X4soMuxkT8_raqHOt9NgOVB-ULeMwZK6kyyinEnlldd63w_3LXusmIk5g5l28HJVxdAqJTj5dCJ5/pub?gid=0&single=true&output=csv";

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

    const adventures = rows
      .map(row => {
        const item = {};
        headers.forEach((header, index) => {
          item[header] = row[index] || "";
        });
        return item;
      })
      .filter(item => item.Publish?.trim().toLowerCase() === "yes");

    if (adventures.length === 0) {
      directory.innerHTML = '<p class="directory-empty">New adventures are coming soon!</p>';
      return;
    }

    directory.innerHTML = adventures.map(item => {
      const photos = (item["Photo Links"] || "")
        .split(/[\n,]+/)
        .map(photo => photo.trim())
        .filter(Boolean);

      const photo = photos.length
        ? photos[0]
        : "assets/images/clipart/camper.png";

      const location = [item.City, item.Region]
        .filter(Boolean)
        .join(", ");

      return `
        <article class="adventure-card">
          <img src="${escapeHTML(photo)}" alt="${escapeHTML(item["Place Name"])}">
          <div class="adventure-card-content">
            <span class="adventure-card-category">${escapeHTML(item.Category)}</span>
            <h3>${escapeHTML(item["Place Name"])}</h3>
            <p class="adventure-card-location">${escapeHTML(location)}</p>
            <p>${escapeHTML(item.Description)}</p>
            <a class="adventure-card-link" href="#about">EXPLORE THIS ADVENTURE →</a>
          </div>
        </article>
      `;
    }).join("");

  } catch (error) {
    console.error("Adventure directory error:", error);
    directory.innerHTML = '<p class="directory-empty">Our adventures are taking a little detour. Please check back soon!</p>';
  }
}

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
      if (row.some(cell => cell.trim() !== "")) rows.push(row);
      row = [];
      value = "";
    } else {
      value += char;
    }
  }

  row.push(value);
  if (row.some(cell => cell.trim() !== "")) rows.push(row);

  return rows;
}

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
