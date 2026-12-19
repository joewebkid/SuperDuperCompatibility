import {initLocale,localizedRun} from "./locale.mjs";
const {lang,t,Russian,localize} = initLocale();
document.querySelectorAll('a[href="../"]').forEach(link=>link.href="../?lang="+lang);
const reportForm = new URL("report/", new URL("./", import.meta.url));
const dataRoot = new URL("data/", import.meta.url);

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function testHistory(runs) {
  if (!runs?.length) return "";
  return `<section class="content-section" id="test-history">
    <div class="section-heading"><div><p class="section-kicker">TEST HISTORY</p>
      <h2>Recent checks</h2></div></div>
    <p class="muted">These checks do not change the Android rating.</p>
    <div class="report-cards">${runs.map(run=>localizedRun(run,lang)).map((run) => `
      <article class="report-card">
        <p class="muted">${escapeHtml(run.date)} · ${escapeHtml(run.version || t("Version unconfirmed"))}</p>
        ${run.buildSha256 ? `<small>SHA-256: <code title="${escapeHtml(run.buildSha256)}">${escapeHtml(run.buildSha256.slice(0,12))}</code></small>` : ""}
        <h3>${escapeHtml(run.platform)}</h3>
        <p>${escapeHtml(run.summary)}</p>
        <ul>${run.checks.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
        <p class="muted">${escapeHtml(run.limits)}</p>
      </article>`).join("")}</div>
  </section>`;
}

function stars(rating, source = "superduper") {
  if (!Number.isInteger(rating)) return "—";
  const value = Math.max(0, Math.min(5, rating));
  const sourceLabel = source === "touchhle" ? "touchHLE" : "Super Duper";
  const icons = Array.from({ length: 5 }, (_, index) => `<span class="star-icon ${index < value ? "filled" : "empty"}" aria-hidden="true"></span>`).join("");
  return `<span class="star-rating ${source}" role="img" aria-label="${sourceLabel}: ${value} ${Russian?'из 5':'of 5 stars'}">${icons}</span>`;
}

function statusLabel(status) {
  return {
    unknown: "Untested",
    partial: "Major issues",
    verified: "Verified",
    issues: "Small issues",
    blocked: "Blocked",
  }[status] ?? "Untested";
}

async function json(url) {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.json();
}

function rows(items) {
  return items.map(([key, value]) => `<tr><th>${escapeHtml(key)}</th><td>${value}</td></tr>`).join("");
}

function reportCard(record) {
  const milestones = Object.entries(record.milestones ?? {})
    .map(([name, status]) => `<li><span>${escapeHtml(name)}</span><strong class="status ${escapeHtml(status)}">${escapeHtml(statusLabel(status))}</strong></li>`)
    .join("");
  const deviceRows = (record.testedOn ?? []).map((test) => `<li>${escapeHtml(test.device ?? "Android device")}${test.appBuild ? ` · ${escapeHtml(test.appBuild)}` : ""}</li>`).join("");
  const playerReports = (record.reviewedUserReports ?? []).map((report) => `<li>
    <strong>${stars(report.rating)}</strong> · ${escapeHtml(report.device)} · ${escapeHtml(report.emulator)} · ${escapeHtml(report.reviewed)}
    ${report.ipaSha256 ? `<p>IPA SHA-256: <code>${escapeHtml(report.ipaSha256)}</code></p>` : ""}
    <p>${escapeHtml(report.notes)}</p>
    <a href="${escapeHtml(report.issueUrl)}" rel="noopener noreferrer">Reviewed GitHub report ↗</a>
  </li>`).join("");
  const profile = record.recommendedProfile ? `<p><strong>Recommended profile:</strong> <code>${escapeHtml(record.recommendedProfile)}</code></p>` : "";
  return `
    <article class="report-card">
      <div class="report-card-title"><div><h3>Super Duper Android report</h3><p class="muted">${escapeHtml(record.version)} · ${Russian?'обновлено':'updated'} ${escapeHtml(record.updated)}</p></div><strong class="rating">${stars(record.androidRating)}</strong></div>
      <p><span class="status ${escapeHtml(record.overallStatus)}">${escapeHtml(statusLabel(record.overallStatus))}</span></p>
      ${record.statusReview && record.statusReview.date === record.updated
        ? `<p>${escapeHtml(Russian ? record.statusReview.ru : record.statusReview.en)}</p>` : ""}
      ${record.notes && record.statusReview?.previousUpdated
        ? `<details><summary>${Russian ? "Прежняя проверка" : "Earlier test"} · ${escapeHtml(record.statusReview.previousUpdated)}</summary><p>${escapeHtml(record.notes)}</p></details>`
        : record.notes ? `<p>${escapeHtml(record.notes)}</p>` : ""}
      ${profile}
      ${milestones ? `<h4>Milestones</h4><ul class="milestones">${milestones}</ul>` : ""}
      ${deviceRows ? `<h4>Tested on</h4><ul class="plain-list">${deviceRows}</ul>` : ""}
      ${playerReports ? `<h4>Reviewed player reports</h4><ul class="plain-list">${playerReports}</ul>` : ""}
    </article>`;
}

function sourceReferenceTable(reports) {
  if (reports.length === 0) return "<p class=\"empty-section\">No Android touchHLE reference reports were imported for this app.</p>";
  return `<div class="report-table-wrap"><table class="report-table"><thead><tr><th>Version</th><th>touchHLE build</th><th>GPU</th><th>Rating</th><th>Reported</th><th>Remarks</th></tr></thead><tbody>${reports.map((report) => `<tr><td>${escapeHtml(report.version || "—")}</td><td>${escapeHtml(report.emulatorVersion || "—")}</td><td>${escapeHtml(report.gpu || "—")}</td><td class="rating">${stars(report.rating, "touchhle")}</td><td>${escapeHtml(report.reported?.slice(0, 10) || "—")}</td><td>${escapeHtml(report.remarks || "—")}</td></tr>`).join("")}</tbody></table></div>`;
}

function communityStatusLabel(status) {
  return {
    "launch-failed": "Launch failed",
    "launch-confirmed": "Launch confirmed",
    "gameplay-blocked": "Gameplay blocked",
    "gameplay-confirmed": "Gameplay confirmed",
    "gameplay-with-issues": "Playable with issues",
  }[status] ?? "Community report";
}

function communityStatusClass(status) {
  if (status === "gameplay-confirmed") return "verified";
  if (status === "gameplay-with-issues") return "partial";
  if (status === "launch-failed" || status === "gameplay-blocked") return "blocked";
  return "issues";
}

function communityEvidenceTable(reports) {
  if (reports.length === 0) return "";
  return `<div class="report-table-wrap"><table class="report-table"><thead><tr><th>Version</th><th>Emulator</th><th>Result</th><th>Evidence</th><th>Remarks</th></tr></thead><tbody>${reports.map((report) => {
    const evidenceUrl = report.publicEvidenceUrl || report.sourceUrl;
    const evidence = evidenceUrl ? `<a href="${escapeHtml(evidenceUrl)}" rel="noopener noreferrer">Open evidence ↗</a>` : "Recorded observation";
    return `<tr><td>${escapeHtml(report.version || "Unresolved")}</td><td>${escapeHtml(report.emulator)}</td><td><span class="status ${communityStatusClass(report.status)}">${escapeHtml(communityStatusLabel(report.status))}</span></td><td>${evidence}</td><td>${escapeHtml(report.remarks)}</td></tr>`;
  }).join("")}</tbody></table></div>`;
}

function sourceVersionsTable(versions) {
  if (versions.length === 0) return "<p class=\"empty-section\">No source version metadata is available.</p>";
  return `<div class="report-table-wrap"><table class="report-table"><thead><tr><th>Version</th><th>Display name</th><th>Bundle identifier</th><th>Minimum iOS</th><th>Best Android reference rating</th><th>Last Android reference</th></tr></thead><tbody>${versions.map((version) => `<tr><td>${escapeHtml(version.version || "—")}</td><td>${escapeHtml(version.displayName || "—")}</td><td><code>${escapeHtml(version.bundleId || "—")}</code></td><td>${escapeHtml(version.minimumIosVersion || "—")}</td><td class="rating">${stars(version.androidReferenceBestRating, "touchhle")}</td><td>${escapeHtml(version.androidReferenceLastUpdated?.slice(0, 10) || "—")}</td></tr>`).join("")}</tbody></table></div>`;
}

function screenshotGallery(records) {
  const screenshots = records.flatMap((record) => (record.screenshots ?? []).map((screenshot) => ({ ...screenshot, version: record.version })));
  if (screenshots.length === 0) return "<p class=\"empty-section\">No approved Super Duper screenshots yet.</p>";
  return `<div class="screenshot-grid">${screenshots.map((screenshot) => `<figure><a href="${escapeHtml(screenshot.url)}"><img src="${escapeHtml(screenshot.url)}" alt="${escapeHtml(screenshot.alt || "Super Duper compatibility screenshot")}" loading="lazy"></a><figcaption>${escapeHtml(screenshot.caption || `Version ${screenshot.version}`)}</figcaption></figure>`).join("")}</div>`;
}

function ipaReleaseCard(record) {
  const release = record.ipaRelease;
  if (!release) return "";
  return `
    <article class="ipa-release-card">
      <div><p class="section-kicker">AUTHORISED IPA</p><h3>${escapeHtml(release.fileName)}</h3></div>
      <a class="primary-action" href="${escapeHtml(release.url)}">Download authorised IPA</a>
      <p>This archive is published by or with permission from <strong>${escapeHtml(release.rightsHolder)}</strong>.</p>
      <p>${escapeHtml(release.authorizationNote)}</p>
      <p class="hash"><strong>SHA-256</strong><code>${escapeHtml(release.sha256)}</code></p>
    </article>`;
}

async function load() {
  const target = document.querySelector("#game");
  try {
    const id = new URLSearchParams(location.search).get("id");
    if (!id) throw new Error("No app was selected.");
    const index = await json(new URL("index.json", dataRoot));
    const app = index.apps?.find((item) => item.id === id);
    if (!app) throw new Error("The selected app does not exist in this catalogue.");

    const [sourceRecord, androidRecords, communitySources] = await Promise.all([
      app.record ? json(new URL(app.record, dataRoot)) : Promise.resolve(null),
      Promise.all((app.android?.records ?? []).map((record) => json(new URL(record, dataRoot)))),
      Promise.all((app.reference?.communityRecords ?? []).map((record) => json(new URL(record, dataRoot)))),
    ]);
    const communityReports = communitySources
      .flatMap((record) => record.reports ?? [])
      .filter((report) => report.catalogueId === app.id);
    const defaultVersion = sourceRecord?.versions?.[0]?.version ?? androidRecords[0]?.version ?? app.testRuns?.[0]?.version ?? "";
    const submitUrl = new URL(reportForm);
    submitUrl.searchParams.set("game", app.title);
    if (defaultVersion) submitUrl.searchParams.set("version", defaultVersion);
    const bundleId = androidRecords[0]?.bundleId ?? sourceRecord?.versions?.[0]?.bundleId ?? app.testRuns?.[0]?.bundleId;
    if (bundleId) submitUrl.searchParams.set("bundle", bundleId);
    document.title = app.title + " · " + t("Super Duper Android Compatibility");

    const facts = rows([
      ["App name", escapeHtml(app.title)],
      ["Release year", escapeHtml(app.releaseYear || "—")],
      ["Developer / Publisher", escapeHtml(app.developerPublisher || "—")],
      ["Genres", escapeHtml((app.genres ?? []).map(t).join(", ") || "—")],
      ["Super Duper Android result", `<span class="status ${escapeHtml(app.android?.overallStatus ?? "unknown")}">${escapeHtml(statusLabel(app.android?.overallStatus))}</span> ${app.android?.bestRating ? `<span class="rating">${stars(app.android.bestRating)}</span>` : ""}`],
      ["Last Super Duper update", escapeHtml(app.android?.lastUpdated || "—")],
    ]);
    const sourceBlock = sourceRecord ? `
      <section class="content-section">
        <div class="section-heading"><div><p class="section-kicker">SOURCE METADATA</p><h2>Versions</h2></div><a href="${escapeHtml(sourceRecord.source.appUrl)}">Open source AppDB page ↗</a></div>
        ${sourceVersionsTable(sourceRecord.versions)}
      </section>
      <section class="content-section">
        <div class="section-heading"><div><p class="section-kicker">REFERENCE ONLY</p><h2>touchHLE Android reports</h2></div></div>
        <p class="muted">Imported from touchHLE AppDB under CC BY 4.0. These are not Super Duper test results. Source screenshots are intentionally not mirrored.</p>
        ${sourceReferenceTable(sourceRecord.androidReferenceReports)}
      </section>` : "";
    const communityBlock = communityReports.length ? `
      <section class="content-section">
        <div class="section-heading"><div><p class="section-kicker">EXTERNAL REFERENCE</p><h2>Community compatibility evidence</h2></div></div>
        <p class="muted">These observations come from other emulator builds and are not Super Duper test results. They never change the Android status or rating shown above.</p>
        ${communityEvidenceTable(communityReports)}
      </section>` : "";
    const ipaReleases = androidRecords.filter((record) => record.ipaRelease);

    target.innerHTML = `
      <header class="game-hero">
        <p class="eyebrow">SUPER DUPER · ANDROID</p>
        <div class="game-hero-row"><div><h1>${escapeHtml(app.title)}</h1><p class="muted">${escapeHtml(app.developerPublisher || "Unknown developer / publisher")}</p></div><a class="primary-action" href="${submitUrl}">Submit Android report</a></div>
        <table class="facts-table"><tbody>${facts}</tbody></table>
      </header>
      <section class="content-section">
        <div class="section-heading"><div><p class="section-kicker">VERIFIED HERE</p><h2>Super Duper Android reports</h2></div></div>
        ${androidRecords.length ? `<div class="report-cards">${androidRecords.map(reportCard).join("")}</div>` : "<p class=\"empty-section\">No rated Android report yet. Submit the first Android report for this app.</p>"}
      </section>
      ${testHistory(app.testRuns)}
      ${ipaReleases.length ? `<section class="content-section"><div class="section-heading"><div><p class="section-kicker">OFFICIAL OR AUTHORISED</p><h2>IPA downloads</h2></div></div><p class="muted">Verify the SHA-256 hash after downloading. Only archives whose distribution rights are documented are listed here.</p><div class="report-cards">${ipaReleases.map(ipaReleaseCard).join("")}</div></section>` : ""}
      <section class="content-section">
        <div class="section-heading"><div><p class="section-kicker">COMMUNITY MEDIA</p><h2>Screenshots</h2></div><a href="${submitUrl}">Add screenshot ↗</a></div>
        <p class="muted">Use the report form to upload your own screenshot. It is shown here only after review.</p>
        ${screenshotGallery(androidRecords)}
      </section>
      ${communityBlock}
      ${sourceBlock}`;
    target.querySelectorAll('h1,.facts-table tr:first-child td,.facts-table tr:nth-child(3) td,.game-hero-row p:not(:empty)').forEach(el=>{
      if (el.textContent !== 'Unknown developer / publisher') el.setAttribute('data-original','');
    });
    localize(target);
  } catch (error) {
    target.innerHTML = `<div class="error-state"><h1>Compatibility record unavailable</h1><p>${escapeHtml(error.message)}</p><a href="../">Return to the catalogue</a></div>`;
    localize(target);
    console.error(error);
  }
}

load();
