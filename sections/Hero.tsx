"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { PortraitStage } from "@/components/sections/PortraitStage";
import { heroData } from "@/data/hero";

/** Edit the headline, name and skills in data/hero.ts. */
export function Hero({
  hasLeftHandLayer,
  hasRightHandLayer,
}: {
  hasLeftHandLayer: boolean;
  hasRightHandLayer: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const skillsRef = useRef<HTMLUListElement>(null);
  const experienceRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const skillList = skillsRef.current;
    const experienceCounter = experienceRef.current;
    if (!section || !skillList || !experienceCounter) return;

    let visibilityObserver: IntersectionObserver | null = null;
    let onPointerMove: ((event: PointerEvent) => void) | null = null;
    let onPointerLeave: (() => void) | null = null;

    const context = gsap.context(() => {
      const skills = Array.from(
        skillList.querySelectorAll<HTMLElement>(
          ".hero-skill-item:not(.hero-skill-item-duplicate) .hero-skill-motion",
        ),
      );
      const depthLayers = Array.from(
        skillList.querySelectorAll<HTMLElement>(
          ".hero-skill-item:not(.hero-skill-item-duplicate) .hero-skill-parallax",
        ),
      );
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reducedMotion) {
        gsap.set(".hero-headline, .hero-name", { opacity: 1, y: 0 });
        gsap.set(skills, { opacity: 1, x: 0, y: 0 });
        experienceCounter.textContent = `${heroData.experience.value}${heroData.experience.suffix}`;
        return;
      }

      gsap.fromTo(
        ".hero-headline",
        { y: 26, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, delay: 0.16, ease: "power3.out" },
      );
      gsap.fromTo(
        ".hero-name",
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, delay: 0.55, ease: "power3.out" },
      );

      const counterValue = { value: 0 };
      let heroVisible = false;
      let entranceStarted = false;
      let entranceFinished = false;
      const depthX = depthLayers.map((layer) =>
        gsap.quickTo(layer, "x", { duration: 0.5, ease: "power3.out" }),
      );
      const depthY = depthLayers.map((layer) =>
        gsap.quickTo(layer, "y", { duration: 0.5, ease: "power3.out" }),
      );
      const floats = skills.map((skill, index) =>
        gsap.to(skill, {
          y: index % 2 === 0 ? "+=6" : "-=6",
          duration: 3 + (index % 5) * 0.38,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          paused: true,
        }),
      );
      const playFloats = () => {
        if (heroVisible && entranceFinished) floats.forEach((animation) => animation.play());
      };
      const entrance = gsap.timeline({
        paused: true,
        onComplete: () => {
          entranceFinished = true;
          playFloats();
        },
      });

      entrance.fromTo(
        skills,
        {
          x: (_index: number, element: Element) => {
            const angle = Number(element.getAttribute("data-angle")) * (Math.PI / 180);
            return Math.cos(angle) * 90;
          },
          y: (_index: number, element: Element) => {
            const angle = Number(element.getAttribute("data-angle")) * (Math.PI / 180);
            return Math.sin(angle) * 90;
          },
          opacity: 0,
        },
        {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.075,
          ease: "elastic.out(1, 0.7)",
        },
        0,
      );
      entrance.to(
        counterValue,
        {
          value: heroData.experience.value,
          duration: 1.25,
          ease: "power2.out",
          onUpdate: () => {
            experienceCounter.textContent = `${Math.floor(counterValue.value)}${heroData.experience.suffix}`;
          },
          onComplete: () => {
            experienceCounter.textContent = `${heroData.experience.value}${heroData.experience.suffix}`;
          },
        },
        0,
      );

      if ("IntersectionObserver" in window) {
        visibilityObserver = new IntersectionObserver(([entry]) => {
          heroVisible = entry.isIntersecting;
          if (heroVisible && !entranceStarted) {
            entranceStarted = true;
            entrance.play(0);
          }
          if (heroVisible) playFloats();
          else floats.forEach((animation) => animation.pause());
          skillList.style.animationPlayState = heroVisible ? "running" : "paused";
        });
        visibilityObserver.observe(section);
      } else {
        heroVisible = true;
        entranceStarted = true;
        entrance.play(0);
      }

      if (window.matchMedia("(pointer: fine)").matches) {
        onPointerMove = (event: PointerEvent) => {
          const bounds = section.getBoundingClientRect();
          const x = (event.clientX - bounds.left) / bounds.width - 0.5;
          const y = (event.clientY - bounds.top) / bounds.height - 0.5;
          depthX.forEach((quickTo, index) => quickTo(-x * (4 + (index % 3) * 1.5)));
          depthY.forEach((quickTo, index) => quickTo(-y * (4 + (index % 3) * 1.5)));
        };
        onPointerLeave = () => {
          depthX.forEach((quickTo) => quickTo(0));
          depthY.forEach((quickTo) => quickTo(0));
        };
        section.addEventListener("pointermove", onPointerMove);
        section.addEventListener("pointerleave", onPointerLeave);
      }
    }, section);

    return () => {
      visibilityObserver?.disconnect();
      if (onPointerMove) section.removeEventListener("pointermove", onPointerMove);
      if (onPointerLeave) section.removeEventListener("pointerleave", onPointerLeave);
      context.revert();
    };
  }, []);

  return (
    <section id={heroData.id} ref={sectionRef} className="hero-section">
      <div className="hero-stage">
        <h1 className="hero-headline">{heroData.tagline}</h1>
        <div className="hero-portrait-motion">
          <PortraitStage
            hasLeftHandLayer={hasLeftHandLayer}
            hasRightHandLayer={hasRightHandLayer}
          />
          <div className="hero-skill-marquee">
            <ul
              className="hero-skill-halo"
              ref={skillsRef}
              aria-label={heroData.skillsLabel}
            >
              {[...heroData.skills, ...heroData.skills].map((skill, index) => {
                const duplicate = index >= heroData.skills.length;
                const radians = (skill.angle * Math.PI) / 180;
                const x = Math.cos(radians);
                const y = Math.sin(radians);
                const side =
                  Math.abs(x) > Math.abs(y)
                    ? x > 0
                      ? "right"
                      : "left"
                    : y > 0
                      ? "bottom"
                      : "top";
                const connectorRotation =
                  side === "right"
                    ? skill.angle
                    : side === "left"
                      ? skill.angle + 180
                      : side === "top"
                        ? skill.angle + 90
                        : skill.angle + 270;

                return (
                  <li
                    className={`hero-skill-item${duplicate ? " hero-skill-item-duplicate" : ""}`}
                    key={`${skill.label}-${index}`}
                    data-angle={skill.angle}
                    data-tablet={skill.tablet || undefined}
                    data-side={side}
                    aria-hidden={duplicate || undefined}
                    style={{
                      left: `${skill.left}%`,
                      top: `${skill.top}%`,
                      "--hero-connector-angle": `${connectorRotation}deg`,
                    } as CSSProperties}
                  >
                    <span className="hero-skill-motion" data-angle={skill.angle}>
                      <span className="hero-skill-parallax">
                        <span className="hero-skill-connector" aria-hidden="true" />
                        <span className={`hero-skill-label${skill.experience ? " is-experience" : ""}`}>
                          {skill.experience ? (
                            <>
                              <span ref={duplicate ? undefined : experienceRef}>
                                {duplicate
                                  ? `${heroData.experience.value}${heroData.experience.suffix}`
                                  : `0${heroData.experience.suffix}`}
                              </span>
                              {" "}
                              <span>{heroData.experience.label}</span>
                            </>
                          ) : (
                            skill.label
                          )}
                        </span>
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        <div className="hero-identity">
          <span className="hero-identity-rule" aria-hidden="true" />
          <p className="hero-name">{heroData.name}</p>
        </div>
      </div>
    </section>
  );
}
