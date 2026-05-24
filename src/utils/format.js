export function priceLabel(price) {
  return Number(price) === 0 ? 'Free' : `$${Number(price).toFixed(0)}`;
}

export function normalizeText(value) {
  return String(value).trim().toLowerCase();
}
