import { useEffect, useLayoutEffect } from "react";
import { Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";

/* ===== Website pages ===== */
import Home from "./components/frontend/Home";
import About from "./components/frontend/About";
import Contact from "./components/frontend/Contact";
import Campaigns from "./components/frontend/Campaigns";
import Volunteer from "./components/frontend/Volunteer";
import Donate from "./components/frontend/Donate";
import Payment from "./components/frontend/Payment";
import PaymentSuccess from "./components/frontend/PaymentSuccess";
import Certificate from "./components/frontend/Certificate";
import Profile from "./components/frontend/Profile";
import RegisterModal from "./components/frontend/RegisterModal";
import NotFound from "./components/frontend/NotFound";
import Events from "./components/frontend/pages/Events";
import Gallery from "./components/frontend/pages/Gallery";
import Impact from "./components/frontend/pages/Impact";
import Faq from "./components/frontend/pages/Faq";
import Legal from "./components/frontend/pages/Legal";

/* ===== Admin panel pages ===== */
import AdminLogin from "./components/admin/AdminLogin";
import AdminLayout from "./components/admin/AdminLayout";
import Dashboard from "./components/admin/Dashboard";
import Donations from "./components/admin/Donations";
import AdminCampaigns from "./components/admin/AdminCampaigns";
import Donors from "./components/admin/Donors";
import AdminVolunteers from "./components/admin/AdminVolunteers";
import AdminEvents from "./components/admin/AdminEvents";
import Messages from "./components/admin/Messages";
import Reports from "./components/admin/Reports";
import Settings from "./components/admin/Settings";

import "./App.css";

// "/register" opens the register popup on its own page.
function RegisterPage() {
  const navigate = useNavigate();
  return <RegisterModal onClose={() => navigate("/")} onLogin={() => navigate("/")} />;
}

function App() {
  const location = useLocation();

  // Go to the top of the page every time the page changes.
  useLayoutEffect(() => {
    const scrollToTop = () => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      window.history.scrollRestoration = "manual";
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    };

    scrollToTop();
    const frame = window.requestAnimationFrame(scrollToTop);
    const timer = window.setTimeout(scrollToTop, 80);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [location.pathname]);

  // Links like <a href="#about"> scroll smoothly to that section
  // (links starting with "#/" are normal page links).
  useEffect(() => {
    const handleClick = (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;

      const href = link.getAttribute("href");
      if (href.startsWith("#/") || href === "#") return;

      event.preventDefault();
      const section = document.getElementById(href.slice(1));
      if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  useEffect(() => {
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = "auto";
    };
  }, []);

  return (
    <div className="page-transition" key={location.pathname}>
      <Routes>
        {/* ===== WEBSITE ===== */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/campaigns" element={<Campaigns />} />
        <Route path="/volunteer" element={<Volunteer />} />
        <Route path="/donation" element={<Donate />} />
        <Route path="/donate" element={<Donate />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/payment-success" element={<PaymentSuccess />} />
        <Route path="/certificate" element={<Certificate />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/events" element={<Events />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/impact" element={<Impact />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/privacy" element={<Legal kind="privacy" />} />
        <Route path="/terms" element={<Legal kind="terms" />} />

        {/* ===== ADMIN PANEL ===== */}
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="donations" element={<Donations />} />
          <Route path="campaigns" element={<AdminCampaigns />} />
          <Route path="donors" element={<Donors />} />
          <Route path="volunteers" element={<AdminVolunteers />} />
          <Route path="events" element={<AdminEvents />} />
          <Route path="messages" element={<Messages />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
        </Route>
        <Route path="/dashboard" element={<Navigate to="/admin/dashboard" replace />} />

        {/* ===== 404 ===== */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

export default App;
