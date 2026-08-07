import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";

let introDone = false;

/** Initialize / refresh mobile home page after DOM is ready. */
export async function bootMobileSite() {
  if (window.innerWidth > 768) return;

  const main = document.querySelector("main.main-body");
  if (main) {
    main.classList.add("main-active");
    gsap.set(main, { opacity: 1 });
  }

  const [{ initialFX }, { default: setSplitText }, { setAllTimeline }, mobile] =
    await Promise.all([
      import("./initialFX"),
      import("./splitText"),
      import("./GsapScroll"),
      import("./mobileAnimations"),
    ]);

  if (!introDone) {
    introDone = true;
    try {
      initialFX();
    } catch (err) {
      console.error("initialFX failed:", err);
      gsap.set("main, .container-main", { opacity: 1, autoAlpha: 1 });
    }
  }

  setAllTimeline();
  setSplitText();
  mobile.setupMobileAnimations();
  ScrollTrigger.refresh();
}

export function resetMobileBoot() {
  introDone = false;
}
