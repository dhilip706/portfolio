import { useEffect, useRef } from "react";
import "./styles/WhatIDo.css";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { config } from "../config";

const WhatIDo = () => {
  const containerRef = useRef<(HTMLDivElement | null)[]>([]);
  const setRef = (el: HTMLDivElement | null, index: number) => {
    containerRef.current[index] = el;
  };

  useEffect(() => {
    const isTouch =
      ScrollTrigger.isTouch || window.matchMedia("(hover: none)").matches;
    if (!isTouch) return;

    const handlers: Array<{ el: HTMLDivElement; fn: () => void }> = [];

    containerRef.current.forEach((container) => {
      if (!container) return;
      container.classList.remove("what-noTouch");
      const fn = () => handleClick(container);
      container.addEventListener("click", fn);
      handlers.push({ el: container, fn });
    });

    return () => {
      handlers.forEach(({ el, fn }) => el.removeEventListener("click", fn));
    };
  }, []);

  return (
    <div className="whatIDO">
      <div className="whatIDO-sticky">
        <div className="what-box">
          <h2 className="what-section-title">
            <span className="what-title-line">
              <span className="what-title-white">WHAT</span>
            </span>
            <span className="what-title-line">
              <span className="what-title-white">I </span>
              <span className="what-title-accent">DO</span>
            </span>
          </h2>
        </div>

        <div className="what-box">
          <div className="what-box-in">
            <div
              className="what-content what-noTouch"
              ref={(el) => setRef(el, 0)}
            >
              <div className="what-corner"></div>
              <div className="what-content-in">
                <h3>{config.skills.develop.title}</h3>
                <h4>{config.skills.develop.description}</h4>
                <p>{config.skills.develop.details}</p>
                <h5>Skillset & tools</h5>
                <div className="what-content-flex">
                  {config.skills.develop.tools.map((tool, index) => (
                    <div key={index} className="what-tags">
                      {tool}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div
              className="what-content what-noTouch"
              ref={(el) => setRef(el, 1)}
            >
              <div className="what-corner"></div>
              <div className="what-content-in">
                <h3>{config.skills.design.title}</h3>
                <h4>{config.skills.design.description}</h4>
                <p>{config.skills.design.details}</p>
                <h5>Skillset & tools</h5>
                <div className="what-content-flex">
                  {config.skills.design.tools.map((tool, index) => (
                    <div key={index} className="what-tags">
                      {tool}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WhatIDo;

function handleClick(container: HTMLDivElement) {
  container.classList.toggle("what-content-active");
  container.classList.remove("what-sibling");
  if (container.parentElement) {
    const siblings = Array.from(container.parentElement.children);

    siblings.forEach((sibling) => {
      if (sibling !== container) {
        sibling.classList.remove("what-content-active");
        sibling.classList.toggle("what-sibling");
      }
    });
  }
}
