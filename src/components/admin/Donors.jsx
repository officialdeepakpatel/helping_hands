import { useState, useMemo } from "react";
import { Search, Download, Crown, Mail, Repeat } from "lucide-react";
import {
  PageHeader,
  Card,
  Badge,
  Avatar,
  EmptyState,
  Tabs,
  Drawer,
  DetailsList,
  Pager,
  usePagination,
  useToast,
  useStoreVersion,
} from "./AdminUI";
import { getUsers, getDonations } from "../../data/storage";
import { formatMoney, formatDate, timeAgo, sendEmail, downloadCsv, CAUSE_COLORS } from "../../utils/adminHelpers";
import "./Donors.css";

const MAJOR_DONOR_AMOUNT = 10000;

function Donors() {
  const storeVersion = useStoreVersion();
  const toast = useToast();

  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const [sortBy, setSortBy] = useState("total");
  const [openKey, setOpenKey] = useState(null);

  // Build one record per person from registered users + donations.
  const donors = useMemo(() => {
    const people = new Map();
    const keyOf = (item) => (item.email || item.donorName || item.name || "").toLowerCase();

    // 1. Registered users
    getUsers().forEach((user) => {
      people.set(keyOf(user), {
        key: keyOf(user),
        name: user.name,
        email: user.email,
        phone: user.phone,
        city: user.city,
        registered: user.createdAt,
        gifts: [],
      });
    });

    // 2. Everyone who donated (anonymous gifts are skipped)
    getDonations().forEach((donation) => {
      if (donation.donorName === "Anonymous Donor") return;

      const key = keyOf(donation);
      if (!people.has(key)) {
        people.set(key, {
          key,
          name: donation.donorName,
          email: donation.email,
          phone: donation.phone,
          city: donation.city,
          registered: null,
          gifts: [],
        });
      }

      const person = people.get(key);
      person.gifts.push(donation);
      person.phone = person.phone || donation.phone;
      person.city = person.city || donation.city;
    });

    // 3. Work out totals for each person
    return [...people.values()].map((person) => {
      const completed = person.gifts.filter((g) => g.status === "Completed");
      const lastGift = person.gifts.reduce(
        (latest, g) => (!latest || new Date(g.paymentDate) > new Date(latest) ? g.paymentDate : latest),
        null,
      );

      return {
        ...person,
        total: completed.reduce((sum, g) => sum + Number(g.amount || 0), 0),
        count: completed.length,
        last: lastGift,
        monthly: completed.some((g) => g.frequency === "Monthly"),
        causes: [...new Set(completed.map((g) => g.cause))],
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeVersion]);

  const visible = donors
    .filter(
      (d) =>
        tab === "all" ||
        (tab === "monthly" && d.monthly) ||
        (tab === "major" && d.total >= MAJOR_DONOR_AMOUNT) ||
        (tab === "registered" && d.registered) ||
        (tab === "none" && d.count === 0),
    )
    .filter((d) => {
      const text = search.trim().toLowerCase();
      return !text || [d.name, d.email, d.city, d.phone].some((v) => String(v || "").toLowerCase().includes(text));
    })
    .sort((a, b) => {
      if (sortBy === "total") return b.total - a.total;
      if (sortBy === "recent") return new Date(b.last || 0) - new Date(a.last || 0);
      return String(a.name).localeCompare(String(b.name));
    });

  const { slice, pager } = usePagination(visible, 10);
  const openDonor = donors.find((d) => d.key === openKey);

  const handleExport = () => {
    const ok = downloadCsv(
      "donors.csv",
      visible.map((d) => ({
        Name: d.name,
        Email: d.email,
        Phone: d.phone,
        City: d.city,
        TotalGiven: d.total,
        Donations: d.count,
        Monthly: d.monthly ? "Yes" : "No",
        LastDonation: d.last ? formatDate(d.last) : "",
        Registered: d.registered ? formatDate(d.registered) : "",
      })),
    );
    toast(ok ? `Exported ${visible.length} donors` : "Export failed", ok ? "success" : "error");
  };

  const sendThankYou = (donor) => {
    sendEmail(
      donor.email,
      "Thank you from Helping Hands",
      `Dear ${donor.name},\n\nThank you for your generous support of Helping Hands. Together we have reached families who needed it most.\n\nWith gratitude,\nHelping Hands`,
    );
    toast("Opening your email app");
  };

  return (
    <div className="ad-page">
      <PageHeader
        title="Donors"
        subtitle="Everyone who has donated or registered on the website, with their giving history."
        actions={
          <button type="button" className="ad-btn ad-btn--ghost" onClick={handleExport}>
            <Download size={16} /> Export CSV
          </button>
        }
      />

      <div className="ad-mini-stats">
        <div>
          <small>Donors</small>
          <strong>{donors.filter((d) => d.count > 0).length}</strong>
        </div>
        <div>
          <small>Monthly donors</small>
          <strong>{donors.filter((d) => d.monthly).length}</strong>
        </div>
        <div>
          <small>Major donors (₹10K+)</small>
          <strong>{donors.filter((d) => d.total >= MAJOR_DONOR_AMOUNT).length}</strong>
        </div>
        <div>
          <small>Registered accounts</small>
          <strong>{donors.filter((d) => d.registered).length}</strong>
        </div>
      </div>

      <div className="ad-toolbar">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: "all", label: "All" },
            { value: "monthly", label: "Monthly" },
            { value: "major", label: "Major" },
            { value: "registered", label: "Registered" },
            { value: "none", label: "Not donated yet" },
          ]}
        />
        <div className="ad-toolbar__right">
          <select id="ad-donor-sort" value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Sort">
            <option value="total">Top givers</option>
            <option value="recent">Most recent</option>
            <option value="name">Name A–Z</option>
          </select>
          <label className="ad-search ad-search--sm">
            <Search size={16} />
            <input
              id="ad-donor-search"
              type="search"
              placeholder="Search donors"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>
      </div>

      <Card pad={false}>
        {visible.length === 0 ? (
          <EmptyState title="No donors found" />
        ) : (
          <>
            <div className="ad-tablewrap">
              <table className="ad-table">
                <thead>
                  <tr>
                    <th>Donor</th>
                    <th>City</th>
                    <th>Causes</th>
                    <th>Donations</th>
                    <th>Last gift</th>
                    <th className="ad-r">Total given</th>
                  </tr>
                </thead>
                <tbody>
                  {slice.map((donor) => (
                    <tr key={donor.key} className="is-clickable" onClick={() => setOpenKey(donor.key)}>
                      <td>
                        <div className="ad-person">
                          <Avatar name={donor.name} size={32} />
                          <div>
                            <strong>
                              {donor.name}
                              {donor.total >= MAJOR_DONOR_AMOUNT && (
                                <Crown size={13} className="ad-crown" aria-label="Major donor" />
                              )}
                            </strong>
                            <small>{donor.email || "—"}</small>
                          </div>
                        </div>
                      </td>
                      <td className="ad-muted">{donor.city || "—"}</td>
                      <td>
                        <span className="ad-causedots">
                          {donor.causes.map((cause) => (
                            <i key={cause} title={cause} style={{ background: CAUSE_COLORS[cause] }} />
                          ))}
                          {donor.causes.length === 0 && <span className="ad-muted">—</span>}
                        </span>
                      </td>
                      <td>
                        {donor.count}
                        {donor.monthly && <Badge tone="violet">Monthly</Badge>}
                      </td>
                      <td className="ad-muted">{donor.last ? timeAgo(donor.last) : "—"}</td>
                      <td className="ad-r">
                        <strong>{formatMoney(donor.total)}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pager {...pager} />
          </>
        )}
      </Card>

      {/* ===== DONOR PROFILE DRAWER ===== */}
      {openDonor && (
        <Drawer
          title="Donor profile"
          onClose={() => setOpenKey(null)}
          footer={
            openDonor.email ? (
              <button type="button" className="ad-btn ad-btn--primary" onClick={() => sendThankYou(openDonor)}>
                <Mail size={15} /> Send a thank-you
              </button>
            ) : null
          }
        >
          <div className="ad-drawer__hero">
            <Avatar name={openDonor.name} size={52} />
            <div>
              <strong>{openDonor.name}</strong>
              <small>{openDonor.email || "No email"}</small>
            </div>
            {openDonor.monthly && (
              <Badge tone="violet">
                <Repeat size={12} /> Monthly
              </Badge>
            )}
          </div>

          <div className="ad-amountbox">
            <small>Total given</small>
            <strong>{formatMoney(openDonor.total)}</strong>
            <span>
              {openDonor.count} donation{openDonor.count === 1 ? "" : "s"}
            </span>
          </div>

          <DetailsList
            items={[
              ["Phone", openDonor.phone || "—"],
              ["City", openDonor.city || "—"],
              ["Account", openDonor.registered ? `Registered ${formatDate(openDonor.registered)}` : "Guest donor"],
            ]}
          />

          <h4 className="ad-subhead">Giving history</h4>
          {openDonor.gifts.length === 0 ? (
            <p className="ad-muted ad-small">No donations yet.</p>
          ) : (
            <ul className="ad-history">
              {[...openDonor.gifts]
                .sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate))
                .map((gift) => (
                  <li key={gift.id}>
                    <span className="ad-dot" style={{ "--c": CAUSE_COLORS[gift.cause] }} />
                    <div>
                      <strong>{gift.cause}</strong>
                      <small>
                        {formatDate(gift.paymentDate)} · {gift.paymentMethod}
                      </small>
                    </div>
                    <b>{formatMoney(gift.amount)}</b>
                    {gift.status !== "Completed" && <Badge>{gift.status}</Badge>}
                  </li>
                ))}
            </ul>
          )}
        </Drawer>
      )}
    </div>
  );
}

export default Donors;
