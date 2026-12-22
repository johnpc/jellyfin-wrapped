import { useDeviceStats } from "@/hooks/queries/useDeviceStats";
import type { CardProps } from "../types";
import { ShareShell } from "../parts/ShareShell";
import { UsageSection } from "../parts/UsageSection";

export function DeviceCard({ bg }: CardProps) {
  const { data } = useDeviceStats();
  if (!data?.deviceUsage.length) return null;
  return (
    <ShareShell bg={bg} title="Your Viewing Devices" subtitle="Where you watch">
      <UsageSection
        label="Devices"
        rows={data.deviceUsage.map((d) => ({
          name: d.deviceName,
          minutes: d.minutes,
        }))}
      />
      <UsageSection
        label="Apps"
        rows={data.browserUsage.map((d) => ({
          name: d.browserName,
          minutes: d.minutes,
        }))}
      />
      <UsageSection
        label="Systems"
        rows={data.osUsage.map((d) => ({ name: d.osName, minutes: d.minutes }))}
      />
    </ShareShell>
  );
}
