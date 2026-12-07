/* =====================================================
   API SERVICE
   Talks to our Node.js + Express backend (see /backend).

   The website saves everything in the browser first
   (localStorage), so it works even when the backend is
   not running. When the backend IS running, every change
   is also sent to MongoDB through these functions.
===================================================== */

// Change this if your backend runs on another address.
export const API_URL = "http://localhost:5000/api";

// Only for the online live preview (built with VITE_PREVIEW_DEMO=1). It has no
// backend or Razorpay key, so payments are simulated there. Off in your project.
export const PREVIEW_DEMO = import.meta.env.VITE_PREVIEW_DEMO === "1";
const DEMO_KEY = "hh_preview_demo_payments";

export function previewDemoPayment(donation) {
  const orderId = `order_DEMO${Date.now().toString(36).toUpperCase()}`;
  const record = {
    ...donation,
    id: orderId,
    razorpayOrderId: orderId,
    transactionId: `pay_DEMO${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
    paymentGateway: "Preview demo (no real payment)",
    paymentMethod: "UPI",
    status: "Completed",
    paymentStatus: "Verified",
    paymentDate: new Date().toISOString(),
  };
  const all = JSON.parse(sessionStorage.getItem(DEMO_KEY) || "{}");
  all[orderId] = record;
  sessionStorage.setItem(DEMO_KEY, JSON.stringify(all));
  return orderId;
}

// Small helper so every request is written the same way.
async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.message || `Request failed: ${response.status}`);
  }

  return response.json();
}

/* ---------- Read a whole collection ---------- */
// Example: getAll("campaigns")  ->  GET /api/campaigns
export function getAll(collection) {
  return request(`/${collection}`);
}

/* ---------- Replace a whole collection ---------- */
// Example: saveAll("campaigns", [...])  ->  PUT /api/campaigns
export function saveAll(collection, list) {
  return request(`/${collection}`, {
    method: "PUT",
    body: JSON.stringify(list),
  });
}

/* ---------- One record at a time ---------- */
// These are used for normal saving, so two browsers never delete
// each other's data (only the record that changed is sent).

// Example: createOne("messages", {...})  ->  POST /api/messages
export function createOne(collection, item) {
  return request(`/${collection}`, {
    method: "POST",
    body: JSON.stringify(item),
  });
}

// Example: updateOne("campaigns", "c1", {...})  ->  PUT /api/campaigns/c1
export function updateOne(collection, id, item) {
  return request(`/${collection}/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(item),
  });
}

// Example: deleteOne("events", "e3")  ->  DELETE /api/events/e3
export function deleteOne(collection, id) {
  return request(`/${collection}/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

/* ---------- Settings (one single object) ---------- */
export function getSettings() {
  return request("/settings");
}

export function saveSettings(settings) {
  return request("/settings", {
    method: "PUT",
    body: JSON.stringify(settings),
  });
}

/* ---------- Razorpay payments ---------- */
export function createRazorpayOrder(donation) {
  return request("/donations/razorpay/orders", {
    method: "POST",
    body: JSON.stringify(donation),
  });
}

export function verifyRazorpayPayment(payment) {
  return request("/donations/razorpay/verify", {
    method: "POST",
    body: JSON.stringify(payment),
  });
}

export function getVerifiedDonation(orderId) {
  if (PREVIEW_DEMO && orderId.startsWith("order_DEMO")) {
    const record = JSON.parse(sessionStorage.getItem(DEMO_KEY) || "{}")[orderId];
    return record ? Promise.resolve({ donation: record }) : Promise.reject(new Error("Demo payment not found."));
  }
  return request(`/donations/razorpay/orders/${encodeURIComponent(orderId)}`);
}

/* ---------- Check if the backend is running ---------- */
export async function isBackendOnline() {
  try {
    // wait at most 3 seconds, so the website still opens if the backend is off
    await request("/health", { signal: AbortSignal.timeout(3000) });
    return true;
  } catch {
    return false;
  }
}
