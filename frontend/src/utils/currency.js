const INR_PER_USD = 83;

export function formatPrice(amount, currency = 'INR') {
  const num = Number(amount || 0);
  if (currency === 'USD') {
    return `$${(num / INR_PER_USD).toFixed(2)}`;
  }
  return `₹${num.toFixed(2)}`;
}
