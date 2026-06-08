export const CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'INR', 'SGD', 'HKD', 'TWD'];

export function normalizeCurrencyCode(value: string): string {
  return value.toUpperCase().slice(0, 3);
}
