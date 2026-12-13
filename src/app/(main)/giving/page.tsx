/**
 * The website's Give Online page (/giving). The giving details come from src/lib/giving.ts (the same
 * details as the app): one card for each purpose, and a Copy button beside every line. There are no
 * online payments: people copy the details into their own banking app.
 */
import type { Metadata } from "next";
import { GIVING_OPTIONS } from "@/lib/giving";
import { CopyButton } from "./CopyButton";

export const metadata: Metadata = {
  title: "Give Online | CMCM Canada",
  description: "Give to Christ Miracle Church Mission Canada: offering, tithes, donations, welfare and the building project.",
};

export default function GivingPage() {
  return (
    <>
      <section className="page-hero">
        <h1>Give Online</h1>
        <p>Thank you for your generosity and your support of the work of the ministry.</p>
      </section>

      <div className="events-page">
        <p className="giving-intro">Choose what your gift is for, then copy the details into your banking app. For an Interac e-Transfer, send it to the email shown.</p>

        <div className="giving-grid">
          {GIVING_OPTIONS.map((option) => (
            <section key={option.title} className="giving-card">
              <h2>{option.title}</h2>
              <dl>
                {option.fields.map((field) => (
                  <div key={field.k} className="giving-row">
                    <div className="giving-detail">
                      <dt>{field.k}</dt>
                      <dd>{field.v}</dd>
                    </div>
                    <CopyButton value={field.v} label={field.k} />
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>

        <p className="events-note">Questions about giving? <a href="/contact" className="text-link">Contact us</a> and we will help.</p>
      </div>
    </>
  );
}
