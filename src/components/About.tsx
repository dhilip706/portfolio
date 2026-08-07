import "./styles/About.css";
import { config } from "../config";

const About = () => {
  const titleParts = config.about.title.trim().split(/\s+/);
  const titleAccent = titleParts.pop() ?? "";
  const titlePrimary = titleParts.join(" ") || titleAccent;

  return (
    <div className="about-section" id="about">
      <div className="about-me">
        <h3 className="about-section-title">
          <span className="about-title-primary">
            {titlePrimary}
            <span className="about-title-underline" aria-hidden="true" />
          </span>
          <span className="about-title-accent">{titleAccent}</span>
        </h3>
        <p className="para">
          {config.about.description}
        </p>
      </div>
    </div>
  );
};

export default About;
