// "1 song", "1,204 songs".
export const plural = (n: number, one: string, many: string): string =>
  `${n.toLocaleString()} ${n === 1 ? one : many}`;

// Minutes as hours to one decimal place: 90 -> "1.5h".
export const hours = (minutes: number): string =>
  `${Math.round((minutes / 60) * 10) / 10}h`;
