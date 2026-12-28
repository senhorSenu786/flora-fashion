export const amount = (v: string) => Number(v.replace(/,/g, '').match(/\d+(\.\d+)?/)?.[0] ?? 0);
