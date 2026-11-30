import { describe, expect, it } from "vitest";
import { loadImages } from "./share";

describe("loadImages", () => {
  it("asks a lazy image to load before waiting for it", async () => {
    const el = document.createElement("div");
    const img = document.createElement("img");
    img.setAttribute("loading", "lazy");
    // A browser does not decode an image it is still holding back until it is in view.
    let loadingWhenAwaited: string | null = null;
    img.decode = () => {
      loadingWhenAwaited = img.getAttribute("loading");
      return Promise.resolve();
    };
    el.appendChild(img);

    await loadImages(el);

    expect(loadingWhenAwaited).toBe("eager");
  });
});
