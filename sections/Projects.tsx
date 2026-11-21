"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { projectsData } from "@/data/projects";

type Project = (typeof projectsData.items)[number];

/** Work items, images, links and copy are editable in data/projects.ts. */
export function Projects() {
  const [active, setActive] = useState<Project | null>(null);

  return (
    <section id={projectsData.id} className="projects-section" aria-labelledby="projects-title">
      <header className="projects-header">
        <p className="projects-eyebrow">
          <span>{projectsData.index}</span>
          {projectsData.eyebrow}
        </p>
        <h2 id="projects-title">{projectsData.title}</h2>
      </header>
      <div className="projects-list">
        {projectsData.items.map((project, index) => (
          <motion.article
            className="project-row"
            key={project.title}
            layoutId={`project-${index}`}
            onClick={() => setActive(project)}
          >
            <button
              type="button"
              className="project-row-button"
              aria-label={`${projectsData.cta}: ${project.title}`}
              onClick={() => setActive(project)}
            >
              <span className="project-index">{String(index + 1).padStart(2, "0")}</span>
              <span className="project-thumb">
                <Image
                  src={project.image.path}
                  alt={project.image.alt}
                  fill
                  sizes="(max-width: 640px) 34vw, 240px"
                />
              </span>
              <span className="project-meta">
                <strong>{project.title}</strong>
                <span>{project.category}</span>
              </span>
              <span className="project-year">{project.year}</span>
              <span className="project-arrow" aria-hidden="true">↗</span>
            </button>
          </motion.article>
        ))}
      </div>

      <AnimatePresence>
        {active && (
          <motion.div
            className="project-modal"
            role="dialog"
            aria-modal="true"
            aria-label={active.title}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              className="project-modal-close"
              type="button"
              aria-label={projectsData.closeLabel}
              onClick={() => setActive(null)}
            >
              CLOSE
            </button>
            <motion.div
              layoutId={`project-${projectsData.items.findIndex((item) => item.title === active.title)}`}
              className="project-modal-image"
            >
              <Image
                src={active.image.path}
                alt={active.image.alt}
                fill
                sizes="(max-width: 900px) 100vw, 62vw"
              />
            </motion.div>
            <div className="project-modal-copy">
              <p>{active.category} / {active.year}</p>
              <h3>{active.title}</h3>
              <p>{active.summary}</p>
              <a href={active.link}>Visit project <span aria-hidden="true">↗</span></a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
