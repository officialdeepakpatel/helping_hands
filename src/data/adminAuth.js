/* =====================================================
   ADMIN LOGIN (kept in the browser)

   Default admin account:
     Email:    pateldeepak820918@gmail.com
     Password: 123456
   The password is never saved as plain text, only as a
   SHA-256 "hash". You can change it in Admin > Settings.
===================================================== */

const SESSION_KEY = "hh_admin_session";
const ACCOUNT_KEY = "hh_admin_account";
const SESSION_HOURS = 8; // normal login
const REMEMBER_HOURS = 168; // "keep me signed in" = 7 days

const DEFAULT_ADMIN = {
  name: "Admin",
  email: "pateldeepak820918@gmail.com",
  // SHA-256 of "123456"
  passwordHash: "8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92",
};

// Turns a password into a SHA-256 hash (a long hex string).
async function hashPassword(password) {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function getAdminAccount() {
  try {
    return { ...DEFAULT_ADMIN, ...JSON.parse(localStorage.getItem(ACCOUNT_KEY) || "{}") };
  } catch {
    return DEFAULT_ADMIN;
  }
}

export function updateAdminAccount(changes) {
  const account = { ...getAdminAccount(), ...changes };
  try {
    localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
  } catch {
    // ignore
  }
  return account;
}

// Returns true when email + password are correct.
export async function adminLogin(email, password, remember) {
  const account = getAdminAccount();
  const emailMatches = email.trim().toLowerCase() === account.email.toLowerCase();
  const passwordMatches = (await hashPassword(password)) === account.passwordHash;

  if (!emailMatches || !passwordMatches) return false;

  const hours = remember ? REMEMBER_HOURS : SESSION_HOURS;
  const session = {
    email: account.email,
    name: account.name,
    expires: Date.now() + hours * 3600000,
  };

  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore
  }
  return true;
}

// Returns the logged-in admin, or null.
export function getAdminSession() {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    if (!session || !session.expires || session.expires < Date.now()) return null;
    return session;
  } catch {
    return null;
  }
}

export function adminLogout() {
  try {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem("helpingHandsAdminSession");
  } catch {
    // ignore
  }
}

// Returns an error message, or null when the password was changed.
export async function changeAdminPassword(currentPassword, newPassword) {
  const account = getAdminAccount();

  if ((await hashPassword(currentPassword)) !== account.passwordHash) {
    return "Current password is incorrect.";
  }
  if (newPassword.length < 8) {
    return "New password must be at least 8 characters.";
  }

  updateAdminAccount({ passwordHash: await hashPassword(newPassword) });
  return null;
}
