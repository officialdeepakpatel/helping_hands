import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import { getCampaigns, STORE_EVENT } from "../../data/storage";
import { formatRupees, getPercent, daysLeft, photoFallback } from "../../utils/helpers";
import "./Campaigns.css";

/* ================================
   FILTERS & SORT OPTIONS
================================ */
const causeFilters = [
  "All Causes",
  "Education",
  "Food",
  "Healthcare",
  "Children",
  "Community",
];

const sortOptions = {
  featured: "Featured",
  ending: "Ending soon",
  funded: "Most funded",
  goal: "Closest to goal",
};

/* ================================
   DONOR QUOTES
================================ */
const donorQuotes = [
  {
    quote:
      "Seeing the progress of each campaign made it easy to understand where my money was going. I now give every month.",
    name: "Rahul K.",
    role: "Monthly donor, Ahmedabad",
    initials: "RK",
  },
  {
    quote:
      "Helping others does not need a huge amount. When many people give a little together, the impact becomes much larger.",
    name: "Anjali S.",
    role: "Supporter since 2022",
    initials: "AS",
  },
  {
    quote:
      "I liked that I could read the goal and purpose before donating, and the certificate arrived straight after payment.",
    name: "Vikas P.",
    role: "First-time donor",
    initials: "VP",
  },
];

/* ================================
   FAQ
================================ */
const faqs = [
  {
    q: "How do I donate to a specific campaign?",
    a: "Click Donate on any campaign card. The donation page opens with that cause already selected, so you only need to choose an amount and payment method.",
  },
  {
    q: "Can I give every month?",
    a: "Yes. On the donation page, choose Monthly instead of One-Time to support a cause on a regular basis.",
  },
  {
    q: "Which payment methods can I use?",
    a: "You can pay with UPI apps such as Google Pay, PhonePe, Paytm and BHIM, or with a debit or credit card.",
  },
  {
    q: "Will I get a receipt or certificate?",
    a: "Yes. A donation certificate with your transaction ID is shown right after payment, and you can share it on WhatsApp or Facebook.",
  },
  {
    q: "How can I follow a campaign's progress?",
    a: "Every campaign shows how much has been raised, its goal, the number of supporters and the days left. Click View Details for the full picture.",
  },
];

/* ================================
   CAMPAIGNS PAGE
================================ */
function Campaigns() {
  const navigate = useNavigate();

  // Refresh the list when campaigns change (e.g. new data from the server).
  const [storeVersion, setStoreVersion] = useState(0);
  useEffect(() => {
    const refresh = () => setStoreVersion((v) => v + 1);
    window.addEventListener(STORE_EVENT, refresh);
    return () => window.removeEventListener(STORE_EVENT, refresh);
  }, []);

  // Active campaigns + number of days left.
  const campaigns = useMemo(
    () =>
      getCampaigns()
        .filter((c) => c.status === "Active")
        .map((c) => ({ ...c, days: daysLeft(c.endDate) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [storeVersion],
  );

  const [activeFilter, setActiveFilter] = useState("All Causes");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);

  // Totals shown in the hero and stats row.
  const totals = useMemo(
    () => ({
      raised: campaigns.reduce((sum, c) => sum + (Number(c.raised) || 0), 0),
      supporters: campaigns.reduce((sum, c) => sum + (Number(c.supporters) || 0), 0),
      count: campaigns.length,
    }),
    [campaigns],
  );

  // Campaigns after filter, search and sort.
  const visibleCampaigns = useMemo(() => {
    const text = search.trim().toLowerCase();

    const list = campaigns.filter((c) => {
      const matchesFilter = activeFilter === "All Causes" || c.category === activeFilter;
      const matchesSearch =
        !text ||
        String(c.title || "").toLowerCase().includes(text) ||
        String(c.description || "").toLowerCase().includes(text) ||
        String(c.category || "").toLowerCase().includes(text);
      return matchesFilter && matchesSearch;
    });

    if (sortBy === "featured") {
      list.sort(
        (a, b) =>
          Number(!!b.featured) - Number(!!a.featured) ||
          String(b.createdAt || b.createdOn || "").localeCompare(String(a.createdAt || a.createdOn || "")),
      );
    }
    if (sortBy === "ending") list.sort((a, b) => a.days - b.days);
    if (sortBy === "funded") list.sort((a, b) => b.raised - a.raised);
    if (sortBy === "goal") {
      list.sort((a, b) => getPercent(b.raised, b.goal) - getPercent(a.raised, a.goal));
    }

    return list;
  }, [activeFilter, search, sortBy, campaigns]);

  const goToDonate = (campaign) => {
    navigate("/donate", {
      state: {
        cause: campaign?.donateCause || "Education",
        campaignId: campaign?.id || "",
        campaignTitle: campaign?.title || "",
      },
    });
  };

  const scrollToCampaigns = () => {
    document.getElementById("all-campaigns")?.scrollIntoView({ behavior: "smooth" });
  };

  const resetFilters = () => {
    setActiveFilter("All Causes");
    setSearch("");
    setSortBy("featured");
  };

  return (
    <>
      <Header />

      <div className="public-campaigns">
        {/* ===== HERO ===== */}
        <section className="cp-hero">
          <div className="cp-container cp-hero__grid">
            <div>
              <p className="cp-crumbs">Home / Campaigns</p>
              <span className="cp-eyebrow">OUR CAMPAIGNS</span>
              <h1>
                Causes That Need <span>Your Support</span>
              </h1>
              <p className="cp-hero__lead">
                Every campaign is a real need with a clear goal. Choose a cause,
                see exactly how close it is to its target, and donate in a few
                simple steps.
              </p>
              <div className="cp-actions">
                <button type="button" className="cp-btn cp-btn--primary" onClick={scrollToCampaigns}>
                  Browse Campaigns <span aria-hidden="true">→</span>
                </button>
                <button type="button" className="cp-btn cp-btn--secondary" onClick={() => goToDonate(null)}>
                  ♥ Donate Now
                </button>
              </div>
              <ul className="cp-trust">
                <li>✓ Pay with UPI or card</li>
                <li>✓ Instant donation certificate</li>
                <li>✓ Progress shown on every campaign</li>
              </ul>
            </div>

            <div className="cp-hero__visual">
              <div className="cp-hero__panel">
                <img src="images/hero2.webp" alt="Children supported by Helping Hands campaigns" />
              </div>
              <div className="cp-hero__card">
                <small>Raised across active campaigns</small>
                <strong>{formatRupees(totals.raised)}</strong>
                <span>from {totals.supporters.toLocaleString("en-IN")} supporters</span>
              </div>
            </div>
          </div>
        </section>

        {/* ===== STATS ===== */}
        <section className="cp-container cp-stats">
          <div className="cp-stat">
            <span className="cp-stat__icon">★</span>
            <div>
              <strong>{totals.count}</strong>
              <span>Active Campaigns</span>
            </div>
          </div>
          <div className="cp-stat">
            <span className="cp-stat__icon">₹</span>
            <div>
              <strong>{formatRupees(totals.raised)}</strong>
              <span>Raised So Far</span>
            </div>
          </div>
          <div className="cp-stat">
            <span className="cp-stat__icon">♥</span>
            <div>
              <strong>{totals.supporters.toLocaleString("en-IN")}</strong>
              <span>Supporters</span>
            </div>
          </div>
          <div className="cp-stat">
            <span className="cp-stat__icon">✓</span>
            <div>
              <strong>1,250+</strong>
              <span>People Supported</span>
            </div>
          </div>
        </section>

        {/* ===== ALL CAMPAIGNS ===== */}
        <section className="cp-section" id="all-campaigns">
          <div className="cp-container">
            <div className="cp-heading">
              <span className="cp-eyebrow">EXPLORE CAMPAIGNS</span>
              <h2>Find a Cause Close to Your Heart</h2>
              <p>Filter by cause, search by name, or sort to see which campaigns need help soonest.</p>
            </div>

            <div className="cp-toolbar">
              <div className="cp-filters" role="tablist" aria-label="Filter by cause">
                {causeFilters.map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    role="tab"
                    aria-selected={activeFilter === filter}
                    className={`cp-chip ${activeFilter === filter ? "is-active" : ""}`}
                    onClick={() => setActiveFilter(filter)}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              <div className="cp-tools">
                <label className="cp-search">
                  <span aria-hidden="true">⌕</span>
                  <input
                    id="cp-search"
                    type="search"
                    placeholder="Search campaigns"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                </label>
                <label className="cp-sort">
                  <span>Sort</span>
                  <select id="cp-sort" value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                    {Object.entries(sortOptions).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <p className="cp-count">
              Showing <strong>{visibleCampaigns.length}</strong> of {campaigns.length} campaigns
            </p>

            {visibleCampaigns.length === 0 ? (
              <div className="cp-empty">
                <h3>No campaigns match your search</h3>
                <p>Try a different word or show all causes.</p>
                <button type="button" className="cp-btn cp-btn--secondary" onClick={resetFilters}>
                  Show All Campaigns
                </button>
              </div>
            ) : (
              <div className="cp-grid">
                {visibleCampaigns.map((campaign) => {
                  const percent = getPercent(campaign.raised, campaign.goal);
                  const isUrgent = campaign.days <= 15;

                  return (
                    <article key={campaign.id} className="cp-card">
                      <div className="cp-card__image">
                        <img src={campaign.image} alt={campaign.title} loading="lazy" onError={photoFallback(campaign)} className={/^(data:|https?:)/.test(campaign.image || "") ? "is-photo" : ""} />
                        <span className="cp-tag">{campaign.category}</span>
                        {isUrgent && (
                          <span className="cp-tag cp-tag--urgent">Ends in {campaign.days} days</span>
                        )}
                      </div>
                      <div className="cp-card__body">
                        <h3>{campaign.title}</h3>
                        <p>{campaign.description}</p>
                        <div className="cp-progress">
                          <div className="cp-progress__top">
                            <strong>{formatRupees(campaign.raised)}</strong>
                            <span className="cp-progress__pct">{percent}%</span>
                          </div>
                          <div className="cp-bar">
                            <span style={{ width: `${percent}%` }} />
                          </div>
                          <div className="cp-progress__meta">
                            <span>Goal {formatRupees(campaign.goal)}</span>
                            <span>
                              {campaign.supporters} supporters · {campaign.days} days left
                            </span>
                          </div>
                        </div>
                        <div className="cp-card__actions">
                          <button
                            type="button"
                            className="cp-btn cp-btn--primary cp-btn--small"
                            onClick={() => goToDonate(campaign)}
                          >
                            ♥ Donate
                          </button>
                          <button type="button" className="cp-link" onClick={() => setSelectedCampaign(campaign)}>
                            View Details →
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ===== FEATURED CAMPAIGN ===== */}
        <section className="cp-container cp-feature">
          <div className="cp-feature__image">
            <img src="images/Education1.webp" alt="Child reading a book" />
            <div className="cp-feature__caption">
              <span>FEATURED CAMPAIGN</span>
              <h3>Education Opens Doors</h3>
            </div>
          </div>
          <div className="cp-feature__content">
            <span className="cp-eyebrow cp-eyebrow--light">FEATURED THIS MONTH</span>
            <h2>Give Children a Chance to Dream Bigger</h2>
            <p>
              This campaign funds school supplies, learning centres and
              after-school tutoring for children who have fallen behind. ₹1,000
              covers a full year of notebooks, books and stationery for one child.
            </p>
            <div className="cp-feature__stats">
              <div>
                <strong>₹1,82,500</strong>
                <span>Raised</span>
              </div>
              <div>
                <strong>₹2,50,000</strong>
                <span>Goal</span>
              </div>
              <div>
                <strong>326</strong>
                <span>Supporters</span>
              </div>
            </div>
            <div className="cp-feature__progress">
              <div>
                <span>Campaign progress</span>
                <strong>73%</strong>
              </div>
              <div className="cp-bar cp-bar--light">
                <span style={{ width: "73%" }} />
              </div>
            </div>
            <button type="button" className="cp-btn cp-btn--light" onClick={() => goToDonate(campaigns[0])}>
              ♥ Support This Campaign <span aria-hidden="true">→</span>
            </button>
          </div>
        </section>

        {/* ===== DONOR VOICES ===== */}
        <section className="cp-section">
          <div className="cp-container">
            <div className="cp-heading">
              <span className="cp-eyebrow">DONOR VOICES</span>
              <h2>Why People Support Our Campaigns</h2>
              <p>Every donor becomes part of the Helping Hands community.</p>
            </div>
            <div className="cp-quotes">
              {donorQuotes.map((item) => (
                <figure key={item.name} className="cp-quote">
                  <div className="cp-stars" aria-label="5 out of 5">
                    ★★★★★
                  </div>
                  <blockquote>“{item.quote}”</blockquote>
                  <figcaption>
                    <span className="cp-avatar">{item.initials}</span>
                    <div>
                      <strong>{item.name}</strong>
                      <small>{item.role}</small>
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* ===== FAQ ===== */}
        <section className="cp-section cp-section--tint">
          <div className="cp-container cp-faq-wrap">
            <div className="cp-faq-intro">
              <span className="cp-eyebrow">FREQUENTLY ASKED QUESTIONS</span>
              <h2>Before You Donate</h2>
              <p>Answers to the questions donors ask us most often.</p>
            </div>
            <div className="cp-faq">
              {faqs.map((faq, index) => {
                const isOpen = openFaq === index;
                return (
                  <div key={faq.q} className={`cp-faq__item ${isOpen ? "is-open" : ""}`}>
                    <button
                      type="button"
                      className="cp-faq__question"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                    >
                      <span>{faq.q}</span>
                      <b aria-hidden="true">{isOpen ? "−" : "+"}</b>
                    </button>
                    {isOpen && <p className="cp-faq__answer">{faq.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ===== CALL TO ACTION ===== */}
        <section className="cp-container cp-cta">
          <span className="cp-eyebrow cp-eyebrow--light">YOUR SUPPORT MATTERS</span>
          <h2>One Donation Can Be Someone's Hope.</h2>
          <p>Choose a campaign you believe in. Together, we can create meaningful change.</p>
          <div className="cp-actions cp-actions--center">
            <button type="button" className="cp-btn cp-btn--light" onClick={() => goToDonate(null)}>
              ♥ Donate Now <span aria-hidden="true">→</span>
            </button>
          </div>
        </section>

        {/* ===== CAMPAIGN DETAILS POPUP ===== */}
        {selectedCampaign && (
          <div className="cp-modal-overlay" onClick={() => setSelectedCampaign(null)}>
            <div
              className="cp-modal"
              role="dialog"
              aria-modal="true"
              aria-label={selectedCampaign.title}
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className="cp-modal__close"
                aria-label="Close"
                onClick={() => setSelectedCampaign(null)}
              >
                ×
              </button>
              <div className="cp-modal__image">
                <img src={selectedCampaign.image} alt={selectedCampaign.title} onError={photoFallback(selectedCampaign)} className={/^(data:|https?:)/.test(selectedCampaign.image || "") ? "is-photo" : ""} />
                {selectedCampaign.photoCredit && <small className="cp-modal__credit">Photo: {selectedCampaign.photoCredit}</small>}
              </div>
              <div className="cp-modal__content">
                <span className="cp-tag cp-tag--static">{selectedCampaign.category}</span>
                <h2>{selectedCampaign.title}</h2>
                <p>{selectedCampaign.description}</p>
                <div className="cp-progress">
                  <div className="cp-progress__top">
                    <strong>{formatRupees(selectedCampaign.raised)}</strong>
                    <span className="cp-progress__pct">
                      {getPercent(selectedCampaign.raised, selectedCampaign.goal)}%
                    </span>
                  </div>
                  <div className="cp-bar">
                    <span
                      style={{
                        width: `${getPercent(selectedCampaign.raised, selectedCampaign.goal)}%`,
                      }}
                    />
                  </div>
                  <div className="cp-progress__meta">
                    <span>Goal {formatRupees(selectedCampaign.goal)}</span>
                    <span>{formatRupees(selectedCampaign.goal - selectedCampaign.raised)} still needed</span>
                  </div>
                </div>
                <div className="cp-modal__stats">
                  <div>
                    <strong>{selectedCampaign.supporters}</strong>
                    <span>Supporters</span>
                  </div>
                  <div>
                    <strong>{selectedCampaign.days}</strong>
                    <span>Days Left</span>
                  </div>
                  <div>
                    <strong>{getPercent(selectedCampaign.raised, selectedCampaign.goal)}%</strong>
                    <span>Funded</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="cp-btn cp-btn--primary cp-btn--block"
                  onClick={() => goToDonate(selectedCampaign)}
                >
                  ♥ Donate to This Campaign <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </>
  );
}

export default Campaigns;
