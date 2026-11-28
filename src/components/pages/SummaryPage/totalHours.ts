// Whole hours in a list of per-day minutes, rounded to the nearest hour.
export const totalHours = (days: readonly { minutes: number }[]): number =>
  Math.round(days.reduce((sum, d) => sum + d.minutes, 0) / 60);
