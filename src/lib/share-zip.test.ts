import { unzipSync } from "fflate";
import { describe, expect, it } from "vitest";
import { zipImages, zipName } from "./share-zip";

describe("share zip", () => {
  it("holds every image, numbered in story order", async () => {
    const zip = await zipImages(
      [
        { path: "/TopTen", blob: new Blob(["one"]) },
        { path: "/oldest-movie", blob: new Blob(["two"]) },
      ],
      "wrapped.zip"
    );
    expect(zip.name).toBe("wrapped.zip");
    expect(zip.type).toBe("application/zip");
    const files = unzipSync(new Uint8Array(await zip.arrayBuffer()));
    expect(Object.keys(files)).toEqual([
      "01-TopTen.png",
      "02-oldest-movie.png",
    ]);
    expect(new TextDecoder().decode(files["02-oldest-movie.png"])).toBe("two");
  });

  it("is named after the user and the timeframe", () => {
    expect(zipName("john", "last-month")).toBe("wrapped-john-last-month.zip");
    expect(zipName("José/Luis ", "year-2025")).toBe(
      "wrapped-José-Luis-year-2025.zip"
    );
    expect(zipName(undefined, "all-time")).toBe("wrapped-all-time.zip");
  });
});
