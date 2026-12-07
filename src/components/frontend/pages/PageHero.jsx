import { Link } from "react-router-dom";

/* Big coloured banner at the top of the extra pages (Events, Gallery, Impact, FAQ …). */
function PageHero({ eyebrow, title, highlight, text, image, crumbs }) {
  return (
    <section className="xp-hero">
      {image && <div className="xp-hero__img" style={{ backgroundImage: `url(${image})` }} aria-hidden="true" />}
      <div className="xp-hero__shade" aria-hidden="true" />
      <div className="xp-container xp-hero__content">
        <p className="xp-crumbs">
          <Link to="/">Home</Link> / {crumbs || title}
        </p>
        {eyebrow && <span className="xp-eyebrow">{eyebrow}</span>}
        <h1>
          {title} {highlight && <span>{highlight}</span>}
        </h1>
        {text && <p>{text}</p>}
      </div>
    </section>
  );
}

export default PageHero;
