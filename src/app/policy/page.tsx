import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | CMCM",
  description: "How Christ Miracle Church Mission Worldwide handles information in its mobile app.",
  robots: { index: true, follow: true },
};

const sectionClass = "mt-8";
const headingClass = "text-lg font-semibold text-[#0B1F44]";
const paragraphClass = "mt-3 leading-7 text-slate-700";
const listClass = "mt-3 list-disc space-y-2 pl-6 leading-7 text-slate-700";

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-[#f4f6fb] px-4 py-10 text-[#1b2a47] sm:px-6 sm:py-16">
      <article className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white px-5 py-8 shadow-sm sm:px-10 sm:py-12">
        <header className="border-b border-slate-200 pb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#526b91]">Christ Miracle Church Mission Worldwide</p>
          <h1 className="mt-3 font-serif text-3xl font-semibold text-[#0B1F44] sm:text-4xl">Privacy Policy</h1>
          <p className="mt-3 text-sm text-slate-500">Last updated: November 13, 2026</p>
        </header>

        <p className="mt-6 leading-7 text-slate-700">
          This policy explains how CMCM handles information when you use the CMCM mobile app.
        </p>

        <section className={sectionClass}>
          <h2 className={headingClass}>Information you provide</h2>
          <ul className={listClass}>
            <li><strong>Prayer requests:</strong> the request text is required; your name and phone number or email are optional. You can send a request without identifying yourself. Please share personal or sensitive details only if you are comfortable doing so.</li>
          </ul>
        </section>

        <section className={sectionClass}>
          <h2 className={headingClass}>Information stored on your device</h2>
          <p className={paragraphClass}>
            The app saves preferences locally on your device, such as the name you choose to display, language, text size, theme, hymn favorites and history, devotion reading status, and notification settings. Program and devotion reminders are scheduled on your device. These preferences and reminders are not sent to CMCM’s server by the app. Removing the app or clearing its data removes locally stored information and scheduled reminders.
          </p>
        </section>

        <section className={sectionClass}>
          <h2 className={headingClass}>How we use information</h2>
          <ul className={listClass}>
            <li>To receive and respond to prayer requests.</li>
            <li>To provide church programs, devotions, and related app content.</li>
            <li>To prevent spam and keep the app and its services working reliably.</li>
          </ul>
          <p className={paragraphClass}>Prayer requests are available only to authorized CMCM personnel who handle them; they are not displayed publicly. They remain in the system until deleted by CMCM.</p>
        </section>

        <section className={sectionClass}>
          <h2 className={headingClass}>Service providers and external services</h2>
          <p className={paragraphClass}>
            CMCM uses service providers to deliver app content, receive prayer requests, and host program images. Program images are hosted by Cloudinary and may be viewable by anyone who can access their image links. The app may also display YouTube streams or open third-party services such as Bible.com, social networks, video meeting services, and maps. Those services may collect information under their own privacy policies when you view or use their content.
          </p>
          <p className={paragraphClass}>CMCM does not sell personal information submitted through the app.</p>
        </section>

        <section className={sectionClass}>
          <h2 className={headingClass}>Your choices and requests</h2>
          <p className={paragraphClass}>
            You may leave your name and contact details blank when sending a prayer request, turn notifications on or off in the app or your device settings, and contact CMCM to request access to, correction of, or deletion of information you provided. We may need enough information to identify the relevant request before acting on it.
          </p>
        </section>

        <section className={sectionClass}>
          <h2 className={headingClass}>Contact</h2>
          <p className={paragraphClass}>
            For privacy questions or requests, email <a className="font-medium text-[#1B3A6B] underline underline-offset-2" href="mailto:admin@cmcmworldwide.com">admin@cmcmworldwide.com</a>.
          </p>
        </section>
      </article>
    </main>
  );
}
