import { useState } from "react";
import { Building2, HandCoins, Award, Bell, UserCog, Database } from "lucide-react";
import { PageHeader, Card, ConfirmDialog, Field, Toggle, useToast } from "./AdminUI";
import { getSettings, saveSettings, logActivity, removeSampleData } from "../../data/storage";
import { DEFAULT_SETTINGS } from "../../data/sampleData";
import { getAdminAccount, updateAdminAccount, changeAdminPassword } from "../../data/adminAuth";
import "./Settings.css";

const sections = [
  { id: "org", label: "Organisation", icon: Building2 },
  { id: "donations", label: "Donations", icon: HandCoins },
  { id: "certificate", label: "Certificate", icon: Award },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "account", label: "Admin account", icon: UserCog },
  { id: "data", label: "Data", icon: Database },
];

function Settings() {
  const toast = useToast();

  const [section, setSection] = useState("org");
  const [settings, setSettings] = useState(getSettings());
  const [account, setAccount] = useState(getAdminAccount());
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [passwordError, setPasswordError] = useState("");
  const [confirmAction, setConfirmAction] = useState(null); // "samples" | "settings" | null
  const [amountsText, setAmountsText] = useState(getSettings().presetAmounts.join(", "));

  // Returns an onChange handler for one setting (works for inputs and toggles).
  const updateSetting = (name) => (eventOrValue) =>
    setSettings((current) => ({
      ...current,
      [name]: eventOrValue && eventOrValue.target ? eventOrValue.target.value : eventOrValue,
    }));

  const handleSave = () => {
    const amounts = amountsText
      .split(",")
      .map((value) => Number(value.trim()))
      .filter((value) => value > 0);

    if (amounts.length < 2) {
      toast("Add at least two preset amounts", "error");
      return;
    }

    const updated = {
      ...settings,
      presetAmounts: amounts.slice(0, 6),
      minAmount: Number(settings.minAmount) || 1,
    };

    saveSettings(updated);
    setSettings(updated);
    logActivity("Updated settings", "info");
    toast("Settings saved");
  };

  const handleUpdateProfile = () => {
    updateAdminAccount({ name: account.name.trim() || "Admin", email: account.email.trim() });
    toast("Account updated. Use the new email next time you sign in.");
  };

  const handleChangePassword = async () => {
    setPasswordError("");

    if (passwords.next !== passwords.confirm) {
      setPasswordError("The new passwords don't match.");
      return;
    }

    const error = await changeAdminPassword(passwords.current, passwords.next);
    if (error) {
      setPasswordError(error);
      return;
    }

    setPasswords({ current: "", next: "", confirm: "" });
    toast("Password changed");
  };

  const saveButton = (
    <div className="ad-formfoot">
      <button type="button" className="ad-btn ad-btn--primary" onClick={handleSave}>
        Save changes
      </button>
    </div>
  );

  return (
    <div className="ad-page">
      <PageHeader title="Settings" subtitle="Organisation details, donation options and your admin account." />

      <div className="ad-settings">
        {/* ===== LEFT MENU ===== */}
        <nav className="ad-settings__nav" aria-label="Settings sections">
          {sections.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" className={section === id ? "is-active" : ""} onClick={() => setSection(id)}>
              <Icon size={17} /> {label}
            </button>
          ))}
        </nav>

        <div className="ad-settings__body">
          {/* ----- Organisation ----- */}
          {section === "org" && (
            <Card title="Organisation">
              <div className="ad-form">
                <Field label="Organisation name">
                  <input id="st-org" value={settings.orgName} onChange={updateSetting("orgName")} />
                </Field>
                <Field label="Tagline">
                  <input id="st-tag" value={settings.tagline} onChange={updateSetting("tagline")} />
                </Field>
                <Field label="Public email">
                  <input id="st-email" type="email" value={settings.email} onChange={updateSetting("email")} />
                </Field>
                <Field label="Phone">
                  <input id="st-phone" value={settings.phone} onChange={updateSetting("phone")} />
                </Field>
                <Field label="Address" full>
                  <input id="st-addr" value={settings.address} onChange={updateSetting("address")} />
                </Field>
              </div>
              {saveButton}
            </Card>
          )}

          {/* ----- Donations ----- */}
          {section === "donations" && (
            <Card title="Donation options">
              <div className="ad-form">
                <Field label="Preset amounts (₹)" full hint="Comma separated, up to 6. Shown as buttons on the Donate page.">
                  <input id="st-amounts" value={amountsText} onChange={(event) => setAmountsText(event.target.value)} />
                </Field>
                <Field label="Minimum donation (₹)">
                  <input id="st-min" type="number" min="1" value={settings.minAmount} onChange={updateSetting("minAmount")} />
                </Field>
                <div className="ad-field">
                  <span>Monthly giving</span>
                  <Toggle checked={settings.allowMonthly} onChange={updateSetting("allowMonthly")} label="Allow monthly donations" />
                </div>
                <div className="ad-field ad-field--full">
                  <span>Payment methods</span>
                  <div className="ad-togglelist">
                    <Toggle checked={settings.upiEnabled} onChange={updateSetting("upiEnabled")} label="UPI" />
                    <Toggle checked={settings.cardEnabled} onChange={updateSetting("cardEnabled")} label="Debit / credit card" />
                    <Toggle
                      checked={settings.netBankingEnabled}
                      onChange={updateSetting("netBankingEnabled")}
                      label="Net banking"
                    />
                  </div>
                </div>
              </div>
              {saveButton}
            </Card>
          )}

          {/* ----- Certificate ----- */}
          {section === "certificate" && (
            <Card title="Donation certificate">
              <p className="ad-muted ad-small">These names appear as signatures on every certificate donors receive.</p>
              <div className="ad-form">
                <Field label="Left signature – name">
                  <input id="st-s1" value={settings.certificateSigner1} onChange={updateSetting("certificateSigner1")} />
                </Field>
                <Field label="Left signature – role">
                  <input id="st-s1r" value={settings.certificateSigner1Role} onChange={updateSetting("certificateSigner1Role")} />
                </Field>
                <Field label="Right signature – name">
                  <input id="st-s2" value={settings.certificateSigner2} onChange={updateSetting("certificateSigner2")} />
                </Field>
                <Field label="Right signature – role">
                  <input id="st-s2r" value={settings.certificateSigner2Role} onChange={updateSetting("certificateSigner2Role")} />
                </Field>
              </div>
              {saveButton}
            </Card>
          )}

          {/* ----- Notifications ----- */}
          {section === "notifications" && (
            <Card title="Notifications">
              <p className="ad-muted ad-small">Choose what appears in the bell menu.</p>
              <div className="ad-togglelist ad-togglelist--stack">
                <Toggle checked={settings.notifyNewDonation} onChange={updateSetting("notifyNewDonation")} label="New donations" />
                <Toggle
                  checked={settings.notifyNewVolunteer}
                  onChange={updateSetting("notifyNewVolunteer")}
                  label="New volunteer applications"
                />
                <Toggle checked={settings.notifyNewMessage} onChange={updateSetting("notifyNewMessage")} label="New contact messages" />
              </div>
              {saveButton}
            </Card>
          )}

          {/* ----- Admin account ----- */}
          {section === "account" && (
            <>
              <Card title="Profile">
                <div className="ad-form">
                  <Field label="Display name">
                    <input
                      id="st-accname"
                      value={account.name}
                      onChange={(event) => setAccount({ ...account, name: event.target.value })}
                    />
                  </Field>
                  <Field label="Sign-in email">
                    <input
                      id="st-accemail"
                      type="email"
                      value={account.email}
                      onChange={(event) => setAccount({ ...account, email: event.target.value })}
                    />
                  </Field>
                </div>
                <div className="ad-formfoot">
                  <button type="button" className="ad-btn ad-btn--primary" onClick={handleUpdateProfile}>
                    Update profile
                  </button>
                </div>
              </Card>

              <Card title="Change password">
                <div className="ad-form">
                  <Field label="Current password" full>
                    <input
                      id="st-pw0"
                      type="password"
                      autoComplete="current-password"
                      value={passwords.current}
                      onChange={(event) => setPasswords({ ...passwords, current: event.target.value })}
                    />
                  </Field>
                  <Field label="New password" hint="At least 8 characters.">
                    <input
                      id="st-pw1"
                      type="password"
                      autoComplete="new-password"
                      value={passwords.next}
                      onChange={(event) => setPasswords({ ...passwords, next: event.target.value })}
                    />
                  </Field>
                  <Field label="Confirm new password">
                    <input
                      id="st-pw2"
                      type="password"
                      autoComplete="new-password"
                      value={passwords.confirm}
                      onChange={(event) => setPasswords({ ...passwords, confirm: event.target.value })}
                    />
                  </Field>
                </div>
                {passwordError && <p className="ad-alert">{passwordError}</p>}
                <div className="ad-formfoot">
                  <button type="button" className="ad-btn ad-btn--primary" onClick={handleChangePassword}>
                    Change password
                  </button>
                </div>
              </Card>

              <div className="ad-note ad-note--warn">
                This admin login runs in the browser only. Before the site goes live, connect it to a backend so admin
                access is checked on the server.
              </div>
            </>
          )}

          {/* ----- Data ----- */}
          {section === "data" && (
            <Card title="Data">
              <div className="ad-dangerlist">
                <div>
                  <div>
                    <strong>Remove sample records</strong>
                    <p className="ad-muted ad-small">
                      Deletes the example donations, volunteers, messages and donors. Real website entries stay.
                    </p>
                  </div>
                  <button type="button" className="ad-btn ad-btn--ghost" onClick={() => setConfirmAction("samples")}>
                    Remove samples
                  </button>
                </div>
                <div>
                  <div>
                    <strong>Reset settings</strong>
                    <p className="ad-muted ad-small">Restores the default organisation details and donation options.</p>
                  </div>
                  <button type="button" className="ad-btn ad-btn--danger" onClick={() => setConfirmAction("settings")}>
                    Reset settings
                  </button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>

      {confirmAction === "samples" && (
        <ConfirmDialog
          title="Remove all sample records?"
          text="Charts and tables will then show only real activity from the website."
          confirmLabel="Remove samples"
          onConfirm={() => {
            removeSampleData();
            toast("Sample records removed");
          }}
          onClose={() => setConfirmAction(null)}
        />
      )}

      {confirmAction === "settings" && (
        <ConfirmDialog
          title="Reset all settings?"
          text="Organisation details, donation options and certificate names go back to their defaults."
          confirmLabel="Reset"
          onConfirm={() => {
            saveSettings(DEFAULT_SETTINGS);
            setSettings(DEFAULT_SETTINGS);
            setAmountsText(DEFAULT_SETTINGS.presetAmounts.join(", "));
            toast("Settings reset");
          }}
          onClose={() => setConfirmAction(null)}
        />
      )}
    </div>
  );
}

export default Settings;
