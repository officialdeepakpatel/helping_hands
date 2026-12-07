import { Fragment } from "react";
import Header from "./Header";
import Footer from "./Footer";
import "./About.css";

/* ================================
   IMAGES
================================ */
const IMG = {
  banner: "images/aboutvolunteer.webp",
  storyMain: "images/healthcare1.webp",
  storyTop: "images/food1.webp",
  storyBottom: "images/Education1.webp",
  volunteers: [
    "images/voluteer1.webp",
    "images/voluteer2.webp",
    "images/voluteer3.webp",
    "images/volenteer2.webp",
    "images/aboutvolunteer.webp",
    "images/about4.webp",
  ],
  team: [
    "images/review1.webp",
    "images/review3.webp",
    "images/review5.webp",
    "images/review4.webp",
  ],
};

/* ================================
   LONG STORY (chapters)
================================ */
const chapters = [
  {
    id: "story-2018",
    year: "2018",
    title: "It Started With One Weekend",
    paragraphs: [
      "In the monsoon of 2018, a small group of friends in Ahmedabad spent a weekend handing out food packets and school notebooks to families living in temporary homes on the edge of the city. There was no organisation, no logo and no plan. There were twelve volunteers, two borrowed cars and money collected from their own pockets.",
      "At the end of that weekend, a mother asked a simple question: “Will you come back?” The group did come back, the next weekend and the one after that. That promise to return is how Helping Hands began.",
    ],
  },
  {
    id: "story-2019",
    year: "2019",
    title: "Building Something That Lasts",
    paragraphs: [
      "By 2019 the weekend visits had become our first organised food distribution campaign. Local shopkeepers donated rice and pulses, neighbourhood schools lent their halls, and more volunteers joined every month.",
      "We learned that real help needs consistency. Instead of one-off visits, we started regular community kitchens and kept simple records of every family we supported, so that no one who needed help was missed.",
    ],
  },
  {
    id: "story-2020",
    year: "2020",
    title: "When the Need Grew",
    paragraphs: [
      "2020 changed everything. Many families lost their daily income overnight, and children lost access to their classrooms. Our volunteers delivered ration kits door to door and shared basic health and hygiene information in the communities we served.",
      "That year we also widened our work beyond food. We opened small learning centres for children who had fallen behind in school, and organised health camps with volunteer doctors and nurses. Education and healthcare have been part of our work ever since.",
    ],
  },
  {
    id: "story-2022",
    year: "2022",
    title: "Reaching More Families",
    paragraphs: [
      "With the support of donors, schools and local partners, our programmes grew from one neighbourhood to several cities and nearby villages in Gujarat. By 2022 we had reached more than 5,000 people through food support, learning centres and health camps.",
      "Growth brought a new responsibility. Donors wanted to know exactly where their money went, and families deserved programmes that were planned carefully rather than in a hurry. We began publishing campaign goals and progress so that every supporter could follow the work they helped fund.",
    ],
  },
  {
    id: "story-2024",
    year: "2024",
    title: "Why We Built This Website",
    paragraphs: [
      "As more people offered to help, collecting donations by hand and through phone calls was no longer enough. Supporters living in other cities, and even abroad, wanted a simple and trustworthy way to give.",
      "So in 2024 we launched the Helping Hands donation platform, the website you are using now. On it you can choose the cause you care about, donate in a few steps with UPI or a card, give once or every month, receive a donation certificate straight away and follow each campaign as it moves toward its goal. Volunteers can apply online too, and our team contacts them about the activity that suits them best.",
    ],
  },
  {
    id: "story-2026",
    year: "2026",
    title: "What Comes Next",
    paragraphs: [
      "Today Helping Hands is a community of volunteers, donors and partners who believe that small acts of kindness, repeated often, can change lives. We are still guided by that first question: will you come back?",
      "Over the coming years we want to open more learning centres, run regular health camps in villages that have no nearby clinic, and make monthly giving the backbone of our work, so that families can count on support all year round and not only in an emergency.",
    ],
  },
];

/* ================================
   DONATION PLATFORM FEATURES
================================ */
const platformFeatures = [
  {
    icon: "heart",
    title: "Choose your cause",
    text: "Give to education, food, healthcare or shelter, and know exactly which programme your money supports.",
  },
  {
    icon: "rupee",
    title: "Pay your way",
    text: "Donate with UPI apps such as Google Pay, PhonePe, Paytm and BHIM, or with a debit or credit card.",
  },
  {
    icon: "star",
    title: "One-time or monthly",
    text: "Make a single gift or set up monthly giving to provide steady support to the families we serve.",
  },
  {
    icon: "doc",
    title: "Instant certificate",
    text: "Receive a donation certificate with your transaction ID right after payment, ready to share on WhatsApp or Facebook.",
  },
  {
    icon: "shield",
    title: "Simple, secure sign-in",
    text: "Create an account with your mobile number and a one-time password. No passwords to remember.",
  },
  {
    icon: "people",
    title: "Volunteer with us",
    text: "Not ready to donate? Sign up as a volunteer and join our teams at food drives, schools and health camps.",
  },
];

/* ================================
   SERVICES
================================ */
const serviceIcons = {
  education: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 7.5 12 3l10 4.5-10 4.5L2 7.5Z" />
      <path d="M6 9.5v5c0 1.7 2.7 3.5 6 3.5s6-1.8 6-3.5v-5" />
      <path d="M22 7.5v6" />
    </svg>
  ),
  health: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20.5s-7.5-4.4-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.8-7.5 10.2-7.5 10.2Z" />
      <path d="M12 10.5v5M9.5 13h5" />
    </svg>
  ),
  food: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12h18a9 9 0 0 1-18 0Z" />
      <path d="M8 8.5c0-1.5 1-1.5 1-3M12 8.5c0-1.5 1-1.5 1-3M16 8.5c0-1.5 1-1.5 1-3" />
    </svg>
  ),
};

const services = [
  {
    icon: "education",
    photo: "images/Education1.webp",
    title: "Education Programmes",
    text: "Learning centres, school supplies and volunteer tutoring that keep children in school and help them catch up.",
  },
  {
    icon: "health",
    photo: "images/healthcare1.webp",
    title: "Healthcare Camps",
    text: "Free check-ups, medicines and health awareness in communities that have no clinic nearby.",
  },
  {
    icon: "food",
    photo: "images/food1.webp",
    title: "Food & Emergency Relief",
    text: "Monthly ration kits, community kitchens and quick relief for families hit by floods and crises.",
  },
];

/* ================================
   MILESTONES, TEAM, PARTNERS, STEPS
================================ */
const milestones = [
  { year: "2018", text: "Founded HelpingHands with a small group of volunteers." },
  { year: "2019", text: "First food distribution campaign in local communities." },
  { year: "2020", text: "Expanded to education and healthcare programs." },
  { year: "2022", text: "Reached 5,000+ people across multiple cities." },
  { year: "2024", text: "Launched digital platform for wider support." },
  { year: "2026", text: "Continuing our journey to create a bigger, brighter impact." },
];

const team = [
  { name: "Rahul Mehta", role: "Founder & Director" },
  { name: "Priya Sharma", role: "Program Manager" },
  { name: "Amit Desai", role: "Community Lead" },
  { name: "Neha Patel", role: "Volunteer Coordinator" },
];

const partners = [
  "Community Schools",
  "Primary Health Centres",
  "Local Food Banks",
  "CSR Partners",
  "Women's Self-Help Groups",
  "Volunteer Networks",
];

const workSteps = [
  {
    step: "01",
    title: "Identify real needs",
    text: "Our field volunteers meet families, schools and local leaders to understand what support is needed most.",
  },
  {
    step: "02",
    title: "Deliver on the ground",
    text: "Food kits, school supplies and health camps are delivered directly by our teams and local partners.",
  },
  {
    step: "03",
    title: "Report back to you",
    text: "Donors receive a receipt and updates on the campaign they supported, so every contribution is traceable.",
  },
];

/* ================================
   SMALL COMPONENTS
================================ */
function Icon({ name }) {
  const props = {
    width: 26,
    height: 26,
    viewBox: "0 0 24 24",
    fill: "currentColor",
    "aria-hidden": true,
  };

  switch (name) {
    case "heart":
      return (
        <svg {...props}>
          <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.6 5 6 5c2 0 3.4 1.1 4 2.2h4C14.6 6.1 16 5 18 5c3.4 0 5.1 3.4 3.6 6.8C19.5 16.4 12 21 12 21z" />
        </svg>
      );
    case "shield":
      return (
        <svg {...props}>
          <path d="M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5l8-3z" />
        </svg>
      );
    case "people":
      return (
        <svg {...props}>
          <circle cx="8" cy="8" r="3" />
          <circle cx="17" cy="9" r="2.5" />
          <path d="M2 20c0-3.3 2.7-6 6-6s6 2.7 6 6H2z" />
          <path d="M14.5 20c0-2 .8-3.8 2.2-5 .4-.1.8-.2 1.3-.2 2.2 0 4 1.8 4 4v1.2h-7.5z" />
        </svg>
      );
    case "star":
      return (
        <svg {...props}>
          <path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21.1l1.4-7L2 9.3l7-.8L12 2z" />
        </svg>
      );
    case "rupee":
      return (
        <svg {...props}>
          <path d="M6 4h12v2.5h-3.6c.8.7 1.3 1.6 1.5 2.7H18v2.5h-2.1c-.5 2.6-2.5 4.3-5.5 4.3H9.6L16 21h-3.4L6.4 15.9V13.7h4c1.6 0 2.7-.7 3.1-1.8H6V9.2h7.3C12.8 8.2 11.8 7.5 10.4 7.5H6V4z" />
        </svg>
      );
    case "doc":
      return (
        <svg {...props}>
          <path d="M6 2h9l5 5v15H6V2zm8 1.5V8h4.5L14 3.5zM8.5 12h8v1.6h-8V12zm0 3.4h8V17h-8v-1.6z" />
        </svg>
      );
    case "target":
      return (
        <svg {...props} fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="13" r="8" />
          <circle cx="11" cy="13" r="4.5" />
          <circle cx="11" cy="13" r="1.2" fill="currentColor" />
          <path d="M12 12l8-8M16 4h4v4" />
        </svg>
      );
    case "eye":
      return (
        <svg {...props}>
          <path d="M12 5c5.2 0 9.3 4.1 10.5 7-1.2 2.9-5.3 7-10.5 7S2.7 14.9 1.5 12C2.7 9.1 6.8 5 12 5zm0 3.2A3.8 3.8 0 1 0 12 15.8 3.8 3.8 0 0 0 12 8.2zm0 1.8a2 2 0 1 1 0 4 2 2 0 0 1 0-4z" />
        </svg>
      );
    case "arrow":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      );
    default:
      return null;
  }
}

// Image with a grey placeholder when there is no picture.
function Photo({ src, alt, className = "" }) {
  return (
    <div className={`hh-photo ${className}`}>
      {src ? (
        <img src={src} alt={alt} loading="lazy" />
      ) : (
        <div className="hh-photo__ph" aria-hidden="true" />
      )}
    </div>
  );
}

function Eyebrow({ children }) {
  return <span className="hh-eyebrow">{children}</span>;
}

/* ================================
   ABOUT PAGE
================================ */
function About() {
  return (
    <>
      <Header />

      <div className="hh">
        {/* ===== BANNER ===== */}
        <section className="hh-banner about-banner">
          <div className="hh-container hh-banner__content about-banner__content">
            <p className="hh-crumbs">Home / About Us</p>
            <h1 className="hh-about-title">
              About <span>Helping Hands</span>
            </h1>
            <p className="hh-banner__text about-banner__text">
              Helping Hands is a community-driven non-profit based in Ahmedabad.
              Since 2018 we have worked with volunteers, donors and local partners
              to bring food, education and healthcare to families who need it
              most.
            </p>
            <div className="about-banner__frame">
              <img src={IMG.banner} alt="Helping Hands volunteers working together" />
            </div>
          </div>
        </section>

        {/* ===== OUR STORY ===== */}
        <section className="hh-section hh-story">
          <div className="hh-container hh-story__grid">
            <div className="hh-story__text">
              <Eyebrow>OUR STORY</Eyebrow>
              <h2 className="hh-title">
                A Journey of Hope
                <br />
                and Humanity
              </h2>
              <p>
                HelpingHands was born from a simple belief — a kinder world is
                possible when people come together. What started as a small group
                of volunteers has now grown into a strong community dedicated to
                supporting those in need, creating opportunities, and building
                brighter futures.
              </p>
              <p>
                We work with individuals, communities, and organizations to provide
                food, education, healthcare, and essential resources to
                underprivileged families across India.
              </p>
              <a href="#/campaigns" className="hh-btn hh-btn--yellow">
                See Our Campaigns <Icon name="arrow" />
              </a>
            </div>

            <div className="hh-story__collage">
              <span className="hh-story__blob" aria-hidden="true" />
              <Photo src={IMG.storyMain} alt="Doctor checking a child at a health camp" className="hh-story__main" />
              <Photo src={IMG.storyTop} alt="Volunteer distributing food" className="hh-story__top" />
              <Photo src={IMG.storyBottom} alt="Children sharing a meal" className="hh-story__bottom" />
              <p className="hh-script">
                People
                <br />
                Helping
                <br />
                People <i>♥</i>
              </p>
            </div>
          </div>
        </section>

        {/* ===== LONG STORY ===== */}
        <section className="hh-section hh-longstory">
          <div className="hh-container hh-longstory__grid">
            <aside className="hh-longstory__aside">
              <Eyebrow>THE HELPING HANDS STORY</Eyebrow>
              <h2 className="hh-title">How a Weekend of Kindness Became a Movement</h2>
              <p>
                The story of our organisation, the people behind it and the
                donation platform that now connects thousands of supporters with
                families in need.
              </p>
              <nav className="hh-longstory__nav" aria-label="Story chapters">
                {chapters.map((chapter) => (
                  <a key={chapter.id} href={`#${chapter.id}`}>
                    <span>{chapter.year}</span>
                    {chapter.title}
                  </a>
                ))}
              </nav>
            </aside>

            <div className="hh-longstory__body">
              {chapters.map((chapter, index) => (
                <Fragment key={chapter.id}>
                  <article id={chapter.id} className="hh-chapter">
                    <span className="hh-chapter__year">{chapter.year}</span>
                    <h3>{chapter.title}</h3>
                    {chapter.paragraphs.map((text) => (
                      <p key={text.slice(0, 24)}>{text}</p>
                    ))}
                  </article>

                  {/* A quote after the 2nd chapter */}
                  {index === 1 && (
                    <figure className="hh-pullquote">
                      <blockquote>
                        “We never set out to build an organisation. We only wanted
                        to keep a promise to the families who asked us to come
                        back.”
                      </blockquote>
                      <figcaption>
                        <strong>Rahul Mehta</strong>
                        <span>Founder & Director, Helping Hands</span>
                      </figcaption>
                    </figure>
                  )}

                  {/* A photo after the 4th chapter */}
                  {index === 3 && (
                    <div className="hh-story-photo">
                      <img
                        src="images/voluteer3.webp"
                        alt="Helping Hands volunteers with donation boxes"
                        loading="lazy"
                      />
                    </div>
                  )}
                </Fragment>
              ))}
            </div>
          </div>
        </section>

        {/* ===== MISSION & VISION ===== */}
        <section className="hh-container hh-mv">
          <article className="hh-mv__card hh-mv__card--blue">
            <span className="hh-mv__icon hh-mv__icon--blue">
              <Icon name="target" />
            </span>
            <div>
              <Eyebrow>OUR MISSION</Eyebrow>
              <h3>A Brighter Tomorrow for Everyone</h3>
              <p>
                To empower underprivileged communities through education,
                healthcare, sustainable support programs, and equal opportunities
                for a brighter and more compassionate tomorrow.
              </p>
            </div>
          </article>
          <article className="hh-mv__card hh-mv__card--cream">
            <span className="hh-mv__icon hh-mv__icon--yellow">
              <Icon name="eye" />
            </span>
            <div>
              <Eyebrow>OUR VISION</Eyebrow>
              <h3>Stronger, Healthier Communities</h3>
              <p>
                To build a world where every individual has access to basic needs,
                quality education, and opportunities to grow, leading to stronger,
                healthier and more self-reliant communities.
              </p>
            </div>
          </article>
        </section>

        {/* ===== SERVICES ===== */}
        <section className="hh-section hh-services">
          <span className="hh-services__lines" aria-hidden="true" />
          <div className="hh-container">
            <div className="hh-services__head">
              <span className="hh-services__pill">OUR SERVICES</span>
              <h2>
                Beyond donations, Helping Hands delivers real support on the
                ground for families who need it most
              </h2>
            </div>
            <div className="hh-services__grid">
              {services.map((service) => (
                <article key={service.title} className="hh-service" tabIndex={0}>
                  <img className="hh-service__photo" src={service.photo} alt="" loading="lazy" />
                  <span className="hh-service__icon">
                    <span>{serviceIcons[service.icon]}</span>
                  </span>
                  <span className="hh-service__line" />
                  <h3>{service.title}</h3>
                  <p>{service.text}</p>
                  <a href="#/donate" className="hh-service__link">
                    Support this service <Icon name="arrow" />
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ===== DONATION PLATFORM ===== */}
        <section className="hh-section hh-platform">
          <div className="hh-container">
            <div className="hh-platform__head">
              <div>
                <Eyebrow>OUR DONATION PLATFORM</Eyebrow>
                <h2 className="hh-title">Giving Made Simple, Secure and Transparent</h2>
              </div>
              <p>
                The Helping Hands website lets you support a cause in under two
                minutes. Pick where your money goes, pay the way you prefer, and
                get a certificate the moment your donation is complete.
              </p>
            </div>
            <div className="hh-platform__grid">
              {platformFeatures.map((feature) => (
                <article key={feature.title} className="hh-platform__item">
                  <span className="hh-platform__icon">
                    <Icon name={feature.icon} />
                  </span>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                </article>
              ))}
            </div>
            <div className="hh-platform__cta">
              <a href="#/donate" className="hh-btn hh-btn--yellow">
                Start Donating <Icon name="arrow" />
              </a>
              <a href="#/campaigns" className="hh-btn hh-btn--ghost">
                Browse Campaigns <Icon name="arrow" />
              </a>
            </div>
          </div>
        </section>

        {/* ===== HOW WE WORK ===== */}
        <section className="hh-section hh-approach">
          <div className="hh-container">
            <Eyebrow>HOW WE WORK</Eyebrow>
            <h2 className="hh-title">From Your Donation to Real Impact</h2>
            <div className="hh-approach__grid">
              {workSteps.map((item) => (
                <article key={item.step} className="hh-approach__item">
                  <span className="hh-approach__step">{item.step}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ===== MILESTONES ===== */}
        <section className="hh-section hh-miles">
          <div className="hh-container">
            <Eyebrow>OUR JOURNEY</Eyebrow>
            <h2 className="hh-title">Milestones That Matter</h2>
            <ol className="hh-timeline">
              {milestones.map((item) => (
                <li key={item.year}>
                  <span className="hh-timeline__dot" />
                  <strong>{item.year}</strong>
                  <p>{item.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ===== TEAM ===== */}
        <section className="hh-section hh-team">
          <div className="hh-container">
            <div className="hh-team__head">
              <div>
                <Eyebrow>OUR TEAM</Eyebrow>
                <h2 className="hh-title">People Behind the Mission</h2>
              </div>
            </div>
            <div className="hh-team__grid">
              {team.map((member, index) => (
                <article key={member.name} className="hh-member">
                  <Photo src={IMG.team[index]} alt={member.name} className="hh-member__photo" />
                  <div>
                    <h3>{member.name}</h3>
                    <small>{member.role}</small>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ===== VOLUNTEERS & PARTNERS (scrolling rows) ===== */}
        <section className="hh-section hh-marquees">
          <div className="hh-container hh-marquees__grid">
            <div className="hh-marquee-block">
              <Eyebrow>OUR VOLUNTEERS IN ACTION</Eyebrow>
              <div className="hh-marquee">
                <div className="hh-marquee__track hh-marquee__track--photos">
                  {/* The list is repeated twice so the scroll loops smoothly */}
                  {[...IMG.volunteers, ...IMG.volunteers].map((src, index) => (
                    <Photo
                      key={index}
                      src={src}
                      alt="Helping Hands volunteers in action"
                      className="hh-marquee__photo"
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="hh-marquee-block">
              <Eyebrow>OUR PARTNERS</Eyebrow>
              <div className="hh-marquee">
                <div className="hh-marquee__track hh-marquee__track--partners">
                  {[...partners, ...partners].map((partner, index) => (
                    <div key={index} className="hh-partner">
                      {partner}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===== CALL TO ACTION ===== */}
        <section className="hh-container hh-cta">
          <div className="hh-cta__box">
            <div>
              <h2>Be a Part of Our Story</h2>
              <p>
                Your support can bring hope, create opportunities, and build
                stronger communities.
              </p>
            </div>
            <div className="hh-cta__btns">
              <a href="#/donate" className="hh-btn hh-btn--yellow">
                Donate Now <Icon name="arrow" />
              </a>
              <a href="#/volunteer" className="hh-btn hh-btn--outline">
                Become a Volunteer <Icon name="arrow" />
              </a>
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </>
  );
}

export default About;
