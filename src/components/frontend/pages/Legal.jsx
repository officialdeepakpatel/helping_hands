import { Link } from "react-router-dom";
import Header from "../Header";
import Footer from "../Footer";
import PageHero from "./PageHero";
import "./Pages.css";

const PRIVACY = [
  ["What we collect", "Your name, email, mobile number and, if you ask for an 80G receipt, your PAN and address. For payments, Razorpay processes your card or UPI details; we never see or store them."],
  ["Why we collect it", "To record your donation, send your receipt and certificate, reply to your messages and tell you about events you joined."],
  ["Who can see it", "Only the Helping Hands team. We never sell or share your details with anyone, except Razorpay for processing the payment and the tax authorities when the law requires it."],
  ["Anonymous giving", "If you choose “Show my donation as anonymous”, your name is not shown publicly. We still keep it for your receipt."],
  ["Your choices", "You can update your details in My Profile, or ask us to delete your account by sending a message."],
];
const TERMS = [
  ["Donations", "Donations are voluntary and are used for the cause you choose. If a campaign is fully funded, the extra amount goes to the most urgent need in the same cause."],
  ["Refunds", "If you donated by mistake, contact us within 7 days with your order ID. Verified refunds go back to the original payment method."],
  ["Monthly giving", "Monthly is a preference. Each checkout is one payment; we do not debit your account automatically."],
  ["Volunteering", "Volunteers follow the safety instructions of the event lead. Helping Hands may change or cancel an event and will inform registered volunteers."],
  ["Content", "Photos and stories on this website belong to Helping Hands and the people in them have given consent."],
];

/* Privacy Policy and Terms & Conditions (one component, two pages). */
function Legal({ kind }) {
  const isPrivacy = kind === "privacy";
  const rows = isPrivacy ? PRIVACY : TERMS;
  return (
    <>
      <Header />
      <main className="xp">
        <PageHero
          eyebrow="HELPING HANDS"
          title={isPrivacy ? "Privacy" : "Terms &"}
          highlight={isPrivacy ? "Policy" : "Conditions"}
          text={isPrivacy ? "How we look after your personal information." : "The simple rules for donating and volunteering with us."}
          crumbs={isPrivacy ? "Privacy Policy" : "Terms & Conditions"}
        />
        <section className="xp-container xp-section xp-legal">
          {rows.map(([title, text], i) => (
            <article key={title}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h2>{title}</h2>
                <p>{text}</p>
              </div>
            </article>
          ))}
          <p className="xp-muted">
            Questions? <Link to="/contact">Contact us</Link>. Last updated: December 2026.
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default Legal;
