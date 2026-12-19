#!/usr/bin/env node
/**
 * Fetches all 9 live open-data endpoints from https://gcccardeals.com
 * (8 CSV datasets + OpenAPI 3.1.0 specification), validates HTTP 200,
 * CORS headers, minimum row counts, and distinct QA/AE/SA market data,
 * and regenerates datapackage.json at repository root.
 *
 * Zero external dependencies (Node.js 20+ built-in fetch & crypto).
 *
 * Usage:
 *   node scripts/refresh-data.mjs [--base https://gcccardeals.com] [--force-date]
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

const args = process.argv.slice(2);
const argVal = (flag, fallback) => {
  const idx = args.indexOf(flag);
  if (idx >= 0 && args[idx + 1]) return args[idx + 1];
  const pref = args.find((a) => a.startsWith(`${flag}=`));
  return pref ? pref.slice(flag.length + 1) : fallback;
};

const BASE = argVal("--base", "https://gcccardeals.com").replace(/\/+$/, "");
const FORCE_DATE = args.includes("--force-date");
const NOW_ISO = new Date().toISOString();
const TODAY = NOW_ISO.slice(0, 10);

const SOURCES = [
  {
    name: "gcc-used-car-price-index",
    relPath: "data/gcc-used-car-price-index.csv",
    url: `${BASE}/api/data/price-index`,
    title: "GCC Used-Car Price Index (Qatar, UAE, Saudi Arabia)",
    description:
      "Monthly like-for-like used-car asking-price index (July 2026 = 100) across Qatar (QAR), the United Arab Emirates (AED), and Saudi Arabia (SAR). Published under CC BY 4.0.",
    canonical: `${BASE}/en-qa/insights/price-index`,
    format: "csv",
    minLines: 10,
    minDataRows: 6,
    requiredColumns: ["market", "month", "index_level", "change_pct", "cohorts", "method", "computed_at"],
    requiredMarkets: ["QA", "AE", "SA"],
    marketColumn: "market",
    schema: {
      fields: [
        { name: "market", type: "string", description: "Two-letter market code (QA, AE, SA)." },
        { name: "month", type: "yearmonth", description: "Observation month (YYYY-MM)." },
        { name: "index_level", type: "number", description: "Headline asking-price index level (2026-07 = 100.00)." },
        { name: "change_pct", type: "number", description: "Month-over-month percentage change (empty in base month)." },
        { name: "change_low_pct", type: "number", description: "Lower bound of the bootstrap 95% confidence interval for MoM % change." },
        { name: "change_high_pct", type: "number", description: "Upper bound of the bootstrap 95% confidence interval for MoM % change." },
        { name: "same_year_change_pct", type: "number", description: "Same-model-year cohort MoM percentage change." },
        { name: "new_cars", type: "integer", description: "Current-month newly listed used cars in matched cohorts." },
        { name: "prev_new_cars", type: "integer", description: "Prior-month newly listed used cars in matched cohorts." },
        { name: "cohorts", type: "integer", description: "Matched make-model-year cohorts used to compute the index." },
        { name: "method", type: "string", description: "Index methodology identifier (e.g., new-listings-v2)." },
        { name: "computed_at", type: "datetime", description: "UTC timestamp when the monthly observation was computed." },
      ],
    },
  },
  {
    name: "gcc-cross-market-car-prices",
    relPath: "data/gcc-cross-market-car-prices.csv",
    url: `${BASE}/api/data/gulf-car-prices`,
    title: "GCC Cross-Market Used-Car Price Study (USD Normalized)",
    description:
      "Same make, model, and model-year median asking prices compared across Qatar, UAE, and Saudi Arabia in USD at official currency pegs. Published under CC BY 4.0.",
    canonical: `${BASE}/en-qa/insights/gulf-car-prices`,
    format: "csv",
    minLines: 100,
    minDataRows: 100,
    requiredColumns: [
      "Make",
      "Model",
      "Model Year",
      "Qatar Asking Price (USD)",
      "UAE Asking Price (USD)",
      "Saudi Arabia Asking Price (USD)",
      "Cheapest Market",
      "Cross-Market Spread (%)",
      "Asking-Price Gap (USD)",
      "Snapshot Date",
    ],
    requiredCheapestMarkets: ["Qatar", "UAE", "Saudi Arabia"],
    schema: {
      fields: [
        { name: "Make", type: "string", description: "Vehicle manufacturer (lowercase canonical name)." },
        { name: "Model", type: "string", description: "Vehicle model (lowercase canonical name)." },
        { name: "Model Year", type: "integer", description: "Model year of the compared vehicle cohort." },
        { name: "Qatar Asking Price (USD)", type: "number", description: "Median asking price in Qatar converted to USD at the official QAR peg." },
        { name: "UAE Asking Price (USD)", type: "number", description: "Median asking price in the UAE converted to USD at the official AED peg." },
        { name: "Saudi Arabia Asking Price (USD)", type: "number", description: "Median asking price in Saudi Arabia converted to USD at the official SAR peg." },
        { name: "Cheapest Market", type: "string", description: "Market with the lowest USD-normalized median asking price (Qatar, UAE, or Saudi Arabia)." },
        { name: "Cross-Market Spread (%)", type: "number", description: "Percentage spread between the highest and lowest market median asking prices." },
        { name: "Asking-Price Gap (USD)", type: "number", description: "Gross USD asking-price difference between the highest and lowest market." },
        { name: "Min Sample Listings", type: "integer", description: "Smallest per-market active listing sample count among the three markets." },
        { name: "Tie", type: "boolean", description: "Whether top markets are within the tie threshold." },
        { name: "Snapshot Date", type: "date", description: "UTC date (YYYY-MM-DD) of the cross-market snapshot." },
      ],
    },
  },
  {
    name: "gcc-monthly-market-trends",
    relPath: "data/gcc-monthly-market-trends.csv",
    url: `${BASE}/api/data/market-trends`,
    title: "GCC Monthly Used-Car Market Trends Summary",
    description:
      "Monthly market snapshot metrics across Qatar, UAE, and Saudi Arabia from GCC Car Deals reports (active listings, matched cohorts, top make share, and price index level). Published under CC BY 4.0.",
    canonical: `${BASE}/en-qa/insights/market-report`,
    format: "csv",
    minLines: 10,
    minDataRows: 6,
    requiredColumns: [
      "Market",
      "Report Month",
      "Active Listings Monitored",
      "Matched Cohort Count",
      "Top Make",
      "Price Index Level (Jul 2026 = 100)",
    ],
    requiredMarkets: ["QA", "AE", "SA"],
    marketColumn: "Market",
    schema: {
      fields: [
        { name: "Market", type: "string", description: "Two-letter market code (QA, AE, SA)." },
        { name: "Report Month", type: "yearmonth", description: "Report month (YYYY-MM)." },
        { name: "MoM Price Movement (%)", type: "number", description: "Month-over-month price index movement in percent." },
        { name: "Active Listings Monitored", type: "integer", description: "Total active used-car listings monitored in the market during the report month." },
        { name: "Matched Cohort Count", type: "integer", description: "Number of matched cohorts contributing to monthly metrics." },
        { name: "Top Make", type: "string", description: "Most-listed make by supply share in the report month." },
        { name: "Top Make Supply Share (%)", type: "number", description: "Share of monitored active listings held by the top make." },
        { name: "Median Days on Market", type: "number", description: "Median days on market when reported (blank if not published for that period)." },
        { name: "Generated At", type: "date", description: "Date the monthly report snapshot was generated." },
        { name: "Price Index Level (Jul 2026 = 100)", type: "number", description: "Headline Used-Car Price Index level for the report month." },
        { name: "Revised On", type: "date", description: "Revision date when historical methodology harmonization was applied." },
      ],
    },
  },
  {
    name: "gcc-sales-velocity-qa",
    relPath: "data/gcc-sales-velocity-qa.csv",
    url: `${BASE}/api/data/sales-velocity?market=qa`,
    title: "Qatar Used-Car Estimated Sales Velocity & Days to Sell",
    description:
      "Estimated 30-day and 90-day confirmed-or-likely-sold counts, median days to sell, and exit asking-price interquartile ranges (QAR) by model in Qatar (inferred from delisted ads, not government registrations).",
    canonical: `${BASE}/en-qa/insights/best-selling-cars`,
    format: "csv",
    minLines: 50,
    minDataRows: 50,
    requiredColumns: [
      "Market",
      "Currency",
      "Make",
      "Model",
      "Confirmed or Likely Sold (30 Days)",
      "Confirmed or Likely Sold (90 Days)",
      "Median Days to Sell",
      "Computed At",
    ],
    expectedMarket: "QA",
    expectedCurrency: "QAR",
    velocityMarket: "qa",
  },
  {
    name: "gcc-sales-velocity-ae",
    relPath: "data/gcc-sales-velocity-ae.csv",
    url: `${BASE}/api/data/sales-velocity?market=ae`,
    title: "UAE Used-Car Estimated Sales Velocity & Days to Sell",
    description:
      "Estimated 30-day and 90-day confirmed-or-likely-sold counts, median days to sell, and exit asking-price interquartile ranges (AED) by model in the UAE (inferred from delisted ads, not government registrations).",
    canonical: `${BASE}/en-ae/insights/best-selling-cars`,
    format: "csv",
    minLines: 50,
    minDataRows: 50,
    requiredColumns: [
      "Market",
      "Currency",
      "Make",
      "Model",
      "Confirmed or Likely Sold (30 Days)",
      "Confirmed or Likely Sold (90 Days)",
      "Median Days to Sell",
      "Computed At",
    ],
    expectedMarket: "AE",
    expectedCurrency: "AED",
    velocityMarket: "ae",
  },
  {
    name: "gcc-sales-velocity-sa",
    relPath: "data/gcc-sales-velocity-sa.csv",
    url: `${BASE}/api/data/sales-velocity?market=sa`,
    title: "Saudi Arabia Used-Car Estimated Sales Velocity & Days to Sell",
    description:
      "Estimated 30-day and 90-day confirmed-or-likely-sold counts, median days to sell, and exit asking-price interquartile ranges (SAR) by model in Saudi Arabia (inferred from delisted ads, not government registrations).",
    canonical: `${BASE}/en-sa/insights/best-selling-cars`,
    format: "csv",
    minLines: 50,
    minDataRows: 50,
    requiredColumns: [
      "Market",
      "Currency",
      "Make",
      "Model",
      "Confirmed or Likely Sold (30 Days)",
      "Confirmed or Likely Sold (90 Days)",
      "Median Days to Sell",
      "Computed At",
    ],
    expectedMarket: "SA",
    expectedCurrency: "SAR",
    velocityMarket: "sa",
  },
  {
    name: "gcc-overpricing-index",
    relPath: "data/gcc-overpricing-index.csv",
    url: `${BASE}/api/data/overpricing-index`,
    title: "2026 GCC Used-Car Fair-Price & Overpricing Index",
    description:
      "Share of used-car listings priced 10%+ and 15%+ above exact cohort median, fair-band share (+-10%), and same-car cross-marketplace spreads across the UAE, Saudi Arabia, and Qatar by country, city, marketplace, and model. Published under CC BY 4.0.",
    canonical: `${BASE}/en-ae/insights/overpricing-index`,
    format: "csv",
    minLines: 40,
    minDataRows: 35,
    requiredColumns: [
      "Section",
      "Market",
      "Currency",
      "Entity",
      "Listings",
      "Overpriced >=10% (%)",
      "Underpriced >=10% (%)",
      "Observed Date",
    ],
    requiredMarkets: ["QA", "AE", "SA"],
    marketColumn: "Market",
    schema: {
      fields: [
        { name: "Section", type: "string", description: "Breakdown level (market, city, marketplace, or model)." },
        { name: "Market", type: "string", description: "Two-letter market code (AE, SA, QA)." },
        { name: "Currency", type: "string", description: "ISO 4217 local currency code (AED, SAR, QAR)." },
        { name: "Entity", type: "string", description: "Country aggregate ('all'), city slug, marketplace name, or canonical make/model." },
        { name: "Listings", type: "integer", description: "Eligible multi-site used listings audited." },
        { name: "Overpriced >=10% (%)", type: "number", description: "Share of listings asking 10% or more above exact cohort median." },
        { name: "Overpriced >=15% (%)", type: "number", description: "Share of listings asking 15% or more above exact cohort median (market & city rows)." },
        { name: "Fair Band +-10% (%)", type: "number", description: "Share of listings within +-10% of exact cohort median (market rows)." },
        { name: "Underpriced >=10% (%)", type: "number", description: "Share of listings asking 10% or more below exact cohort median." },
        { name: "Median Spread / Deviation / Price", type: "number", description: "Median cross-site spread % (market), median diff % (city/marketplace), or median local asking price (model)." },
        { name: "Observed Date", type: "date", description: "UTC snapshot observation date (YYYY-MM-DD)." },
      ],
    },
  },
  {
    name: "gcc-3-year-depreciation",
    relPath: "data/gcc-3-year-depreciation.csv",
    url: `${BASE}/api/data/gcc-3-year-depreciation`,
    title: "GCC 3-Year Used-Car Asking-Price Drop Index (2025 vs 2022)",
    description:
      "Cross-sectional 2025 vs 2022 median asking prices, sample sizes, median odometer readings, and 3-year asking-price drops across top 10 flagship GCC models plus budget sedans in Saudi Arabia, the UAE, and Qatar (generation redesigns flagged). Published under CC BY 4.0.",
    canonical: `${BASE}/en-sa/insights/gcc-3-year-depreciation`,
    format: "csv",
    minLines: 25,
    minDataRows: 20,
    requiredColumns: [
      "Group",
      "Make",
      "Model",
      "Generation Redesign",
      "Market",
      "Currency",
      "Listings 2025",
      "Median Ask 2025",
      "Listings 2022",
      "Median Ask 2022",
      "3-Year Drop 2025->2022 (%)",
      "Observed Date",
    ],
    requiredMarkets: ["QA", "AE", "SA"],
    marketColumn: "Market",
    schema: {
      fields: [
        { name: "Group", type: "string", description: "Study group (top_10_gcc or budget_sedan_spotlight)." },
        { name: "Make", type: "string", description: "Canonical vehicle make." },
        { name: "Model", type: "string", description: "Canonical vehicle model." },
        { name: "Segment", type: "string", description: "Vehicle segment." },
        { name: "Generation Redesign", type: "boolean", description: "True if a major generation redesign occurred between 2022 and 2025." },
        { name: "GCC Avg Drop (%)", type: "number", description: "3-market mean 3-year asking-price drop %." },
        { name: "Market", type: "string", description: "Two-letter market code (SA, AE, QA)." },
        { name: "Currency", type: "string", description: "Local currency code (SAR, AED, QAR)." },
        { name: "Listings 2025", type: "integer", description: "Active 2025 listings in the sample (>=10 gate)." },
        { name: "Median Ask 2025", type: "number", description: "2025 median asking price in local currency." },
        { name: "Median Km 2025", type: "number", description: "2025 median odometer reading in km." },
        { name: "Listings 2022", type: "integer", description: "Active 2022 listings in the sample (>=10 gate)." },
        { name: "Median Ask 2022", type: "number", description: "2022 median asking price in local currency." },
        { name: "Median Km 2022", type: "number", description: "2022 median odometer reading in km." },
        { name: "3-Year Drop 2025->2022 (%)", type: "number", description: "Observed percentage drop from 2025 median asking price to 2022 median asking price." },
        { name: "Observed Date", type: "date", description: "UTC snapshot observation date (YYYY-MM-DD)." },
      ],
    },
  },
  {
    name: "openapi-spec",
    relPath: "openapi.json",
    url: `${BASE}/openapi.json`,
    title: "GCC Car Deals Data API OpenAPI 3.1.0 Specification",
    description:
      "Machine-readable OpenAPI 3.1.0 specification for the GCC Car Deals B2B Used-Car Valuation & Market Price Data API.",
    canonical: `${BASE}/openapi.json`,
    format: "json",
  },
];

const VELOCITY_SCHEMA = {
  fields: [
    { name: "Market", type: "string", description: "Two-letter market code (QA, AE, or SA)." },
    { name: "Currency", type: "string", description: "ISO 4217 local currency code (QAR, AED, or SAR)." },
    { name: "Make", type: "string", description: "Vehicle manufacturer (lowercase canonical name)." },
    { name: "Model", type: "string", description: "Vehicle model (lowercase canonical name)." },
    { name: "Confirmed or Likely Sold (30 Days)", type: "integer", description: "Estimated confirmed-or-likely-sold delistings in the trailing 30 days." },
    { name: "Confirmed or Likely Sold (90 Days)", type: "integer", description: "Estimated confirmed-or-likely-sold delistings in the trailing 90 days." },
    { name: "Median Days to Sell", type: "number", description: "Median days from first listing observation to confirmed/likely sold removal." },
    { name: "Exit Asking Price P25", type: "number", description: "25th percentile final asking price in local currency." },
    { name: "Exit Asking Price P75", type: "number", description: "75th percentile final asking price in local currency." },
    { name: "Demand Tier", type: "string", description: "Relative demand tier classification (high, medium, low)." },
    { name: "Sale Classification", type: "string", description: "Explicit disclosure that counts are confirmed or likely sold estimates." },
    { name: "Computed At", type: "datetime", description: "UTC timestamp when velocity figures were computed." },
  ],
};

function parseCsvLine(line) {
  const fields = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      fields.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  fields.push(cur);
  return fields;
}

function normalizeText(raw) {
  const withoutBom = raw.startsWith("\uFEFF") ? raw.slice(1) : raw;
  const lf = withoutBom.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  return lf.endsWith("\n") ? lf : `${lf}\n`;
}

function sha256(text) {
  return crypto.createHash("sha256").update(text, "utf8").digest("hex");
}

function loadExistingDatapackage() {
  const dpPath = path.join(ROOT, "datapackage.json");
  if (!fs.existsSync(dpPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(dpPath, "utf8"));
  } catch {
    return null;
  }
}

async function main() {
  fs.mkdirSync(path.join(ROOT, "data"), { recursive: true });
  const results = [];
  const velocityHashes = new Map();

  for (const s of SOURCES) {
    const res = await fetch(s.url, {
      headers: { "user-agent": "gcc-car-prices-open-data-refresh/1.0" },
    });
    if (res.status !== 200) {
      throw new Error(`HTTP ${res.status} fetching ${s.url}`);
    }

    const cors = res.headers.get("access-control-allow-origin") ?? "none";
    if (cors !== "*") {
      throw new Error(`Expected Access-Control-Allow-Origin: * on ${s.url}, got "${cors}"`);
    }

    const rawBody = await res.text();
    const normalized = normalizeText(rawBody);
    const bytes = Buffer.byteLength(normalized, "utf8");
    if (bytes < 50) {
      throw new Error(`Unexpectedly short response from ${s.url} (${bytes} bytes)`);
    }

    let totalLines = null;
    let dataRows = null;

    if (s.format === "csv") {
      const allLines = normalized.trimEnd().split("\n");
      totalLines = allLines.length;
      if (totalLines < s.minLines) {
        throw new Error(`${s.relPath}: expected >= ${s.minLines} lines, got ${totalLines}`);
      }

      const header = parseCsvLine(allLines[0]);
      for (const col of s.requiredColumns) {
        if (!header.includes(col)) {
          throw new Error(`${s.relPath}: missing required column "${col}"`);
        }
      }

      const rowLines = allLines
        .slice(1)
        .filter((line) => line.trim().length > 0 && !line.trimStart().startsWith("#"));
      dataRows = rowLines.length;
      if (dataRows < s.minDataRows) {
        throw new Error(`${s.relPath}: expected >= ${s.minDataRows} data rows, got ${dataRows}`);
      }

      const parsedRows = rowLines.map((line) => {
        const vals = parseCsvLine(line);
        const obj = {};
        header.forEach((h, idx) => {
          obj[h] = vals[idx] ?? "";
        });
        return obj;
      });

      if (s.requiredMarkets) {
        const present = new Set(parsedRows.map((r) => r[s.marketColumn]));
        for (const m of s.requiredMarkets) {
          if (!present.has(m)) {
            throw new Error(`${s.relPath}: missing market "${m}" (found: ${[...present].join(", ")})`);
          }
        }
      }

      if (s.requiredCheapestMarkets) {
        const present = new Set(parsedRows.map((r) => r["Cheapest Market"]));
        for (const m of s.requiredCheapestMarkets) {
          if (!present.has(m)) {
            throw new Error(`${s.relPath}: missing cheapest market "${m}" (found: ${[...present].join(", ")})`);
          }
        }
      }

      if (s.expectedMarket) {
        const badMarket = parsedRows.find((r) => r.Market !== s.expectedMarket);
        if (badMarket) {
          throw new Error(`${s.relPath}: expected all rows Market=${s.expectedMarket}, found "${badMarket.Market}"`);
        }
      }

      if (s.expectedCurrency) {
        const badCur = parsedRows.find((r) => r.Currency !== s.expectedCurrency);
        if (badCur) {
          throw new Error(`${s.relPath}: expected all rows Currency=${s.expectedCurrency}, found "${badCur.Currency}"`);
        }
      }
    } else if (s.format === "json") {
      const parsed = JSON.parse(normalized);
      if (!parsed.openapi || !String(parsed.openapi).startsWith("3.")) {
        throw new Error(`${s.relPath}: invalid OpenAPI version "${parsed.openapi}"`);
      }
      const pathCount = Object.keys(parsed.paths ?? {}).length;
      if (pathCount < 1) {
        throw new Error(`${s.relPath}: OpenAPI spec has no paths`);
      }
    }

    const hash = `sha256:${sha256(normalized)}`;
    if (s.velocityMarket) {
      velocityHashes.set(s.velocityMarket, hash);
    }

    const outPath = path.join(ROOT, s.relPath);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, normalized, "utf8");

    results.push({
      ...s,
      bytes,
      totalLines,
      dataRows,
      hash,
      cors,
    });

    const rowNote = dataRows != null ? `${dataRows} rows (${totalLines} lines)` : "JSON valid";
    console.log(
      `  OK  ${s.relPath.padEnd(40)} ${String(bytes).padStart(7)} B  ${rowNote.padEnd(22)} ${hash.slice(0, 19)}  CORS=${cors}`,
    );
  }

  // Verify QA, AE, SA sales velocity datasets are strictly distinct.
  const distinctVelocityHashes = new Set(velocityHashes.values());
  if (distinctVelocityHashes.size !== 3) {
    throw new Error(
      `QA/AE/SA sales-velocity files are NOT distinct! Unique hashes: ${distinctVelocityHashes.size}`,
    );
  }
  console.log("  OK  QA / AE / SA market velocity files verified pairwise distinct.");

  // Preserve version/created if every single resource hash is unchanged (keeps scheduled no-op runs clean).
  const prev = loadExistingDatapackage();
  const prevHashByName = new Map(
    Array.isArray(prev?.resources) ? prev.resources.map((r) => [r.name, r.hash]) : [],
  );
  const unchanged =
    !FORCE_DATE &&
    prev &&
    prevHashByName.size === results.length &&
    results.every((r) => prevHashByName.get(r.name) === r.hash);

  const version = unchanged && prev.version ? prev.version : TODAY;
  const created = unchanged && prev.created ? prev.created : NOW_ISO;

  const datapackage = {
    profile: "data-package",
    name: "gcc-car-prices-open-data",
    title: "GCC Used-Car Price Index & Cross-Market Dataset (Qatar, UAE, Saudi Arabia)",
    description:
      "Open automotive pricing and market velocity dataset published by GCC Car Deals covering Qatar (QAR), the United Arab Emirates (AED), and Saudi Arabia (SAR): monthly like-for-like Used-Car Price Index, USD-normalized cross-market model pricing, monthly market trends, per-market estimated sales velocity, and the B2B Data API OpenAPI 3.1.0 specification.",
    version,
    created,
    homepage: `${BASE}/en-qa/insights/price-index`,
    keywords: [
      "automotive",
      "used-cars",
      "price-index",
      "open-data",
      "gcc",
      "qatar",
      "uae",
      "saudi-arabia",
      "cc-by-4",
    ],
    licenses: [
      {
        name: "CC-BY-4.0",
        title: "Creative Commons Attribution 4.0 International",
        path: "https://creativecommons.org/licenses/by/4.0/",
      },
    ],
    contributors: [
      {
        title: "GCC Car Deals",
        role: "publisher",
        path: BASE,
      },
    ],
    sources: [
      { title: "GCC Car Deals — Used-Car Price Index (Qatar)", path: `${BASE}/en-qa/insights/price-index` },
      { title: "GCC Car Deals — Used-Car Price Index (UAE)", path: `${BASE}/en-ae/insights/price-index` },
      { title: "GCC Car Deals — Used-Car Price Index (Saudi Arabia)", path: `${BASE}/en-sa/insights/price-index` },
      { title: "GCC Car Deals — Gulf Cross-Market Car Price Study", path: `${BASE}/en-qa/insights/gulf-car-prices` },
      { title: "GCC Car Deals — 2026 Fair-Price & Overpricing Index", path: `${BASE}/en-ae/insights/overpricing-index` },
<<<<<<< Updated upstream
      { title: "GCC Car Deals — 3-Year Used Car Asking-Price Drop Index", path: `${BASE}/en-sa/insights/gcc-3-year-depreciation` },
=======
      { title: "GCC Car Deals — 3-Year Used-Car Asking-Price Drop Index", path: `${BASE}/en-sa/insights/gcc-3-year-depreciation` },
>>>>>>> Stashed changes
      { title: "GCC Car Deals — Monthly Used-Car Market Reports", path: `${BASE}/en-qa/insights/market-report` },
      { title: "GCC Car Deals — B2B Data API & OpenAPI 3.1.0 Spec", path: "https://dealers.gcccardeals.com/en/data-api" },
    ],
    resources: results.map((r) => {
      const resource = {
        name: r.name,
        path: r.relPath,
        title: r.title,
        description: r.description,
        format: r.format,
        mediatype: r.format === "csv" ? "text/csv" : "application/json",
        encoding: "utf-8",
        bytes: r.bytes,
        hash: r.hash,
        homepage: r.canonical,
        sources: [{ title: r.title, path: r.url }],
      };
      if (r.format === "csv") {
        resource.profile = "tabular-data-resource";
        resource.rows = r.dataRows;
        resource.dialect = {
          delimiter: ",",
          doubleQuote: true,
          quoteChar: '"',
          lineTerminator: "\n",
          header: true,
          commentChar: "#",
        };
        resource.schema = r.velocityMarket ? VELOCITY_SCHEMA : r.schema;
      }
      return resource;
    }),
  };

  fs.writeFileSync(
    path.join(ROOT, "datapackage.json"),
    JSON.stringify(datapackage, null, 2) + "\n",
    "utf8",
  );
  console.log(
    `\nWrote datapackage.json (version=${version}, ${results.length} resources, ${unchanged ? "data unchanged" : "updated"}).`,
  );
}

main().catch((err) => {
  console.error("ERROR:", err instanceof Error ? err.message : err);
  process.exit(1);
});
