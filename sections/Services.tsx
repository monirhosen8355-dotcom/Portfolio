import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { servicesData } from "@/data/sections/services";
import { WorkWithMe } from "@/components/services/WorkWithMe";

/** Edit the Services-area introduction in data/sections/services.ts. */
export function Services() {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      gsap.fromTo(
      ".services-intro-inner",
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: { trigger: section, start: "top 82%", once: true },
        },
      );
    }, section);

    return () => context.revert();
  }, []);

  return (
    <section
      id={servicesData.id}
      ref={sectionRef}
      className="services-intro"
      aria-labelledby="services-intro-title"
    >
      <div className="services-intro-inner">
        <h2 id="services-intro-title">{servicesData.title}</h2>
        <p className="services-intro-copy">{servicesData.intro}</p>
        <WorkWithMe label={servicesData.cta} />
      </div>
    </section>
  );
}
