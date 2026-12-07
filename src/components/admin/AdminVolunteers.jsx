import { useState, useMemo } from "react";
import { Search, Download, Check, X, Mail, Phone, CalendarDays } from "lucide-react";
import {
  PageHeader,
  Card,
  Badge,
  Avatar,
  EmptyState,
  Tabs,
  Drawer,
  DetailsList,
  Field,
  Pager,
  usePagination,
  useToast,
  useStoreVersion,
} from "./AdminUI";
import { getVolunteers, saveVolunteers, getEvents, saveEvents, logActivity } from "../../data/storage";
import { formatDate, timeAgo, copyText, downloadCsv } from "../../utils/adminHelpers";
import "./AdminVolunteers.css";

function AdminVolunteers() {
  const storeVersion = useStoreVersion();
  const toast = useToast();

  const [tab, setTab] = useState("Pending");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [openId, setOpenId] = useState(null);
  const [assignEventId, setAssignEventId] = useState("");

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const volunteers = useMemo(() => getVolunteers(), [storeVersion]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const events = useMemo(() => getEvents().filter((e) => e.status !== "Cancelled"), [storeVersion]);

  const roles = [...new Set(volunteers.map((v) => v.interest).filter(Boolean))];

  const visible = volunteers
    .filter((v) => tab === "all" || v.status === tab)
    .filter((v) => role === "all" || v.interest === role)
    .filter((v) => {
      const text = search.trim().toLowerCase();
      return !text || [v.name, v.email, v.city, v.skills].some((value) => String(value || "").toLowerCase().includes(text));
    })
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

  const { slice, pager } = usePagination(visible, 10);
  const countByStatus = (status) => volunteers.filter((v) => v.status === status).length;
  const openVolunteer = volunteers.find((v) => v.id === openId);

  // Save changes to one volunteer and show a message.
  const updateVolunteer = (volunteer, changes, message) => {
    saveVolunteers(volunteers.map((v) => (v.id === volunteer.id ? { ...v, ...changes } : v)));
    toast(message);
  };

  const setStatus = (volunteer, status) => {
    updateVolunteer(volunteer, { status }, `${volunteer.name} ${status === "Approved" ? "approved" : "rejected"}`);
    logActivity(`${status} volunteer ${volunteer.name}`, "volunteer");
  };

  const assignToEvent = (volunteer) => {
    const event = events.find((e) => e.id === assignEventId);
    if (!event) return;

    updateVolunteer(volunteer, { eventId: event.id, status: "Approved" }, `${volunteer.name} assigned to ${event.title}`);
    saveEvents(getEvents().map((e) => (e.id === event.id ? { ...e, registered: e.registered + 1 } : e)));
    logActivity(`Assigned ${volunteer.name} to ${event.title}`, "volunteer");
    setAssignEventId("");
  };

  const handleExport = () => {
    const ok = downloadCsv(
      "volunteers.csv",
      visible.map((v) => ({
        Name: v.name,
        Email: v.email,
        Phone: v.phone,
        City: v.city,
        Interest: v.interest,
        Availability: v.availability,
        Skills: v.skills,
        Status: v.status,
        Applied: formatDate(v.submittedAt),
      })),
    );
    toast(ok ? `Exported ${visible.length} volunteers` : "Export failed", ok ? "success" : "error");
  };

  return (
    <div className="ad-page">
      <PageHeader
        title="Volunteers"
        subtitle="Applications from the website's Volunteer page. Approve, reject or assign to an event."
        actions={
          <button type="button" className="ad-btn ad-btn--ghost" onClick={handleExport}>
            <Download size={16} /> Export CSV
          </button>
        }
      />

      <div className="ad-toolbar">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: "Pending", label: "Pending", count: countByStatus("Pending") },
            { value: "Approved", label: "Approved", count: countByStatus("Approved") },
            { value: "Rejected", label: "Rejected", count: countByStatus("Rejected") },
            { value: "all", label: "All", count: volunteers.length },
          ]}
        />
        <div className="ad-toolbar__right">
          <select id="ad-vol-interest" value={role} onChange={(event) => setRole(event.target.value)} aria-label="Interest">
            <option value="all">All roles</option>
            {roles.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
          <label className="ad-search ad-search--sm">
            <Search size={16} />
            <input
              id="ad-vol-search"
              type="search"
              placeholder="Search name, city or skill"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>
      </div>

      <Card pad={false}>
        {visible.length === 0 ? (
          <EmptyState
            title={tab === "Pending" ? "No applications waiting" : "No volunteers here"}
            text="New applications from the Volunteer page appear here instantly."
          />
        ) : (
          <>
            <div className="ad-tablewrap">
              <table className="ad-table">
                <thead>
                  <tr>
                    <th>Volunteer</th>
                    <th>Role</th>
                    <th>Availability</th>
                    <th>City</th>
                    <th>Applied</th>
                    <th>Status</th>
                    <th className="ad-r">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {slice.map((volunteer) => (
                    <tr key={volunteer.id} className="is-clickable" onClick={() => setOpenId(volunteer.id)}>
                      <td>
                        <div className="ad-person">
                          <Avatar name={volunteer.name} size={32} />
                          <div>
                            <strong>{volunteer.name}</strong>
                            <small>{volunteer.email}</small>
                          </div>
                        </div>
                      </td>
                      <td>{volunteer.interest || "—"}</td>
                      <td className="ad-muted">{volunteer.availability || "—"}</td>
                      <td className="ad-muted">{volunteer.city || "—"}</td>
                      <td className="ad-muted">{timeAgo(volunteer.submittedAt)}</td>
                      <td>
                        <Badge>{volunteer.status}</Badge>
                      </td>
                      <td className="ad-r" onClick={(event) => event.stopPropagation()}>
                        {volunteer.status === "Pending" ? (
                          <div className="ad-rowactions">
                            <button type="button" className="ad-btn ad-btn--ok ad-btn--sm" onClick={() => setStatus(volunteer, "Approved")}>
                              <Check size={14} /> Approve
                            </button>
                            <button
                              type="button"
                              className="ad-iconbtn ad-iconbtn--no"
                              onClick={() => setStatus(volunteer, "Rejected")}
                              aria-label={`Reject ${volunteer.name}`}
                            >
                              <X size={16} />
                            </button>
                          </div>
                        ) : (
                          <button type="button" className="ad-link" onClick={() => setOpenId(volunteer.id)}>
                            View
                          </button>
                        )}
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

      {/* ===== APPLICATION DRAWER ===== */}
      {openVolunteer && (
        <Drawer
          title="Volunteer application"
          onClose={() => setOpenId(null)}
          footer={
            openVolunteer.status === "Pending" ? (
              <>
                <button type="button" className="ad-btn ad-btn--ghost" onClick={() => setStatus(openVolunteer, "Rejected")}>
                  <X size={15} /> Reject
                </button>
                <button type="button" className="ad-btn ad-btn--ok" onClick={() => setStatus(openVolunteer, "Approved")}>
                  <Check size={15} /> Approve
                </button>
              </>
            ) : (
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => setStatus(openVolunteer, "Pending")}>
                Move back to pending
              </button>
            )
          }
        >
          <div className="ad-drawer__hero">
            <Avatar name={openVolunteer.name} size={52} />
            <div>
              <strong>{openVolunteer.name}</strong>
              <small>{openVolunteer.city}</small>
            </div>
            <Badge>{openVolunteer.status}</Badge>
          </div>

          <div className="ad-contactbtns">
            <button
              type="button"
              className="ad-btn ad-btn--ghost ad-btn--sm"
              onClick={async () => toast((await copyText(openVolunteer.email)) ? "Email address copied" : "Could not copy")}
            >
              <Mail size={14} /> {openVolunteer.email}
            </button>
            {openVolunteer.phone && (
              <button
                type="button"
                className="ad-btn ad-btn--ghost ad-btn--sm"
                onClick={async () => toast((await copyText(openVolunteer.phone)) ? "Phone number copied" : "Could not copy")}
              >
                <Phone size={14} /> {openVolunteer.phone}
              </button>
            )}
          </div>

          <DetailsList
            items={[
              ["Email", openVolunteer.email],
              ["Role", openVolunteer.interest],
              ["Availability", openVolunteer.availability],
              ["Skills", openVolunteer.skills || "—"],
              ["Applied", formatDate(openVolunteer.submittedAt, true)],
              openVolunteer.eventId && [
                "Assigned to",
                events.find((e) => e.id === openVolunteer.eventId)?.title || "—",
              ],
            ]}
          />

          {openVolunteer.message && (
            <div className="ad-quote">
              <small>Why they want to volunteer</small>
              <p>“{openVolunteer.message}”</p>
            </div>
          )}

          <div className="ad-assign">
            <Field label="Assign to an event">
              <div className="ad-assign__row">
                <select id="ad-vol-assign" value={assignEventId} onChange={(event) => setAssignEventId(event.target.value)}>
                  <option value="">Choose event…</option>
                  {events.map((e) => (
                    <option key={e.id} value={e.id}>
                      {`${e.title} · ${formatDate(e.date)}`}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="ad-btn ad-btn--primary ad-btn--sm"
                  disabled={!assignEventId}
                  onClick={() => assignToEvent(openVolunteer)}
                >
                  <CalendarDays size={14} /> Assign
                </button>
              </div>
            </Field>
          </div>
        </Drawer>
      )}
    </div>
  );
}

export default AdminVolunteers;
