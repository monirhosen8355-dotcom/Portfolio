"use client";

import gsap from "gsap";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { cryptoData, cryptoPlatforms, type CryptoCategory, type CryptoPlatform } from "@/data/crypto";

type Filter = "All" | CryptoCategory;

const filters: Filter[] = [...cryptoData.filters];

function PlatformLogo({
  platform,
  duplicate = false,
  assembled,
}: {
  platform: CryptoPlatform;
  duplicate?: boolean;
  assembled: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const image = (className: string) => (
    <Image
      className={className}
      src={platform.logo.path}
      alt={className === "crypto-logo-full" ? platform.name : ""}
      width={platform.logo.recommendedSize.width}
      height={platform.logo.recommendedSize.height}
      sizes="96px"
      loading="lazy"
      unoptimized
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
  const contents = (
    <>
      <span className="crypto-logo-art">
        {failed ? (
          <span className="crypto-logo-unavailable">{platform.name}</span>
        ) : (
          <>
            {image("crypto-logo-full")}
            <span className="crypto-logo-half crypto-logo-half-left">
              {image("crypto-logo-half-image")}
            </span>
            <span className="crypto-logo-half crypto-logo-half-right">
              {image("crypto-logo-half-image")}
            </span>
          </>
        )}
      </span>
      <span className="crypto-logo-name">{platform.name}</span>
    </>
  );
  const className = `crypto-logo-card${assembled ? " is-assembled" : ""}`;

  if (duplicate) {
    return (
      <div className={className} data-platform={platform.slug} aria-hidden="true">
        {contents}
      </div>
    );
  }

  return (
    <article className={className} data-platform={platform.slug}>
      <a href={platform.link} target="_blank" rel="noreferrer" aria-label={`${platform.name} — ${platform.category}`}>
        {contents}
      </a>
    </article>
  );
}

export function CryptoExpert() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<gsap.core.Timeline | null>(null);
  const filterTweenRef = useRef<gsap.core.Tween | null>(null);
  const hasEnteredViewportRef = useRef(false);
  const pendingFilterRef = useRef<Filter>("All");
  const currentFilterRef = useRef<Filter>("All");
  const [filter, setFilter] = useState<Filter>("All");
  const [assembled, setAssembled] = useState(false);

  const visiblePlatforms =
    filter === "All"
      ? cryptoPlatforms
      : cryptoPlatforms.filter((platform) => platform.category === filter);
  const rows: CryptoPlatform[][] = [[], [], []];
  visiblePlatforms.forEach((platform, index) => rows[index % rows.length].push(platform));

  const replayFormation = useCallback(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll<HTMLElement>(".crypto-logo-card"));

    animationRef.current?.kill();
    filterTweenRef.current?.kill();
    pendingFilterRef.current = currentFilterRef.current;
    gsap.set(grid, { clearProps: "opacity" });
    grid.dataset.formation = "animating";
    setAssembled(false);
    cards.forEach((card) => card.classList.remove("is-assembled"));

    if (cards.length === 0) {
      grid.dataset.formation = "ready";
      setAssembled(true);
      return;
    }

    const logoHalves = Array.from(
      grid.querySelectorAll<HTMLElement>(".crypto-logo-half"),
    );

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      grid.dataset.formation = "ready";
      setAssembled(true);
      return;
    }

    gsap.set(cards, { autoAlpha: 0 });
    gsap.set(logoHalves, { clearProps: "transform,opacity" });

    const timeline = gsap.timeline({
      onComplete: () => {
        grid.dataset.formation = "ready";
        setAssembled(true);
      },
    });
    cards.forEach((card, index) => {
      const halves = Array.from(card.querySelectorAll<HTMLElement>(".crypto-logo-half"));
      const start = index * 0.022;
      timeline.to(card, { autoAlpha: 1, duration: 0.01 }, start);
      if (halves.length === 0) return;
      timeline.fromTo(
        halves,
        {
          x: (halfIndex) => (halfIndex === 0 ? -180 : 180),
          opacity: 0,
        },
        {
          x: 0,
          opacity: 1,
          duration: 0.82,
          ease: "back.out(1.7)",
        },
        start,
      );
    });
    animationRef.current = timeline;
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (!("IntersectionObserver" in window)) {
      section.dataset.inView = "true";
      hasEnteredViewportRef.current = true;
      replayFormation();
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        section.dataset.inView = String(entry.isIntersecting);
        if (entry.isIntersecting && !hasEnteredViewportRef.current) {
          hasEnteredViewportRef.current = true;
          replayFormation();
        }
      },
      { rootMargin: "100px 0px", threshold: 0 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [replayFormation]);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    currentFilterRef.current = filter;
    pendingFilterRef.current = filter;
    gsap.to(grid, { opacity: 1, duration: 0.2, ease: "power1.out", clearProps: "opacity" });
  }, [filter]);

  useEffect(() => {
    return () => {
      animationRef.current?.kill();
      filterTweenRef.current?.kill();
    };
  }, []);

  const changeFilter = (nextFilter: Filter) => {
    if (nextFilter === pendingFilterRef.current) return;
    const grid = gridRef.current;
    if (!grid) {
      pendingFilterRef.current = nextFilter;
      setFilter(nextFilter);
      return;
    }
    filterTweenRef.current?.kill();
    pendingFilterRef.current = nextFilter;
    if (nextFilter === filter) {
      filterTweenRef.current = gsap.to(grid, {
        opacity: 1,
        duration: 0.2,
        ease: "power1.out",
        clearProps: "opacity",
      });
      return;
    }
    filterTweenRef.current = gsap.to(grid, {
      opacity: 0,
      duration: 0.14,
      ease: "power1.out",
      onComplete: () => setFilter(nextFilter),
    });
  };

  return (
    <section
      id={cryptoData.id}
      ref={sectionRef}
      className="crypto-section"
      aria-labelledby="crypto-title"
      lang="en"
      data-in-view="false"
    >
      <div className="crypto-shell">
        <header className="crypto-header">
          <h2 id="crypto-title">{cryptoData.headline}</h2>
          <p className="crypto-intro">{cryptoData.intro}</p>
        </header>

        <div className="crypto-library">
          <div className="crypto-library-toolbar">
            <div className="crypto-filter-tabs" role="tablist" aria-label={cryptoData.filterLabel}>
              {filters.map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={filter === item}
                  className={filter === item ? "is-active" : ""}
                  onClick={() => changeFilter(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <button className="crypto-replay" type="button" onClick={replayFormation}>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M16.4 7.2A7 7 0 1 1 14 4.2M16.5 3v4.5h-4.5" />
              </svg>
              {cryptoData.ctaReplay}
            </button>
          </div>

          <div
            className="crypto-logo-grid"
            ref={gridRef}
            role="tabpanel"
            aria-label={`${filter} crypto platforms`}
            aria-busy={!assembled}
            data-formation={assembled ? "ready" : "pending"}
          >
            {rows.map((row, rowIndex) => (
              <div
                className="crypto-marquee-row"
                data-direction={rowIndex === 1 ? "right" : "left"}
                key={rowIndex}
                aria-label={`Logo row ${rowIndex + 1}`}
              >
                <div
                  className="crypto-marquee-track"
                  style={{
                    "--marquee-duration": `${Math.max(32, row.length * 3.2)}s`,
                  } as CSSProperties}
                >
                  <div className="crypto-marquee-group">
                    {row.map((platform) => (
                      <PlatformLogo
                        platform={platform}
                        assembled={assembled}
                        key={platform.slug}
                      />
                    ))}
                  </div>
                  <div className="crypto-marquee-group" aria-hidden="true">
                    {row.map((platform) => (
                      <PlatformLogo
                        platform={platform}
                        duplicate
                        assembled={assembled}
                        key={`${platform.slug}-copy`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="crypto-risk">{cryptoData.risk}</p>
      </div>
    </section>
  );
}
