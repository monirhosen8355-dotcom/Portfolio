"use client";

import { useRef, useState } from "react";
import { ServiceHeading } from "@/components/services/ServiceHeading";
import { useServiceReveal } from "@/hooks/useServiceReveal";
import { adminSupportData } from "@/data/sections/admin-support";

/** Accessible support accordion; its concise entries live in data/sections/admin-support.ts. */
export function AdminSupport() {
  const sectionRef = useRef<HTMLElement>(null);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  useServiceReveal(sectionRef);

  return (
    <section
      id={adminSupportData.id}
      ref={sectionRef}
      className="service-section admin-section"
      aria-labelledby={`${adminSupportData.id}-title`}
    >
      <div className="admin-layout">
        <ServiceHeading id={adminSupportData.id} title={adminSupportData.title} />

        <div className="admin-accordion">
          {adminSupportData.items.map((item, index) => {
            const isExpanded = expandedIndex === index;
            return (
              <article
                className={`admin-accordion-item service-reveal${isExpanded ? " is-expanded" : ""}`}
                key={item.title}
              >
                <h3>
                  <button
                    className="admin-accordion-trigger"
                    id={`admin-trigger-${index}`}
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={`admin-panel-${index}`}
                    onClick={() => setExpandedIndex(isExpanded ? null : index)}
                  >
                    <span>{item.title}</span>
                    <span className="admin-accordion-plus" aria-hidden="true" />
                  </button>
                </h3>
                <div
                  className="admin-accordion-panel"
                  id={`admin-panel-${index}`}
                  role="region"
                  aria-labelledby={`admin-trigger-${index}`}
                  hidden={!isExpanded}
                >
                  <p>{item.detail}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
