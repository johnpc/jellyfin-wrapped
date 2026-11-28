// SVG "posters" for the fake server: a flat colour from the item id plus the title.
// Movies and shows get a 300x450 poster, music gets a 300x300 square.

const SQUARE_TYPES = new Set([
  "Audio",
  "MusicAlbum",
  "MusicArtist",
  "Playlist",
]);

const escapeXml = (text) =>
  String(text).replace(
    /[<>&"']/g,
    (c) =>
      ({
        "<": "&lt;",
        ">": "&gt;",
        "&": "&amp;",
        '"': "&quot;",
        "'": "&apos;",
      })[c]
  );

/** Deterministic colour: the first six hex digits of the id pick the hue. */
function colours(id) {
  const hue = parseInt(id.slice(0, 6), 16) % 360;
  return {
    background: `hsl(${hue} 55% 32%)`,
    band: `hsl(${(hue + 40) % 360} 60% 45%)`,
  };
}

/** Break a title into at most four lines of about sixteen characters. */
function wrap(name) {
  const lines = [];
  let line = "";
  for (const word of String(name).split(/\s+/)) {
    if (line && (line + " " + word).length > 16) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 4);
}

/**
 * Render the Primary image for an item.
 * @param {{Id: string, Name?: string, Type?: string, _noImage?: boolean}} item
 * @returns {string | null} SVG markup, or null when the item has no image.
 */
export function renderPrimaryImage(item) {
  if (item._noImage) return null;
  const square = SQUARE_TYPES.has(item.Type ?? "");
  const width = 300;
  const height = square ? 300 : 450;
  const { background, band } = colours(item.Id);
  const lines = wrap(item.Name ?? "Untitled");
  const startY = height / 2 - ((lines.length - 1) * 34) / 2;
  const text = lines
    .map(
      (l, i) =>
        `<text x="150" y="${startY + i * 34}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="26" font-weight="700" fill="#fff">${escapeXml(l)}</text>`
    )
    .join("");
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    `<rect width="${width}" height="${height}" fill="${background}"/>`,
    `<rect y="${height - 48}" width="${width}" height="48" fill="${band}"/>`,
    text,
    `<text x="150" y="${height - 18}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="16" fill="#fff" opacity="0.9">${escapeXml(item.Type ?? "")} · fake-jellyfin</text>`,
    `</svg>`,
  ].join("");
}
