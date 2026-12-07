import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../Header";
import Footer from "../Footer";
import PageHero from "./PageHero";
import { getCampaigns, getDonations, getVolunteers } from "../../../data/storage";
import "./Pages.css";

// Counts up from 0 when the number scrolls into view.
function CountUp({ value, prefix = "", suffix = "" }) {
  const [shown, setShown] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let frame;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const step = (t) => {
        const k = Math.min(1, (t - start) / 1200);
        setShown(Math.round(value * (1 - Math.pow(1 - k, 3))));
        if (k < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);
  return (
    <span ref={ref}>
      {prefix}
      {shown.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

const STORIES = [
  { img: "images/Education1.webp", tag: "Education", title: "Riya reads her first book", text: "Riya, 9, from a slum in Ahmedabad had never owned a book. After six months in our evening classes she reads in Gujarati and English, and wants to become a teacher." },
  { img: "images/food1.webp", tag: "Food", title: "No empty plates in Vatva", text: "During the monsoon, 120 daily-wage families lost work. Monthly ration kits from donors like you kept every child fed until work came back." },
  { img: "images/healthcare1.webp", tag: "Healthcare", title: "A camp that caught it early", text: "At a free camp in Vadodara our doctors found high blood pressure in 37 people who had never been checked. All of them now get regular medicines." },
  { img: "images/flood1.webp", tag: "Shelter", title: "Back home after the flood", text: "When the river rose, 46 families lost their homes. Relief kits came in 24 hours, and repair support helped them move back within two months." },
];

const MILESTONES = [
  ["2019", "Started with 12 volunteers and one evening class in Ahmedabad."],
  ["2020", "Fed 8,000+ families during the lockdown with ration kits."],
  ["2022", "First free health camps in Vadodara and Surat."],
  ["2023", "Monthly donor programme and digital certificates launched."],
  ["2024", "Flood relief across 6 villages; 1,000+ volunteers registered."],
  ["2026", "Online donations with verified receipts and live campaign tracking."],
];

/* ================================
   IMPACT PAGE
   Numbers (from the website's own data where possible), stories,
   where the money goes, and our journey.
================================ */
function Impact() {
  const donations = getDonations().filter((d) => d.status === "Completed");
  const raisedOnline = donations.reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
  const campaigns = getCampaigns();
  const campaignRaised = campaigns.reduce((sum, c) => sum + (Number(c.raised) || 0), 0);
  const supporters = campaigns.reduce((sum, c) => sum + (Number(c.supporters) || 0), 0);

  const numbers = [
    { value: Math.max(campaignRaised, raisedOnline), prefix: "₹", label: "Raised for active causes" },
    { value: supporters + donations.length, label: "Supporters & donations" },
    { value: campaigns.filter((c) => c.status === "Active").length, label: "Active campaigns" },
    { value: 1200 + getVolunteers().length, suffix: "+", label: "Volunteers registered" },
  ];

  return (
    <>
      <Header />
      <main className="xp">
        <PageHero
          eyebrow="TRANSPARENCY • RESULTS • STORIES"
          title="Our"
          highlight="Impact"
          text="What your kindness has done so far, and exactly where every rupee goes."
          image="images/hero2.webp"
          crumbs="Our Impact"
        />

        <section className="xp-container xp-numbers">
          {numbers.map((n) => (
            <div key={n.label} className="xp-number">
              <strong>
                <CountUp value={n.value} prefix={n.prefix} suffix={n.suffix} />
              </strong>
              <span>{n.label}</span>
            </div>
          ))}
        </section>

        <section className="xp-container xp-section">
          <div className="xp-head">
            <div>
              <span className="xp-eyebrow xp-eyebrow--dark">REAL STORIES</span>
              <h2>Lives your donations changed</h2>
            </div>
            <Link to="/campaigns" className="xp-link">Support a campaign →</Link>
          </div>
          <div className="xp-stories">
            {STORIES.map((s, i) => (
              <article key={s.title} className="xp-story" style={{ animationDelay: `${i * 80}ms` }}>
                <img src={s.img} alt="" loading="lazy" />
                <div>
                  <span className="xp-tag">{s.tag}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="xp-band">
          <div className="xp-container xp-split">
            <div>
              <span className="xp-eyebrow">WHERE YOUR MONEY GOES</span>
              <h2>85 paise of every rupee reaches the ground</h2>
              <p>We publish this split every year. Our accounts are audited, and the annual report is available on request.</p>
              <Link to="/contact" className="xp-btn xp-btn--light">Request the annual report</Link>
            </div>
            <div className="xp-bars">
              {[
                ["Programmes on the ground", 85],
                ["Logistics & delivery", 10],
                ["Operations & admin", 5],
              ].map(([label, value]) => (
                <div key={label} className="xp-bar">
                  <div><span>{label}</span><strong>{value}%</strong></div>
                  <i><b style={{ width: `${value}%` }} /></i>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="xp-container xp-section">
          <div className="xp-head">
            <div>
              <span className="xp-eyebrow xp-eyebrow--dark">OUR JOURNEY</span>
              <h2>From one class to thousands of families</h2>
            </div>
          </div>
          <ol className="xp-timeline">
            {MILESTONES.map(([year, text]) => (
              <li key={year}>
                <strong>{year}</strong>
                <p>{text}</p>
              </li>
            ))}
          </ol>

          <div className="xp-cta">
            <div>
              <h2>Be part of the next story</h2>
              <p>Even ₹500 gives a child school supplies for a year.</p>
            </div>
            <div className="xp-cta__btns">
              <Link to="/volunteer" className="xp-btn xp-btn--light">Volunteer</Link>
              <Link to="/donate" className="xp-btn">Donate now</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default Impact;
