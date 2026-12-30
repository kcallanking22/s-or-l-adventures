// Add real places you've visited to this list. Each item becomes a searchable card.
const adventures = [
  {
    name: "A park day with room to roam",
    category: "parks",
    location: "Richmond area · Virginia",
    description: "A starting point for a relaxed day outside with space to play, wander and explore.",
    tags: ["Playgrounds", "Family-friendly"],
    image: "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=900&q=80",
    alt: "Green outdoor landscape"
  },
  {
    name: "A little trail, a big adventure",
    category: "hikes",
    location: "Central Virginia",
    description: "Look for a short walk with something interesting along the way. Little legs, big discoveries.",
    tags: ["Easy hike", "Outside"],
    image: "https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=900&q=80",
    alt: "Hikers walking on a forest trail"
  },
  {
    name: "Rainy-day adventure mode",
    category: "indoor",
    location: "Virginia",
    description: "Keep a few indoor ideas ready for the days when the weather has other plans.",
    tags: ["Indoor fun", "Rainy day"],
    image: "https://images.unsplash.com/photo-1564429238817-393bd4286b2d?auto=format&fit=crop&w=900&q=80",
    alt: "Colorful indoor play space"
  },
  {
    name: "Make a day of the drive",
    category: "day-trips",
    location: "A Virginia road trip",
    description: "The destination is only part of the fun. Leave room for the unexpected stops, too.",
    tags: ["Day trip", "Road trip"],
    image: "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=900&q=80",
    alt: "Sunlight filtering through a forest"
  },
  {
    name: "Find your next water-side stop",
    category: "parks",
    location: "Virginia",
    description: "A place to slow down, watch the water and let the kids investigate the little things.",
    tags: ["Water", "Nature"],
    image: "https://images.unsplash.com/photo-1433086966358-54859d0ed716?auto=format&fit=crop&w=900&q=80",
    alt: "Waterfall in a green forest"
  },
  {
    name: "Follow the view",
    category: "hikes",
    location: "Virginia",
    description: "A reminder that a family hike does not have to be long to feel like an adventure.",
    tags: ["Views", "Fresh air"],
    image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80",
    alt: "Mountain peaks"
  }
];

const grid = document.querySelector("#adventure-grid");
const searchInput = document.querySelector("#search-input");
const emptyState = document.querySelector("#empty-state");
const filterButtons = [...document.querySelectorAll(".filter-chip")];
let activeFilter = "all";

function renderAdventures() {
  const term = searchInput.value.trim().toLowerCase();
  const filtered = adventures.filter(item => {
    const matchesFilter = activeFilter === "all" || item.category === activeFilter;
    const searchable = [item.name, item.location, item.description, ...item.tags].join(" ").toLowerCase();
    return matchesFilter && searchable.includes(term);
  });

  grid.innerHTML = filtered.map(item => `
    <article class="adventure-card">
      <img src="${item.image}" alt="${item.alt}" loading="lazy">
      <div class="card-content">
        <span class="card-meta">${item.location} · ${item.category.replace("-", " ")}</span>
        <h3>${item.name}</h3>
        <p>${item.description}</p>
        <div class="card-tags">${item.tags.map(tag => `<span>${tag}</span>`).join("")}</div>
      </div>
    </article>
  `).join("");

  emptyState.hidden = filtered.length !== 0;
}

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach(item => item.classList.toggle("active", item === button));
    renderAdventures();
  });
});

document.querySelectorAll("[data-jump-filter]").forEach(link => {
  link.addEventListener("click", () => {
    activeFilter = link.dataset.jumpFilter;
    filterButtons.forEach(button => button.classList.toggle("active", button.dataset.filter === activeFilter));
    renderAdventures();
  });
});

searchInput.addEventListener("input", renderAdventures);
document.querySelector("#year").textContent = new Date().getFullYear();

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector("#site-nav");
menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  nav.classList.toggle("open", !isOpen);
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

renderAdventures();
