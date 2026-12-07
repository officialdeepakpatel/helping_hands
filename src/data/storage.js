/* =====================================================
   STORAGE (the website's "database" in the browser)

   Every page reads and writes data through the functions
   in this file. Data is kept in localStorage, and is also
   sent to the backend (MongoDB) when it is running.
===================================================== */

import * as api from "../services/api";
import {
  DEFAULT_CAMPAIGNS,
  DEFAULT_EVENTS,
  DEFAULT_SETTINGS,
  makeSampleDonations,
  makeSampleVolunteers,
  makeSampleMessages,
  makeSampleUsers,
} from "./sampleData";

/* ---------- localStorage keys ---------- */
export const STORAGE_KEYS = {
  campaigns: "hh_campaigns",
  events: "hh_events",
  donations: "helpingHandsDonations",
  volunteers: "helpingHandsVolunteers",
  users: "helpingHandsUsers",
  messages: "helpingHandsMessages",
  settings: "hh_settings",
  activity: "hh_activity",
  seeded: "hh_seeded_v1",
};

// Which backend collection each key belongs to.
const SERVER_COLLECTIONS = {
  [STORAGE_KEYS.campaigns]: "campaigns",
  [STORAGE_KEYS.events]: "events",
  [STORAGE_KEYS.donations]: "donations",
  [STORAGE_KEYS.volunteers]: "volunteers",
  [STORAGE_KEYS.users]: "users",
  [STORAGE_KEYS.messages]: "messages",
  [STORAGE_KEYS.activity]: "activity",
};

// Name of the browser event fired whenever data changes.
// Admin pages listen to it to refresh themselves.
export const STORE_EVENT = "hh-store";

/* ---------- Basic read / write ---------- */
// Copy kept in memory, so the website still works for this visit
// even when the browser blocks or fills up localStorage.
const memoryStore = new Map();

export function readData(key, fallback) {
  if (memoryStore.has(key)) return memoryStore.get(key);
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

// Returns true when the change was stored in the browser,
// false when only the in-memory copy (and the server) could take it.
export function saveData(key, value, { sync = true } = {}) {
  const oldValue = readData(key, null); // what the browser had before this save
  let stored = true;

  try {
    localStorage.setItem(key, JSON.stringify(value));
    memoryStore.delete(key);
  } catch {
    // Storage is full or blocked: keep the change in memory for this visit.
    memoryStore.set(key, value);
    stored = false;
  }
  window.dispatchEvent(new CustomEvent(STORE_EVENT, { detail: key }));

  if (sync) {
    sendToServer(key, oldValue, value);
  }
  return stored;
}

// Creates a short unique id, e.g. makeId("v") -> "vlx3k9ab12"
export function makeId(prefix = "") {
  return `${prefix}${Date.now().toString(36)}${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

/* ---------- Backend sync ---------- */
// Compares the old list with the new list and sends ONLY the changes:
//   new record      -> POST   /api/<collection>
//   changed record  -> PUT    /api/<collection>/<id>
//   removed record  -> DELETE /api/<collection>/<id>
// (Sending the whole list would delete records that another browser added.)
function sendToServer(key, oldValue, newValue) {
  if (key === STORAGE_KEYS.settings) {
    api.saveSettings(newValue).catch(() => {});
    return;
  }

  const collection = SERVER_COLLECTIONS[key];
  if (!collection || !Array.isArray(newValue)) return;

  const oldList = Array.isArray(oldValue) ? oldValue : [];
  const oldById = new Map(oldList.map((item) => [String(item.id), item]));
  const newIds = new Set();

  newValue.forEach((item) => {
    const id = String(item.id);
    newIds.add(id);
    const before = oldById.get(id);

    if (!before) {
      // Donations are created only by the server after a verified payment.
      if (collection === "donations") return;
      api.createOne(collection, item).catch(() => {});
    } else if (JSON.stringify(before) !== JSON.stringify(item)) {
      // For donations the server accepts only "mark as refunded".
      if (collection === "donations" && !(item.status === "Refunded" && before.status !== "Refunded")) return;
      api.updateOne(collection, id, item).catch(() => {});
    }
  });

  oldList.forEach((item) => {
    if (collection === "donations" && !item.sample) return; // real donations are never deleted from the browser
    if (!newIds.has(String(item.id))) {
      api.deleteOne(collection, item.id).catch(() => {});
    }
  });
}

// Lists that start with default data. If the database is empty,
// these defaults are uploaded so MongoDB has them too.
const DEFAULT_LISTS = {
  [STORAGE_KEYS.campaigns]: DEFAULT_CAMPAIGNS,
  [STORAGE_KEYS.events]: DEFAULT_EVENTS,
};

// Called when the website starts (see main.jsx) and when the tab is opened again.
// If the backend is running, MongoDB data is copied into the browser.
export async function loadFromServer() {
  const online = await api.isBackendOnline();
  if (!online) return;

  for (const [key, collection] of Object.entries(SERVER_COLLECTIONS)) {
    try {
      const list = await api.getAll(collection);
      if (list.length > 0) {
        saveData(key, list, { sync: false });
      } else {
        // Database is empty - upload what the browser has (or the defaults).
        const local = readData(key, null);
        const upload = Array.isArray(local) && local.length > 0 ? local : DEFAULT_LISTS[key];
        if (upload && upload.length > 0) {
          await api.saveAll(collection, upload);
        }
      }
    } catch {
      // Ignore one failing collection and continue with the rest.
    }
  }

  try {
    const settings = await api.getSettings();
    if (settings && Object.keys(settings).length > 0) {
      saveData(STORAGE_KEYS.settings, settings, { sync: false });
    } else {
      // Database has no settings yet - save the current ones.
      await api.saveSettings(getSettings());
    }
  } catch {
    // ignore
  }
}

/* ---------- Sample data (used by the admin panel demo) ---------- */
export function addSampleData() {
  if (readData(STORAGE_KEYS.seeded, false)) return;

  const appendToList = (key, items) => {
    const current = Array.isArray(readData(key, [])) ? readData(key, []) : [];
    const have = new Set(current.map((item) => String(item.id)));
    const missing = items.filter((item) => !have.has(String(item.id))); // never add the same record twice
    if (missing.length) saveData(key, [...current, ...missing]);
  };

  if (!readData(STORAGE_KEYS.campaigns, null)) {
    saveData(STORAGE_KEYS.campaigns, DEFAULT_CAMPAIGNS);
  }
  if (!readData(STORAGE_KEYS.events, null)) {
    saveData(STORAGE_KEYS.events, DEFAULT_EVENTS);
  }

  appendToList(STORAGE_KEYS.donations, makeSampleDonations());
  appendToList(STORAGE_KEYS.volunteers, makeSampleVolunteers());
  appendToList(STORAGE_KEYS.messages, makeSampleMessages());
  appendToList(STORAGE_KEYS.users, makeSampleUsers());
  saveData(STORAGE_KEYS.seeded, true, { sync: false });
}

export function removeSampleData() {
  ["donations", "volunteers", "messages", "users"].forEach((name) => {
    const key = STORAGE_KEYS[name];
    saveData(
      key,
      readData(key, []).filter((item) => !item.sample),
    );
  });
}

/* ---------- Campaigns ---------- */
export const getCampaigns = () =>
  readData(STORAGE_KEYS.campaigns, DEFAULT_CAMPAIGNS);
export const saveCampaigns = (list) => saveData(STORAGE_KEYS.campaigns, list);

/* ---------- Events ---------- */
export const getEvents = () => readData(STORAGE_KEYS.events, DEFAULT_EVENTS);
export const saveEvents = (list) => saveData(STORAGE_KEYS.events, list);

/* ---------- Settings ---------- */
export const getSettings = () => ({
  ...DEFAULT_SETTINGS,
  ...readData(STORAGE_KEYS.settings, {}),
});
export const saveSettings = (settings) =>
  saveData(STORAGE_KEYS.settings, settings);

/* ---------- Donations ---------- */
export const getDonations = () => readData(STORAGE_KEYS.donations, []);
export const saveDonations = (list) => saveData(STORAGE_KEYS.donations, list);

/* ---------- Volunteers ---------- */
export const getVolunteers = () => readData(STORAGE_KEYS.volunteers, []);
export const saveVolunteers = (list) =>
  saveData(STORAGE_KEYS.volunteers, list);

/* ---------- Users (people who registered) ---------- */
export const getUsers = () => {
  const users = readData(STORAGE_KEYS.users, []);
  return Array.isArray(users) ? users : [];
};
export const saveUsers = (list) => saveData(STORAGE_KEYS.users, list);

/* ---------- Contact messages ---------- */
export const getMessages = () => readData(STORAGE_KEYS.messages, []);
export const saveMessages = (list) => saveData(STORAGE_KEYS.messages, list);

/* ---------- Activity log (shown in the admin panel) ---------- */
export const getActivity = () => readData(STORAGE_KEYS.activity, []);

export function logActivity(text, type = "info") {
  const activity = getActivity();
  const newItem = {
    id: makeId("a"),
    text,
    type,
    at: new Date().toISOString(),
  };
  saveData(STORAGE_KEYS.activity, [newItem, ...activity].slice(0, 60));
}

/* ---------- Actions used by the public website ---------- */

// Saves a new donation and adds the money to the matching campaign.
export function addDonation(donation) {
  if (donation.paymentStatus !== "Verified" || donation.status !== "Completed") {
    return false;
  }

  const donations = getDonations();

  // Do not save the same payment twice.
  if (
    donation.transactionId &&
    donations.some((d) => d.transactionId === donation.transactionId)
  ) {
    return;
  }

  saveData(STORAGE_KEYS.donations, [
    {
      id: donation.transactionId || makeId("TXN"),
      status: "Completed",
      ...donation,
    },
    ...donations,
  ], { sync: false });

  const campaigns = getCampaigns();
  const campaign = campaigns.find(
    (c) =>
      c.status === "Active" &&
      (donation.campaignId ? String(c.id) === String(donation.campaignId) : c.donateCause === donation.cause),
  );

  if (campaign) {
    saveData(
      STORAGE_KEYS.campaigns,
      campaigns.map((c) =>
        c.id === campaign.id
          ? {
              ...c,
              raised: c.raised + Number(donation.amount || 0),
              supporters: c.supporters + 1,
            }
          : c,
      ),
      { sync: false },
    );
  }

  logActivity(
    `New donation of ₹${Number(donation.amount || 0).toLocaleString(
      "en-IN",
    )} from ${donation.donorName || "a donor"} for ${donation.cause}`,
    "donation",
  );
  return true;
}

// Saves a new volunteer application.
export function addVolunteer(volunteer) {
  saveVolunteers([
    {
      id: makeId("v"),
      status: "Pending",
      submittedAt: new Date().toISOString(),
      ...volunteer,
    },
    ...getVolunteers(),
  ]);

  logActivity(`New volunteer application from ${volunteer.name}`, "volunteer");
}

// Saves a new message from a contact form.
// If someone is logged in, the message is linked to their account, so they can
// see the admin's reply in Profile → My Messages.
export function addMessage(message) {
  const user = getCurrentUser();
  const now = new Date().toISOString();
  const newMessage = {
    id: makeId("m"),
    status: "Unread",
    createdAt: now,
    lastAt: now,
    userId: user?.id ? String(user.id) : "",
    ...message,
  };
  // The conversation starts with the visitor's first message.
  newMessage.thread = [{ id: makeId("t"), from: "user", text: newMessage.message, at: now }];
  newMessage.unreadForUser = 0;
  saveMessages([newMessage, ...getMessages()]);

  logActivity(
    `New message from ${message.name}: ${message.subject || "General"}`,
    "message",
  );
  return newMessage;
}

/* ---------- Logged-in visitor ---------- */
const CURRENT_USER_KEY = "helpingHandsCurrentUser";

// Name of the browser event fired when someone logs in or out.
// The Header listens to it to show "Login" or the profile button.
export const USER_EVENT = "hh-user";

// Saves who is logged in (kept in this browser only).
export function setCurrentUser(user) {
  try {
    localStorage.setItem(
      CURRENT_USER_KEY,
      JSON.stringify({ id: user.id, name: user.name, email: user.email, phone: user.phone }),
    );
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(USER_EVENT));
}

// Returns the logged-in user (with the latest details from the database), or null.
export function getCurrentUser() {
  const saved = readData(CURRENT_USER_KEY, null);
  if (!saved) return null;

  const fromList = getUsers().find(
    (user) =>
      String(user.id) === String(saved.id) ||
      (saved.email && user.email?.toLowerCase() === saved.email.toLowerCase()),
  );
  return fromList || saved;
}

export function logoutUser() {
  try {
    localStorage.removeItem(CURRENT_USER_KEY);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(USER_EVENT));
}

// Changes the logged-in user's details (name, phone, city, photo ...) in the database.
export function updateCurrentUser(changes) {
  const user = getCurrentUser();
  if (!user) return;

  const updated = { ...user, ...changes };
  const users = getUsers();
  const exists = users.some((item) => String(item.id) === String(user.id));
  saveUsers(
    exists
      ? users.map((item) => (String(item.id) === String(user.id) ? updated : item))
      : [...users, updated],
  );
  setCurrentUser(updated);
}

// All donations made by the logged-in user (newest first).
export function getMyDonations() {
  const user = getCurrentUser();
  if (!user) return [];

  const email = (user.email || "").toLowerCase();
  return getDonations().filter(
    (donation) =>
      (donation.userId && String(donation.userId) === String(user.id)) ||
      (email && (donation.email || "").toLowerCase() === email) ||
      (user.phone && donation.phone === user.phone),
  );
}

/* ---------- Conversations (user <-> admin) ----------
   Every message has a "thread": a list of { from: "user" | "admin", text, at }.
   Old messages (before threads existed) are converted on the fly. */

// The full conversation of one message, oldest first.
export function getThread(message) {
  if (Array.isArray(message.thread) && message.thread.length) return message.thread;
  const thread = [{ id: `${message.id}-0`, from: "user", text: message.message || "", at: message.createdAt }];
  if (message.reply) {
    thread.push({ id: `${message.id}-1`, from: "admin", text: message.reply, at: message.repliedAt || message.createdAt });
  }
  return thread;
}

// Messages that belong to the logged-in user (by account, or by the same email).
export function getMyMessages() {
  const user = getCurrentUser();
  if (!user) return [];
  const email = (user.email || "").toLowerCase();
  return getMessages()
    .filter(
      (m) =>
        (m.userId && String(m.userId) === String(user.id)) ||
        (email && (m.email || "").toLowerCase() === email),
    )
    .sort((a, b) => new Date(b.lastAt || b.repliedAt || b.createdAt) - new Date(a.lastAt || a.repliedAt || a.createdAt));
}

// How many admin replies the logged-in user has not seen yet.
export function countMyUnreadReplies() {
  return getMyMessages().reduce((total, m) => total + (Number(m.unreadForUser) || (m.reply && !m.thread && !m.seenByUser ? 1 : 0)), 0);
}

// Adds one line to a conversation. from = "user" or "admin".
export function addToThread(messageId, from, text) {
  const clean = String(text || "").trim();
  if (!clean) return null;
  const now = new Date().toISOString();
  let updated = null;
  saveMessages(
    getMessages().map((m) => {
      if (m.id !== messageId) return m;
      const thread = [...getThread(m), { id: makeId("t"), from, text: clean, at: now }];
      updated =
        from === "admin"
          ? { ...m, thread, lastAt: now, status: "Replied", reply: clean, repliedAt: now, unreadForUser: (Number(m.unreadForUser) || 0) + 1 }
          : { ...m, thread, lastAt: now, status: "Unread" };
      return updated;
    }),
  );
  if (updated) {
    logActivity(
      from === "admin" ? `Replied to ${updated.name}` : `${updated.name} replied: ${updated.subject || "General"}`,
      "message",
    );
  }
  return updated;
}

// The user opened a conversation: admin replies are now seen.
export function markThreadSeen(messageId) {
  const message = getMessages().find((m) => m.id === messageId);
  if (!message || (!Number(message.unreadForUser) && message.seenByUser)) return;
  saveMessages(getMessages().map((m) => (m.id === messageId ? { ...m, unreadForUser: 0, seenByUser: true } : m)));
}

// Fetches only the messages again from the backend (used for "live" replies).
export async function refreshMessagesFromServer() {
  try {
    const list = await api.getAll("messages");
    if (Array.isArray(list)) saveData(STORAGE_KEYS.messages, list, { sync: false });
    return true;
  } catch {
    return false;
  }
}
