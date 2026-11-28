import { describe, expect, it } from "vitest";
import { isShareDialogOpen, SHARE_IDLE, shareReducer } from "./share";

const image = { blob: new Blob(["x"]), url: "blob:x" };

describe("share", () => {
  it("renders, then shows the image", () => {
    const rendering = shareReducer(SHARE_IDLE, { type: "START" });
    expect(rendering).toEqual({ phase: "rendering" });
    expect(shareReducer(rendering, { type: "RENDERED", image })).toEqual({
      phase: "ready",
      image,
    });
  });

  it("fails while rendering, and can start again", () => {
    const failed = shareReducer({ phase: "rendering" }, { type: "FAILED" });
    expect(failed).toEqual({ phase: "failed" });
    expect(shareReducer(failed, { type: "START" })).toEqual({
      phase: "rendering",
    });
  });

  it("ignores a second tap while rendering", () => {
    const rendering = { phase: "rendering" } as const;
    expect(shareReducer(rendering, { type: "START" })).toBe(rendering);
  });

  it("ignores results that arrive outside rendering", () => {
    expect(shareReducer(SHARE_IDLE, { type: "RENDERED", image })).toBe(
      SHARE_IDLE
    );
    expect(shareReducer(SHARE_IDLE, { type: "FAILED" })).toBe(SHARE_IDLE);
  });

  it("closes from any state", () => {
    expect(shareReducer({ phase: "ready", image }, { type: "CLOSE" })).toEqual(
      SHARE_IDLE
    );
  });

  it("opens the dialog only with an image or an error", () => {
    expect(isShareDialogOpen(SHARE_IDLE)).toBe(false);
    expect(isShareDialogOpen({ phase: "rendering" })).toBe(false);
    expect(isShareDialogOpen({ phase: "ready", image })).toBe(true);
    expect(isShareDialogOpen({ phase: "failed" })).toBe(true);
  });
});
