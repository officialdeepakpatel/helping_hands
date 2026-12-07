import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import { getSettings } from "../../data/storage";
import { formatRupees, downloadFile } from "../../utils/helpers";
import "./PaymentSuccess.css"; // shared boxes and buttons (ps-panel, ps-btn ...)
import "./Certificate.css";

// One line about each cause, written on the certificate.
const causeText = {
  Education: "helping children stay in school and learn with dignity",
  Food: "providing nutritious meals to families in need",
  Healthcare: "bringing healthcare to communities without a clinic",
  Shelter: "giving families in crisis safety and a place to stay",
};

// Reads the donation saved by the Payment page.
function getSavedDonation() {
  try {
    return JSON.parse(sessionStorage.getItem("donationData") || "null");
  } catch {
    return null;
  }
}

/* ================================
   PDF MAKER
   Takes a picture of the certificate (html2canvas)
   and puts it in a PDF file (jsPDF).
================================ */
const PDF_WIDTH_PX = 1200;

const waitForNextFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve()));

async function waitForImages(element) {
  const images = [...element.querySelectorAll("img")];
  await Promise.all(
    images.map((img) =>
      img.complete
        ? Promise.resolve()
        : new Promise((resolve) => {
            img.onload = resolve;
            img.onerror = resolve;
          }),
    ),
  );
}

async function createCertificatePdf(certificateElement) {
  // Load the two libraries only when needed.
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import("html2canvas"),
    import("jspdf"),
  ]);

  try {
    await document.fonts.ready;
  } catch {
    // ignore
  }

  // Make a hidden copy of the certificate at a fixed width.
  const host = document.createElement("div");
  host.className = "ct cert-print-host";
  Object.assign(host.style, {
    position: "fixed",
    top: "0",
    left: "-30000px",
    width: `${PDF_WIDTH_PX}px`,
    pointerEvents: "none",
    zIndex: "-1",
    background: "transparent",
  });

  const copy = certificateElement.cloneNode(true);
  copy.removeAttribute("id");
  copy.classList.add("cert--print");
  copy.style.width = `${PDF_WIDTH_PX}px`;
  host.appendChild(copy);
  document.body.appendChild(host);

  try {
    await waitForImages(copy);
    await waitForNextFrame();
    await waitForNextFrame();

    const canvas = await html2canvas(copy, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      logging: false,
      windowWidth: 1440,
      // Small fixes so text is not cut off in the picture.
      onclone: (doc) => {
        const setStyle = (selector, property, value) =>
          doc.querySelectorAll(`.cert--print ${selector}`).forEach((el) => {
            el.style[property] = value;
          });
        setStyle(".cert__title", "lineHeight", "1.25");
        setStyle(".cert__name", "lineHeight", "1.35");
        setStyle(".cert__name", "paddingBottom", "16px");
        setStyle(".cert__signature", "lineHeight", "1.3");
        setStyle(".cert__signature", "paddingBottom", "8px");
        setStyle(".cert__kicker", "lineHeight", "1.4");
        setStyle(".cert__details dd", "whiteSpace", "nowrap");
        setStyle(".cert__details dd", "letterSpacing", "0");
        doc.querySelectorAll(".cert--print .cert__details dd").forEach((el) => {
          el.textContent = el.textContent.replace(/-/g, "‑");
        });
      },
    });

    const pageWidth = 297; // A4 landscape width in mm
    const pageHeight = (canvas.height / canvas.width) * pageWidth;

    const pdf = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: [pageWidth, pageHeight],
      compress: true,
    });
    pdf.addImage(canvas.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, pageWidth, pageHeight);
    pdf.setProperties({
      title: "Helping Hands – Certificate of Appreciation",
      creator: "Helping Hands",
    });

    return pdf.output("blob");
  } finally {
    host.remove();
  }
}

/* ================================
   CERTIFICATE PAGE
================================ */
function Certificate() {
  const location = useLocation();
  const navigate = useNavigate();
  const settings = getSettings();

  const [shareNotice, setShareNotice] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState("");

  const donation = useMemo(() => {
    const data = location.state?.donation || getSavedDonation();
    if (!data) return null;
    return {
      ...data,
      donorName: data.donorName || data.donor || "Valued Donor",
      cause: data.cause || data.campaign || "Education",
      paymentDate: data.paymentDate || data.date || data.donationDate,
    };
  }, [location.state]);

  useEffect(() => {
    if (!donation) navigate("/donate", { replace: true });
  }, [donation, navigate]);

  if (!donation) return null;

  const amount = Number(donation.amount) || 0;
  const date = new Date(donation.paymentDate || Date.now());
  const dateText = date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  const certificateNumber = `HH-${date.getFullYear()}-${String(
    donation.transactionId || donation.donationId || Date.now(),
  )
    .replace(/\D/g, "")
    .slice(-6)}`;

  const shareMessage = `I just donated ${formatRupees(amount)} to support ${donation.cause} with Helping Hands. Together, we can make a difference! ❤️`;

  const showShareNotice = (text) => {
    setShareNotice(text);
    setTimeout(() => setShareNotice(""), 2200);
  };

  const shareOn = (site) => {
    const links = {
      whatsapp: `https://wa.me/?text=${encodeURIComponent(shareMessage)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
        window.location.origin,
      )}&quote=${encodeURIComponent(shareMessage)}`,
      x: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareMessage)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
        window.location.origin,
      )}`,
    };
    window.open(links[site], "_blank", "noopener");
  };

  const handleDownload = async () => {
    const certificate = document.getElementById("certificate");
    if (!certificate || downloading) return;

    setDownloading(true);
    setDownloadNotice("");

    try {
      const pdfBlob = await createCertificatePdf(certificate);
      const safeName = String(donation.donorName || "Donor")
        .replace(/[^a-z0-9]+/gi, "-")
        .replace(/^-|-$/g, "");
      downloadFile(`Helping-Hands-Certificate-${safeName}.pdf`, pdfBlob);
      setDownloadNotice("✓ Certificate downloaded as PDF");
    } catch {
      setDownloadNotice("Could not create the PDF. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(shareMessage);
      showShareNotice("Message copied. Paste it anywhere to share.");
    } catch {
      showShareNotice("Copy is not available in this browser.");
    }
  };

  return (
    <>
      <Header />

      <main className="ct">
        <section className="ct-top">
          <div className="ps-container">
            <p className="ct-crumbs">
              <Link to="/">Home</Link> / Certificate
            </p>
            <h1>
              Your Certificate of <span>Appreciation</span>
            </h1>
            <p>Download it, print it or share it to inspire others to give.</p>
          </div>
        </section>

        <section className="ps-container ct-layout">
          {/* ===== THE CERTIFICATE ===== */}
          <div className="ct-stage">
            <article className="cert" id="certificate">
              <div className="cert__frame">
                <span className="cert__corner cert__corner--tl" />
                <span className="cert__corner cert__corner--tr" />
                <span className="cert__corner cert__corner--bl" />
                <span className="cert__corner cert__corner--br" />
                <div className="cert__watermark" aria-hidden="true">
                  ♥
                </div>

                <header className="cert__head">
                  <img src="images/logo.webp" alt="Helping Hands" className="cert__logo" />
                  <div className="cert__org">
                    <strong>Helping Hands</strong>
                    <small>Donate · Support · Create Change</small>
                  </div>
                </header>

                <p className="cert__kicker">Certificate of</p>
                <h2 className="cert__title">Appreciation</h2>
                <div className="cert__divider">
                  <span>◆</span>
                </div>
                <p className="cert__presented">This certificate is proudly presented to</p>
                <p className="cert__name">{donation.donorName}</p>
                <p className="cert__text">
                  in grateful recognition of a generous donation of <strong>{formatRupees(amount)}</strong>{" "}
                  towards our <strong>{donation.cause}</strong> programme,{" "}
                  {causeText[donation.cause] || causeText.Education}. Your kindness brings real hope to the
                  families we serve.
                </p>

                <dl className="cert__details">
                  <div>
                    <dt>Amount</dt>
                    <dd>{formatRupees(amount)}</dd>
                  </div>
                  <div>
                    <dt>Cause</dt>
                    <dd>{donation.cause}</dd>
                  </div>
                  <div>
                    <dt>Date</dt>
                    <dd>{dateText}</dd>
                  </div>
                  <div>
                    <dt>Certificate No.</dt>
                    <dd>{certificateNumber}</dd>
                  </div>
                </dl>

                <footer className="cert__foot">
                  <div className="cert__sign">
                    <span className="cert__signature">{settings.certificateSigner1}</span>
                    <span className="cert__line" />
                    <strong>{settings.certificateSigner1}</strong>
                    <small>{settings.certificateSigner1Role}</small>
                  </div>

                  {/* Round seal */}
                  <div className="cert__seal" aria-hidden="true">
                    <svg viewBox="0 0 120 120">
                      <defs>
                        <path id="sealCircle" d="M60,60 m-41,0 a41,41 0 1,1 82,0 a41,41 0 1,1 -82,0" />
                      </defs>
                      <g className="cert__seal-rays">
                        {Array.from({ length: 24 }).map((_, i) => (
                          <path key={i} d="M60 4 66 16 54 16Z" transform={`rotate(${i * 15} 60 60)`} />
                        ))}
                      </g>
                      <circle cx="60" cy="60" r="50" className="cert__seal-outer" />
                      <circle cx="60" cy="60" r="33" className="cert__seal-inner" />
                      <text className="cert__seal-text">
                        <textPath href="#sealCircle" startOffset="0">
                          HELPING HANDS • VERIFIED DONATION • SINCE 2018 •
                        </textPath>
                      </text>
                      <text x="60" y="58" textAnchor="middle" className="cert__seal-heart">
                        ♥
                      </text>
                      <text x="60" y="76" textAnchor="middle" className="cert__seal-year">
                        {date.getFullYear()}
                      </text>
                    </svg>
                  </div>

                  <div className="cert__sign">
                    <span className="cert__signature">{settings.certificateSigner2}</span>
                    <span className="cert__line" />
                    <strong>{settings.certificateSigner2}</strong>
                    <small>{settings.certificateSigner2Role}</small>
                  </div>
                </footer>
              </div>
            </article>
          </div>

          {/* ===== SIDEBAR ===== */}
          <aside className="ct-side">
            <div className="ps-panel">
              <h3>Save your certificate</h3>
              <p className="ct-help">Download a high-quality A4 PDF you can print or share.</p>
              <button
                type="button"
                className="ps-btn ps-btn--primary ps-btn--block"
                onClick={handleDownload}
                disabled={downloading}
              >
                {downloading ? "Preparing PDF…" : "⬇ Download Certificate (PDF)"}
              </button>
              {downloadNotice && (
                <p className="ct-notice" role="status">
                  {downloadNotice}
                </p>
              )}
            </div>

            <div className="ps-panel">
              <h3>Share your support</h3>
              <div className="ct-share">
                <button type="button" onClick={() => shareOn("whatsapp")} className="ct-share__btn" style={{ "--c": "#25d366" }}>
                  WhatsApp
                </button>
                <button type="button" onClick={() => shareOn("facebook")} className="ct-share__btn" style={{ "--c": "#1877f2" }}>
                  Facebook
                </button>
                <button type="button" onClick={() => shareOn("x")} className="ct-share__btn" style={{ "--c": "#111111" }}>
                  X
                </button>
                <button type="button" onClick={() => shareOn("linkedin")} className="ct-share__btn" style={{ "--c": "#0a66c2" }}>
                  LinkedIn
                </button>
              </div>
              <button type="button" className="ps-btn ps-btn--ghost ps-btn--block" onClick={copyMessage}>
                ⧉ Copy message
              </button>
              {shareNotice && (
                <p className="ct-notice" role="status">
                  {shareNotice}
                </p>
              )}
            </div>

            <div className="ps-panel ct-summary">
              <h3>Donation details</h3>
              <dl className="ps-rows ps-rows--compact">
                <div>
                  <dt>Donor</dt>
                  <dd>{donation.donorName}</dd>
                </div>
                <div>
                  <dt>Amount</dt>
                  <dd>{formatRupees(amount)}</dd>
                </div>
                <div>
                  <dt>Cause</dt>
                  <dd>{donation.cause}</dd>
                </div>
                <div>
                  <dt>Date</dt>
                  <dd>{dateText}</dd>
                </div>
                {donation.transactionId && (
                  <div>
                    <dt>Transaction</dt>
                    <dd>
                      <code>{donation.transactionId}</code>
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="ct-links">
              <Link to="/donate" className="ps-btn ps-btn--primary ps-btn--block">
                ♥ Donate Again
              </Link>
              <Link to="/" className="ps-btn ps-btn--ghost ps-btn--block">
                ← Back to Home
              </Link>
            </div>
          </aside>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Certificate;
