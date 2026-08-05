"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Site-wide scroll motion — IntersectionObserver + CSS transitions (no GSAP/Lenis).
 *
 *  - [data-reveal]       → eases + focus-blurs in on enter. Direction via the
 *      value: "up" (default) | "left" | "right" | "scale" | "fade", plus an
 *      optional [data-reveal-delay="0.1"] (seconds).
 *  - [data-reveal-group] → direct children stagger in.
 *  - [data-count]        → counts 0 → the attribute value when it scrolls in.
 *
 * Content stays visible with no JS (elements only hide once `.reveal-ready` is
 * set); prefers-reduced-motion shows everything — and final counts — at once.
 */
export function ScrollAnimations() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const counters = Array.from(document.querySelectorAll<HTMLElement>("[data-count]"));

    if (reduce) {
      counters.forEach((el) => (el.textContent = el.dataset.count ?? el.textContent));
      return;
    }

    const root = document.documentElement;
    root.classList.add("reveal-ready");

    const STAGGER = 0.075; // seconds between grouped children
    const reveal = (el: HTMLElement) => {
      if (el.hasAttribute("data-reveal-group")) {
        (Array.from(el.children) as HTMLElement[]).forEach(
          (kid, i) => (kid.style.transitionDelay = `${i * STAGGER}s`),
        );
      } else if (el.dataset.revealDelay) {
        el.style.transitionDelay = `${Number.parseFloat(el.dataset.revealDelay)}s`;
      }
      el.classList.add("is-revealed");
    };

    const io = new IntersectionObserver(
      (entries, obs) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            reveal(e.target as HTMLElement);
            obs.unobserve(e.target);
          }
        }
      },
      { threshold: 0.1 },
    );
    document
      .querySelectorAll<HTMLElement>("[data-reveal], [data-reveal-group]")
      .forEach((el) => {
        if (el.getBoundingClientRect().bottom <= 0) reveal(el); // already scrolled past → show now
        else io.observe(el);
      });

    // Count-up figures — animate 0 → target once on enter.
    const countUp = (el: HTMLElement) => {
      const to = Number.parseFloat(el.dataset.count || "0");
      const dur = 1100;
      let start = 0;
      const step = (now: number) => {
        if (!start) start = now;
        const p = Math.min(1, (now - start) / dur);
        el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toString();
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = to.toString();
      };
      requestAnimationFrame(step);
    };
    const countIO = new IntersectionObserver(
      (entries, obs) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            countUp(e.target as HTMLElement);
            obs.unobserve(e.target);
          }
        }
      },
      { threshold: 0.5 },
    );
    // Reset below-fold figures to 0 (in-view / no-JS / crawler keeps the real SSR value).
    counters.forEach((el) => {
      if (el.getBoundingClientRect().top >= window.innerHeight) {
        el.textContent = "0";
        countIO.observe(el);
      }
    });

    return () => {
      io.disconnect();
      countIO.disconnect();
    };
  }, [pathname]);

  return null;
}
