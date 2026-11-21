"use client";

import { useRef } from "react";
import { educationData } from "@/data/education";
import { useServiceReveal } from "@/hooks/useServiceReveal";

export function Education() {
  const sectionRef = useRef<HTMLElement>(null);
  useServiceReveal(sectionRef);

  return (
    <section
      id={educationData.id}
      ref={sectionRef}
      className="education-section"
      lang="en"
      aria-labelledby="education-title"
    >
      <div className="education-shell">
        <header className="education-header">
          <h2 id="education-title">{educationData.title}</h2>
        </header>

        <div className="education-layout">
          <article className="education-card education-card-school service-reveal">
            <h3>{educationData.school}</h3>
            <p className="education-qualification">
              {educationData.qualification} <span>{educationData.year}</span>
            </p>
            <p className="education-status">
              <span aria-hidden="true" />
              {educationData.status}
            </p>
            <p className="education-description">{educationData.description}</p>
          </article>

          <article className="education-card education-card-current service-reveal">
            <h3>{educationData.currentTitle}</h3>
            <p className="education-description">{educationData.currentDescription}</p>
          </article>
        </div>
      </div>
    </section>
  );
}
