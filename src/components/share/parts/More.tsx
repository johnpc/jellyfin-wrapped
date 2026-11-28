// "and 12 more" under a list that was cut short. Nothing when nothing was cut.
export function More({ n }: { n: number }) {
  return n > 0 ? (
    <div style={{ fontSize: 13, opacity: 0.9, marginTop: 8 }}>
      and {n.toLocaleString()} more
    </div>
  ) : null;
}
