import { useState } from "react";
import { getUsers, saveUsers, logActivity } from "../../data/storage";
import "./AuthModal.css";

// For testing, the OTP is always 123456.
const TEST_OTP = "123456";

function RegisterModal({ onClose, onLogin }) {
  const [otpSent, setOtpSent] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");

  // Step 1: check the form and send the OTP
  const handleSendOtp = (event) => {
    event.preventDefault();

    if (name.trim().length < 2) {
      alert("Please enter your full name.");
      return;
    }
    if (!email.trim()) {
      alert("Please enter your email address.");
      return;
    }
    if (phone.length !== 10) {
      alert("Please enter a valid 10-digit mobile number.");
      return;
    }

    setOtp("");
    setOtpSent(true);
    console.log("Registration OTP sent to mobile:", phone);
    console.log("Test OTP: " + TEST_OTP);
    alert(`OTP sent to +91 ${phone}`);
  };

  // Step 2: check the OTP and create the account
  const handleVerifyOtp = (event) => {
    event.preventDefault();

    if (otp.length !== 6) {
      alert("Please enter the 6-digit OTP.");
      return;
    }
    if (otp !== TEST_OTP) {
      alert("Invalid OTP. Use 123456 for testing.");
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();
    const users = getUsers();

    const alreadyRegistered = users.some(
      (user) =>
        (user.email || "").toLowerCase() === cleanEmail || user.phone === cleanPhone,
    );
    if (alreadyRegistered) {
      alert("This account is already registered. Please login.");
      onLogin();
      return;
    }

    const newUser = {
      id: Date.now(),
      name: name.trim(),
      email: cleanEmail,
      phone: cleanPhone,
      createdAt: new Date().toISOString(),
    };

    saveUsers([...users, newUser]);
    logActivity(`New account registered: ${newUser.name}`, "info");

    alert("Account created successfully! Please login.");
    console.log("Registered User:", newUser);

    if (onLogin) onLogin();
    else onClose();
  };

  const handleResendOtp = () => {
    setOtp("");
    console.log("OTP resent to mobile:", phone);
    console.log("New Registration OTP: " + TEST_OTP);
    alert(`OTP resent to +91 ${phone}`);
  };

  const handleChangeNumber = () => {
    setOtp("");
    setOtpSent(false);
  };

  return (
    <div className="auth-overlay" onClick={onClose}>
      <div className="auth-modal" onClick={(event) => event.stopPropagation()}>
        <button
          type="button"
          className="auth-close"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>

        <div className="auth-brand">
          <img src="images/logo.webp" alt="Helping Hands" />
          <div>
            <strong>
              Helping<span>Hands</span>
            </strong>
            <small>Donate • Support • Create Change</small>
          </div>
        </div>

        {/* ===== Step 1: registration form ===== */}
        {!otpSent && (
          <>
            <div className="auth-heading">
              <h2>Create Account</h2>
              <p>Join Helping Hands and make a difference.</p>
            </div>

            <form className="auth-form" onSubmit={handleSendOtp}>
              <div className="auth-field">
                <label htmlFor="registerName">Full Name</label>
                <div className="auth-input-box">
                  <input
                    id="registerName"
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                  />
                  <span>👤</span>
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="registerEmail">Email Address</label>
                <div className="auth-input-box">
                  <input
                    id="registerEmail"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                  <span>✉</span>
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="registerPhone">Mobile Number</label>
                <div className="auth-input-box">
                  <input
                    id="registerPhone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="Enter 10-digit mobile number"
                    value={phone}
                    onChange={(event) =>
                      setPhone(event.target.value.replace(/\D/g, "").slice(0, 10))
                    }
                    required
                  />
                  <span>☎</span>
                </div>
              </div>

              <div className="auth-info">
                📱
                <span>We'll send a verification OTP to your mobile number.</span>
              </div>

              <button type="submit" className="auth-primary-btn">
                <span>Send OTP</span>
                <b>→</b>
              </button>
            </form>
          </>
        )}

        {/* ===== Step 2: verify OTP ===== */}
        {otpSent && (
          <>
            <div className="auth-heading">
              <h2>Verify Your Mobile</h2>
              <p>
                We sent a 6-digit OTP to
                <br />
                <strong>+91 {phone}</strong>
              </p>
            </div>

            <div className="auth-otp-icon">📱</div>

            <form className="auth-form" onSubmit={handleVerifyOtp}>
              <div className="auth-field">
                <label htmlFor="registerOtp">Enter OTP</label>
                <input
                  id="registerOtp"
                  className="auth-otp-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="000000"
                  value={otp}
                  onChange={(event) =>
                    setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  autoFocus
                  required
                />
              </div>
              <button type="submit" className="auth-primary-btn">
                <span>Verify & Create Account</span>
                <b>→</b>
              </button>
            </form>

            <div className="auth-resend">
              <span>Didn't receive the OTP?</span>
              <button type="button" onClick={handleResendOtp}>
                Resend OTP
              </button>
            </div>

            <button
              type="button"
              className="auth-back-btn"
              onClick={handleChangeNumber}
            >
              ← Change Mobile Number
            </button>
          </>
        )}

        <div className="auth-switch">
          <span>Already have an account?</span>
          <button type="button" onClick={onLogin}>
            Login
          </button>
        </div>

        <div className="auth-security">
          🔒<span>Your information is secure with us</span>
        </div>
        <div className="auth-line" />
      </div>
    </div>
  );
}

export default RegisterModal;
