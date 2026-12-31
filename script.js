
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
  try {
    const response = await fetch(SHEET_URL);

    if (!response.ok) {
      throw new Error("Could not load the adventure directory.");
    }

    const csvText = await response.text();
    console.log("Adventure directory loaded:", csvText);

  } catch (error) {
    console.error("Adventure directory error:", error);
  }
}

loadAdventureDirectory();
