import Image from "next/image";

const principles = [
  {
    title: "Think in systems.",
    text: "Design the APIs, data models and validation that support each feature.",
    image: "/approach/build-with-purpose.webp",
    alt: "Planning notes representing systems thinking",
  },
  {
    title: "Build with purpose.",
    text: "Create useful interfaces connected to dependable backend services.",
    image: "/approach/ship-with-confidence.webp",
    alt: "Modular building blocks representing purposeful development",
  },
  {
    title: "Ship with confidence.",
    text: "Test key workflows, resolve defects and automate the path to deployment.",
    image: "/approach/think-in-systems.webp",
    alt: "A completed checklist representing confident delivery",
  },
] as const;

export function IntroductionSection() {
  return (
    <div className="scroll-stage intro-stage">
      <section className="scene introduction" id="intro">
        <div className="wrap">
          <div className="intro-grid">
            <span className="micro">
              <i className="dot" aria-hidden="true" /> My approach
            </span>
            <p className="statement">
              {"A great interface is only half the product. I care equally about the APIs, data and systems that make it work."
                .split(" ")
                .map((word, index) => (
                  <span key={index}>{word} </span>
                ))}
            </p>
          </div>
          <div className="intro-foot">
            <p>
              I build across the whole stack, from the first user interaction to
              the systems running in production.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export function PrinciplesSection() {
  return (
    <div className="scroll-stage principles-stage">
      <section className="scene principles" id="principles">
        <div className="wrap">
          <h2 className="opposed-heading">
            <span className="right">THREE PRINCIPLES.</span>
            <span className="left">ONE APPROACH.</span>
          </h2>
          <div className="editorial-intro">
            <span className="micro">
              <i className="dot" aria-hidden="true" /> From idea to delivery
            </span>
            <p>
              The way I approach product development, from the systems
              underneath to the experience people use.
            </p>
          </div>
          <div className="stack-hint" aria-hidden="true">
            <span>Approach</span>
            <span className="stack-count">01 / 03</span>
            <span className="track">
              <i />
              <i />
              <i />
            </span>
          </div>
          <div className="principle-grid">
            {principles.map((principle, index) => (
              <article className="principle-card" key={principle.title}>
                <div className="principle-art">
                  <Image
                    src={principle.image}
                    alt={principle.alt}
                    fill
                    sizes="(max-width: 700px) 100vw, 33vw"
                  />
                  <span className="asset-index" aria-hidden="true">
                    0{index + 1}
                  </span>
                </div>
                <h3>{principle.title}</h3>
                <p>{principle.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
