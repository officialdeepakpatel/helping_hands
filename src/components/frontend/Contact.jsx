import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import { addMessage, getCurrentUser } from "../../data/storage";
import "./Contact.css";

/* ================================
   TOP BANNER SLIDES
================================ */
const bannerSlides = [
  {
    image: "images/contact3.webp",
    title: "We're Here to Help",
    text: "Have a question? Reach out to the Helping Hands team.",
  },
  {
    image: "images/contact2.webp",
    title: "Let's Make a Difference",
    text: "Every conversation can be the beginning of positive change.",
  },
  {
    image: "images/contact1.webp",
    title: "Your Voice Matters",
    text: "Connect with us, share your ideas, and be part of our mission.",
  },
];

/* ================================
   HOW CAN WE HELP CARDS
================================ */
const helpCards = [
  {
    number: "01",
    icon: "💙",
    title: "General Support",
    description:
      "Get answers about Helping Hands, our mission, website, and community work.",
  },
  {
    number: "02",
    icon: "🤝",
    title: "Become a Volunteer",
    description:
      "Join our growing community and use your time and skills to support meaningful causes.",
  },
  {
    number: "03",
    icon: "🎁",
    title: "Donation Support",
    description:
      "Need help understanding donations, campaigns, or how your contribution can help?",
  },
  {
    number: "04",
    icon: "📢",
    title: "Campaign Questions",
    description:
      "Learn more about our campaigns, causes, goals, and the people we support.",
  },
];

/* ================================
   FAQ
================================ */
const faqs = [
  {
    question: "How can I contact Helping Hands?",
    answer:
      "You can contact us using the message form, email, phone, or location information provided on this page.",
  },
  {
    question: "How can I become a volunteer?",
    answer:
      "Send us a message with your interests and availability. Our team can guide you toward suitable opportunities.",
  },
  {
    question: "How can I support a campaign?",
    answer:
      "Visit our campaigns section, explore the available causes, and choose a campaign you would like to support.",
  },
  {
    question: "Can I ask about my donation?",
    answer:
      "Yes. Send your question through the contact form and provide enough information for our team to assist you.",
  },
];

/* ================================
   CONTACT PAGE
================================ */
function Contact() {
  const navigate = useNavigate();
  const [messageSent, setMessageSent] = useState(false);
  const currentUser = getCurrentUser();
  const [slideIndex, setSlideIndex] = useState(0);
  const [openFaq, setOpenFaq] = useState(null);

  // Change banner slide every 4.5 seconds.
  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((i) => (i + 1) % bannerSlides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => {
    setSlideIndex((i) => (i + 1) % bannerSlides.length);
  };

  const previousSlide = () => {
    setSlideIndex((i) => (i - 1 + bannerSlides.length) % bannerSlides.length);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const form = event.target;

    addMessage({
      name: form.elements.cname.value.trim(),
      email: form.elements.cemail.value.trim(),
      subject: form.elements.csubject.value.trim() || "General",
      message: form.elements.cmessage.value.trim(),
    });

    form.reset();
    setMessageSent(true);
  };

  const slide = bannerSlides[slideIndex];

  return (
    <>
      <Header />

      <main className="contact-page">
        {/* ===== TOP BANNER ===== */}
        <section className="contact-top-banner">
          <div className="banner-background" />
          <div className="banner-content">
            <span className="banner-label">HELPING HANDS • CONNECT WITH US</span>
            <h1 key={slideIndex}>{slide.title}</h1>
            <p key={`text-${slideIndex}`}>{slide.text}</p>
          </div>
          <div className="banner-photo">
            <img key={slide.image} src={slide.image} alt="Helping Hands community" />
          </div>
          <button className="banner-control banner-left" onClick={previousSlide} aria-label="Previous banner">
            ‹
          </button>
          <button className="banner-control banner-right" onClick={nextSlide} aria-label="Next banner">
            ›
          </button>
          <div className="banner-pagination">
            {bannerSlides.map((item, index) => (
              <button
                key={index}
                className={slideIndex === index ? "selected" : ""}
                onClick={() => setSlideIndex(index)}
                aria-label={`Banner ${index + 1}`}
              />
            ))}
          </div>
        </section>

        {/* ===== STRIP ===== */}
        <section className="contact-strip">
          <div className="strip-icon">✦</div>
          <div className="strip-text">
            <span>ONE HELPING HAND</span>
            <strong>Can Start a Chain of Change.</strong>
          </div>
          <div className="strip-image">
            <img src="images/contact4.webp" alt="Helping community" />
          </div>
          <div className="strip-decoration" />
        </section>

        {/* ===== CONTACT DETAILS ===== */}
        <section className="contact-details">
          <div className="contact-detail-grid">
            <article className="detail-card">
              <div className="detail-icon">📍</div>
              <span className="detail-number">01</span>
              <h3>Our Location</h3>
              <p>Helping Hands Community Center</p>
              <small>India</small>
            </article>
            <article className="detail-card">
              <div className="detail-icon">✉</div>
              <span className="detail-number">02</span>
              <h3>Email Us</h3>
              <p>support@helpinghands.org</p>
              <small>For general enquiries</small>
            </article>
            <article className="detail-card">
              <div className="detail-icon">☎</div>
              <span className="detail-number">03</span>
              <h3>Call Us</h3>
              <p>+91 98765 43210</p>
              <small>Monday – Saturday</small>
            </article>
            <article className="detail-card">
              <div className="detail-icon">◷</div>
              <span className="detail-number">04</span>
              <h3>Working Hours</h3>
              <p>9:00 AM – 6:00 PM</p>
              <small>Monday – Saturday</small>
            </article>
          </div>
        </section>

        {/* ===== MESSAGE FORM + MAP ===== */}
        <section className="contact-workspace">
          <div className="message-panel">
            <span className="contact-eyebrow">SEND A MESSAGE</span>
            <h2>
              Tell Us How<span>We Can Help.</span>
            </h2>
            <p className="message-description">
              Have something to ask or share? Fill out the form and send your
              message to our team.
            </p>

            {messageSent && (
              <p className="contact-sent" role="status">
                ✓ Thank you! Your message has been sent. Our team will reply soon.
                {currentUser ? (
                  <>
                    {" "}You can read the reply in{" "}
                    <Link to="/profile#my-messages">Profile → My Messages</Link>.
                  </>
                ) : (
                  " Log in with the same email to see the reply in your profile."
                )}
              </p>
            )}

            <form className="message-form" onSubmit={handleSubmit}>
              <div className="input-row">
                <div className="input-box">
                  <label>Your Name</label>
                  <input name="cname" type="text" placeholder="Enter your name" defaultValue={currentUser?.name || ""} required />
                </div>
                <div className="input-box">
                  <label>Email Address</label>
                  <input name="cemail" type="email" placeholder="Enter your email" defaultValue={currentUser?.email || ""} required />
                </div>
              </div>
              <div className="input-box">
                <label>Subject</label>
                <input name="csubject" type="text" placeholder="What is your message about?" />
              </div>
              <div className="input-box">
                <label>Your Message</label>
                <textarea name="cmessage" rows="6" placeholder="Write your message here..." required />
              </div>
              <button type="submit" className="message-button">
                Send Message<span>→</span>
              </button>
            </form>
          </div>

          <div className="location-panel">
            <div className="location-heading">
              <div>
                <span>FIND US</span>
                <h2>Our Location</h2>
              </div>
              <div className="map-status">
                <i />
                Map View
              </div>
            </div>
            <div className="satellite-map-container">
              <iframe
                title="Helping Hands location"
                src="https://www.google.com/maps?q=Ahmedabad,India&output=embed&t=k"
                loading="lazy"
              />
              <div className="map-label">
                <div className="map-label-icon">📍</div>
                <div>
                  <strong>Helping Hands</strong>
                  <small>Community Center</small>
                </div>
              </div>
              <div className="map-radar" />
            </div>
          </div>
        </section>

        {/* ===== HOW CAN WE HELP ===== */}
        <section className="help-section">
          <div className="help-top-decoration" />
          <div className="help-heading">
            <span>HOW CAN WE HELP?</span>
            <h2>
              How Can We<b>Help You?</b>
            </h2>
            <p>Choose what you need and let us help you take the next step.</p>
          </div>
          <div className="help-grid">
            {helpCards.map((card) => (
              <article key={card.number} className="help-card">
                <span className="help-number">{card.number}</span>
                <div className="help-icon">{card.icon}</div>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
                <div className="help-arrow">→</div>
              </article>
            ))}
          </div>
        </section>

        {/* ===== FAQ ===== */}
        <section className="contact-faq">
          <div className="faq-visual">
            <img src="images/contact5.webp" alt="Community support" />
            <div className="faq-badge">
              <strong>Need Help?</strong>
              <span>We're here for you.</span>
            </div>
          </div>
          <div className="faq-content">
            <span className="contact-eyebrow">FAQ</span>
            <h2>
              Frequently Asked<span>Questions.</span>
            </h2>
            <p className="faq-intro">
              Here are some common questions about contacting and working with
              Helping Hands.
            </p>
            <div className="faq-list">
              {faqs.map((faq, index) => (
                <div key={faq.question} className={`faq-row ${openFaq === index ? "faq-active" : ""}`}>
                  <button onClick={() => setOpenFaq(openFaq === index ? null : index)}>
                    <span>{faq.question}</span>
                    <b>{openFaq === index ? "−" : "+"}</b>
                  </button>
                  <div className="faq-answer">
                    <p>{faq.answer}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== FINAL CALL TO ACTION ===== */}
        <section className="contact-final">
          <div className="final-decoration final-one" />
          <div className="final-decoration final-two" />
          <div className="final-text">
            <span>MAKE A DIFFERENCE</span>
            <h2>
              Every Helping Hand
              <br />
              Creates Hope.
            </h2>
            <p>
              Connect with us and become part of a community working toward
              positive change.
            </p>
            <button className="final-cta-button" onClick={() => navigate("/campaigns")}>
              Explore Causes<span>→</span>
            </button>
          </div>
          <div className="final-image">
            <img src="images/voluteer4.webp" alt="Community helping" />
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Contact;
