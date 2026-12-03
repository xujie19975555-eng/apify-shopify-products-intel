# Shopify Products, Pricing & Stock Monitor

Extract **live Shopify product catalogs, price ranges, compare-at discounts, SKU inventory availability, and variant data** directly from public `/products.json` and `/collections/<handle>/products.json` feeds—**zero browser overhead, zero residential proxies required**.

Built for e-commerce price intelligence, dropshipping product research, catalog monitoring, and AI shopping agents.

## Key Capabilities
- **Flexible Store Input:** Pass bare domains (`allbirds.com`), full storefront URLs (`https://gymshark.com`), or targeted collection URLs (`https://colourpop.com/collections/lips`).
- **Pricing & Sale Analytics:** Automatically calculates `minPrice`, `maxPrice`, `compareAtPrice`, `discountPct`, and `onSale` across all variants.
- **Inventory Tracking:** Computes `totalVariants`, `inStockVariants`, `outOfStockVariants`, `inStockRatePct`, and `available` per product (or set `flattenVariants: true` for one row per SKU).
- **Rich Filtering & `SUMMARY`:** Filter server-side by `keywords`, `vendors`, `productTypes`, `inStockOnly`, `onSaleOnly`, and `minPrice`/`maxPrice`, plus an aggregated Key-Value `SUMMARY` JSON report.
