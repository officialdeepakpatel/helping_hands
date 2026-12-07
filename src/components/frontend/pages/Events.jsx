import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../Header";
import Footer from "../Footer";
import PageHero from "./PageHero";
import { getCurrentUser, getEvents, saveEvents, logActivity, makeId, STORE_EVENT } from "../../../data/storage";
import "./Pages.css";

const todayText = () => new Date().toISOString().slice(0, 10);
const dayParts = (date) => {
  const d = new Date(`${date}T00:00:00`);
  return {
    day: d.toLocaleDateString("en-IN", { day: "2-digit" }),
    month: d.toLocaleDateString("en-IN", { month: "short" }),
    weekday: d.toLocaleDateString("en-IN", { weekday: "long" }),
  };
};

/* ================================
   EVENTS PAGE
   Shows the events the admin adds in Admin → Events.
   Visitors can join an upcoming event (saved on the event).
================================ */
function Events() {
  const [version, setVersion] = useState(0);
  const [joining, setJoining] = useState(null);
  const [done, setDone] = useState("");
  const user = getCurrentUser();
  const [form, setForm] = useState({ name: user?.name || "", phone: user?.phone || "", email: user?.email || "" });
  const [error, setError] = useState("");

  useEffect(() => {
    const refresh = () => setVersion((v) => v + 1);
    window.addEventListener(STORE_EVENT, refresh);
    return () => window.removeEventListener(STORE_EVENT, refresh);
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const events = useMemo(() => getEvents().filter((e) => e.status !== "Cancelled" && e.published !== false), [version]);
  const today = todayText();
  const upcoming = events.filter((e) => e.date >= today && e.status !== "Completed").sort((a, b) => a.date.localeCompare(b.date));
  const past = events.filter((e) => e.date < today || e.status === "Completed").sort((a, b) => b.date.localeCompare(a.date));

  const join = (event) => {
    event.preventDefault();
    if (form.name.trim().length < 2) return setError("Please enter your name.");
    if (!/^[6-9][0-9]{9}$/.test(form.phone.trim())) return setError("Please enter a valid 10-digit mobile number.");
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email.trim())) return setError("Please enter a valid email or leave it empty.");
    const list = getEvents();
    const target = list.find((e) => e.id === joining.id);
    const attendees = Array.isArray(target?.attendees) ? target.attendees : [];
    if (attendees.some((a) => a.phone === form.phone.trim())) return setError("This mobile number has already joined this event.");
    saveEvents(
      list.map((e) =>
        e.id === joining.id
          ? {
              ...e,
              registered: (Number(e.registered) || 0) + 1,
              attendees: [...attendees, { id: makeId("at"), name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim(), userId: user?.id || "", at: new Date().toISOString() }],
            }
          : e,
      ),
    );
    logActivity(`${form.name.trim()} joined the event “${joining.title}”`, "volunteer");
    setDone(joining.title);
    setJoining(null);
    setError("");
  };

  return (
    <>
      <Header />
      <main className="xp">
        <PageHero
          eyebrow="JOIN US ON THE GROUND"
          title="Upcoming"
          highlight="Events"
          text="Food drives, health camps, plantation drives and more. Pick an event, join in one minute, and help us make a real difference near you."
          image="images/voluteer3.webp"
          crumbs="Events"
        />

        <section className="xp-container xp-section">
          {done && (
            <p className="xp-success" role="status">
              ✓ You have joined “{done}”. Our team will call you with the details a day before.
            </p>
          )}
          <div className="xp-head">
            <div>
              <span className="xp-eyebrow xp-eyebrow--dark">WHAT'S NEXT</span>
              <h2>Events you can join</h2>
            </div>
            <Link to="/volunteer" className="xp-link">Become a regular volunteer →</Link>
          </div>

          {upcoming.length === 0 ? (
            <div className="xp-empty">
              <span>📅</span>
              <h3>New events are being planned</h3>
              <p>Check back soon, or register as a volunteer and we will tell you first.</p>
              <Link to="/volunteer" className="xp-btn">Register as a volunteer</Link>
            </div>
          ) : (
            <div className="xp-events">
              {upcoming.map((e, index) => {
                const parts = dayParts(e.date);
                const needed = Number(e.volunteersNeeded) || 0;
                const joined = Number(e.registered) || 0;
                const full = needed > 0 && joined >= needed;
                return (
                  <article key={e.id} className="xp-event" style={{ animationDelay: `${index * 70}ms` }}>
                    {e.image && <img className="xp-event__img" src={e.image} alt="" loading="lazy" />}
                    <div className="xp-event__date">
                      <strong>{parts.day}</strong>
                      <span>{parts.month}</span>
                    </div>
                    <div className="xp-event__body">
                      {e.type && <span className="xp-tag">{e.type}</span>}
                      <h3>{e.title}</h3>
                      <p className="xp-event__meta">
                        <span>🗓 {parts.weekday}</span>
                        {e.time && <span>⏰ {e.time}</span>}
                        {e.place && <span>📍 {e.place}</span>}
                        {e.contactName && <span>👤 Lead: {e.contactName}</span>}
                      </p>
                      {e.description && <p>{e.description}</p>}
                      {needed > 0 && (
                        <div className="xp-meter">
                          <div>
                            <span>{joined} joined</span>
                            <span>{Math.max(needed - joined, 0)} spots left</span>
                          </div>
                          <i>
                            <b style={{ width: `${Math.min(100, (joined / needed) * 100)}%` }} />
                          </i>
                        </div>
                      )}
                    </div>
                    <button type="button" className="xp-btn" disabled={full} onClick={() => { setJoining(e); setDone(""); setError(""); }}>
                      {full ? "Full" : "Join event"}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="xp-band">
          <div className="xp-container xp-steps">
            {[
              ["1", "Pick an event", "Choose a drive or camp near you."],
              ["2", "Join in a minute", "Just your name and mobile number."],
              ["3", "Get a call", "We share the place, time and what to bring."],
              ["4", "Make a difference", "Spend a few hours, change many lives."],
            ].map(([n, t, d]) => (
              <div key={n} className="xp-step">
                <span>{n}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </section>

        {past.length > 0 && (
          <section className="xp-container xp-section">
            <div className="xp-head">
              <div>
                <span className="xp-eyebrow xp-eyebrow--dark">THANK YOU</span>
                <h2>Past events</h2>
              </div>
            </div>
            <div className="xp-past">
              {past.slice(0, 6).map((e) => (
                <div key={e.id} className="xp-past__item">
                  <strong>{e.title}</strong>
                  <span>
                    {new Date(`${e.date}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}
                    {e.place ? ` · ${e.place}` : ""}
                  </span>
                  <small>{Number(e.registered) || 0} volunteers took part</small>
                </div>
              ))}
            </div>
          </section>
        )}

        {joining && (
          <div className="xp-modal" role="dialog" aria-modal="true" aria-label={`Join ${joining.title}`} onClick={() => setJoining(null)}>
            <form className="xp-modal__box" onClick={(e) => e.stopPropagation()} onSubmit={join} noValidate>
              <button type="button" className="xp-modal__close" aria-label="Close" onClick={() => setJoining(null)}>×</button>
              <span className="xp-eyebrow xp-eyebrow--dark">JOIN EVENT</span>
              <h2>{joining.title}</h2>
              <p className="xp-muted">{dayParts(joining.date).weekday}, {joining.date} · {joining.place}</p>
              <label className="xp-field"><span>Full name *</span><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" /></label>
              <label className="xp-field"><span>Mobile number *</span><input inputMode="numeric" maxLength={10} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "") })} placeholder="10-digit mobile" /></label>
              <label className="xp-field"><span>Email (optional)</span><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label>
              {error && <p className="xp-error" role="alert">{error}</p>}
              <button type="submit" className="xp-btn xp-btn--wide">Confirm & join</button>
            </form>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}

export default Events;
