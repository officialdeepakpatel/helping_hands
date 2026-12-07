import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import LoginModal from "./LoginModal";
import RegisterModal from "./RegisterModal";
import { countMyUnreadReplies, getCurrentUser, logoutUser, refreshMessagesFromServer, STORE_EVENT, USER_EVENT } from "../../data/storage";
import "./Header.css";

// Other pages (for example Profile) can open the login popup with:
//   window.dispatchEvent(new Event("hh-open-login"))
export const OPEN_LOGIN_EVENT = "hh-open-login";

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [user, setUser] = useState(getCurrentUser);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [unreadReplies, setUnreadReplies] = useState(countMyUnreadReplies);
  const userMenuRef = useRef(null);
  const navigate = useNavigate();

  // Update the header when someone logs in or out,
  // and open the login popup when another page asks for it.
  useEffect(() => {
    const refreshUser = () => {
      setUser(getCurrentUser());
      setUnreadReplies(countMyUnreadReplies());
    };
    const askLogin = () => {
      setShowRegister(false);
      setShowLogin(true);
    };
    window.addEventListener(USER_EVENT, refreshUser);
    window.addEventListener(STORE_EVENT, refreshUser); // new admin replies
    window.addEventListener(OPEN_LOGIN_EVENT, askLogin);
    return () => {
      window.removeEventListener(USER_EVENT, refreshUser);
      window.removeEventListener(STORE_EVENT, refreshUser);
      window.removeEventListener(OPEN_LOGIN_EVENT, askLogin);
    };
  }, []);

  // While a user is logged in, check the server for new admin replies every 20 seconds
  // (so the red badge appears on any page, not only on the profile page).
  useEffect(() => {
    if (!user) return undefined;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") refreshMessagesFromServer();
    }, 20000);
    return () => clearInterval(timer);
  }, [user]);

  // Close the profile menu when clicking somewhere else.
  useEffect(() => {
    if (!userMenuOpen) return undefined;
    const handleClick = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [userMenuOpen]);

  const handleLoginSuccess = () => {
    setShowLogin(false);
    navigate("/profile");
  };

  const handleLogout = () => {
    setUserMenuOpen(false);
    closeMenu();
    if (window.confirm("Are you sure you want to logout?")) {
      logoutUser();
      navigate("/");
    }
  };

  const firstName = user?.name ? user.name.split(" ")[0] : "";

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const openLogin = () => {
    closeMenu();
    setShowRegister(false);
    setShowLogin(true);
  };

  const openRegister = () => {
    closeMenu();
    setShowLogin(false);
    setShowRegister(true);
  };

  // Stop the page from scrolling while a popup is open,
  // and close popups with the Escape key.
  useEffect(() => {
    if (showLogin || showRegister) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setShowLogin(false);
        setShowRegister(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [showLogin, showRegister]);

  return (
    <>
      <header className="site-header">
        <div className="container nav-wrap">
          <Link className="logo" to="/" onClick={closeMenu}>
            <img
              src="images/logo.webp"
              alt="Helping Hands Logo"
              className="logo-image"
            />
            <span className="logo-text">
              <strong>
                Helping<span>Hands</span>
              </strong>
              <small>Donate • Support • Create Change</small>
            </span>
          </Link>

          <button
            className="menu-toggle"
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? "✕" : "☰"}
          </button>

          <nav className={`main-nav ${menuOpen ? "show" : ""}`}>
            <Link to="/" onClick={closeMenu}>
              Home
            </Link>
            <Link to="/about" onClick={closeMenu}>
              About Us
            </Link>
            <Link to="/campaigns" onClick={closeMenu}>
              Campaigns
            </Link>
            <Link to="/events" onClick={closeMenu}>
              Events
            </Link>
            <Link to="/volunteer" onClick={closeMenu}>
              Volunteer
            </Link>
            <Link to="/contact" onClick={closeMenu}>
              Contact Us
            </Link>
            {user ? (
              // Logged in: profile button with a small menu
              <div className="nav-user" ref={userMenuRef}>
                <button
                  type="button"
                  className="nav-user-btn"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  aria-expanded={userMenuOpen}
                >
                  {user.photo ? (
                    <img src={user.photo} alt="" className="nav-user-avatar" />
                  ) : (
                    <span className="nav-user-avatar">{firstName.charAt(0).toUpperCase()}</span>
                  )}
                  <span className="nav-user-name">{firstName}</span>
                  {unreadReplies > 0 && (
                    <span className="nav-user-dot" title={`${unreadReplies} new reply`}>
                      {unreadReplies}
                    </span>
                  )}
                  <span className="nav-user-arrow">▾</span>
                </button>

                {userMenuOpen && (
                  <div className="nav-user-menu">
                    <div className="nav-user-menu-head">
                      <strong>{user.name}</strong>
                      <small>{user.email}</small>
                    </div>
                    <Link to="/profile" onClick={() => { setUserMenuOpen(false); closeMenu(); }}>
                      👤 My Profile
                    </Link>
                    <Link to="/profile#my-donations" onClick={() => { setUserMenuOpen(false); closeMenu(); }}>
                      🎓 My Donations & Certificates
                    </Link>
                    <Link to="/profile#my-messages" onClick={() => { setUserMenuOpen(false); closeMenu(); }}>
                      💬 My Messages
                      {unreadReplies > 0 && <em className="nav-user-count">{unreadReplies} new</em>}
                    </Link>
                    <Link to="/donate" onClick={() => { setUserMenuOpen(false); closeMenu(); }}>
                      ❤️ Donate Now
                    </Link>
                    <button type="button" onClick={handleLogout}>
                      🚪 Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button type="button" className="nav-donate" onClick={openLogin}>
                Login
              </button>
            )}
          </nav>
        </div>
      </header>

      {showLogin &&
        createPortal(
          <LoginModal
            onClose={() => setShowLogin(false)}
            onLoginSuccess={handleLoginSuccess}
            onRegister={openRegister}
          />,
          document.body,
        )}

      {showRegister &&
        createPortal(
          <RegisterModal
            onClose={() => setShowRegister(false)}
            onLogin={openLogin}
          />,
          document.body,
        )}
    </>
  );
}

export default Header;
