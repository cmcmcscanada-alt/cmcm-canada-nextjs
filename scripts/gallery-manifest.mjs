/**
 * Writes src/lib/galleryManifest.generated.json: the photo albums found in public/gallery (see
 * src/lib/galleryFolders.ts for how folder names become titles). The home page reads this small list to
 * show its "Life at CMCM Canada" photo strip. It runs by itself before every build and every `npm run dev`
 * (see the "prebuild" and "predev" lines in package.json), so the strip follows the gallery folders.
 * Only the first 8 photos of each album are kept, so the file stays small.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const galleryDir = path.join(root, "public", "gallery");
const outFile = path.join(root, "src", "lib", "galleryManifest.generated.json");

const PICTURE = /\.(jpe?g|png|webp|avif|gif)$/i;
const natural = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });

// The same rules as albumTitle() in src/lib/galleryFolders.ts, so the strip links to the right album.
function albumTitle(folder) {
  let t = folder.replace(/^\d{1,3}[._-]\s*/, "");
  if (!/\s/.test(t)) t = t.replace(/[-_]+/g, " ");
  t = t.replace(/\s+/g, " ").trim();
  if (t === t.toLowerCase()) t = t.replace(/\b[a-z]/g, (c) => c.toUpperCase());
  return t || folder;
}

const albums = [];
if (fs.existsSync(galleryDir)) {
  const used = new Set();
  const folders = fs.readdirSync(galleryDir, { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith(".")).map((d) => d.name).sort(natural);
  for (const folder of folders) {
    const files = fs.readdirSync(path.join(galleryDir, folder)).filter((f) => PICTURE.test(f) && !f.startsWith(".")).sort(natural);
    if (files.length === 0) continue;
    const title = albumTitle(folder);
    let slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "album";
    for (let n = 2; used.has(slug); n++) slug = `${slug.replace(/-\d+$/, "")}-${n}`;
    used.add(slug);
    albums.push({ slug, title, images: files.slice(0, 8).map((f) => `/gallery/${encodeURIComponent(folder)}/${encodeURIComponent(f)}`) });
  }
}
fs.writeFileSync(outFile, JSON.stringify({ albums }, null, 2) + "\n");
console.log(`gallery manifest: ${albums.length} album(s)`);
