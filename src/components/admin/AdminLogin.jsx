import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { HandCoins, Megaphone, Users, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { adminLogin, getAdminSession } from "../../data/adminAuth";
import "./AdminLayout.css";
import "./AdminLogin.css";

function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Already logged in? Go straight to the dashboard.
  if (getAdminSession()) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    const success = await adminLogin(email, password, remember);
    setLoading(false);

    if (!success) {
      setError("That email and password don't match an admin account.");
      return;
    }

    navigate(location.state?.from || "/admin/dashboard", { replace: true });
  };

  return (
    <div className="ad ad-login">
      {/* ===== LEFT: BRAND ===== */}
      <section className="ad-login__brand">
        <div className="ad-login__logo">
          <img src="images/logo.webp" alt="" />
          <div>
            <strong>Helping Hands</strong>
            <small>Admin Console</small>
          </div>
        </div>

        <div className="ad-login__pitch">
          <h1>Run every campaign from one calm place.</h1>
          <p>
            Track donations as they arrive, approve volunteers, answer supporters
            and keep campaigns on target.
          </p>
          <ul>
            <li>
              <span>
                <HandCoins size={18} />
              </span>
              Live donations and receipts
            </li>
            <li>
              <span>
                <Megaphone size={18} />
              </span>
              Campaigns and events that update the website
            </li>
            <li>
              <span>
                <Users size={18} />
              </span>
              Volunteer applications and donor history
            </li>
          </ul>
        </div>

        <small className="ad-login__foot">© {new Date().getFullYear()} Helping Hands · Ahmedabad</small>
      </section>

      {/* ===== RIGHT: LOGIN FORM ===== */}
      <section className="ad-login__panel">
        <form className="ad-login__card" onSubmit={handleSubmit} noValidate>
          <h2>Sign in</h2>
          <p className="ad-muted">Use your admin email and password.</p>

          <label className="ad-field">
            <span>Email</span>
            <div className="ad-inputicon">
              <Mail size={17} />
              <input
                id="ad-email"
                type="email"
                autoComplete="username"
                placeholder="admin@helpinghands.org"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
          </label>

          <label className="ad-field">
            <span>Password</span>
            <div className="ad-inputicon">
              <Lock size={17} />
              <input
                id="ad-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
              <button
                type="button"
                className="ad-inputicon__btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </label>

          <label className="ad-check">
            <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
            Keep me signed in for 7 days
          </label>

          {error && (
            <p className="ad-alert" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="ad-btn ad-btn--primary ad-btn--block ad-btn--lg" disabled={loading}>
            {loading ? "Signing in…" : "Sign in to dashboard"}
          </button>

          <Link to="/" className="ad-login__back">
            ← Back to website
          </Link>
        </form>
      </section>
    </div>
  );
}

export default AdminLogin;
