"use client";

import { ActionIcon } from "@/components/v10/ActionIcon";

export function HeroSection() {
  return (
    <section className="scene scene--dark hero" id="home">
      <canvas className="motion" aria-hidden="true" />
      <div className="wrap hero-content">
        <div className="hero-identity">
          <i className="dot" aria-hidden="true" />
          <span className="hero-name">Yasir Marwat</span>
          <span className="hero-role">
            Full-stack engineer · Backend-leaning
          </span>
        </div>
        <h1>
          Building{" "}
          <span className="roll" aria-hidden="true">
            <span className="roll-track">
              <span>products</span>
              <span>systems</span>
              <span>web apps</span>
              <span>products</span>
            </span>
          </span>
          <span className="sr-only"> products and systems</span>
          <br />
          with purpose<span className="punct">.</span>
        </h1>
        <p>
          I build full-stack web applications with thoughtful interfaces,
          reliable APIs and dependable backend systems.
        </p>
        <div className="hero-actions">
          <a className="pill pill--light" href="#work">
            Explore my work{" "}
            <span className="arrow">
              <ActionIcon name="explore" />
            </span>
          </a>
          <button
            className="plain-link fast"
            type="button"
            onClick={(event) => {
              // Safari does not focus tapped buttons automatically. Preserve
              // this visible opener before forwarding to the shared dialog.
              event.currentTarget.focus({ preventScroll: true });
              document
                .querySelector<HTMLButtonElement>(".recruiter-dialog-trigger")
                ?.click();
            }}
          >
            Recruiter overview <ActionIcon />
          </button>
        </div>
      </div>
      <div className="hero-bottom">
        <div>
          <strong>Based in Peshawar, Pakistan</strong>
          <small>Remote collaboration</small>
        </div>
        <div>
          <strong>React · Next.js · Node.js</strong>
          <small>Product development &amp; deployment</small>
        </div>
        <a className="micro" href="#intro">
          Scroll to explore <ActionIcon name="down" />
        </a>
      </div>
    </section>
  );
}
