"use client";

import { useLayoutEffect, useRef, type MouseEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollToSection } from "@/components/SmoothScroll";
import { SocialLinks } from "@/components/SocialLinks";
import { footerData } from "@/data/footer";
import { socialData } from "@/data/social";

/** Footer copy and navigation are editable in data/footer.ts. */
export function Footer() {
  const footerRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const footer = footerRef.current;
    if (!footer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      gsap.fromTo(
        ".footer-main",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          ease: "power3.out",
          scrollTrigger: { trigger: footer, start: "top 88%", once: true },
        },
      );
    }, footer);

    return () => context.revert();
  }, []);

  const navigateTo = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    const id = href.slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();

    let alignmentAttempts = 0;
    const alignToNavbar = () => {
      const currentTarget = document.getElementById(id) ?? target;
      const scrollMargin =
        Number.parseFloat(window.getComputedStyle(currentTarget).scrollMarginTop) || 0;
      const offset = currentTarget.getBoundingClientRect().top - scrollMargin;
      if (Math.abs(offset) > 24 && alignmentAttempts < 4) {
        alignmentAttempts += 1;
        scrollToSection(currentTarget, alignToNavbar);
      }
    };

    scrollToSection(target, alignToNavbar);
  };

  const backToTop = () => {
    const hero = document.getElementById("hero");
    if (hero) scrollToSection(hero);
  };

  return (
    <footer id={footerData.id} ref={footerRef} className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <a href="#hero" onClick={(event) => navigateTo(event, "#hero")}>
            {footerData.brand}
          </a>
          <p>{footerData.description}</p>
        </div>

        <nav className="footer-navigation" aria-label={footerData.navigationHeading}>
          <h2>{footerData.navigationHeading}</h2>
          <ul>
            {footerData.navigation.map((item) => (
              <li key={item.href}>
                <a href={item.href} onClick={(event) => navigateTo(event, item.href)}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="footer-connect">
          <h2>{footerData.connectHeading}</h2>
          <SocialLinks variant="footer" order={footerData.socialLinks} />
          <a
            className="footer-whatsapp-number"
            href={socialData.whatsapp.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {socialData.whatsapp.displayNumber}
          </a>
        </div>
      </div>

      <div className="footer-bottom">
        <p>{footerData.copyright}</p>
        <button className="footer-top" type="button" onClick={backToTop}>
          <span>{footerData.backToTop}</span>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M10 16V4m0 0L5 9m5-5 5 5" />
          </svg>
        </button>
      </div>
    </footer>
  );
}
