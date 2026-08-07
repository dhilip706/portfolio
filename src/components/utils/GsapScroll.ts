import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function replayWhatCardIntro() {
  document.querySelectorAll(".what-content-in").forEach((el) => {
    const node = el as HTMLElement;
    node.style.animation = "none";
    void node.offsetHeight;
    node.style.animation = "";
  });
}

const MONITOR_MATERIAL_NAMES = ["Material.018", "Material.027"];

type MonitorParts = {
  monitorMesh: THREE.Mesh | null;
  screenGlowMesh: THREE.Mesh | null;
};

function findMonitorAndScreen(character: THREE.Object3D): MonitorParts {
  let monitorMesh: THREE.Mesh | null = null;
  let screenGlowMesh: THREE.Mesh | null = null;

  character.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;

    if (obj.name === "screenlight") {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.transparent = true;
      mat.opacity = 0;
      mat.emissive.set("#C8BFFF");
      screenGlowMesh = mesh;
      return;
    }

    const mat = (
      Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
    ) as THREE.MeshStandardMaterial;
    if (!mat) return;

    const onDesk =
      obj.parent?.name === "Plane004" ||
      obj.name.toLowerCase().includes("screen") ||
      obj.name.toLowerCase().includes("monitor");

    if (
      onDesk &&
      (MONITOR_MATERIAL_NAMES.includes(mat.name) || mat.name.startsWith("Material."))
    ) {
      mat.transparent = true;
      mat.opacity = 0;
      if ("color" in mat) mat.color.set("#FFFFFF");
      if (!monitorMesh || MONITOR_MATERIAL_NAMES.includes(mat.name)) {
        monitorMesh = mesh;
      }
    }
  });

  return { monitorMesh, screenGlowMesh };
}

export function setCharTimeline(
  character: THREE.Object3D<THREE.Object3DEventMap> | null,
  camera: THREE.PerspectiveCamera
) {
  ScrollTrigger.getById("char-hide-career")?.kill();
  ScrollTrigger.getById("char-landing")?.kill();
  ScrollTrigger.getById("char-about")?.kill();
  ScrollTrigger.getById("char-what")?.kill();

  if (!character || window.innerWidth <= 1024) {
    if (window.innerWidth <= 1024) {
      gsap.set(".character-model", { autoAlpha: 0, visibility: "hidden" });
    }
    return;
  }

  let intensity = 0;
  setInterval(() => {
    intensity = Math.random();
  }, 200);

  const { monitorMesh, screenGlowMesh } = findMonitorAndScreen(character);

  if (screenGlowMesh?.material) {
    const screenMat = screenGlowMesh.material as THREE.MeshStandardMaterial;
    gsap.timeline({ repeat: -1, repeatRefresh: true }).to(screenMat, {
      emissiveIntensity: () => intensity * 8,
      duration: () => Math.random() * 0.6,
      delay: () => Math.random() * 0.1,
    });
  }

  const neckBone = character.getObjectByName("spine005");

  const tl1 = gsap.timeline({
    scrollTrigger: {
      id: "char-landing",
      trigger: ".landing-section",
      start: "top top",
      end: "bottom top",
      scrub: true,
      invalidateOnRefresh: true,
    },
  });

  const tl2 = gsap.timeline({
    scrollTrigger: {
      id: "char-about",
      trigger: ".about-section",
      start: "center 55%",
      end: "bottom top",
      scrub: true,
      invalidateOnRefresh: true,
    },
  });

  const tl3 = gsap.timeline({
    scrollTrigger: {
      id: "char-what",
      trigger: ".whatIDO",
      start: "top top",
      end: "bottom top",
      scrub: true,
      invalidateOnRefresh: true,
    },
  });

  gsap.set(".character-model", { autoAlpha: 1, visibility: "visible", y: "0%" });
  gsap.set(".whatIDO", { y: 0, clearProps: "transform" });
  gsap.set(".about-me", { y: 0, clearProps: "transform" });

  tl1
    .fromTo(character.rotation, { y: 0 }, { y: 0.7, duration: 1 }, 0)
    .to(camera.position, { z: 22 }, 0)
    .fromTo(".character-model", { x: 0 }, { x: "-25%", duration: 1 }, 0)
    .to(".landing-container", { opacity: 0, duration: 0.4 }, 0)
    .to(".landing-container", { y: "40%", duration: 0.8 }, 0)
    .to(".landing-info", { opacity: 0, duration: 0.3 }, 0);

  tl2
    .to(camera.position, { z: 75, y: 8.4, duration: 6, delay: 2, ease: "power3.inOut" }, 0)
    .to(".about-section", { y: "30%", duration: 6 }, 0)
    .to(".about-section", { opacity: 0, delay: 3, duration: 2 }, 0)
    .fromTo(
      ".character-model",
      { pointerEvents: "inherit" },
      { pointerEvents: "none", x: "-12%", delay: 2, duration: 5 },
      0
    )
    .to(character.rotation, { y: 0.92, x: 0.12, delay: 3, duration: 3 }, 0);

  if (neckBone) {
    tl2.to(neckBone.rotation, { x: 0.6, delay: 2, duration: 3 }, 0);
  }

  if (monitorMesh?.material) {
    const monitorMat = monitorMesh.material as THREE.MeshStandardMaterial;
    tl2
      .to(monitorMat, { opacity: 1, duration: 0.8, delay: 3.2 }, 0)
      .fromTo(monitorMesh.position, { y: -10, z: 2 }, { y: 0, z: 0, delay: 1.5, duration: 3 }, 0);
  }

  if (screenGlowMesh?.material) {
    const screenMat = screenGlowMesh.material as THREE.MeshStandardMaterial;
    tl2.to(screenMat, { opacity: 1, duration: 0.8, delay: 4.5 }, 0);
  }

  tl2
    .fromTo(".what-box-in", { display: "none" }, { display: "flex", duration: 0.1, delay: 6 }, 0)
    .call(replayWhatCardIntro, undefined, 6.05)
    .fromTo(
      ".character-rim",
      { opacity: 1, scaleX: 1.4 },
      { opacity: 0, scale: 0, y: "-70%", duration: 5, delay: 2 },
      0.3
    );

  // Keep the model anchored through most of What I Do; only fade/move out near section end
  tl3
    .to(character.rotation, { x: -0.04, duration: 2, ease: "none" }, 0)
    .fromTo(
      ".character-model",
      { y: "0%", autoAlpha: 1 },
      { y: "0%", autoAlpha: 1, duration: 0.7, ease: "none" },
      0
    )
    .fromTo(
      ".character-model",
      { autoAlpha: 1, y: "0%" },
      { autoAlpha: 0, y: "-50%", duration: 0.3, ease: "power1.in" },
      0.7
    );

  gsap.timeline({
    scrollTrigger: {
      id: "char-hide-career",
      trigger: ".career-section",
      start: "top 100%",
      end: "top 70%",
      scrub: true,
      invalidateOnRefresh: true,
    },
  }).to(".character-model", {
    autoAlpha: 0,
    visibility: "hidden",
    duration: 0.3,
    ease: "none",
  });

  ScrollTrigger.create({
    trigger: ".career-section",
    start: "top 85%",
    onEnter: () => {
      gsap.set(".character-model", {
        autoAlpha: 0,
        visibility: "hidden",
        pointerEvents: "none",
      });
    },
    onLeaveBack: () => {
      gsap.set(".character-model", {
        visibility: "visible",
        autoAlpha: 1,
        y: "0%",
        pointerEvents: "none",
      });
    },
  });
}

export function setAllTimeline() {
  ScrollTrigger.getById("career-timeline")?.kill();

  const careerInfo = document.querySelector(".career-info") as HTMLElement | null;
  const timelineEl = document.querySelector(".career-timeline") as HTMLElement | null;
  if (!careerInfo || !timelineEl) return;

  const isMobile = window.innerWidth <= 768;

  gsap.set(timelineEl, { clearProps: "maxHeight,scaleY,transform" });
  gsap.set(".career-info-box", { clearProps: "opacity" });
  gsap.set(".career-dot", { clearProps: "animationIterationCount" });

  if (isMobile) {
    gsap.set(timelineEl, {
      maxHeight: "none",
      height: "100%",
      transformOrigin: "top center",
      scaleY: 0,
      opacity: 1,
    });
  } else {
    gsap.set(timelineEl, {
      maxHeight: "0%",
      scaleY: 1,
      height: "100%",
      transformOrigin: "top center",
    });
  }

  const careerTimeline = gsap.timeline({
    scrollTrigger: {
      id: "career-timeline",
      trigger: careerInfo,
      start: isMobile ? "top 90%" : "top 68%",
      end: isMobile ? "bottom 10%" : "bottom 30%",
      scrub: true,
      invalidateOnRefresh: true,
    },
  });

  if (isMobile) {
    careerTimeline.fromTo(
      timelineEl,
      { scaleY: 0 },
      { scaleY: 1, ease: "none", duration: 1 },
      0
    );
  } else {
    careerTimeline.fromTo(
      timelineEl,
      { maxHeight: "0%" },
      { maxHeight: "100%", ease: "none", duration: 1 },
      0
    );
  }

  careerTimeline
    .fromTo(timelineEl, { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0)
    .fromTo(
      ".career-info-box",
      { opacity: 0 },
      { opacity: 1, stagger: 0.08, duration: 0.5 },
      0
    )
    .fromTo(
      ".career-dot",
      { animationIterationCount: "infinite" },
      {
        animationIterationCount: "1",
        delay: 0.3,
        duration: 0.1,
      },
      0
    );

  if (window.innerWidth > 1024) {
    careerTimeline.fromTo(
      ".career-section",
      { y: 0 },
      { y: "20%", duration: 0.5, delay: 0.2 },
      0
    );
  }
}
