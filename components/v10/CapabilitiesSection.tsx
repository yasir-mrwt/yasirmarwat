"use client";

import { ActionIcon } from "@/components/v10/ActionIcon";

import { useRef, useState } from "react";
import { CapabilityIcon } from "./CapabilityIcon";

const capabilities = [
  {
    name: "Frontend engineering",
    stack: "React · Next.js · TypeScript · Tailwind CSS",
    description:
      "Responsive product interfaces, accessible interaction patterns and maintainable component systems.",
  },
  {
    name: "Backend & APIs",
    stack: "Node.js · Express · REST · Zod",
    description:
      "Typed API contracts, validation, authentication, rate limiting and service-oriented application logic.",
  },
  {
    name: "Data & async",
    stack: "PostgreSQL · MongoDB · Prisma",
    description:
      "Relational and document data models shaped around real product workflows and analytics needs.",
  },
  {
    name: "Reliable systems",
    stack: "Redis · BullMQ · Caching",
    description:
      "Asynchronous workloads, bounded queues, caching strategies and failure-aware processing paths.",
  },
  {
    name: "Testing & quality",
    stack: "API testing · Playwright · Supertest · Debugging",
    description:
      "Reproducible environments, automated checks, end-to-end validation and dependable deployments.",
  },
  {
    name: "Production delivery",
    stack: "Docker · CI/CD · GitHub Actions · Vercel · Netlify",
    description:
      "Automate checks and deployments, configure environments and troubleshoot product delivery.",
  },
] as const;

export function CapabilitiesSection() {
  const [active, setActive] = useState<number | null>(null);
  const lastPointer = useRef("mouse");

  return (
    <section className="scene scene--dark capabilities" id="expertise">
      <div className="wrap">
        <div className="section-label micro">
          <span>
            <i className="dot" aria-hidden="true" /> Technical capabilities
          </span>
          <span>What I build</span>
        </div>
        <div className="split-heading">
          <h2>
            From interface
            <br />
            to <em>infrastructure.</em>
          </h2>
          <p>
            The tools and practices I use to move from a responsive interface to
            a reliable application.
          </p>
        </div>
        <div
          className="capability-list"
          onPointerLeave={(event) => {
            if (
              event.pointerType === "mouse" &&
              window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
              !event.currentTarget.contains(document.activeElement)
            )
              setActive(null);
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
              setActive(null);
          }}
        >
          {capabilities.map((capability, index) => {
            const expanded = active === index;
            return (
              <button
                className={
                  expanded ? "capability-row is-active" : "capability-row"
                }
                type="button"
                key={capability.name}
                aria-expanded={expanded}
                aria-controls={`capability-description-${index}`}
                onPointerDown={(event) => {
                  lastPointer.current = event.pointerType;
                }}
                onPointerEnter={(event) => {
                  if (
                    event.pointerType === "mouse" &&
                    window.matchMedia("(hover: hover) and (pointer: fine)")
                      .matches
                  )
                    setActive(index);
                }}
                onFocus={(event) => {
                  if (
                    lastPointer.current !== "touch" &&
                    event.currentTarget.matches(":focus-visible")
                  ) {
                    setActive(index);
                  }
                }}
                onClick={(event) => {
                  const toggles =
                    event.detail === 0 ||
                    lastPointer.current === "touch" ||
                    window.matchMedia("(hover: none)").matches;
                  setActive(toggles && expanded ? null : index);
                }}
                onKeyDown={(event) => {
                  lastPointer.current = "keyboard";
                  if (event.key === "Escape") setActive(null);
                }}
              >
                <span className="capability-number">0{index + 1}</span>
                <span className="capability-name">{capability.name}</span>
                <CapabilityIcon index={index} />
                <span className="capability-detail">
                  <span className="stack">{capability.stack}</span>
                  <span
                    className="desc"
                    id={`capability-description-${index}`}
                    aria-hidden={!expanded}
                  >
                    <span>{capability.description}</span>
                  </span>
                </span>
                <span className="circle-arrow" aria-hidden="true">
                  <ActionIcon name="plus" />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
