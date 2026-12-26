export function orderTotal(order) {
  if (Array.isArray(order?.items) && order.items.length) {
    return order.items.reduce((sum, item) => {
      const price = Number(item.price);
      const quantity = Number(item.quantity);
      return sum + (Number.isFinite(price) && Number.isFinite(quantity) ? price * quantity : 0);
    }, 0);
  }
  const stored = Number(order?.total);
  return Number.isFinite(stored) ? stored : 0;
}

export function formatDin(value) {
  return Number(value || 0).toLocaleString("sr-RS") + " din";
}
