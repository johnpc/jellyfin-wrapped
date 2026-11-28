// Width of a ranked bar as a percentage of the longest, never thinner than a sliver.
export const barPercent = (value: number, max: number): number =>
  Math.max(4, max ? (value / max) * 100 : 0);

// Width of a progress bar: a sliver at least, full at most, empty when there is no total.
export const progressPercent = (done: number, total: number): number =>
  total ? Math.max(4, Math.min(100, (done / total) * 100)) : 0;
