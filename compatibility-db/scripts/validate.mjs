import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const directory = path.dirname(fileURLToPath(import.meta.url));
const databaseRoot = path.resolve(directory, "..");
const dataRoot = path.join(databaseRoot, "data");
const statuses = new Set(["unknown", "partial", "verified", "issues", "blocked"]);
const communityStatuses = new Set([
  "launch-failed",
  "launch-confirmed",
  "gameplay-blocked",
  "gameplay-confirmed",
  "gameplay-with-issues",
]);

async function jsonFiles(root) {
  try {
    const entries = await readdir(root, { withFileTypes: true });
    return (await Promise.all(entries.map(async (entry) => {
      const entryPath = path.join(root, entry.name);
      if (entry.isDirectory()) return jsonFiles(entryPath);
      return entry.isFile() && entry.name.endsWith(".json") ? [entryPath] : [];
    }))).flat();
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function isRating(value) {
  return Number.isInteger(value) && value >= 1 && value <= 5;
}

async function requireFile(relativePath) {
  const fullPath = path.join(dataRoot, relativePath);
  try {
    await stat(fullPath);
  } catch {
    throw new Error(`Missing record referenced by index: data/${relativePath}`);
  }
}

const index = JSON.parse(await readFile(path.join(dataRoot, "index.json"), "utf8"));
assert(index.schemaVersion === 2, "index.json must use schemaVersion 2");
assert(index.platform === "Android", "index.json must be Android-only");
assert(Array.isArray(index.apps) && index.apps.length > 0, "index.json must contain apps");
assert(index.attribution?.licence === "CC BY 4.0 International", "index.json must preserve source attribution");

const profileIds = new Set();
const profilePaths = await jsonFiles(path.join(dataRoot, "profiles"));
for (const profilePath of profilePaths) {
  const profile = JSON.parse(await readFile(profilePath, "utf8"));
  assert(profile.schemaVersion === 1, `${profilePath}: unsupported schemaVersion`);
  assert(typeof profile.id === "string" && profile.id.length > 0, `${profilePath}: missing id`);
  assert(!profileIds.has(profile.id), `${profilePath}: duplicate profile id`);
  profileIds.add(profile.id);
}

const gameKeys = new Set();
const gamePaths = await jsonFiles(path.join(dataRoot, "games"));
for (const gamePath of gamePaths) {
  const game = JSON.parse(await readFile(gamePath, "utf8"));
  const label = path.relative(databaseRoot, gamePath);
  assert(game.schemaVersion === 1, `${label}: unsupported schemaVersion`);
  assert(typeof game.bundleId === "string" && game.bundleId.length >= 3, `${label}: missing bundleId`);
  assert(typeof game.title === "string" && game.title.length > 0, `${label}: missing title`);
  assert(typeof game.version === "string" && game.version.length > 0, `${label}: missing version`);
  assert(statuses.has(game.overallStatus), `${label}: invalid overallStatus`);
  assert(game.milestones && typeof game.milestones === "object", `${label}: missing milestones`);
  for (const [milestone, status] of Object.entries(game.milestones)) {
    assert(statuses.has(status), `${label}: invalid ${milestone} status`);
  }
  if (game.androidRating !== undefined) assert(isRating(game.androidRating), `${label}: invalid androidRating`);
  if (game.reviewedUserReports !== undefined) {
    assert(Array.isArray(game.reviewedUserReports), `${label}: reviewedUserReports must be an array`);
    const issueUrls = new Set();
    for (const report of game.reviewedUserReports) {
      assert(/^https:\/\/github\.com\/joewebkid\/SuperDuperCompatibility\/(?:issues|pull)\/\d+$/.test(report.issueUrl), `${label}: invalid reviewed report link`);
      assert(!issueUrls.has(report.issueUrl), `${label}: duplicate reviewed report issue`);
      issueUrls.add(report.issueUrl);
      assert(isRating(report.rating), `${label}: invalid reviewed report rating`);
      if (report.ipaSha256 !== undefined) assert(typeof report.ipaSha256 === "string" && /^[a-f0-9]{64}$/i.test(report.ipaSha256), `${label}: invalid reviewed report IPA SHA-256`);
      for (const field of ["device", "emulator", "notes"]) assert(typeof report[field] === "string", `${label}: invalid reviewed report ${field}`);
      assert(/^\d{4}-\d{2}-\d{2}$/.test(report.reviewed), `${label}: invalid reviewed report date`);
    }
  }
  if (game.ipaRelease !== undefined) {
    const release = game.ipaRelease;
    assert(release && typeof release === "object", `${label}: ipaRelease must be an object`);
    assert(typeof release.url === "string" && /^https:\/\/github\.com\/[^/]+\/[^/]+\/releases\/download\//.test(release.url), `${label}: IPA must be a GitHub Release asset URL`);
    assert(typeof release.fileName === "string" && /\.ipa$/i.test(release.fileName), `${label}: ipaRelease fileName must end in .ipa`);
    assert(typeof release.sha256 === "string" && /^[a-f0-9]{64}$/i.test(release.sha256), `${label}: ipaRelease sha256 must be a SHA-256 hash`);
    assert(typeof release.rightsHolder === "string" && release.rightsHolder.trim().length > 0, `${label}: ipaRelease needs a rightsHolder`);
    assert(typeof release.authorizationNote === "string" && release.authorizationNote.trim().length > 0, `${label}: ipaRelease needs an authorizationNote`);
  }
  if (game.screenshots !== undefined) {
    assert(Array.isArray(game.screenshots), `${label}: screenshots must be an array`);
    for (const screenshot of game.screenshots) {
      assert(typeof screenshot.url === "string" && /^https:\/\//.test(screenshot.url), `${label}: screenshot must use an HTTPS URL`);
    }
  }
  if (game.recommendedProfile) assert(profileIds.has(game.recommendedProfile), `${label}: unknown profile`);
  if (game.statusReview !== undefined) {
    for (const field of ["date", "en", "ru"]) {
      assert(typeof game.statusReview?.[field] === "string" && game.statusReview[field].trim(), label + ": invalid status review " + field);
    }
  }
  assert(Array.isArray(game.androidBundleVersions ?? []), label + ": invalid build list");
  for (const version of [game.version, ...(game.androidBundleVersions ?? [])]) {
    assert(typeof version === "string" && version.trim(), label + ": invalid build version");
    const key = game.bundleId.toLowerCase() + "@" + version.trim();
    assert(!gameKeys.has(key), label + ": duplicate game/version " + key);
    gameKeys.add(key);
  }
}

const sourcePaths = await jsonFiles(path.join(dataRoot, "source", "touchhle", "apps"));
assert(sourcePaths.length > 0, "No imported touchHLE source records found. Run import-touchhle.mjs.");
for (const sourcePath of sourcePaths) {
  const source = JSON.parse(await readFile(sourcePath, "utf8"));
  const label = path.relative(databaseRoot, sourcePath);
  assert(source.schemaVersion === 1 && source.kind === "touchHLE-android-reference", `${label}: invalid source record`);
  assert(typeof source.source?.appUrl === "string" && source.source.appUrl.startsWith("https://appdb.touchhle.org/apps/"), `${label}: missing source URL`);
  assert(source.source?.licence === "CC BY 4.0 International", `${label}: source licence must be retained`);
  assert(source.source?.screenshotsMirrored === false, `${label}: source screenshots must not be mirrored`);
  assert(typeof source.app?.title === "string" && source.app.title.length > 0, `${label}: missing app title`);
  assert(Array.isArray(source.versions), `${label}: versions must be an array`);
  assert(Array.isArray(source.androidReferenceReports), `${label}: Android reference reports must be an array`);
  for (const report of source.androidReferenceReports) {
    assert(/^android\b/i.test(report.operatingSystem), `${label}: non-Android report imported`);
    assert(report.rating === null || isRating(report.rating), `${label}: invalid reference rating`);
    assert(report.hasSourceScreenshot === false || /^https:\/\/appdb\.touchhle\.org\/reports\/\d+\/screenshot$/.test(report.sourceScreenshotUrl), `${label}: invalid source screenshot URL`);
  }
}

const communityPaths = await jsonFiles(path.join(dataRoot, "source", "community"));
for (const communityPath of communityPaths) {
  const record = JSON.parse(await readFile(communityPath, "utf8"));
  const label = path.relative(databaseRoot, communityPath);
  assert(record.schemaVersion === 1 && record.kind === "community-emulator-evidence", `${label}: invalid community evidence record`);
  assert(typeof record.source?.name === "string" && record.source.name.length > 0, `${label}: missing source name`);
  assert(typeof record.source?.retrieved === "string" && /^\d{4}-\d{2}-\d{2}$/.test(record.source.retrieved), `${label}: invalid retrieval date`);
  assert(Array.isArray(record.reports) && record.reports.length > 0, `${label}: reports must be a non-empty array`);
  for (const report of record.reports) {
    assert(typeof report.title === "string" && report.title.length > 0, `${label}: report is missing title`);
    assert(report.version === null || typeof report.version === "string", `${label}: invalid version`);
    assert(report.bundleId === null || typeof report.bundleId === "string", `${label}: invalid bundleId`);
    assert(typeof report.emulator === "string" && report.emulator.length > 0, `${label}: missing emulator`);
    assert(report.platform === "Android", `${label}: community evidence must be Android-only`);
    assert(communityStatuses.has(report.status), `${label}: invalid community status`);
    assert(typeof report.remarks === "string" && report.remarks.length > 0, `${label}: report needs remarks`);
    for (const key of ["sourceUrl", "publicEvidenceUrl"]) {
      assert(report[key] === null || /^https:\/\//.test(report[key]), `${label}: invalid ${key}`);
    }
  }
}

const indexIds = new Set();
for (const app of index.apps) {
  assert(typeof app.id === "string" && app.id.length > 0, "index app: missing id");
  assert(!indexIds.has(app.id), `index app: duplicate id ${app.id}`);
  indexIds.add(app.id);
  assert(typeof app.title === "string" && app.title.length > 0, `index ${app.id}: missing title`);
  assert(Array.isArray(app.searchTerms), `index ${app.id}: missing search terms`);
  assert(Number.isInteger(app.reference?.androidReports) && app.reference.androidReports >= 0, `index ${app.id}: invalid touchHLE Android report count`);
  if (Object.hasOwn(app.reference, "bestRating")) assert(app.reference.bestRating === null || isRating(app.reference.bestRating), `index ${app.id}: invalid touchHLE Android rating`);
  if (Object.hasOwn(app.reference, "lastUpdated")) assert(app.reference.lastUpdated === null || typeof app.reference.lastUpdated === "string", `index ${app.id}: invalid touchHLE last update`);
  assert(statuses.has(app.android?.overallStatus), `index ${app.id}: invalid Android status`);
  assert(app.android.bestRating === null || isRating(app.android.bestRating), `index ${app.id}: invalid Android rating`);
  assert(Array.isArray(app.android.records), `index ${app.id}: missing Android records`);
  for (const record of app.android.records) await requireFile(record);
  if (app.record) await requireFile(app.record);
}

console.log(`Validated ${index.apps.length} catalogue app(s), ${sourcePaths.length} imported source record(s), ${communityPaths.length} community evidence source(s), ${gamePaths.length} Super Duper Android record(s), and ${profilePaths.length} profile(s).`);
