import { useState } from "react";
import { getUsers, setCurrentUser, updateCurrentUser, logActivity } from "../../data/storage";
import "./AuthModal.css";

// For testing, the OTP is always 123456.
const TEST_OTP = "123456";

function LoginModal({ onClose, onRegister, onLoginSuccess }) {
  const [otpSent, setOtpSent] = useState(false);
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [otp, setOtp] = useState("");

  // Finds a registered user by email or phone number.
  const findUser = (value) =>
    getUsers().find(
      (user) =>
        (user.email || "").toLowerCase() === value.toLowerCase() ||
        user.phone === value,
    );

  // Step 1: send the OTP
  const handleSendOtp = (event) => {
    event.preventDefault();
    const value = emailOrPhone.trim();

    if (!value) {
      alert("Please enter your email or phone number.");
      return;
    }

    if (!findUser(value)) {
      alert("No account found. Please register first.");
      if (onRegister) onRegister();
      return;
    }

    setOtp("");
    setOtpSent(true);
    console.log("Login OTP: " + TEST_OTP);
  };

  // Step 2: check the OTP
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

    const user = findUser(emailOrPhone.trim());
    if (user) {
      setCurrentUser(user);

      // Save the login time in the database (users collection)
      updateCurrentUser({ lastLogin: new Date().toISOString() });

      // Show the login in Admin > Dashboard > Recent activity
      logActivity(`${user.name} logged in to the website`, "info");
    }

    alert("Login successful!");
    if (onLoginSuccess) onLoginSuccess();
    else if (onClose) onClose();
  };

  const handleResendOtp = () => {
    setOtp("");
    console.log("New Login OTP: " + TEST_OTP);
    alert("OTP resent successfully!");
  };

  const handleChangeEmail = () => {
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

        {/* ===== Step 1: enter email / phone ===== */}
        {!otpSent && (
          <>
            <div className="auth-heading">
              <h2>Welcome Back!</h2>
              <p>Login to continue helping others.</p>
            </div>

            <form className="auth-form" onSubmit={handleSendOtp}>
              <div className="auth-field">
                <label htmlFor="loginInput">Email ID / Phone Number</label>
                <div className="auth-input-box">
                  <input
                    id="loginInput"
                    type="text"
                    placeholder="Enter email or phone number"
                    value={emailOrPhone}
                    onChange={(event) => setEmailOrPhone(event.target.value)}
                    required
                  />
                  <span>✉</span>
                </div>
              </div>
              <button type="submit" className="auth-primary-btn">
                <span>Login via OTP</span>
                <b>→</b>
              </button>
            </form>

            <div className="auth-divider">
              <span />
              <small>OR</small>
              <span />
            </div>

            <button
              type="button"
              className="auth-google-btn"
              onClick={() => alert("Google login will be connected here.")}
            >
              <strong>G</strong>Continue With Google
            </button>

            <p className="auth-terms">
              By continuing, you agree to our Terms of Use and Privacy Policy.
            </p>
          </>
        )}

        {/* ===== Step 2: enter OTP ===== */}
        {otpSent && (
          <>
            <div className="auth-heading">
              <h2>Verify OTP</h2>
              <p>
                We sent a 6-digit OTP to
                <br />
                <strong>{emailOrPhone}</strong>
              </p>
            </div>

            <div className="auth-otp-icon">🔐</div>

            <form className="auth-form" onSubmit={handleVerifyOtp}>
              <div className="auth-field">
                <label htmlFor="loginOtp">Enter OTP</label>
                <input
                  id="loginOtp"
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
                <span>Verify OTP</span>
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
              onClick={handleChangeEmail}
            >
              ← Change Email / Phone
            </button>
          </>
        )}

        <div className="auth-switch">
          <span>New to Helping Hands?</span>
          <button type="button" onClick={onRegister}>
            Register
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

export default LoginModal;
