"use client";

import { useRef, useState } from "react";
import { testimonialsData } from "@/data/testimonials";

/** Testimonial copy is editable in data/testimonials.ts. */
export function Testimonials() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const move = (direction: number) => {
    const next = Math.max(0, Math.min(testimonialsData.items.length - 1, index + direction));
    setIndex(next);
    const track = trackRef.current;
    const card = track?.querySelector<HTMLElement>(`[data-testimonial="${next}"]`);
    card?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  };

  return (
    <section id={testimonialsData.id} className="testimonials-section" aria-labelledby="testimonials-title">
      <header className="testimonials-header">
        <p><span>{testimonialsData.index}</span>{testimonialsData.eyebrow}</p>
        <h2 id="testimonials-title">{testimonialsData.title}</h2>
        <div className="testimonial-controls">
          <button type="button" aria-label={testimonialsData.previousLabel} onClick={() => move(-1)} disabled={index === 0}>←</button>
          <span>{String(index + 1).padStart(2, "0")} / {String(testimonialsData.items.length).padStart(2, "0")}</span>
          <button type="button" aria-label={testimonialsData.nextLabel} onClick={() => move(1)} disabled={index === testimonialsData.items.length - 1}>→</button>
        </div>
      </header>
      <div className="testimonials-track" ref={trackRef}>
        {testimonialsData.items.map((item, itemIndex) => (
          <article className="testimonial-card" data-testimonial={itemIndex} key={item.name}>
            <span className="testimonial-mark" aria-hidden="true">“</span>
            <blockquote>{item.quote}</blockquote>
            <footer>
              <span>{item.name}</span>
              <span>{item.role}</span>
            </footer>
          </article>
        ))}
      </div>
    </section>
  );
}
