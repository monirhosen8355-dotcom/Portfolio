"use client";

import { useRef } from "react";
import { ServiceHeading } from "@/components/services/ServiceHeading";
import { useServiceReveal } from "@/hooks/useServiceReveal";
import { writingData } from "@/data/sections/writing";

/** A quiet single-row marquee leads into the editable service list. */
export function Writing() {
  const sectionRef = useRef<HTMLElement>(null);
  useServiceReveal(sectionRef);

  return (
    <section
      id={writingData.id}
      ref={sectionRef}
      className="service-section writing-section"
      aria-labelledby={`${writingData.id}-title`}
    >
      <div className="writing-heading-row">
        <ServiceHeading
          id={writingData.id}
          title={writingData.title}
        />
      </div>

      <div className="writing-marquees" role="img" aria-label={writingData.marqueeLabel}>
        <div className="writing-marquee-row">
          <div className="writing-marquee-track">
            {writingData.marqueeWords.map((word) => (
              <span className="writing-marquee-word" key={word}>{word}</span>
            ))}
            <span className="writing-marquee-duplicate" aria-hidden="true">
              {writingData.marqueeWords.map((word) => (
                <span className="writing-marquee-word-copy" key={word}>{word}</span>
              ))}
            </span>
          </div>
        </div>
      </div>

      <ul className="writing-services">
        {writingData.items.map((item) => (
          <li className="writing-service service-reveal" key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
