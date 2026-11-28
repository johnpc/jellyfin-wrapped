// A white bar on a translucent track. `percent` is the filled share of the track.
export function Bar({
  percent,
  height,
  radius,
  marginTop,
}: {
  percent: number;
  height: number;
  radius: number;
  marginTop: number;
}) {
  return (
    <div
      style={{
        height,
        borderRadius: radius,
        background: "rgba(255,255,255,0.25)",
        marginTop,
      }}
    >
      <div
        style={{
          height,
          borderRadius: radius,
          background: "white",
          width: `${percent}%`,
        }}
      />
    </div>
  );
}
