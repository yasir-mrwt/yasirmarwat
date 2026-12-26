"use client";

import { useEffect, useRef, useState } from "react";
import { BrandLogo } from "@/components/v10/BrandLogo";
import { ActionIcon } from "@/components/v10/ActionIcon";
import { profileData } from "@/data/profile";

const navigation = [
  ["Work", "#work"],
  ["Expertise", "#expertise"],
  ["About", "#about"],
  ["Experience", "#experience"],
] as const;

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 1024px)");
    const closeOnDesktop = () => {
      if (!mobile.matches) setMenuOpen(false);
    };
    mobile.addEventListener("change", closeOnDesktop);
    return () => mobile.removeEventListener("change", closeOnDesktop);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (overviewOpen && !dialog.open) {
      dialog.showModal();
      dialog.querySelector<HTMLButtonElement>(".dialog-close")?.focus();
    }
    if (!overviewOpen && dialog.open) dialog.close();
  }, [overviewOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    document.body.classList.add("menu-open");
    const links = Array.from(
      document.querySelectorAll<HTMLAnchorElement>("#mobile-navigation a"),
    );
    links[0]?.focus();
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Tab") {
        const items = [menuTriggerRef.current, ...links].filter(
          Boolean,
        ) as HTMLElement[];
        const index = items.indexOf(document.activeElement as HTMLElement);
        if (event.shiftKey && index <= 0) {
          event.preventDefault();
          items.at(-1)?.focus();
        } else if (!event.shiftKey && index === items.length - 1) {
          event.preventDefault();
          items[0]?.focus();
        }
      }
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      window.requestAnimationFrame(() => menuTriggerRef.current?.focus());
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      document.body.classList.remove("menu-open");
    };
  }, [menuOpen]);

  return (
    <>
      <a className="skip" href="#work">
        Skip to selected work
      </a>
      <header className="site-nav">
        <a href="#home" aria-label="Yasir Marwat home">
          <BrandLogo />
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navigation.map(([label, href]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
        <button
          ref={menuTriggerRef}
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span>{menuOpen ? "Close" : "Menu"}</span>
          <i aria-hidden="true" />
        </button>
        <div className="nav-actions">
          <a
            className="text-link nav-resume"
            href={profileData.resumeUrl}
            target="_blank"
            rel="noreferrer"
          >
            Résumé <ActionIcon />
          </a>
          <a className="pill pill--light" href="#contact">
            Let&apos;s talk{" "}
            <span className="arrow">
              <ActionIcon />
            </span>
          </a>
        </div>
        <nav
          id="mobile-navigation"
          className="mobile-navigation"
          aria-label="Mobile navigation"
          hidden={!menuOpen}
        >
          {navigation.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setMenuOpen(false)}>
              {label === "Work" ? "Selected work" : label}
            </a>
          ))}
          <a href="#contact" onClick={() => setMenuOpen(false)}>
            Contact
          </a>
          <a href={profileData.resumeUrl} target="_blank" rel="noreferrer">
            Résumé
          </a>
        </nav>
      </header>
      <button
        className="recruiter-dialog-trigger"
        hidden
        type="button"
        onClick={() => {
          openerRef.current = document.activeElement as HTMLElement | null;
          setOverviewOpen(true);
        }}
        aria-haspopup="dialog"
      >
        Open recruiter overview
      </button>
      <dialog
        ref={dialogRef}
        className="portfolio-dialog"
        aria-label="Recruiter overview"
        onClose={() => {
          setOverviewOpen(false);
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
        <button
          className="dialog-close"
          type="button"
          aria-label="Close recruiter overview"
          onClick={() => dialogRef.current?.close()}
        >
          <ActionIcon name="close" />
        </button>
        <span className="micro">Recruiter overview</span>
        <h2>Yasir Marwat</h2>
        <p>{profileData.aiSummary}</p>
        <div className="dialog-fact">
          <strong>Focus</strong>
          <p>Full-stack product engineering with a backend-leaning focus.</p>
        </div>
        <div className="dialog-fact">
          <strong>Location</strong>
          <p>{profileData.location} · Open to remote collaboration.</p>
        </div>
        <div className="dialog-actions">
          <a
            className="text-link"
            href="#work"
            onClick={() => dialogRef.current?.close()}
          >
            Selected projects
          </a>
          <a
            className="text-link"
            href="#experience"
            onClick={() => dialogRef.current?.close()}
          >
            Experience
          </a>
          <a
            className="text-link"
            href={profileData.socials.linkedin}
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn <ActionIcon />
          </a>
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
          <a
            className="text-link"
            href={profileData.socials.github}
            target="_blank"
            rel="noreferrer"
          >
            GitHub <ActionIcon />
          </a>
          <a
            className="text-link"
            href="#contact"
            onClick={() => dialogRef.current?.close()}
          >
            Start a conversation
          </a>
        </div>
      </dialog>
    </>
  );
}
