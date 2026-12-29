export const amount = (v: string) => Number(v.replace(/,/g, '').match(/\d+(\.\d+)?/)?.[0] ?? 0);
// Dial code and the number of digits that follow it.
export const dials = [['971', 9, 'UAE'], ['973', 8, 'Bahrain'], ['91', 10, 'India'], ['966', 9, 'Saudi Arabia'],
  ['974', 8, 'Qatar'], ['965', 8, 'Kuwait'], ['968', 8, 'Oman'], ['44', 10, 'UK'], ['1', 10, 'USA / Canada']] as const;
export const validPhone = (dial: string, number: string) =>
  dials.some(([code, length]) => code === dial && new RegExp(`^\\d{${length}}$`).test(number));
