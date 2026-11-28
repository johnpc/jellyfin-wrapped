import { getEnvVar } from "./jellyfin-api";

// Optional footer text on share images. There is none unless SHARE_WATERMARK is set.
export function getWatermark(): string {
  return getEnvVar("SHARE_WATERMARK")?.trim() ?? "";
}
