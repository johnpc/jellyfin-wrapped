import { describe, expect, it } from "vitest";
import {
  pageBeingDrawn,
  SHARE_ALL_IDLE,
  shareAllReducer,
  type ShareAllState,
} from "./shareAll";

const pages = ["/movies", "/shows"];
const drawing: ShareAllState = { phase: "drawing", pages, done: 0 };
const result = { zip: new File([], "a.zip"), count: 2, incomplete: false };

describe("share all", () => {
  it("draws the pages one after another", () => {
    const first = shareAllReducer(SHARE_ALL_IDLE, { type: "START", pages });
    expect(first).toEqual(drawing);
    expect(pageBeingDrawn(first)).toBe("/movies");
    const second = shareAllReducer(first, { type: "PAGE_DONE" });
    expect(pageBeingDrawn(second)).toBe("/shows");
    const after = shareAllReducer(second, { type: "PAGE_DONE" });
    expect(pageBeingDrawn(after)).toBeUndefined();
    expect(shareAllReducer(after, { type: "PAGE_DONE" })).toEqual(after);
  });

  it("ends with a zip or a failure, and can start again", () => {
    expect(shareAllReducer(drawing, { type: "ZIPPED", result })).toEqual({
      phase: "ready",
      ...result,
    });
    const failed = shareAllReducer(drawing, { type: "FAILED" });
    expect(failed).toEqual({ phase: "failed" });
    expect(shareAllReducer(failed, { type: "START", pages })).toEqual(drawing);
  });

  it("moves on to the next user's pages", () => {
    const user = { name: "mia", index: 1, total: 3 };
    const next = shareAllReducer(
      { ...drawing, done: 2 },
      { type: "USER", pages: ["/movies"], user }
    );
    expect(next).toEqual({
      phase: "drawing",
      pages: ["/movies"],
      done: 0,
      user,
    });
    expect(pageBeingDrawn(next)).toBe("/movies");
    expect(
      shareAllReducer(SHARE_ALL_IDLE, {
        type: "USER",
        pages: ["/movies"],
        user,
      })
    ).toBe(SHARE_ALL_IDLE);
  });

  it("ignores a second start while drawing", () => {
    expect(shareAllReducer(drawing, { type: "START", pages: [] })).toBe(
      drawing
    );
  });

  it("cancels on close and ignores what arrives afterwards", () => {
    const closed = shareAllReducer(drawing, { type: "CLOSE" });
    expect(closed).toBe(SHARE_ALL_IDLE);
    expect(pageBeingDrawn(closed)).toBeUndefined();
    expect(shareAllReducer(closed, { type: "PAGE_DONE" })).toBe(closed);
    expect(shareAllReducer(closed, { type: "ZIPPED", result })).toBe(closed);
    expect(shareAllReducer(closed, { type: "FAILED" })).toBe(closed);
  });
});
