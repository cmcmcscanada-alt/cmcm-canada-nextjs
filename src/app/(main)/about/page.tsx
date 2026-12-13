/**
 * The main About page (/about): the history of CMCM Canada, the vision, mission and core value, and a
 * picture gallery. The wording is written straight into this file, so to change it just edit the text.
 *
 * Pictures (save them in the public folder; each box stays an empty grey box until its file is there):
 *   public/about/history.jpg                    a portrait beside the history (square)
 *   public/about/vision.jpg                     the picture beside the vision (wide)
 *   public/about/gallery-1.jpg, gallery-2.jpg…  the "CMCM Canada in pictures" photos. Change GALLERY_PHOTOS
 *                                               below to show more or fewer boxes.
 */
import type { Metadata } from "next";
import { AboutNav } from "./AboutNav";
import { ImageSlot } from "./ImageSlot";

export const metadata: Metadata = {
  title: "About Us | CMCM Canada",
  description: "The history of Christ Miracle Church Mission Canada, and our vision, mission and core value.",
};

const GALLERY_PHOTOS = 12;

// The first four paragraphs sit beside the portrait.
const INTRO = [
  "Christ Miracle Church Mission (CMCM) Worldwide has a vision to spread the gospel of the Lord Jesus Christ all over the world. As a prophetic ministry movement with divine mandate to liberate people of GOD from oppressions of the devil, and deliver those in bondage of the wickedness by the power of Almighty GOD, the movement started and continues to extend into many places by the leading of Holy Spirit.",
  "Evident from the ethos of CMCM (WorldWide), “We are spreading all over the world” is speaking, Prophet Peter Abiola Adebisi (PPAA) spoke into existence, with birthing of several branches around the world.",
  "It is my believe that at a time earlier than the time of my discussion with the prophet, the conception had taken place in the spirit , and this manifestation was to physically lay the foundation for the mission of the mandate on earth ,as provided in the word of GOD: in Habakkuk 2:3 “ For the vision is yet for an appointed time, but at the end it shall speak, and not lie: though it tarry, wait for it; because it will surely come, it will not tarry”.",
  "This project has come in fulfilment of the vision and the power of creation established through book of Jeremiah 1:5 “5 Before I formed thee in the belly, I knew thee; and before thou camest forth out of the womb I sanctified thee, and I ordained thee a prophet unto the nations”.",
];

const HISTORY = [
  "Exactly May 4th, 2015, the time finally came when the Oracle of God, the President of CMCM Worldwide, Prophet Peter Abiola Adebisi stormed Ontario powerfully in company of Pastor Sunday Olasehinde (UK), being a sent man, and in pursuit of claiming the land for the Kingdom of GOD.  During his stay of three days visit, he made the pronouncement where we were standing that “The LORD gives unto CMCM as we walked on it, and around other cities (Brampton, Mississauga, York dale) within GTA (Greater Toronto Area).",
  "In the year 2015 comes the turn of establishing the CMCM Canada by instruction received from our Father in the Lord, the Prophet asking for the incorporation of the branch and breaking the ground in Canada. To God be the Glory, the process started and this marked entrant of CMCM in Canada.  The Church then received its full status under the Canada Not for profit act in March 2016. Hallelujah!!!.",
  "As a branch to the vine, CMCM headquarters has been nurturing Canada branch to enable it start active worship and impacting its hosting community, while searching for a place to use for meeting, the inaugural worship service took place in December 24th, 2017 with not less than fifteen members in attendance at the residence of Elder Ogunseye Kunle (Hurontario, Mississauga).",
  "CMCM Canada then secured a facility for formal worship place at Brampton recreational centers at 30 Loafers Lake lane, and later moved to 44 Earnscliffe both locations in Brampton.",
  "As the work of the ministry expanded, and highlighted with evident growth by the hands of Almighty GOD of CMCM upon the church, the project to acquire a befitting worship place was launched and we actively searched from June 2018, all experiences in the course of the search provided a proof that the hand of Jehovah manifested and helped us in finding a worthy and befitting place on February with all processing and closing concluded in May 23rd, 2019.",
  "To the glory of almighty GOD, We were blessed to establish our first permanent worship facility at 1770 Albion Road, Unit 41, Etobicoke, Ontario. Today, we proudly serve our community from our new location at 1780 Albion Road, Unit 3 & 4, Etobicoke, ON M9V 1C1.",
  "We have unto this day lifted up our holy hand unto GOD and in thanksgiving for this fulfilment. It is our declaration that according to Matthew 16:18-19 “And I say also unto thee, that thou art Peter, and upon this rock I will build my church; and the gates of hell shall not prevail against it.",
  "19 And I will give unto thee the keys of the kingdom of heaven: and whatsoever thou shalt bind on earth shall be bound in heaven: and whatsoever thou shalt loose on earth shall be loosed in heaven.",
];

const MISSION = [
  "To reach out and enlarge the body of Jesus Christ worldwide, all to the glory of God, and hence, celebrate God's presence in worship and magnify Him- Psalm 34:4; 60:31.",
  "To communicate His Word through Evangelism - Matthew 28:19-20; Mark 16:16.",
  "To reach and preach to the world, thereby, educating children of God through discipleship - Luke 14:25-27, 33; Matthew 10:42.",
  "To make love the cardinal focus in the service of God and mankind - Matthew 23:27-40.",
];

export default function AboutPage() {
  return (
    <>
      <section className="page-hero">
        <h1>About CMCM Canada</h1>
        <p>Our God is able!</p>
      </section>

      <div className="about-page">
        <AboutNav current="/about" />

        {/* History */}
        <section aria-labelledby="history-title">
          <h2 id="history-title" className="about-title">Christ Miracle Church Mission “King&rsquo;s Assembly” Ontario, Canada</h2>
          <div className="about-two-col">
            <ImageSlot src="/about/prophet-portrait.jpg" alt="A portrait of Prophet Peter Abiola Adebisi" ratio="1 / 1" />
            <div className="about-text">
              {INTRO.map((p) => (
                <p key={p.slice(0, 30)}>{p}</p>
              ))}
            </div>
          </div>
          <div className="about-text about-text-wide">
            {HISTORY.map((p) => (
              <p key={p.slice(0, 30)}>{p}</p>
            ))}
            <p className="about-amen">OUR GOD IS ABLE!!! Praise ye the LORD!!!</p>
          </div>
        </section>

        {/* Vision, mission and core value */}
        <section className="about-band" aria-labelledby="vision-title">
          <h2 id="vision-title" className="about-title">Vision, Mission and Core Value</h2>
          <div className="about-two-col">
            <ImageSlot src="/about/vision.avif" alt="Our vision" ratio="4 / 3" />
            <div className="about-text about-centered">
              <h3 className="about-subtitle">Vision</h3>
              <p>We are spreading the gospel of our Lord Jesus Christ all over the world for the salvation of the souls of God&apos;s people. We reach out to all the local environments of 168 countries through tele/electronic coverage via the satellite outstation and the internet. We also network with friendly ministries worldwide to realize our goals. We bring the representatives of these partakers in the grace of our Lord Jesus Christ from the 168 countries to congregate at the CMCM Headquarters.</p>
            </div>
          </div>
          <div className="values-grid">
            <div className="value-card">
              <h3 className="about-subtitle">Mission</h3>
              <ul>
                {MISSION.map((m) => (
                  <li key={m.slice(0, 30)}>{m}</li>
                ))}
              </ul>
            </div>
            <div className="value-card value-card-center">
              <h3 className="about-subtitle">Our Core Value</h3>
              <p className="core-value">Our God is able!</p>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
