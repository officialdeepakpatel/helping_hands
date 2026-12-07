import { useState, useMemo } from "react";
import {
  ExternalLink, Plus, Clock, MapPin, Users, Pencil, Trash2, Copy, Search, CalendarDays,
  UserPlus, Download, Phone, Ban, RotateCcw, CheckCircle2, Eye, EyeOff, ImagePlus, ClipboardList,
} from "lucide-react";
import {
  PageHeader, Badge, EmptyState, ProgressBar, Tabs, Modal, Drawer, ConfirmDialog, Field, Toggle,
  StatCard, useToast, useStoreVersion,
} from "./AdminUI";
import { getEvents, saveEvents, getVolunteers, logActivity, makeId } from "../../data/storage";
import { DEFAULT_EVENTS } from "../../data/sampleData";
import { formatDate, downloadCsv, readImageFile } from "../../utils/adminHelpers";
import "./AdminEvents.css";

export const EVENT_TYPES = ["Food Drive", "Health Camp", "Plantation", "Education", "Relief", "Fundraiser", "Other"];

// Ready-made pictures the admin can pick (from public/images).
const EVENT_IMAGES = [
  "images/food1.webp", "images/healthcare1.webp", "images/Education1.webp", "images/flood1.webp",
  "images/voluteer1.webp", "images/voluteer2.webp", "images/voluteer3.webp", "images/voluteer4.webp",
  "images/about2.webp", "images/about3.webp",
];

const DEMO_EVENT_IDS = new Set(DEFAULT_EVENTS.map((e) => String(e.id)));

const STATUS_TONE = { Upcoming: "blue", Completed: "green", Cancelled: "red" };

// Local date as "YYYY-MM-DD" (toISOString would give the UTC date).
const dayText = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

// A blank event for the "New event" form (two weeks from today).
function newEvent() {
  return {
    id: "",
    title: "",
    type: "Food Drive",
    date: dayText(new Date(Date.now() + 14 * 86400000)),
    time: "10:00 AM – 2:00 PM",
    place: "Ahmedabad, Gujarat",
    description: "",
    image: "",
    volunteersNeeded: 20,
    registered: 0,
    contactName: "",
    contactPhone: "",
    status: "Upcoming",
    published: true,
    attendees: [],
  };
}

const attendeesOf = (event) => (Array.isArray(event.attendees) ? event.attendees : []);

/* ================================
   ADMIN → EVENTS
   Create, edit, duplicate, publish/hide, cancel/restore, complete and delete events,
   and manage who registered (add, mark attended, remove, export CSV).
================================ */
function AdminEvents() {
  const storeVersion = useStoreVersion();
  const toast = useToast();

  const [tab, setTab] = useState("upcoming");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [editing, setEditing] = useState(null);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [peopleFor, setPeopleFor] = useState(null); // event id whose registrations are open
  const [newPerson, setNewPerson] = useState({ name: "", phone: "", email: "" });
  const [personError, setPersonError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [clearDemo, setClearDemo] = useState(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const events = useMemo(() => getEvents(), [storeVersion]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const volunteers = useMemo(() => getVolunteers(), [storeVersion]);

  const todayText = dayText(new Date());
  const isPast = (e) => e.date < todayText;
  const statusOf = (e) => (e.status === "Cancelled" ? "Cancelled" : e.status === "Completed" || isPast(e) ? "Completed" : "Upcoming");
  const isUpcoming = (e) => statusOf(e) === "Upcoming";

  const q = search.trim().toLowerCase();
  const visible = events
    .filter((e) => {
      if (tab === "upcoming" && !isUpcoming(e)) return false;
      if (tab === "completed" && statusOf(e) !== "Completed") return false;
      if (tab === "cancelled" && statusOf(e) !== "Cancelled") return false;
      if (tab === "hidden" && e.published !== false) return false;
      if (typeFilter !== "All" && (e.type || "Other") !== typeFilter) return false;
      return !q || `${e.title} ${e.place} ${e.description || ""}`.toLowerCase().includes(q);
    })
    .sort((a, b) => (tab === "upcoming" ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)));

  const upcoming = events.filter(isUpcoming);
  const openSpots = upcoming.reduce((sum, e) => sum + Math.max((Number(e.volunteersNeeded) || 0) - (Number(e.registered) || 0), 0), 0);
  const websiteSignups = events.reduce((sum, e) => sum + attendeesOf(e).length, 0);
  const next = [...upcoming].sort((a, b) => a.date.localeCompare(b.date))[0];

  // Saves one event (by id) with a change function.
  const updateEvent = (id, change) => saveEvents(getEvents().map((e) => (e.id === id ? change(e) : e)));

  const handleSubmit = () => {
    const newErrors = {};
    if (!editing.title.trim()) newErrors.title = "Add a title.";
    if (!editing.date) newErrors.date = "Choose a date.";
    if (!editing.place.trim()) newErrors.place = "Add a location.";
    if (editing.contactPhone && !/^[6-9]\d{9}$/.test(editing.contactPhone)) newErrors.contactPhone = "Enter a 10-digit mobile number.";
    if (Number(editing.volunteersNeeded) < 0) newErrors.volunteersNeeded = "Cannot be negative.";
    setErrors(newErrors);
    if (Object.keys(newErrors).length) return;

    const event = {
      ...editing,
      title: editing.title.trim(),
      place: editing.place.trim(),
      description: (editing.description || "").trim(),
      volunteersNeeded: Number(editing.volunteersNeeded) || 0,
      registered: Math.max(Number(editing.registered) || 0, attendeesOf(editing).length),
    };

    if (event.id) {
      saveEvents(events.map((e) => (e.id === event.id ? event : e)));
      toast("Event updated");
    } else {
      event.id = makeId("e");
      saveEvents([...events, event]);
      logActivity(`Created event “${event.title}”`, "event");
      toast(event.published === false ? "Event saved (hidden from website)" : "Event created and shown on the website");
    }
    setEditing(null);
  };

  const updateField = (name) => (event) => setEditing((current) => ({ ...current, [name]: event.target.value }));

  const duplicate = (event) => {
    setErrors({});
    setEditing({ ...event, id: "", title: `${event.title} (copy)`, registered: 0, attendees: [], status: "Upcoming", date: dayText(new Date(Date.now() + 14 * 86400000)) });
  };

  const uploadImage = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await readImageFile(file, 1600, 1200);
      setEditing((current) => ({ ...current, image: url }));
      toast("Picture added from gallery");
    } catch (error) {
      toast(error.message, "error");
    } finally {
      setUploading(false);
    }
  };

  /* ----- registrations ----- */
  const peopleEvent = peopleFor ? events.find((e) => e.id === peopleFor) : null;

  const addPerson = (e) => {
    e.preventDefault();
    const name = newPerson.name.trim();
    const phone = newPerson.phone.trim();
    if (name.length < 2) return setPersonError("Enter a name.");
    if (!/^[6-9]\d{9}$/.test(phone)) return setPersonError("Enter a 10-digit mobile number.");
    if (attendeesOf(peopleEvent).some((a) => a.phone === phone)) return setPersonError("This number is already registered.");
    updateEvent(peopleEvent.id, (ev) => ({
      ...ev,
      registered: (Number(ev.registered) || 0) + 1,
      attendees: [...attendeesOf(ev), { id: makeId("at"), name, phone, email: newPerson.email.trim(), at: new Date().toISOString(), addedBy: "admin" }],
    }));
    setNewPerson({ name: "", phone: "", email: "" });
    setPersonError("");
    toast(`${name} added`);
  };

  const removePerson = (person) => {
    updateEvent(peopleEvent.id, (ev) => ({
      ...ev,
      registered: Math.max((Number(ev.registered) || 0) - 1, 0),
      attendees: attendeesOf(ev).filter((a) => a.id !== person.id),
    }));
    toast(`${person.name} removed`);
  };

  const toggleAttended = (person) =>
    updateEvent(peopleEvent.id, (ev) => ({
      ...ev,
      attendees: attendeesOf(ev).map((a) => (a.id === person.id ? { ...a, attended: !a.attended } : a)),
    }));

  const exportPeople = () => {
    const rows = attendeesOf(peopleEvent).map((a) => ({
      Name: a.name, Mobile: a.phone, Email: a.email || "", "Joined on": formatDate(a.at, true),
      Source: a.addedBy === "admin" ? "Added by admin" : "Website", Attended: a.attended ? "Yes" : "No",
    }));
    if (!downloadCsv(`${peopleEvent.title.replace(/\W+/g, "-")}-registrations.csv`, rows)) toast("Nothing to export", "error");
  };

  return (
    <div className="ad-page">
      <PageHeader
        title="Events"
        subtitle="Everything here shows on the website's Events page and the home page. Hidden events stay only in the admin panel."
        actions={
          <>
            <a className="ad-btn ad-btn--ghost" href="#/events">
              <ExternalLink size={15} /> View on site
            </a>
            {events.some((e) => DEMO_EVENT_IDS.has(String(e.id))) && (
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => setClearDemo(true)}>
                <Trash2 size={15} /> Remove demo events
              </button>
            )}
            <button type="button" className="ad-btn ad-btn--primary" onClick={() => { setErrors({}); setEditing(newEvent()); }}>
              <Plus size={16} /> New event
            </button>
          </>
        }
      />

      <div className="ad-stats">
        <StatCard icon={CalendarDays} label="Upcoming events" value={upcoming.length} tone="blue" hint={next ? `Next: ${formatDate(next.date)}` : "None planned"} />
        <StatCard icon={Users} label="Volunteers registered" value={upcoming.reduce((s, e) => s + (Number(e.registered) || 0), 0)} tone="teal" hint="For upcoming events" />
        <StatCard icon={ClipboardList} label="Open spots" value={openSpots} tone="amber" hint="Still needed" />
        <StatCard icon={UserPlus} label="Website sign-ups" value={websiteSignups} tone="violet" hint="All events" />
      </div>

      <div className="ad-toolbar">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: "upcoming", label: "Upcoming", count: upcoming.length },
            { value: "completed", label: "Completed", count: events.filter((e) => statusOf(e) === "Completed").length },
            { value: "cancelled", label: "Cancelled", count: events.filter((e) => statusOf(e) === "Cancelled").length },
            { value: "hidden", label: "Hidden", count: events.filter((e) => e.published === false).length },
            { value: "all", label: "All", count: events.length },
          ]}
        />
        <div className="ad-evtools">
          <select aria-label="Event type" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="All">All types</option>
            {EVENT_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
          <label className="ad-search ad-search--sm">
            <Search size={16} />
            <input type="search" placeholder="Search events" value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
        </div>
      </div>

      {/* ===== EVENT CARDS ===== */}
      {visible.length === 0 ? (
        <div className="ad-card">
          <EmptyState
            title="No events here"
            text="Plan a food drive, health camp or plantation day."
            action={<button type="button" className="ad-btn ad-btn--primary" onClick={() => setEditing(newEvent())}>+ New event</button>}
          />
        </div>
      ) : (
        <div className="ad-eventgrid">
          {visible.map((event) => {
            const date = new Date(`${event.date}T00:00:00`);
            const assigned = volunteers.filter((v) => v.eventId === event.id);
            const percent = event.volunteersNeeded ? (event.registered / event.volunteersNeeded) * 100 : 0;
            const status = statusOf(event);
            const people = attendeesOf(event);

            return (
              <article key={event.id} className={`ad-eventcard ${event.published === false ? "is-hidden" : ""}`}>
                {event.image && <img className="ad-eventcard__img" src={event.image} alt="" />}
                <div className="ad-eventcard__main">
                  <div className="ad-eventcard__date">
                    <b>{String(date.getDate()).padStart(2, "0")}</b>
                    <span>{date.toLocaleString("en", { month: "short" })}</span>
                    <small>{date.getFullYear()}</small>
                  </div>

                  <div className="ad-eventcard__body">
                    <div className="ad-eventcard__top">
                      <h3>{event.title}</h3>
                      <span className="ad-eventcard__badges">
                        {event.published === false && <Badge tone="gray">Hidden</Badge>}
                        <Badge tone={STATUS_TONE[status]}>{status}</Badge>
                      </span>
                    </div>
                    <p className="ad-eventcard__type">{event.type || "Other"}</p>
                    <p><Clock size={14} /> {event.time}</p>
                    <p><MapPin size={14} /> {event.place}</p>
                    {event.contactName && <p><Phone size={14} /> {event.contactName}{event.contactPhone ? ` · ${event.contactPhone}` : ""}</p>}
                    <div className="ad-eventcard__vol">
                      <span><Users size={14} /> {event.registered} / {event.volunteersNeeded} volunteers</span>
                      <b>{Math.round(percent)}%</b>
                    </div>
                    <ProgressBar value={percent} tone={percent >= 100 ? "green" : undefined} />
                    {assigned.length > 0 && <small className="ad-muted">Assigned: {assigned.map((v) => v.name).join(", ")}</small>}
                  </div>
                </div>

                <div className="ad-eventcard__actions">
                  <button type="button" className="ad-btn ad-btn--ghost ad-btn--sm" onClick={() => { setPeopleFor(event.id); setPersonError(""); }}>
                    <Users size={15} /> Registrations ({people.length})
                  </button>
                  <button type="button" className="ad-iconbtn" title="Edit" aria-label={`Edit ${event.title}`} onClick={() => { setErrors({}); setEditing({ ...newEvent(), ...event }); }}>
                    <Pencil size={16} />
                  </button>
                  <button type="button" className="ad-iconbtn" title="Duplicate" aria-label={`Duplicate ${event.title}`} onClick={() => duplicate(event)}>
                    <Copy size={16} />
                  </button>
                  <button
                    type="button"
                    className="ad-iconbtn"
                    title={event.published === false ? "Show on website" : "Hide from website"}
                    aria-label={event.published === false ? "Show on website" : "Hide from website"}
                    onClick={() => { updateEvent(event.id, (e) => ({ ...e, published: e.published === false })); toast(event.published === false ? "Now shown on the website" : "Hidden from the website"); }}
                  >
                    {event.published === false ? <Eye size={16} /> : <EyeOff size={16} />}
                  </button>
                  {status === "Upcoming" && (
                    <button type="button" className="ad-iconbtn" title="Mark completed" aria-label="Mark completed" onClick={() => { updateEvent(event.id, (e) => ({ ...e, status: "Completed" })); toast("Marked as completed"); }}>
                      <CheckCircle2 size={16} />
                    </button>
                  )}
                  {status === "Cancelled" ? (
                    <button type="button" className="ad-iconbtn" title="Restore event" aria-label="Restore event" onClick={() => { updateEvent(event.id, (e) => ({ ...e, status: "Upcoming" })); toast("Event restored"); }}>
                      <RotateCcw size={16} />
                    </button>
                  ) : status === "Upcoming" ? (
                    <button type="button" className="ad-iconbtn" title="Cancel event" aria-label="Cancel event" onClick={() => { updateEvent(event.id, (e) => ({ ...e, status: "Cancelled" })); logActivity(`Cancelled event “${event.title}”`, "event"); toast("Event cancelled"); }}>
                      <Ban size={16} />
                    </button>
                  ) : null}
                  <button type="button" className="ad-iconbtn ad-iconbtn--no" title="Delete" aria-label={`Delete ${event.title}`} onClick={() => setDeleteTarget(event)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* ===== NEW / EDIT FORM ===== */}
      {editing && (
        <Modal
          wide
          title={editing.id ? "Edit event" : "New event"}
          onClose={() => setEditing(null)}
          footer={
            <>
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => setEditing(null)}>Cancel</button>
              <button type="button" className="ad-btn ad-btn--primary" onClick={handleSubmit}>{editing.id ? "Save changes" : "Create event"}</button>
            </>
          }
        >
          <div className="ad-form">
            <Field label="Title" full>
              <input value={editing.title} onChange={updateField("title")} placeholder="e.g. Winter Blanket Drive" />
              {errors.title && <em className="ad-err">{errors.title}</em>}
            </Field>
            <Field label="Event type">
              <select value={editing.type || "Other"} onChange={updateField("type")}>
                {EVENT_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Status">
              <select value={editing.status} onChange={updateField("status")}>
                <option>Upcoming</option>
                <option>Completed</option>
                <option>Cancelled</option>
              </select>
            </Field>
            <Field label="Date">
              <input type="date" value={editing.date} onChange={updateField("date")} />
              {errors.date && <em className="ad-err">{errors.date}</em>}
            </Field>
            <Field label="Time">
              <input value={editing.time} onChange={updateField("time")} placeholder="10:00 AM – 2:00 PM" />
            </Field>
            <Field label="Location" full>
              <input value={editing.place} onChange={updateField("place")} />
              {errors.place && <em className="ad-err">{errors.place}</em>}
            </Field>
            <Field label="Description (shown on the website)" full>
              <textarea rows={3} value={editing.description || ""} onChange={updateField("description")} placeholder="What will volunteers do? What should they bring?" />
            </Field>
            <Field label="Volunteers needed">
              <input type="number" min="0" value={editing.volunteersNeeded} onChange={updateField("volunteersNeeded")} />
              {errors.volunteersNeeded && <em className="ad-err">{errors.volunteersNeeded}</em>}
            </Field>
            <Field label="Registered so far" hint={`${attendeesOf(editing).length} signed up from the website / admin list`}>
              <input type="number" min="0" value={editing.registered} onChange={updateField("registered")} />
            </Field>
            <Field label="Event lead (name)">
              <input value={editing.contactName || ""} onChange={updateField("contactName")} placeholder="e.g. Priya Shah" />
            </Field>
            <Field label="Lead's mobile">
              <input inputMode="numeric" maxLength={10} value={editing.contactPhone || ""} onChange={(e) => setEditing((c) => ({ ...c, contactPhone: e.target.value.replace(/\D/g, "") }))} placeholder="10-digit mobile" />
              {errors.contactPhone && <em className="ad-err">{errors.contactPhone}</em>}
            </Field>

            <Field label="Event picture" full>
              <div className="ad-evpic">
                {editing.image ? <img className="ad-evpic__preview" src={editing.image} alt="Selected event" /> : <div className="ad-evpic__preview ad-evpic__preview--empty">No picture yet</div>}
                <div className="ad-evpic__right">
                  <label className={`ad-btn ad-btn--ghost ad-gallerybtn ${uploading ? "is-busy" : ""}`}>
                    <ImagePlus size={16} /> {uploading ? "Loading…" : "Choose from gallery"}
                    <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; uploadImage(f); }} />
                  </label>
                  <small className="ad-muted">Your own photo is shown as it is. Or pick a sample picture:</small>
                  <div className="ad-imgpick ad-imgpick--photo">
                    {EVENT_IMAGES.map((src) => (
                      <button key={src} type="button" className={editing.image === src ? "is-active" : ""} onClick={() => setEditing((c) => ({ ...c, image: src }))}>
                        <img src={src} alt="" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </Field>

            <div className="ad-field ad-field--full">
              <Toggle checked={editing.published !== false} onChange={(v) => setEditing((c) => ({ ...c, published: v }))} label="Show this event on the website" />
            </div>
          </div>
        </Modal>
      )}

      {/* ===== REGISTRATIONS ===== */}
      {peopleEvent && (
        <Drawer
          title={`Registrations · ${peopleEvent.title}`}
          onClose={() => setPeopleFor(null)}
          footer={
            <>
              <button type="button" className="ad-btn ad-btn--ghost" onClick={exportPeople}><Download size={15} /> Export CSV</button>
              <button type="button" className="ad-btn ad-btn--primary" onClick={() => setPeopleFor(null)}>Done</button>
            </>
          }
        >
          <p className="ad-muted">
            {formatDate(peopleEvent.date)} · {peopleEvent.place} · {peopleEvent.registered} / {peopleEvent.volunteersNeeded} volunteers
          </p>

          <form className="ad-evadd" onSubmit={addPerson} noValidate>
            <strong>Add a volunteer</strong>
            <input placeholder="Name" value={newPerson.name} onChange={(e) => setNewPerson({ ...newPerson, name: e.target.value })} />
            <input placeholder="Mobile" inputMode="numeric" maxLength={10} value={newPerson.phone} onChange={(e) => setNewPerson({ ...newPerson, phone: e.target.value.replace(/\D/g, "") })} />
            <input placeholder="Email (optional)" type="email" value={newPerson.email} onChange={(e) => setNewPerson({ ...newPerson, email: e.target.value })} />
            {personError && <em className="ad-err">{personError}</em>}
            <button type="submit" className="ad-btn ad-btn--primary ad-btn--sm"><UserPlus size={15} /> Add</button>
          </form>

          {attendeesOf(peopleEvent).length === 0 ? (
            <EmptyState title="No one yet" text="People who click “Join event” on the website appear here." />
          ) : (
            <ul className="ad-evpeople">
              {attendeesOf(peopleEvent).map((p) => (
                <li key={p.id}>
                  <div>
                    <strong>{p.name}</strong>
                    <small>
                      {p.phone}{p.email ? ` · ${p.email}` : ""} · {p.addedBy === "admin" ? "added by admin" : "website"} · {formatDate(p.at)}
                    </small>
                  </div>
                  <label className="ad-evpeople__att">
                    <input type="checkbox" checked={!!p.attended} onChange={() => toggleAttended(p)} /> Attended
                  </label>
                  <a className="ad-iconbtn" href={`tel:${p.phone}`} title={`Call ${p.phone}`} aria-label={`Call ${p.name}`}><Phone size={15} /></a>
                  <button type="button" className="ad-iconbtn ad-iconbtn--no" title="Remove" aria-label={`Remove ${p.name}`} onClick={() => removePerson(p)}><Trash2 size={15} /></button>
                </li>
              ))}
            </ul>
          )}
        </Drawer>
      )}

      {clearDemo && (
        <ConfirmDialog
          title="Remove all demo events?"
          text="The sample events that came with the project are deleted from the website and the database. Events you created yourself stay."
          confirmLabel="Remove demo events"
          onConfirm={() => {
            saveEvents(events.filter((e) => !DEMO_EVENT_IDS.has(String(e.id))));
            logActivity("Removed the demo events", "event");
            toast("Demo events removed");
          }}
          onClose={() => setClearDemo(false)}
        />
      )}

      {/* ===== DELETE CONFIRM ===== */}
      {deleteTarget && (
        <ConfirmDialog
          title={`Delete “${deleteTarget.title}”?`}
          text={`Scheduled for ${formatDate(deleteTarget.date)}. It and its ${attendeesOf(deleteTarget).length} registrations will be removed. To keep the record, cancel or hide it instead.`}
          onConfirm={() => {
            saveEvents(events.filter((e) => e.id !== deleteTarget.id));
            logActivity(`Deleted event “${deleteTarget.title}”`, "event");
            toast("Event deleted");
          }}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}

export default AdminEvents;
