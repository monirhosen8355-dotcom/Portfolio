"use client";

import { useEffect, useState } from "react";
import { scrollToSection } from "@/components/SmoothScroll";
import { navigationData } from "@/data/navigation";

const links = navigationData.items.map(({ label, href }) => ({
  label,
  id: href.slice(1),
}));

export function Navbar() {
  const [activeId, setActiveId] = useState("hero");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const sections = links
      .map(({ id }) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) {
          setActiveId(
            visible.target.getAttribute("data-section-id") ?? visible.target.id,
          );
        }
      },
      { rootMargin: "-88px 0px -55% 0px", threshold: [0, 0.1, 0.35, 0.7] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.classList.toggle("menu-is-open", menuOpen);
    return () => document.body.classList.remove("menu-is-open");
  }, [menuOpen]);

  const navigate = (id: string, focusContact = false) => {
    setMenuOpen(false);
    const target = document.getElementById(id);
    if (!target) return;

    let alignmentAttempts = 0;
    const finishNavigation = () => {
      const currentTarget = document.getElementById(id) ?? target;
      const scrollMargin =
        Number.parseFloat(window.getComputedStyle(currentTarget).scrollMarginTop) || 0;
      const offset = currentTarget.getBoundingClientRect().top - scrollMargin;

      // Lazy sections above the destination may grow after the first scroll target is calculated.
      if (Math.abs(offset) > 24 && alignmentAttempts < 4) {
        alignmentAttempts += 1;
        scrollToSection(currentTarget, finishNavigation);
        return;
      }

      if (!focusContact) return;
      let attempts = 0;
      const focusFirstField = () => {
        const firstField = document.querySelector<HTMLInputElement>("#contact input");
        if (firstField) {
          firstField.focus({ preventScroll: true });
          return;
        }
        if (attempts < 40) {
          attempts += 1;
          window.setTimeout(focusFirstField, 25);
        }
      };
      focusFirstField();
    };

    scrollToSection(target, finishNavigation);
  };

  return (
    <>
      <header className="site-nav">
        <a className="nav-brand" href="#hero" onClick={(event) => {
          event.preventDefault();
          navigate("hero");
        }}>
          {navigationData.brandLabel}
        </a>
        <nav className="desktop-nav" aria-label={navigationData.mainNavigationLabel}>
          {links.map(({ label, id }) => (
            <a
              key={id}
              href={`#${id}`}
              className={activeId === id ? "is-active" : undefined}
              aria-current={activeId === id ? "location" : undefined}
              onClick={(event) => {
                event.preventDefault();
                navigate(id);
              }}
            >
              {label}
            </a>
          ))}
        </nav>
        <button className="hire-me" type="button" onClick={() => navigate("contact", true)}>
          {navigationData.hireLabel}
        </button>
        <button
          className={`menu-toggle${menuOpen ? " is-open" : ""}`}
          type="button"
          aria-label={menuOpen ? navigationData.closeLabel : navigationData.openMenuLabel}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>
      </header>
      {menuOpen && (
        <nav className="mobile-menu" aria-label={navigationData.mobileNavigationLabel}>
          {links.map(({ label, id }) => (
            <a
              key={id}
              href={`#${id}`}
              className={activeId === id ? "is-active" : undefined}
              onClick={(event) => {
                event.preventDefault();
                navigate(id);
              }}
            >
              {label}
            </a>
          ))}
          <button type="button" className="hire-me" onClick={() => navigate("contact", true)}>
            {navigationData.hireLabel}
          </button>
        </nav>
      )}
    </>
  );
}
