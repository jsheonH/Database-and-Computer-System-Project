// Formats number using "LocaleString"
export function formatNumber(value, options = {}) {
  if (value === null || value === undefined) return "—";
  const num = Number(value);
  if (Number.isNaN(num)) return "—";
  return num.toLocaleString(undefined, options);
}

// Formats number as currency
export function formatCurrency(value, options = {}) {
  if (value === null || value === undefined) return "—";
  const num = Number(value);
  if (Number.isNaN(num)) return "—";
  const defaultOptions = { minimumFractionDigits: 0, ...options };
  return `$${num.toLocaleString(undefined, defaultOptions)}`;
}

