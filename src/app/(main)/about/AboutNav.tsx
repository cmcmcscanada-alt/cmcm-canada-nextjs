/** The small menu at the top of the About pages. `current` is the page being shown. */
const LINKS = [
  { href: "/about", label: "History, Vision & Values" },
  { href: "/about/prophet", label: "The Prophet & His Wife" },
  { href: "/about/leaders", label: "Leaders & Departments" },
];

export function AboutNav({ current }: { current: string }) {
  return (
    <nav className="about-nav" aria-label="About CMCM Canada">
      {LINKS.map((l) => (
        <a key={l.href} href={l.href} className={l.href === current ? "about-nav-link about-nav-active" : "about-nav-link"} aria-current={l.href === current ? "page" : undefined}>
          {l.label}
        </a>
      ))}
    </nav>
  );
}
