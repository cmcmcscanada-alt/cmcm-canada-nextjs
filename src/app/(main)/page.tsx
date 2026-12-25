/**
 * The website's home page (/).
 *   Banner            the restored "Our God is Able" hero
 *   Next service      the next program from the admin, with a live countdown
 *   Founders greeting the welcome message from Prophet Peter and Pastor Folashade Adebisi
 *   What's happening  the next events and regular services from the admin (with their flyers)
 *   Ministries, then a photo strip from the gallery folders, community programs, church history, and Canadian branches
 *   Testimony band    a pointer to the testimony and prayer forms, above the footer
 * The header and footer come from layout.tsx. Events and services are read from the database;
 * fallback cards appear if the database can't be reached.
 */
import { loadPrograms, type FeedProgram } from "@/lib/programFeed";
import fs from "node:fs";
import path from "node:path";
import { BRANCHES } from "@/lib/branches";
import { calendarUrl, FORMAT_LABEL, fmt, mapsUrl, PLATFORM_LABEL, programState, seriesId, serviceSchedule, whenLine } from "@/lib/publicEvents";
import { NextServiceCard, type NextService } from "./NextServiceCard";
import { HeroCarousel } from "./HeroCarousel";
import { SeasonalGreetingOverlay } from "./ChristmasOverlay";
import { HomeEventsBoard } from "./HomeEventsBoard";
import { getStripPhotos } from "@/lib/galleryStrip";
import { DEPARTMENTS, departmentImage } from "@/lib/departments";
import type { CardItem } from "./events/types";

export const revalidate = 60; // rebuilt at most once a minute

const FALLBACK_CARDS = [
  { title: "Service Times", text: "Join us in person or online. Find our weekly schedule and locations across Canada.", href: "/events", link: "View events" },
  { title: "Watch Online", text: "Join our services and programs live on KING TV, wherever you are.", href: "/resources#watch", link: "Watch now" },
  { title: "Give Online", text: "Your generosity helps us share the Gospel and serve our community.", href: "/giving", link: "Give now" },
];

function getHeroImages() {
  const folder = path.join(process.cwd(), "public", "hero");
  try {
    const images = fs.readdirSync(folder)
      .filter((name) => /\.(avif|bmp|gif|jpe?g|png|svg|webp)$/i.test(name))
      .sort((a, b) => {
        if (a.toLowerCase() === "hero-bg.jpg") return -1;
        if (b.toLowerCase() === "hero-bg.jpg") return 1;
        return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
      })
      .map((name) => `/hero/${name}`);
    return images.length ? images : ["/hero-bg.jpg"];
  } catch {
    return ["/hero-bg.jpg"];
  }
}

async function getPrograms(): Promise<FeedProgram[]> {
  try {
    return await loadPrograms();
  } catch {
    return [];
  }
}

const shorten = (text: string, max: number) => (text.length <= max ? text : `${text.slice(0, max).replace(/\s+\S*$/, "")}…`);

export default async function Home() {
  const programs = await getPrograms();
  const now = Date.now();
  const open = programs.filter((p) => programState(p, now) !== "ended");

  // The feed is sorted by start time, so its first open item is the next program.
  const nextProgram = open[0];
  const next: NextService | null = nextProgram
    ? {
      title: nextProgram.title,
      whenText: whenLine(nextProgram),
      formatLabel: FORMAT_LABEL[nextProgram.format],
      startsAt: nextProgram.startsAt,
      live: programState(nextProgram, now) === "live",
      watchUrl: nextProgram.format === "in-person" ? undefined : (nextProgram.platforms ?? []).map((k) => nextProgram.links?.[k]).find(Boolean),
      mapUrl: nextProgram.format === "online" ? undefined : mapsUrl(nextProgram),
    }
    : null;

  // "What's happening": the next events first, then regular services, up to three.
  const events = open.filter((p) => !p.cadence);
  const seen = new Set<string>();
  const services: FeedProgram[] = [];
  for (const p of open) {
    if (p.cadence && p.cadence !== "daily" && !seen.has(seriesId(p))) {
      seen.add(seriesId(p));
      services.push(p);
    }
  }
  const picks = [...events, ...services].slice(0, 3);
  const homeEventCards = picks.map((program) => {
    const state = programState(program, now);
    const platforms = program.platforms ?? [];
    const isEvent = !program.cadence;
    const timeLine = isEvent ? whenLine(program) : serviceSchedule(program);
    const item: CardItem & { chip: string; summary: string } = {
      id: program.id,
      title: program.title,
      imageUrl: program.imageUrl,
      placeholder: program.imageUrl ? undefined : isEvent
        ? { top: fmt(program.startsAt, { month: "short" }), main: fmt(program.startsAt, { day: "numeric" }) }
        : { top: program.cadence === "monthly" ? "Every month" : "Every week", main: fmt(program.startsAt, { weekday: "long" }), word: true },
      timeLine,
      nextLine: isEvent ? undefined : `Next: ${fmt(program.startsAt, { weekday: "long", month: "long", day: "numeric" })}`,
      formatLabel: FORMAT_LABEL[program.format],
      state: state === "live" || state === "soon" ? state : "later",
      theme: program.theme,
      description: program.description,
      place: program.format !== "online" && (program.location || program.address)
        ? { name: program.location, address: program.address, mapUrl: mapsUrl(program) }
        : undefined,
      online: program.format !== "in-person" && platforms.length > 0
        ? { live: state === "live", platforms: platforms.map((key) => ({ key, name: PLATFORM_LABEL[key] ?? key, url: program.links?.[key] })) }
        : undefined,
      calendarUrl: calendarUrl(program),
      chip: program.cadence ? (program.cadence === "monthly" ? "Monthly" : "Weekly") : fmt(program.startsAt, { month: "short", day: "numeric" }),
      summary: program.cadence ? serviceSchedule(program) : program.description ? shorten(program.description, 110) : timeLine,
    };
    return item;
  });
  const stripPhotos = getStripPhotos(8);
  const heroImages = getHeroImages();

  return (
    <main className="home-page">
      <SeasonalGreetingOverlay />
      {/* HERO */}
      <section className="hero-section" style={{ backgroundImage: `url('${heroImages[0]}')` }}>
        <HeroCarousel images={heroImages} />
        <div className="hero-overlay"></div>
        <div className="hero-content"><h1>Our God <br /> is Able</h1></div>
      </section>

      {/* NEXT SERVICE */}
      {next ? (
        <div className="home-next">
          <NextServiceCard service={next} />
        </div>
      ) : null}

      {/* FOUNDERS GREETING SECTION */}
      <section className="founders-section">
        <div className="founders-container">

          {/* LEFT: FOUNDERS IMAGE */}
          <div className="founders-image-wrapper">
            <div className="founders-border-box"></div>
            <img
              src="/founders.png"
              alt="Prophet Peter and Pastor Folashade Adebisi"
              className="founders-image"
            />
          </div>

          {/* RIGHT: FOUNDERS MESSAGE */}
          <div className="founders-content">

            <h2 className="founders-names">
              PROPHET PETER & PASTOR FOLASHADE ADEBISI
            </h2>

            <p className="founders-text">
              You are invited to experience the life-changing presence of God at CMCM Canada.
              Whether you are with us in the sanctuary or watching from home, we are honored
              to have you with us. The Bible says that He prepares a table before us and anoints
              our heads with oil. Get ready to be refreshed, renewed, and realigned with your
              divine purpose, for Our God is Able.
            </p>

            <div className="founders-buttons">
              <a href="/about/leaders" className="btn-outline">Meet Our Leaders</a>
              <a href="/contact" className="btn-outline">Plan a Visit</a>
            </div>

          </div>
        </div>
      </section>

      {/* WHAT'S HAPPENING */}
      <section className="home-section" aria-labelledby="happening-title">
        <div className="home-section-head">
          <h2 id="happening-title">What&apos;s Happening</h2>
          <a href="/events" className="home-more">See all events &rarr;</a>
        </div>
        {homeEventCards.length > 0 ? (
          <HomeEventsBoard items={homeEventCards} />
        ) : (
          <div className="home-events">
            {FALLBACK_CARDS.map((c) => (
              <a key={c.title} href={c.href} className="home-event home-event-text">
                <div className="home-event-body">
                  <h3>{c.title}</h3>
                  <p>{c.text}</p>
                  <span className="home-more">{c.link} &rarr;</span>
                </div>
              </a>
            ))}
          </div>
        )}
      </section>

      {/* OUR STORY */}
      <section className="home-section" aria-labelledby="story-title">
        <div className="home-section-head"><div><p className="home-kicker">A growing church family</p><h2 id="story-title">Our story</h2></div><a href="/about" className="home-more">More about us &rarr;</a></div>
        <p className="home-story-copy">Christ Miracle Church Mission (CMCM) Worldwide has a vision to spread the gospel of the Lord Jesus Christ all over the world. As a prophetic ministry movement with divine mandate to liberate people of GOD from oppressions of the devil, and deliver those in bondage of the wickedness by the power of Almighty GOD, the movement started and continues to extend into many places by the leading of Holy Spirit.</p>
      </section>

      {/* MINISTRIES */}
      <section className="home-section" aria-labelledby="ministries-title">
        <div className="home-section-head"><div><p className="home-kicker">Find your place</p><h2 id="ministries-title">Ministries</h2></div><a href="/about/leaders#departments" className="home-more">All departments &rarr;</a></div>
        <div className="home-ministry-grid">
          {DEPARTMENTS.slice(0, 3).map((department) => <a key={department.name} href="/about/leaders#departments" className="home-ministry-tile" style={{ backgroundImage: `linear-gradient(0deg, rgba(12,28,51,.84), rgba(12,28,51,.04)), url('${departmentImage(department.image)}')` }}><span>{department.name}</span></a>)}
        </div>
      </section>

      {/* LIFE AT CMCM CANADA: photos from the gallery folders */}
      {stripPhotos.length > 0 ? (
        <section className="home-section" aria-labelledby="life-title">
          <div className="home-section-head"><div><p className="home-kicker">Moments together</p><h2 id="life-title">Life at CMCM Canada</h2></div><a href="/gallery" className="home-more">See all photos &rarr;</a></div>
          <div className="home-strip">
            {stripPhotos.map((photo) => (
              <a key={photo.src} href={`/gallery#${photo.slug}`} className="home-strip-photo">
                <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" />
              </a>
            ))}
          </div>
        </section>
      ) : null}

      {/* COMMUNITY */}
      <section className="home-section" aria-labelledby="community-title">
        <div className="home-section-head"><div><p className="home-kicker">Faith in action</p><h2 id="community-title">In the community</h2></div><a href="/community" className="home-more">Explore our work &rarr;</a></div>
        <div className="home-community-grid">
          {["Children and youth", "Women", "Skills", "Education"].map((item) => <a key={item} href="/community" className="home-community-tile">{item}<span aria-hidden="true">&rarr;</span></a>)}
        </div>
      </section>



      {/* BRANCHES */}
      <section className="home-branches-section" aria-labelledby="branches-title">
        <div className="home-branches-inner">
          <p className="home-branches-kicker">One church family, coast to coast</p>
          <h2 id="branches-title">Branches across Canada</h2>
          <p className="home-branches-intro">Eight branches. One family. Come and worship with us.</p>
          <div className="home-branch-list">
            {BRANCHES.map((branch, i) => (
              <a key={branch.name} href={`/contact#branch-${i}`} className="home-branch-button">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-7.2 7-13a7 7 0 1 0-14 0c0 5.8 7 13 7 13Zm0-10a3 3 0 1 1 0-6 3 3 0 0 1 0 6Z" /></svg>
                {branch.city}
              </a>
            ))}
          </div>
          <a href="/contact" className="home-branches-cta">Plan your visit</a>
        </div>
      </section>

    </main>
  );
}
