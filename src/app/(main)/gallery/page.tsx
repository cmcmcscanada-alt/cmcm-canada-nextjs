/**
 * The website's Gallery page (/gallery). The albums come from the folders inside public/gallery: each
 * subfolder is one titled photo grid, and the pictures in it are shown in the grid (see
 * src/lib/galleryFolders.ts for how names and order work). Click a photo to see it large.
 */
import type { Metadata } from "next";
import { loadGallery } from "@/lib/galleryFolders";
import { GalleryBoard } from "./GalleryBoard";

export const metadata: Metadata = {
  title: "Gallery | CMCM Canada",
  description: "Photos from the life of Christ Miracle Church Mission Canada: services, conventions, youth and community events.",
};

export default function GalleryPage() {
  // Read from the folders when the site is built.
  const albums = loadGallery();
  return (
    <>
      <section className="page-hero">
        <h1>Gallery</h1>
        <p>Moments from the life of our church</p>
      </section>

      <div className="gallery-page">
        {albums.length === 0 ? (
          <p className="events-empty">Our photo gallery is coming soon. Please check back.</p>
        ) : (
          <>
            {albums.length > 1 ? (
              <nav className="gallery-jump" aria-label="Jump to an album">
                {albums.map((a) => (
                  <a key={a.slug} href={`#${a.slug}`}>{a.title}</a>
                ))}
              </nav>
            ) : null}
            <GalleryBoard albums={albums} />
          </>
        )}
      </div>
    </>
  );
}
