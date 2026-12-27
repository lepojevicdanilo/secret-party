export function isBottleStock(item) {
  return Number(item?.bottleMl) > 0 && Number(item?.servingMl) > 0;
}

export function availableServings(item) {
  if (item?.quantity === null || item?.quantity === undefined || !Number.isFinite(Number(item.quantity))) return null;
  const quantity = Math.max(0, Number(item.quantity));
  return isBottleStock(item)
    ? Math.floor(quantity * Number(item.bottleMl) / Number(item.servingMl) + 1e-8)
    : Math.floor(quantity + 1e-8);
}

export function stockDeduction(item, servings) {
  return isBottleStock(item)
    ? Number(servings) * Number(item.servingMl) / Number(item.bottleMl)
    : Number(servings);
}

export function stockThreshold(item) {
  const value = Number(item?.lowStockThreshold);
  return item?.lowStockThreshold !== undefined && item?.lowStockThreshold !== "" && Number.isFinite(value) && value >= 0 ? value : 5;
}
