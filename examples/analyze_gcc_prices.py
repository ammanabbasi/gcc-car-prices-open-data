#!/usr/bin/env python3
"""Starter analysis script for GCC Car Deals Open Automotive Datasets.

Uses only the Python 3 standard library (no third-party packages required).
Reads local CSVs from `data/` and `openapi.json` by default, or fetches the
live CORS=* endpoints directly from https://gcccardeals.com with `--live`.

Examples:
    python examples/analyze_gcc_prices.py
    python examples/analyze_gcc_prices.py --live
"""

from __future__ import annotations

import argparse
import csv
import io
import json
import statistics
import urllib.request
from collections import Counter
from pathlib import Path

BASE_URL = "https://gcccardeals.com"
REPO_ROOT = Path(__file__).resolve().parent.parent

LIVE_ENDPOINTS = {
    "price_index": f"{BASE_URL}/api/data/price-index",
    "cross_market": f"{BASE_URL}/api/data/gulf-car-prices",
    "market_trends": f"{BASE_URL}/api/data/market-trends",
    "velocity_qa": f"{BASE_URL}/api/data/sales-velocity?market=qa",
    "velocity_ae": f"{BASE_URL}/api/data/sales-velocity?market=ae",
    "velocity_sa": f"{BASE_URL}/api/data/sales-velocity?market=sa",
    "openapi": f"{BASE_URL}/openapi.json",
}

LOCAL_FILES = {
    "price_index": REPO_ROOT / "data" / "gcc-used-car-price-index.csv",
    "cross_market": REPO_ROOT / "data" / "gcc-cross-market-car-prices.csv",
    "market_trends": REPO_ROOT / "data" / "gcc-monthly-market-trends.csv",
    "velocity_qa": REPO_ROOT / "data" / "gcc-sales-velocity-qa.csv",
    "velocity_ae": REPO_ROOT / "data" / "gcc-sales-velocity-ae.csv",
    "velocity_sa": REPO_ROOT / "data" / "gcc-sales-velocity-sa.csv",
    "openapi": REPO_ROOT / "openapi.json",
}


def load_text(key: str, live: bool) -> str:
    if live:
        req = urllib.request.Request(
            LIVE_ENDPOINTS[key],
            headers={"User-Agent": "gcc-car-prices-open-data-example/1.0"},
        )
        with urllib.request.urlopen(req, timeout=20) as resp:
            if resp.status != 200:
                raise RuntimeError(f"HTTP {resp.status} fetching {LIVE_ENDPOINTS[key]}")
            return resp.read().decode("utf-8-sig")
    path = LOCAL_FILES[key]
    if not path.exists():
        raise FileNotFoundError(f"Missing dataset file: {path}")
    return path.read_text(encoding="utf-8-sig")


def parse_csv(text: str) -> list[dict[str, str]]:
    """Parse CSV while skipping empty lines and the closing `# Source:` comment row."""
    data_lines = [
        line
        for line in text.splitlines()
        if line.strip() and not line.lstrip().startswith("#")
    ]
    rows = list(csv.DictReader(io.StringIO("\n".join(data_lines))))
    if not rows:
        raise ValueError("CSV dataset parsed with 0 data rows.")
    return rows


def to_float(value: str) -> float | None:
    value = value.strip()
    return float(value) if value else None


def to_int(value: str) -> int | None:
    value = value.strip()
    return int(float(value)) if value else None


def summarize_price_index(rows: list[dict[str, str]]) -> None:
    print("\n1. GCC Used-Car Price Index (Base: 2026-07 = 100.00)")
    print("-" * 72)
    by_market: dict[str, list[dict[str, str]]] = {}
    for row in rows:
        by_market.setdefault(row["market"], []).append(row)

    for market in ("QA", "AE", "SA"):
        series = sorted(by_market.get(market, []), key=lambda r: r["month"])
        if not series:
            continue
        latest = series[-1]
        change = to_float(latest["change_pct"])
        low = to_float(latest["change_low_pct"])
        high = to_float(latest["change_high_pct"])
        change_str = f"{change:+.2f}%" if change is not None else "n/a"
        ci_str = f"[{low:+.2f}%, {high:+.2f}%]" if (low is not None and high is not None) else ""
        print(
            f"  {market} | {series[0]['month']}..{latest['month']} ({len(series)} mos) | "
            f"Latest={float(latest['index_level']):6.2f} | MoM={change_str:>7} {ci_str:<18} | "
            f"Cohorts={latest['cohorts']}"
        )


def summarize_market_trends(rows: list[dict[str, str]]) -> None:
    print("\n2. Monthly Market Trends (Latest Snapshot per Market)")
    print("-" * 72)
    by_market: dict[str, list[dict[str, str]]] = {}
    for row in rows:
        by_market.setdefault(row["Market"], []).append(row)

    for market in ("QA", "AE", "SA"):
        series = sorted(by_market.get(market, []), key=lambda r: r["Report Month"])
        if not series:
            continue
        latest = series[-1]
        active = to_int(latest["Active Listings Monitored"]) or 0
        cohorts = to_int(latest["Matched Cohort Count"]) or 0
        print(
            f"  {market} | {latest['Report Month']} | Active Listings={active:>7,} | "
            f"Cohorts={cohorts:>5,} | Top Make={latest['Top Make'].title()} "
            f"({latest['Top Make Supply Share (%)']}%)"
        )


def summarize_cross_market(rows: list[dict[str, str]]) -> None:
    print("\n3. Cross-Market Used-Car Price Study (USD Normalized)")
    print("-" * 72)
    snapshot_date = rows[0]["Snapshot Date"]
    cheapest_counts = Counter(r["Cheapest Market"] for r in rows)
    spreads = [float(r["Cross-Market Spread (%)"]) for r in rows if r["Cross-Market Spread (%)"].strip()]
    gaps = [float(r["Asking-Price Gap (USD)"]) for r in rows if r["Asking-Price Gap (USD)"].strip()]
    years = [int(r["Model Year"]) for r in rows]

    print(
        f"  Snapshot={snapshot_date} | Matched Cohorts={len(rows):,} | "
        f"Model Years={min(years)}-{max(years)} | "
        f"Median Spread={statistics.median(spreads):.1f}% | "
        f"Median Gap=${statistics.median(gaps):,.0f}"
    )
    tally = ", ".join(f"{mkt}: {cnt} ({cnt / len(rows) * 100:.1f}%)" for mkt, cnt in cheapest_counts.most_common())
    print(f"  Cheapest Market Tally: {tally}")

    top_gaps = sorted(rows, key=lambda r: float(r["Asking-Price Gap (USD)"]), reverse=True)[:5]
    print("  Top 5 Widest Cross-Market Asking-Price Gaps (USD):")
    for r in top_gaps:
        print(
            f"    - {r['Model Year']} {r['Make'].title()} {r['Model'].title()}: "
            f"QA=${int(float(r['Qatar Asking Price (USD)'])):,} | "
            f"AE=${int(float(r['UAE Asking Price (USD)'])):,} | "
            f"SA=${int(float(r['Saudi Arabia Asking Price (USD)'])):,} "
            f"(Gap=${int(float(r['Asking-Price Gap (USD)'])):,}, Cheapest={r['Cheapest Market']})"
        )


def summarize_velocity(market_code: str, rows: list[dict[str, str]]) -> None:
    currency = rows[0]["Currency"]
    computed_day = rows[0]["Computed At"][:10]
    days = [float(r["Median Days to Sell"]) for r in rows if r["Median Days to Sell"].strip()]
    med_days = statistics.median(days) if days else 0.0
    print(
        f"\n  [{market_code}] {len(rows)} models | Currency={currency} | "
        f"Computed={computed_day} | Overall Median Days to Sell={med_days:.1f}d"
    )
    top5 = sorted(
        rows,
        key=lambda r: to_int(r["Confirmed or Likely Sold (90 Days)"]) or 0,
        reverse=True,
    )[:5]
    for r in top5:
        sold_90d = to_int(r["Confirmed or Likely Sold (90 Days)"]) or 0
        dts = r["Median Days to Sell"] or "n/a"
        p25 = to_int(r["Exit Asking Price P25"])
        p75 = to_int(r["Exit Asking Price P75"])
        iqr = f"{p25:,}-{p75:,} {currency}" if (p25 is not None and p75 is not None) else "n/a"
        print(
            f"    - {r['Make'].title()} {r['Model'].title():<18} "
            f"Est. Sold 90d={sold_90d:>4,} | Median Days={dts:>5} | Exit Asking IQR={iqr}"
        )


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Analyze GCC Car Deals CC BY 4.0 open automotive pricing datasets."
    )
    parser.add_argument(
        "--live",
        action="store_true",
        help="Fetch datasets directly from https://gcccardeals.com instead of local data/.",
    )
    args = parser.parse_args()

    mode = "LIVE (https://gcccardeals.com)" if args.live else f"LOCAL ({REPO_ROOT / 'data'})"
    print(f"GCC Car Deals Open-Data Summary — Source: {mode}")
    print("Note: Asking prices from public listings; sales velocity figures are inferred estimates.")

    price_index = parse_csv(load_text("price_index", args.live))
    market_trends = parse_csv(load_text("market_trends", args.live))
    cross_market = parse_csv(load_text("cross_market", args.live))
    vel_qa = parse_csv(load_text("velocity_qa", args.live))
    vel_ae = parse_csv(load_text("velocity_ae", args.live))
    vel_sa = parse_csv(load_text("velocity_sa", args.live))
    openapi = json.loads(load_text("openapi", args.live))

    summarize_price_index(price_index)
    summarize_market_trends(market_trends)
    summarize_cross_market(cross_market)

    print("\n4. Estimated Sales Velocity Leaders (Top 5 by 90-Day Confirmed/Likely Sold)")
    print("-" * 72)
    summarize_velocity("QA", vel_qa)
    summarize_velocity("AE", vel_ae)
    summarize_velocity("SA", vel_sa)

    print("\n5. B2B Valuation & Market Data API Specification")
    print("-" * 72)
    paths = list(openapi.get("paths", {}).keys())
    print(
        f"  OpenAPI {openapi.get('openapi')} | {openapi.get('info', {}).get('title')} "
        f"(v{openapi.get('info', {}).get('version')}) | {len(paths)} endpoints: {', '.join(paths)}"
    )


if __name__ == "__main__":
    main()
