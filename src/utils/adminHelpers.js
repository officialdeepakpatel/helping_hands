/* =====================================================
   HELPER FUNCTIONS for the admin panel
===================================================== */

// 2500 -> "₹2,500"
export function formatMoney(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

// 250000 -> "₹2.5L"   (short form for cards and charts)
export function shortMoney(value) {
  const n = Number(value) || 0;
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n}`;
}

// "2026-10-16T10:00:00Z" -> "16 Oct 2026"  (or with time)
export function formatDate(value, withTime = false) {
  if (!value) return "—";
  const date = new Date(value);
  const day = date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  if (!withTime) return day;
  return `${day}, ${date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`;
}

// "5 min ago", "2 h ago", "3 d ago" ...
export function timeAgo(value) {
  const seconds = Math.floor((Date.now() - new Date(value).getTime()) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} d ago`;
  return formatDate(value);
}

// "Priya Shah" -> "PS"
export function getInitials(name = "") {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase() || "?"
  );
}

// Copies text to the clipboard. Returns true when it worked.
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

// Opens the computer's email app with a ready message.
export function sendEmail(to, subject = "", body = "") {
  window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return "opened";
}

// Downloads a list of objects as a CSV file (opens in Excel).
export function downloadCsv(fileName, rows) {
  if (!rows.length) return false;

  const columns = Object.keys(rows[0]);
  const quote = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const csv = [
    columns.join(","),
    ...rows.map((row) => columns.map((col) => quote(row[col])).join(",")),
  ].join("\n");

  try {
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}

/* ---------- Chart helpers ---------- */

// Colour of each cause in charts.
export const CAUSE_COLORS = {
  Education: "#1f6fae",
  Food: "#e08a1e",
  Healthcare: "#0e9f9a",
  Shelter: "#8b5cf6",
};

export const ONE_DAY = 86400000; // milliseconds in one day

// Total of completed donations between two times.
export function sumDonationsBetween(donations, start, end) {
  return donations
    .filter((d) => d.status === "Completed")
    .filter((d) => {
      const time = new Date(d.paymentDate).getTime();
      return time >= start && time < end;
    })
    .reduce((sum, d) => sum + Number(d.amount || 0), 0);
}

/* ---------- Pictures from the computer / phone gallery ----------
   Reads an image file, makes it smaller (keeps the shape) and returns it as a
   data URL that can be saved like any other text (browser + MongoDB). */
export function readImageFile(file, maxWidth = 1200, maxHeight = 900) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error("No file chosen."));
    const name = (file.name || "").toLowerCase();
    const looksLikeImage = (file.type || "").startsWith("image/") || /\.(jpe?g|png|webp|gif|bmp|heic|heif|avif)$/.test(name);
    if (!looksLikeImage) return reject(new Error("Please choose a photo (JPG, PNG or WebP)."));
    if (file.size > 20 * 1024 * 1024) return reject(new Error("That photo is too large (max 20 MB)."));
    const isHeic = /heic|heif/.test(file.type || "") || /\.(heic|heif)$/.test(name);

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(
        new Error(
          isHeic
            ? "This iPhone (HEIC) photo cannot be opened in this browser. Please choose a JPG or PNG photo."
            : "Could not open that photo. Please choose a JPG, PNG or WebP photo.",
        ),
      );
    };
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.naturalWidth, maxHeight / img.naturalHeight);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff"; // transparent PNGs get a white background in JPG
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      // WebP is smallest; older Safari cannot make WebP, so fall back to JPG.
      let data = canvas.toDataURL("image/webp", 0.8);
      if (!data.startsWith("data:image/webp")) data = canvas.toDataURL("image/jpeg", 0.8);
      resolve(data);
    };
    img.src = url;
  });
}
