/**
 * An App Store / Google Play button. While its link is still a placeholder ("#", see src/lib/resourcesConfig.ts)
 * it shows "Coming soon" and opens nothing; once a real link is set it becomes a normal link.
 */
import { isPlaceholderLink } from "@/lib/resourcesConfig";

export function StoreButton({ label, store, url }: { label: string; store: string; url: string }) {
  const soon = isPlaceholderLink(url);
  const content = (
    <>
      <span className="store-small">{soon ? "Coming soon" : label}</span>
      <span className="store-big">{store}</span>
    </>
  );
  return soon ? (
    <span className="store-button store-soon" aria-disabled="true">{content}</span>
  ) : (
    <a href={url} target="_blank" rel="noopener noreferrer" className="store-button">{content}</a>
  );
}
