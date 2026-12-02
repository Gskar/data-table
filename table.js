//Theme switching 

const themeToggle = document.querySelector("#theme-toggle");
const themeIcon = document.querySelector("#theme-icon");
const themeLabel = document.querySelector("#theme-label");

function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;

    const isDark = theme === "dark";

    themeIcon.textContent = isDark ? "☀️" : "🌙";
    themeLabel.textContent = isDark ? "Light mode" : "Dark mode";

    themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light theme" : "Switch to dark theme"
    );

    themeToggle.setAttribute("aria-pressed", String(isDark));

    localStorage.setItem("theme", theme);
}


const savedTheme = localStorage.getItem("theme") || "light";

applyTheme(savedTheme);


themeToggle.addEventListener("click", () => {
    const currentTheme = document.documentElement.dataset.theme;

    const newTheme = currentTheme === "dark" ? "light" : "dark";

    applyTheme(newTheme);
});

const projects = [
  { name: "Great Northern Hotel", owner: "Benjamin Horne", status: "In progress", budget: 24000 },
  { name: "Double R Diner website", owner: "Norma Jennings", status: "Complete", budget: 18500 },
  { name: "Ghostwood development", owner: "Catherine Martell", status: "In review", budget: 9200 },
  { name: "Bookhouse Boys archive", owner: "Major Briggs", status: "In progress", budget: 31000 },
  { name: "One Eyed Jack's renovation", owner: "Blackie O'Reilly", status: "Planned", budget: 14750 },
  { name: "Sheriff's Department database", owner: "Harry S. Truman", status: "Complete", budget: 6800 },
  { name: "Welcome to Twin Peaks", owner: "Lucy Moran", status: "In review", budget: 11200 },
  { name: "Packard Mill expansion", owner: "Josie Packard", status: "Planned", budget: 7600 },
  { name: "White Lodge research", owner: "Dale Cooper", status: "In progress", budget: 13400 },
  { name: "Black Lodge investigation", owner: "Windom Earle", status: "Complete", budget: 5400 },
  { name: "RR Coffee supply chain", owner: "Shelly Johnson", status: "Planned", budget: 19800 },
  { name: "Laura Palmer case files", owner: "Albert Rosenfield", status: "In review", budget: 22500 }
];

const state = {
  query: "",
  status: "",
  sortKey: "name",
  sortDirection: "asc",
  page: 1,
  pageSize: 10
};

const tableBody = document.querySelector("#table-body");
const filterInput = document.querySelector("#filter-input");
const pageSizeSelect = document.querySelector("#page-size");
const statusFilter = document.querySelector("#status-filter");
const status = document.querySelector("#table-status");
const pageIndicator = document.querySelector("#page-indicator");
const previousButton = document.querySelector("#previous-page");
const nextButton = document.querySelector("#next-page");

function getVisibleProjects() {
  const query = state.query.trim().toLocaleLowerCase();

  return projects
    .filter((project) => {
      const matchesSearch = Object.values(project).some((value) =>
        String(value).toLocaleLowerCase().includes(query)
      );

      const matchesStatus = !state.status ||
        project.status === state.status;

      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      const left = a[state.sortKey];
      const right = b[state.sortKey];

      const comparison = typeof left === "number"
        ? left - right
        : String(left).localeCompare(
            String(right),
            undefined,
            { sensitivity: "base" }
          );

      return state.sortDirection === "asc"
        ? comparison
        : -comparison;
    });
}

function createCell(value) {
  const cell = document.createElement("td");
  cell.textContent = value;
  return cell;
}

function render() {
  const filtered = getVisibleProjects();
  const pageCount = Math.max(1, Math.ceil(filtered.length / state.pageSize));
  state.page = Math.min(state.page, pageCount);

  const start = (state.page - 1) * state.pageSize;
  const pageItems = filtered.slice(start, start + state.pageSize);
  const fragment = document.createDocumentFragment();

  for (const project of pageItems) {
    const row = document.createElement("tr");
    row.append(
      createCell(project.name),
      createCell(project.owner),
      createStatusCell(project.status),
      createCell(new Intl.NumberFormat("en-US", {
        style: "currency", currency: "USD", maximumFractionDigits: 0
      }).format(project.budget))
    );
    fragment.append(row);
  }

  if (pageItems.length === 0) {
    const row = document.createElement("tr");
    const cell = createCell("No projects match your filter.");
    cell.colSpan = 4;
    row.append(cell);
    fragment.append(row);
  }

  tableBody.replaceChildren(fragment);
  status.textContent = `${filtered.length} ${filtered.length === 1 ? "project" : "projects"} found`;
  pageIndicator.textContent = `Page ${state.page} of ${pageCount}`;
  previousButton.disabled = state.page <= 1;
  nextButton.disabled = state.page >= pageCount;

  document.querySelectorAll("[data-sort]").forEach((button) => {
    const active = button.dataset.sort === state.sortKey;
    button.setAttribute("aria-pressed", String(active));
    button.querySelector("span").textContent = active
      ? (state.sortDirection === "asc" ? "▲" : "▼")
      : "";
  });
}

filterInput.addEventListener("input", () => {
  state.query = filterInput.value;
  state.page = 1;
  render();
});

pageSizeSelect.addEventListener("change", () => {
  state.pageSize = Number(pageSizeSelect.value);
  state.page = 1;
  render();
});

statusFilter.addEventListener("change", () => {
  state.status = statusFilter.value;
  state.page = 1;
  render();
});

document.querySelector("thead").addEventListener("click", (event) => {
  const button = event.target.closest("[data-sort]");
  if (!button) return;

  const key = button.dataset.sort;
  if (state.sortKey === key) {
    state.sortDirection = state.sortDirection === "asc" ? "desc" : "asc";
  } else {
    state.sortKey = key;
    state.sortDirection = "asc";
  }

  render();
});

previousButton.addEventListener("click", () => {
  state.page -= 1;
  render();
});

nextButton.addEventListener("click", () => {
  state.page += 1;
  render();
});

function createStatusCell(value) {
  const cell = document.createElement("td");
  const badge = document.createElement("span");
  const statusClass = value.toLowerCase().replace(/\s+/g, "-");

  badge.classList.add("status", `status-${statusClass}`);
  badge.textContent = value;

  cell.append(badge);
  return cell;
}

render();
