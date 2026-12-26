import Image from "next/image";
import { experience } from "@/data/experience";
import { profileData } from "@/data/profile";
import { ActionIcon } from "@/components/v10/ActionIcon";

export function AboutSection() {
  return (
    <section className="scene about" id="about">
      <div className="wrap">
        <div className="section-label micro">
          <span>
            <i className="dot" aria-hidden="true" /> The person behind the work
          </span>
          <span>Peshawar, Pakistan</span>
        </div>
        <div className="about-grid">
          <div className="portrait">
            <Image
              src="/profile/yasir-marwat.webp"
              alt="Portrait of Yasir Marwat"
              fill
              sizes="(max-width: 700px) 100vw, 45vw"
            />
            <small>YASIR MARWAT / PESHAWAR</small>
          </div>
          <div className="about-copy">
            <h2>
              Hi, I&apos;m <em>Yasir.</em>
            </h2>
            <p>
              I&apos;m a full-stack developer based in Peshawar. I&apos;m drawn
              to developer tools, real-time applications and the systems behind
              everyday products.
            </p>
            <p>
              I enjoy tracing a request from the interface to the database,
              investigating why things break, and turning those discoveries into
              software that is easier to use and maintain.
            </p>
            <div className="about-links">
              <a
                className="pill"
                href={profileData.socials.github}
                target="_blank"
                rel="noreferrer"
              >
                Explore GitHub{" "}
                <span className="arrow">
                  <ActionIcon />
                </span>
              </a>
              <a
                className="text-link"
                href={profileData.socials.linkedin}
                target="_blank"
                rel="noreferrer"
              >
                LinkedIn{" "}
                <span className="mobile-cta-arrow" aria-hidden="true">
                  <ActionIcon />
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ExperienceSection() {
  return (
    <section className="scene experience" id="experience">
      <div className="wrap">
        <div className="section-label micro">
          <span>
            <i className="dot" aria-hidden="true" /> Career history
          </span>
          <span>2025 — 2026</span>
        </div>
        <div className="experience-head">
          <div>
            <h2>
              Professional
              <br />
              <em>experience.</em>
            </h2>
            <p>
              Hands-on experience building and improving web applications in
              professional development teams.
            </p>
          </div>
          <a
            className="pill"
            href={profileData.resumeUrl}
            target="_blank"
            rel="noreferrer"
          >
            View résumé{" "}
            <span className="arrow">
              <ActionIcon />
            </span>
          </a>
        </div>
        <div className="experience-table">
          <div className="expline" aria-hidden="true" />
          {[...experience].reverse().map((item) => (
            <article
              className="experience-row"
              key={`${item.company}-${item.period}`}
            >
              <time>{item.period}</time>
              <div>
                <h3>{item.company}</h3>
                <small>{item.role}</small>{" "}
                <span>
                  {item.location} · {item.arrangement}
                </span>
              </div>
              <p>{item.responsibilities.join(" ")}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
