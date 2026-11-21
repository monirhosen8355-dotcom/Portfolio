"use client";

import { useRef } from "react";
import { ServiceHeading } from "@/components/services/ServiceHeading";
import { useServiceReveal } from "@/hooks/useServiceReveal";
import { techDevelopmentData } from "@/data/sections/tech-development";

/** Keep the introduction and capability list in data/sections/tech-development.ts. */
export function TechDevelopment() {
  const sectionRef = useRef<HTMLElement>(null);

  useServiceReveal(sectionRef);

  return (
    <section
      id={techDevelopmentData.id}
      ref={sectionRef}
      className="service-section tech-section"
      aria-labelledby={`${techDevelopmentData.id}-title`}
    >
      <div className="tech-shell">
        <header className="tech-heading-row">
          <ServiceHeading id={techDevelopmentData.id} title={techDevelopmentData.title} />
        </header>
        <p className="tech-intro service-reveal">{techDevelopmentData.intro}</p>
        <ul className="tech-tags" aria-label="Technology services">
          {techDevelopmentData.tags.map((tag) => (
            <li className="tech-tag service-reveal" key={tag}>{tag}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
