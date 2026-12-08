// Draws the homepage world map when the site is built.
// Country shapes come from Natural Earth (public domain) via the world-atlas package,
// so the finished site needs no map service, API key or outside requests.
import fs from "node:fs";
import { createRequire } from "node:module";
import { geoEqualEarth, geoPath, geoCentroid } from "d3-geo";
import { feature } from "topojson-client";
import countries from "i18n-iso-countries";

const require = createRequire(import.meta.url);
const world = JSON.parse(fs.readFileSync(require.resolve("world-atlas/countries-110m.json"), "utf8"));
const land = feature(world, world.objects.countries);
land.features = land.features.filter((f) => f.properties.name !== "Antarctica");

export const W = 960, H = 470;
const projection = geoEqualEarth().fitExtent([[8, 8], [W - 8, H - 8]], land);
const draw = geoPath(projection);
const byId = new Map(land.features.map((f) => [f.id, f]));

// Country outlines are the same for every build: draw them once.
const landPaths = land.features.map((f) => `<path d="${draw(f)}"/>`).join("");
const sphere = draw({ type: "Sphere" });

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const pct = (n, of) => ((n / of) * 100).toFixed(2) + "%";

// Short country names where the official one is long.
const SHORT = { US: "United States", GB: "United Kingdom", RU: "Russia", KR: "South Korea", KP: "North Korea", IR: "Iran", SY: "Syria", TZ: "Tanzania", VN: "Viet Nam", LA: "Laos", BO: "Bolivia", VE: "Venezuela", MD: "Moldova", CD: "DR Congo" };
export function countryName(code) {
  const c = String(code || "").toUpperCase();
  return SHORT[c] || countries.getName(c, "en", { select: "official" }) || c;
}

// Checks a report's map fields; throws a readable error for editors.
export function checkReportPlace(item) {
  const { country, coordinates } = item.data;
  if (country === undefined || country === "") return;
  const code = String(country).toUpperCase();
  if (!countries.isValid(code)) {
    throw new Error(`${item.inputPath}: "country" must be a two-letter country code such as UG or PE (found "${country}")`);
  }
  if (coordinates !== undefined) {
    const ok = Array.isArray(coordinates) && coordinates.length === 2 && coordinates.every((n) => typeof n === "number")
      && Math.abs(coordinates[0]) <= 90 && Math.abs(coordinates[1]) <= 180;
    if (!ok) throw new Error(`${item.inputPath}: "coordinates" must be [latitude, longitude], for example [0.35, 32.58]`);
  }
  const id = countries.alpha2ToNumeric(code);
  if (!coordinates && !byId.has(id)) {
    throw new Error(`${item.inputPath}: ${countryName(code)} is too small to place automatically. Add coordinates: [latitude, longitude]`);
  }
}

// Groups reports by country, newest first, with a pin position for each country.
export function reportsByCountry(reports = []) {
  const groups = new Map();
  for (const item of reports) {
    if (!item.data.country) continue;
    const code = String(item.data.country).toUpperCase();
    if (!groups.has(code)) groups.set(code, { code, name: countryName(code), items: [], coords: null });
    const g = groups.get(code);
    g.items.push(item);
    if (!g.coords && item.data.coordinates) g.coords = item.data.coordinates;
  }
  for (const g of groups.values()) {
    const lonLat = g.coords ? [g.coords[1], g.coords[0]] : geoCentroid(byId.get(countries.alpha2ToNumeric(g.code)));
    const [x, y] = projection(lonLat);
    g.x = x; g.y = y;
  }
  return [...groups.values()].sort((a, b) => a.name.localeCompare(b.name));
}

// The map itself: an SVG of the land, with each country's pin as an HTML link on top.
// Pins link to that country's entry in the list below the map, so they work without JavaScript.
export function worldMapHtml(reports = []) {
  const groups = reportsByCountry(reports);
  const pins = groups.map((g) => {
    const n = g.items.length;
    return `<a class="worldmap__pin" href="#where-${g.code.toLowerCase()}" data-country="${g.code.toLowerCase()}" style="left:${pct(g.x, W)};top:${pct(g.y, H)}" aria-label="${esc(g.name)}: ${n} report${n === 1 ? "" : "s"}"><span aria-hidden="true">${n}</span></a>`;
  }).join("");
  return `<div class="worldmap__canvas"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false"><path class="worldmap__sphere" d="${sphere}"/><g class="worldmap__land">${landPaths}</g></svg>${pins}</div>`;
}
