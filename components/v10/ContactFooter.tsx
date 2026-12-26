import { ContactForm } from "@/components/sections/ContactForm";
import { profileData } from "@/data/profile";
import { ActionIcon } from "@/components/v10/ActionIcon";

export function ContactSection() {
  return (
    <section className="scene contact" id="contact">
      <div className="wrap">
        <div className="section-label micro">
          <span>
            <i className="dot" aria-hidden="true" /> Start a conversation
          </span>
          <span>Remote / Pakistan</span>
        </div>
        <div className="contact-grid">
          <div className="contact-intro">
            <h2>
              Let&apos;s make
              <br />
              something
              <br />
              worth building.
            </h2>
            <p>
              Have a project, a technical challenge or an engineering
              opportunity? I&apos;d like to hear about it.
            </p>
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
          <ContactForm />
        </div>
      </div>
    </section>
  );
}

const footerLetters = "YASIR MARWAT.".split("");

export function SiteFooter() {
  return (
    <footer className="scene scene--dark site-footer" id="footer">
      <canvas className="motion" aria-hidden="true" />
      <div className="wrap footer-wrap">
        <div className="footer-head">
          <div className="footer-intro">
            <div className="micro">
              <i className="dot" aria-hidden="true" /> Let&apos;s connect
            </div>
            <h2>
              Good things
              <br />
              start somewhere.
            </h2>
            <p>
              Available for conversations about web applications, backend
              engineering and product development.
            </p>
            <a className="pill pill--light" href="#contact">
              Get in touch{" "}
              <span className="arrow">
                <ActionIcon />
              </span>
            </a>
          </div>
          <div className="footer-column">
            <h3>Explore</h3>
            <a href="#work">Selected work</a>
            <a href="#expertise">Expertise</a>
            <a href="#about">About me</a>
            <a href="#experience">Experience</a>
            <a href="#contact">Contact</a>
          </div>
          <div className="footer-column">
            <h3>Elsewhere</h3>
            <a
              href={profileData.socials.github}
              target="_blank"
              rel="noreferrer"
            >
              GitHub <ActionIcon />
            </a>
            <a
              href={profileData.socials.linkedin}
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn <ActionIcon />
            </a>
            <a href={profileData.resumeUrl} target="_blank" rel="noreferrer">
              Résumé <ActionIcon />
            </a>
            <a href="#home">
              Back to top <ActionIcon name="up" />
            </a>
          </div>
        </div>
        <div className="footer-word-area">
          <div className="footer-strip">
            <span>Open to the right opportunity</span>
            <span className="micro">Peshawar · Pakistan</span>
          </div>
          <div className="footer-wordmark" aria-label="Yasir Marwat">
            {footerLetters.map((letter, index) =>
              letter === " " ? (
                <span className="footer-space" key={index} />
              ) : (
                <span
                  className="letter"
                  aria-hidden="true"
                  key={`${letter}-${index}`}
                >
                  {letter}
                </span>
              ),
            )}
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Yasir Marwat</span>
          <div className="footercontrols">
            <button
              className="reset"
              type="button"
              aria-label="Reset the wordmark"
            >
              Reset <ActionIcon name="reset" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
