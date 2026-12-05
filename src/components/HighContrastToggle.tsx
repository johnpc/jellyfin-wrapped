import { useId } from "react";
import { setHighContrast, useHighContrast } from "@/lib/contrast";

/** The "High contrast" checkbox, with a hint about what it changes. */
export function HighContrastToggle() {
  const high = useHighContrast();
  const hint = useId();
  return (
    <div>
      <label
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          minHeight: 44,
          cursor: "pointer",
        }}
      >
        <input
          type="checkbox"
          className="wrapped-check"
          checked={high}
          onChange={(event) => setHighContrast(event.target.checked)}
          aria-describedby={hint}
        />
        High contrast
      </label>
      <p id={hint} style={{ fontSize: "0.8125rem", margin: 0, opacity: 0.85 }}>
        Darker pages and share images with the strongest text contrast.
      </p>
    </div>
  );
}
