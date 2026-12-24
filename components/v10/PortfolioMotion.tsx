"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { BrandLogo } from "./BrandLogo";
import { startPortfolioMotion } from "./reference-motion";

// Per-document memory survives client navigation; a full load gets a new module.
let openingCompleted = false;

export function PortfolioMotion() {
  const loaderRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const loader = loaderRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!loader || openingCompleted) return;
    if (reduced.matches) {
      openingCompleted = true;
      return;
    }
    loader.hidden = false;
    loader.classList.add("run");
    document.querySelector(".hero .wrap")?.classList.add("enter");
    const finish = () => {
      loader.hidden = true;
      loader.classList.remove("run");
      openingCompleted = true;
    };
    const timer = window.setTimeout(finish, 1920);
    const onEnd = (event: AnimationEvent) => {
      if (
        event.animationName === "ymSweep" ||
        event.animationName === "ymSweepMobile"
      )
        finish();
    };
    const onPreference = () => {
      if (reduced.matches) finish();
    };
    loader.addEventListener("animationend", onEnd);
    reduced.addEventListener("change", onPreference);
    return () => {
      window.clearTimeout(timer);
      loader.removeEventListener("animationend", onEnd);
      reduced.removeEventListener("change", onPreference);
      loader.hidden = true;
      loader.classList.remove("run");
    };
  }, []);
  useEffect(() => startPortfolioMotion(), []);
  return (
    <div ref={loaderRef} className="loader" hidden aria-hidden="true">
      <div className="loadbase">
        <BrandLogo />
      </div>
      <div className="sweep">
        <svg viewBox="0 0 100 140" preserveAspectRatio="none">
          <path fill="var(--ink)" d="M0 0H100V100Q50 117 0 100Z" />
          <path
            fill="var(--accent)"
            d="M0 100Q50 117 100 100V127Q50 149 0 127Z"
          />
        </svg>
      </div>
    </div>
  );
}
