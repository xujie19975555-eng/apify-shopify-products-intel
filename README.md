# Shopify Products, Pricing & Stock Monitor

> **Run in the cloud (no setup):** [Try free on Apify Store](https://apify.com/reccen/apify-shopify-products-intel) — Apify's free `$5/month` tier covers ~2,400+ Shopify product records/month with zero proxy cost.

Extract **live Shopify product catalogs, price bands, compare-at discounts, SKU inventory availability, and variant data** directly from public `/products.json` and `/collections/<handle>/products.json` endpoints—**zero browser overhead, zero residential proxies, zero CAPTCHAs**.

Built for e-commerce price intelligence, DTC competitor monitoring, dropshipping research, SKU restock alerts, and AI shopping agents.

---

## Why Use This Actor?

- **Zero Proxy & Sub-3-Second Runs:** Fetches structured JSON directly from Shopify storefronts without launching Chromium (`~$0.001` compute per run).
- **Real-Time Pricing & Discount Math:** Computes `minPrice`, `maxPrice`, `compareAtPrice`, `discountPct`, and `onSale` automatically across all variants.
- **Variant-Level Stock Intelligence:** Tracks `totalVariants`, `inStockVariants`, `outOfStockVariants`, and `inStockRatePct`, or set `flattenVariants: true` for one row per SKU.
- **Collection & Filter Support + `SUMMARY`:** Filter by keywords, vendors, product types, price bounds, `inStockOnly`, or `onSaleOnly`, plus an aggregated Key-Value `SUMMARY` JSON report.

## Use Cases

- **Competitor Price & Promotion Monitoring:** Track DTC markdowns (`onSaleOnly: true`, `discountPct`) and catalog launches across competing Shopify stores.
- **Inventory & Restock Tracking:** Detect low-stock or sold-out SKUs (`inStockRatePct`) to spot winning products or restock opportunities.
- **Product & Niche Catalog Research:** Extract product tags, vendors, categories, and pricing tiers across entire collections (`/collections/best-sellers`).
- **AI Shopping & Merchandising Agents:** Stream clean product feeds into RAG pipelines, Apify MCP, n8n, Make, or Google Sheets.

## Input Configuration

| Field | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `storeUrls` | `string[]` | `["https://allbirds.com", "https://gymshark.com"]` | Store domains, full URLs, or `/collections/<handle>` URLs. |
| `keywords` | `string[]` | `[]` | Match keywords against title, vendor, `productType`, or tags. |
| `vendors` | `string[]` | `[]` | Case-insensitive substring filter for vendor/brand names. |
| `productTypes` | `string[]` | `[]` | Case-insensitive substring filter for Shopify `product_type`. |
| `inStockOnly` | `boolean` | `false` | Skip products where all variants are out of stock. |
| `onSaleOnly` | `boolean` | `false` | Export only discounted products (`compare_at_price > price`). |
| `minPrice` | `number` | `null` | Optional minimum product price filter. |
| `maxPrice` | `number` | `null` | Optional maximum product price filter. |
| `maxProductsPerStore` | `integer` | `50` | Maximum records exported per store URL (`1–1000`). |
| `flattenVariants` | `boolean` | `false` | Export one row per SKU variant instead of one row per product. |

### Example Input

```json
{
  "storeUrls": [
    "https://allbirds.com",
    "https://gymshark.com"
  ],
  "inStockOnly": false,
  "onSaleOnly": false,
  "maxProductsPerStore": 50,
  "flattenVariants": false
}
```

## Output Format

Each dataset record contains normalized pricing, discount, inventory, and URL fields, while Key-Value Store key `SUMMARY` holds store-level totals.

### Example Dataset Record

```json
{
  "productId": "7841290125390",
  "storeDomain": "allbirds.com",
  "handle": "mens-wool-runners",
  "title": "Men's Wool Runners",
  "vendor": "Allbirds",
  "productType": "Shoes",
  "minPrice": 98,
  "maxPrice": 110,
  "compareAtPrice": 110,
  "discountPct": 10.9,
  "onSale": true,
  "available": true,
  "totalVariants": 12,
  "inStockVariants": 10,
  "outOfStockVariants": 2,
  "inStockRatePct": 83.3,
  "skus": ["WR3MBLK090", "WR3MBLK100"],
  "tags": ["wool", "running", "bestseller"],
  "imageUrl": "https://cdn.shopify.com/s/files/...",
  "productUrl": "https://allbirds.com/products/mens-wool-runners",
  "publishedAt": "2026-09-10T12:00:00-07:00",
  "updatedAt": "2026-12-01T09:15:00-08:00"
}
```

## Pricing

This Actor uses **Pay-Per-Event (PPE)** pricing with zero proxy surcharges:

| Event | Base Price | Discounted (Up to Gold) | Description |
| :--- | :--- | :--- | :--- |
| `actor-start` | `$0.01` / run | Store discounts apply | Charged once per Actor run start. |
| `product-scraped` | `$0.002` / record (`$2.00` / 1k) | Down to `$1.40` / 1k | Charged per product (or flattened variant) pushed. |

*Example: Monitoring `100` products across two competitor Shopify stores costs `$0.21` at base rates (or less with Apify Store tier discounts).*

## Integrations & Automation

Connect directly via the **Apify REST API**, **Apify MCP Server**, **n8n**, **Make**, **Zapier**, or export clean **JSON, CSV, and Excel** datasets.

## FAQ & Limitations

- **Does this work on every Shopify site?** It works on public Shopify storefronts with standard `/products.json` and `/collections/<handle>/products.json` endpoints enabled (the vast majority of DTC Shopify stores).
- **Can I get per-size / per-color SKU rows?** Yes—set `"flattenVariants": true` to emit one dataset row per individual variant with `variantId`, `sku`, `variantTitle`, and stock availability.
- **Are collection URLs supported?** Yes—pass URLs such as `https://colourpop.com/collections/lips` to target a specific collection directly.

## More Zero-Proxy B2B Data Actors

- [App Store Reviews & Pain-Point Scraper](https://apify.com/reccen/apify-appstore-painpoint-intel) — 1-3★ iOS complaints, churn signals & competitor switches
- [ATS Jobs & Hiring Intent API (Greenhouse, Lever & Ashby)](https://apify.com/reccen/apify-ats-jobs-intel) — Open roles, salary bands, tech stack & hiring velocity
- [Shopify Products, Pricing & Stock Monitor](https://apify.com/reccen/apify-shopify-products-intel) — Live `/products.json` prices, discounts & SKU inventory rates
- [Y Combinator Startups & B2B Leads Scraper](https://apify.com/reccen/apify-yc-startups-intel) — 6,400+ YC companies (through 2026 batches), lead scoring & email/ATS enrichment
