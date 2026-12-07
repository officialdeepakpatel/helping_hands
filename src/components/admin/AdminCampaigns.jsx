import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, ExternalLink, Plus, Star, Pencil, Pause, Play, Trash2, ImagePlus } from "lucide-react";
import {
  PageHeader,
  Badge,
  EmptyState,
  ProgressBar,
  Tabs,
  Modal,
  ConfirmDialog,
  Field,
  Toggle,
  useToast,
  useStoreVersion,
} from "./AdminUI";
import { getCampaigns, saveCampaigns, logActivity, makeId } from "../../data/storage";
import { CAUSES, DEFAULT_CAMPAIGNS, READY_CAMPAIGNS } from "../../data/sampleData";

// Ids of the demo campaigns that come with the project.
const DEMO_IDS = new Set(DEFAULT_CAMPAIGNS.map((c) => String(c.id)));
import { formatMoney, readImageFile } from "../../utils/adminHelpers";
import { daysLeft, photoFallback } from "../../utils/helpers";
import "./AdminCampaigns.css";

// Pictures the admin can choose from.
const cardImages = [
  "images/campaign1.webp",
  "images/campaign2.webp",
  "images/campaign3.webp",
  "images/campaign4.webp",
  "images/hero2.webp",
  "images/voluteer1.webp",
  "images/voluteer2.webp",
  "images/voluteer3.webp",
  "images/voluteer4.webp",
];

const homePhotos = [
  "images/Education1.webp",
  "images/food1.webp",
  "images/healthcare1.webp",
  "images/flood1.webp",
  "images/aboutvolunteer.webp",
];

const categories = ["Education", "Food", "Healthcare", "Children", "Community"];

// A blank campaign for the "New campaign" form (ends in 30 days).
function newCampaign() {
  const endDate = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
  return {
    id: "",
    title: "",
    category: "Education",
    donateCause: "Education",
    image: "",
    photo: "",
    description: "",
    raised: 0,
    goal: 100000,
    supporters: 0,
    endDate,
    status: "Active",
    featured: true, // new campaigns show on the home page straight away
  };
}

/* "Upload from gallery" tile: picks a photo from the computer / phone,
   makes it smaller and returns it as a data URL. */
function UploadTile({ id, onPicked, onError, size }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <>
      <label htmlFor={id} className={`ad-imgpick__upload ${busy ? "is-busy" : ""}`} title="Upload from gallery">
        <ImagePlus size={18} />
        <span>{busy ? "Loading…" : "Choose from gallery"}</span>
        <input
          id={id}
          type="file"
          accept="image/*"
          hidden
          onChange={async (event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            setBusy(true);
            setError("");
            try {
              onPicked(await readImageFile(file, size[0], size[1]));
            } catch (err) {
              setError(err.message);
              onError(err.message);
            } finally {
              setBusy(false);
            }
          }}
        />
      </label>
      {error && (
        <p className="ad-imgpick__err" role="alert">
          {error}
        </p>
      )}
    </>
  );
}

function AdminCampaigns() {
  const storeVersion = useStoreVersion();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [tab, setTab] = useState("Active");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null); // campaign being edited (or null)
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [clearDemo, setClearDemo] = useState(false);

  // The dashboard button links here with ?new=1
  useEffect(() => {
    if (searchParams.get("new")) {
      setEditing(newCampaign());
      searchParams.delete("new");
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const campaigns = useMemo(() => getCampaigns(), [storeVersion]);

  const counts = useMemo(() => {
    const result = { all: campaigns.length };
    ["Active", "Paused", "Draft", "Closed"].forEach((status) => {
      result[status] = campaigns.filter((c) => c.status === status).length;
    });
    return result;
  }, [campaigns]);

  const visible = campaigns
    .filter((c) => tab === "all" || c.status === tab)
    .filter((c) => !search.trim() || c.title.toLowerCase().includes(search.trim().toLowerCase()));

  const save = (list, message) => {
    if (saveCampaigns(list)) toast(message);
    else toast("Saved for now, but the browser storage is full. Use smaller photos or delete old campaigns.", "error");
  };

  const handleSubmit = () => {
    const newErrors = {};
    if (!editing.title.trim()) newErrors.title = "Give the campaign a title.";
    if (!editing.description.trim()) newErrors.description = "Add a short description for the website.";
    if (Number(editing.goal) <= 0) newErrors.goal = "Goal must be more than ₹0.";
    if (!editing.endDate) newErrors.endDate = "Choose an end date.";
    if (!editing.image) newErrors.image = "Add a photo for the campaign.";

    setErrors(newErrors);
    if (Object.keys(newErrors).length) return;

    const campaign = {
      ...editing,
      goal: Number(editing.goal),
      raised: Number(editing.raised) || 0,
      supporters: Number(editing.supporters) || 0,
    };

    if (campaign.id) {
      save(campaigns.map((c) => (c.id === campaign.id ? campaign : c)), "Campaign updated");
      logActivity(`Updated campaign “${campaign.title}”`, "campaign");
    } else {
      campaign.id = makeId("c");
      campaign.createdAt = new Date().toISOString();
      save([campaign, ...campaigns], "Campaign created and live on the website");
      logActivity(`Created campaign “${campaign.title}”`, "campaign");
    }

    setEditing(null);
  };

  const changeStatus = (campaign, status) => {
    save(
      campaigns.map((c) => (c.id === campaign.id ? { ...c, status } : c)),
      `Campaign ${status.toLowerCase()}`,
    );
    logActivity(`${status} campaign “${campaign.title}”`, "campaign");
  };

  const toggleFeatured = (campaign) =>
    save(
      campaigns.map((c) => (c.id === campaign.id ? { ...c, featured: !c.featured } : c)),
      campaign.featured ? "Removed from home page" : "Featured on the home page",
    );

  // Returns an onChange handler for one form field.
  const updateField = (name) => (eventOrValue) =>
    setEditing((current) => ({
      ...current,
      [name]: eventOrValue && eventOrValue.target ? eventOrValue.target.value : eventOrValue,
    }));

  return (
    <div className="ad-page">
      <PageHeader
        title="Campaigns"
        subtitle="Campaigns here appear on the website's Campaigns and Home pages."
        actions={
          <>
            <a className="ad-btn ad-btn--ghost" href="#/campaigns">
              <ExternalLink size={15} /> View on site
            </a>
            {READY_CAMPAIGNS.some((r) => !campaigns.some((c) => String(c.id) === r.id)) && (
              <button
                type="button"
                className="ad-btn ad-btn--ghost"
                onClick={() => {
                  const have = new Set(campaigns.map((c) => String(c.id)));
                  const add = READY_CAMPAIGNS.filter((r) => !have.has(r.id));
                  save([...add, ...campaigns], `${add.length} ready-made campaigns added`);
                  logActivity(`Added ${add.length} ready-made campaigns`, "campaign");
                }}
              >
                <Plus size={15} /> Add ready-made campaigns
              </button>
            )}
            {campaigns.some((c) => DEMO_IDS.has(String(c.id))) && (
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => setClearDemo(true)}>
                <Trash2 size={15} /> Remove demo campaigns
              </button>
            )}
            <button
              type="button"
              className="ad-btn ad-btn--primary"
              onClick={() => {
                setErrors({});
                setEditing(newCampaign());
              }}
            >
              <Plus size={16} /> New campaign
            </button>
          </>
        }
      />

      <div className="ad-toolbar">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: "Active", label: "Active", count: counts.Active },
            { value: "Paused", label: "Paused", count: counts.Paused },
            { value: "Draft", label: "Drafts", count: counts.Draft },
            { value: "Closed", label: "Closed", count: counts.Closed },
            { value: "all", label: "All", count: counts.all },
          ]}
        />
        <label className="ad-search ad-search--sm">
          <Search size={16} />
          <input
            id="ad-camp-search"
            type="search"
            placeholder="Search campaigns"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
      </div>

      {/* ===== CAMPAIGN CARDS ===== */}
      {visible.length === 0 ? (
        <div className="ad-card">
          <EmptyState
            title="No campaigns here"
            text="Create a campaign to start raising funds."
            action={
              <button type="button" className="ad-btn ad-btn--primary" onClick={() => setEditing(newCampaign())}>
                + New campaign
              </button>
            }
          />
        </div>
      ) : (
        <div className="ad-campgrid">
          {visible.map((campaign) => {
            const percent = Math.round((campaign.raised / campaign.goal) * 100);
            const days = daysLeft(campaign.endDate);

            return (
              <article key={campaign.id} className="ad-campcard">
                <div className="ad-campcard__img">
                  <img src={campaign.image} alt="" onError={photoFallback(campaign)} className={/^(data:|https?:)/.test(campaign.image || "") ? "is-photo" : ""} />
                  <Badge>{campaign.status}</Badge>
                  <button
                    type="button"
                    className={`ad-star ${campaign.featured ? "is-on" : ""}`}
                    onClick={() => toggleFeatured(campaign)}
                    aria-label={campaign.featured ? "Remove from home page" : "Feature on home page"}
                    title={campaign.featured ? "Featured on home page" : "Feature on home page"}
                  >
                    <Star size={16} />
                  </button>
                </div>

                <div className="ad-campcard__body">
                  <small className="ad-campcard__cat">
                    {campaign.category} · donations go to {campaign.donateCause}
                  </small>
                  <h3>{campaign.title}</h3>
                  <div className="ad-campcard__money">
                    <strong>{formatMoney(campaign.raised)}</strong>
                    <span>of {formatMoney(campaign.goal)}</span>
                    <b className={percent >= 100 ? "is-done" : ""}>{percent}%</b>
                  </div>
                  <ProgressBar value={percent} tone={percent >= 100 ? "green" : undefined} />
                  <div className="ad-campcard__meta">
                    <span>{campaign.supporters} supporters</span>
                    <span className={days <= 7 && campaign.status === "Active" ? "is-urgent" : ""}>
                      {days > 0 ? `${days} days left` : "Ended"}
                    </span>
                  </div>
                </div>

                <footer className="ad-campcard__foot">
                  <button
                    type="button"
                    className="ad-btn ad-btn--ghost ad-btn--sm"
                    onClick={() => {
                      setErrors({});
                      setEditing({ ...campaign });
                    }}
                  >
                    <Pencil size={14} /> Edit
                  </button>
                  {campaign.status === "Active" ? (
                    <button type="button" className="ad-btn ad-btn--ghost ad-btn--sm" onClick={() => changeStatus(campaign, "Paused")}>
                      <Pause size={14} /> Pause
                    </button>
                  ) : (
                    <button type="button" className="ad-btn ad-btn--ghost ad-btn--sm" onClick={() => changeStatus(campaign, "Active")}>
                      <Play size={14} /> Publish
                    </button>
                  )}
                  <button
                    type="button"
                    className="ad-iconbtn ad-iconbtn--no"
                    onClick={() => setDeleteTarget(campaign)}
                    aria-label={`Delete ${campaign.title}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </footer>
              </article>
            );
          })}
        </div>
      )}

      {/* ===== NEW / EDIT FORM ===== */}
      {editing && (
        <Modal
          wide
          title={editing.id ? "Edit campaign" : "New campaign"}
          onClose={() => setEditing(null)}
          footer={
            <>
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button type="button" className="ad-btn ad-btn--primary" onClick={handleSubmit}>
                {editing.id ? "Save changes" : "Create campaign"}
              </button>
            </>
          }
        >
          <div className="ad-form">
            <Field label="Title" full>
              <input
                id="cf-title"
                value={editing.title}
                onChange={updateField("title")}
                placeholder="e.g. School Kits for 500 Children"
              />
              {errors.title && <em className="ad-err">{errors.title}</em>}
            </Field>

            <Field label="Description" full hint="Shown on the campaign card and details popup.">
              <textarea id="cf-desc" rows={3} value={editing.description} onChange={updateField("description")} />
              {errors.description && <em className="ad-err">{errors.description}</em>}
            </Field>

            <Field label="Category (filter on website)">
              <select id="cf-cat" value={editing.category} onChange={updateField("category")}>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>

            <Field label="Donations go to">
              <select id="cf-cause" value={editing.donateCause} onChange={updateField("donateCause")}>
                {CAUSES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>

            <Field label="Goal (₹)">
              <input id="cf-goal" type="number" min="1" value={editing.goal} onChange={updateField("goal")} />
              {errors.goal && <em className="ad-err">{errors.goal}</em>}
            </Field>

            <Field label="Raised so far (₹)" hint="Updates automatically as donations arrive.">
              <input id="cf-raised" type="number" min="0" value={editing.raised} onChange={updateField("raised")} />
            </Field>

            <Field label="End date">
              <input id="cf-end" type="date" value={editing.endDate} onChange={updateField("endDate")} />
              {errors.endDate && <em className="ad-err">{errors.endDate}</em>}
            </Field>

            <Field label="Status">
              <select id="cf-status" value={editing.status} onChange={updateField("status")}>
                <option>Active</option>
                <option>Paused</option>
                <option>Draft</option>
                <option>Closed</option>
              </select>
            </Field>

            <Field
              label="Campaign photo"
              hint="Upload your own photo. The same photo is used on the campaign card, in the details popup and on the home page."
              full
            >
              <div className="ad-photo">
                {editing.image ? (
                  <div className="ad-photo__preview">
                    <img src={editing.image} alt="Campaign" />
                  </div>
                ) : (
                  <div className="ad-photo__preview ad-photo__preview--empty">No photo yet</div>
                )}
                <div className="ad-photo__actions">
                  <UploadTile
                    id="cf-card-upload"
                    size={[1600, 1200]}
                    onPicked={(url) => {
                      setEditing((current) => ({ ...current, image: url, photo: url }));
                      toast("Your photo is added");
                    }}
                    onError={(text) => toast(text, "error")}
                  />
                  {editing.image && (
                    <button
                      type="button"
                      className="ad-btn ad-btn--ghost ad-btn--sm"
                      onClick={() => setEditing((current) => ({ ...current, image: "", photo: "" }))}
                    >
                      Remove photo
                    </button>
                  )}
                </div>
              </div>
              {errors.image && <em className="ad-err">{errors.image}</em>}
              <details className="ad-photo__samples">
                <summary>Or use one of the sample pictures</summary>
                <div className="ad-imgpick">
                  {cardImages.map((src) => (
                    <button
                      key={src}
                      type="button"
                      className={editing.image === src ? "is-active" : ""}
                      onClick={() => setEditing((current) => ({ ...current, image: src, photo: current.photo?.startsWith("data:") || !current.photo ? homePhotos[0] : current.photo }))}
                    >
                      <img src={src} alt="" />
                    </button>
                  ))}
                </div>
              </details>
            </Field>

            <div className="ad-field ad-field--full">
              <Toggle
                checked={!!editing.featured}
                onChange={(value) => setEditing((current) => ({ ...current, featured: value }))}
                label="Feature on the home page"
              />
            </div>
          </div>
        </Modal>
      )}

      {/* ===== REMOVE DEMO CAMPAIGNS ===== */}
      {clearDemo && (
        <ConfirmDialog
          title="Remove all demo campaigns?"
          text="The 6 sample campaigns that came with the project are deleted from the website and the database. Campaigns you created yourself stay."
          confirmLabel="Remove demo campaigns"
          onConfirm={() => {
            save(campaigns.filter((c) => !DEMO_IDS.has(String(c.id))), "Demo campaigns removed");
            logActivity("Removed the demo campaigns", "campaign");
          }}
          onClose={() => setClearDemo(false)}
        />
      )}

      {/* ===== DELETE CONFIRM ===== */}
      {deleteTarget && (
        <ConfirmDialog
          title={`Delete “${deleteTarget.title}”?`}
          text="It will disappear from the website. Donation records are kept. To keep it but hide it, choose Pause instead."
          onConfirm={() => {
            save(
              campaigns.filter((c) => c.id !== deleteTarget.id),
              "Campaign deleted",
            );
            logActivity(`Deleted campaign “${deleteTarget.title}”`, "campaign");
          }}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}

export default AdminCampaigns;
