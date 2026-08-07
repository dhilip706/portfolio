import { PropsWithChildren, useEffect, useState } from "react";
import About from "./About";
import Career from "./Career";
import Contact from "./Contact";
import Cursor from "./Cursor";
import Landing from "./Landing";
import Navbar from "./Navbar";
import SocialIcons from "./SocialIcons";
import WhatIDo from "./WhatIDo";
import Work from "./Work";
import TechStackNew from "./TechStackNew";
import CallToAction from "./CallToAction";
import setSplitText from "./utils/splitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { killMobileAnimations } from "./utils/mobileAnimations";
import { setAllTimeline } from "./utils/GsapScroll";
import { bootMobileSite, resetMobileBoot } from "./utils/bootMobile";

const MainContainer = ({ children }: PropsWithChildren) => {
  const [isDesktopView, setIsDesktopView] = useState(
    () => window.innerWidth > 1024
  );
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 768);

  useEffect(() => {
    const syncExperience = (w: number) => {
      if (w <= 768) {
        void bootMobileSite();
      } else {
        resetMobileBoot();
        killMobileAnimations();
        setSplitText();
        setAllTimeline();
      }
      ScrollTrigger.refresh();
    };

    const resizeHandler = () => {
      const w = window.innerWidth;
      setIsDesktopView(w > 1024);
      setIsMobile(w <= 768);
      if (w > 768) {
        resetMobileBoot();
      }
      syncExperience(w);
    };

    requestAnimationFrame(() => {
      requestAnimationFrame(() => syncExperience(window.innerWidth));
    });

    window.addEventListener("resize", resizeHandler);
    return () => {
      window.removeEventListener("resize", resizeHandler);
      killMobileAnimations();
    };
  }, []);

  return (
    <div className="container-main">
      <Cursor />
      <Navbar />
      <SocialIcons />
      {isDesktopView && !isMobile && children}
      <div className="container-main">
        <Landing />
        <About />
        <WhatIDo />
        <Career />
        <Work />
        <TechStackNew />
        <CallToAction />
        <Contact />
      </div>
    </div>
  );
};

export default MainContainer;
