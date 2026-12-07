import { useEffect, useMemo, useRef, useState } from "react";
import {
  addMessage,
  addToThread,
  getMyMessages,
  getThread,
  markThreadSeen,
  refreshMessagesFromServer,
  STORE_EVENT,
} from "../../data/storage";
import "./MyMessages.css";

const SUBJECTS = ["General", "Donation", "Certificate / Receipt", "Volunteering", "Campaign", "Other"];

const timeText = (value) =>
  value
    ? new Date(value).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })
    : "";

/* ================================
   MY MESSAGES (inside the Profile page)
   The user writes to the Helping Hands team and sees every reply here.
   Replies typed by the admin in Admin → Messages appear in the same
   conversation (and a "new" badge shows until the user opens it).
================================ */
function MyMessages({ user }) {
  const [version, setVersion] = useState(0);
  const [openId, setOpenId] = useState(null);
  const [composing, setComposing] = useState(false);
  const [draft, setDraft] = useState({ subject: SUBJECTS[0], message: "" });
  const [reply, setReply] = useState("");
  const [notice, setNotice] = useState("");
  const endRef = useRef(null);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const messages = useMemo(() => getMyMessages(), [version, user?.id]);
  const open = messages.find((m) => m.id === openId) || null;
  const unread = messages.reduce((n, m) => n + (Number(m.unreadForUser) || 0), 0);

  // Refresh when data changes, and ask the server for new replies every 15 seconds.
  useEffect(() => {
    const refresh = () => setVersion((v) => v + 1);
    window.addEventListener(STORE_EVENT, refresh);
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") refreshMessagesFromServer();
    }, 15000);
    refreshMessagesFromServer();
    return () => {
      window.removeEventListener(STORE_EVENT, refresh);
      clearInterval(timer);
    };
  }, []);

  // Opening a conversation marks the admin's replies as seen.
  useEffect(() => {
    if (open && Number(open.unreadForUser)) markThreadSeen(open.id);
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [open]);

  const send = (event) => {
    event.preventDefault();
    if (draft.message.trim().length < 5) {
      setNotice("Please write at least a few words.");
      return;
    }
    const created = addMessage({
      name: user.name,
      email: user.email || "",
      phone: user.phone || "",
      subject: draft.subject,
      message: draft.message.trim(),
    });
    setDraft({ subject: SUBJECTS[0], message: "" });
    setComposing(false);
    setNotice("Message sent. You will see our reply right here.");
    if (created) setOpenId(created.id);
  };

  const sendReply = (event) => {
    event.preventDefault();
    if (!open || !reply.trim()) return;
    addToThread(open.id, "user", reply);
    setReply("");
  };

  return (
    <div className="profile-card profile-section-card mm" id="my-messages">
      <div className="profile-section-heading">
        <div>
          <span>SUPPORT</span>
          <h2>
            My Messages {unread > 0 && <em className="mm-badge">{unread} new</em>}
          </h2>
        </div>
        <button type="button" className="mm-new" onClick={() => { setComposing(true); setOpenId(null); setNotice(""); }}>
          ✉ New message
        </button>
      </div>

      {notice && <p className="mm-notice" role="status">{notice}</p>}

      <div className="mm-layout">
        {/* ---- conversation list ---- */}
        <ul className="mm-list" aria-label="Conversations">
          {messages.length === 0 && !composing && (
            <li className="mm-empty">
              No messages yet. Ask us anything about donations, certificates or volunteering.
            </li>
          )}
          {messages.map((m) => {
            const thread = getThread(m);
            const last = thread[thread.length - 1];
            const isNew = Number(m.unreadForUser) > 0;
            return (
              <li key={m.id}>
                <button
                  type="button"
                  className={`mm-item ${m.id === openId ? "is-open" : ""} ${isNew ? "is-new" : ""}`}
                  onClick={() => { setOpenId(m.id); setComposing(false); setNotice(""); }}
                >
                  <span className="mm-item__top">
                    <strong>{m.subject || "General"}</strong>
                    <small>{timeText(m.lastAt || m.createdAt)}</small>
                  </span>
                  <span className="mm-item__last">
                    {last.from === "admin" ? "Helping Hands: " : "You: "}
                    {last.text}
                  </span>
                  <span className={`mm-chip ${last.from === "admin" ? "mm-chip--replied" : ""}`}>
                    {isNew ? "New reply" : last.from === "admin" ? "Replied" : "Waiting for reply"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* ---- open conversation / new message ---- */}
        <div className="mm-view">
          {composing ? (
            <form className="mm-compose" onSubmit={send}>
              <h3>Write to the Helping Hands team</h3>
              <label>
                <span>Topic</span>
                <select value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value })}>
                  {SUBJECTS.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Your message</span>
                <textarea
                  rows={5}
                  maxLength={1000}
                  placeholder="How can we help you?"
                  value={draft.message}
                  onChange={(e) => setDraft({ ...draft, message: e.target.value })}
                />
              </label>
              <div className="mm-actions">
                <button type="button" className="mm-ghost" onClick={() => setComposing(false)}>
                  Cancel
                </button>
                <button type="submit" className="mm-send">Send message</button>
              </div>
            </form>
          ) : open ? (
            <>
              <header className="mm-view__head">
                <strong>{open.subject || "General"}</strong>
                <small>Started {timeText(open.createdAt)}</small>
              </header>
              <div className="mm-thread">
                {getThread(open).map((line) => (
                  <div key={line.id} className={`mm-bubble ${line.from === "admin" ? "mm-bubble--admin" : "mm-bubble--me"}`}>
                    <small>{line.from === "admin" ? "Helping Hands Team" : "You"} · {timeText(line.at)}</small>
                    <p>{line.text}</p>
                  </div>
                ))}
                {getThread(open).every((l) => l.from !== "admin") && (
                  <p className="mm-wait">Our team usually replies within 24 hours. The reply will appear here.</p>
                )}
                <div ref={endRef} />
              </div>
              <form className="mm-reply" onSubmit={sendReply}>
                <textarea
                  rows={2}
                  maxLength={1000}
                  placeholder="Write a reply…"
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                />
                <button type="submit" className="mm-send" disabled={!reply.trim()}>
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="mm-placeholder">
              <span>💬</span>
              <p>Select a conversation to read the replies, or start a new message.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MyMessages;
