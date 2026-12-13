/**
 * The page about the Prophet and his wife (/about/prophet): "Meet our Father in the Lord" and "Meet our
 * Mother in Israel". The wording is written straight into this file, so to change it just edit the text.
 *
 * Pictures (save them in the public folder; each box stays an empty grey box until its file is there):
 *   public/about/prophet-portrait.jpg      the main portrait of the Prophet (square)
 *   public/about/prophet-seated.jpg        the Prophet seated (tall)
 *   public/about/prophet-and-wife.jpg      the Prophet and his wife together (tall)
 *   public/about/mother-portrait.jpg       Pastor Mrs. Folashade Adebisi (tall)
 */
import type { Metadata } from "next";
import { HEADQUARTERS } from "@/lib/branches";
import { AboutNav } from "../AboutNav";
import { ImageSlot } from "../ImageSlot";

export const metadata: Metadata = {
  title: "The Prophet & His Wife | CMCM Canada",
  description: "Meet Prophet Peter Abiola Adebisi, founder and president of Christ Miracle Church Mission Worldwide, and Pastor Mrs. Folashade Adebisi.",
};

const SUBDIVISIONS: { name: string; note?: string }[] = [
  { name: "Champion of Fire Television (CFTV)" },
  { name: "Champion of Fire Bible Institute", note: "equipping leaders for the work of the ministry" },
  { name: "Youth for Christ" },
  { name: "CMCM Radio", note: "with the National Broadcasting Commission (NBC) approving a state-of-the-art 90.7FM station in Lagos" },
  { name: "A Football Club", note: "sponsored by the Prophet himself to help youth exhibit their talents" },
];

export default function ProphetPage() {
  return (
    <>
      <section className="page-hero">
        <h1>The Prophet &amp; His Wife</h1>
        <p>Meet our Father in the Lord and our Mother in Israel</p>
      </section>

      <div className="about-page">
        <AboutNav current="/about/prophet" />

        {/* Father in the Lord */}
        <section aria-labelledby="father-title">
          <h2 id="father-title" className="about-title">Meet Our Father in the Lord</h2>
          <div className="about-two-col about-two-col-top">
            <div className="about-text">
              <h3 className="about-subtitle about-subtitle-left">Prophet Peter Abiola Adebisi: A Visionary Leader, Prophet, and Founder of a Global Ministry</h3>
              <p>Prophet Peter Abiola Adebisi is a prophetic voice to his generation, a visionary leader, and the Founder and President of Christ Miracle Church Mission (CMCM) Worldwide and Champion of Fire Ministry, a contemporary and fast-growing church with a network of branches across Nigeria and in the diaspora . His life’s work is a powerful testament to God’s transformative grace, turning a humble beginning into a global platform for deliverance, salvation, and the restoration of lives.</p>
              <h3 className="about-subtitle about-subtitle-left">Early Life and the Call to Ministry</h3>
              <p>Born into a royal lineage in Ila Orogun, Osun State to the late Mr. Tijani and Mrs. Tejumola Adebisi, Prophet Abiola experienced a humble beginning. His parents, a palm wine tapper and a seller, struggled financially despite their best efforts, a reality that instilled in him a deep understanding of poverty and a lifelong passion for empowering the less privileged.</p>
              <p>With a dream of becoming a Human Rights Lawyer, he studied at the Oyo State College of Art and Science (OSCAS), now the School of Science, in Ile-Ife. He was known to be a lively and generous rascal and a passionate footballer, earning him the nickname “Algeria.” However, even in his youth, his life was marked by extraordinary prophetic inclinations. He would share detailed visions about the lives of others, which would come to pass with stunning accuracy, yet he remained unaware of his divine calling.</p>
            </div>
            <ImageSlot src="/about/prophet.jpg" alt="Portrait of Prophet Peter Abiola Adebisi" ratio="1 / 1" className="image-framed" />
          </div>
        </section>

        {/* The turning point and the growth of the ministry */}
        <section className="about-band">
          <div className="about-two-col about-two-col-top">
            <ImageSlot src="/about/prophet-peter.jpg" alt="Prophet Peter Abiola Adebisi seated" ratio="3 / 4" />
            <div className="about-text">
              <p>His true turning point came through a profound encounter. Initially, he and his friends attended a crusade led by the renowned prophet, Obadare, with the intention of showing disregard to the gospel. However, the power of God arrested Abiola, and he found himself unable to leave the arena. This experience, coupled with a series of undeniable visions, led him to seek counsel from Prophet Obadare, who declared that God had called him to be a worldwide prophet whose influence would transcend national borders.</p>
              <p>In 1987, at the age of 24, Abiola's divine calling was sealed. While in the midst of friends, he saw heaven open and fire descend upon him. He heard the voice of God declare, “I have given you the power of Peter.” Suddenly, he lost his eyesight and was rendered incapacitated. It was during this travail that he gave his life to Christ, and God began to reveal the ministry He had set in his hand for the deliverance, salvation, and transformation of many lives.</p>
              <h3 className="about-subtitle about-subtitle-left">The Birth and Growth of a Global Ministry</h3>
              <p>After regaining his eyesight, the young prophet devoted himself entirely to prayer and fasting. Led by God, he moved from Ile-Ife to Akure, where he was received into the residence of Mrs. Adegbola and officially started the ministry of Christ Miracle Church Mission on March 13, 1989, with the inaugural meeting held in a garage. After building the ministry to an enviable status in Akure for over eight years, he received divine instruction to leave everything and head to Lagos.</p>
              <p>This led to a powerful Night Vigil in January 1995, which saw many lives touched by God's power, and the Lagos branch was formally established on September 27, 1996. The church’s International Headquarters in Lagos remains the hub of a global movement.</p>
            </div>
          </div>
        </section>

        {/* Marriage, ministries, social impact */}
        <section className="about-band about-band-blue">
          <div className="about-two-col about-two-col-top">
            <div className="about-text">
              <p>Today, the ministry has expanded into various subdivisions, including:</p>
              <ul className="about-list">
                {SUBDIVISIONS.map((s) => (
                  <li key={s.name}>
                    <strong>{s.name}</strong>
                    {s.note ? `, ${s.note}` : ""}
                  </li>
                ))}
              </ul>
              <h3 className="about-subtitle about-subtitle-left">A Life of Social Impact and Community Service</h3>
              <p>Prophet Adebisi's ministry extends beyond the pulpit and is characterized by a profound commitment to social responsibility. His understanding of poverty fuels his passion for empowering others. He has spearheaded a scholarship program that has assisted over 1,000 families, with a vision to reach 5,000, presenting educational grants ranging from #200,000 to over #1 million to support members' educational pursuits.</p>
              <p>During the COVID-19 pandemic, he donated a huge sum to state governments in the Southwest to help alleviate the suffering of the masses, demonstrating the church's role as a social pillar. This dual approach of spiritual and social empowerment defines his leadership, fostering self-reliance and community development.</p>
              <h3 className="about-subtitle about-subtitle-left">A Visionary Leader</h3>
              <p>Prophet Peter Abiola Adebisi is happily married to his beloved wife, a powerful woman of God, Pastor (Mrs.) Folashade Olatunbosun Adebisi, and they are blessed with children. His life's message, rooted in the power of love and God's spoken word, continues to resonate, offering hope and transformation to a world in need.</p>
              
            </div>
            <ImageSlot src="/about/prophet-and-mama.jpg" alt="Prophet Peter Abiola Adebisi and Pastor Mrs. Folashade Adebisi" ratio="3 / 4" />
          </div>
        </section>

        {/* Mother in Israel */}
        <section aria-labelledby="mother-title">
          <h2 id="mother-title" className="about-title">Meet Our Mother in Israel</h2>
          <div className="about-two-col about-two-col-top">
            <ImageSlot src="/about/mother.jpg" alt="Portrait of Pastor Mrs. Folashade Olatunbosun Adebisi" ratio="4 / 5" />
            <div className="about-text">
              <h3 className="about-subtitle about-subtitle-left">Pastor (Mrs.) Folashade Olatunbosun Adebisi</h3>
              <p>Pastor (Mrs.) Folashade Olatunbosun Adebisi is the Vice President of Christ Miracle Church Mission Worldwide and the beloved wife of Prophet Peter Abiola Adebisi. A powerful woman of God, she is blessed with children together with the Prophet.</p>
              <p>She heads the CMCM Eagle Women Ministry.</p>
              <a href="/about/leaders" className="btn-small">See all our leaders</a>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
