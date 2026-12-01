// Data and helpers shared by the Svelte components.
// Kept free of Svelte components; the only SvelteKit import is `asset` for the data file URLs.
import * as d3 from "d3";
import { asset } from "$app/paths";

/** @typedef {{ region: string, region_type: string, year: number, temp_celsius: number, temp_anomaly: number, cases: number | null, rate_per_100k: number | null }} ProvinceYearRow */
/** @typedef {{ region: string, sex: string, age_group: string, site: string, years: string, cases_per_year: number, rate_per_100k: number, incomplete: number }} ProfileRow */
/** @typedef {{ year: number, region: string, pm25_avg: number }} PmRow */
/** @typedef {{ year: number, region: string, total_ha: number | null }} BurnedRow */
/** @typedef {{ y2023: number | null, base: number[] }} PmRegion */
/** @typedef {Record<string, PmRegion>} PmByRegion */
/** @typedef {"province_year.csv" | "canada_year.csv" | "cancer_profile.csv" | "provinces.json" | "pm25_by_region.csv" | "area_burned_by_province.csv"} DataFile */
/**
 * @typedef {object} ClimateRow
 * @property {string} key
 * @property {string} label
 * @property {string} sub
 * @property {boolean} [log]
 * @property {Record<string, number | null | undefined>} values
 * @property {Record<string, number | undefined>} [base]
 * @property {(v: number) => string} fmt
 * @property {number[]} [domain]
 * @property {number | null | undefined} [avg]
 */

export const REGIONS = ["Newfoundland and Labrador", "Prince Edward Island", "Nova Scotia", "New Brunswick", "Quebec", "Ontario",
  "Manitoba", "Saskatchewan", "Alberta", "British Columbia", "Yukon", "Northwest Territories", "Nunavut"];

/** @type {Record<string, string>} */
export const SHORT = { "Newfoundland and Labrador": "NL", "Prince Edward Island": "PE", "Nova Scotia": "NS", "New Brunswick": "NB",
  "Quebec": "QC", "Ontario": "ON", "Manitoba": "MB", "Saskatchewan": "SK", "Alberta": "AB", "British Columbia": "BC",
  "Yukon": "YT", "Northwest Territories": "NT", "Nunavut": "NU" };

/** @type {Record<string, string>} */
export const PM_OF = { "Newfoundland and Labrador": "Atlantic Canada", "Prince Edward Island": "Atlantic Canada", "Nova Scotia": "Atlantic Canada",
  "New Brunswick": "Atlantic Canada", "Quebec": "Southern Quebec", "Ontario": "Southern Ontario", "Manitoba": "Prairies and northern Ontario",
  "Saskatchewan": "Prairies and northern Ontario", "Alberta": "Prairies and northern Ontario", "British Columbia": "British Columbia",
  "Yukon": "Northern territories", "Northwest Territories": "Northern territories", "Nunavut": "Northern territories", Canada: "Canada" };

/** @type {Record<string, string>} */
export const SITES = { lung: "Lung", melanoma: "Melanoma (skin)", colorectal: "Colorectal", breast: "Breast", prostate: "Prostate",
  bladder: "Bladder", blood_lymph: "Blood and lymph", kidney: "Kidney", uterus: "Uterus", pancreas: "Pancreas",
  mouth_throat: "Mouth and throat", thyroid: "Thyroid", stomach: "Stomach", liver: "Liver", esophagus: "Esophagus", brain: "Brain" };
export const CLIMATE_SITES = ["lung", "melanoma"];

export const fmt1 = d3.format(".1f");
export const fmtInt = d3.format(",.0f");
export const signed = d3.format("+.1f");
/** @param {number | null | undefined} v */
export const fmtHa = v => (v == null ? "no data" : v >= 1e6 ? `${fmt1(v / 1e6)}M ha` : v >= 1e3 ? `${fmtInt(v / 1e3)}k ha` : `${fmtInt(v)} ha`);

// asset() prefixes the base path ("" in dev, "/<repo-name>" on GitHub Pages), e.g. "/csc316_final_project/data/x.csv".
// SvelteKit 3 no longer exports `base` from $app/paths; asset() is its replacement for files in static/.
// Paths are given without a leading slash: the slashed form is deprecated and warns in dev.
/** @param {DataFile} name */
export const dataUrl = name => asset(`data/${name}`);

export async function loadAll(loader = { csv: d3.csv, json: d3.json }) {
  const [py, canada, profile, geo, pm25, burned] = await Promise.all([
    loader.csv(dataUrl("province_year.csv"), d3.autoType),
    loader.csv(dataUrl("canada_year.csv"), d3.autoType),
    loader.csv(dataUrl("cancer_profile.csv"), d3.autoType),
    loader.json(dataUrl("provinces.json")),
    loader.csv(dataUrl("pm25_by_region.csv"), d3.autoType),
    loader.csv(dataUrl("area_burned_by_province.csv"), d3.autoType)
  ]);
  return {
    py: /** @type {ProvinceYearRow[]} */ (/** @type {unknown} */ (py)),
    canada,
    profile: /** @type {ProfileRow[]} */ (/** @type {unknown} */ (profile)),
    geo,
    pmRegion: pmByRegion(/** @type {PmRow[]} */ (/** @type {unknown} */ (pm25))),
    burned: burnedIn(/** @type {BurnedRow[]} */ (/** @type {unknown} */ (burned)), 2023)
  };
}

// ECCC regional PM2.5 (µg/m³) from pm25_by_region.csv: 2023 value and 2009–2022 yearly values, per region in PM_OF
/** @param {PmRow[]} rows @returns {PmByRegion} */
export function pmByRegion(rows) {
  /** @type {PmByRegion} */
  const out = {};
  d3.groups(rows, d => d.region).forEach(([name, rs]) => {
    rs = [...rs].sort((a, b) => a.year - b.year);
    out[name] = {
      y2023: rs.find(r => r.year === 2023)?.pm25_avg ?? null,
      base: rs.filter(r => r.year >= 2009 && r.year <= 2022).map(r => r.pm25_avg)
    };
  });
  return out;
}

// Hectares burned in one year by province/territory (National Forestry Database); Nunavut has no rows, so it is null
/** @param {BurnedRow[]} rows @param {number} year @returns {Record<string, number | null>} */
export function burnedIn(rows, year) {
  return Object.fromEntries(REGIONS.map(name => [name, rows.find(r => r.year === year && r.region === name)?.total_ha ?? null]));
}

// 1996–2025 mean minus 1950–1979 mean (°C) for one region's rows; NaN if either period has no data
/** @param {ProvinceYearRow[]} rows */
function warmingOf(rows) {
  const recent = d3.mean(rows.filter(r => r.year >= 1996), r => r.temp_celsius);
  const early = d3.mean(rows.filter(r => r.year <= 1979), r => r.temp_celsius);
  return recent == null || early == null ? NaN : recent - early;
}

// Warming per region, plus an unweighted Canada mean of the 13 regions
/** @param {ProvinceYearRow[]} py @returns {Record<string, number>} */
export function warmingByRegion(py) {
  /** @type {Record<string, number>} */
  const out = {};
  d3.groups(py, d => d.region).forEach(([name, rows]) => { out[name] = warmingOf(rows); });
  out.Canada = d3.mean(REGIONS, r => out[r]) ?? NaN;
  return out;
}

// The three climate-linked exposures shown in Part 2
/**
 * @param {Record<string, number> | null | undefined} warming
 * @param {PmByRegion | null | undefined} pmRegion
 * @param {Record<string, number | null> | null | undefined} burned
 * @returns {ClimateRow[]}
 */
export function climateRows(warming, pmRegion, burned) {
  if (!warming || !pmRegion || !burned) return [];
  const all = [...REGIONS, "Canada"];
  /** @type {ClimateRow[]} */
  const rows = [
    { key: "pm", label: "Fine particles (smoke)", sub: "PM2.5 in 2023, µg/m³",
      values: Object.fromEntries(all.map(r => [r, pmRegion[PM_OF[r]]?.y2023 ?? null])),
      base: Object.fromEntries(all.map(r => [r, d3.mean(pmRegion[PM_OF[r]]?.base ?? [])])),
      fmt: v => fmt1(v) },
    { key: "fire", label: "Wildfires", sub: "hectares burned in 2023", log: true, values: burned, fmt: fmtHa },
    { key: "warming", label: "Warming", sub: "°C since 1950–1979", values: warming, fmt: v => `${signed(v)}°` }
  ];
  rows.forEach(r => {
    const base = r.base;
    /** @type {number[]} */
    const vals = REGIONS.map(p => r.values[p]).filter(v => v != null);
    if (base) vals.push(...REGIONS.map(p => base[p]).filter(v => v != null));
    const max = d3.max(vals) ?? 0;
    r.domain = r.log ? [1, max * 1.5] : [Math.min(0, d3.min(vals) ?? 0), max * 1.05];
    r.avg = r.values.Canada ?? (r.log ? null : d3.mean(vals));
  });
  return rows;
}

// Smoke in 2023 relative to the usual 2009–2022 level
/** @param {PmByRegion | null | undefined} pmRegion @param {string} region */
export function smokeRatio(pmRegion, region) {
  const r = pmRegion?.[PM_OF[region]];
  const base = r && d3.mean(r.base);
  if (r?.y2023 == null || !base) return null;
  return r.y2023 / base;
}

// Latest five-year rate for a region and cancer site (Nova Scotia's data stops in 2019)
/** @param {ProfileRow[]} profile @param {string} region @param {string} site */
export function siteRate(profile, region, site) {
  const rows = profile.filter(d => d.region === region && d.sex === "Both" && d.age_group === "All ages" && d.site === site);
  return rows.find(d => d.years === "2019-2023") || rows.find(d => d.years === "2015-2019");
}

/** @param {ProfileRow[]} profile @param {string} region */
export function siteBars(profile, region) {
  return Object.keys(SITES)
    .flatMap(site => {
      const row = siteRate(profile, region, site);
      const ca = siteRate(profile, "Canada", site);
      return row && ca ? [{ site, label: SITES[site], climate: CLIMATE_SITES.includes(site), row, ca }] : [];
    })
    .sort((a, b) => (Number(b.climate) - Number(a.climate)) || (b.row.rate_per_100k - a.row.rate_per_100k));
}

// Map summary per region
/** @type {Record<string, [lon: number, lat: number, abbr: string, offshore?: boolean]>} */
const LABELS = {
  "Yukon": [-135.5, 63.2, "YT"], "Northwest Territories": [-119, 64.2, "NT"], "Nunavut": [-95, 64.6, "NU"],
  "British Columbia": [-124, 54.6, "BC"], "Alberta": [-114.6, 55.2, "AB"], "Saskatchewan": [-105.8, 54.6, "SK"],
  "Manitoba": [-97.6, 55.2, "MB"], "Ontario": [-86.5, 50.6, "ON"], "Quebec": [-72.5, 51.8, "QC"],
  "Newfoundland and Labrador": [-61.8, 53.6, "NL"],
  "New Brunswick": [-70.5, 43.4, "NB", true], "Prince Edward Island": [-61.6, 48.4, "PE", true], "Nova Scotia": [-63.8, 41.6, "NS", true]
};
/** @param {ProvinceYearRow[]} py */
export function mapRegions(py) {
  return d3.groups(py, d => d.region).filter(([name]) => LABELS[name]).map(([name, rs]) => {
    const recent = rs.filter(r => r.year >= 2019 && r.year <= 2023);
    const withRate = recent.filter(r => r.rate_per_100k != null);
    const [lon, lat, abbr, offshore] = LABELS[name];
    return {
      name, lon, lat, abbr, offshore: !!offshore,
      warming: warmingOf(rs),
      temp: d3.mean(recent, r => r.temp_celsius),
      rate: d3.mean(withRate, r => r.rate_per_100k),
      rateYears: withRate.map(r => r.year)
    };
  });
}

// d3 expects clockwise outer rings; flip any polygon that would cover the whole globe
/**
 * @template {{ geometry: { type: string, coordinates: any } }} F
 * @param {F} feature
 * @returns {F}
 */
export function rewind(feature) {
  const g = feature.geometry;
  /** @type {number[][][][]} */
  const polys = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  polys.forEach(p => { if (d3.geoArea({ type: "Polygon", coordinates: p }) > 2 * Math.PI) p.forEach(r => r.reverse()); });
  return feature;
}
