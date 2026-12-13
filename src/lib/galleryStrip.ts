/**
 * Photos for the home page's "Life at CMCM Canada" strip, taken from the gallery albums.
 * The albums come from galleryManifest.generated.json, which scripts/gallery-manifest.mjs rewrites before every
 * build (so nothing is read from disk while the site is running). The strip mixes the albums: the first photo
 * of each album, then the second of each, and so on, up to `max`.
 */
import manifest from "./galleryManifest.generated.json";

type ManifestAlbum = { slug: string; title: string; images: string[] };
export type StripPhoto = { src: string; alt: string; slug: string };

export function getStripPhotos(max = 8): StripPhoto[] {
  const albums = (manifest as { albums: ManifestAlbum[] }).albums;
  const photos: StripPhoto[] = [];
  for (let round = 0; photos.length < max; round++) {
    let added = false;
    for (const album of albums) {
      if (photos.length >= max) break;
      const src = album.images[round];
      if (src) {
        photos.push({ src, alt: `${album.title} photo`, slug: album.slug });
        added = true;
      }
    }
    if (!added) break;
  }
  return photos;
}
