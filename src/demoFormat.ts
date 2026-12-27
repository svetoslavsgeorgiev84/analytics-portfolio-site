import type { Locale } from './content';

export const NOT_APPLICABLE = '—';

export function createDemoFormatters(locale: Locale) {
  const intlLocale = locale === 'bg' ? 'bg-BG' : 'en-US';
  // Intl.NumberFormat defaults to halfExpand, including negative ties.
  const integer = new Intl.NumberFormat(intlLocale, { maximumFractionDigits: 0 });
  const oneDecimal = { minimumFractionDigits: 1, maximumFractionDigits: 1 };
  const decimal = new Intl.NumberFormat(intlLocale, oneDecimal);
  const signedDecimal = new Intl.NumberFormat(intlLocale, {
    ...oneDecimal,
    signDisplay: 'exceptZero',
  });

  function format(value: number | null, formatter: Intl.NumberFormat, suffix = '') {
    return value !== null && Number.isFinite(value)
      ? `${formatter.format(value === 0 ? 0 : value)}${suffix}`
      : NOT_APPLICABLE;
  }

  return {
    integer: (value: number | null) => format(value, integer),
    decimal: (value: number | null) => format(value, decimal),
    share: (value: number | null) => format(value, decimal, '%'),
    variance: (value: number | null) => format(value, signedDecimal, '%'),
    wholePercent: (value: number) => format(value, integer, '%'),
  };
}
