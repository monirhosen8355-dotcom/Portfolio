"use client";

import Image from "next/image";
import { useState } from "react";
import { heroData } from "@/data/hero";

const floatingPortraits = [
  { src: "/hero/float-1.png", size: 48, mobileSize: 34 },
  { src: "/hero/float-2.png", size: 80, mobileSize: 56 },
] as const;

/** Keep the body photo transparent; optional isolated hand PNGs override the feathered image masks. */
export function PortraitStage({
  hasLeftHandLayer,
  hasRightHandLayer,
}: {
  hasLeftHandLayer: boolean;
  hasRightHandLayer: boolean;
}) {
  const [leftHandReady, setLeftHandReady] = useState(hasLeftHandLayer);
  const [rightHandReady, setRightHandReady] = useState(hasRightHandLayer);
  const [floatingPortraitsReady, setFloatingPortraitsReady] = useState([true, true]);

  return (
    <div className="portrait-stage">
      <div className="portrait-warm-glow" aria-hidden="true" />
      {floatingPortraits.map((portrait, index) =>
        floatingPortraitsReady[index] ? (
          <Image
            key={portrait.src}
            className={`portrait-floater portrait-floater-${index + 1}`}
            src={portrait.src}
            alt="Md Monir Hosen portrait"
            width={portrait.size}
            height={portrait.size}
            sizes={`(max-width: 767px) ${portrait.mobileSize}px, ${portrait.size}px`}
            loading="lazy"
            onError={() =>
              setFloatingPortraitsReady((current) =>
                current.map((ready, currentIndex) => currentIndex === index ? false : ready),
              )
            }
          />
        ) : null,
      )}
      <div className="portrait-tilt">
        <div className="portrait-image">
          <Image
            className="portrait-layer portrait-body-image"
            src={heroData.bodyLayer.path}
            alt={heroData.bodyLayer.alt}
            width={heroData.bodyLayer.recommendedSize.width}
            height={heroData.bodyLayer.recommendedSize.height}
            sizes="(max-width: 640px) 96vw, (max-width: 900px) 640px, 700px"
            loading="eager"
          />
          {leftHandReady && (
            <Image
              className="portrait-layer portrait-hand portrait-hand-left portrait-hand-file"
              src={heroData.handLeftLayer.path}
              alt={heroData.handLeftLayer.alt}
              width={heroData.handLeftLayer.recommendedSize.width}
              height={heroData.handLeftLayer.recommendedSize.height}
              sizes="(max-width: 640px) 96vw, (max-width: 900px) 640px, 700px"
              style={{ transformOrigin: heroData.handLeftWrist }}
              onError={() => setLeftHandReady(false)}
            />
          )}
          {rightHandReady && (
            <Image
              className="portrait-layer portrait-hand portrait-hand-right portrait-hand-file"
              src={heroData.handRightLayer.path}
              alt={heroData.handRightLayer.alt}
              width={heroData.handRightLayer.recommendedSize.width}
              height={heroData.handRightLayer.recommendedSize.height}
              sizes="(max-width: 640px) 96vw, (max-width: 900px) 640px, 700px"
              style={{ transformOrigin: heroData.handRightWrist }}
              onError={() => setRightHandReady(false)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
