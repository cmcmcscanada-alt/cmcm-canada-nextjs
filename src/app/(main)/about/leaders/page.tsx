/**
 * The leaders and departments page (/about/leaders).
 *   Visionary leaders        the president and vice president, from HEADQUARTERS in src/lib/branches.ts
 *   CMCM Canada pastors      the pastor in charge of each branch, from BRANCHES in src/lib/branches.ts
 *   Ministries & departments the list below
 * To change a pastor, edit src/lib/branches.ts (the same file the Contact page uses). The departments are
 * written in this file.
 *
 * Leader pictures use first-name filenames in public/about/leaders (for example, ayodele.jpg).
 * Add a matching file there to show a photo; leaders without one keep their initials badge.
 * Department pictures are in public/about/departments.
 */
import type { Metadata } from "next";
import { BRANCHES, CANADA_LEADERS, HEADQUARTERS, type ChurchLeader } from "@/lib/branches";
import { AboutNav } from "../AboutNav";
import { ImageSlot } from "../ImageSlot";
import { SocialIcon } from "../../SocialIcon";
import { DEPARTMENTS, departmentImage } from "@/lib/departments";

export const metadata: Metadata = {
  title: "Leaders & Departments | CMCM Canada",
  description: "The leaders and pastors of Christ Miracle Church Mission, and our ministries and departments.",
};

// These filenames match the leader's first name. Keep this list aligned with the
// files in public/about/leaders; a missing entry leaves the initials badge in place.
const LEADER_PHOTOS: Record<string, string> = {
  ayodele: "ayodele.jpg",
  timothy: "timothy.jpg",
  julius: "julius.jpg",
  kemi: "kemi.jpg",
  oluremi: "oluremi.jpg",
  // temitope: "temitope.jpg",
  // oluwatosin: "oluwatosin.jpg",
  // joseph: "joseph.jpg",
  // // olusina: "olusina.jpg",
  // abimbola: "abimbola.jpg",
  // christian: "christian.jpg",
};

const LEADER_TITLES = new Set(["pastor", "prophet", "mrs.", "mr.", "elder", "bishop", "rev."]);

function leaderPhoto(name: string) {
  const firstName = name
    .trim()
    .split(/\s+/)
    .find((word) => !LEADER_TITLES.has(word.toLowerCase().replace(/,$/, "")))
    ?.toLowerCase();
  const filename = firstName ? LEADER_PHOTOS[firstName] : undefined;
  return filename ? `/about/leaders/${filename}` : undefined;
}

export default function LeadersPage() {
  const president = HEADQUARTERS.president;
  const vicePresident = HEADQUARTERS.vicePresident;
  const listedPastors = new Set(CANADA_LEADERS.map((leader) => leader.name.trim().toLowerCase()));
  const branchLeadersNotYetListed: ChurchLeader[] = BRANCHES
    .filter((branch) => branch.pastor && !listedPastors.has(branch.pastor.trim().toLowerCase()))
    .map((branch) => ({
      name: branch.pastor!,
      role: "Pastor in charge",
      place: `${branch.city}, ${branch.region}`,
    }));
  const canadaLeaders = [...CANADA_LEADERS, ...branchLeadersNotYetListed];
  const renderCanadaLeader = (leader: ChurchLeader) => {
    const photo = leaderPhoto(leader.name);
    const initials = leader.name.split(/\s+/).filter((word) => !LEADER_TITLES.has(word.toLowerCase())).slice(0, 2).map((word) => word[0]).join("").toUpperCase();

    return (
      <article key={`${leader.name}-${leader.place}`} className="leader-card">
        {photo ? (
          <ImageSlot src={photo} alt={leader.name} ratio="1 / 1" round className="leader-photo" />
        ) : (
          <div className="leader-badge" aria-hidden="true">{initials}</div>
        )}
        <h3>{leader.name}</h3>
        <p className="leader-role">{leader.role}</p>
        {leader.place ? <p className="leader-place">{leader.place}</p> : null}
      </article>
    );
  };

  return (
    <>
      <section className="page-hero">
        <h1>Our Pastors and Leaders</h1>
        <p className="leaders-verse">And he gave some, apostles; and some, prophets; and some, evangelists; and some, pastors and teachers; for the perfecting of the saints, for the work of the ministry, for the edifying of the body of Christ.</p>
      </section>

      <div className="about-page">
        <AboutNav current="/about/leaders" />

        {/* Visionary leaders */}
        {president || vicePresident ? (
          <section aria-labelledby="visionary-title">
            <h2 id="visionary-title" className="about-title">Visionary Leaders</h2>
            <div className="leader-grid leader-grid-two">
              {president ? (
                <article className="leader-card leader-card-large">
                  <ImageSlot src="/about/prophet.jpg" alt={president} ratio="1 / 1" round className="leader-photo" />
                  <h3>{president}</h3>
                  <p className="leader-role">President, CMCM Worldwide</p>
                  {HEADQUARTERS.socials && HEADQUARTERS.socials.length > 0 ? (
                    <div className="about-links about-links-center">
                      {HEADQUARTERS.socials.map((s) => (
                        <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" className="leader-social-link" aria-label={`${president} on ${s.name}`} title={s.name}>
                          <SocialIcon name={s.name} />
                        </a>
                      ))}
                    </div>
                  ) : null}
                </article>
              ) : null}
              {vicePresident ? (
                <article className="leader-card leader-card-large">
                  <ImageSlot src="/about/mother.jpg" alt={vicePresident} ratio="1 / 1" round className="leader-photo" />
                  <h3>{vicePresident}</h3>
                  <p className="leader-role">Vice President, CMCM Worldwide</p>
                  {HEADQUARTERS.vicePresidentSocials && HEADQUARTERS.vicePresidentSocials.length > 0 ? (
                    <div className="about-links about-links-center leader-socials">
                      {HEADQUARTERS.vicePresidentSocials.map((s) => (
                        <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" className="leader-social-link" aria-label={`${vicePresident} on ${s.name}`} title={s.name}>
                          <SocialIcon name={s.name} />
                        </a>
                      ))}
                    </div>
                  ) : null}
                </article>
              ) : null}
            </div>
          </section>
        ) : null}

        {/* Pastors in charge, from branches.ts */}
        <section aria-labelledby="pastors-title">
          <h2 id="pastors-title" className="about-title">CMCM Canada Pastors</h2>
          <div className="canada-leaders-layout">
            <div className="canada-leaders-top">
              {canadaLeaders.slice(0, 2).map(renderCanadaLeader)}
            </div>
            <div className="canada-leaders-rest">
              {canadaLeaders.slice(2).map(renderCanadaLeader)}
            </div>
          </div>
          <p className="events-note">Find a branch&rsquo;s address and phone numbers on the <a href="/contact" className="text-link">Contact page</a>.</p>
        </section>

        {/* Ministries and departments */}
        <section id="departments" aria-labelledby="departments-title">
          <h2 id="departments-title" className="about-title">Ministries and Departments</h2>
          <div className="department-grid">
            {DEPARTMENTS.map((d) => (
              <article key={d.name} className="department-card">
                <ImageSlot src={departmentImage(d.image)} alt={d.name} ratio="3 / 2" />
                <div className="department-body">
                  <h3>{d.name}</h3>
                  <p>{d.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
