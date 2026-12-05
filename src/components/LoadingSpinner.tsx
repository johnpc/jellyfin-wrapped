import { Spinner } from "@radix-ui/themes";
import { tint, useHighContrast } from "@/lib/contrast";

export function LoadingSpinner({
  backgroundColor = "var(--green-8)",
}: {
  backgroundColor?: string;
}) {
  const high = useHighContrast();
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        backgroundColor: tint(backgroundColor, high),
      }}
    >
      <Spinner size="3" />
    </div>
  );
}
