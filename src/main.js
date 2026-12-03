import { Actor } from "apify";
import { buildStoreSummary, fetchStoreProducts } from "./shopify.js";

await Actor.init();

try {
  const rawInput = (await Actor.getInput()) || {};
  const storeUrls =
    Array.isArray(rawInput.storeUrls) && rawInput.storeUrls.length > 0
      ? rawInput.storeUrls
      : ["https://allbirds.com", "https://gymshark.com"];
  const keywords = Array.isArray(rawInput.keywords) ? rawInput.keywords : [];
  const vendors = Array.isArray(rawInput.vendors) ? rawInput.vendors : [];
  const productTypes = Array.isArray(rawInput.productTypes) ? rawInput.productTypes : [];
  const inStockOnly = Boolean(rawInput.inStockOnly);
  const onSaleOnly = Boolean(rawInput.onSaleOnly);
  const minPrice = rawInput.minPrice ?? null;
  const maxPrice = rawInput.maxPrice ?? null;
  const maxProductsPerStore = Number(rawInput.maxProductsPerStore ?? 50);
  const flattenVariants = Boolean(rawInput.flattenVariants);

  const storeResults = [];
  let totalExported = 0;

  for (const target of storeUrls) {
    const result = await fetchStoreProducts({
      target,
      keywords,
      vendors,
      productTypes,
      inStockOnly,
      onSaleOnly,
      minPrice,
      maxPrice,
      maxProductsPerStore,
      flattenVariants,
    });

    if (result.products.length > 0) {
      await Actor.pushData(result.products);
      if (typeof Actor.charge === "function") {
        await Actor.charge({ eventName: "product-scraped", count: result.products.length }).catch(() => {});
      }
      totalExported += result.products.length;
    }

    storeResults.push(result);
  }

  await Actor.setValue("SUMMARY", {
    generatedAt: new Date().toISOString(),
    ...buildStoreSummary(storeResults),
  });

  console.log(
    `[apify-shopify-products-intel] Done: ${totalExported} records pushed across ${storeResults.length} Shopify store(s).`
  );
} finally {
  await Actor.exit();
}
