import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import { getCampaigns, getEvents, addMessage, STORE_EVENT } from "../../data/storage";
import { formatRupees, getPercent, daysLeft, photoFallback } from "../../utils/helpers";
import "./Home.css";

/* ================================
   HERO SLIDES
================================ */
const heroSlides = [
  {
    image: "images/hero2.webp",
    tag: "EDUCATION FOR ALL",
    title: "Give Every Child a Chance to Learn",
    text: "Books, school supplies and learning support for children who need it most.",
    button: "Support Education",
    cause: "Education",
  },
  {
    image: "images/campaign2.webp",
    tag: "FOOD & NUTRITION",
    title: "A Meal Today Brings Hope Tomorrow",
    text: "Nutritious meals and monthly ration kits for families facing hard times.",
    button: "Help With Food",
    cause: "Food",
  },
  {
    image: "images/campaign3.webp",
    tag: "HEALTHCARE SUPPORT",
    title: "Better Healthcare for Every Community",
    text: "Free health camps, check-ups and medicines where clinics are far away.",
    button: "Support Healthcare",
    cause: "Healthcare",
  },
  {
    image: "images/voluteer2.webp",
    tag: "SAFE SHELTER",
    title: "Help Families Rebuild Their Lives",
    text: "Emergency supplies and safe shelter for families affected by floods and crises.",
    button: "Support Shelter",
    cause: "Shelter",
  },
];

/* ================================
   STATS
================================ */
const stats = [
  {
    icon: "₹",
    value: 12.5,
    prefix: "₹",
    suffix: "L+",
    decimals: 1,
    label: "Total Donations",
  },
  { icon: "♥", value: 8200, suffix: "+", label: "People Helped" },
  { icon: "★", value: 32, suffix: "+", label: "Active Campaigns" },
  { icon: "♟", value: 1500, suffix: "+", label: "Volunteers" },
];

/* ================================
   ICONS
================================ */
const causeIcons = {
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
  shelter: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 11 12 4l9 7" />
      <path d="M5.5 9.5V20h13V9.5" />
      <path d="M10 20v-5.5h4V20" />
    </svg>
  ),
};

const otherIcons = {
  rupee: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 5h10M7 9h10M7 5c5 0 7 1.5 7 4s-2 4-7 4l7 6" />
    </svg>
  ),
  certificate: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="9" r="5.5" />
      <path d="m12 6.6.9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2-1.4-1.4 2-.3.9-1.8Z" />
      <path d="M8.5 13.5 7 21l5-2.5 5 2.5-1.5-7.5" />
    </svg>
  ),
  people: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="7.5" r="3" />
      <circle cx="5.5" cy="9.5" r="2.2" />
      <circle cx="18.5" cy="9.5" r="2.2" />
      <path d="M6.5 19.5v-1.5a5.5 5.5 0 0 1 11 0v1.5" />
      <path d="M2 19.5v-1a3.5 3.5 0 0 1 4.6-3.3M22 19.5v-1a3.5 3.5 0 0 0-4.6-3.3" />
    </svg>
  ),
  chart: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20h16" />
      <path d="M7 16v-3M11 16V9M15 16v-5M19 16V6" />
      <path d="m5 10 5-4 4 3 6-5" />
    </svg>
  ),
  shield: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3 4.5 6v5.5c0 4.5 3.2 8 7.5 9.5 4.3-1.5 7.5-5 7.5-9.5V6L12 3Z" />
      <path d="m8.8 12 2.2 2.2 4.4-4.6" />
    </svg>
  ),
  eye: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
};

/* ================================
   CAUSES
================================ */
// Icon and photo position for each cause.
const causeStyle = {
  Education: { icon: "education", focus: "38% 45%" },
  Food: { icon: "food", focus: "30% 40%" },
  Healthcare: { icon: "health", focus: "55% 15%" },
  Shelter: { icon: "shelter", focus: "50% 45%" },
};

const causeCards = [
  {
    icon: "education",
    title: "Education",
    cause: "Education",
    points: [
      "School supplies & books",
      "After-school learning",
      "Digital learning support",
      "Volunteer mentoring",
    ],
  },
  {
    icon: "health",
    title: "Healthcare",
    cause: "Healthcare",
    points: [
      "Free health camps",
      "Medicines & check-ups",
      "Hygiene awareness",
      "Emergency medical help",
    ],
  },
  {
    icon: "food",
    title: "Food & Nutrition",
    cause: "Food",
    points: [
      "Monthly ration kits",
      "Community kitchens",
      "Meals for children",
      "Clean drinking water",
    ],
  },
  {
    icon: "shelter",
    title: "Shelter & Relief",
    cause: "Shelter",
    points: [
      "Emergency relief kits",
      "Flood & disaster support",
      "Safe temporary shelter",
      "Rebuilding family homes",
    ],
  },
];

/* ================================
   WHY CHOOSE US
================================ */
// Tiles that go around the circle picture.
const hubItems = [
  { icon: "education", label: "Education" },
  { icon: "rupee", label: "UPI & Card" },
  { icon: "health", label: "Healthcare" },
  { icon: "certificate", label: "Certificate" },
  { icon: "food", label: "Food" },
  { icon: "people", label: "Volunteers" },
  { icon: "shelter", label: "Shelter" },
  { icon: "chart", label: "Live Progress" },
];

const whyPoints = [
  {
    icon: "shield",
    title: "Verified Causes",
    text: "Every campaign is planned with local partners and has a clear, published goal.",
  },
  {
    icon: "eye",
    title: "Full Transparency",
    text: "See how much each campaign has raised and follow its progress at any time.",
  },
  {
    icon: "people",
    title: "Dedicated Team",
    text: "Our volunteers and coordinators deliver help on the ground, not through middlemen.",
  },
  {
    icon: "certificate",
    title: "Proven Impact",
    text: "Since 2018 we have supported thousands of people across Gujarat.",
  },
];

/* ================================
   HOW IT WORKS
================================ */
const steps = [
  {
    icon: "⌕",
    title: "Choose a Cause",
    text: "Pick education, food, healthcare or shelter.",
  },
  { icon: "₹", title: "Donate Securely", text: "Pay in seconds with UPI or a card." },
  {
    icon: "✓",
    title: "Get Your Certificate",
    text: "Receive a certificate right after payment.",
  },
  {
    icon: "♥",
    title: "See the Impact",
    text: "Follow campaign progress as it reaches its goal.",
  },
];

/* ================================
   QUICK DONATE
================================ */
const quickAmounts = [500, 1000, 2500, 5000];

const amountImpact = {
  500: "provides school supplies for one child",
  1000: "feeds a family of four for a week",
  2500: "funds a health check-up for five people",
  5000: "gives emergency supplies to two families",
};

/* ================================
   NEWS & REVIEWS
================================ */
const news = [
  {
    image: "images/Education1.webp",
    title: "How Education Changes Lives",
    date: "Aug 12, 2026",
  },
  {
    image: "images/healthcare1.webp",
    title: "Successful Medical Camp in Vadodara",
    date: "Aug 05, 2026",
  },
  {
    image: "images/food1.webp",
    title: "Food Distribution Brings Smiles",
    date: "Jul 28, 2026",
  },
];

const reviews = [
  {
    image: "images/review2.webp",
    text: "Helping Hands is doing amazing work. Even my small contribution makes a real difference.",
    name: "Rahul Patel",
    role: "Donor",
  },
  {
    image: "images/review3.webp",
    text: "I really appreciate the dedication of the team. It feels great to support such a meaningful cause.",
    name: "Priya Shah",
    role: "Volunteer",
  },
  {
    image: "images/review1.webp",
    text: "The education campaign is wonderful. Every child deserves an opportunity to learn and grow.",
    name: "Amit Kumar",
    role: "Supporter",
  },
  {
    image: "images/review4.webp",
    text: "Donating is simple and I get my certificate instantly. I am happy to be part of this journey.",
    name: "Neha Patel",
    role: "Monthly Donor",
  },
  {
    image: "images/review5.webp",
    text: "It is inspiring to see volunteers and donors coming together to create positive change.",
    name: "Vivek Shah",
    role: "Volunteer",
  },
];

/* ================================
   SCROLL ANIMATION HOOK
   Adds "is-visible" to every .hp-reveal element
   when it scrolls into view.
================================ */
function useRevealOnScroll(pageRef) {
  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;

    const elements = page.querySelectorAll(".hp-reveal");

    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    page.classList.add("hp-animate");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    elements.forEach((el) => observer.observe(el));

    // Safety: show everything after 4 seconds anyway.
    const timer = window.setTimeout(() => {
      elements.forEach((el) => el.classList.add("is-visible"));
    }, 4000);

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [pageRef]);
}

/* ================================
   COUNT-UP NUMBER
   Animates from 0 to "value" when visible.
================================ */
function CountUp({ value, prefix = "", suffix = "", decimals = 0 }) {
  const numberRef = useRef(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const element = numberRef.current;
    if (!element) return;

    const reduceMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      setCurrent(value);
      return;
    }

    let frameId;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();

      const startTime = performance.now();
      const duration = 1400;

      const animate = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - (1 - progress) ** 3;
        setCurrent(value * eased);
        if (progress < 1) {
          frameId = requestAnimationFrame(animate);
        }
      };

      frameId = requestAnimationFrame(animate);
    });

    observer.observe(element);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frameId);
    };
  }, [value]);

  const shown = decimals
    ? current.toFixed(decimals)
    : Math.round(current).toLocaleString("en-IN");

  return (
    <strong ref={numberRef}>
      {prefix}
      {shown}
      {suffix}
    </strong>
  );
}

/* ================================
   HOME PAGE
================================ */
function Home() {
  const navigate = useNavigate();
  const pageRef = useRef(null);
  useRevealOnScroll(pageRef);

  // Re-draw when campaigns / events change (e.g. fresh data from the server).
  const [, setStoreVersion] = useState(0);
  useEffect(() => {
    const refresh = () => setStoreVersion((v) => v + 1);
    window.addEventListener(STORE_EVENT, refresh);
    return () => window.removeEventListener(STORE_EVENT, refresh);
  }, []);

  const [slideIndex, setSlideIndex] = useState(0);
  const [sliderPaused, setSliderPaused] = useState(false);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [selectedAmount, setSelectedAmount] = useState(1000);
  const [customAmount, setCustomAmount] = useState("");
  const [messageSent, setMessageSent] = useState(false);

  // Change hero slide every 5.5 seconds (unless the mouse is on it).
  useEffect(() => {
    if (sliderPaused) return;
    const timer = window.setInterval(
      () => setSlideIndex((i) => (i + 1) % heroSlides.length),
      5500,
    );
    return () => window.clearInterval(timer);
  }, [sliderPaused]);

  // Change review every 6 seconds.
  useEffect(() => {
    const timer = window.setInterval(
      () => setReviewIndex((i) => (i + 1) % reviews.length),
      6000,
    );
    return () => window.clearInterval(timer);
  }, []);

  // Opens the donate page (optionally with a cause or amount).
  const goToDonate = (details = {}) => navigate("/donate", { state: details });

  const donateAmount = Number(customAmount) > 0 ? Number(customAmount) : selectedAmount;

  const handleContactSubmit = (event) => {
    event.preventDefault();
    const form = event.target;

    addMessage({
      name: form.querySelector("#hp-name").value.trim(),
      email: form.querySelector("#hp-email").value.trim(),
      subject: form.querySelector("#hp-subject").value,
      message: form.querySelector("#hp-message").value.trim(),
    });

    setMessageSent(true);
    form.reset();
  };

  // Top 3 active campaigns (featured first).
  const campaigns = getCampaigns()
    .filter((c) => c.status === "Active")
    // Featured first, then the newest campaigns.
    .sort(
      (a, b) =>
        Number(!!b.featured) - Number(!!a.featured) ||
        String(b.createdAt || b.createdOn || "").localeCompare(String(a.createdAt || a.createdOn || "")),
    )
    .map((c) => ({
      ...c,
      cause: c.donateCause,
      icon: (causeStyle[c.donateCause] || causeStyle.Education).icon,
      focus: (causeStyle[c.donateCause] || causeStyle.Education).focus,
      photo: c.photo || c.image,
      text: c.description,
      days: daysLeft(c.endDate),
    }));

  // Next 3 upcoming events.
  const today = new Date(new Date().toDateString());
  const events = getEvents()
    .filter((e) => e.status !== "Cancelled" && e.status !== "Completed" && e.published !== false && new Date(e.date) >= today)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 3)
    .map((e) => {
      const date = new Date(e.date);
      return {
        ...e,
        day: String(date.getDate()).padStart(2, "0"),
        month: date.toLocaleString("en", { month: "short" }).toUpperCase(),
      };
    });

  const slide = heroSlides[slideIndex];
  const review = reviews[reviewIndex];

  return (
    <>
      <Header />

      <main className="hp" ref={pageRef}>
        {/* ===== HERO SLIDER ===== */}
        <section
          className="hp-hero"
          onMouseEnter={() => setSliderPaused(true)}
          onMouseLeave={() => setSliderPaused(false)}
        >
          <div className="hp-container hp-container--wide">
            <div className="hp-hero__box">
              <span className="hp-hero__orb hp-hero__orb--one" aria-hidden="true" />
              <span className="hp-hero__orb hp-hero__orb--two" aria-hidden="true" />

              <button
                type="button"
                className="hp-chevron hp-chevron--left"
                aria-label="Previous slide"
                onClick={() =>
                  setSlideIndex((slideIndex - 1 + heroSlides.length) % heroSlides.length)
                }
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m15 5-7 7 7 7" />
                </svg>
              </button>

              <div key={`text-${slideIndex}`} className="hp-hero__content">
                <span className="hp-hero__tag">{slide.tag}</span>
                <h1>{slide.title}</h1>
                <p>{slide.text}</p>
                <div className="hp-actions">
                  <button
                    type="button"
                    className="hp-btn hp-btn--hero"
                    onClick={() => goToDonate({ cause: slide.cause })}
                  >
                    {slide.button}
                  </button>
                  <Link to="/campaigns" className="hp-btn hp-btn--ghost-light">
                    View Campaigns
                  </Link>
                </div>
              </div>

              <div key={`img-${slideIndex}`} className="hp-hero__visual">
                <img src={slide.image} alt={slide.title} />
              </div>

              <div className="hp-dots hp-dots--hero" aria-label="Choose slide">
                {heroSlides.map((item, index) => (
                  <button
                    key={item.tag}
                    type="button"
                    aria-label={`Go to slide ${index + 1}`}
                    className={`hp-dot ${slideIndex === index ? "is-active" : ""} ${
                      sliderPaused ? "is-paused" : ""
                    }`}
                    onClick={() => setSlideIndex(index)}
                  />
                ))}
              </div>

              <button
                type="button"
                className="hp-chevron hp-chevron--right"
                aria-label="Next slide"
                onClick={() => setSlideIndex((slideIndex + 1) % heroSlides.length)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m9 5 7 7-7 7" />
                </svg>
              </button>
            </div>

            {/* ===== CAUSE CARDS ===== */}
            <div className="hp-cats" id="causes">
              {causeCards.map((card, index) => (
                <article
                  key={card.title}
                  className="hp-cat"
                  style={{ "--d": `${200 + index * 110}ms` }}
                  tabIndex={0}
                >
                  <span className="hp-cat__icon">{causeIcons[card.icon]}</span>
                  <h3>{card.title}</h3>
                  <ul>
                    {card.points.map((point) => (
                      <li key={point}>
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <circle cx="12" cy="12" r="10" />
                          <path d="m7.5 12.2 3 3 6-6.2" />
                        </svg>
                        {point}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className="hp-cat__link"
                    onClick={() => goToDonate({ cause: card.cause })}
                  >
                    Donate now →
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ===== STATS ===== */}
        <section className="hp-container hp-stats hp-reveal">
          {stats.map((stat, index) => (
            <div key={stat.label} className="hp-stat" style={{ "--d": `${index * 90}ms` }}>
              <span className="hp-stat__icon">{stat.icon}</span>
              <div>
                <CountUp
                  value={stat.value}
                  prefix={stat.prefix}
                  suffix={stat.suffix}
                  decimals={stat.decimals}
                />
                <span>{stat.label}</span>
              </div>
            </div>
          ))}
        </section>

        {/* ===== ABOUT ===== */}
        <section className="hp-section hp-section--tint" id="about">
          <div className="hp-container hp-about">
            <div className="hp-about__image hp-reveal hp-reveal--left">
              <img
                src="images/aboutvolunteer.webp"
                alt="Helping Hands volunteers working together"
                loading="lazy"
              />
              <div className="hp-about__badge">
                <strong>Since 2018</strong>
                <span>Serving communities across Gujarat</span>
              </div>
            </div>
            <div className="hp-about__content hp-reveal hp-reveal--right">
              <span className="hp-eyebrow">ABOUT HELPING HANDS</span>
              <h2>We Are on a Mission to Change Lives</h2>
              <p>
                Helping Hands is a community-driven non-profit based in Ahmedabad.
                What began as one weekend of handing out food and notebooks has
                grown into year-round programmes in education, healthcare, food
                security and shelter.
              </p>
              <p>
                We work with volunteers, local schools, clinics and donors so that
                help reaches families quickly, and we share the progress of every
                campaign so you always know where your support goes.
              </p>
              <ul className="hp-checks">
                <li>Transparent use of every donation</li>
                <li>Community-led programmes</li>
                <li>Trained, dedicated volunteers</li>
                <li>Progress you can track online</li>
              </ul>
              <Link to="/about" className="hp-btn hp-btn--primary">
                Read Our Story <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ===== WHY CHOOSE US ===== */}
        <section className="hp-section hp-why">
          <div className="hp-container hp-why__grid">
            <div className="hp-hub hp-reveal hp-reveal--left">
              <svg className="hp-hub__art" viewBox="0 0 100 100" aria-hidden="true">
                <defs>
                  <radialGradient id="hpHubGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#d9ecfb" stopOpacity="0.9" />
                    <stop offset="60%" stopColor="#eef6fd" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="hpHubArc" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#2a86c4" />
                    <stop offset="100%" stopColor="#142f5f" />
                  </linearGradient>
                </defs>
                <circle cx="50" cy="50" r="50" fill="url(#hpHubGlow)" />
                <circle cx="50" cy="50" r="48" className="hp-hub__track" />
                <g className="hp-hub__spin">
                  <circle cx="50" cy="50" r="45.5" className="hp-hub__arc hp-hub__arc--a" />
                  <circle cx="50" cy="50" r="45.5" className="hp-hub__arc hp-hub__arc--b" />
                </g>
                <circle cx="50" cy="50" r="38" className="hp-hub__orbit" />
                <g className="hp-hub__spin hp-hub__spin--reverse">
                  <circle cx="50" cy="50" r="27" className="hp-hub__inner" />
                  {/* 36 small tick marks around the inner circle */}
                  {Array.from({ length: 36 }).map((_, i) => {
                    const angle = (i / 36) * Math.PI * 2;
                    const start = i % 3 === 0 ? 27 : 27.6;
                    return (
                      <line
                        key={i}
                        x1={50 + Math.cos(angle) * start}
                        y1={50 + Math.sin(angle) * start}
                        x2={50 + Math.cos(angle) * 28.6}
                        y2={50 + Math.sin(angle) * 28.6}
                        className="hp-hub__tick"
                      />
                    );
                  })}
                </g>
                {/* Lines from the centre to each tile */}
                {hubItems.map((item, i) => {
                  const angle = (i / hubItems.length) * Math.PI * 2 - Math.PI / 2;
                  const x1 = 50 + Math.cos(angle) * 23.5;
                  const y1 = 50 + Math.sin(angle) * 23.5;
                  const x2 = 50 + Math.cos(angle) * 31;
                  const y2 = 50 + Math.sin(angle) * 31;
                  return (
                    <g key={item.label}>
                      <line x1={x1} y1={y1} x2={x2} y2={y2} className="hp-hub__connector" />
                      <circle cx={x1} cy={y1} r="0.9" className="hp-hub__node" />
                      <circle r="0.7" className="hp-hub__pulse">
                        <animateMotion
                          dur="2.4s"
                          begin={`${i * 0.3}s`}
                          repeatCount="indefinite"
                          path={`M${x1},${y1} L${x2},${y2}`}
                        />
                      </circle>
                    </g>
                  );
                })}
              </svg>

              <div className="hp-hub__center">
                <img src="images/campaign1.webp" alt="Smiling girl holding her school books" />
              </div>

              {hubItems.map((item, i) => {
                const angle = (i / hubItems.length) * Math.PI * 2 - Math.PI / 2;
                return (
                  <div
                    key={item.label}
                    className="hp-hub__tile"
                    style={{
                      left: `${50 + Math.cos(angle) * 38}%`,
                      top: `${50 + Math.sin(angle) * 38}%`,
                      "--d": `${i * 0.4}s`,
                    }}
                  >
                    <span className="hp-hub__tile-icon">
                      {causeIcons[item.icon] || otherIcons[item.icon]}
                    </span>
                    <span className="hp-hub__label">{item.label}</span>
                  </div>
                );
              })}
            </div>

            <div className="hp-why__content hp-reveal hp-reveal--right">
              <span className="hp-pill">WHY CHOOSE US</span>
              <h2>We Make Giving Simple, Safe and Meaningful</h2>
              <p className="hp-why__lead">
                Helping Hands is the trusted choice for people who want their
                donation to reach the right family, quickly and transparently, with
                proof of every contribution.
              </p>
              <div className="hp-why__points">
                {whyPoints.map((point) => (
                  <div key={point.title} className="hp-why__point">
                    <span className="hp-why__icon">{otherIcons[point.icon]}</span>
                    <h3>{point.title}</h3>
                    <p>{point.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ===== LIVE CAMPAIGNS ===== */}
        <section className="hp-section">
          <div className="hp-container">
            <div className="hp-heading hp-heading--split hp-reveal">
              <div>
                <span className="hp-eyebrow">LIVE CAMPAIGNS</span>
                <h2>Support a Live Campaign</h2>
              </div>
              <Link to="/campaigns" className="hp-btn hp-btn--secondary">
                View All Campaigns <span aria-hidden="true">→</span>
              </Link>
            </div>

            <div className="hc-grid">
              {campaigns.length === 0 && (
                <p className="hc-empty">New campaigns are coming soon. <Link to="/campaigns">See all campaigns →</Link></p>
              )}
              {campaigns.map((campaign, index) => {
                const percent = getPercent(campaign.raised, campaign.goal);
                const left = Math.max(Number(campaign.goal) - Number(campaign.raised), 0);
                return (
                  <article
                    key={campaign.id || campaign.title}
                    className="hc-card hp-reveal"
                    style={{ "--d": `${index * 110}ms` }}
                  >
                    <div className="hc-card__media">
                      <span className="hc-card__fallback" aria-hidden="true">{causeIcons[campaign.icon]}</span>
                      <img
                        src={campaign.photo}
                        alt={campaign.title}
                        loading="lazy"
                        style={{ objectPosition: "center" }}
                        onError={photoFallback(campaign)}
                      />
                      <span className="hc-chip hc-chip--cause">
                        {causeIcons[campaign.icon]} {campaign.cause}
                      </span>
                      <span className={`hc-chip hc-chip--days ${campaign.days <= 15 ? "is-urgent" : ""}`}>
                        {campaign.days > 0 ? `⏳ ${campaign.days} days left` : "Ending soon"}
                      </span>
                    </div>

                    <div className="hc-card__body">
                      <h3>{campaign.title}</h3>
                      {campaign.text && <p className="hc-card__text">{campaign.text}</p>}

                      <div className="hc-card__money">
                        <div>
                          <strong>{formatRupees(campaign.raised)}</strong>
                          <span>raised of {formatRupees(campaign.goal)}</span>
                        </div>
                        <em className="hc-ring" style={{ "--p": Math.min(percent, 100) }}>
                          <b>{percent}%</b>
                        </em>
                      </div>
                      <div className="hc-bar" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
                        <span style={{ width: `${Math.min(percent, 100)}%` }} />
                      </div>
                      <p className="hc-card__meta">
                        <span>👥 {Number(campaign.supporters || 0).toLocaleString("en-IN")} supporters</span>
                        <span>{left > 0 ? `${formatRupees(left)} still needed` : "Goal reached 🎉"}</span>
                      </p>

                      <div className="hc-card__actions">
                        <button
                          type="button"
                          className="hc-btn hc-btn--primary"
                          onClick={() => goToDonate({ cause: campaign.cause })}
                        >
                          ♥ Donate Now
                        </button>
                        <Link to="/campaigns" className="hc-btn hc-btn--ghost">
                          Details
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ===== HOW IT WORKS ===== */}
        <section className="hp-section hp-section--tint">
          <div className="hp-container">
            <div className="hp-heading hp-reveal">
              <span className="hp-eyebrow">HOW IT WORKS</span>
              <h2>Making a Difference Is Simple</h2>
              <p>From choosing a cause to seeing the impact, it takes less than two minutes.</p>
            </div>
            <ol className="hp-steps">
              {steps.map((step, index) => (
                <li
                  key={step.title}
                  className="hp-step hp-reveal"
                  style={{ "--d": `${index * 120}ms` }}
                >
                  <span className="hp-step__icon">{step.icon}</span>
                  <span className="hp-step__num">Step {index + 1}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ===== QUICK DONATE ===== */}
        <section className="hp-section hp-quick">
          <div className="hp-container hp-quick__grid">
            <div className="hp-quick__text hp-reveal hp-reveal--left">
              <span className="hp-eyebrow hp-eyebrow--light">START WITH US</span>
              <h2>Ready to Make a Difference Today?</h2>
              <p>
                Choose an amount and continue to our secure donation page. You can
                change the cause, give monthly and pay with UPI or card on the next
                step.
              </p>
              <ul className="hp-quick__points">
                <li>✓ Instant donation certificate</li>
                <li>✓ One-time or monthly giving</li>
                <li>✓ Track the campaign you support</li>
              </ul>
            </div>

            <div className="hp-quick__card hp-reveal hp-reveal--right">
              <h3>Make a Donation</h3>
              <div className="hp-amounts">
                {quickAmounts.map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    className={`hp-amount ${!customAmount && selectedAmount === amount ? "is-active" : ""}`}
                    onClick={() => {
                      setSelectedAmount(amount);
                      setCustomAmount("");
                    }}
                  >
                    ₹{amount.toLocaleString("en-IN")}
                  </button>
                ))}
              </div>

              <label className="hp-field">
                <span>Or enter your own amount</span>
                <input
                  id="hp-custom-amount"
                  type="number"
                  min="1"
                  placeholder="₹ Custom amount"
                  value={customAmount}
                  onChange={(event) => setCustomAmount(event.target.value)}
                />
              </label>

              <p className="hp-quick__impact">
                {amountImpact[donateAmount]
                  ? `₹${donateAmount.toLocaleString("en-IN")} ${amountImpact[donateAmount]}.`
                  : "Every rupee helps a family in need."}
              </p>

              <button
                type="button"
                className="hp-btn hp-btn--primary hp-btn--block"
                onClick={() => goToDonate({ amount: donateAmount })}
              >
                Donate ₹{donateAmount.toLocaleString("en-IN")} <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </section>

        {/* ===== EVENTS, STORY & NEWS ===== */}
        <section className="hp-section">
          <div className="hp-container">
            <div className="hp-heading hp-reveal">
              <span className="hp-eyebrow">WHAT'S HAPPENING</span>
              <h2>Events, Stories and News</h2>
              <p>Join an upcoming drive or read about the work your support makes possible.</p>
            </div>

            <div className="hp-updates">
              <div className="hp-panel hp-reveal" style={{ "--d": "0ms" }}>
                <h3>Upcoming Events</h3>
                {events.map((event) => (
                  <article key={event.title} className="hp-event">
                    <div className="hp-event__date">
                      <b>{event.day}</b>
                      <span>{event.month}</span>
                    </div>
                    <div>
                      <h4>{event.title}</h4>
                      <p>
                        {event.place} · {event.time}
                      </p>
                      <Link to="/volunteer">Join as volunteer →</Link>
                    </div>
                  </article>
                ))}
              </div>

              <div className="hp-panel hp-panel--story hp-reveal" style={{ "--d": "120ms" }}>
                <h3>Success Story</h3>
                <div className="hp-story">
                  <img src="images/campaign4.webp" alt="Child learning with a volunteer" loading="lazy" />
                  <blockquote>
                    “Because of community support, I can continue my education and
                    dream about a better future.”
                  </blockquote>
                  <p>
                    <strong>Riya, 12</strong> · Education Programme, Ahmedabad
                  </p>
                </div>
              </div>

              <div className="hp-panel hp-reveal" style={{ "--d": "240ms" }}>
                <h3>Latest News</h3>
                {news.map((item) => (
                  <article key={item.title} className="hp-news">
                    <img src={item.image} alt="" loading="lazy" />
                    <div>
                      <h4>{item.title}</h4>
                      <small>{item.date}</small>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ===== REVIEWS ===== */}
        <section className="hp-section hp-section--tint">
          <div className="hp-container">
            <div className="hp-heading hp-reveal">
              <span className="hp-eyebrow">WHAT PEOPLE SAY</span>
              <h2>Our Happy Supporters</h2>
              <p>Hear from people who have joined us in creating positive change.</p>
            </div>

            <div className="hp-review hp-reveal">
              <button
                type="button"
                className="hp-arrow hp-arrow--dark"
                aria-label="Previous review"
                onClick={() => setReviewIndex((reviewIndex - 1 + reviews.length) % reviews.length)}
              >
                ‹
              </button>

              <div key={reviewIndex} className="hp-review__card">
                <img src={review.image} alt={review.name} loading="lazy" />
                <div>
                  <div className="hp-stars" aria-label="5 out of 5">
                    ★★★★★
                  </div>
                  <blockquote>“{review.text}”</blockquote>
                  <strong>{review.name}</strong>
                  <span>{review.role}</span>
                </div>
              </div>

              <button
                type="button"
                className="hp-arrow hp-arrow--dark"
                aria-label="Next review"
                onClick={() => setReviewIndex((reviewIndex + 1) % reviews.length)}
              >
                ›
              </button>
            </div>

            <div className="hp-dots hp-dots--center">
              {reviews.map((item, index) => (
                <button
                  key={item.name}
                  type="button"
                  aria-label={`Review ${index + 1}`}
                  className={`hp-dot hp-dot--dark ${reviewIndex === index ? "is-active" : ""}`}
                  onClick={() => setReviewIndex(index)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* ===== CONTACT ===== */}
        <section className="hp-section" id="contact">
          <div className="hp-container hp-contact">
            <div className="hp-reveal hp-reveal--left">
              <span className="hp-eyebrow">GET IN TOUCH</span>
              <h2>Let's Make a Difference Together</h2>
              <p>
                Questions about donating, volunteering or partnering with us? Send
                us a message and our team will reply soon.
              </p>
              <ul className="hp-contact__list">
                <li>
                  <span>⌖</span>
                  <div>
                    <strong>Our Location</strong>
                    <small>123 Charity Street, Ahmedabad, Gujarat</small>
                  </div>
                </li>
                <li>
                  <span>☎</span>
                  <div>
                    <strong>Call Us</strong>
                    <small>+91 98765 43210</small>
                  </div>
                </li>
                <li>
                  <span>✉</span>
                  <div>
                    <strong>Email Us</strong>
                    <small>support@helpinghands.org</small>
                  </div>
                </li>
              </ul>
            </div>

            <div className="hp-contact__card hp-reveal hp-reveal--right">
              {messageSent ? (
                <div className="hp-sent" role="status">
                  <span>✓</span>
                  <h3>Message sent</h3>
                  <p>Thank you for reaching out. Our team will get back to you soon.</p>
                  <button
                    type="button"
                    className="hp-btn hp-btn--secondary"
                    onClick={() => setMessageSent(false)}
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form className="hp-form" onSubmit={handleContactSubmit}>
                  <div className="hp-form__row">
                    <label className="hp-field">
                      <span>Your Name</span>
                      <input id="hp-name" type="text" placeholder="Full name" required />
                    </label>
                    <label className="hp-field">
                      <span>Your Email</span>
                      <input id="hp-email" type="email" placeholder="you@example.com" required />
                    </label>
                  </div>
                  <label className="hp-field">
                    <span>Subject</span>
                    <select id="hp-subject" defaultValue="" required>
                      <option value="" disabled>
                        Select a subject
                      </option>
                      <option>Donation</option>
                      <option>Volunteering</option>
                      <option>Partnership</option>
                      <option>Other</option>
                    </select>
                  </label>
                  <label className="hp-field">
                    <span>Message</span>
                    <textarea id="hp-message" rows="4" placeholder="How can we help?" required />
                  </label>
                  <button type="submit" className="hp-btn hp-btn--primary hp-btn--block">
                    Send Message <span aria-hidden="true">→</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* ===== BOTTOM BANNER ===== */}
        <section className="hp-container hp-banner hp-reveal">
          <div className="hp-banner__text">
            <span className="hp-eyebrow hp-eyebrow--light">TOGETHER FOR A BETTER TOMORROW</span>
            <h2>Together We Can Change Lives</h2>
            <p>
              Your small contribution can bring education, food, healthcare and
              hope to people who need it most.
            </p>
            <div className="hp-actions">
              <button type="button" className="hp-btn hp-btn--light" onClick={() => goToDonate()}>
                ♥ Donate Now <span aria-hidden="true">→</span>
              </button>
              <Link to="/volunteer" className="hp-btn hp-btn--ghost-light">
                Become a Volunteer
              </Link>
            </div>
          </div>
          <img
            className="hp-banner__img"
            src="images/slowly.webp"
            alt="Smiling child holding books"
            loading="lazy"
          />
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Home;
