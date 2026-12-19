import {initLocale} from "./locale.mjs";
const {lang,t,Russian} = initLocale();
document.title = t(document.title);
const labels = {
  all: "All apps",
  unknown: "Untested",
  partial: "Major issues",
  verified: "Verified",
  issues: "Small issues",
  blocked: "Blocked",
};

const filters = ["all", "verified", "issues", "partial", "blocked", "unknown"];
let selectedStatus = "all";
let apps = [];

const search = document.querySelector("#search");
const genreFilter = document.querySelector("#genre-filter");
const developerFilter = document.querySelector("#developer-filter");
const filtersNode = document.querySelector("#filters");
const gamesNode = document.querySelector("#games");
const countNode = document.querySelector("#count");
const emptyNode = document.querySelector("#empty");

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function statusOf(app) {
  return app.android?.overallStatus ?? "unknown";
}

function genresOf(app) {
  return Array.isArray(app.genres) ? app.genres : [];
}

function starRating(rating, source) {
  const value = Number.isInteger(rating) ? Math.max(0, Math.min(5, rating)) : 0;
  const sourceLabel = source === "touchhle" ? "touchHLE" : "Super Duper";
  const label = sourceLabel + ": " + (Number.isInteger(rating) ? (Russian ? value+" из 5" : value+" of 5 stars") : (Russian ? "без оценки" : "tested without a numeric rating"));
  const icons = Array.from({ length: 5 }, (_, index) => `<span class="star-icon ${index < value ? "filled" : "empty"}" aria-hidden="true"></span>`).join("");
  return `<span class="star-rating ${source}" role="img" aria-label="${escapeHtml(label)}">${icons}</span>`;
}

function displayedLastUpdated(app) {
  if ((app.android?.reportCount ?? 0) > 0) return app.android?.lastUpdated;
  if ((app.reference?.androidReports ?? 0) > 0) return app.reference?.lastUpdated;
  return null;
}

function resultMarkup(app) {
  const rating = app.android?.bestRating;
  const status = statusOf(app);
  const reports = app.android?.reportCount ?? 0;
  if (reports === 0) {
    const references = app.reference?.androidReports ?? 0;
    if (references > 0) {
      return `<span class="rating">${starRating(app.reference?.bestRating, "touchhle")}</span><small>touchHLE · ${Russian ? "отчётов Android: "+references : references+" Android report"+(references===1?"":"s")}</small>`;
    }
    const info = app.testRuns?.length ? (Russian ? "История проверок" : "Test history") : t("Untested");
    return `<span class="status unknown">${info}</span>`;
  }
  return `<span class="rating">${starRating(rating, "superduper")}</span><small><span class="status ${escapeHtml(status)}">${escapeHtml(t(labels[status]))}</span> · ${Russian ? "отчётов: "+reports : reports+" Super Duper report"+(reports===1?"":"s")}</small>`;
}

function renderFilters() {
  filtersNode.replaceChildren(...filters.map((status) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = t(labels[status]);
    button.className = status === selectedStatus ? "selected" : "";
    button.addEventListener("click", () => {
      selectedStatus = status;
      renderFilters();
      renderApps();
    });
    return button;
  }));
}

function renderGenreFilter() {
  const selected = genreFilter.value;
  const genres = [...new Set(apps.flatMap(genresOf))].sort((a, b) => a.localeCompare(b));
  genreFilter.replaceChildren(new Option(t("All genres"), ""), ...genres.map((genre) => new Option(t(genre), genre)));
  genreFilter.value = genres.includes(selected) ? selected : "";
}

function appRow(app) {
  const row = document.createElement("a");
  row.className = "catalogue-row";
  row.href = `game/?id=${encodeURIComponent(app.id)}&lang=${lang}`;
  const release = app.releaseYear || "—";
  const publisher = app.developerPublisher || "—";
  const lastUpdated = displayedLastUpdated(app)?.slice(0, 10) || "—";
  row.innerHTML = `
    <span class="app-cell"><strong>${escapeHtml(app.title)}</strong><small>${Russian ? "Версий: "+Number(app.versions) : Number(app.versions)+" version"+(app.versions===1?"":"s")}</small></span>
    <span data-label="${t('Release')}">${escapeHtml(release)}</span>
    <span data-label="${t('Developer / Publisher')}">${escapeHtml(publisher)}</span>
    <span class="result-cell" data-label="${t('Android result')}">${resultMarkup(app)}</span>
    <span data-label="${t('Last update')}">${escapeHtml(lastUpdated)}</span>
  `;
  return row;
}

function renderApps() {
  const query = search.value.trim().toLocaleLowerCase();
  const developerQuery = developerFilter.value.trim().toLocaleLowerCase();
  const selectedGenre = genreFilter.value;
  const matching = apps.filter((app) => {
    const searchable = `${app.title} ${app.developerPublisher ?? ""} ${(app.searchTerms ?? []).join(" ")}`.toLocaleLowerCase();
    const developer = (app.developerPublisher ?? "").toLocaleLowerCase();
    return (selectedStatus === "all" || statusOf(app) === selectedStatus) &&
      (!selectedGenre || genresOf(app).includes(selectedGenre)) &&
      developer.includes(developerQuery) && searchable.includes(query);
  });
  gamesNode.replaceChildren(...matching.map(appRow));
  countNode.textContent = Russian ? `Показано: ${matching.length} из ${apps.length}` : `${matching.length.toLocaleString()} of ${apps.length.toLocaleString()} apps`;
  emptyNode.hidden = matching.length !== 0;
}

function renderSummary() {
  const tested = apps.filter((app) => (app.android?.reportCount ?? 0) > 0).length;
  const references = apps.reduce((total, app) => total + (app.reference?.androidReports ?? 0), 0);
  document.querySelector("#app-total").textContent = apps.length.toLocaleString();
  document.querySelector("#tested-total").textContent = tested.toLocaleString();
  document.querySelector("#reference-total").textContent = references.toLocaleString();
}

async function load() {
  try {
    const response = await fetch("data/index.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const database = await response.json();
    apps = database.apps ?? [];
    renderSummary();
    renderFilters();
    renderGenreFilter();
    renderApps();
  } catch (error) {
    gamesNode.textContent = t("The compatibility database could not be loaded.");
    console.error(error);
  }
}

search.addEventListener("input", renderApps);
developerFilter.addEventListener("input", renderApps);
genreFilter.addEventListener("change", renderApps);
load();
