/**
 * A picture box. It shows the photo at `src` (a file in the public folder, for example
 * "/about/history.jpg") filling the whole box. Until that file exists, the box shows a soft grey
 * background with a small picture icon, so the page still looks tidy. To add a photo, just save it in
 * the public folder under the name used in the page: no code needs to change.
 *   ratio   the shape of the box, as width / height: "4 / 3" wide, "1 / 1" square, "3 / 4" tall
 *   round   true for a circle-cornered portrait (used for the leaders)
 */
const ICON =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='3' width='18' height='18' rx='2'/><circle cx='9' cy='9' r='2'/><path d='m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21'/></svg>";

export function ImageSlot({ src, alt, ratio = "4 / 3", round = false, className = "" }: { src: string; alt: string; ratio?: string; round?: boolean; className?: string }) {
  return (
    <div
      className={`image-slot${round ? " image-slot-round" : ""} ${className}`.trim()}
      role="img"
      aria-label={alt}
      // Keep the fallback behind a real image element so the browser loads public assets directly.
      style={{ aspectRatio: ratio, backgroundImage: `url("${ICON}")` }}
    >
      <img className="image-slot-photo" src={src} alt="" aria-hidden="true" />
    </div>
  );
}
