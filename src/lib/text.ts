/** Length of the longest word — single long words (e.g. "ShahjalalTouchPay") cannot wrap. */
export const longestWord = (s: string) => Math.max(...s.split(/\s+/).map((w) => w.length));

/** Display headings drop to a smaller scale when their longest word could overflow its column. */
export const isLongWord = (s: string) => longestWord(s) > 12;
