export function formatPrice(price: number): string {
  return `Rs. ${price.toFixed(2)}`;
}

export function formatPriceCompact(price: number): string {
  return price.toFixed(2);
}

export function formatChange(change: number): string {
  const sign = change > 0 ? '+' : '';
  return `${sign}${change.toFixed(2)}`;
}

export function formatPercent(percent: number): string {
  const sign = percent > 0 ? '+' : '';
  return `${sign}${percent.toFixed(2)}%`;
}

export function formatUnit(unit: 'litre' | 'kg'): string {
  return unit === 'kg' ? 'per kg' : 'per litre';
}
