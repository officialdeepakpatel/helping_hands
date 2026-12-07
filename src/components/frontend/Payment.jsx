import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { createRazorpayOrder, verifyRazorpayPayment, PREVIEW_DEMO, previewDemoPayment } from "../../services/api";
import { formatRupees } from "../../utils/helpers";
import "./Payment.css";

let checkoutScriptPromise;

function loadRazorpayCheckout() {
  if (window.Razorpay) return Promise.resolve();
  if (!checkoutScriptPromise) {
    checkoutScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = resolve;
      script.onerror = () => {
        checkoutScriptPromise = null;
        reject(new Error("Could not load Razorpay Checkout. Check your internet connection and try again."));
      };
      document.body.appendChild(script);
    });
  }
  return checkoutScriptPromise;
}

function Payment() {
  const navigate = useNavigate();
  const location = useLocation();
  const attemptResolved = useRef(false);
  const savedDonation = (() => {
    try {
      return JSON.parse(sessionStorage.getItem("donationData") || "{}");
    } catch {
      return {};
    }
  })();
  const donation = { ...savedDonation, ...(location.state || {}) };
  const amount = Number(donation.amount) || 0;
  const cause = donation.cause || "Education";
  const donorName = donation.donorName || "";
  const receiptName = donation.receiptName || donorName;

  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pendingVerification, setPendingVerification] = useState(null);
  const [razorpayMode, setRazorpayMode] = useState("test");

  const verifyAndContinue = async (paymentResponse, orderId) => {
    setProcessing(true);
    setError("");
    setMessage("Payment received. Verifying it securely...");
    try {
      await verifyRazorpayPayment(paymentResponse);
      setPendingVerification(null);
      navigate(`/payment-success?order_id=${encodeURIComponent(orderId)}`);
    } catch (verificationError) {
      setPendingVerification({ paymentResponse, orderId });
      setError(
        `${verificationError.message} If your account was charged, contact Helping Hands support with order ${orderId}. You can retry verification without making another payment.`,
      );
      setMessage("");
      setProcessing(false);
    }
  };

  const handlePay = async () => {
    if (processing) return;
    setError("");
    setMessage("");
    attemptResolved.current = false;

    if (pendingVerification) {
      await verifyAndContinue(
        pendingVerification.paymentResponse,
        pendingVerification.orderId,
      );
      return;
    }

    if (!amount || !donation.email || !donation.phone || !receiptName) {
      setError("Donation details are missing. Please return to the donation form and try again.");
      return;
    }

    setProcessing(true);

    // LIVE PREVIEW ONLY (VITE_PREVIEW_DEMO=1): there is no backend or Razorpay key in the
    // preview, so the payment is simulated and clearly marked. Never enabled in your project.
    if (PREVIEW_DEMO) {
      setMessage("Preview demo: simulating a successful test payment…");
      const orderId = previewDemoPayment({ ...donation, amount, cause, receiptName, donorName });
      setTimeout(() => navigate(`/payment-success?order_id=${encodeURIComponent(orderId)}`), 900);
      return;
    }

    try {
      await loadRazorpayCheckout();
      const checkout = await createRazorpayOrder({
        amount,
        cause,
        frequency: donation.frequency || "One-Time",
        donorName,
        receiptName,
        email: donation.email,
        phone: donation.phone,
        message: donation.message || "",
        userId: donation.userId ? String(donation.userId) : "",
        campaignId: donation.campaignId || "",
        baseAmount: Number(donation.baseAmount) || amount,
        processingFee: Number(donation.processingFee) || 0,
        dedicationType: donation.dedicationType || "",
        dedicateTo: donation.dedicateTo || "",
        notifyEmail: donation.notifyEmail || "",
        taxReceipt: !!donation.taxReceipt,
        pan: donation.pan || "",
        address: donation.address || "",
        city: donation.city || "",
        pincode: donation.pincode || "",
        heardFrom: donation.heardFrom || "",
      });
      setRazorpayMode(checkout.mode === "live" ? "live" : "test");
      setPendingVerification(null);

      const razorpay = new window.Razorpay({
        key: checkout.keyId,
        amount: checkout.order.amount,
        currency: checkout.order.currency,
        name: "Helping Hands",
        description: `Donation for ${cause}`,
        order_id: checkout.order.id,
        prefill: checkout.prefill,
        method: "upi",
        theme: { color: "#168bd0" },
        handler: async (paymentResponse) => {
          attemptResolved.current = true;
          await verifyAndContinue(paymentResponse, checkout.order.id);
        },
        modal: {
          ondismiss: () => {
            if (!attemptResolved.current) {
              setMessage("Payment was cancelled. No successful donation has been recorded.");
              setProcessing(false);
            }
          },
        },
      });

      razorpay.on("payment.failed", (response) => {
        attemptResolved.current = true;
        setError(response.error?.description || "The payment failed. Please try again using another method.");
        setProcessing(false);
      });
      razorpay.open();
    } catch (paymentError) {
      setError(paymentError.message || "Could not start checkout. Please try again.");
      setProcessing(false);
    }
  };

  const hasDonation = amount > 0 && receiptName && donation.email && donation.phone;

  return (
      <main className="pp pp--fullscreen">
        <section className="pp-top">
          <div className="pp-container">
            <p className="pp-crumbs">
              <Link to="/">Home</Link> / <Link to="/donate">Donate</Link> / Payment
            </p>
            <div className="pp-top__row">
              <div>
                <h1>
                  Complete Your <span>Donation</span>
                </h1>
                <p>Pay securely in Razorpay Checkout. UPI is selected first; cards, netbanking, and wallets remain available.</p>
              </div>
              <ol className="pp-steps" aria-label="Progress">
                <li className="is-done"><span>✓</span>Cause & amount</li>
                <li className="is-done"><span>✓</span>Details</li>
                <li className="is-current"><span>3</span>Payment</li>
                <li><span>4</span>Receipt</li>
              </ol>
            </div>
          </div>
        </section>

        <section className="pp-container pp-layout">
          <section className="pp-card" aria-labelledby="payment-method-title">
            <div className="pp-card__head">
              <h2 id="payment-method-title">Secure checkout</h2>
              <span className="pp-secure-chip">
                🔒 {PREVIEW_DEMO ? "Preview demo (no real payment)" : `Razorpay ${razorpayMode === "live" ? "Live" : "Test"} Mode`}
              </span>
            </div>
            <p>
              Choose UPI apps such as Google Pay, PhonePe, or Paytm on compatible mobile devices,
              or select a different payment method in Razorpay Checkout.
            </p>
            {!hasDonation && (
              <p className="pp-error" role="alert">
                Donation details are missing. <Link to="/donate">Return to the donation form</Link>.
              </p>
            )}
            {error && <p className="pp-error" role="alert">{error}</p>}
            {message && <p className="pp-message" role="status">{message}</p>}
            <button
              type="button"
              className="pp-pay"
              disabled={processing || !hasDonation}
              onClick={handlePay}
            >
              {processing ? (
                <>
                  <span className="pp-spinner" aria-hidden="true" /> Preparing secure checkout…
                </>
              ) : (
                pendingVerification ? (
                  <>Retry payment verification</>
                ) : (
                  <>🔒 Pay {formatRupees(amount)} securely</>
                )
              )}
            </button>
            <p className="pp-terms">
              Card and bank details are entered only in Razorpay Checkout and are never stored by Helping Hands.
              Every checkout is a one-time payment; monthly selections do not renew automatically.
            </p>
          </section>

          <aside className="pp-side">
            <div className="pp-summary">
              <div className="pp-summary__body">
                <h3>Donation summary</h3>
                <dl>
                  <div><dt>Donor</dt><dd>{receiptName || "—"}</dd></div>
                  <div><dt>Cause</dt><dd>{cause}</dd></div>
                  <div><dt>Type</dt><dd>{donation.frequency || "One-Time"}</dd></div>
                  {Number(donation.processingFee) > 0 && (
                    <>
                      <div><dt>Donation</dt><dd>{formatRupees(donation.baseAmount)}</dd></div>
                      <div><dt>Payment costs</dt><dd>{formatRupees(donation.processingFee)}</dd></div>
                    </>
                  )}
                  {donation.dedicationType && donation.dedicateTo && (
                    <div><dt>{donation.dedicationType}</dt><dd>{donation.dedicateTo}</dd></div>
                  )}
                  {donation.taxReceipt && <div><dt>Tax receipt</dt><dd>80G · {donation.pan}</dd></div>}
                </dl>
                <div className="pp-total">
                  <span>Total</span>
                  <strong>{formatRupees(amount)}</strong>
                </div>
                <Link to="/donate" className="pp-edit">← Change amount or cause</Link>
              </div>
            </div>
            <ul className="pp-trust">
              <li>
                <span>🔒</span>
                <div><strong>Secure payment</strong><small>Razorpay verifies each payment with the server.</small></div>
              </li>
              <li>
                <span>🧾</span>
                <div><strong>Verified receipt</strong><small>Your donation is recorded after payment verification.</small></div>
              </li>
              <li>
                <span>↺</span>
                <div><strong>Need help?</strong><small><Link to="/contact">Contact our team</Link>.</small></div>
              </li>
            </ul>
          </aside>
        </section>
      </main>
  );
}

export default Payment;
