"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { websitesData, type Website } from "@/data/websites";

function WebsitePreview({ website }: { website: Website }) {
  const [imageFailed, setImageFailed] = useState(false);
  const hasScreenshot = Boolean(website.screenshot) && !imageFailed;

  return (
    <div className={`website-preview-frame${hasScreenshot ? " has-screenshot" : ""}`}>
      {hasScreenshot && website.screenshot ? (
        <div className="website-preview-parallax">
          <Image
            className="website-preview-image"
            src={website.screenshot.path}
            alt={website.screenshot.alt}
            width={website.screenshot.recommendedSize.width}
            height={website.screenshot.recommendedSize.height}
            sizes="(max-width: 760px) 90vw, 46vw"
            unoptimized
            onError={() => setImageFailed(true)}
          />
        </div>
      ) : (
        <div className="website-preview-fallback" role="img" aria-label={`${website.title} preview`}>
          <strong>{website.title}</strong>
          <p>{websitesData.previewFallbackHelp}</p>
        </div>
      )}
    </div>
  );
}

export function Websites() {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);

    const context = gsap.context(() => {
      const cards = section.querySelectorAll<HTMLElement>(".website-card");
      const previews = section.querySelectorAll<HTMLElement>(".website-preview-parallax");

      if (window.matchMedia("(max-width: 760px), (pointer: coarse)").matches) {
        gsap.fromTo(
          cards,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.12,
            ease: "power3.out",
            onStart: () => gsap.set(cards, { willChange: "transform,opacity" }),
            onComplete: () => gsap.set(cards, { clearProps: "transform,opacity,willChange" }),
            scrollTrigger: {
              trigger: section,
              start: "top 82%",
              once: true,
            },
          },
        );
        return;
      }

      const reveal = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 84%",
          end: "bottom 58%",
          scrub: 0.5,
          onToggle: ({ isActive }) => {
            gsap.set([...cards, ...previews], {
              willChange: isActive ? "transform,opacity" : "auto",
            });
          },
        },
      });

      reveal.fromTo(
        cards,
        { y: (index) => 34 + index * 10, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.12, ease: "power2.out" },
        0,
      );
      reveal.fromTo(previews, { y: -12 }, { y: 12, ease: "none" }, 0);
    }, section);

    return () => context.revert();
  }, []);

  return (
    <section
      id={websitesData.id}
      ref={sectionRef}
      className="websites-section"
      aria-labelledby="websites-title"
    >
      <div className="websites-shell">
        <header className="websites-header">
          <h2 id="websites-title">{websitesData.title}</h2>
          <p className="websites-intro">{websitesData.intro}</p>
        </header>

        <div className="websites-grid">
          {websitesData.items.map((website) => (
            <article className="website-card" key={website.id}>
              <WebsitePreview website={website} />
              <div className="website-card-copy">
                <div className="website-card-details">
                  <div>
                    <h3>{website.title}</h3>
                    <p className="website-card-description">{website.description}</p>
                  </div>
                  {website.url ? (
                    <a href={website.url} target="_blank" rel="noopener noreferrer">
                      {websitesData.visitLabel}
                      <span aria-hidden="true">↗</span>
                    </a>
                  ) : (
                    <span className="website-card-reserved">{websitesData.reservedLabel}</span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
