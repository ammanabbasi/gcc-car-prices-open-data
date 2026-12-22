# GCC Car Prices Open Data (Qatar, UAE, Saudi Arabia)

[![License: CC BY 4.0](https://img.shields.io/badge/License-CC%20BY%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by/4.0/)
[![Refresh GCC Open Data](https://github.com/ammanabbasi/gcc-car-prices-open-data/actions/workflows/refresh-data.yml/badge.svg)](https://github.com/ammanabbasi/gcc-car-prices-open-data/actions/workflows/refresh-data.yml)
[![OpenAPI 3.1.0](https://img.shields.io/badge/OpenAPI-3.1.0-6BA539.svg)](https://gcccardeals.com/openapi.json)
[![Markets](https://img.shields.io/badge/Markets-QA%20%C2%B7%20AE%20%C2%B7%20SA-0A66C2.svg)](https://gcccardeals.com/en-qa/insights/price-index)

Open, reproducible GCC used-car pricing and market velocity datasets published by **[GCC Car Deals](https://gcccardeals.com)** covering **Qatar (QAR)**, the **United Arab Emirates (AED)**, and **Saudi Arabia (SAR)**.

This repository mirrors **9 live, machine-readable public endpoints** (8 CSV datasets under `data/` plus the B2B Data API `openapi.json` specification at repo root), refreshed automatically every Monday via GitHub Actions and packaged with Frictionless Data (`datapackage.json`), Kaggle (`dataset-metadata.json`), and `CITATION.cff` metadata.

> **Methodology & Disclosure:** All prices reflect sellers' **asking prices** observed on public marketplace listings, not closed dealer transaction prices or government registration records. Sales velocity counts (`Confirmed or Likely Sold`) and days-to-sell metrics are **estimates** inferred from delisted marketplace advertisements.

---

## Live Datasets & Coverage

Every CSV endpoint supports `Access-Control-Allow-Origin: *` (`CORS=*`) for direct programmatic fetching from Python, R, JavaScript/browser notebooks, or `curl`. Each CSV includes a single closing `# Source:` attribution line; pass `comment="#"` (pandas) or `comment.char = "#"` (R) when parsing.

| # | File | Dataset | Markets / Currency | Data Rows (Lines) | Columns | Date Coverage | Live `CORS=*` Endpoint | Canonical Source Page |
|---:|---|---|---|---:|---:|---|---|---|
| 1 | [`data/gcc-used-car-price-index.csv`](data/gcc-used-car-price-index.csv) | **GCC Used-Car Price Index** (July 2026 = 100) | QA (QAR), AE (AED), SA (SAR) | **15** (17) | 12 | `2026-07` – `2026-11` | [`/api/data/price-index`](https://gcccardeals.com/api/data/price-index) | [QA](https://gcccardeals.com/en-qa/insights/price-index) · [AE](https://gcccardeals.com/en-ae/insights/price-index) · [SA](https://gcccardeals.com/en-sa/insights/price-index) |
| 2 | [`data/gcc-cross-market-car-prices.csv`](data/gcc-cross-market-car-prices.csv) | **Cross-Market Used-Car Model Pricing** (USD normalized) | QA, AE, SA (USD peg) | **475** (477) | 12 | Snapshot `2026-11-20` (Model years `2000–2026`, 31 makes) | [`/api/data/gulf-car-prices`](https://gcccardeals.com/api/data/gulf-car-prices) | [QA](https://gcccardeals.com/en-qa/insights/gulf-car-prices) · [AE](https://gcccardeals.com/en-ae/insights/gulf-car-prices) · [SA](https://gcccardeals.com/en-sa/insights/gulf-car-prices) |
| 3 | [`data/gcc-monthly-market-trends.csv`](data/gcc-monthly-market-trends.csv) | **Monthly Used-Car Market Trends Summary** | QA, AE, SA | **12** (14) | 11 | `2026-07` – `2026-10` | [`/api/data/market-trends`](https://gcccardeals.com/api/data/market-trends) | [QA](https://gcccardeals.com/en-qa/insights/market-report) · [AE](https://gcccardeals.com/en-ae/insights/market-report) · [SA](https://gcccardeals.com/en-sa/insights/market-report) |
| 4 | [`data/gcc-sales-velocity-qa.csv`](data/gcc-sales-velocity-qa.csv) | **Qatar Sales Velocity & Days to Sell** (estimate) | QA (QAR) | **362** (364) | 12 | Computed `2026-12-20` | [`/api/data/sales-velocity?market=qa`](https://gcccardeals.com/api/data/sales-velocity?market=qa) | [Qatar Best-Selling Cars](https://gcccardeals.com/en-qa/insights/best-selling-cars) |
| 5 | [`data/gcc-sales-velocity-ae.csv`](data/gcc-sales-velocity-ae.csv) | **UAE Sales Velocity & Days to Sell** (estimate) | AE (AED) | **400** (402) | 12 | Computed `2026-12-19` | [`/api/data/sales-velocity?market=ae`](https://gcccardeals.com/api/data/sales-velocity?market=ae) | [UAE Best-Selling Cars](https://gcccardeals.com/en-ae/insights/best-selling-cars) |
| 6 | [`data/gcc-sales-velocity-sa.csv`](data/gcc-sales-velocity-sa.csv) | **Saudi Arabia Sales Velocity & Days to Sell** (estimate) | SA (SAR) | **201** (203) | 12 | Computed `2026-12-20` | [`/api/data/sales-velocity?market=sa`](https://gcccardeals.com/api/data/sales-velocity?market=sa) | [Saudi Best-Selling Cars](https://gcccardeals.com/en-sa/insights/best-selling-cars) |
| 7 | [`openapi.json`](openapi.json) | **B2B Valuation & Market Data API Spec** | QA, AE, SA | 5 endpoints | OpenAPI 3.1.0 | API `v1.0.0` (65.2 KB) | [`/openapi.json`](https://gcccardeals.com/openapi.json) | [Data API Portal](https://dealers.gcccardeals.com/en/data-api) |
| 8 | [`data/gcc-overpricing-index.csv`](data/gcc-overpricing-index.csv) ([2026-12 JSON](data/gcc-overpricing-index-2026-12.json)) | **2026 GCC Used Car Fair-Price & Overpricing Index** (CC BY 4.0 · DOI [`10.5281/zenodo.25419762`](https://doi.org/10.5281/zenodo.25419762)) | AE (AED), SA (SAR), QA (QAR) | **69** rows (`97,621` ads) | 11 | Snapshot `2026-12-19` (`17` Gulf marketplaces) | [`/api/data/overpricing-index`](https://gcccardeals.com/api/data/overpricing-index) | [UAE](https://gcccardeals.com/en-ae/insights/overpricing-index) · [SA](https://gcccardeals.com/en-sa/insights/overpricing-index) · [QA](https://gcccardeals.com/en-qa/insights/overpricing-index) |
| 9 | [`data/gcc-3-year-depreciation.csv`](data/gcc-3-year-depreciation.csv) | **Used Cars That Hold Their Value Best: 3-Year Asking-Price Drop by Model (2025 vs 2022), edition 2** (CC BY 4.0 · DOI [`10.5281/zenodo.25419764`](https://doi.org/10.5281/zenodo.25419764)) | SA (SAR), AE (AED), QA (QAR) | **92** rows (`6,835` cars) | 16 | Snapshot `2026-12-22` (SA 43, AE 38, QA 11 models) | [`/api/data/gcc-3-year-depreciation`](https://gcccardeals.com/api/data/gcc-3-year-depreciation) | [SA](https://gcccardeals.com/en-sa/insights/gcc-3-year-depreciation) · [AE](https://gcccardeals.com/en-ae/insights/gcc-3-year-depreciation) · [QA](https://gcccardeals.com/en-qa/insights/gcc-3-year-depreciation) |

---

## Latest Snapshot Highlights (`2026-12-20`)

- **Used-Car Price Index (November 2026 vs. July 2026 = 100.00):**
  - **Qatar (`QA`):** `99.94` (`-0.58%` MoM, 95% CI `[-1.09%, -0.02%]`, `2,448` matched cohorts)
  - **UAE (`AE`):** `101.20` (`-0.18%` MoM, 95% CI `[-0.46%, +0.08%]`, `7,436` matched cohorts)
  - **Saudi Arabia (`SA`):** `100.53` (`0.00%` MoM, 95% CI `[-0.40%, +0.44%]`, `3,416` matched cohorts)
- **Active Listings Monitored (October 2026 monthly reports):** `35,550` in Qatar, `92,137` in the UAE, and `136,842` in Saudi Arabia (Toyota leads supply share in all three markets: `23.0%` QA, `16.8%` AE, `18.7%` SA).
- **Cross-Market USD Price Study (`2026-11-20`, `475` matched make-model-year cohorts):** UAE is cheapest in `255` cohorts (`53.7%`), Qatar in `162` (`34.1%`), and Saudi Arabia in `58` (`12.2%`).

---

## Column Schemas

### 1. `data/gcc-used-car-price-index.csv`
| Column | Type | Description |
|---|---|---|
| `market` | `string` | Market code (`QA`, `AE`, `SA`) |
| `month` | `YYYY-MM` | Observation month |
| `index_level` | `number` | Headline like-for-like asking-price index (`2026-07` = `100.00`) |
| `change_pct` | `number` | Month-over-month % change (blank in base month `2026-07`) |
| `change_low_pct` | `number` | Lower bound of 95% bootstrap confidence interval for MoM % change |
| `change_high_pct` | `number` | Upper bound of 95% bootstrap confidence interval for MoM % change |
| `same_year_change_pct` | `number` | Same-model-year matched cohort MoM % change |
| `new_cars` | `integer` | Newly observed listings in matched cohorts during current month |
| `prev_new_cars` | `integer` | Newly observed listings in matched cohorts during prior month |
| `cohorts` | `integer` | Matched make-model-year cohorts |
| `method` | `string` | Index methodology identifier (`new-listings-v2`) |
| `computed_at` | `ISO-8601` | UTC timestamp when observation was computed |

### 2. `data/gcc-cross-market-car-prices.csv`
| Column | Type | Description |
|---|---|---|
| `Make`, `Model`, `Model Year` | `string`, `string`, `integer` | Canonical make, model, and model year (`2000–2026`) |
| `Qatar Asking Price (USD)` | `number` | Qatar median asking price converted to USD at the official QAR peg |
| `UAE Asking Price (USD)` | `number` | UAE median asking price converted to USD at the official AED peg |
| `Saudi Arabia Asking Price (USD)` | `number` | Saudi Arabia median asking price converted to USD at the official SAR peg |
| `Cheapest Market` | `string` | Lowest-priced market (`Qatar`, `UAE`, or `Saudi Arabia`) |
| `Cross-Market Spread (%)` | `number` | Percentage spread between highest and lowest market median |
| `Asking-Price Gap (USD)` | `number` | Gross USD asking-price difference between highest and lowest market |
| `Min Sample Listings` | `integer` | Minimum listing sample size across the three markets |
| `Tie` | `boolean` | Indicates whether the leading markets fall within the tie threshold |
| `Snapshot Date` | `YYYY-MM-DD` | UTC snapshot date |

### 3. `data/gcc-monthly-market-trends.csv`
| Column | Type | Description |
|---|---|---|
| `Market`, `Report Month` | `string`, `YYYY-MM` | Market (`QA`, `AE`, `SA`) and report month |
| `MoM Price Movement (%)` | `number` | Monthly asking-price index movement (%) |
| `Active Listings Monitored` | `integer` | Active used-car listings monitored in the market |
| `Matched Cohort Count` | `integer` | Matched cohorts contributing to monthly statistics |
| `Top Make`, `Top Make Supply Share (%)` | `string`, `number` | Largest make by listing count and its share (%) |
| `Median Days on Market` | `number` | Median days on market when published (nullable) |
| `Generated At`, `Revised On` | `YYYY-MM-DD` | Report generation date and methodology revision date (if revised) |
| `Price Index Level (Jul 2026 = 100)` | `number` | Headline Used-Car Price Index level |

### 4. `data/gcc-sales-velocity-{qa,ae,sa}.csv`
| Column | Type | Description |
|---|---|---|
| `Market`, `Currency` | `string`, `string` | Market (`QA`/`AE`/`SA`) and local currency (`QAR`/`AED`/`SAR`) |
| `Make`, `Model` | `string`, `string` | Canonical vehicle make and model |
| `Confirmed or Likely Sold (30 Days)` | `integer` | Estimated confirmed-or-likely-sold removals in last 30 days |
| `Confirmed or Likely Sold (90 Days)` | `integer` | Estimated confirmed-or-likely-sold removals in last 90 days |
| `Median Days to Sell` | `number` | Median days from first observation to sold/likely-sold removal |
| `Exit Asking Price P25`, `Exit Asking Price P75` | `number` | 25th and 75th percentile final asking price in local currency |
| `Demand Tier` | `string` | Relative demand bucket (`high`, `medium`, `low`) |
| `Sale Classification` | `string` | Explicit label: `confirmed or likely sold (estimate)` |
| `Computed At` | `ISO-8601` | UTC computation timestamp |

---

## Quick Start (Live `CORS=*` Endpoints)

### Python (`pandas`)

```python
import pandas as pd

# Read live CSVs directly from GCC Car Deals (CORS=* enabled; comment="#" skips the closing source line)
price_index = pd.read_csv("https://gcccardeals.com/api/data/price-index", comment="#")
cross_market = pd.read_csv("https://gcccardeals.com/api/data/gulf-car-prices", comment="#")
trends = pd.read_csv("https://gcccardeals.com/api/data/market-trends", comment="#")
velocity_ae = pd.read_csv("https://gcccardeals.com/api/data/sales-velocity?market=ae", comment="#")

print(price_index.pivot(index="month", columns="market", values="index_level"))
print(cross_market.nlargest(5, "Asking-Price Gap (USD)")[["Make", "Model", "Model Year", "Asking-Price Gap (USD)", "Cheapest Market"]])
```

### Python (Zero-Dependency Starter Script)

Run the bundled analysis script against the repository's `data/` folder or live endpoints:

```bash
python examples/analyze_gcc_prices.py
python examples/analyze_gcc_prices.py --live
```

### R

```r
# Base R (comment.char = "#" skips the closing attribution line)
price_index <- read.csv(
  "https://gcccardeals.com/api/data/price-index",
  comment.char = "#",
  check.names = FALSE
)
cross_market <- read.csv(
  "https://gcccardeals.com/api/data/gulf-car-prices",
  comment.char = "#",
  check.names = FALSE
)
velocity_qa <- read.csv(
  "https://gcccardeals.com/api/data/sales-velocity?market=qa",
  comment.char = "#",
  check.names = FALSE
)

head(price_index)
table(cross_market$`Cheapest Market`)
```

### `curl`

```bash
# Download the live GCC Used-Car Price Index CSV
curl -fsSL https://gcccardeals.com/api/data/price-index -o gcc-used-car-price-index.csv

# Verify CORS=* header and fetch Saudi Arabia sales velocity
curl -sI "https://gcccardeals.com/api/data/sales-velocity?market=sa" | grep -i access-control-allow-origin
curl -fsSL "https://gcccardeals.com/api/data/sales-velocity?market=sa" | head -n 6

# Inspect the B2B Data API OpenAPI 3.1.0 specification
curl -fsSL https://gcccardeals.com/openapi.json | jq '.info.title, (.paths | keys)'
```

- **2026 GCC Fair-Price & Overpricing Index (`2026-12-19`, `97,621` multi-site used ads across `17` Gulf marketplaces):** `26.9%` ask `≥10%` above cohort median (Dubai `29.8%`, Riyadh `25.4%`, Doha `25.2%`); same-car cross-marketplace spread reaches `15.9%` (`AED 13,500`) in the UAE, `11.6%` (`QAR 9,100`) in Qatar, and `10.0%` (`SAR 8,000`) in Saudi Arabia. Full interactive report & reproducible SQL: [gcccardeals.com/en-ae/insights/overpricing-index](https://gcccardeals.com/en-ae/insights/overpricing-index).
- **Used cars that hold their value best (`2026-12-22`, `6,835` cars, `92` model rankings):** how much less a 2022 car asks than a 2025 car of the same model. The middle model asks `27%` less in Saudi Arabia, `34%` in the UAE and `33%` in Qatar. Smallest drops: Hyundai Elantra (`12%`) in Saudi Arabia, Toyota Fortuner and Nissan Xterra (`19%`) in the UAE, Lexus LX 600 (`20%`) in Qatar. Edition 2 replaces the first edition of 19 December 2026 (kept as [CSV](data/gcc-3-year-depreciation-2026-12.csv) and [JSON](data/gcc-3-year-depreciation-2026-12.json)), which compared whole model years without matching trims and covered 12 models. Full ranking and method: [gcccardeals.com/en-sa/insights/gcc-3-year-depreciation](https://gcccardeals.com/en-sa/insights/gcc-3-year-depreciation).

---

## Canonical Links & Developer Tools

- **2026 Fair-Price & Overpricing Index:** [UAE](https://gcccardeals.com/en-ae/insights/overpricing-index) · [Saudi Arabia](https://gcccardeals.com/en-sa/insights/overpricing-index) · [Qatar](https://gcccardeals.com/en-qa/insights/overpricing-index)
- **Used Cars That Hold Their Value Best (3-year price drop by model):** [Saudi Arabia](https://gcccardeals.com/en-sa/insights/gcc-3-year-depreciation) · [UAE](https://gcccardeals.com/en-ae/insights/gcc-3-year-depreciation) · [Qatar](https://gcccardeals.com/en-qa/insights/gcc-3-year-depreciation)
- **Used-Car Price Index:** [Qatar](https://gcccardeals.com/en-qa/insights/price-index) · [UAE](https://gcccardeals.com/en-ae/insights/price-index) · [Saudi Arabia](https://gcccardeals.com/en-sa/insights/price-index)
- **Gulf Cross-Market Car Price Study (USD):** [Qatar](https://gcccardeals.com/en-qa/insights/gulf-car-prices) · [UAE](https://gcccardeals.com/en-ae/insights/gulf-car-prices) · [Saudi Arabia](https://gcccardeals.com/en-sa/insights/gulf-car-prices)
- **Monthly Used-Car Market Reports:** [Qatar](https://gcccardeals.com/en-qa/insights/market-report) · [UAE](https://gcccardeals.com/en-ae/insights/market-report) · [Saudi Arabia](https://gcccardeals.com/en-sa/insights/market-report)
- **Estimated Sales Velocity & Best-Selling Cars:** [Qatar](https://gcccardeals.com/en-qa/insights/best-selling-cars) · [UAE](https://gcccardeals.com/en-ae/insights/best-selling-cars) · [Saudi Arabia](https://gcccardeals.com/en-sa/insights/best-selling-cars)
- **B2B Valuation & Market Price Data API (keyed):** [dealers.gcccardeals.com/en/data-api](https://dealers.gcccardeals.com/en/data-api) · [OpenAPI 3.1.0 Specification](https://gcccardeals.com/openapi.json)
- **Read-Only MCP Endpoint (AI Agents):** `https://gcccardeals.com/api/mcp`
- **Permanent Archival Mirrors (CC BY 4.0):**
  - Zenodo DOI — 2026 GCC Fair-Price & Overpricing Index: [10.5281/zenodo.25419762](https://doi.org/10.5281/zenodo.25419762) ([Record 25419763](https://zenodo.org/records/25419763))
  - Zenodo DOI — Used Cars That Hold Their Value Best (3-year price drop by model): [10.5281/zenodo.25419764](https://doi.org/10.5281/zenodo.25419764), always the newest edition ([edition 2, 2026-12-22](https://zenodo.org/records/25525866); the [first edition, 2026-12-19](https://zenodo.org/records/25419765) mixed trims and is replaced by it)
  - Zenodo DOI — Gulf Car Price Gap (USD): [10.5281/zenodo.25073467](https://doi.org/10.5281/zenodo.25073467)
  - Hugging Face Datasets: [gcccardeals/gulf-car-price-gap](https://huggingface.co/datasets/gcccardeals/gulf-car-price-gap) ([Organization](https://huggingface.co/gcccardeals))

---

## Automated Weekly Refresh & Packaging

- **GitHub Actions (`.github/workflows/refresh-data.yml`):** Runs weekly every Monday at `06:00 UTC` (`cron: '0 6 * * 1'`) and on manual `workflow_dispatch`. It runs [`scripts/refresh-data.mjs`](scripts/refresh-data.mjs) to fetch all 9 live endpoints, verify HTTP `200`, `CORS=*`, minimum row counts, and pairwise-distinct QA/AE/SA market files, smoke-test [`examples/analyze_gcc_prices.py`](examples/analyze_gcc_prices.py), regenerate [`datapackage.json`](datapackage.json), and commit updates automatically whenever source data changes.
- **Frictionless Data Package:** Validated manifest at [`datapackage.json`](datapackage.json) with SHA-256 checksums, byte sizes, row counts, CSV dialects, and column schemas.
- **Kaggle Ready:** [`dataset-metadata.json`](dataset-metadata.json) is preconfigured for one-command upload via `kaggle datasets create -p .`.

---

## License & Citation

This open-data repository and its headline datasets (Used-Car Price Index, Cross-Market Car Price Study, and Monthly Market Trends) are released under **[Creative Commons Attribution 4.0 International (CC BY 4.0)](LICENSE)**. Sales velocity CSVs carry GCC Car Deals attribution requirements as noted in each file's closing `# Source:` line.

Machine-readable citation metadata is provided in [`CITATION.cff`](CITATION.cff) (use GitHub's **"Cite this repository"** button).

- **APA:**
  GCC Car Deals. (2026). *GCC Used-Car Price Index & Cross-Market Automotive Dataset (Qatar, UAE, Saudi Arabia)* [Data set]. https://gcccardeals.com/en-qa/insights/price-index

- **BibTeX:**
```bibtex
@dataset{gcccardeals_open_data_2026,
  author       = {{GCC Car Deals}},
  title        = {GCC Used-Car Price Index \& Cross-Market Automotive Dataset (Qatar, UAE, Saudi Arabia)},
  year         = {2026},
  version      = {2026.12},
  publisher    = {GCC Car Deals},
  url          = {https://gcccardeals.com/en-qa/insights/price-index},
  note         = {CC BY 4.0; repository https://github.com/ammanabbasi/gcc-car-prices-open-data}
}
```
