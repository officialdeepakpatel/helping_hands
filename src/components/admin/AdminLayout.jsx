import { useState, useEffect, useRef, useMemo } from "react";
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  HandCoins,
  Megaphone,
  UserRound,
  Users,
  CalendarDays,
  Mail,
  ChartColumn,
  Settings,
  ExternalLink,
  PanelLeftClose,
  Menu,
  Search,
  Bell,
  LogOut,
} from "lucide-react";
import { ToastProvider, Avatar, useStoreVersion } from "./AdminUI";
import { getAdminSession, adminLogout } from "../../data/adminAuth";
import { addSampleData, getVolunteers, getMessages, getActivity } from "../../data/storage";
import { timeAgo } from "../../utils/adminHelpers";
import "./AdminLayout.css";

/* ================================
   SIDEBAR MENU
================================ */
const menuGroups = [
  {
    group: "Overview",
    items: [{ to: "dashboard", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    group: "Fundraising",
    items: [
      { to: "donations", label: "Donations", icon: HandCoins },
      { to: "campaigns", label: "Campaigns", icon: Megaphone },
      { to: "donors", label: "Donors", icon: UserRound },
    ],
  },
  {
    group: "Community",
    items: [
      { to: "volunteers", label: "Volunteers", icon: Users, badge: "volunteers" },
      { to: "events", label: "Events", icon: CalendarDays },
      { to: "messages", label: "Messages", icon: Mail, badge: "messages" },
    ],
  },
  {
    group: "Insights",
    items: [
      { to: "reports", label: "Reports", icon: ChartColumn },
      { to: "settings", label: "Settings", icon: Settings },
    ],
  },
];

const pageTitles = {
  dashboard: "Dashboard",
  donations: "Donations",
  campaigns: "Campaigns",
  donors: "Donors",
  volunteers: "Volunteers",
  events: "Events",
  messages: "Messages",
  reports: "Reports",
  settings: "Settings",
};

/* ================================
   ADMIN LAYOUT
   Sidebar + top bar. The current admin page
   is shown inside <Outlet />.
================================ */
function AdminLayout() {
  const admin = getAdminSession();
  const location = useLocation();
  const navigate = useNavigate();
  const storeVersion = useStoreVersion();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [search, setSearch] = useState("");

  const notificationsRef = useRef(null);
  const userMenuRef = useRef(null);

  // Add demo data the first time the admin panel opens.
  useEffect(() => {
    addSampleData();
  }, []);

  // Close menus when the page changes.
  useEffect(() => {
    setMobileOpen(false);
    setShowNotifications(false);
    setShowUserMenu(false);
  }, [location.pathname]);

  // Close the pop-up menus when clicking outside them.
  useEffect(() => {
    const handleClick = (event) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Numbers shown as red badges in the menu.
  const counts = useMemo(
    () => ({
      volunteers: getVolunteers().filter((v) => v.status === "Pending").length,
      messages: getMessages().filter((m) => m.status === "Unread").length,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [storeVersion, location.pathname],
  );

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const activity = useMemo(() => getActivity().slice(0, 8), [storeVersion, showNotifications]);

  // Not logged in? Go to the login page.
  if (!admin) {
    return <Navigate to="/admin-login" replace state={{ from: location.pathname }} />;
  }

  const currentPage = location.pathname.split("/")[2] || "dashboard";

  const handleSearch = (event) => {
    event.preventDefault();
    if (search.trim()) {
      navigate(`/admin/donations?q=${encodeURIComponent(search.trim())}`);
      setSearch("");
    }
  };

  const handleLogout = () => {
    adminLogout();
    navigate("/admin-login", { replace: true });
  };

  return (
    <ToastProvider>
      <div className={`ad ad-shell ${collapsed ? "is-collapsed" : ""} ${mobileOpen ? "is-mobile-open" : ""}`}>
        {/* ===== SIDEBAR ===== */}
        <aside className="ad-side">
          <div className="ad-side__brand">
            <img src="images/logo.webp" alt="" />
            <div className="ad-side__brandtext">
              <strong>Helping Hands</strong>
              <small>Admin Console</small>
            </div>
          </div>

          <nav className="ad-nav" aria-label="Admin">
            {menuGroups.map((group) => (
              <div key={group.group} className="ad-nav__group">
                <span className="ad-nav__label">{group.group}</span>
                {group.items.map(({ to, label, icon: Icon, badge }) => (
                  <NavLink
                    key={to}
                    to={`/admin/${to}`}
                    className={({ isActive }) => `ad-nav__link ${isActive ? "is-active" : ""}`}
                    title={label}
                  >
                    <Icon size={19} />
                    <span className="ad-nav__text">{label}</span>
                    {badge && counts[badge] > 0 && <b className="ad-nav__badge">{counts[badge]}</b>}
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>

          <div className="ad-side__foot">
            <Link to="/" className="ad-nav__link" title="View website">
              <ExternalLink size={19} />
              <span className="ad-nav__text">View website</span>
            </Link>
            <button type="button" className="ad-nav__link" onClick={() => setCollapsed(!collapsed)} title="Collapse menu">
              <PanelLeftClose size={19} />
              <span className="ad-nav__text">Collapse menu</span>
            </button>
          </div>
        </aside>

        <div className="ad-scrim" onClick={() => setMobileOpen(false)} />

        <div className="ad-main">
          {/* ===== TOP BAR ===== */}
          <header className="ad-top">
            <button type="button" className="ad-iconbtn ad-top__menu" onClick={() => setMobileOpen(true)} aria-label="Open menu">
              <Menu size={20} />
            </button>

            <div className="ad-top__title">
              <small>Admin</small>
              <strong>{pageTitles[currentPage] || "Admin"}</strong>
            </div>

            <form className="ad-top__search" onSubmit={handleSearch} role="search">
              <Search size={17} />
              <input
                id="ad-global-search"
                type="search"
                placeholder="Search donor, email or transaction ID"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </form>

            <div className="ad-top__right">
              {/* Notifications */}
              <div className="ad-pop" ref={notificationsRef}>
                <button
                  type="button"
                  className="ad-iconbtn ad-bell"
                  onClick={() => setShowNotifications(!showNotifications)}
                  aria-label="Notifications"
                >
                  <Bell size={19} />
                  {counts.volunteers + counts.messages > 0 && <i>{counts.volunteers + counts.messages}</i>}
                </button>

                {showNotifications && (
                  <div className="ad-pop__panel ad-notif">
                    <header>
                      <strong>Notifications</strong>
                      <span>
                        {counts.volunteers} volunteers · {counts.messages} messages waiting
                      </span>
                    </header>
                    {activity.length === 0 ? (
                      <p className="ad-notif__empty">
                        No new activity yet. Donations, applications and messages from the website will appear here.
                      </p>
                    ) : (
                      <ul>
                        {activity.map((item) => (
                          <li key={item.id} className={`ad-notif__item ad-notif__item--${item.type}`}>
                            <span />
                            <div>
                              <p>{item.text}</p>
                              <small>{timeAgo(item.at)}</small>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                    <footer>
                      <Link to="/admin/volunteers">Review volunteers</Link>
                      <Link to="/admin/messages">Open inbox</Link>
                    </footer>
                  </div>
                )}
              </div>

              {/* User menu */}
              <div className="ad-pop" ref={userMenuRef}>
                <button type="button" className="ad-user" onClick={() => setShowUserMenu(!showUserMenu)}>
                  <Avatar name={admin.name} size={36} />
                  <span>
                    <strong>{admin.name}</strong>
                    <small>Super admin</small>
                  </span>
                </button>

                {showUserMenu && (
                  <div className="ad-pop__panel ad-usermenu">
                    <div className="ad-usermenu__head">
                      <strong>{admin.name}</strong>
                      <small>{admin.email}</small>
                    </div>
                    <Link to="/admin/settings">⚙ Account & settings</Link>
                    <Link to="/">↗ View website</Link>
                    <button type="button" onClick={handleLogout}>
                      <LogOut size={15} /> Sign out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* ===== CURRENT ADMIN PAGE ===== */}
          <main key={location.pathname} className="ad-content">
            <Outlet />
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}

export default AdminLayout;
