import { describe, expect, it } from "vitest";

import { filterAndSortProducts } from "@/lib/catalog";
import { products } from "@/lib/store-data";

describe("store catalog filters", () => {
  it("searches product brands", () => {
    expect(filterAndSortProducts(products, { query: "prestige" }).map((product) => product.id)).toEqual([
      "pressure-cooker-01",
    ]);
  });

  it("filters by category and availability", () => {
    expect(filterAndSortProducts(products, { category: "gas-stoves" }).map((product) => product.id)).toEqual([
      "gas-stove-01",
    ]);
    expect(filterAndSortProducts(products, { availability: "limited" }).map((product) => product.id)).toEqual([
      "dinner-set-01",
      "mixer-01",
    ]);
  });

  it("filters by maximum price and sorts low to high", () => {
    expect(filterAndSortProducts(products, { maxPrice: 1000 }).map((product) => product.id)).toEqual([
      "accessories-01",
    ]);
    expect(filterAndSortProducts(products, { sort: "price-asc" })[0]?.id).toBe("accessories-01");
  });
});