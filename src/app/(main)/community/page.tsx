/**
 * The website's Community page (/community): CMCM Canada's community work.
 * An introduction, the service mission with a photo, four program cards, and a call to action.
 * The wording is written straight into this file, so to change it just edit the text below.
 *
 * Pictures (both optional: the page still looks right without them):
 *   public/community/hero.jpg      a wide photo shown faintly behind the title at the top
 *   public/community/mission.jpg   the photo beside "Our service mission"
 */
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Community | CMCM Canada",
  description: "Faith in action: CMCM Canada's free programs for children and youth, women, skills and careers, and community education and support.",
};

const HERO_IMAGE = "/community/hero.jpg";
const MISSION_IMAGE = "/community/mission.jpg";

// Simple outline icons (24 x 24), drawn in the page's amber color.
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg className="community-icon" viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const PROGRAMS: { title: string; text: string; icon: ReactNode }[] = [
  {
    title: "Children and youth development",
    text: "Through our summer camp, youth meetups, and mentorship programs, young people have a safe space to learn, build lasting friendships, and grow their confidence. We use fun, age-appropriate activities to teach teamwork, build leadership skills, and encourage positive life choices.",
    icon: (
      <Icon>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </Icon>
    ),
  },
  {
    title: "Women's empowerment and connection",
    text: "We bring women together through regular gatherings and workshops centered around peer support, mutual encouragement, and practical learning. These comfortable sessions focus on well-being, personal growth, helping women build strong, supportive networks with one another.",
    icon: (
      <Icon>
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
      </Icon>
    ),
  },
  {
    title: "Skills development and career exploration",
    text: "Our skills-building sessions connect you directly with professionals and tradespeople who share real-world knowledge and career advice. We open doors to exciting future fields—like the skilled trades, technology, and cybersecurity—so participants can make confident, informed choices about their careers.",
    icon: (
      <Icon>
        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" />
      </Icon>
    ),
  },
  {
    title: "Community education and support",
    text: "We host easy-to-understand information sessions on legal rights, mental health, and the everyday challenges that families face. By bringing in knowledgeable guest speakers and sharing helpful community resources, we give people the tools to make informed decisions and know exactly where to turn when they need an extra hand.",
    icon: (
      <Icon>
        <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      </Icon>
    ),
  },
];

export default function CommunityPage() {
  return (
    <>
      {/* The banner: a navy layer over the optional photo, so the white text is always easy to read. */}
      <section className="page-hero community-hero" style={{ backgroundImage: `linear-gradient(rgba(26, 54, 93, 0.84), rgba(26, 54, 93, 0.84)), url(${HERO_IMAGE})` }}>
        <h1>CMCM Canada in the Community</h1>
        <p className="community-tagline">Faith in action – opportunities for our community</p>
      </section>

      <div className="community-page">
        <p className="community-intro">
          We bring people together through free programs that support learning, well-being, and community connection. While our work proudly focuses on uplifting Black children, youth, women, and families, our doors are open and welcoming to the wider community. Backed by dedicated volunteers and local partners, we break down barriers to information, teach practical skills, and create real opportunities for everyone to participate, connect, and grow.
        </p>

        <section className="community-mission" aria-labelledby="mission-title">
          <div className="community-photo" role="img" aria-label="Women from CMCM Canada together at a community event" style={{ backgroundImage: `url(${MISSION_IMAGE})` }} />
          <div className="community-mission-text">
            <h2 id="mission-title">Our service mission</h2>
            <p>
              Inspired by the love of Christ, CMCM Community Service Canada (CMCMCS) is dedicated to extending God&rsquo;s love beyond the walls of the church. We believe in practical compassion, supporting widows, the elderly, and families in need through financial empowerment, health evangelism, and educational support.
            </p>
          </div>
        </section>

        <div className="community-grid">
          {PROGRAMS.map((p) => (
            <article key={p.title} className="community-card">
              {p.icon}
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </article>
          ))}
        </div>
      </div>

      <section className="community-cta">
        <h2>Ready to get involved or learn more</h2>
        <a href="/contact" className="community-cta-button">Partner With Us</a>
      </section>
    </>
  );
}
