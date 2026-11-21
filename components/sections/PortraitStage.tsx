"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { heroData } from "@/data/hero";

/** Keep the body photo transparent; optional isolated hand PNGs override the feathered image masks. */
export function PortraitStage({
  hasLeftHandLayer,
  hasRightHandLayer,
}: {
  hasLeftHandLayer: boolean;
  hasRightHandLayer: boolean;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const [leftHandReady, setLeftHandReady] = useState(hasLeftHandLayer);
  const [rightHandReady, setRightHandReady] = useState(hasRightHandLayer);

  useEffect(() => {
    const tilt = tiltRef.current;
    const image = imageRef.current;
    const stage = stageRef.current;
    if (!tilt || !image || !stage || !window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let onPointerMove: ((event: globalThis.PointerEvent) => void) | null = null;
    let onPointerLeave: (() => void) | null = null;
    const context = gsap.context(() => {
      const rotateX = gsap.quickTo(tilt, "rotationX", { duration: 0.45, ease: "power3.out" });
      const rotateY = gsap.quickTo(tilt, "rotationY", { duration: 0.45, ease: "power3.out" });
      const moveX = gsap.quickTo(image, "x", { duration: 0.45, ease: "power3.out" });
      const moveY = gsap.quickTo(image, "y", { duration: 0.45, ease: "power3.out" });

      onPointerMove = (event: globalThis.PointerEvent) => {
        const bounds = tilt.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width;
        const y = (event.clientY - bounds.top) / bounds.height;
        rotateX((0.5 - y) * 24);
        rotateY((x - 0.5) * 24);
        moveX((0.5 - x) * 8);
        moveY((0.5 - y) * 8);
      };

      onPointerLeave = () => {
        rotateX(0);
        rotateY(0);
        moveX(0);
        moveY(0);
      };

      tilt.addEventListener("pointermove", onPointerMove);
      tilt.addEventListener("pointerleave", onPointerLeave);
    }, tilt);

    return () => {
      if (onPointerMove) tilt.removeEventListener("pointermove", onPointerMove);
      if (onPointerLeave) tilt.removeEventListener("pointerleave", onPointerLeave);
      context.revert();
    };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (
      !stage ||
      window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 700px), (pointer: coarse)").matches
    ) return;
    gsap.registerPlugin(ScrollTrigger);

    const portraitImage = stage.querySelector<HTMLElement>(".portrait-image");
    const bodyImage = stage.querySelector<HTMLImageElement>(".portrait-body-image");
    const leftHand = stage.querySelector<HTMLElement>(".portrait-hand-left");
    const rightHand = stage.querySelector<HTMLElement>(".portrait-hand-right");
    if (!portraitImage || !bodyImage) return;

    let ambientAnimations: gsap.core.Tween[] = [];
    let sectionVisible = false;
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      sectionVisible = entry.isIntersecting;
      ambientAnimations.forEach((animation) => {
        if (sectionVisible) animation.play();
        else animation.pause();
      });
    });
    const context = gsap.context(() => {
      visibilityObserver.observe(stage);
      const motion = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: "top 88%",
          once: true,
        },
      });

      motion.fromTo(
        portraitImage,
        { x: 70, y: 18, scale: 0.94, rotate: 2, opacity: 0 },
        { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1, duration: 1.15, ease: "power3.out" },
      );
      if (leftHand) {
        motion.fromTo(
          leftHand,
          { x: -72, rotate: -8, opacity: 0 },
          { x: 0, rotate: 0, opacity: 1, duration: 0.8, ease: "back.out(1.45)" },
          "-=0.72",
        );
      }
      if (rightHand) {
        motion.fromTo(
          rightHand,
          { x: 72, rotate: 8, opacity: 0 },
          { x: 0, rotate: 0, opacity: 1, duration: 0.8, ease: "back.out(1.45)" },
          "-=0.68",
        );
      }
      motion.add(() => {
        ambientAnimations = [
          gsap.to(bodyImage, {
            scale: 1.012,
            y: -4,
            duration: 2.8,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            paused: true,
          }),
          ...(leftHand
            ? [
                gsap.to(leftHand, {
                  rotate: -7,
                  y: -8,
                  duration: 2.2,
                  repeat: -1,
                  yoyo: true,
                  ease: "sine.inOut",
                  paused: true,
                }),
              ]
            : []),
          ...(rightHand
            ? [
                gsap.to(rightHand, {
                  rotate: 7,
                  y: 8,
                  duration: 2.45,
                  repeat: -1,
                  yoyo: true,
                  ease: "sine.inOut",
                  paused: true,
                }),
              ]
            : []),
        ];
        if (sectionVisible) ambientAnimations.forEach((animation) => animation.play());
      });
    }, stage);

    return () => {
      visibilityObserver.disconnect();
      ambientAnimations.forEach((animation) => animation.kill());
      context.revert();
    };
  }, []);

  return (
    <div className="portrait-stage" ref={stageRef}>
      <div className="portrait-tilt" ref={tiltRef}>
        <div className="portrait-image" ref={imageRef}>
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
