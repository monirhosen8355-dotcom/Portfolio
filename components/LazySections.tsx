"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ComponentType } from "react";

const About = dynamic(() => import("@/sections/About").then((module) => module.About), { ssr: false });
const AdminSupport = dynamic(() => import("@/sections/AdminSupport").then((module) => module.AdminSupport), { ssr: false });
const Contact = dynamic(() => import("@/sections/Contact").then((module) => module.Contact), { ssr: false });
const Ecommerce = dynamic(() => import("@/sections/Ecommerce").then((module) => module.Ecommerce), { ssr: false });
const Editing = dynamic(() => import("@/sections/Editing").then((module) => module.Editing), { ssr: false });
const Footer = dynamic(() => import("@/sections/Footer").then((module) => module.Footer), { ssr: false });
const CryptoExpert = dynamic(() => import("@/sections/CryptoExpert").then((module) => module.CryptoExpert), { ssr: false });
const Education = dynamic(() => import("@/sections/Education").then((module) => module.Education), { ssr: false });
const Other = dynamic(() => import("@/sections/Other").then((module) => module.Other), { ssr: false });
const Services = dynamic(() => import("@/sections/Services").then((module) => module.Services), { ssr: false });
const TechDevelopment = dynamic(() => import("@/sections/TechDevelopment").then((module) => module.TechDevelopment), { ssr: false });
const Websites = dynamic(() => import("@/sections/Websites").then((module) => module.Websites), { ssr: false });
const Writing = dynamic(() => import("@/sections/Writing").then((module) => module.Writing), { ssr: false });

const sectionComponents: Array<{ id: string; Component: ComponentType }> = [
  { id: "about", Component: About },
  { id: "services", Component: Services },
  { id: "editing", Component: Editing },
  { id: "ecommerce", Component: Ecommerce },
  { id: "admin-support", Component: AdminSupport },
  { id: "tech-development", Component: TechDevelopment },
  { id: "writing", Component: Writing },
  { id: "other", Component: Other },
  { id: "crypto-expert", Component: CryptoExpert },
  { id: "websites", Component: Websites },
  { id: "education", Component: Education },
  { id: "contact", Component: Contact },
  { id: "footer", Component: Footer },
];

function LazySection({
  id,
  Component,
}: {
  id: string;
  Component: ComponentType;
}) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (!("IntersectionObserver" in window)) {
      setLoaded(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLoaded(true);
          observer.disconnect();
        }
      },
      { rootMargin: "900px 0px" },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className="lazy-section"
      data-section-id={id}
      id={loaded ? undefined : id}
      ref={sectionRef}
    >
      {loaded && <Component />}
    </div>
  );
}

export function LazySections() {
  return (
    <>
      {sectionComponents.map(({ id, Component }) => (
        <LazySection key={id} id={id} Component={Component} />
      ))}
    </>
  );
}
