export const COUNTRIES = [
  ['India', '91'], ['United States / Canada', '1'], ['United Kingdom', '44'], ['UAE', '971'], ['Saudi Arabia', '966'],
  ['Singapore', '65'], ['Australia', '61'], ['Germany', '49'], ['France', '33'], ['Bangladesh', '880'], ['Nepal', '977'],
  ['Pakistan', '92'], ['Sri Lanka', '94'], ['Japan', '81'], ['China', '86'], ['Brazil', '55'], ['South Africa', '27'],
] as const;

/** Returns the E.164 number, or null if it cannot be valid. */
export function toE164(code: string, local: string): string | null {
  const digits = local.replace(/[\s()-]/g, '').replace(/^0+/, '');
  if (!/^\d{6,14}$/.test(digits) || code.length + digits.length > 15) return null;
  if (code === '91' && !/^[6-9]\d{9}$/.test(digits)) return null;
  return `+${code}${digits}`;
}

export const isOtp = (value: string) => /^\d{6}$/.test(value);