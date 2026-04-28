import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function numberToWords(amount: number): string {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function convert(n: number): string {
    if (n === 0) return '';
    if (n < 20) return ones[n] + ' ';
    if (n < 100) return tens[Math.floor(n / 10)] + ' ' + ones[n % 10] + ' ';
    if (n < 1000) return ones[Math.floor(n / 100)] + ' Hundred ' + convert(n % 100);
    if (n < 100000) return convert(Math.floor(n / 1000)) + 'Thousand ' + convert(n % 1000);
    if (n < 10000000) return convert(Math.floor(n / 100000)) + 'Lakh ' + convert(n % 100000);
    return convert(Math.floor(n / 10000000)) + 'Crore ' + convert(n % 10000000);
  }

  const rupees = Math.floor(amount);
  const paise = Math.round((amount - rupees) * 100);

  let result = convert(rupees).trim();
  if (result === '') result = 'Zero';
  result += ' Rupees';
  if (paise > 0) result += ' and ' + convert(paise).trim() + ' Paise';
  result += ' Only';
  return result;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
}

/**
 * Returns the Indian financial year string for a given date.
 * FY runs April 1 → March 31.
 * e.g. April 2026 → "2026-27",  January 2027 → "2026-27"
 */
export function getFinancialYear(date: Date = new Date()): string {
  const month   = date.getMonth(); // 0 = Jan … 11 = Dec
  const year    = date.getFullYear();
  const fyStart = month >= 3 ? year : year - 1;   // April = index 3
  const fyEnd   = String(fyStart + 1).slice(-2);
  return `${fyStart}-${fyEnd}`;
}

/**
 * Returns selectable financial year options for the picker.
 * Covers 3 years back → 1 year forward, newest first.
 */
export function getFinancialYearOptions(): string[] {
  const now      = new Date();
  const month    = now.getMonth();
  const year     = now.getFullYear();
  const current  = month >= 3 ? year : year - 1;
  const options: string[] = [];
  for (let y = current + 1; y >= current - 3; y--) {
    options.push(`${y}-${String(y + 1).slice(-2)}`);
  }
  return options;
}
