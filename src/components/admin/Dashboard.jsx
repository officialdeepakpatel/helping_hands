import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { HandCoins, Repeat, Megaphone, Users, ArrowUpRight, Check, X, CalendarDays, Mail } from "lucide-react";
import {
  PageHeader,
  Card,
  StatCard,
  ProgressBar,
  EmptyState,
  Avatar,
  Badge,
  ChartTooltip,
  useToast,
  useStoreVersion,
} from "./AdminUI";
import {
  getDonations,
  getCampaigns,
  getVolunteers,
  saveVolunteers,
  getMessages,
  getEvents,
  getActivity,
  logActivity,
} from "../../data/storage";
import {
  formatMoney,
  shortMoney,
  formatDate,
  timeAgo,
  CAUSE_COLORS,
  ONE_DAY,
  sumDonationsBetween,
} from "../../utils/adminHelpers";
import { daysLeft } from "../../utils/helpers";
import "./Dashboard.css";

// Percentage change between two numbers.
function percentChange(current, previous) {
  if (previous) return Math.round(((current - previous) / previous) * 100);
  return current ? 100 : 0;
}

function Dashboard() {
  const storeVersion = useStoreVersion();
  const toast = useToast();
  const navigate = useNavigate();
  const [range, setRange] = useState(30); // 7, 30 or 90 days

  // All numbers for the page, worked out in one place.
  const data = useMemo(() => {
    const donations = getDonations();
    const now = Date.now();

    const raisedThisMonth = sumDonationsBetween(donations, now - 30 * ONE_DAY, now + ONE_DAY);
    const raisedLastMonth = sumDonationsBetween(donations, now - 60 * ONE_DAY, now - 30 * ONE_DAY);

    const countThisMonth = donations.filter(
      (d) => now - new Date(d.paymentDate) < 30 * ONE_DAY && d.status === "Completed",
    ).length;
    const countLastMonth = donations.filter((d) => {
      const age = now - new Date(d.paymentDate);
      return age >= 30 * ONE_DAY && age < 60 * ONE_DAY && d.status === "Completed";
    }).length;

    // Bars for the chart: one per day (or one per week for 90 days).
    const daysPerBar = range === 90 ? 7 : 1;
    const barCount = Math.ceil(range / daysPerBar);
    const todayStart = new Date(new Date().toDateString()).getTime();

    const chartData = Array.from({ length: barCount }).map((_, i) => {
      const start = todayStart - (barCount - 1 - i) * daysPerBar * ONE_DAY;
      return {
        label:
          (daysPerBar === 7 ? "Wk of " : "") +
          new Date(start).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
        amount: sumDonationsBetween(donations, start, start + daysPerBar * ONE_DAY),
      };
    });

    // Totals for each cause (donut chart).
    const byCause = Object.keys(CAUSE_COLORS).map((cause) => ({
      name: cause,
      value: donations
        .filter((d) => d.cause === cause && d.status === "Completed")
        .reduce((sum, d) => sum + Number(d.amount || 0), 0),
    }));

    const monthlyDonors = new Set(
      donations
        .filter((d) => d.frequency === "Monthly" && d.status === "Completed")
        .map((d) => d.email || d.donorName),
    ).size;

    const today = new Date(new Date().toDateString());

    return {
      raisedThisMonth,
      raisedChange: percentChange(raisedThisMonth, raisedLastMonth),
      countThisMonth,
      countChange: percentChange(countThisMonth, countLastMonth),
      chartData,
      byCause,
      causeTotal: byCause.reduce((sum, c) => sum + c.value, 0),
      activeCampaigns: getCampaigns().filter((c) => c.status === "Active"),
      pendingVolunteers: getVolunteers().filter((v) => v.status === "Pending"),
      unreadMessages: getMessages().filter((m) => m.status === "Unread"),
      upcomingEvents: getEvents()
        .filter((e) => new Date(e.date) >= today && e.status !== "Cancelled")
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(0, 3),
      activity: getActivity().slice(0, 6),
      recentDonations: [...donations]
        .sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate))
        .slice(0, 6),
      monthlyDonors,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeVersion, range]);

  const updateVolunteer = (volunteer, status) => {
    saveVolunteers(getVolunteers().map((v) => (v.id === volunteer.id ? { ...v, status } : v)));
    logActivity(`${status === "Approved" ? "Approved" : "Rejected"} volunteer ${volunteer.name}`, "volunteer");
    toast(`${volunteer.name} ${status === "Approved" ? "approved" : "rejected"}`);
  };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="ad-page">
      <PageHeader
        title={`${greeting}, Admin`}
        subtitle={`Here's how Helping Hands is doing · ${new Date().toLocaleDateString("en-IN", {
          weekday: "long",
          day: "numeric",
          month: "long",
        })}`}
        actions={
          <>
            <Link to="/admin/reports" className="ad-btn ad-btn--ghost">
              View reports
            </Link>
            <Link to="/admin/campaigns?new=1" className="ad-btn ad-btn--primary">
              + New campaign
            </Link>
          </>
        }
      />

      {/* ===== NUMBER CARDS ===== */}
      <div className="ad-stats">
        <StatCard
          icon={HandCoins}
          label="Raised · last 30 days"
          value={formatMoney(data.raisedThisMonth)}
          delta={data.raisedChange}
          tone="blue"
        />
        <StatCard
          icon={Repeat}
          label="Donations · last 30 days"
          value={data.countThisMonth}
          delta={data.countChange}
          tone="teal"
        />
        <StatCard
          icon={Megaphone}
          label="Active campaigns"
          value={data.activeCampaigns.length}
          hint={`${data.monthlyDonors} monthly donors`}
          tone="violet"
        />
        <StatCard
          icon={Users}
          label="Volunteers waiting"
          value={data.pendingVolunteers.length}
          hint={`${data.unreadMessages.length} unread messages`}
          tone="amber"
        />
      </div>

      {/* ===== CHARTS ===== */}
      <div className="ad-grid ad-grid--2-1">
        <Card
          title="Donations over time"
          action={
            <div className="ad-seg">
              {[7, 30, 90].map((days) => (
                <button key={days} type="button" className={range === days ? "is-active" : ""} onClick={() => setRange(days)}>
                  {days}D
                </button>
              ))}
            </div>
          }
        >
          <p className="ad-chart-sub">
            {formatMoney(data.chartData.reduce((sum, bar) => sum + bar.amount, 0))} raised in the last {range} days
          </p>
          <div className="ad-chart" style={{ height: 270 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.chartData}
                margin={{ top: 10, right: 8, left: -8, bottom: 0 }}
                barCategoryGap={range === 30 ? "18%" : "30%"}
              >
                <CartesianGrid stroke="#eef2f7" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#6b7790", fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={24}
                />
                <YAxis
                  tick={{ fill: "#6b7790", fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={shortMoney}
                  width={56}
                />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(31,111,174,0.06)" }} />
                <Bar dataKey="amount" name="Donations" fill="#1f6fae" radius={[4, 4, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="By cause" action={<span className="ad-muted ad-small">All time · completed</span>}>
          <div className="ad-donut">
            <div className="ad-chart" style={{ height: 190 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.byCause}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={58}
                    outerRadius={84}
                    paddingAngle={2}
                    stroke="#fff"
                    strokeWidth={2}
                  >
                    {data.byCause.map((item) => (
                      <Cell key={item.name} fill={CAUSE_COLORS[item.name]} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="ad-donut__center">
                <small>Total</small>
                <strong>{shortMoney(data.causeTotal)}</strong>
              </div>
            </div>
            <ul className="ad-legend">
              {data.byCause.map((item) => (
                <li key={item.name}>
                  <i style={{ background: CAUSE_COLORS[item.name] }} />
                  <span>{item.name}</span>
                  <b>{formatMoney(item.value)}</b>
                  <em>{data.causeTotal ? Math.round((item.value / data.causeTotal) * 100) : 0}%</em>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>

      {/* ===== RECENT DONATIONS + VOLUNTEERS ===== */}
      <div className="ad-grid ad-grid--2-1">
        <Card
          title="Recent donations"
          action={
            <Link to="/admin/donations" className="ad-link">
              View all <ArrowUpRight size={14} />
            </Link>
          }
          pad={false}
        >
          <div className="ad-tablewrap">
            <table className="ad-table">
              <thead>
                <tr>
                  <th>Donor</th>
                  <th>Cause</th>
                  <th>Method</th>
                  <th>Date</th>
                  <th className="ad-r">Amount</th>
                </tr>
              </thead>
              <tbody>
                {data.recentDonations.map((donation) => (
                  <tr key={donation.id} className="is-clickable" onClick={() => navigate(`/admin/donations?id=${donation.id}`)}>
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
                      <span className="ad-dot" style={{ "--c": CAUSE_COLORS[donation.cause] }} />
                      {donation.cause}
                    </td>
                    <td className="ad-muted">
                      {donation.paymentMethod}
                      {donation.upiApp ? ` · ${donation.upiApp}` : ""}
                    </td>
                    <td className="ad-muted">{timeAgo(donation.paymentDate)}</td>
                    <td className="ad-r">
                      <strong>{formatMoney(donation.amount)}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card
          title="Volunteers waiting"
          action={
            <Link to="/admin/volunteers" className="ad-link">
              All <ArrowUpRight size={14} />
            </Link>
          }
        >
          {data.pendingVolunteers.length === 0 ? (
            <EmptyState title="All caught up" text="New applications from the Volunteer page will appear here." />
          ) : (
            <ul className="ad-list">
              {data.pendingVolunteers.slice(0, 4).map((volunteer) => (
                <li key={volunteer.id}>
                  <Avatar name={volunteer.name} size={36} />
                  <div className="ad-list__main">
                    <strong>{volunteer.name}</strong>
                    <small>
                      {volunteer.interest} · {volunteer.city}
                    </small>
                  </div>
                  <div className="ad-list__actions">
                    <button
                      type="button"
                      className="ad-iconbtn ad-iconbtn--ok"
                      onClick={() => updateVolunteer(volunteer, "Approved")}
                      aria-label={`Approve ${volunteer.name}`}
                    >
                      <Check size={16} />
                    </button>
                    <button
                      type="button"
                      className="ad-iconbtn ad-iconbtn--no"
                      onClick={() => updateVolunteer(volunteer, "Rejected")}
                      aria-label={`Reject ${volunteer.name}`}
                    >
                      <X size={16} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* ===== CAMPAIGNS, EVENTS, INBOX ===== */}
      <div className="ad-grid ad-grid--3">
        <Card
          title="Campaign progress"
          action={
            <Link to="/admin/campaigns" className="ad-link">
              Manage <ArrowUpRight size={14} />
            </Link>
          }
        >
          <ul className="ad-camps">
            {data.activeCampaigns.slice(0, 5).map((campaign) => {
              const percent = Math.round((campaign.raised / campaign.goal) * 100);
              return (
                <li key={campaign.id}>
                  <div className="ad-camps__top">
                    <strong>{campaign.title}</strong>
                    <span>{percent}%</span>
                  </div>
                  <ProgressBar value={percent} tone={percent >= 100 ? "green" : undefined} />
                  <small>
                    {formatMoney(campaign.raised)} of {formatMoney(campaign.goal)} · {daysLeft(campaign.endDate)} days left
                  </small>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card
          title="Upcoming events"
          action={
            <Link to="/admin/events" className="ad-link">
              All <ArrowUpRight size={14} />
            </Link>
          }
        >
          {data.upcomingEvents.length === 0 ? (
            <EmptyState title="No upcoming events" />
          ) : (
            <ul className="ad-events">
              {data.upcomingEvents.map((event) => {
                const date = new Date(event.date);
                return (
                  <li key={event.id}>
                    <div className="ad-datebox">
                      <b>{date.getDate()}</b>
                      <span>{date.toLocaleString("en", { month: "short" })}</span>
                    </div>
                    <div>
                      <strong>{event.title}</strong>
                      <small>
                        <CalendarDays size={12} /> {event.time} · {event.place}
                      </small>
                      <ProgressBar value={(event.registered / event.volunteersNeeded) * 100} />
                      <small>
                        {event.registered}/{event.volunteersNeeded} volunteers
                      </small>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card
          title="Inbox"
          action={
            <Link to="/admin/messages" className="ad-link">
              Open <ArrowUpRight size={14} />
            </Link>
          }
        >
          {data.unreadMessages.length === 0 ? (
            <EmptyState title="Inbox zero" text="Messages from the Contact form will appear here." />
          ) : (
            <ul className="ad-list">
              {data.unreadMessages.slice(0, 4).map((message) => (
                <li key={message.id} className="is-clickable" onClick={() => navigate(`/admin/messages?id=${message.id}`)}>
                  <span className="ad-list__icon">
                    <Mail size={16} />
                  </span>
                  <div className="ad-list__main">
                    <strong>
                      {message.name} <Badge tone="blue">{message.subject || "General"}</Badge>
                    </strong>
                    <small className="ad-ellipsis">{message.message}</small>
                  </div>
                  <small className="ad-muted">{timeAgo(message.createdAt)}</small>
                </li>
              ))}
            </ul>
          )}

          {data.activity.length > 0 && (
            <>
              <h3 className="ad-subhead">Recent activity</h3>
              <ul className="ad-feed">
                {data.activity.map((item) => (
                  <li key={item.id} className={`ad-feed__item--${item.type}`}>
                    <span />
                    <p>
                      {item.text}
                      <small>{timeAgo(item.at)}</small>
                    </p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
      </div>

      <p className="ad-footnote">
        Figures include sample records for preview. Remove them any time in Settings → Data. Last refreshed{" "}
        {formatDate(new Date().toISOString(), true)}.
      </p>
    </div>
  );
}

export default Dashboard;
