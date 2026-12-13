/**
 * The website's Contact page (/contact): a message form, then every branch with its pastor, address,
 * phone numbers, email and links. The branches come from src/lib/branches.ts (the same details as the
 * app). The international headquarters is not listed here.
 */
import type { Metadata } from "next";
import { BRANCHES, phoneLink } from "@/lib/branches";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact | CMCM Canada",
  description: "Send a message to Christ Miracle Church Mission Canada, or find the address, pastor and phone number of a branch near you.",
};

export default function ContactPage() {
  return (
    <>
      <section className="page-hero">
        <h1>Contact Us</h1>
        <p>We would love to hear from you.</p>
      </section>

      <div className="events-page">
        <section className="contact-card" aria-labelledby="contact-form-title">
          <h2 id="contact-form-title" className="events-heading" style={{ marginTop: 0 }}>Send us a message</h2>
          <ContactForm branches={BRANCHES.map((b) => b.name)} />
        </section>

        <h2 className="events-heading" id="branches">Our branches</h2>
        <div className="branch-grid">
          {BRANCHES.map((b, index) => (
            <article key={b.name} id={`branch-${index}`} className="branch-card">
              <h3>{b.name}</h3>
              <p className="branch-city">{b.city}, {b.region}</p>

              {b.pastor ? (
                <p className="branch-line">
                  <strong>Pastor in charge</strong>
                  {b.pastor}
                </p>
              ) : null}

              <p className="branch-line">
                <strong>Address</strong>
                {b.address}{" "}
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.mapsQuery)}`} target="_blank" rel="noopener noreferrer" className="text-link">Directions</a>
              </p>

              {b.contacts && b.contacts.length > 0 ? (
                <div className="branch-line">
                  <strong>Phone</strong>
                  <ul className="branch-list">
                    {b.contacts.map((c) => (
                      <li key={`${c.name}-${c.phone}`}>
                        {c.name}: <a href={phoneLink(c.phone)} className="text-link">{c.phone}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {b.emails && b.emails.length > 0 ? (
                <div className="branch-line">
                  <strong>Email</strong>
                  <ul className="branch-list">
                    {b.emails.map((email) => (
                      <li key={email}><a href={`mailto:${email}`} className="text-link">{email}</a></li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {b.socials && b.socials.length > 0 ? (
                <div className="branch-links">
                  {b.socials?.map((s) => (
                    <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" className="pill">{s.name}</a>
                  ))}
                </div>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
