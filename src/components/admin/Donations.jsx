import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, Download, RotateCcw, Mail, Copy, Award } from "lucide-react";
import {
  PageHeader,
  Card,
  Badge,
  Avatar,
  EmptyState,
  Drawer,
  ConfirmDialog,
  DetailsList,
  Pager,
  usePagination,
  useToast,
  useStoreVersion,
} from "./AdminUI";
import { getDonations, saveDonations, logActivity } from "../../data/storage";
import { CAUSES } from "../../data/sampleData";
import { formatMoney, formatDate, sendEmail, downloadCsv, CAUSE_COLORS } from "../../utils/adminHelpers";
import "./Donations.css";

const periodOptions = {
  all: "All time",
  7: "Last 7 days",
  30: "Last 30 days",
  90: "Last 90 days",
};

function Donations() {
  const storeVersion = useStoreVersion();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  // Filters
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [cause, setCause] = useState("all");
  const [method, setMethod] = useState("all");
  const [status, setStatus] = useState("all");
  const [period, setPeriod] = useState("all");
  const [sort, setSort] = useState({ key: "paymentDate", dir: "desc" });

  const [openId, setOpenId] = useState(searchParams.get("id"));
  const [refundTarget, setRefundTarget] = useState(null);

  // The top search bar and dashboard links use ?q= and ?id= in the URL.
  useEffect(() => {
    if (searchParams.get("q")) setSearch(searchParams.get("q"));
    if (searchParams.get("id")) setOpenId(searchParams.get("id"));
  }, [searchParams]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const donations = useMemo(() => getDonations(), [storeVersion]);

  // Filter + sort the list.
  const filtered = useMemo(() => {
    const text = search.trim().toLowerCase();
    const fromTime = period === "all" ? 0 : Date.now() - Number(period) * 86400000;

    const list = donations.filter((d) => {
      if (cause !== "all" && d.cause !== cause) return false;
      if (method !== "all" && d.paymentMethod !== method) return false;
      if (status !== "all" && d.status !== status) return false;
      if (new Date(d.paymentDate).getTime() < fromTime) return false;
      if (!text) return true;
      return [d.donorName, d.email, d.transactionId, d.phone, d.city].some((value) =>
        String(value || "").toLowerCase().includes(text),
      );
    });

    const direction = sort.dir === "asc" ? 1 : -1;
    const sortValue = (d) => {
      if (sort.key === "amount") return Number(d.amount);
      if (sort.key === "paymentDate") return new Date(d.paymentDate).getTime();
      return String(d[sort.key] || "");
    };

    return list.sort((a, b) => {
      const x = sortValue(a);
      const y = sortValue(b);
      return x > y ? direction : x < y ? -direction : 0;
    });
  }, [donations, search, cause, method, status, period, sort]);

  const { slice, pager } = usePagination(filtered, 10);

  // Numbers above the table.
  const summary = useMemo(() => {
    const completed = filtered.filter((d) => d.status === "Completed");
    const total = completed.reduce((sum, d) => sum + Number(d.amount || 0), 0);
    return {
      total,
      count: completed.length,
      average: completed.length ? Math.round(total / completed.length) : 0,
      monthly: completed.filter((d) => d.frequency === "Monthly").length,
    };
  }, [filtered]);

  const openDonation = donations.find((d) => d.id === openId);

  const closeDrawer = () => {
    setOpenId(null);
    if (searchParams.get("id")) {
      searchParams.delete("id");
      setSearchParams(searchParams, { replace: true });
    }
  };

  // Click a column title to sort (click again to reverse).
  const sortBy = (key) =>
    setSort((current) => ({
      key,
      dir: current.key === key && current.dir === "desc" ? "asc" : "desc",
    }));

  const sortArrow = (key) => (sort.key === key ? (sort.dir === "asc" ? " ↑" : " ↓") : "");

  const handleExport = () => {
    const ok = downloadCsv(
      `donations-${new Date().toISOString().slice(0, 10)}.csv`,
      filtered.map((d) => ({
        TransactionID: d.transactionId,
        Date: formatDate(d.paymentDate, true),
        Donor: d.donorName,
        Email: d.email,
        Phone: d.phone,
        Cause: d.cause,
        Amount: d.amount,
        Type: d.frequency,
        Method: d.paymentMethod,
        App: d.upiApp || d.bank || "",
        Status: d.status,
      })),
    );
    toast(ok ? `Exported ${filtered.length} donations` : "Export failed", ok ? "success" : "error");
  };

  const markRefunded = (donation) => {
    saveDonations(donations.map((d) => (d.id === donation.id ? { ...d, status: "Refunded" } : d)));
    logActivity(`Marked donation ${donation.transactionId} as refunded`, "donation");
    toast("Donation marked as refunded");
  };

  const emailReceipt = (donation) => {
    sendEmail(
      donation.email,
      "Your Helping Hands donation receipt",
      `Dear ${donation.donorName},\n\nThank you for your donation of ${formatMoney(donation.amount)} to our ${
        donation.cause
      } programme.\nTransaction ID: ${donation.transactionId}\nDate: ${formatDate(
        donation.paymentDate,
        true,
      )}\n\nWith gratitude,\nHelping Hands`,
    );
    toast("Opening your email app");
  };

  const clearFilters = () => {
    setSearch("");
    setCause("all");
    setMethod("all");
    setStatus("all");
    setPeriod("all");
  };

  const hasFilters = search || cause !== "all" || method !== "all" || status !== "all" || period !== "all";

  return (
    <div className="ad-page">
      <PageHeader
        title="Donations"
        subtitle="Every donation made through the website, with receipts and status."
        actions={
          <button type="button" className="ad-btn ad-btn--ghost" onClick={handleExport}>
            <Download size={16} /> Export CSV
          </button>
        }
      />

      <div className="ad-mini-stats">
        <div>
          <small>Total raised</small>
          <strong>{formatMoney(summary.total)}</strong>
        </div>
        <div>
          <small>Completed donations</small>
          <strong>{summary.count}</strong>
        </div>
        <div>
          <small>Average gift</small>
          <strong>{formatMoney(summary.average)}</strong>
        </div>
        <div>
          <small>Monthly gifts</small>
          <strong>{summary.monthly}</strong>
        </div>
      </div>

      <Card pad={false}>
        {/* ===== FILTERS ===== */}
        <div className="ad-filters">
          <label className="ad-search">
            <Search size={16} />
            <input
              id="ad-don-search"
              type="search"
              placeholder="Search name, email, phone or transaction ID"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <select id="ad-don-cause" value={cause} onChange={(event) => setCause(event.target.value)} aria-label="Cause">
            <option value="all">All causes</option>
            {CAUSES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select id="ad-don-method" value={method} onChange={(event) => setMethod(event.target.value)} aria-label="Payment method">
            <option value="all">All methods</option>
            <option>UPI</option>
            <option>Card</option>
            <option>Net Banking</option>
          </select>
          <select id="ad-don-status" value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Status">
            <option value="all">All statuses</option>
            <option>Completed</option>
            <option>Pending</option>
            <option>Refunded</option>
          </select>
          <select id="ad-don-period" value={period} onChange={(event) => setPeriod(event.target.value)} aria-label="Period">
            {Object.entries(periodOptions).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {hasFilters && (
            <button type="button" className="ad-link" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>

        {/* ===== TABLE ===== */}
        {filtered.length === 0 ? (
          <EmptyState title="No donations match" text="Try a different search or clear the filters." />
        ) : (
          <>
            <div className="ad-tablewrap">
              <table className="ad-table">
                <thead>
                  <tr>
                    <th>
                      <button type="button" onClick={() => sortBy("donorName")}>
                        Donor{sortArrow("donorName")}
                      </button>
                    </th>
                    <th>Transaction</th>
                    <th>
                      <button type="button" onClick={() => sortBy("cause")}>
                        Cause{sortArrow("cause")}
                      </button>
                    </th>
                    <th>Method</th>
                    <th>
                      <button type="button" onClick={() => sortBy("paymentDate")}>
                        Date{sortArrow("paymentDate")}
                      </button>
                    </th>
                    <th>Status</th>
                    <th className="ad-r">
                      <button type="button" onClick={() => sortBy("amount")}>
                        Amount{sortArrow("amount")}
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {slice.map((donation) => (
                    <tr key={donation.id} className="is-clickable" onClick={() => setOpenId(donation.id)}>
                      <td>
                        <div className="ad-person">
                          <Avatar name={donation.donorName} size={32} />
                          <div>
                            <strong>{donation.donorName}</strong>
                            <small>{donation.email || "—"}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <code className="ad-code">{donation.transactionId}</code>
                      </td>
                      <td>
                        <span className="ad-dot" style={{ "--c": CAUSE_COLORS[donation.cause] }} />
                        {donation.cause}
                        {donation.frequency === "Monthly" && <Badge tone="violet">Monthly</Badge>}
                      </td>
                      <td className="ad-muted">
                        {donation.paymentMethod}
                        {donation.upiApp ? ` · ${donation.upiApp}` : donation.bank ? ` · ${donation.bank}` : ""}
                      </td>
                      <td className="ad-muted">{formatDate(donation.paymentDate, true)}</td>
                      <td>
                        <Badge>{donation.status}</Badge>
                      </td>
                      <td className="ad-r">
                        <strong>{formatMoney(donation.amount)}</strong>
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

      {/* ===== DETAILS DRAWER ===== */}
      {openDonation && (
        <Drawer
          title="Donation details"
          onClose={closeDrawer}
          footer={
            <>
              <button
                type="button"
                className="ad-btn ad-btn--ghost"
                disabled={openDonation.status === "Refunded"}
                onClick={() => setRefundTarget(openDonation)}
              >
                <RotateCcw size={15} /> Mark refunded
              </button>
              <button
                type="button"
                className="ad-btn ad-btn--primary"
                disabled={!openDonation.email}
                onClick={() => emailReceipt(openDonation)}
              >
                <Mail size={15} /> Email receipt
              </button>
            </>
          }
        >
          <div className="ad-drawer__hero">
            <Avatar name={openDonation.donorName} size={52} />
            <div>
              <strong>{openDonation.donorName}</strong>
              <small>{openDonation.email || "No email"}</small>
            </div>
            <Badge>{openDonation.status}</Badge>
          </div>

          <div className="ad-amountbox">
            <small>Amount</small>
            <strong>{formatMoney(openDonation.amount)}</strong>
            <span>
              {openDonation.frequency} · {openDonation.cause}
            </span>
          </div>

          <DetailsList
            items={[
              [
                "Transaction ID",
                <span key="t" className="ad-copyrow">
                  <code className="ad-code">{openDonation.transactionId}</code>
                  <button
                    type="button"
                    className="ad-iconbtn"
                    aria-label="Copy"
                    onClick={() => {
                      navigator.clipboard
                        ?.writeText(openDonation.transactionId)
                        .then(() => toast("Copied"))
                        .catch(() => {});
                    }}
                  >
                    <Copy size={14} />
                  </button>
                </span>,
              ],
              ["Date", formatDate(openDonation.paymentDate, true)],
              [
                "Payment method",
                `${openDonation.paymentMethod}${
                  openDonation.upiApp ? ` · ${openDonation.upiApp}` : openDonation.bank ? ` · ${openDonation.bank}` : ""
                }`,
              ],
              ["Phone", openDonation.phone || "—"],
              openDonation.city && ["City", openDonation.city],
              openDonation.message && ["Message", openDonation.message],
              ["Source", openDonation.sample ? "Sample record" : "Website"],
            ]}
          />

          <div className="ad-note">
            <Award size={16} /> A certificate was issued to the donor automatically after payment.
          </div>
        </Drawer>
      )}

      {/* ===== REFUND CONFIRM ===== */}
      {refundTarget && (
        <ConfirmDialog
          title="Mark this donation as refunded?"
          text={`${formatMoney(refundTarget.amount)} from ${refundTarget.donorName} will be excluded from totals. Process the actual refund in your payment gateway.`}
          confirmLabel="Mark refunded"
          onConfirm={() => markRefunded(refundTarget)}
          onClose={() => setRefundTarget(null)}
        />
      )}
    </div>
  );
}

export default Donations;
