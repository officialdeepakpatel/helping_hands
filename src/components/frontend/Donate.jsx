import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import { getSettings, getCurrentUser } from "../../data/storage";
import { formatRupees } from "../../utils/helpers";
import "./Donate.css";

/* ================================
   CAUSES
================================ */
const causes = [
  {
    id: "Education",
    title: "Education",
    photo: "images/Education1.webp",
    focus: "38% 45%",
    short: "Books, supplies & tutoring",
  },
  {
    id: "Food",
    title: "Food",
    photo: "images/food1.webp",
    focus: "30% 40%",
    short: "Meals & ration kits",
  },
  {
    id: "Healthcare",
    title: "Healthcare",
    photo: "images/healthcare1.webp",
    focus: "55% 15%",
    short: "Health camps & medicines",
  },
  {
    id: "Shelter",
    title: "Shelter",
    photo: "images/flood1.webp",
    focus: "50% 45%",
    short: "Relief & safe shelter",
  },
];
const MAX_DONATION_AMOUNT = 1_000_000;
const FEE_PERCENT = 2; // optional: donor covers payment processing costs

// The donation now happens in clear steps (each one checked before moving on).
const STEPS = [
  { id: "cause", label: "Cause" },
  { id: "amount", label: "Amount" },
  { id: "details", label: "Your details" },
  { id: "extras", label: "Make it personal" },
  { id: "review", label: "Review" },
];
const HEARD_FROM = ["Friends & family", "Instagram / Facebook", "WhatsApp", "Google search", "College / school", "News", "Other"];

/* ================================
   WHAT YOUR MONEY CAN DO
   [minimum amount, what it provides]
================================ */
const impactByCause = {
  Education: [
    [500, "school supplies for one child"],
    [1000, "a full year of notebooks and books for one child"],
    [2500, "a month of after-school tutoring for five children"],
    [5000, "a reading corner for a learning centre"],
    [10000, "school kits for twenty children"],
  ],
  Food: [
    [500, "hot meals for a family for three days"],
    [1000, "a family of four for a week"],
    [2500, "a monthly ration kit for one family"],
    [5000, "monthly ration kits for two families"],
    [10000, "a community kitchen for a full week"],
  ],
  Healthcare: [
    [500, "basic medicines for one patient"],
    [1000, "health check-ups for two people"],
    [2500, "check-ups for five people at a health camp"],
    [5000, "medicines for a full health camp day"],
    [10000, "a complete village health camp"],
  ],
  Shelter: [
    [500, "a hygiene kit for one family"],
    [1000, "an emergency relief kit for one family"],
    [2500, "tarpaulin and bedding for a displaced family"],
    [5000, "emergency supplies for two families"],
    [10000, "repairs to help a family move back home"],
  ],
};

// Finds the biggest impact line that the amount can cover.
function getImpactText(cause, amount) {
  const list = impactByCause[cause] || impactByCause.Education;
  let text = null;
  list.forEach(([minimum, description]) => {
    if (amount >= minimum) text = description;
  });
  return text;
}

/* ================================
   SIDEBAR DATA
================================ */
const recentDonors = [
  { name: "Priya S.", city: "Ahmedabad", amount: 2500, cause: "Education", time: "2 hours ago" },
  { name: "Anonymous", city: "Surat", amount: 1000, cause: "Food", time: "5 hours ago" },
  { name: "Amit K.", city: "Vadodara", amount: 5000, cause: "Healthcare", time: "Yesterday" },
  { name: "Neha P.", city: "Rajkot", amount: 500, cause: "Shelter", time: "Yesterday" },
];

const moneyAllocation = [
  { label: "Programmes on the ground", value: 85 },
  { label: "Logistics & delivery", value: 10 },
  { label: "Operations", value: 5 },
];

/* ================================
   DONATE PAGE
================================ */
function Donate() {
  const navigate = useNavigate();
  const location = useLocation();
  const presetAmounts = getSettings().presetAmounts;

  // Other pages can send an amount or cause when opening this page.
  const amountFromLink = Number(location.state?.amount) || 0;
  const causeFromLink = causes.some((c) => c.id === location.state?.cause)
    ? location.state.cause
    : "Education";
  const campaignFromLink = typeof location.state?.campaignId === "string" ? location.state.campaignId : "";
  const campaignTitleFromLink =
    campaignFromLink && typeof location.state?.campaignTitle === "string"
      ? location.state.campaignTitle
      : "";

  const [selectedAmount, setSelectedAmount] = useState(
    presetAmounts.includes(amountFromLink) ? amountFromLink : amountFromLink > 0 ? 0 : 1000,
  );
  const [customAmount, setCustomAmount] = useState(
    amountFromLink > 0 && !presetAmounts.includes(amountFromLink) ? String(amountFromLink) : "",
  );
  const [frequency, setFrequency] = useState("One-Time");
  const [cause, setCause] = useState(causeFromLink);
  const [campaignId, setCampaignId] = useState(campaignFromLink);
  const [campaignTitle, setCampaignTitle] = useState(campaignTitleFromLink);
  // If someone is logged in, fill in their details automatically.
  const loggedInUser = getCurrentUser();
  const [details, setDetails] = useState({
    fullName: loggedInUser?.name || "",
    email: loggedInUser?.email || "",
    phone: loggedInUser?.phone || "",
    message: "",
  });
  const [anonymous, setAnonymous] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState(0);
  const [extras, setExtras] = useState({
    dedicationType: "", // "", "In honour of", "In memory of"
    dedicateTo: "",
    notifyEmail: "",
    wantReceipt: false, // 80G tax receipt
    pan: "",
    address: "",
    city: loggedInUser?.city || "",
    pincode: "",
    coverFees: false,
    heardFrom: "",
  });
  const [consent, setConsent] = useState({ correct: false, terms: false });
  const formTop = useRef(null);

  const amount = Number(customAmount) > 0 ? Number(customAmount) : selectedAmount;
  const fee = extras.coverFees ? Math.round((amount * FEE_PERCENT) / 100) : 0;
  const total = amount + fee;
  const setExtra = (name, value) => {
    setExtras((current) => ({ ...current, [name]: value }));
    setError("");
  };

  // Bring the form into view when the step changes.
  useEffect(() => {
    if (step > 0) formTop.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);
  const selectedCause = causes.find((c) => c.id === cause) || causes[0];
  const impactText = getImpactText(cause, amount);

  const handleDetailsChange = (event) => {
    const { name, value } = event.target;
    setDetails((current) => ({ ...current, [name]: value }));
    setError("");
  };

  // Checks one step. Returns an error text, or "" when the step is complete.
  const checkStep = (index) => {
    const id = STEPS[index].id;
    if (id === "cause" && !cause) return "Please choose a cause.";
    if (id === "amount") {
      if (!amount || amount < 1) return "Please choose or enter a donation amount.";
      if (amount < 10) return "The smallest donation is ₹10.";
      if (total > MAX_DONATION_AMOUNT) return "The maximum donation for one checkout is ₹10,00,000.";
    }
    if (id === "details") {
      if (!details.fullName.trim()) return "Please enter your full name.";
      if (!/^\S+@\S+\.\S+$/.test(details.email.trim())) return "Please enter a valid email address.";
      if (!/^[6-9][0-9]{9}$/.test(details.phone.trim())) return "Please enter a valid 10-digit mobile number.";
    }
    if (id === "extras") {
      if (extras.dedicationType && !extras.dedicateTo.trim()) return "Please enter the name of the person you are giving for.";
      if (extras.notifyEmail && !/^\S+@\S+\.\S+$/.test(extras.notifyEmail.trim())) return "Please enter a valid email to notify, or leave it empty.";
      if (extras.wantReceipt) {
        if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(extras.pan.trim().toUpperCase())) return "Please enter a valid PAN (e.g. ABCDE1234F) for the 80G receipt.";
        if (extras.address.trim().length < 8) return "Please enter your full address for the 80G receipt.";
        if (!/^[1-9][0-9]{5}$/.test(extras.pincode.trim())) return "Please enter a valid 6-digit PIN code.";
      }
    }
    if (id === "review" && (!consent.correct || !consent.terms)) return "Please tick both boxes to confirm.";
    return "";
  };

  const goNext = () => {
    const problem = checkStep(step);
    if (problem) {
      setError(problem);
      return;
    }
    setError("");
    setStep((current) => Math.min(current + 1, STEPS.length - 1));
  };

  const goBack = () => {
    setError("");
    setStep((current) => Math.max(current - 1, 0));
  };

  // Lets the donor jump back to a finished step (from the progress bar or Review).
  const goTo = (index) => {
    if (index <= step) {
      setError("");
      setStep(index);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (step < STEPS.length - 1) {
      goNext();
      return;
    }
    for (let index = 0; index < STEPS.length; index += 1) {
      const problem = checkStep(index);
      if (problem) {
        setStep(index);
        setError(problem);
        return;
      }
    }

    const donationData = {
      amount: total,
      baseAmount: amount,
      processingFee: fee,
      frequency,
      cause,
      paymentMethod: "UPI",
      upiApp: "Google Pay",
      donorName: anonymous ? "Anonymous Donor" : details.fullName.trim(),
      receiptName: details.fullName.trim(),
      email: details.email.trim(),
      phone: details.phone.trim(),
      message: details.message.trim(),
      dedicationType: extras.dedicationType,
      dedicateTo: extras.dedicationType ? extras.dedicateTo.trim() : "",
      notifyEmail: extras.dedicationType ? extras.notifyEmail.trim() : "",
      taxReceipt: extras.wantReceipt,
      pan: extras.wantReceipt ? extras.pan.trim().toUpperCase() : "",
      address: extras.wantReceipt ? extras.address.trim() : "",
      city: extras.city.trim(),
      pincode: extras.wantReceipt ? extras.pincode.trim() : "",
      heardFrom: extras.heardFrom,
      donationDate: new Date().toISOString(),
      donationId: `HH${Date.now()}`,
      userId: loggedInUser?.id || null, // links the donation to the account (for Profile page)
      campaignId,
      campaignTitle,
    };

    // The payment page reads this.
    try {
      sessionStorage.setItem("donationData", JSON.stringify(donationData));
    } catch {
      // ignore
    }

    navigate("/payment", {
      state: donationData,
    });
  };

  const current = STEPS[step].id;

  return (
    <>
      <Header />

      <main className="dp">
        {/* ===== BANNER ===== */}
        <div className="donate-page dp-banner-wrap">
          <section className="donate-banner">
            <div
              className="donate-banner-image"
              style={{ backgroundImage: "url(images/donate1.webp)" }}
            />
            <div className="donate-banner-overlay" />
            <div className="donate-banner-content">
              <span className="donate-banner-label">HELPING HANDS • MAKE A DIFFERENCE</span>
              <h1>Your Kindness Matters</h1>
              <p>Every contribution can bring hope, opportunity and positive change.</p>
            </div>
          </section>
        </div>

        <section className="dp-container dp-layout">
          <div className="dp-main">
            <form className="dp-form" onSubmit={handleSubmit} noValidate ref={formTop}>
              {/* ===== PROGRESS ===== */}
              <ol className="dp-progress" aria-label="Donation steps">
                {STEPS.map((item, index) => (
                  <li
                    key={item.id}
                    className={`${index === step ? "is-current" : ""} ${index < step ? "is-done" : ""}`}
                    aria-current={index === step ? "step" : undefined}
                  >
                    <button type="button" onClick={() => goTo(index)} disabled={index > step}>
                      <span>{index < step ? "✓" : index + 1}</span>
                      <small>{item.label}</small>
                    </button>
                  </li>
                ))}
              </ol>
              <div className="dp-progress__bar" aria-hidden="true">
                <span style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }} />
              </div>

              {/* ===== STEP 1: CAUSE ===== */}
              {current === "cause" && (
              <div className="dp-step dp-step--anim">
                <div className="dp-step__head">
                  <span className="dp-step__num">1</span>
                  <div>
                    <h2>Choose a cause</h2>
                    <p>
                      {campaignTitle
                        ? `Your donation supports ${campaignTitle}.`
                        : "Your donation goes to the programme you pick."}
                    </p>
                  </div>
                </div>
                <div className="dp-causes" role="radiogroup" aria-label="Cause">
                  {causes.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={cause === item.id}
                      className={`dp-cause ${cause === item.id ? "is-active" : ""}`}
                      onClick={() => {
                        setCause(item.id);
                        if (item.id !== causeFromLink) {
                          setCampaignId("");
                          setCampaignTitle("");
                        }
                      }}
                    >
                      <img src={item.photo} alt="" style={{ objectPosition: item.focus }} />
                      <span className="dp-cause__check" aria-hidden="true">
                        ✓
                      </span>
                      <span className="dp-cause__text">
                        <strong>{item.title}</strong>
                        <small>{item.short}</small>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              )}

              {/* ===== STEP 2: AMOUNT ===== */}
              {current === "amount" && (
              <div className="dp-step dp-step--anim">
                <div className="dp-step__head">
                  <span className="dp-step__num">2</span>
                  <div>
                    <h2>Choose an amount</h2>
                    <p>Choose a one-time gift or set a monthly giving preference.</p>
                  </div>
                </div>

                <div className="dp-toggle" role="radiogroup" aria-label="Frequency">
                  {["One-Time", "Monthly"].map((option) => (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={frequency === option}
                      className={frequency === option ? "is-active" : ""}
                      onClick={() => setFrequency(option)}
                    >
                      {option === "Monthly" ? "♥ Monthly" : "One-Time"}
                    </button>
                  ))}
                  <span
                    className="dp-toggle__slider"
                    data-pos={frequency === "Monthly" ? "right" : "left"}
                    aria-hidden="true"
                  />
                </div>

                <div className="dp-amounts">
                  {presetAmounts.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={`dp-amount ${!customAmount && selectedAmount === preset ? "is-active" : ""}`}
                      onClick={() => {
                        setSelectedAmount(preset);
                        setCustomAmount("");
                        setError("");
                      }}
                    >
                      {formatRupees(preset)}
                      {preset === 1000 && <span className="dp-amount__tag">Popular</span>}
                    </button>
                  ))}
                  <label className={`dp-amount dp-amount--custom ${customAmount ? "is-active" : ""}`}>
                    <span>₹</span>
                    <input
                      id="dp-custom"
                      type="number"
                      min="1"
                      step="0.01"
                      max={MAX_DONATION_AMOUNT}
                      inputMode="numeric"
                      placeholder="Other"
                      value={customAmount}
                      onChange={(event) => {
                        setCustomAmount(event.target.value);
                        setSelectedAmount(0);
                        setError("");
                      }}
                    />
                  </label>
                </div>

                <div key={`${cause}-${amount}`} className="dp-impact">
                  <span className="dp-impact__icon">♥</span>
                  <p>
                    {impactText ? (
                      <>
                        <strong>{formatRupees(amount)}</strong>
                        {frequency === "Monthly" ? " as your monthly giving preference " : " "}
                        can provide {impactText}.
                      </>
                    ) : (
                      "Every rupee helps. Enter any amount you are comfortable with."
                    )}
                  </p>
                </div>
              </div>

              )}

              {/* ===== STEP 3: DETAILS ===== */}
              {current === "details" && (
              <div className="dp-step dp-step--anim">
                <div className="dp-step__head">
                  <span className="dp-step__num">3</span>
                  <div>
                    <h2>Your details</h2>
                    <p>We use these for your receipt and certificate only.</p>
                  </div>
                </div>

                <div className="dp-fields">
                  <label className="dp-field">
                    <span>Full name *</span>
                    <input
                      id="dp-name"
                      name="fullName"
                      type="text"
                      placeholder="Enter your full name"
                      value={details.fullName}
                      onChange={handleDetailsChange}
                    />
                  </label>
                  <label className="dp-field">
                    <span>Email address *</span>
                    <input
                      id="dp-email"
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      value={details.email}
                      onChange={handleDetailsChange}
                    />
                  </label>
                  <label className="dp-field">
                    <span>Mobile number *</span>
                    <input
                      id="dp-phone"
                      name="phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="10-digit mobile number"
                      value={details.phone}
                      onChange={(event) =>
                        handleDetailsChange({
                          target: { name: "phone", value: event.target.value.replace(/\D/g, "") },
                        })
                      }
                    />
                  </label>
                  <label className="dp-field">
                    <span>Message (optional)</span>
                    <input
                      id="dp-message"
                      name="message"
                      type="text"
                      placeholder="A note of support"
                      value={details.message}
                      onChange={handleDetailsChange}
                    />
                  </label>
                </div>

                <label className="dp-check">
                  <input
                    id="dp-anon"
                    type="checkbox"
                    checked={anonymous}
                    onChange={(event) => setAnonymous(event.target.checked)}
                  />
                  <span>Show my donation as anonymous</span>
                </label>
              </div>

              )}

              {/* ===== STEP 4: MAKE IT PERSONAL ===== */}
              {current === "extras" && (
                <div className="dp-step dp-step--anim">
                  <div className="dp-step__head">
                    <span className="dp-step__num">4</span>
                    <div>
                      <h2>Make it personal</h2>
                      <p>All optional: dedicate your gift, get an 80G tax receipt, or cover the fees.</p>
                    </div>
                  </div>

                  <div className="dp-extra">
                    <h3>🎁 Dedicate this donation</h3>
                    <div className="dp-chips" role="radiogroup" aria-label="Dedication">
                      {["", "In honour of", "In memory of"].map((option) => (
                        <button
                          key={option || "none"}
                          type="button"
                          role="radio"
                          aria-checked={extras.dedicationType === option}
                          className={extras.dedicationType === option ? "is-active" : ""}
                          onClick={() => setExtra("dedicationType", option)}
                        >
                          {option || "No dedication"}
                        </button>
                      ))}
                    </div>
                    {extras.dedicationType && (
                      <div className="dp-fields">
                        <label className="dp-field">
                          <span>Their name *</span>
                          <input id="dp-dedicate" type="text" maxLength={80} placeholder="e.g. My mother, Sunita Patel" value={extras.dedicateTo} onChange={(e) => setExtra("dedicateTo", e.target.value)} />
                        </label>
                        <label className="dp-field">
                          <span>Let someone know (email, optional)</span>
                          <input id="dp-notify" type="email" placeholder="family@example.com" value={extras.notifyEmail} onChange={(e) => setExtra("notifyEmail", e.target.value)} />
                        </label>
                      </div>
                    )}
                  </div>

                  <div className="dp-extra">
                    <label className="dp-check dp-check--lg">
                      <input id="dp-80g" type="checkbox" checked={extras.wantReceipt} onChange={(e) => setExtra("wantReceipt", e.target.checked)} />
                      <span>
                        <strong>🧾 I want an 80G tax-exemption receipt</strong>
                        <small>We need your PAN and address for the receipt.</small>
                      </span>
                    </label>
                    {extras.wantReceipt && (
                      <div className="dp-fields">
                        <label className="dp-field">
                          <span>PAN number *</span>
                          <input id="dp-pan" type="text" maxLength={10} placeholder="ABCDE1234F" value={extras.pan} onChange={(e) => setExtra("pan", e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))} />
                        </label>
                        <label className="dp-field">
                          <span>PIN code *</span>
                          <input id="dp-pin" type="text" inputMode="numeric" maxLength={6} placeholder="380001" value={extras.pincode} onChange={(e) => setExtra("pincode", e.target.value.replace(/\D/g, ""))} />
                        </label>
                        <label className="dp-field dp-field--full">
                          <span>Address *</span>
                          <input id="dp-address" type="text" maxLength={200} placeholder="House, street, area" value={extras.address} onChange={(e) => setExtra("address", e.target.value)} />
                        </label>
                        <label className="dp-field">
                          <span>City</span>
                          <input id="dp-city" type="text" maxLength={60} placeholder="Ahmedabad" value={extras.city} onChange={(e) => setExtra("city", e.target.value)} />
                        </label>
                      </div>
                    )}
                  </div>

                  <div className="dp-extra">
                    <label className="dp-check dp-check--lg">
                      <input id="dp-fees" type="checkbox" checked={extras.coverFees} onChange={(e) => setExtra("coverFees", e.target.checked)} />
                      <span>
                        <strong>💙 Add {FEE_PERCENT}% ({formatRupees(Math.round((amount * FEE_PERCENT) / 100))}) to cover payment costs</strong>
                        <small>So 100% of your {formatRupees(amount)} reaches the {selectedCause.title.toLowerCase()} programme.</small>
                      </span>
                    </label>
                  </div>

                  <div className="dp-extra">
                    <label className="dp-field">
                      <span>How did you hear about us?</span>
                      <select id="dp-heard" value={extras.heardFrom} onChange={(e) => setExtra("heardFrom", e.target.value)}>
                        <option value="">Choose (optional)</option>
                        {HEARD_FROM.map((item) => (
                          <option key={item}>{item}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>
              )}

              {/* ===== STEP 5: REVIEW ===== */}
              {current === "review" && (
                <div className="dp-step dp-step--anim">
                  <div className="dp-step__head">
                    <span className="dp-step__num">5</span>
                    <div>
                      <h2>Review your donation</h2>
                      <p>Check everything once. You can change any part before paying.</p>
                    </div>
                  </div>
                  <div className="dp-review">
                    <div className="dp-review__row">
                      <div><small>Cause</small><strong>{campaignTitle || selectedCause.title}</strong></div>
                      <button type="button" onClick={() => goTo(0)}>Edit</button>
                    </div>
                    <div className="dp-review__row">
                      <div><small>Amount</small><strong>{formatRupees(amount)} · {frequency}</strong></div>
                      <button type="button" onClick={() => goTo(1)}>Edit</button>
                    </div>
                    <div className="dp-review__row">
                      <div>
                        <small>Donor</small>
                        <strong>{details.fullName}{anonymous ? " (shown as Anonymous)" : ""}</strong>
                        <span>{details.email} · +91 {details.phone}</span>
                        {details.message && <span>“{details.message}”</span>}
                      </div>
                      <button type="button" onClick={() => goTo(2)}>Edit</button>
                    </div>
                    <div className="dp-review__row">
                      <div>
                        <small>Extras</small>
                        <strong>
                          {[
                            extras.dedicationType && `${extras.dedicationType} ${extras.dedicateTo}`,
                            extras.wantReceipt && `80G receipt (PAN ${extras.pan})`,
                            extras.coverFees && `Covering ${FEE_PERCENT}% fees`,
                          ].filter(Boolean).join(" · ") || "None"}
                        </strong>
                      </div>
                      <button type="button" onClick={() => goTo(3)}>Edit</button>
                    </div>
                    <div className="dp-review__total">
                      <span>You pay{frequency === "Monthly" ? " (this month)" : ""}</span>
                      <strong>{formatRupees(total)}</strong>
                    </div>
                  </div>
                  <label className="dp-check">
                    <input id="dp-ok1" type="checkbox" checked={consent.correct} onChange={(e) => { setConsent({ ...consent, correct: e.target.checked }); setError(""); }} />
                    <span>I confirm these details are correct.</span>
                  </label>
                  <label className="dp-check">
                    <input id="dp-ok2" type="checkbox" checked={consent.terms} onChange={(e) => { setConsent({ ...consent, terms: e.target.checked }); setError(""); }} />
                    <span>I am donating voluntarily and agree to the terms and privacy policy of Helping Hands.</span>
                  </label>
                </div>
              )}

              {error && (
                <p className="dp-error" role="alert">
                  {error}
                </p>
              )}

              <div className="dp-nav">
                {step > 0 && (
                  <button type="button" className="dp-back" onClick={goBack}>
                    ← Back
                  </button>
                )}
                {step < STEPS.length - 1 ? (
                  <button type="submit" className="dp-submit dp-next">
                    Next: {STEPS[step + 1].label}
                    <span aria-hidden="true">→</span>
                  </button>
                ) : (
                  <button type="submit" className="dp-submit">
                    ♥ Continue to Payment · {formatRupees(total)}
                    <span aria-hidden="true">→</span>
                  </button>
                )}
              </div>
              <p className="dp-stepcount">Step {step + 1} of {STEPS.length}</p>
              <p className="dp-note">
                Secure payment is handled by Razorpay. Monthly is a giving preference; this checkout charges
                once and does not enable automatic recurring payments.
              </p>
            </form>

            {/* ===== OTHER WAYS TO HELP ===== */}
            <div className="dp-ways">
              <h4>Other ways to help</h4>
              <div className="dp-ways__grid">
                <Link to="/volunteer" className="dp-way">
                  <span>♟</span>
                  <div>
                    <strong>Volunteer</strong>
                    <small>Give your time at drives and camps</small>
                  </div>
                </Link>
                <Link to="/campaigns" className="dp-way">
                  <span>★</span>
                  <div>
                    <strong>Browse campaigns</strong>
                    <small>Support a specific goal</small>
                  </div>
                </Link>
                <Link to="/contact" className="dp-way">
                  <span>✉</span>
                  <div>
                    <strong>Partner with us</strong>
                    <small>CSR and in-kind donations</small>
                  </div>
                </Link>
              </div>
            </div>
          </div>

          {/* ===== SUMMARY SIDEBAR ===== */}
          <aside className="dp-summary">
            <div className="dp-summary__card">
              <div className="dp-summary__photo">
                <img
                  key={selectedCause.id}
                  src={selectedCause.photo}
                  alt=""
                  style={{ objectPosition: selectedCause.focus }}
                />
                <span>{selectedCause.title}</span>
              </div>
              <div className="dp-summary__body">
                <h3>Donation summary</h3>
                <dl>
                  <div>
                    <dt>Cause</dt>
                    <dd>{selectedCause.title}</dd>
                  </div>
                  <div>
                    <dt>Type</dt>
                    <dd>{frequency}</dd>
                  </div>
                  <div>
                    <dt>Amount</dt>
                    <dd>{formatRupees(amount)}</dd>
                  </div>
                  {fee > 0 && (
                    <div>
                      <dt>Payment costs</dt>
                      <dd>{formatRupees(fee)}</dd>
                    </div>
                  )}
                  {extras.dedicationType && extras.dedicateTo && (
                    <div>
                      <dt>{extras.dedicationType}</dt>
                      <dd>{extras.dedicateTo}</dd>
                    </div>
                  )}
                  {extras.wantReceipt && (
                    <div>
                      <dt>Tax receipt</dt>
                      <dd>80G</dd>
                    </div>
                  )}
                </dl>
                <div className="dp-summary__total">
                  <span>Total{frequency === "Monthly" ? " / month" : ""}</span>
                  <strong key={total}>{formatRupees(total)}</strong>
                </div>
              </div>
            </div>

            <div className="dp-panel">
              <h4>Where your money goes</h4>
              {moneyAllocation.map((item) => (
                <div key={item.label} className="dp-alloc">
                  <div>
                    <span>{item.label}</span>
                    <strong>{item.value}%</strong>
                  </div>
                  <span className="dp-alloc__bar">
                    <span style={{ width: `${item.value}%` }} />
                  </span>
                </div>
              ))}
            </div>

            <div className="dp-panel">
              <h4>Recent supporters</h4>
              <ul className="dp-donors">
                {recentDonors.map((donor) => (
                  <li key={donor.name + donor.time}>
                    <span className="dp-donors__avatar">
                      {donor.name === "Anonymous" ? "♥" : donor.name.charAt(0)}
                    </span>
                    <div>
                      <strong>{donor.name}</strong>
                      <small>
                        {donor.cause} · {donor.city} · {donor.time}
                      </small>
                    </div>
                    <b>{formatRupees(donor.amount)}</b>
                  </li>
                ))}
              </ul>
            </div>

            <figure className="dp-quote">
              <span className="dp-quote__mark">“</span>
              <blockquote>
                I give ₹1,000 every month. Seeing the certificate and campaign
                updates makes me feel part of every family we help.
              </blockquote>
              <figcaption>
                <img src="images/review4.webp" alt="" />
                <div>
                  <strong>Neha Patel</strong>
                  <small>Monthly donor since 2023</small>
                </div>
              </figcaption>
            </figure>

            <div className="dp-panel dp-panel--secure">
              <span className="dp-lock">🔒</span>
              <div>
                <h4>Safe & secure</h4>
                <p>
                  Your details are protected and never shared. Need help?{" "}
                  <Link to="/contact">Contact us</Link>.
                </p>
              </div>
            </div>
          </aside>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Donate;
