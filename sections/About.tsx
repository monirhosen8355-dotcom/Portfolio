"use client";

import Image from "next/image";
import { Fragment, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { aboutData } from "@/data/about";
import { images } from "@/data/images";

/** Edit About copy, skills and experience in data/about.ts. */
export function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const orbitRef = useRef<HTMLUListElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const paragraphRef = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const orbit = orbitRef.current;
    const counter = counterRef.current;
    const paragraph = paragraphRef.current;
    const stage = section?.querySelector<HTMLElement>(".about-stage");
    if (!section || !orbit || !counter || !paragraph || !stage) return;

    gsap.registerPlugin(ScrollTrigger);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const orbitEnabled = window.matchMedia("(min-width: 1200px)").matches;
    const activeAnimations: gsap.core.Animation[] = [];
    const context = gsap.context(() => {
      const skills = Array.from(orbit.querySelectorAll<HTMLElement>(".about-skill-fly-in"));
      const counters = Array.from(orbit.querySelectorAll<HTMLElement>(".about-skill-counter"));
      const paragraphWords = Array.from(
        paragraph.querySelectorAll<HTMLElement>(".about-word"),
      );

      if (reducedMotion) {
        gsap.set(skills, { clearProps: "all", opacity: 1 });
        gsap.set(paragraphWords, { opacity: 1, y: 0 });
        counter.textContent = `${aboutData.experience.number}${aboutData.experience.suffix}`;
        return;
      }

      gsap.fromTo(
        paragraphWords,
        { opacity: 0, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: 0.32,
          stagger: 0.025,
          ease: "power2.out",
          scrollTrigger: {
            trigger: paragraph,
            start: "top 82%",
            once: true,
          },
        },
      );

      let formed = false;
      let inView = false;
      const orbitTween = orbitEnabled
        ? gsap.to(orbit, {
            rotation: 360,
            duration: 100,
            repeat: -1,
            ease: "none",
            paused: true,
          })
        : null;
      const counterTweens = orbitEnabled
        ? gsap.to(counters, {
            rotation: -360,
            duration: 100,
            repeat: -1,
            ease: "none",
            paused: true,
          })
        : null;
      const syncOrbit = () => {
        if (!formed || !orbitTween || !counterTweens) return;
        if (inView) {
          orbitTween.play();
          counterTweens.play();
        } else {
          orbitTween.pause();
          counterTweens.pause();
        }
      };

      if (orbitEnabled) {
        const syncVisibility = (isActive: boolean) => {
          inView = isActive;
          syncOrbit();
        };
        const visibilityTrigger = ScrollTrigger.create({
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          onToggle: ({ isActive }) => syncVisibility(isActive),
          onRefresh: (trigger) => syncVisibility(trigger.isActive),
        });
        inView = visibilityTrigger.isActive;
      }

      const counterValue = { value: 0 };
      ScrollTrigger.create({
        trigger: section,
        start: "top 75%",
        once: true,
        onEnter: () => {
          const startingPosition = orbitEnabled
            ? {
                x: (_index: number, element: Element) => {
                  const angle = Number(element.getAttribute("data-angle")) * (Math.PI / 180);
                  return Math.cos(angle) * stage.clientWidth * 0.92;
                },
                y: (_index: number, element: Element) => {
                  const angle = Number(element.getAttribute("data-angle")) * (Math.PI / 180);
                  return Math.sin(angle) * stage.clientHeight * 1.04;
                },
                opacity: 0,
                scale: 0.75,
              }
            : { y: 24, opacity: 0 };
          activeAnimations.push(gsap.fromTo(
            skills,
            startingPosition,
            {
              x: 0,
              y: 0,
              opacity: 1,
              scale: 1,
              duration: orbitEnabled ? 1.15 : 0.65,
              stagger: orbitEnabled ? 0.075 : 0.06,
              ease: orbitEnabled ? "elastic.out(1, 0.65)" : "power3.out",
              onComplete: () => {
                formed = true;
                syncOrbit();
              },
            },
          ));
          activeAnimations.push(gsap.to(counterValue, {
            value: aboutData.experience.number,
            duration: 1.5,
            ease: "power2.out",
            onUpdate: () => {
              counter.textContent = `${Math.round(counterValue.value)}${aboutData.experience.suffix}`;
            },
          }));
        },
      });
    }, section);

    return () => {
      activeAnimations.forEach((animation) => animation.revert());
      counter.textContent = `0${aboutData.experience.suffix}`;
      context.revert();
    };
  }, []);

  return (
    <section
      id={aboutData.id}
      ref={sectionRef}
      className="about-section"
      aria-labelledby="about-title"
    >
      <div className="about-shell">
        <header className="about-heading">
          <p className="about-eyebrow">{aboutData.eyebrow}</p>
          <h2 id="about-title">{aboutData.heading}</h2>
        </header>

        <div className="about-stage">
          <ul
            className="about-orbit"
            ref={orbitRef}
            aria-label={aboutData.skillsLabel}
            tabIndex={0}
          >
            {aboutData.skills.map((skill, index) => {
              const angle = index * (360 / aboutData.skills.length) - 90;
              const radians = (angle * Math.PI) / 180;
              const left = 50 + Math.cos(radians) * 46;
              const top = 50 + Math.sin(radians) * 52;

              return (
                <li
                  className="about-skill-position"
                  key={skill}
                  style={{ left: `${left}%`, top: `${top}%` }}
                >
                  <span className="about-skill-fly-in" data-angle={angle}>
                    <span className="about-skill-counter">
                      <span className="about-skill-pill">{skill}</span>
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="about-centerpiece">
            <div className="about-portrait-wrap">
              <Image
                className="about-portrait"
                src={images.about.portrait.path}
                alt={images.about.portrait.alt}
                width={images.about.portrait.recommendedSize.width}
                height={images.about.portrait.recommendedSize.height}
                sizes="(max-width: 760px) 65vw, 360px"
              />
            </div>
            <div className="about-experience">
              <span className="about-experience-number" ref={counterRef}>
                0{aboutData.experience.suffix}
              </span>
              <span className="about-experience-label">{aboutData.experience.label}</span>
            </div>
          </div>
        </div>

        <p className="about-paragraph" ref={paragraphRef}>
          {aboutData.paragraph.split(/\s+/).map((word, index) => (
            <Fragment key={`${word}-${index}`}>
              <span className="about-word">{word}</span>{" "}
            </Fragment>
          ))}
        </p>
      </div>
    </section>
  );
}
