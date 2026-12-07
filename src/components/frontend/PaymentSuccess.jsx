import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import { addDonation } from "../../data/storage";
import { getVerifiedDonation } from "../../services/api";
import { formatRupees } from "../../utils/helpers";
import "./PaymentSuccess.css";

const impactText = {
  Education: "helps keep children in school with books, supplies and tutoring",
  Food: "puts nutritious meals and ration kits on a family's table",
  Healthcare: "brings free check-ups and medicines to families without a clinic",
  Shelter: "gives emergency supplies and safe shelter to families in crisis",
};

function PaymentSuccess() {
  const navigate = useNavigate();
  const location = useLocation();
  const orderId =
    new URLSearchParams(location.search).get("order_id") || location.state?.orderId || "";
  const [donation, setDonation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!orderId) {
      navigate("/donate", { replace: true });
      return;
    }

    let active = true;
    getVerifiedDonation(orderId)
      .then(({ donation: verifiedDonation }) => {
        if (!active) return;
        if (verifiedDonation.paymentStatus !== "Verified" || verifiedDonation.status !== "Completed") {
          throw new Error("This donation has not been verified.");
        }
        addDonation(verifiedDonation);
        setDonation(verifiedDonation);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Could not verify this donation receipt.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderId, navigate]);

  if (loading) {
    return (
      <>
        <Header />
        <main className="ps">
          <section className="ps-state" role="status">
            <h1>Confirming your donation</h1>
            <p>We are checking the verified payment record with Helping Hands.</p>
          </section>
        </main>
        <Footer />
      </>
    );
  }

  if (!donation) {
    return (
      <>
        <Header />
        <main className="ps">
          <section className="ps-state" role="alert">
            <h1>Payment not confirmed</h1>
            <p>
              {error || "We could not confirm this payment. It has not been recorded as a successful donation."}
            </p>
            <p>If you were charged, contact Helping Hands support and provide order ID {orderId}.</p>
            <Link to="/donate" className="ps-btn ps-btn--ghost">Return to Donate</Link>
          </section>
        </main>
        <Footer />
      </>
    );
  }

  const amount = Number(donation.amount) || 0;
  const cause = donation.cause || "Education";
  const receiptName = donation.receiptName || donation.donorName || "Donor";
  const firstName = receiptName.split(" ")[0];
  const transactionId = donation.transactionId;
  const paidAt = new Date(donation.paymentDate || 0);
  const paymentText = donation.paymentMethod
    ? `Razorpay · ${donation.paymentMethod}`
    : "Razorpay";

  const copyTransactionId = async () => {
    try {
      await navigator.clipboard.writeText(transactionId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const openCertificate = () => {
    navigate("/certificate", {
      state: {
        donation: {
          ...donation,
          paymentDate: donation.paymentDate || paidAt.toISOString(),
        },
      },
    });
  };

  return (
    <>
      <Header />
      <main className="ps">
        <section className="ps-hero">
          <div className="ps-container ps-hero__inner">
            <div className="ps-check" aria-hidden="true">
              <svg viewBox="0 0 52 52">
                <circle cx="26" cy="26" r="24" />
                <path d="M15 27.5 22.5 35 38 18" />
              </svg>
            </div>
            <span className="ps-eyebrow">PAYMENT VERIFIED</span>
            <h1>Thank you, {firstName}!</h1>
            <p>
              Your donation of <strong>{formatRupees(amount)}</strong> to <strong>{cause}</strong> has been
              verified by Razorpay.
            </p>
          </div>
        </section>

        <section className="ps-container ps-layout">
          <div className="ps-receipt">
            <div className="ps-receipt__head">
              <div>
                <h2>Donation receipt</h2>
                <p>
                  {paidAt.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                  {" · "}
                  {paidAt.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
              <span className="ps-status">● Verified</span>
            </div>

            <div className="ps-amount">
              <small>Amount donated</small>
              <strong>{formatRupees(amount)}</strong>
              {donation.frequency === "Monthly" && <span>Monthly giving preference · one-time charge</span>}
            </div>

            <dl className="ps-rows">
              <div>
                <dt>Payment ID</dt>
                <dd>
                  <code>{transactionId}</code>
                  <button type="button" className="ps-copy" onClick={copyTransactionId}>
                    {copied ? "Copied" : "Copy"}
                  </button>
                </dd>
              </div>
              <div><dt>Donor</dt><dd>{receiptName}</dd></div>
              {donation.email && <div><dt>Email</dt><dd>{donation.email}</dd></div>}
              <div><dt>Cause</dt><dd>{cause}</dd></div>
              <div><dt>Payment method</dt><dd>{paymentText}</dd></div>
              <div><dt>Donation type</dt><dd>{donation.frequency || "One-Time"}</dd></div>
            </dl>

            <div className="ps-actions">
              <button type="button" className="ps-btn ps-btn--primary" onClick={openCertificate}>
                🏆 View Your Certificate
              </button>
              <Link to="/" className="ps-btn ps-btn--ghost">Back to Home</Link>
            </div>
          </div>

          <aside className="ps-side">
            <div className="ps-impact">
              <span className="ps-impact__icon">♥</span>
              <h3>Your impact</h3>
              <p>Your {formatRupees(amount)} {impactText[cause] || impactText.Education}.</p>
            </div>
            <div className="ps-panel">
              <h3>What happens next</h3>
              <ol className="ps-timeline">
                <li className="is-done">
                  <span>✓</span>
                  <div><strong>Payment verified</strong><small>Just now</small></div>
                </li>
                <li>
                  <span>2</span>
                  <div><strong>Keep this verified receipt</strong><small>Available on this page</small></div>
                </li>
                <li>
                  <span>3</span>
                  <div><strong>Donation recorded</strong><small>After payment verification</small></div>
                </li>
                <li>
                  <span>4</span>
                  <div><strong>Continue helping</strong><small>Explore campaigns and volunteer opportunities</small></div>
                </li>
              </ol>
            </div>
            <div className="ps-panel ps-panel--more">
              <h3>Keep the kindness going</h3>
              <div className="ps-more">
                <Link to="/donate">♥ Donate again</Link>
                <Link to="/volunteer">♟ Volunteer</Link>
                <Link to="/campaigns">★ Campaigns</Link>
              </div>
            </div>
          </aside>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default PaymentSuccess;
