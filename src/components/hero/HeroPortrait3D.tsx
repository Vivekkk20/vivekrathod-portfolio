import React from 'react';

export const HeroPortrait3D: React.FC = () => {
  return (
    <figure className="st-id hero-portrait-frame">
      <div className="st-corner" aria-hidden="true" />
      <div className="st-corner st-tr" aria-hidden="true" />
      <div className="st-corner st-br" aria-hidden="true" />
      <div className="st-corner st-bl" aria-hidden="true" />
      <figcaption>VIVEK RATHOD / CYBERSECURITY</figcaption>
      <picture>
        <source
          srcSet="/images/vivek-portrait-480.webp 480w, /images/vivek-portrait.webp 800w"
          sizes="(max-width: 760px) 340px, 385px"
          type="image/webp"
        />
        <img
          src="/images/vivek-portrait.jpg"
          alt="Vivek Rathod — Cybersecurity Student and B.Sc. (Cyber and Digital Science) Undergraduate"
          width={800}
          height={800}
          fetchPriority="high"
          decoding="async"
        />
      </picture>
      <figcaption>NASHIK, INDIA</figcaption>
    </figure>
  );
};
