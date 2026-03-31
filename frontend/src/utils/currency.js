// src/utils/currency.js
// Multi-currency support with static exchange rates (update via API in production)

// Base rates against INR (approximate as of 2026)
const RATES_FROM_INR = {
  INR: 1,
  USD: 0.012,
  EUR: 0.011,
  GBP: 0.0095,
  AED: 0.044,
  SGD: 0.016,
  AUD: 0.018,
  CAD: 0.016,
  JPY: 1.79,
  CHF: 0.011,
};

const SYMBOLS = {
  INR: '₹', USD: '$', EUR: '€', GBP: '£',
  AED: 'د.إ', SGD: 'S$', AUD: 'A$', CAD: 'C$', JPY: '¥', CHF: 'CHF ',
};

export const CURRENCIES = Object.keys(RATES_FROM_INR).map(code => ({
  code,
  symbol: SYMBOLS[code],
  name: new Intl.DisplayNames(['en'], { type: 'currency' }).of(code),
}));

/**
 * Convert amount from one currency to another
 * @param {number} amount
 * @param {string} from  — source currency code
 * @param {string} to    — target currency code
 * @returns {number}
 */
export function convertCurrency(amount, from, to) {
  if (from === to) return amount;
  const inINR = amount / (RATES_FROM_INR[from] || 1);
  return inINR * (RATES_FROM_INR[to] || 1);
}

/**
 * Format a number as currency string
 * @param {number} amount
 * @param {string} currencyCode
 * @returns {string}
 */
export function formatCurrencyLocal(amount, currencyCode = 'INR') {
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currencyCode,
      maximumFractionDigits: currencyCode === 'JPY' ? 0 : 2,
    }).format(amount);
  } catch {
    return `${SYMBOLS[currencyCode] || ''}${amount.toFixed(2)}`;
  }
}

export const getSymbol = (code) => SYMBOLS[code] || code;
