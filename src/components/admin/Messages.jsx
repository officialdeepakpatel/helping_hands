import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, Mail, MailOpen, Archive, Trash2, Reply, Inbox } from "lucide-react";
import { PageHeader, Badge, Avatar, EmptyState, Tabs, ConfirmDialog, useToast, useStoreVersion } from "./AdminUI";
import { addToThread, getMessages, getThread, refreshMessagesFromServer, saveMessages } from "../../data/storage";
import { formatDate, timeAgo, sendEmail } from "../../utils/adminHelpers";
import "./Messages.css";

function Messages() {
  const storeVersion = useStoreVersion();
  const toast = useToast();
  const [searchParams] = useSearchParams();

  const [tab, setTab] = useState("inbox");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState(searchParams.get("id"));
  const [reply, setReply] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [alsoEmail, setAlsoEmail] = useState(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const messages = useMemo(() => getMessages(), [storeVersion]);

  const visible = messages
    .filter((m) => {
      if (tab === "inbox") return m.status !== "Archived";
      if (tab === "unread") return m.status === "Unread";
      return m.status === "Archived";
    })
    .filter((m) => {
      const text = search.trim().toLowerCase();
      return !text || [m.name, m.email, m.subject, m.message].some((v) => String(v || "").toLowerCase().includes(text));
    })
    .sort((a, b) => new Date(b.lastAt || b.createdAt) - new Date(a.lastAt || a.createdAt));

  const openMessage = messages.find((m) => m.id === openId) || null;

  const updateMessage = (message, changes) =>
    saveMessages(getMessages().map((m) => (m.id === message.id ? { ...m, ...changes } : m)));

  // Check the server for new messages / user replies every 10 seconds.
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") refreshMessagesFromServer();
    }, 10000);
    refreshMessagesFromServer(); // and once right away when the page opens
    return () => clearInterval(timer);
  }, []);

  // Opening an unread message marks it as read.
  useEffect(() => {
    if (openMessage && openMessage.status === "Unread") {
      updateMessage(openMessage, { status: "Read" });
    }
    setReply("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId]);

  // The reply is saved in the conversation: the user sees it in Profile → My Messages
  // (and gets a "new reply" badge). Optionally it also opens the email app.
  const sendReply = () => {
    if (!openMessage || !reply.trim()) return;

    addToThread(openMessage.id, "admin", reply);

    if (alsoEmail && openMessage.email) {
      const quoted = String(openMessage.message || "").replace(/\n/g, "\n> ");
      const body = `${reply.trim()}\n\n— Helping Hands Team\n\n> ${quoted}`;
      sendEmail(openMessage.email, `Re: ${openMessage.subject || "Your message"}`, body);
    }
    setReply("");
    toast(
      openMessage.userId || openMessage.email
        ? "Reply sent. The user sees it in Profile → My Messages."
        : "Reply saved.",
    );
  };

  const countWhere = (test) => messages.filter(test).length;

  return (
    <div className="ad-page">
      <PageHeader title="Messages" subtitle="Messages from the website forms and from logged-in users (Profile → My Messages). Your replies appear in the user's profile." />

      <div className="ad-inbox">
        {/* ===== MESSAGE LIST ===== */}
        <aside className="ad-inbox__list">
          <div className="ad-inbox__tools">
            <Tabs
              value={tab}
              onChange={setTab}
              tabs={[
                { value: "inbox", label: "Inbox", count: countWhere((m) => m.status !== "Archived") },
                { value: "unread", label: "Unread", count: countWhere((m) => m.status === "Unread") },
                { value: "archived", label: "Archived", count: countWhere((m) => m.status === "Archived") },
              ]}
            />
            <label className="ad-search ad-search--sm">
              <Search size={16} />
              <input
                id="ad-msg-search"
                type="search"
                placeholder="Search messages"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
          </div>

          {visible.length === 0 ? (
            <EmptyState title="No messages" text="When someone uses a contact form on the website, it lands here." />
          ) : (
            <ul>
              {visible.map((message) => (
                <li key={message.id}>
                  <button
                    type="button"
                    className={`ad-msg ${message.id === openId ? "is-active" : ""} ${
                      message.status === "Unread" ? "is-unread" : ""
                    }`}
                    onClick={() => setOpenId(message.id)}
                  >
                    <Avatar name={message.name} size={38} />
                    <div className="ad-msg__body">
                      <div className="ad-msg__top">
                        <strong>{message.name}</strong>
                        <small>{timeAgo(message.lastAt || message.createdAt)}</small>
                      </div>
                      <span className="ad-msg__subject">{message.subject || "General"}</span>
                      <p>
                        {(() => {
                          const thread = getThread(message);
                          const last = thread[thread.length - 1];
                          return `${last.from === "admin" ? "You: " : ""}${last.text}`;
                        })()}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        {/* ===== OPEN MESSAGE ===== */}
        <section className="ad-inbox__view">
          {openMessage ? (
            <>
              <header className="ad-inbox__head">
                <div className="ad-person">
                  <Avatar name={openMessage.name} size={44} />
                  <div>
                    <strong>{openMessage.name}</strong>
                    <small>{openMessage.email}</small>
                  </div>
                </div>
                <div className="ad-inbox__actions">
                  <Badge>{openMessage.status}</Badge>
                  <button
                    type="button"
                    className="ad-iconbtn"
                    title="Mark as unread"
                    aria-label="Mark as unread"
                    onClick={() => {
                      updateMessage(openMessage, { status: "Unread" });
                      setOpenId(null);
                      toast("Marked as unread");
                    }}
                  >
                    <Mail size={17} />
                  </button>
                  <button
                    type="button"
                    className="ad-iconbtn"
                    title={openMessage.status === "Archived" ? "Move to inbox" : "Archive"}
                    aria-label="Archive"
                    onClick={() => {
                      updateMessage(openMessage, { status: openMessage.status === "Archived" ? "Read" : "Archived" });
                      setOpenId(null);
                      toast(openMessage.status === "Archived" ? "Moved to inbox" : "Archived");
                    }}
                  >
                    {openMessage.status === "Archived" ? <MailOpen size={17} /> : <Archive size={17} />}
                  </button>
                  <button
                    type="button"
                    className="ad-iconbtn ad-iconbtn--no"
                    title="Delete"
                    aria-label="Delete"
                    onClick={() => setDeleteTarget(openMessage)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </header>

              <div className="ad-inbox__content">
                <h2>{openMessage.subject || "General enquiry"}</h2>
                <small className="ad-muted">{formatDate(openMessage.createdAt, true)}</small>
                {!openMessage.userId && (
                  <p className="ad-inbox__guest">
                    Sent by a visitor who was not logged in. They see your reply in My Messages if they
                    log in with {openMessage.email || "the same email"}; tick “Also send by email” to reach them now.
                  </p>
                )}
                <div className="ad-thread">
                  {getThread(openMessage).map((line) => (
                    <div key={line.id} className={`ad-thread__line ad-thread__line--${line.from}`}>
                      <small>
                        {line.from === "admin" ? "You (Helping Hands)" : openMessage.name} · {formatDate(line.at, true)}
                      </small>
                      <p>{line.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              <footer className="ad-inbox__composer">
                <textarea
                  id="ad-msg-reply"
                  rows={3}
                  placeholder={`Write a reply to ${openMessage.name.split(" ")[0]}…`}
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                />
                <div>
                  <label className="ad-inbox__email">
                    <input type="checkbox" checked={alsoEmail} onChange={(event) => setAlsoEmail(event.target.checked)} />
                    Also send by email (opens your email app)
                  </label>
                  <button type="button" className="ad-btn ad-btn--primary" disabled={!reply.trim()} onClick={sendReply}>
                    <Reply size={15} /> Send reply
                  </button>
                </div>
              </footer>
            </>
          ) : (
            <div className="ad-inbox__placeholder">
              <span>
                <Inbox size={30} />
              </span>
              <strong>Select a message</strong>
              <p>Choose a conversation on the left to read and reply.</p>
            </div>
          )}
        </section>
      </div>

      {/* ===== DELETE CONFIRM ===== */}
      {deleteTarget && (
        <ConfirmDialog
          title="Delete this message?"
          text={`The message from ${deleteTarget.name} will be removed permanently.`}
          onConfirm={() => {
            saveMessages(getMessages().filter((m) => m.id !== deleteTarget.id));
            setOpenId(null);
            toast("Message deleted");
          }}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}

export default Messages;
