import { useEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import HoverLinks from "./HoverLinks";
import { gsap } from "gsap";
import Lenis from "lenis";
import { config } from "../config";
import "./styles/Navbar.css";

gsap.registerPlugin(ScrollTrigger);
export let lenis: Lenis | null = null;

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const setupLenis = () => {
      if (window.innerWidth <= 768) {
        lenis?.destroy();
        lenis = null;
        return;
      }
      if (lenis) return;

      lenis = new Lenis({
        duration: 1.3,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: "vertical",
        gestureOrientation: "vertical",
        smoothWheel: true,
        wheelMultiplier: 1.05,
        touchMultiplier: 1,
        infinite: false,
      });
      lenis.stop();
    };

    setupLenis();

    const raf = (time: number) => {
      lenis?.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const links = document.querySelectorAll(".header .nav-links a");
    const onLinkClick = (e: Event) => {
      const elem = e.currentTarget as HTMLAnchorElement;
      const section = elem.getAttribute("data-href");
      if (!section) return;

      setMenuOpen(false);

      if (window.innerWidth > 1024 && lenis) {
        e.preventDefault();
        const target = document.querySelector(section) as HTMLElement;
        if (target) {
          lenis.scrollTo(target, { offset: 0, duration: 1.5 });
        }
      } else {
        e.preventDefault();
        const target = document.querySelector(section) as HTMLElement;
        target?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    links.forEach((link) => {
      link.addEventListener("click", onLinkClick);
    });

    const onResize = () => {
      setupLenis();
      lenis?.resize();
      if (window.innerWidth > 768) setMenuOpen(false);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafId);
      links.forEach((link) => {
        link.removeEventListener("click", onLinkClick);
      });
      window.removeEventListener("resize", onResize);
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <div className={`header ${menuOpen ? "nav-open" : ""}`}>
        <a
          href={config.contact.linkedin}
          className="navbar-title"
          data-cursor="disable"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="DHILIPAN M on LinkedIn"
        >
          DHILIPAN M
        </a>

        <button
          type="button"
          className="nav-toggle"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span />
          <span />
          <span />
        </button>

        <a
          href="mailto:dhilipanmurugesan705@gmail.com"
          className="navbar-connect"
          data-cursor="disable"
        >
          dhilipanmurugesan705@gmail.com
        </a>

        <ul className="nav-links">
          <li>
            <a data-href="#about" href="#about">
              <HoverLinks text="ABOUT" />
            </a>
          </li>
          <li>
            <a data-href="#work" href="#work">
              <HoverLinks text="WORK" />
            </a>
          </li>
          <li>
            <a data-href="#contact" href="#contact">
              <HoverLinks text="CONTACT" />
            </a>
          </li>
        </ul>
      </div>

      <div className="landing-circle1" />
      <div className="nav-fade" />
      {menuOpen && (
        <button
          type="button"
          className="nav-backdrop"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
        />
      )}
    </>
  );
};

export default Navbar;
