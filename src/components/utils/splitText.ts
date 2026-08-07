import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TextSplitter } from "../../utils/textSplitter";

interface ParaElement extends HTMLElement {
  anim?: gsap.core.Animation;
  split?: TextSplitter;
}

gsap.registerPlugin(ScrollTrigger);

let refreshListenerBound = false;

export default function setSplitText() {
  ScrollTrigger.config({ ignoreMobileResize: true });

  const isMobile = window.innerWidth <= 768;
  const paras: NodeListOf<ParaElement> = document.querySelectorAll(".para");
  const titles: NodeListOf<ParaElement> = document.querySelectorAll(
    ".title:not(.about-section-title):not(.what-section-title)"
  );

  const TriggerStart = isMobile
    ? "top 88%"
    : window.innerWidth <= 1024
      ? "top 60%"
      : "20% 60%";
  const ToggleAction = "play pause resume reverse";
  const yOffset = isMobile ? 28 : 80;
  const charRotate = isMobile ? 0 : 10;

  paras.forEach((para: ParaElement) => {
    para.classList.add("visible");
    if (para.anim) {
      para.anim.progress(1).kill();
      para.split?.revert();
    }

    para.split = new TextSplitter(para, {
      type: "lines,words",
      linesClass: "split-line",
    });

    para.anim = gsap.fromTo(
      para.split.words,
      { autoAlpha: 0, y: yOffset },
      {
        autoAlpha: 1,
        scrollTrigger: {
          trigger: para.parentElement?.parentElement ?? para,
          toggleActions: ToggleAction,
          start: TriggerStart,
        },
        duration: isMobile ? 0.75 : 1,
        ease: "power3.out",
        y: 0,
        stagger: isMobile ? 0.012 : 0.02,
      }
    );
  });
  titles.forEach((title: ParaElement) => {
    if (title.anim) {
      title.anim.progress(1).kill();
      title.split?.revert();
    }
    title.split = new TextSplitter(title, {
      type: "chars,lines",
      linesClass: "split-line",
    });

    const inWhatIDO = title.closest(".whatIDO");
    const titleTrigger = inWhatIDO ?? title.parentElement?.parentElement ?? title;
    const titleStart = inWhatIDO
      ? window.innerWidth <= 1024
        ? "top 60%"
        : "20% 60%"
      : TriggerStart;

    title.anim = gsap.fromTo(
      title.split.chars,
      { autoAlpha: 0, y: yOffset, rotate: charRotate },
      {
        autoAlpha: 1,
        scrollTrigger: {
          trigger: titleTrigger,
          toggleActions: ToggleAction,
          start: titleStart,
        },
        duration: isMobile ? 0.65 : 0.8,
        ease: "power2.inOut",
        y: 0,
        rotate: 0,
        stagger: isMobile ? 0.02 : 0.03,
      }
    );
  });

  if (!refreshListenerBound && window.innerWidth > 768) {
    refreshListenerBound = true;
    let refreshTimer: ReturnType<typeof setTimeout>;
    ScrollTrigger.addEventListener("refresh", () => {
      if (window.innerWidth <= 768) return;
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => setSplitText(), 200);
    });
  }
}
