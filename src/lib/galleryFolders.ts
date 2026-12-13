/**
 * Reads the gallery from the public folder: public/gallery/<album folder>/<photos>.
 * Every subfolder of public/gallery is one album (one titled photo grid) and every picture inside it
 * is shown in that grid.
 *
 * How the folder names become titles and order:
 *   "Sunday Service 2026"   -> "Sunday Service 2026"
 *   "youth-camp"            -> "Youth Camp"          (dashes/underscores become spaces; all-lowercase gets capitals)
 *   "01-Convention 2025"    -> "Convention 2025"     (a short number and a dash at the start only sets the
 *                                                     order, and is not shown: 01-, 02-, 03-...)
 * Albums are listed in that order (numbers first, then A to Z); the photos in each album go by file name.
 * Folders with no pictures, and files that are not pictures, are ignored.
 *
 * The folders are read when the website is built, so after adding photos the site has to be deployed
 * again (pushing the new files does this on Vercel).
 */
import fs from "node:fs";
import path from "node:path";

export type GalleryPhoto = { src: string; alt: string };
export type GalleryAlbum = { slug: string; title: string; images: GalleryPhoto[] };

const PICTURE = /\.(jpe?g|png|webp|avif|gif)$/i;
const natural = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });

// "01-Convention 2025" -> "Convention 2025", "youth_camp" -> "Youth Camp".
export function albumTitle(folder: string): string {
  let t = folder.replace(/^\d{1,3}[._-]\s*/, "");
  if (!/\s/.test(t)) t = t.replace(/[-_]+/g, " ");
  t = t.replace(/\s+/g, " ").trim();
  if (t === t.toLowerCase()) t = t.replace(/\b[a-z]/g, (c) => c.toUpperCase());
  return t || folder;
}

export function loadGallery(): GalleryAlbum[] {
  const root = path.join(process.cwd(), "public", "gallery");
  if (!fs.existsSync(root)) return [];

  const used = new Set<string>();
  const albums: GalleryAlbum[] = [];
  const folders = fs.readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith(".")).map((d) => d.name).sort(natural);

  for (const folder of folders) {
    const files = fs.readdirSync(path.join(root, folder)).filter((f) => PICTURE.test(f) && !f.startsWith(".")).sort(natural);
    if (files.length === 0) continue;
    const title = albumTitle(folder);
    // A web-safe, unique id for the "jump to" links.
    let slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "album";
    for (let n = 2; used.has(slug); n++) slug = `${slug.replace(/-\d+$/, "")}-${n}`;
    used.add(slug);
    albums.push({
      slug,
      title,
      images: files.map((file, i) => ({
        src: `/gallery/${encodeURIComponent(folder)}/${encodeURIComponent(file)}`,
        alt: `${title}, photo ${i + 1}`,
      })),
    });
  }
  return albums;
}
