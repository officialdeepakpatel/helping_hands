import { useState } from "react";
import { Link } from "react-router-dom";
import Header from "../Header";
import Footer from "../Footer";
import PageHero from "./PageHero";
import "./Pages.css";

const FAQ = [
  ["Donations", [
    ["How do I donate?", "Click Donate, choose a cause, pick an amount, add your details, review, and pay with UPI, card or netbanking in Razorpay Checkout. It takes about two minutes."],
    ["Is online payment safe?", "Yes. Payments are handled by Razorpay. Your card and bank details are entered only in Razorpay Checkout and are never stored by Helping Hands. Every payment is verified by our server before it is recorded."],
    ["Can I give every month?", "You can choose Monthly as your giving preference. Each checkout is a single payment; we do not charge you automatically."],
    ["Can I dedicate my donation to someone?", "Yes. In the “Make it personal” step choose “In honour of” or “In memory of” and enter their name. Their name appears on your certificate."],
    ["Why is there a “cover payment costs” option?", "Payment gateways charge a small fee. If you tick it, 2% is added so the full amount you chose reaches the programme. It is optional."],
  ]],
  ["Receipts & certificates", [
    ["Will I get a certificate?", "Yes. After a verified payment you can download a donation certificate as a PDF. Logged-in donors find all certificates in Profile → My Donations."],
    ["Can I get an 80G tax receipt?", "Tick “I want an 80G tax-exemption receipt” and enter your PAN and address while donating. Our team sends the receipt to your email."],
    ["I lost my receipt. What now?", "Log in and open My Profile → My Donations, or send us a message from My Messages with your order ID."],
  ]],
  ["Volunteering & events", [
    ["Who can volunteer?", "Anyone aged 16 or above. Students, working professionals and retired people are all welcome."],
    ["How do I join an event?", "Open the Events page, choose an event and click Join event. We call you a day before with the details."],
    ["Do I get a volunteer certificate?", "Yes, after you complete 20 hours of volunteering."],
  ]],
  ["Account & messages", [
    ["Why should I create an account?", "Your donations, certificates and messages stay in one place, and the donation form fills in your details for you."],
    ["How do I contact the team and see the reply?", "Log in, go to My Profile → My Messages and click New message. When our team replies you see a red badge on your name and the reply in the same conversation."],
    ["I sent a message without logging in. Where is the reply?", "Log in with the same email you used in the form; the conversation appears in My Messages. We may also reply by email."],
  ]],
];

/* ================================
   FAQ PAGE
   Questions in groups, with a search box.
================================ */
function Faq() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState("Donations-0");
  const q = query.trim().toLowerCase();

  const groups = FAQ.map(([group, items]) => [
    group,
    items.filter(([question, answer]) => !q || `${question} ${answer}`.toLowerCase().includes(q)),
  ]).filter(([, items]) => items.length);

  return (
    <>
      <Header />
      <main className="xp">
        <PageHero
          eyebrow="HELP CENTRE"
          title="Frequently Asked"
          highlight="Questions"
          text="Quick answers about donating, receipts, volunteering and your account."
          image="images/contact2.webp"
          crumbs="FAQ"
        />

        <section className="xp-container xp-section xp-faq">
          <label className="xp-search">
            <span aria-hidden="true">🔎</span>
            <input type="search" placeholder="Search a question, e.g. receipt" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search questions" />
          </label>

          {groups.length === 0 && (
            <div className="xp-empty">
              <span>🤔</span>
              <h3>No answer found</h3>
              <p>Ask us directly. We usually reply within a day.</p>
              <Link to="/contact" className="xp-btn">Contact us</Link>
            </div>
          )}

          {groups.map(([group, items]) => (
            <div key={group} className="xp-faq__group">
              <h2>{group}</h2>
              {items.map(([question, answer], index) => {
                const id = `${group}-${index}`;
                const isOpen = open === id || !!q;
                return (
                  <div key={id} className={`xp-faq__item ${isOpen ? "is-open" : ""}`}>
                    <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen && !q ? "" : id)}>
                      {question}
                      <span aria-hidden="true">{isOpen ? "−" : "+"}</span>
                    </button>
                    {isOpen && <p>{answer}</p>}
                  </div>
                );
              })}
            </div>
          ))}

          <div className="xp-cta">
            <div>
              <h2>Still have a question?</h2>
              <p>Write to us from your profile and follow the reply in My Messages.</p>
            </div>
            <div className="xp-cta__btns">
              <Link to="/profile#my-messages" className="xp-btn xp-btn--light">My Messages</Link>
              <Link to="/contact" className="xp-btn">Contact us</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default Faq;
