import "./site-effects-BGUe-mGV.js";
import "./script-Bqn--cBF.js";

const grid = document.querySelector("#project-grid");

function assetUrl(path) {
  return /^(?:[a-z]+:|\/)/i.test(path || "") ? path : `/${path || ""}`;
}

function createProjectCard(project, index) {
  const article = document.createElement("article");
  article.className = "project-card";
  const hq = project.slug === "cambodia-sihanoukville-hotel";
  const displayTitle = hq ? "State-owned headquarters" : project.title;
  article.dataset.category = project.category || "";
  const link = document.createElement("a");
  link.className = "project-link";
  if (hq) link.dataset.projectLabel = "hq";
  link.href = project.hasDetail ? `/project/${encodeURIComponent(project.slug)}` : "/contact.html";
  link.setAttribute("aria-label", `View ${displayTitle} ${project.area || ""} project`.trim());
  const media = document.createElement("span");
  media.className = "project-media";
  const image = document.createElement("img");
  image.src = assetUrl(project.cover);
  image.alt = `${displayTitle} project`;
  if (index > 5) image.loading = "lazy";
  media.append(image);
  const caption = document.createElement("span");
  caption.className = "project-caption";
  const title = document.createElement("span");
  title.className = "project-title";
  const label = (name) => [name, project.area].filter(Boolean).join(" ｜ ");
  if (!hq) {
    title.textContent = label(displayTitle);
  } else {
    for (const [suffix, text] of [["full", displayTitle], ["compact", "State-owned HQ"]]) {
      const variant = document.createElement("span");
      variant.className = "project-title-" + suffix;
      variant.textContent = label(text);
      title.append(variant);
    }
  }
  const spacer = title.cloneNode(true);
  spacer.classList.add("project-title-spacer");
  spacer.setAttribute("aria-hidden", "true");
  caption.append(title, spacer);
  link.append(media, caption);
  article.append(link);
  return article;
}

// The apparent width increases by six CSS pixels; layout dimensions are unchanged.
let projectSizeObserver;
if ("ResizeObserver" in window) {
  projectSizeObserver = new ResizeObserver((entries) => {
    for (const { target, contentRect } of entries) {
      if (contentRect.width > 0) {
        target.style.setProperty("--project-hover-scale", 1 + 6 / contentRect.width);
      }
    }
  });
}
function observeProjectCards() {
  projectSizeObserver?.disconnect();
  grid.querySelectorAll(".project-link").forEach((link) => projectSizeObserver?.observe(link));
}

async function loadProjects() {
  if (!grid) return;
  try {
    const response = await fetch("/content/projects/index.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`Project index returned ${response.status}`);
    const data = await response.json();
    const projects = Array.isArray(data.projects) ? data.projects.filter((project) => project.published !== false) : [];
    if (!projects.length) throw new Error("Project index is empty");
    grid.replaceChildren(...projects.map(createProjectCard));
    applyProjectFilter(document.querySelector(".projects-filter [aria-current=\"true\"]")?.dataset.category || "All");
  } catch (error) {
    console.warn("Using the project page fallback markup.", error);
  }
  observeProjectCards();
}

function applyProjectFilter(category) {
  grid?.querySelectorAll(".project-card").forEach((card) => {
    const cardCategory = card.dataset.category;
    card.hidden = category !== "All" && category !== cardCategory &&
      !(category === "Residential" && cardCategory === "Private Villa");
  });
}

const filters = document.querySelectorAll(".projects-filter [data-category]");
filters.forEach((filter) => {
  filter.addEventListener("click", (event) => {
    if (!grid || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    // A root <base> on the clean route otherwise sends "#project-grid" to the homepage.
    event.preventDefault();
    filters.forEach((item) => {
      if (item === filter) item.setAttribute("aria-current", "true");
      else item.removeAttribute("aria-current");
    });
    applyProjectFilter(filter.dataset.category);
    grid.scrollIntoView({ block: "start" });
  });
});

loadProjects();
