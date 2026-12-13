import type { Metadata } from "next";
import { BRANCHES, phoneLink } from "@/lib/branches";
import { SocialIcon } from "./SocialIcon";
import { ScrollReveal } from "./ScrollReveal";
import "./globals.css";

export const metadata: Metadata = {
  title: "CMCM Canada",
  description: "Christ Miracle Church Mission Canada",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const footerBranch = BRANCHES[0];

  return (
    <div className="public-site">
        <ScrollReveal />
        {/* FLOATING TRANSPARENT HEADER */}
        <header className="main-header">
          <a href="/">
            <img 
              src="https://iburuj1yfvzpdtt7.public.blob.vercel-storage.com/logo.png" 
              alt="CMCM Canada Logo" 
              className="header-logo logo-flip" 
            />
          </a>

          {/* Menu button for phones and tablets. It is a checkbox, so it works without any JavaScript:
              the transparent box sits on top of the three bars and is what gets tapped. */}
          <input type="checkbox" id="nav-toggle" className="nav-toggle" aria-label="Open the menu" />
          <label htmlFor="nav-toggle" className="nav-burger" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
          </label>

          <nav className="header-nav">
            <a href="/">Home</a>
            <a href="/about">About Us</a>
            <a href="/events">Programs</a>
            <a href="/resources">Resources</a>
            <a href="/giving">Give Online</a>
            <a href="/gallery">Gallery</a>
            <a href="/community">Community</a>
            <a href="/contact">Contact Us</a>
          </nav>
        </header>
        
        {/* PAGE CONTENT */}
        <main>{children}</main>

        {/* GLOBAL FOOTER */}
        <footer className="site-footer">
          <div className="footer-container">
            
            <div className="footer-col">
              <img 
                src="https://iburuj1yfvzpdtt7.public.blob.vercel-storage.com/logo.png" 
                alt="CMCM Canada Logo" 
                className="footer-logo" 
              />
              <p className="footer-text">
                Experience the life-changing presence of God.
              </p>
            </div>

            <div className="footer-col">
              <h4 className="footer-heading">Quick Links</h4>
              <a href="https://www.youtube.com/@cmcmcanadakingsassembly8558/streams" target="_blank" rel="noopener noreferrer" className="footer-link">Sermons</a>
              <a href="/about" className="footer-link">About Us</a>
              <a href="/events" className="footer-link">Programs</a>
              <a href="/giving" className="footer-link">Give Online</a>
            </div>

            <div className="footer-col">
              <h4 className="footer-heading">Contact Us</h4>
              Christ Miracle Church Mission Canada
              {footerBranch ? <p className="footer-text">{footerBranch.address}</p> : null}
              {/* {footerBranch?.emails?.map((email) => (
                <a key={email} href={`mailto:${email}`} className="footer-link">{email}</a>
              ))}
              {footerBranch?.contacts?.map((contact) => (
                <a key={`${contact.name}-${contact.phone}`} href={phoneLink(contact.phone)} className="footer-link">
                  {contact.phone}
                </a>
              ))} */}
            </div>

            <div className="footer-col">
              <h4 className="footer-heading">Follow Us</h4>
              <div className="footer-socials">
                {footerBranch?.socials?.map((social) => (
                  <a key={social.name} href={social.url} target="_blank" rel="noopener noreferrer" className="footer-social-link" aria-label={`CMCM ${social.name}`} title={social.name}>
                    <SocialIcon name={social.name} />
                  </a>
                ))}
              </div>
            </div>

          </div>

          <div className="footer-bottom">
            <p>&copy; {new Date().getFullYear()} Christ Miracle Church Mission Canada. All rights reserved.</p>
          </div>
        </footer>

    </div>
  );
}
