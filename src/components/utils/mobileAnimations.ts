import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let mobileCtx: gsap.Context | null = null;

const mobileStart = "top 88%";

export function killMobileAnimations() {
  mobileCtx?.revert();
  mobileCtx = null;
}

export function setupMobileAnimations() {
  killMobileAnimations();

  if (window.innerWidth > 768) return;

  mobileCtx = gsap.context(() => {
    const photo = document.querySelector(".mobile-photo");
    if (photo) {
      gsap.fromTo(
        photo,
        { opacity: 0.3, y: 20, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 1,
          ease: "power3.out",
          delay: 0.35,
          clearProps: "opacity",
        }
      );
    }

    gsap.fromTo(
      ".about-me",
      { opacity: 0, y: 36 },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: "power2.out",
        scrollTrigger: {
          id: "mobile-about",
          trigger: ".about-section",
          start: mobileStart,
          toggleActions: "play none none reverse",
        },
      }
    );

    gsap.fromTo(
      ".whatIDO .what-box:first-child",
      { opacity: 0, y: 28 },
      {
        opacity: 1,
        y: 0,
        duration: 0.85,
        ease: "power2.out",
        scrollTrigger: {
          id: "mobile-what-title",
          trigger: ".whatIDO",
          start: mobileStart,
          toggleActions: "play none none reverse",
        },
      }
    );

    gsap.fromTo(
      ".what-content",
      { opacity: 0, y: 32 },
      {
        opacity: 1,
        y: 0,
        duration: 0.75,
        stagger: 0.12,
        ease: "power2.out",
        scrollTrigger: {
          id: "mobile-what-cards",
          trigger: ".what-box-in",
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      }
    );

    gsap.fromTo(
      ".work-section h2",
      { opacity: 0, y: 24 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: {
          id: "mobile-work-title",
          trigger: ".work-section",
          start: mobileStart,
          toggleActions: "play none none reverse",
        },
      }
    );

    const workBoxes = gsap.utils.toArray<HTMLElement>(".work-box");
    workBoxes.forEach((box, i) => {
      gsap.fromTo(
        box,
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: "power2.out",
          scrollTrigger: {
            trigger: box,
            start: "top 90%",
            toggleActions: "play none none reverse",
          },
          delay: i * 0.03,
        }
      );
    });

    gsap.fromTo(
      ".techstack-content h2",
      { opacity: 0, y: 24 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: {
          id: "mobile-tech-title",
          trigger: ".techstack-new",
          start: mobileStart,
          toggleActions: "play none none reverse",
        },
      }
    );

    gsap.fromTo(
      ".techstack-item",
      { opacity: 0, scale: 0.85 },
      {
        opacity: 1,
        scale: 1,
        duration: 0.4,
        stagger: 0.015,
        ease: "back.out(1.4)",
        scrollTrigger: {
          id: "mobile-tech-items",
          trigger: ".techstack-pyramid",
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      }
    );

    gsap.fromTo(
      ".cta-section",
      { opacity: 0, y: 24 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: {
          id: "mobile-cta",
          trigger: ".cta-section",
          start: mobileStart,
          toggleActions: "play none none reverse",
        },
      }
    );

    gsap.fromTo(
      ".contact-section",
      { opacity: 0, y: 28 },
      {
        opacity: 1,
        y: 0,
        duration: 0.85,
        ease: "power2.out",
        scrollTrigger: {
          id: "mobile-contact",
          trigger: ".contact-section",
          start: mobileStart,
          toggleActions: "play none none reverse",
        },
      }
    );
  });
}
