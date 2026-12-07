import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../Header";
import Footer from "../Footer";
import PageHero from "./PageHero";
import { getCampaigns } from "../../../data/storage";
import "./Pages.css";

// Photos from the field (in public/images).
const PHOTOS = [
  { src: "images/Education1.webp", cat: "Education", title: "Evening reading class" },
  { src: "images/campaign1.webp", cat: "Education", title: "School kits for every child" },
  { src: "images/hero1.webp", cat: "Education", title: "Back to school" },
  { src: "images/food1.webp", cat: "Food", title: "Hot meals at the community kitchen" },
  { src: "images/campaign2.webp", cat: "Food", title: "Ration kits for families" },
  { src: "images/healthcare1.webp", cat: "Healthcare", title: "Free health check-up camp" },
  { src: "images/campaign3.webp", cat: "Healthcare", title: "Medicines for the elderly" },
  { src: "images/flood1.webp", cat: "Relief", title: "Flood relief supplies" },
  { src: "images/campaign4.webp", cat: "Relief", title: "Safe shelter after the storm" },
  { src: "images/voluteer1.webp", cat: "Volunteers", title: "Our volunteers at work" },
  { src: "images/voluteer2.webp", cat: "Volunteers", title: "Packing relief kits" },
  { src: "images/voluteer3.webp", cat: "Volunteers", title: "Weekend drive" },
  { src: "images/voluteer4.webp", cat: "Volunteers", title: "Team Helping Hands" },
  { src: "images/aboutvolunteer.webp", cat: "Volunteers", title: "Smiles that keep us going" },
  { src: "images/about1.webp", cat: "Community", title: "Community meeting" },
  { src: "images/about2.webp", cat: "Community", title: "Together for change" },
  { src: "images/about3.webp", cat: "Community", title: "Village visit" },
  { src: "images/about4.webp", cat: "Community", title: "Helping hands, happy faces" },
  { src: "images/hero2.webp", cat: "Community", title: "A brighter tomorrow" },
];

/* ================================
   GALLERY PAGE
   Photo grid with filters and a full-screen viewer.
   Campaign photos uploaded by the admin are added automatically.
================================ */
function Gallery() {
  const [filter, setFilter] = useState("All");
  const [openIndex, setOpenIndex] = useState(-1);

  const photos = useMemo(() => {
    const fromCampaigns = getCampaigns()
      .filter((c) => c.status === "Active" && typeof c.photo === "string" && c.photo.startsWith("data:"))
      .map((c) => ({ src: c.photo, cat: "Campaigns", title: c.title }));
    return [...fromCampaigns, ...PHOTOS];
  }, []);
  const categories = ["All", ...new Set(photos.map((p) => p.cat))];
  const shown = filter === "All" ? photos : photos.filter((p) => p.cat === filter);
  const open = openIndex >= 0 ? shown[openIndex] : null;

  // Arrow keys and Escape in the viewer.
  useEffect(() => {
    if (openIndex < 0) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setOpenIndex(-1);
      if (e.key === "ArrowRight") setOpenIndex((i) => (i + 1) % shown.length);
      if (e.key === "ArrowLeft") setOpenIndex((i) => (i - 1 + shown.length) % shown.length);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [openIndex, shown.length]);

  return (
    <>
      <Header />
      <main className="xp">
        <PageHero
          eyebrow="MOMENTS THAT MATTER"
          title="Our"
          highlight="Gallery"
          text="Every photo is a story of a child in school, a family fed, a patient treated, or a volunteer who showed up."
          image="images/about4.webp"
          crumbs="Gallery"
        />

        <section className="xp-container xp-section">
          <div className="xp-filters" role="tablist" aria-label="Photo categories">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={filter === cat}
                className={filter === cat ? "is-active" : ""}
                onClick={() => setFilter(cat)}
              >
                {cat}
                <small>{cat === "All" ? photos.length : photos.filter((p) => p.cat === cat).length}</small>
              </button>
            ))}
          </div>

          <div className="xp-gallery">
            {shown.map((photo, index) => (
              <button
                key={photo.src + index}
                type="button"
                className={`xp-photo ${index % 5 === 0 ? "xp-photo--tall" : ""}`}
                style={{ animationDelay: `${(index % 12) * 45}ms` }}
                onClick={() => setOpenIndex(index)}
              >
                <img src={photo.src} alt={photo.title} loading="lazy" />
                <span>
                  <strong>{photo.title}</strong>
                  <small>{photo.cat}</small>
                </span>
              </button>
            ))}
          </div>

          <div className="xp-cta">
            <div>
              <h2>Want to be in the next photo?</h2>
              <p>Join a drive near you or support a campaign today.</p>
            </div>
            <div className="xp-cta__btns">
              <Link to="/events" className="xp-btn xp-btn--light">See events</Link>
              <Link to="/donate" className="xp-btn">Donate now</Link>
            </div>
          </div>
        </section>

        {open && (
          <div className="xp-viewer" role="dialog" aria-modal="true" aria-label={open.title} onClick={() => setOpenIndex(-1)}>
            <button type="button" className="xp-viewer__close" aria-label="Close" onClick={() => setOpenIndex(-1)}>×</button>
            <button type="button" className="xp-viewer__nav xp-viewer__nav--prev" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); setOpenIndex((i) => (i - 1 + shown.length) % shown.length); }}>‹</button>
            <figure onClick={(e) => e.stopPropagation()}>
              <img src={open.src} alt={open.title} />
              <figcaption>
                <strong>{open.title}</strong> · {open.cat} · {openIndex + 1} / {shown.length}
              </figcaption>
            </figure>
            <button type="button" className="xp-viewer__nav xp-viewer__nav--next" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); setOpenIndex((i) => (i + 1) % shown.length); }}>›</button>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}

export default Gallery;
