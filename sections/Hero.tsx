"use client";

import { PortraitStage } from "@/components/sections/PortraitStage";
import { PortfolioCard } from "@/components/PortfolioCard";
import { heroData } from "@/data/hero";

/** Edit the headline, name and skills in data/hero.ts. */
export function Hero({
  hasLeftHandLayer,
  hasRightHandLayer,
}: {
  hasLeftHandLayer: boolean;
  hasRightHandLayer: boolean;
}) {
  return (
    <section id={heroData.id} className="hero-section">
      <div className="hero-stage">
        <div className="hero-left-column">
          <div className="hero-portrait-motion">
            <PortraitStage
              hasLeftHandLayer={hasLeftHandLayer}
              hasRightHandLayer={hasRightHandLayer}
            />
          </div>
          <PortfolioCard />
        </div>
        <div className="hero-content">
          <h1 className="hero-headline">
            {heroData.taglineLines.map((line) => (
              <span className="hero-headline-line" key={line}>
                {line}
              </span>
            ))}
          </h1>
          <ul className="hero-skill-cards" aria-label={heroData.skillsLabel}>
            {heroData.skills.map((skill) => (
              <li className="hero-skill-card" key={skill.label}>
                {skill.label}
              </li>
            ))}
          </ul>
          <div className="hero-identity">
            <span className="hero-identity-rule" aria-hidden="true" />
            <p className="hero-name">{heroData.name}</p>
            <p className="hero-experience">
              {heroData.experience.value}
              {heroData.experience.suffix} {heroData.experience.label}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
