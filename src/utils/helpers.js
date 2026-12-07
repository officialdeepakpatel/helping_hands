/* =====================================================
   SMALL HELPER FUNCTIONS used by many pages
===================================================== */

// 72500 -> "₹72,500"
export function formatRupees(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

// How much of the goal is reached, as a number from 0 to 100.
export function getPercent(raised, goal) {
  return Math.min(Math.round((raised / goal) * 100), 100);
}

// Number of days left until a date like "2026-10-29".
export function daysLeft(endDate) {
  if (!endDate) return 0;
  const msLeft = new Date(endDate).setHours(23, 59, 59) - Date.now();
  return Math.max(0, Math.ceil(msLeft / 86400000));
}

// Downloads a file (Blob) to the visitor's computer.
export function downloadFile(fileName, blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

// When a campaign photo cannot load (e.g. no internet for an online photo),
// switch once to a local photo so the card never shows a broken image.
const LOCAL_PHOTO_BY_CAUSE = {
  Education: "images/Education1.webp",
  Food: "images/food1.webp",
  Healthcare: "images/healthcare1.webp",
  Shelter: "images/flood1.webp",
};
export function photoFallback(campaign) {
  return (event) => {
    const img = event.currentTarget;
    if (img.dataset.fellBack) return;
    img.dataset.fellBack = "1";
    img.src = campaign?.fallbackPhoto || LOCAL_PHOTO_BY_CAUSE[campaign?.donateCause] || "images/aboutvolunteer.webp";
  };
}
