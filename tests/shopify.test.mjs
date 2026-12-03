import assert from "node:assert/strict";
import test from "node:test";
import {
  buildStoreSummary,
  fetchStoreProducts,
  normalizeProduct,
  parseStoreTarget,
} from "../src/shopify.js";

test("parseStoreTarget handles bare domains, HTTPS URLs, and collection paths", () => {
  assert.deepEqual(parseStoreTarget("allbirds.com"), {
    origin: "https://allbirds.com",
    storeDomain: "allbirds.com",
    collectionHandle: "",
  });
  assert.deepEqual(parseStoreTarget("https://www.colourpop.com/collections/lips?sort=best"), {
    origin: "https://www.colourpop.com",
    storeDomain: "colourpop.com",
    collectionHandle: "lips",
  });
  assert.equal(parseStoreTarget("invalid"), null);
});

test("normalizeProduct calculates price bounds, discountPct, and SKU stock metrics", () => {
  const norm = normalizeProduct(
    {
      id: 901,
      title: "Wool Runner",
      handle: "wool-runner",
      vendor: "Allbirds",
      product_type: "Shoes",
      tags: "sneakers, sustainable",
      variants: [
        { id: 1, price: "98.00", compare_at_price: "140.00", available: true, sku: "WR-10" },
        { id: 2, price: "110.00", compare_at_price: null, available: false, sku: "WR-11" },
      ],
      images: [{ src: "https://cdn.shopify.com/wr.jpg" }],
    },
    { origin: "https://allbirds.com", storeDomain: "allbirds.com" }
  );

  assert.equal(norm.minPrice, 98);
  assert.equal(norm.maxPrice, 110);
  assert.equal(norm.compareAtPrice, 140);
  assert.equal(norm.discountPct, 30);
  assert.equal(norm.onSale, true);
  assert.equal(norm.available, true);
  assert.equal(norm.inStockVariants, 1);
  assert.equal(norm.outOfStockVariants, 1);
  assert.equal(norm.inStockRatePct, 50);
  assert.deepEqual(norm.skus, ["WR-10", "WR-11"]);
  assert.equal(norm.productUrl, "https://allbirds.com/products/wool-runner");
});

test("fetchStoreProducts supports pagination, filters, flattenVariants, and graceful 403 handling", async () => {
  const mockFetch = async (url) => {
    const s = String(url);
    if (s.includes("blocked.example.com")) {
      return new Response("Forbidden", { status: 403 });
    }
    if (s.includes("shop.example.com")) {
      return new Response(
        JSON.stringify({
          products: [
            {
              id: 10,
              title: "Pro Jacket",
              handle: "pro-jacket",
              vendor: "Gymshark",
              product_type: "Outerwear",
              tags: ["winter", "sale"],
              variants: [
                { id: 101, title: "S", price: "60.00", compare_at_price: "80.00", available: true, sku: "PJ-S" },
                { id: 102, title: "M", price: "60.00", compare_at_price: "80.00", available: false, sku: "PJ-M" },
              ],
            },
            {
              id: 11,
              title: "Cotton Tee",
              handle: "cotton-tee",
              vendor: "BasicCo",
              product_type: "Tops",
              tags: [],
              variants: [
                { id: 111, title: "L", price: "25.00", compare_at_price: null, available: false, sku: "CT-L" },
              ],
            },
          ],
        }),
        { status: 200 }
      );
    }
    return new Response("{}", { status: 404 });
  };

  const saleRes = await fetchStoreProducts({
    target: "https://shop.example.com",
    onSaleOnly: true,
    inStockOnly: true,
    keywords: ["jacket"],
    fetchImpl: mockFetch,
  });
  assert.equal(saleRes.ok, true);
  assert.equal(saleRes.products.length, 1);
  assert.equal(saleRes.products[0].discountPct, 25);

  const flatRes = await fetchStoreProducts({
    target: "https://shop.example.com",
    flattenVariants: true,
    inStockOnly: true,
    fetchImpl: mockFetch,
  });
  assert.equal(flatRes.products.length, 1);
  assert.equal(flatRes.products[0].variantId, "101");
  assert.equal(flatRes.products[0].sku, "PJ-S");

  const blockedRes = await fetchStoreProducts({ target: "blocked.example.com", fetchImpl: mockFetch });
  assert.equal(blockedRes.ok, false);
  assert.equal(blockedRes.status, 403);
  assert.equal(blockedRes.products.length, 0);

  const summary = buildStoreSummary([saleRes, blockedRes]);
  assert.equal(summary.totalExported, 1);
  assert.equal(summary.onSalePct, 100);
  assert.equal(summary.inStockPct, 100);
  assert.equal(summary.avgMinPrice, 60);
});
