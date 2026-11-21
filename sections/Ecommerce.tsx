"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef, useState } from "react";
import { ServiceHeading } from "@/components/services/ServiceHeading";
import { ecommerceData } from "@/data/sections/ecommerce";

export function Ecommerce() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(0);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const titles = section.querySelectorAll<HTMLElement>(".commerce-panel-title");
    const lines = section.querySelectorAll<SVGPathElement>(".commerce-panel-line-path");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(lines, { scaleX: 1 });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      const reveal = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 78%",
          once: true,
        },
      });

      reveal.fromTo(
        titles,
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.09,
          ease: "power3.out",
          onStart: () => gsap.set(titles, { willChange: "transform,opacity" }),
          onComplete: () => gsap.set(titles, { clearProps: "transform,opacity,willChange" }),
        },
        0,
      );
      reveal.fromTo(
        lines,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.78,
          stagger: 0.09,
          ease: "power2.out",
          onStart: () => gsap.set(lines, { willChange: "transform" }),
          onComplete: () => gsap.set(lines, { clearProps: "transform,willChange" }),
        },
        0.12,
      );
    }, section);

    return () => context.revert();
  }, []);

  const handlePanelClick = (index: number) => {
    if (window.matchMedia("(max-width: 760px)").matches) {
      setActiveIndex((active) => (active === index ? null : index));
      return;
    }
    setActiveIndex(index);
  };

  return (
    <section
      id={ecommerceData.id}
      ref={sectionRef}
      className="service-section commerce-section"
      aria-labelledby={`${ecommerceData.id}-title`}
    >
      <div className="commerce-shell">
        <header className="commerce-heading-row">
          <ServiceHeading id={ecommerceData.id} title={ecommerceData.title} />
        </header>

        <div className="commerce-panels" aria-label="Commerce services">
          {ecommerceData.cards.map((card, index) => {
            const active = activeIndex === index;
            const descriptionId = `commerce-detail-${index}`;

            return (
              <button
                className={`commerce-panel${active ? " is-active" : ""}`}
                key={card.title}
                type="button"
                aria-expanded={active}
                aria-controls={descriptionId}
                onPointerEnter={(event) => {
                  if (
                    event.pointerType === "mouse" &&
                    window.matchMedia("(min-width: 761px) and (hover: hover)").matches
                  ) {
                    setActiveIndex(index);
                  }
                }}
                onFocus={() => {
                  if (!window.matchMedia("(max-width: 760px)").matches) setActiveIndex(index);
                }}
                onClick={() => handlePanelClick(index)}
              >
                <span className="commerce-panel-content">
                  <span className="commerce-panel-title-mask">
                    <span className="commerce-panel-title" role="heading" aria-level={3}>
                      {card.title}
                    </span>
                  </span>
                  <span
                    className="commerce-panel-description"
                    id={descriptionId}
                    aria-hidden={!active}
                  >
                    {card.detail}
                  </span>
                </span>
                <svg className="commerce-panel-line" viewBox="0 0 100 2" aria-hidden="true">
                  <path className="commerce-panel-line-path" d="M0 1H100" />
                </svg>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
