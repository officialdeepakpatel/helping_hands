/* =====================================================
   SMALL REUSABLE PIECES for every admin page
   (cards, badges, popups, tabs, pagination, toasts ...)
===================================================== */

import { useState, useEffect, useCallback, createContext, useContext } from "react";
import { X, Check, Inbox, ChevronLeft, ChevronRight } from "lucide-react";
import { STORE_EVENT } from "../../data/storage";
import { getInitials, formatMoney } from "../../utils/adminHelpers";

/* ================================
   TOAST MESSAGES (small pop-up notes)
   Usage:  const toast = useToast();  toast("Saved");
================================ */
const ToastContext = createContext(() => {});

export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((text, tone = "success") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((list) => [...list, { id, text, tone }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 3200);
  }, []);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div className="ad-toasts" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className={`ad-toast ad-toast--${toast.tone}`}>
            <span className="ad-toast__icon">
              {toast.tone === "error" ? <X size={14} /> : <Check size={14} />}
            </span>
            {toast.text}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/* ================================
   RE-RENDER WHEN DATA CHANGES
   Returns a number that goes up every time
   something is saved (in this tab or another tab).
================================ */
export function useStoreVersion() {
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const update = () => setVersion((v) => v + 1);
    window.addEventListener(STORE_EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(STORE_EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, []);

  return version;
}

/* ================================
   STATUS BADGE
================================ */
const BADGE_TONES = {
  Completed: "green",
  Approved: "green",
  Active: "green",
  Replied: "green",
  Upcoming: "blue",
  Pending: "amber",
  Unread: "blue",
  Draft: "gray",
  Paused: "amber",
  Refunded: "red",
  Rejected: "red",
  Cancelled: "red",
  Closed: "gray",
  Read: "gray",
};

export function Badge({ children, tone }) {
  return <span className={`ad-badge ad-badge--${tone || BADGE_TONES[children] || "gray"}`}>{children}</span>;
}

/* ================================
   AVATAR (photo or initials)
================================ */
export function Avatar({ name, src, size = 36 }) {
  if (src) {
    return <img className="ad-avatar" src={src} alt="" style={{ width: size, height: size }} />;
  }
  return (
    <span className="ad-avatar" style={{ width: size, height: size, fontSize: size * 0.36 }}>
      {getInitials(name)}
    </span>
  );
}

/* ================================
   PAGE TITLE + BUTTONS
================================ */
export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="ad-pagehead">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className="ad-pagehead__actions">{actions}</div>}
    </div>
  );
}

/* ================================
   WHITE CARD
================================ */
export function Card({ title, action, children, className = "", pad = true }) {
  return (
    <section className={`ad-card ${pad ? "" : "ad-card--flush"} ${className}`}>
      {(title || action) && (
        <header className="ad-card__head">
          {title && <h2>{title}</h2>}
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

/* ================================
   NUMBER CARD (top of dashboard)
================================ */
export function StatCard({ icon: Icon, label, value, delta, tone = "blue", hint }) {
  const isUp = typeof delta === "number" && delta >= 0;

  return (
    <div className={`ad-stat ad-stat--${tone}`}>
      <span className="ad-stat__icon">
        <Icon size={20} />
      </span>
      <div className="ad-stat__body">
        <small>{label}</small>
        <strong>{value}</strong>
        {typeof delta === "number" ? (
          <span className={`ad-delta ${isUp ? "is-up" : "is-down"}`}>
            {isUp ? "▲" : "▼"} {Math.abs(delta)}% <em>vs last 30 days</em>
          </span>
        ) : hint ? (
          <span className="ad-delta">{hint}</span>
        ) : null}
      </div>
    </div>
  );
}

/* ================================
   PROGRESS BAR
================================ */
export function ProgressBar({ value, tone }) {
  const width = Math.max(0, Math.min(100, value));
  return (
    <span className={`ad-progress ${tone ? `ad-progress--${tone}` : ""}`}>
      <span style={{ width: `${width}%` }} />
    </span>
  );
}

/* ================================
   EMPTY LIST MESSAGE
================================ */
export function EmptyState({ title = "Nothing here yet", text, action }) {
  return (
    <div className="ad-empty">
      <span>
        <Inbox size={26} />
      </span>
      <strong>{title}</strong>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}

/* ================================
   TABS
   tabs = [{ value, label, count }]
================================ */
export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="ad-tabs" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={value === tab.value}
          className={value === tab.value ? "is-active" : ""}
          onClick={() => onChange(tab.value)}
        >
          {tab.label}
          {typeof tab.count === "number" && <span>{tab.count}</span>}
        </button>
      ))}
    </div>
  );
}

/* ================================
   PAGINATION
   const { slice, pager } = usePagination(list, 10);
   ... show "slice" ... <Pager {...pager} />
================================ */
export function usePagination(list, perPage = 10) {
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(list.length / perPage));

  useEffect(() => {
    if (page > pages) setPage(1);
  }, [pages, page]);

  const start = (page - 1) * perPage;
  return {
    slice: list.slice(start, start + perPage),
    pager: {
      page,
      pages,
      onChange: setPage,
      total: list.length,
      from: list.length ? start + 1 : 0,
      to: Math.min(start + perPage, list.length),
    },
  };
}

export function Pager({ page, pages, onChange, total, from, to }) {
  if (pages <= 1) {
    return (
      <div className="ad-pager">
        <span>{total} records</span>
      </div>
    );
  }

  return (
    <div className="ad-pager">
      <span>
        Showing {from}–{to} of {total}
      </span>
      <div>
        <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
          <ChevronLeft size={16} />
        </button>
        <b>
          {page} / {pages}
        </b>
        <button type="button" disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="Next page">
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

/* ================================
   POPUPS: Modal, Drawer, ConfirmDialog
================================ */
function useEscapeKey(onEscape) {
  useEffect(() => {
    const handleKey = (event) => event.key === "Escape" && onEscape();
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onEscape]);
}

// Box in the middle of the screen.
export function Modal({ title, onClose, children, footer, wide }) {
  useEscapeKey(onClose);

  return (
    <div className="ad-overlay" onMouseDown={onClose}>
      <div
        className={`ad-modal ${wide ? "ad-modal--wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="ad-modal__head">
          <h3>{title}</h3>
          <button type="button" className="ad-iconbtn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </header>
        <div className="ad-modal__body">{children}</div>
        {footer && <footer className="ad-modal__foot">{footer}</footer>}
      </div>
    </div>
  );
}

// Panel that slides in from the right.
export function Drawer({ title, onClose, children, footer }) {
  useEscapeKey(onClose);

  return (
    <div className="ad-overlay ad-overlay--drawer" onMouseDown={onClose}>
      <aside
        className="ad-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="ad-modal__head">
          <h3>{title}</h3>
          <button type="button" className="ad-iconbtn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </header>
        <div className="ad-drawer__body">{children}</div>
        {footer && <footer className="ad-modal__foot">{footer}</footer>}
      </aside>
    </div>
  );
}

// "Are you sure?" box.
export function ConfirmDialog({ title, text, confirmLabel = "Delete", tone = "danger", onConfirm, onClose }) {
  return (
    <Modal
      title={title}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="ad-btn ad-btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className={`ad-btn ad-btn--${tone}`}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="ad-muted">{text}</p>
    </Modal>
  );
}

/* ================================
   FORM PIECES
================================ */
export function Field({ label, children, hint, full }) {
  return (
    <label className={`ad-field ${full ? "ad-field--full" : ""}`}>
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

// On/off switch.
export function Toggle({ checked, onChange, label }) {
  return (
    <label className="ad-toggle">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span className="ad-toggle__track">
        <span />
      </span>
      {label && <em>{label}</em>}
    </label>
  );
}

// List of "label: value" rows.  items = [["Email", "a@b.com"], ...]
export function DetailsList({ items }) {
  return (
    <dl className="ad-details">
      {items.filter(Boolean).map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value ?? "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ================================
   CHART TOOLTIP (used with recharts)
================================ */
export function ChartTooltip({ active, payload, label, money = true }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="ad-tip">
      <strong>{label}</strong>
      {payload.map((item) => (
        <div key={item.dataKey}>
          <i style={{ background: item.color || item.payload?.fill }} />
          <span>{item.name}</span>
          <b>{money ? formatMoney(item.value) : item.value}</b>
        </div>
      ))}
    </div>
  );
}
