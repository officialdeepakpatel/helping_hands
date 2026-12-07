import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin, Phone, Mail } from "lucide-react";
import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-glow footer-glow-one" />
      <div className="footer-glow footer-glow-two" />

      <div className="container footer-grid">
        {/* ===== Brand ===== */}
        <section className="footer-brand" aria-labelledby="footer-brand-title">
          <Link className="logo footer-logo" to="/">
            <img
              src="images/logo.webp"
              alt="Helping Hands Logo"
              className="logo-image"
            />
            <span className="logo-text">
              <strong id="footer-brand-title">
                Helping<span>Hands</span>
              </strong>
              <small>Donate • Support • Create Change</small>
            </span>
          </Link>
          <p className="footer-description">
            Together, we can build a kinder, healthier and brighter tomorrow for
            those who need it most.
          </p>
          <div className="socials" aria-label="Social links">
            <Link to="/contact" aria-label="Facebook">
              <span>f</span>
            </Link>
            <Link to="/contact" aria-label="Instagram">
              <span>◎</span>
            </Link>
            <Link to="/contact" aria-label="X">
              <span>𝕏</span>
            </Link>
            <Link to="/contact" aria-label="YouTube">
              <span>▶</span>
            </Link>
          </div>
        </section>

        {/* ===== Quick links ===== */}
        <nav className="footer-column footer-links" aria-label="Quick links">
          <h3>Quick Links</h3>
          <Link to="/">
            Home
            <ArrowUpRight size={14} />
          </Link>
          <Link to="/about">
            About Us
            <ArrowUpRight size={14} />
          </Link>
          <Link to="/campaigns">
            Campaigns
            <ArrowUpRight size={14} />
          </Link>
          <Link to="/volunteer">
            Volunteer
            <ArrowUpRight size={14} />
          </Link>
          <Link to="/events">
            Events
            <ArrowUpRight size={14} />
          </Link>
          <Link to="/gallery">
            Gallery
            <ArrowUpRight size={14} />
          </Link>
          <Link to="/impact">
            Our Impact
            <ArrowUpRight size={14} />
          </Link>
          <Link to="/faq">
            FAQ
            <ArrowUpRight size={14} />
          </Link>
          <Link to="/contact">
            Contact Us
            <ArrowUpRight size={14} />
          </Link>
        </nav>

        {/* ===== Causes ===== */}
        <nav className="footer-column footer-links" aria-label="Our causes">
          <h3>Our Causes</h3>
          <Link to="/donation">
            Education
            <ArrowUpRight size={14} />
          </Link>
          <Link to="/donation">
            Healthcare
            <ArrowUpRight size={14} />
          </Link>
          <Link to="/donation">
            Food & Hunger
            <ArrowUpRight size={14} />
          </Link>
          <Link to="/donation">
            Shelter
            <ArrowUpRight size={14} />
          </Link>
        </nav>

        {/* ===== Contact ===== */}
        <section
          className="footer-column footer-contact"
          aria-labelledby="footer-contact-title"
        >
          <h3 id="footer-contact-title">Contact Us</h3>
          <address>
            <p>
              <span className="footer-contact-icon">
                <MapPin size={17} aria-hidden="true" />
              </span>
              <span>
                123 Charity Street,
                <br />
                Ahmedabad, Gujarat
              </span>
            </p>
            <a href="tel:+919876543210">
              <span className="footer-contact-icon">
                <Phone size={17} aria-hidden="true" />
              </span>
              <span>+91 98765 43210</span>
            </a>
            <a href="mailto:support@helpinghands.org">
              <span className="footer-contact-icon">
                <Mail size={17} aria-hidden="true" />
              </span>
              <span>support@helpinghands.org</span>
            </a>
          </address>
        </section>
      </div>

      <div className="container footer-bottom">
        <p>© 2026 Helping Hands. All rights reserved.</p>
        <div>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms & Conditions</Link>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
