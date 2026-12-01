import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Poster } from "./Poster";

describe("Poster", () => {
  afterEach(cleanup);

  it("leaves it to the browser to load the image when it is nearly in view", () => {
    const { container } = render(<Poster src="http://jf/a" name="Alien" />);
    const img = container.querySelector("img");
    expect(img?.getAttribute("loading")).toBe("lazy");
    expect(img?.getAttribute("src")).toBe("http://jf/a");
  });

  it("shows the first letter of the name when the image fails", async () => {
    const { container } = render(<Poster src="http://jf/a" name="Alien" />);
    fireEvent.error(container.querySelector("img") as HTMLImageElement);
    expect(await screen.findByText("A")).toBeInTheDocument();
    expect(container.querySelector("img")).toBeNull();
  });

  it("shows the first letter when there is no image to ask for", async () => {
    render(<Poster name="Heat" />);
    expect(await screen.findByText("H")).toBeInTheDocument();
  });

  it("tries again when given a different image", () => {
    const { container, rerender } = render(
      <Poster src="http://jf/a" name="Alien" />
    );
    fireEvent.error(container.querySelector("img") as HTMLImageElement);
    rerender(<Poster src="http://jf/b" name="Brazil" />);
    expect(container.querySelector("img")?.getAttribute("src")).toBe(
      "http://jf/b"
    );
  });
});
