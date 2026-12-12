"use client";

import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { websitesData, type Website } from "@/data/websites";

function WebsitePreview({ website }: { website: Website }) {
  const [imageFailed, setImageFailed] = useState(false);
  const hasScreenshot = !imageFailed;

  return (
    <div className="website-preview">
      <div className="website-browser-frame">
        <div className="website-browser-bar" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="website-browser-screen">
          {hasScreenshot ? (
            <Image
              className="website-preview-image"
              src={website.screenshot.path}
              alt={website.screenshot.alt}
              fill
              sizes="(max-width: 760px) 85vw, 46vw"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className="website-preview-fallback" role="img" aria-label={`${website.title} screenshot placeholder`}>
              <strong>{website.title}</strong>
            </div>
          )}
        </div>
      </div>
      <div className="website-phone-frame" aria-hidden="true">
        <span className="website-phone-notch" />
        <div className="website-phone-screen">
          {hasScreenshot ? (
            <Image
              className="website-preview-image"
              src={website.screenshot.path}
              alt=""
              fill
              sizes="128px"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className="website-preview-fallback">
              <strong>{website.title}</strong>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function Websites() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const cards = Array.from(section.querySelectorAll<HTMLElement>(".website-card"));
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      cards.forEach((card) => card.setAttribute("data-visible", "true"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.setAttribute("data-visible", "true");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12 },
    );
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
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
            <article className={`website-card website-card-${website.id}`} data-visible="false" key={website.id}>
              <WebsitePreview website={website} />
              <div className="website-card-copy">
                <div className="website-card-meta">
                  <span className="website-card-number">{website.number}</span>
                  <span className="website-card-tag">{website.tag}</span>
                </div>
                <div className="website-card-details">
                  <div>
                    <h3>{website.title}</h3>
                    <p className="website-card-description">{website.description}</p>
                  </div>
                  <a className="website-visit-link" href={website.url} target="_blank" rel="noopener noreferrer">
                    {websitesData.visitLabel}
                    <ArrowUpRight size={17} strokeWidth={1.8} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
