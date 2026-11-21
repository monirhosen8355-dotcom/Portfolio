"use client";

import { useRef } from "react";
import { ServiceHeading } from "@/components/services/ServiceHeading";
import { useServiceReveal } from "@/hooks/useServiceReveal";
import { otherData as content } from "@/data/sections/other";

type BentoCardData = (typeof content.cards)[number];

function BentoCard({ card }: { card: BentoCardData }) {
  return (
    <article className={`bento-card bento-card-${card.size} service-reveal`}>
      <h3>{card.title}</h3>
      <p>{card.detail}</p>
    </article>
  );
}

/** Service cards and copy are editable in data/sections/other.ts. */
export function Other() {
  const sectionRef = useRef<HTMLElement>(null);
  useServiceReveal(sectionRef);

  return (
    <section
      id={content.id}
      ref={sectionRef}
      className="service-section other-section"
      aria-labelledby={`${content.id}-title`}
    >
      <div className="other-shell">
        <div className="other-heading-row">
          <ServiceHeading id={content.id} title={content.title} />
        </div>
        <div className="bento-grid">
          {content.cards.map((card) => <BentoCard card={card} key={card.title} />)}
        </div>
      </div>
    </section>
  );
}
