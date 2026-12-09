export function formatPrice(price: number): string {
  return `Rs. ${price.toFixed(2)}`;
}

export function formatUnit(unit: 'litre' | 'kg'): string {
  return unit === 'kg' ? 'per kg' : 'per litre';
}
