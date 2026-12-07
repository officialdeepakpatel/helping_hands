import { useState } from "react";
import { Link } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import { addVolunteer } from "../../data/storage";
import "./Volunteer.css";

/* ================================
   WHY VOLUNTEER
================================ */
const reasons = [
  {
    icon: "♥",
    title: "Make an Impact",
    text: "Use your time and energy on projects that bring real change to children, families and neighbourhoods.",
  },
  {
    icon: "♟",
    title: "Meet New People",
    text: "Work alongside caring people who share your values and want their community to grow stronger.",
  },
  {
    icon: "★",
    title: "Grow Your Skills",
    text: "Build communication, leadership, teamwork and planning skills through hands-on experience.",
  },
  {
    icon: "✓",
    title: "Serve With Purpose",
    text: "Spend your free hours on something meaningful, at a pace that fits your studies, work or family life.",
  },
];

/* ================================
   VOLUNTEER ROLES
================================ */
const roles = [
  {
    id: "Education Support",
    image: "images/campaign4.webp",
    title: "Education Support",
    text: "Help children and young learners with reading sessions, homework help, mentoring and school supply drives.",
    commitment: "2–4 hours a week",
    goodFor: "Students, teachers, graduates",
    location: "Community learning centres",
  },
  {
    id: "Food & Community Support",
    image: "images/voluteer1.webp",
    title: "Food & Community Support",
    text: "Pack and distribute food kits, run community kitchens and help families access essential supplies.",
    commitment: "Weekend shifts",
    goodFor: "Anyone, no experience needed",
    location: "Distribution points across the city",
  },
  {
    id: "Community Wellness",
    image: "images/campaign3.webp",
    title: "Community Wellness",
    text: "Support health camps, help with registration and queues, and spread awareness on hygiene and nutrition.",
    commitment: "Event days, 4–6 hours",
    goodFor: "Healthcare students, organisers",
    location: "Health camps and local clinics",
  },
  {
    id: "Environment Projects",
    image: "images/voluteer3.webp",
    title: "Environment Projects",
    text: "Join tree plantation drives, neighbourhood clean-ups and awareness campaigns for greener communities.",
    commitment: "Monthly drives",
    goodFor: "Families, groups, corporate teams",
    location: "Parks, schools and public spaces",
  },
];

/* ================================
   HOW IT WORKS
================================ */
const steps = [
  {
    icon: "♥",
    title: "Choose Your Interest",
    text: "Explore the roles on this page and pick the area that matches your interests and free time.",
  },
  {
    icon: "✓",
    title: "Send Your Application",
    text: "Fill in the short form below with your contact details, skills and availability.",
  },
  {
    icon: "♟",
    title: "Meet Our Team",
    text: "Our volunteer coordinator reviews your application and calls or emails you to talk about suitable activities.",
  },
  {
    icon: "★",
    title: "Start Making Impact",
    text: "Attend a short orientation, join your first activity and start helping people in your community.",
  },
];

/* ================================
   BENEFITS & STATS
================================ */
const benefits = [
  {
    title: "Orientation before you start",
    text: "A short briefing on the activity, the people you will meet and what is expected of you.",
  },
  {
    title: "Flexible schedule",
    text: "Choose weekday or weekend activities and volunteer as often as your time allows.",
  },
  {
    title: "Team support on site",
    text: "Every activity is led by an experienced coordinator, so you are never on your own.",
  },
  {
    title: "Recognition for your work",
    text: "Regular volunteers are recognised for their contribution and can request a participation letter.",
  },
];

const stats = [
  { icon: "♟", value: "5K+", label: "Active Volunteers" },
  { icon: "♥", value: "100K+", label: "Lives Touched" },
  { icon: "★", value: "200+", label: "Community Projects" },
  { icon: "✓", value: "50K+", label: "Volunteer Hours" },
];

/* ================================
   FAQ
================================ */
const faqs = [
  {
    question: "Who can become a volunteer?",
    answer:
      "Anyone who wants to contribute their time, skills or effort to community activities can apply. You can choose opportunities based on your interests and availability.",
  },
  {
    question: "Do I need previous volunteering experience?",
    answer:
      "No. Experience helps for some activities, but most roles are suitable for beginners. Our team guides you before your first activity.",
  },
  {
    question: "How much time do I need to give?",
    answer:
      "There is no fixed schedule. You can help occasionally, on weekends or every week. Each role above shows a typical time commitment.",
  },
  {
    question: "What kind of work do volunteers do?",
    answer:
      "Volunteers help with education programmes, food distribution, health camps, environment drives, community events, awareness activities and digital support.",
  },
  {
    question: "Will I receive a volunteer certificate?",
    answer:
      "Recognition depends on the activity and your participation. Regular volunteers can request a participation letter from the Helping Hands team.",
  },
];

// Empty form values.
const emptyForm = {
  name: "",
  email: "",
  phone: "",
  interest: "",
  availability: "",
  city: "",
  skills: "",
  message: "",
};

/* ================================
   VOLUNTEER PAGE
================================ */
function Volunteer() {
  const [openFaq, setOpenFaq] = useState(0);
  const [form, setForm] = useState(emptyForm);
  const [submittedName, setSubmittedName] = useState("");

  // One handler for every input: uses the input's "name" attribute.
  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const scrollToForm = () => {
    document.getElementById("volunteer-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // "Apply for This Role" fills the interest and jumps to the form.
  const applyForRole = (roleId) => {
    setSubmittedName("");
    setForm((current) => ({ ...current, interest: roleId }));
    scrollToForm();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    addVolunteer({ ...form });
    setSubmittedName(form.name.trim().split(" ")[0] || "there");
    setForm(emptyForm);
  };

  return (
    <>
      <Header />

      <main className="vp">
        {/* ===== HERO ===== */}
        <section className="vp-hero">
          <div className="vp-container vp-hero__grid">
            <div className="vp-hero__content">
              <p className="vp-crumbs">Home / Volunteer</p>
              <span className="vp-eyebrow">VOLUNTEER WITH HELPING HANDS</span>
              <h1>
                Give Your Time.<span> Create Real Change.</span>
              </h1>
              <p className="vp-hero__lead">
                Helping Hands volunteers teach children, pack food kits, run health
                camps and plant trees across Gujarat. Whether you have two hours a
                month or every weekend, there is a role for you.
              </p>
              <div className="vp-actions">
                <button type="button" className="vp-btn vp-btn--primary" onClick={scrollToForm}>
                  Become a Volunteer <span aria-hidden="true">→</span>
                </button>
                <a href="#volunteer-opportunities" className="vp-btn vp-btn--secondary">
                  Explore Roles
                </a>
              </div>
              <ul className="vp-hero__facts">
                <li>
                  <strong>4</strong> volunteer roles
                </li>
                <li>
                  <strong>No</strong> experience needed
                </li>
                <li>
                  <strong>Flexible</strong> weekday & weekend shifts
                </li>
              </ul>
            </div>

            <div className="vp-hero__visual">
              <div className="vp-hero__panel">
                <img src="images/voluteer2.webp" alt="Helping Hands volunteer handing a food kit to children" />
              </div>
              <div className="vp-hero__badge">
                <span className="vp-hero__badge-icon">♥</span>
                <div>
                  <strong>Every hour counts</strong>
                  <small>Join 5,000+ volunteers</small>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===== WHY VOLUNTEER ===== */}
        <section className="vp-section">
          <div className="vp-container">
            <div className="vp-heading">
              <span className="vp-eyebrow">WHY VOLUNTEER?</span>
              <h2>Your Time Is One of the Greatest Gifts You Can Give</h2>
              <p>
                Volunteering is more than giving your time. It is about becoming
                part of a community, supporting real causes and helping people move
                toward a better future.
              </p>
            </div>
            <div className="vp-grid vp-grid--4">
              {reasons.map((reason) => (
                <article key={reason.title} className="vp-card">
                  <span className="vp-icon">{reason.icon}</span>
                  <h3>{reason.title}</h3>
                  <p>{reason.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ===== ROLES ===== */}
        <section className="vp-section vp-section--tint" id="volunteer-opportunities">
          <div className="vp-container">
            <div className="vp-heading">
              <span className="vp-eyebrow">WAYS YOU CAN HELP</span>
              <h2>Find a Volunteer Role That Fits You</h2>
              <p>
                Everyone has something valuable to offer. Pick the area where your
                interests and skills can make the biggest difference.
              </p>
            </div>
            <div className="vp-roles">
              {roles.map((role) => (
                <article key={role.id} className="vp-role">
                  <div className="vp-role__image">
                    <img src={role.image} alt={role.title} />
                  </div>
                  <div className="vp-role__body">
                    <h3>{role.title}</h3>
                    <p>{role.text}</p>
                    <dl className="vp-role__meta">
                      <div>
                        <dt>Time</dt>
                        <dd>{role.commitment}</dd>
                      </div>
                      <div>
                        <dt>Good for</dt>
                        <dd>{role.goodFor}</dd>
                      </div>
                      <div>
                        <dt>Where</dt>
                        <dd>{role.location}</dd>
                      </div>
                    </dl>
                    <button
                      type="button"
                      className="vp-btn vp-btn--primary vp-btn--small"
                      onClick={() => applyForRole(role.id)}
                    >
                      Apply for This Role <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ===== HOW IT WORKS ===== */}
        <section className="vp-section">
          <div className="vp-container">
            <div className="vp-heading">
              <span className="vp-eyebrow">HOW IT WORKS</span>
              <h2>Becoming a Volunteer Is Simple</h2>
              <p>Four steps from your first click to your first activity.</p>
            </div>
            <ol className="vp-steps">
              {steps.map((step, index) => (
                <li key={step.title} className="vp-step">
                  <span className="vp-step__number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="vp-icon">{step.icon}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ===== STATS ===== */}
        <section className="vp-container vp-stats">
          {stats.map((stat) => (
            <div key={stat.label} className="vp-stat">
              <span className="vp-stat__icon">{stat.icon}</span>
              <div>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            </div>
          ))}
        </section>

        {/* ===== WHAT YOU GET ===== */}
        <section className="vp-section">
          <div className="vp-container vp-split">
            <div className="vp-split__image">
              <img src="images/voluteer4.webp" alt="Helping Hands volunteers together" />
            </div>
            <div className="vp-split__content">
              <span className="vp-eyebrow">WHAT YOU GET</span>
              <h2>More Than Volunteers. We Are a Community.</h2>
              <p>
                Helping Hands brings together people who believe everyone deserves
                to live with dignity, safety and hope. We make sure every volunteer
                feels prepared, supported and valued.
              </p>
              <ul className="vp-benefits">
                {benefits.map((benefit) => (
                  <li key={benefit.title}>
                    <span className="vp-check">✓</span>
                    <div>
                      <strong>{benefit.title}</strong>
                      <p>{benefit.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ===== APPLICATION FORM ===== */}
        <section className="vp-section vp-section--tint" id="volunteer-form">
          <div className="vp-container vp-apply">
            <div className="vp-apply__intro">
              <span className="vp-eyebrow">START YOUR JOURNEY</span>
              <h2>Ready to Become a Helping Hand?</h2>
              <p>
                Tell us a little about yourself and the kind of work you would like
                to do. It takes about two minutes.
              </p>
              <div className="vp-next">
                <h3>What happens next</h3>
                <ol>
                  <li>We review your application.</li>
                  <li>Our coordinator calls or emails you.</li>
                  <li>You join a short orientation and your first activity.</li>
                </ol>
              </div>
              <div className="vp-contact">
                <span>Questions before you apply?</span>
                <strong>+91 98765 43210</strong>
                <strong>support@helpinghands.org</strong>
              </div>
            </div>

            <div className="vp-form-card">
              {submittedName ? (
                <div className="vp-success" role="status">
                  <span className="vp-success__icon">✓</span>
                  <h3>Thank you, {submittedName}!</h3>
                  <p>
                    Your volunteer application has been received. Our team will
                    contact you soon to talk about the next step.
                  </p>
                  <button type="button" className="vp-btn vp-btn--secondary" onClick={() => setSubmittedName("")}>
                    Submit Another Application
                  </button>
                </div>
              ) : (
                <form className="vp-form" onSubmit={handleSubmit}>
                  <div className="vp-form__title">
                    <h3>Volunteer Application</h3>
                    <p>Fields marked * are required.</p>
                  </div>

                  <div className="vp-form__row">
                    <label className="vp-field">
                      <span>Full Name *</span>
                      <input
                        id="vp-name"
                        name="name"
                        type="text"
                        placeholder="Enter your name"
                        value={form.name}
                        onChange={handleChange}
                        required
                      />
                    </label>
                    <label className="vp-field">
                      <span>Email Address *</span>
                      <input
                        id="vp-email"
                        name="email"
                        type="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={handleChange}
                        required
                      />
                    </label>
                  </div>

                  <div className="vp-form__row">
                    <label className="vp-field">
                      <span>Phone Number *</span>
                      <input
                        id="vp-phone"
                        name="phone"
                        type="tel"
                        placeholder="10-digit mobile number"
                        pattern="[0-9]{10}"
                        title="Enter a 10-digit mobile number"
                        value={form.phone}
                        onChange={handleChange}
                        required
                      />
                    </label>
                    <label className="vp-field">
                      <span>City *</span>
                      <input
                        id="vp-city"
                        name="city"
                        type="text"
                        placeholder="Enter your city"
                        value={form.city}
                        onChange={handleChange}
                        required
                      />
                    </label>
                  </div>

                  <div className="vp-form__row">
                    <label className="vp-field">
                      <span>Area of Interest *</span>
                      <select id="vp-interest" name="interest" value={form.interest} onChange={handleChange} required>
                        <option value="" disabled>
                          Select an area
                        </option>
                        {roles.map((role) => (
                          <option key={role.id} value={role.id}>
                            {role.title}
                          </option>
                        ))}
                        <option value="Events & Awareness">Events & Awareness</option>
                        <option value="Digital Support">Digital Support</option>
                      </select>
                    </label>
                    <label className="vp-field">
                      <span>Availability *</span>
                      <select
                        id="vp-availability"
                        name="availability"
                        value={form.availability}
                        onChange={handleChange}
                        required
                      >
                        <option value="" disabled>
                          When can you help?
                        </option>
                        <option>Weekdays</option>
                        <option>Weekends</option>
                        <option>Both weekdays and weekends</option>
                        <option>Occasional events only</option>
                      </select>
                    </label>
                  </div>

                  <label className="vp-field">
                    <span>Skills</span>
                    <input
                      id="vp-skills"
                      name="skills"
                      type="text"
                      placeholder="e.g. Teaching, event management, first aid"
                      value={form.skills}
                      onChange={handleChange}
                    />
                  </label>

                  <label className="vp-field">
                    <span>Why would you like to volunteer?</span>
                    <textarea
                      id="vp-message"
                      name="message"
                      rows="4"
                      placeholder="Tell us a little about yourself..."
                      value={form.message}
                      onChange={handleChange}
                    />
                  </label>

                  <button type="submit" className="vp-btn vp-btn--primary vp-btn--block">
                    Submit Application <span aria-hidden="true">→</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* ===== FAQ ===== */}
        <section className="vp-section">
          <div className="vp-container">
            <div className="vp-heading">
              <span className="vp-eyebrow">VOLUNTEER FAQ</span>
              <h2>Questions You May Have</h2>
              <p>Quick answers about volunteering with Helping Hands.</p>
            </div>
            <div className="vp-faq">
              {faqs.map((faq, index) => {
                const isOpen = openFaq === index;
                return (
                  <div key={faq.question} className={`vp-faq__item ${isOpen ? "is-open" : ""}`}>
                    <button
                      type="button"
                      className="vp-faq__question"
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                      aria-expanded={isOpen}
                    >
                      <span>{faq.question}</span>
                      <b aria-hidden="true">{isOpen ? "−" : "+"}</b>
                    </button>
                    {isOpen && <p className="vp-faq__answer">{faq.answer}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ===== CALL TO ACTION ===== */}
        <section className="vp-container vp-cta">
          <span className="vp-eyebrow">TOGETHER FOR A BETTER TOMORROW</span>
          <h2>Your Time Can Be Someone's Hope.</h2>
          <p>Join Helping Hands and turn your time, skills and kindness into action.</p>
          <div className="vp-actions vp-actions--center">
            <button type="button" className="vp-btn vp-btn--primary" onClick={scrollToForm}>
              Become a Volunteer <span aria-hidden="true">→</span>
            </button>
            <Link to="/campaigns" className="vp-btn vp-btn--secondary">
              Explore Campaigns
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Volunteer;
