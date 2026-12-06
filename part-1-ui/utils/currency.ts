/**
 * Parses a displayed dollar amount into integer cents to avoid float rounding issues.
 */
export function parseCurrencyToCents(value: string): number {
  const amount = value.replace(/,/g, '').match(/\d+(\.\d{1,2})?/);

  if (!amount) {
    throw new Error(`Could not find a currency amount in "${value}".`);
  }

  const [wholePart, fractionalPart = ''] = amount[0].split('.');
  const cents = Number(`${wholePart}${fractionalPart.padEnd(2, '0')}`);

  if (!Number.isSafeInteger(cents)) {
    throw new Error(`Currency amount "${value}" is not a safe number of cents.`);
  }

  return cents;
}
