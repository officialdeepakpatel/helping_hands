import { useState, useMemo } from "react";
import { ResponsiveContainer, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, Cell } from "recharts";
import { Printer, Download } from "lucide-react";
import { PageHeader, Card, ProgressBar, ChartTooltip, useToast, useStoreVersion } from "./AdminUI";
import { getDonations, getCampaigns, getVolunteers } from "../../data/storage";
import { formatMoney, shortMoney, downloadCsv, CAUSE_COLORS } from "../../utils/adminHelpers";
import "./Reports.css";

const rangeOptions = {
  3: "Last 3 months",
  6: "Last 6 months",
  12: "Last 12 months",
};

function Reports() {
  const storeVersion = useStoreVersion();
  const toast = useToast();
  const [months, setMonths] = useState(6);

  const report = useMemo(() => {
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1);

    const donations = getDonations().filter(
      (d) => d.status === "Completed" && new Date(d.paymentDate) >= startDate,
    );
    const total = donations.reduce((sum, d) => sum + Number(d.amount || 0), 0);

    // One bar per month.
    const monthly = Array.from({ length: months }).map((_, i) => {
      const monthStart = new Date(startDate.getFullYear(), startDate.getMonth() + i, 1);
      const monthEnd = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 1);
      const inMonth = donations.filter(
        (d) => new Date(d.paymentDate) >= monthStart && new Date(d.paymentDate) < monthEnd,
      );
      return {
        label:
          monthStart.toLocaleString("en", { month: "short" }) +
          (months > 6 ? ` ’${String(monthStart.getFullYear()).slice(2)}` : ""),
        amount: inMonth.reduce((sum, d) => sum + Number(d.amount || 0), 0),
        count: inMonth.length,
      };
    });

    // Groups donations by a field, e.g. "cause" or "paymentMethod".
    const groupBy = (field) => {
      const groups = {};
      donations.forEach((d) => {
        const name = d[field] || "Other";
        groups[name] = groups[name] || { name, amount: 0, count: 0 };
        groups[name].amount += Number(d.amount || 0);
        groups[name].count += 1;
      });
      return Object.values(groups).sort((a, b) => b.amount - a.amount);
    };

    const monthlyGiving = donations
      .filter((d) => d.frequency === "Monthly")
      .reduce((sum, d) => sum + Number(d.amount), 0);

    const volunteers = getVolunteers();

    return {
      total,
      count: donations.length,
      average: donations.length ? Math.round(total / donations.length) : 0,
      donors: new Set(donations.map((d) => d.email || d.donorName)).size,
      monthlyShare: total ? Math.round((monthlyGiving / total) * 100) : 0,
      monthly,
      byCause: groupBy("cause"),
      byMethod: groupBy("paymentMethod"),
      campaigns: [...getCampaigns()].sort((a, b) => b.raised / b.goal - a.raised / a.goal),
      volunteers: {
        total: volunteers.length,
        approved: volunteers.filter((v) => v.status === "Approved").length,
        pending: volunteers.filter((v) => v.status === "Pending").length,
      },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeVersion, months]);

  const handleExport = () => {
    const ok = downloadCsv(
      `report-${months}m.csv`,
      report.monthly.map((m) => ({ Month: m.label, Donations: m.count, Amount: m.amount })),
    );
    toast(ok ? "Report exported" : "Export failed", ok ? "success" : "error");
  };

  const biggestMethod = Math.max(1, ...report.byMethod.map((m) => m.amount));

  return (
    <div className="ad-page">
      <PageHeader
        title="Reports"
        subtitle="Fundraising performance for trustees, donors and planning."
        actions={
          <>
            <select
              id="ad-rep-range"
              value={months}
              onChange={(event) => setMonths(Number(event.target.value))}
              aria-label="Period"
              className="ad-select"
            >
              {Object.entries(rangeOptions).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <button type="button" className="ad-btn ad-btn--ghost" onClick={() => window.print()}>
              <Printer size={16} /> Print
            </button>
            <button type="button" className="ad-btn ad-btn--primary" onClick={handleExport}>
              <Download size={16} /> Export CSV
            </button>
          </>
        }
      />

      <div className="ad-mini-stats ad-mini-stats--5">
        <div>
          <small>Total raised</small>
          <strong>{formatMoney(report.total)}</strong>
        </div>
        <div>
          <small>Donations</small>
          <strong>{report.count}</strong>
        </div>
        <div>
          <small>Unique donors</small>
          <strong>{report.donors}</strong>
        </div>
        <div>
          <small>Average gift</small>
          <strong>{formatMoney(report.average)}</strong>
        </div>
        <div>
          <small>From monthly giving</small>
          <strong>{report.monthlyShare}%</strong>
        </div>
      </div>

      {/* ===== MONTHLY CHART ===== */}
      <Card title="Raised per month">
        <div className="ad-chart" style={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={report.monthly} margin={{ top: 16, right: 8, left: -8, bottom: 0 }} barCategoryGap="28%">
              <CartesianGrid stroke="#eef2f7" vertical={false} />
              <XAxis dataKey="label" tick={{ fill: "#6b7790", fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis
                tick={{ fill: "#6b7790", fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={shortMoney}
                width={56}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(31,111,174,0.06)" }} />
              <Bar dataKey="amount" name="Raised" fill="#1f6fae" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="ad-grid ad-grid--2">
        {/* ===== BY CAUSE ===== */}
        <Card title="By cause">
          <div className="ad-chart" style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={report.byCause}
                layout="vertical"
                margin={{ top: 4, right: 70, left: 10, bottom: 4 }}
                barCategoryGap="30%"
              >
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fill: "#33415c", fontSize: 13, fontWeight: 600 }}
                  tickLine={false}
                  axisLine={false}
                  width={90}
                />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(31,111,174,0.06)" }} />
                <Bar
                  dataKey="amount"
                  name="Raised"
                  radius={[0, 4, 4, 0]}
                  label={{ position: "right", formatter: shortMoney, fill: "#33415c", fontSize: 12, fontWeight: 700 }}
                >
                  {report.byCause.map((item) => (
                    <Cell key={item.name} fill={CAUSE_COLORS[item.name] || "#94a3b8"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* ===== BY PAYMENT METHOD ===== */}
        <Card title="By payment method">
          <ul className="ad-bars">
            {report.byMethod.map((method) => (
              <li key={method.name}>
                <div>
                  <strong>{method.name}</strong>
                  <span>
                    {method.count} donations · {formatMoney(method.amount)}
                  </span>
                </div>
                <ProgressBar value={(method.amount / biggestMethod) * 100} />
              </li>
            ))}
          </ul>
          <div className="ad-volsum">
            <h3 className="ad-subhead">Volunteers</h3>
            <div>
              <span>
                <b>{report.volunteers.total}</b> applications
              </span>
              <span>
                <b>{report.volunteers.approved}</b> approved
              </span>
              <span>
                <b>{report.volunteers.pending}</b> pending
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* ===== CAMPAIGN TABLE ===== */}
      <Card title="Campaign performance" pad={false}>
        <div className="ad-tablewrap">
          <table className="ad-table">
            <thead>
              <tr>
                <th>Campaign</th>
                <th>Status</th>
                <th>Supporters</th>
                <th style={{ width: "32%" }}>Progress</th>
                <th className="ad-r">Raised / Goal</th>
              </tr>
            </thead>
            <tbody>
              {report.campaigns.map((campaign) => {
                const percent = Math.round((campaign.raised / campaign.goal) * 100);
                return (
                  <tr key={campaign.id}>
                    <td>
                      <strong>{campaign.title}</strong>
                      <small className="ad-block ad-muted">{campaign.category}</small>
                    </td>
                    <td className="ad-muted">{campaign.status}</td>
                    <td>{campaign.supporters}</td>
                    <td>
                      <div className="ad-progrow">
                        <ProgressBar value={percent} tone={percent >= 100 ? "green" : undefined} />
                        <b>{percent}%</b>
                      </div>
                    </td>
                    <td className="ad-r">
                      <strong>{formatMoney(campaign.raised)}</strong>
                      <small className="ad-block ad-muted">of {formatMoney(campaign.goal)}</small>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

export default Reports;
