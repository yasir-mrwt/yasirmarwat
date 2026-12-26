"use client";

import Image from "next/image";
import { ActionIcon } from "@/components/v10/ActionIcon";
import { useRef, useState } from "react";
import { projects, type Project } from "@/data/projects";

export function ProjectsSection() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  function openProject(project: Project, opener: HTMLButtonElement) {
    openerRef.current = opener;
    setActiveProject(project);
    window.requestAnimationFrame(() => {
      dialogRef.current?.showModal();
      dialogRef.current
        ?.querySelector<HTMLButtonElement>(".dialog-close")
        ?.focus();
    });
  }

  return (
    <section className="scene selected-work" id="work">
      <div className="wrap">
        <div className="section-label micro">
          <span>
            <i className="dot" aria-hidden="true" /> Portfolio
          </span>
          <span>2025 — 2026</span>
        </div>
        <div className="split-heading">
          <h2>
            Selected
            <br />
            <em>projects.</em>
          </h2>
          <p>
            Developer tools, SaaS, commerce and real-time applications. Five
            products, each with a different technical challenge.
          </p>
        </div>
        <div className="stack-hint" aria-hidden="true">
          <span>Selected projects</span>
          <span className="stack-count">01 / 05</span>
          <span className="track">
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
        </div>
        <div className="project-grid">
          {projects.map((project, index) => (
            <article className="project-card" key={project.slug}>
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={(event) => openProject(project, event.currentTarget)}
              >
                <div className="project-cover">
                  <Image
                    src={project.images.web}
                    alt={project.images.webAlt}
                    fill
                    sizes={
                      index === 4 ? "100vw" : "(max-width: 1024px) 100vw, 50vw"
                    }
                  />
                  <span className="project-cover-label">{project.type}</span>
                  <span className="project-cover-number">0{index + 1}</span>
                </div>
                <div className="project-meta">
                  <span>
                    <h3>{project.title}</h3>
                    <small className="project-desc">{project.category}</small>
                    <small className="project-tech">
                      {project.technologies.slice(0, 4).join(" · ") ||
                        project.hosting}
                    </small>
                  </span>
                  <span className="projectaction">
                    <span>View project</span>
                    <span className="circle-arrow" aria-hidden="true">
                      <ActionIcon />
                    </span>
                  </span>
                </div>
              </button>
              <div className="sr-only">
                <p>{project.summary}</p>
                <ul>
                  {project.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
        <div className="more-work">
          <span>
            <strong>More code, experiments and product work.</strong>
            <small>
              Explore the repositories behind the selected projects.
            </small>
          </span>
          <a
            className="text-link"
            href="https://github.com/yasir-mrwt"
            target="_blank"
            rel="noreferrer"
          >
            View GitHub <ActionIcon />
          </a>
        </div>
      </div>
      <dialog
        ref={dialogRef}
        className="portfolio-dialog"
        aria-labelledby="case-title"
        onClose={() => {
          setActiveProject(null);
          openerRef.current?.focus();
        }}
        onClick={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          if (
            event.target === event.currentTarget &&
            (event.clientX < box.left ||
              event.clientX > box.right ||
              event.clientY < box.top ||
              event.clientY > box.bottom)
          )
            event.currentTarget.close();
        }}
      >
        {activeProject ? (
          <>
            <button
              className="dialog-close"
              type="button"
              aria-label="Close project details"
              onClick={() => dialogRef.current?.close()}
            >
              <ActionIcon name="close" />
            </button>
            <span className="micro">{activeProject.type}</span>
            <h2 id="case-title">{activeProject.title}</h2>
            <p>{activeProject.summary}</p>
            <div className="dialog-fact">
              <strong>Implementation</strong>
              <p>
                {activeProject.technologies.join(" · ") ||
                  activeProject.category}
              </p>
            </div>
            <div className="dialog-fact">
              <strong>Highlights</strong>
              <ul>
                {activeProject.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            </div>
            <div className="dialog-actions">
              <a
                className="pill"
                href={activeProject.links.live}
                target="_blank"
                rel="noreferrer"
              >
                Visit project{" "}
                <span className="arrow">
                  <ActionIcon />
                </span>
              </a>
              {activeProject.links.source ? (
                <a
                  className="text-link"
                  href={activeProject.links.source}
                  target="_blank"
                  rel="noreferrer"
                >
                  Source code <ActionIcon />
                </a>
              ) : null}
            </div>
          </>
        ) : null}
      </dialog>
    </section>
  );
}
