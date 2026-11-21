"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ServiceHeading } from "@/components/services/ServiceHeading";
import { useServiceReveal } from "@/hooks/useServiceReveal";
import { editingData } from "@/data/sections/editing";

/** Horizontal pinned gallery for service 01; all gallery copy and service lists live in data/sections/editing.ts. */
export function Editing() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);

  useServiceReveal(sectionRef);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (
      !section ||
      !track ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(min-width: 761px)", () => {
      const distance = () => Math.max(0, track.scrollWidth - section.clientWidth);
      if (distance() <= 0) return;

      gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
    });

    return () => media.revert();
  }, []);

  return (
    <section
      id={editingData.id}
      ref={sectionRef}
      className="service-section editing-section"
      aria-labelledby={`${editingData.id}-title`}
    >
      <div className="editing-section-inner">
        <div className="editing-topline">
          <ServiceHeading
            id={editingData.id}
            title={editingData.title}
          />
        </div>

        <div className="editing-gallery" aria-roledescription="carousel" aria-label={editingData.title}>
          <ul className="editing-track" ref={trackRef}>
            {editingData.items.map((item) => (
              <li className="editing-card service-reveal" key={item.kind}>
                <div className="editing-card-copy">
                  <h3>{item.title}</h3>
                  <ul className="editing-service-list">
                    {item.services.map((service) => <li key={service}>{service}</li>)}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
        </div>

      </div>
    </section>
  );
}
