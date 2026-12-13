/**
 * The website's Resources page (/resources): watch KING TV, share a testimony, send a prayer
 * request. The wording is written straight into this file. The channel link is in src/lib/resourcesConfig.ts.
 *
 * Picture: the existing public/about/departments/king.jpg image is used for KING TV.
 */
import type { Metadata } from "next";
import { APP_LINKS, KING_TV_URL } from "@/lib/resourcesConfig";
import { ImageSlot } from "../about/ImageSlot";
import { StoreButton } from "../StoreButton";
import { PrayerForm, TestimonyForm } from "./ResourceForms";

export const metadata: Metadata = {
  title: "Resources | CMCM Canada",
  description: "Watch KING TV, get the CMCM app, share your testimony or send a prayer request to Christ Miracle Church Mission Canada.",
};

const STEPS = [
  "Open YouTube on your phone, tablet, computer or smart TV.",
  `Search for “KING TV”, or use the button below to go straight to the channel.`,
  "Press Subscribe, then tap the bell, so you are told when we go live.",
];

export default function ResourcesPage() {
  return (
    <>
      <section className="page-hero">
        <h1>Resources</h1>
        <p>Everything to help you grow in faith and stay connected</p>
      </section>

      <div className="about-page">
        {/* Watch KING TV */}
        <section id="watch" className="resource-section" aria-labelledby="watch-title">
          <h2 id="watch-title" className="resource-title">Watch KING TV</h2>
          <div className="about-two-col resource-watch-layout">
            <div className="about-text">
              <p>Join our services and programs online on our YouTube channel, wherever you are.</p>
              <h3 className="about-subtitle about-subtitle-left">Set up to watch</h3>
              <ol className="steps">
                {STEPS.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
              <p className="resource-tip">Watching on a TV? Open the YouTube app on your smart TV, or cast from your phone to the TV. Service times are on the <a href="/events" className="text-link">Events page</a>.</p>
              <a href={KING_TV_URL} target="_blank" rel="noopener noreferrer" className="btn-small btn-small-solid resource-button">Open KING TV on YouTube</a>
            </div>
            <ImageSlot src="/about/departments/king.jpg" alt="KING TV" ratio="16 / 9" />
          </div>
        </section>

        {/* Get the app */}
        <section id="app" className="about-band resource-section" aria-labelledby="app-title">
          <div className="about-two-col">
            <ImageSlot src="/light.png" alt="CMCM Canada app" ratio="1 / 1" className="resource-phone" />
            <div className="about-text">
              <h2 id="app-title" className="resource-title">Get the CMCM app</h2>
              <p>Keep the church close wherever you are. Find live services, hymns, devotion reminders, prayer requests, branch details and more in the CMCM Canada app.</p>
              <div className="store-buttons">
                <StoreButton label="Download on the" store="App Store" url={APP_LINKS.ios} />
                <StoreButton label="Get it on" store="Google Play" url={APP_LINKS.android} />
              </div>
            </div>
          </div>
        </section>

        {/* Testimony and prayer request, side by side on a wide screen */}
        <div className="forms-grid">
          <section id="testimony" className="contact-card" aria-labelledby="testimony-title">
            <h2 id="testimony-title" className="resource-title">Share a testimony</h2>
            <p className="resource-lead">Has God done something wonderful in your life? Share it, and encourage others.</p>
            <TestimonyForm />
          </section>
          <section id="prayer" className="contact-card" aria-labelledby="prayer-title">
            <h2 id="prayer-title" className="resource-title">Prayer request</h2>
            <p className="resource-lead">We would be glad to pray with you. Tell us how we can pray for you.</p>
            <PrayerForm />
          </section>
        </div>
      </div>
    </>
  );
}
