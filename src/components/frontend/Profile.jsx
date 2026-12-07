import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Header, { OPEN_LOGIN_EVENT } from "./Header";
import Footer from "./Footer";
import {
  getCurrentUser,
  getMyDonations,
  logoutUser,
  updateCurrentUser,
  STORE_EVENT,
  USER_EVENT,
} from "../../data/storage";
import MyMessages from "./MyMessages";
import "./Profile.css";

// Icon shown next to each donation
const CAUSE_ICONS = {
  Education: "📚",
  Food: "🍱",
  Healthcare: "🏥",
  Shelter: "🏠",
};

const formatRupees = (amount) => `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })
    : "";

/* ================================
   PROFILE PAGE
   Shows the logged-in user, their real donations (from the database)
   and a certificate for every completed donation.
================================ */
function Profile() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(getCurrentUser);
  const [donations, setDonations] = useState(getMyDonations);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", city: "" });

  // Refresh when the user logs in/out or new data arrives from the backend.
  useEffect(() => {
    const refresh = () => {
      setUser(getCurrentUser());
      setDonations(getMyDonations());
    };
    window.addEventListener(USER_EVENT, refresh);
    window.addEventListener(STORE_EVENT, refresh);
    return () => {
      window.removeEventListener(USER_EVENT, refresh);
      window.removeEventListener(STORE_EVENT, refresh);
    };
  }, []);

  // "My Donations & Certificates" link in the header scrolls to the list.
  useEffect(() => {
    if (location.hash === "#my-donations" || location.hash === "#my-messages") {
      setTimeout(() => {
        document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
      }, 150);
    }
  }, [location.hash]);

  /* ---------- Not logged in ---------- */
  if (!user) {
    return (
      <>
        <Header />
        <main className="profile-page">
          <section className="profile-hero">
            <div className="profile-container">
              <div className="profile-hero-content">
                <div>
                  <span className="profile-eyebrow">MY ACCOUNT</span>
                  <h1>
                    Please<span> Login</span>
                  </h1>
                  <p>Login to see your profile, your donations and your certificates.</p>
                </div>
              </div>
            </div>
          </section>
          <section className="profile-content">
            <div className="profile-container">
              <div className="profile-card profile-section-card profile-empty">
                <h2>You are not logged in</h2>
                <p>Use the email or mobile number you registered with. The OTP for testing is 123456.</p>
                <button
                  type="button"
                  className="profile-edit-btn profile-empty-btn"
                  onClick={() => window.dispatchEvent(new Event(OPEN_LOGIN_EVENT))}
                >
                  🔐 Login / Register
                </button>
              </div>
            </div>
          </section>
        </main>
        <Footer />
      </>
    );
  }

  /* ---------- Numbers for the stat cards ---------- */
  const completed = donations.filter((donation) => donation.status !== "Refunded");
  const totalDonated = completed.reduce((total, donation) => total + Number(donation.amount || 0), 0);
  const causesSupported = new Set(completed.map((donation) => donation.cause)).size;

  /* ---------- Actions ---------- */
  const openEdit = () => {
    setForm({
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      city: user.city || "",
    });
    setEditing(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  // Saves the new details in the database (users collection).
  const handleSave = (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      alert("Please enter your name.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      alert("Please enter a valid email.");
      return;
    }
    if (!/^[0-9]{10}$/.test(form.phone.trim())) {
      alert("Please enter a 10-digit mobile number.");
      return;
    }

    updateCurrentUser({
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      city: form.city.trim(),
    });
    setEditing(false);
    alert("Profile updated successfully!");
  };

  // Turns the chosen image into text (data URL) and saves it with the user.
  const handlePhotoChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      alert("Please choose a photo smaller than 2 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => updateCurrentUser({ photo: reader.result });
    reader.readAsDataURL(file);
  };

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      logoutUser();
      alert("You have been logged out.");
      navigate("/");
    }
  };

  // Opens the certificate page for one donation.
  const openCertificate = (donation) => {
    navigate("/certificate", { state: { donation } });
  };

  return (
    <>
      <Header />

      <main className="profile-page">
        {/* ===== HERO ===== */}
        <section className="profile-hero">
          <div className="profile-container">
            <div className="profile-hero-content">
              <div>
                <span className="profile-eyebrow">MY ACCOUNT</span>
                <h1>
                  Welcome,<span> {(user.name || "Friend").split(" ")[0]}</span>
                </h1>
                <p>Manage your Helping Hands account, donations and activities.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="profile-content">
          <div className="profile-container">
            <div className="profile-layout">
              {/* ===== LEFT CARD ===== */}
              <aside className="profile-card profile-sidebar">
                <div className="profile-photo-wrapper">
                  {user.photo ? (
                    <img src={user.photo} alt="Profile" className="profile-photo" />
                  ) : (
                    <div className="profile-photo-placeholder">
                      {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                    </div>
                  )}
                  <label htmlFor="profilePhoto" className="profile-camera" title="Change profile photo">
                    📷
                  </label>
                  <input id="profilePhoto" type="file" accept="image/*" onChange={handlePhotoChange} hidden />
                </div>

                <h2 className="profile-name">{user.name}</h2>
                <p className="profile-role">
                  Helping Hands Member{user.createdAt ? ` since ${formatDate(user.createdAt)}` : ""}
                </p>
                <div className="profile-divider" />

                <div className="profile-contact">
                  <div className="profile-contact-item">
                    <span>✉</span>
                    <div>
                      <small>Email</small>
                      <strong>{user.email || "-"}</strong>
                    </div>
                  </div>
                  <div className="profile-contact-item">
                    <span>☎</span>
                    <div>
                      <small>Mobile</small>
                      <strong>{user.phone ? `+91 ${user.phone}` : "-"}</strong>
                    </div>
                  </div>
                  <div className="profile-contact-item">
                    <span>📍</span>
                    <div>
                      <small>Location</small>
                      <strong>{user.city || "Not added yet"}</strong>
                    </div>
                  </div>
                </div>

                <button type="button" className="profile-edit-btn" onClick={openEdit}>
                  ✏️ Edit Profile
                </button>
                <button type="button" className="profile-logout-btn" onClick={handleLogout}>
                  🚪 Logout
                </button>
              </aside>

              {/* ===== RIGHT SIDE ===== */}
              <div className="profile-main">
                <div className="profile-stat-grid">
                  <div className="profile-stat-card">
                    <div className="profile-stat-icon">₹</div>
                    <div>
                      <strong>{formatRupees(totalDonated)}</strong>
                      <span>Total Donated</span>
                    </div>
                  </div>
                  <div className="profile-stat-card">
                    <div className="profile-stat-icon">❤️</div>
                    <div>
                      <strong>{completed.length}</strong>
                      <span>Donations</span>
                    </div>
                  </div>
                  <div className="profile-stat-card">
                    <div className="profile-stat-icon">🎯</div>
                    <div>
                      <strong>{causesSupported}</strong>
                      <span>Causes Supported</span>
                    </div>
                  </div>
                </div>

                <div className="profile-card profile-section-card" id="my-donations">
                  <div className="profile-section-heading">
                    <div>
                      <span>YOUR CONTRIBUTION</span>
                      <h2>My Donations & Certificates</h2>
                    </div>
                    <Link to="/donate" className="profile-view-link">
                      Donate Again →
                    </Link>
                  </div>

                  {donations.length === 0 ? (
                    <div className="profile-no-donations">
                      <p>You have not donated yet. Your donations and certificates will appear here.</p>
                      <Link to="/donate" className="profile-edit-btn profile-empty-btn">
                        ❤️ Make your first donation
                      </Link>
                    </div>
                  ) : (
                    <div className="donation-list">
                      {donations.map((donation) => (
                        <div key={donation.id || donation.transactionId} className="donation-item">
                          <div className="donation-icon">{CAUSE_ICONS[donation.cause] || "❤️"}</div>
                          <div className="donation-details">
                            <h3>{donation.cause} Support</h3>
                            <p>
                              {formatDate(donation.paymentDate)} · {donation.paymentMethod || "Online"} ·{" "}
                              {donation.transactionId || donation.id}
                            </p>
                          </div>
                          <div className="donation-right">
                            <strong className="donation-amount">{formatRupees(donation.amount)}</strong>
                            {donation.status === "Refunded" ? (
                              <span className="donation-status">Refunded</span>
                            ) : (
                              <button
                                type="button"
                                className="donation-cert-btn"
                                onClick={() => openCertificate(donation)}
                              >
                                🎓 Certificate
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <MyMessages user={user} />
              </div>
            </div>
          </div>
        </section>

        {/* ===== EDIT PROFILE POPUP ===== */}
        {editing && (
          <div className="profile-edit-overlay" onClick={() => setEditing(false)}>
            <div className="profile-edit-modal" onClick={(event) => event.stopPropagation()}>
              <button type="button" className="profile-edit-close" onClick={() => setEditing(false)}>
                ×
              </button>
              <div className="profile-edit-heading">
                <span>ACCOUNT SETTINGS</span>
                <h2>Edit Profile</h2>
                <p>Update your personal information.</p>
              </div>
              <form onSubmit={handleSave}>
                <div className="profile-form-field">
                  <label htmlFor="profileName">Full Name</label>
                  <input
                    id="profileName"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                  />
                </div>
                <div className="profile-form-field">
                  <label htmlFor="profileEmail">Email Address</label>
                  <input
                    id="profileEmail"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    required
                  />
                </div>
                <div className="profile-form-field">
                  <label htmlFor="profilePhone">Mobile Number</label>
                  <input
                    id="profilePhone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Enter your mobile number"
                    required
                  />
                </div>
                <div className="profile-form-field">
                  <label htmlFor="profileLocation">City</label>
                  <input
                    id="profileLocation"
                    name="city"
                    type="text"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="Enter your city"
                  />
                </div>
                <div className="profile-edit-actions">
                  <button type="button" className="profile-cancel-btn" onClick={() => setEditing(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="profile-save-btn">
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}

export default Profile;
