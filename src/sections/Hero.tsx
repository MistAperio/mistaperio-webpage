import { studio } from "../content";
import { ArrowIcon } from "../components/Icons";
import { LogoFrame } from "../components/LogoFrame";

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-plane" aria-hidden="true">
        <div className="mist-layer mist-one" />
        <div className="mist-layer mist-two" />
        <div className="orbital-line" />
      </div>
      <div className="hero-inner">
        <div className="hero-copy" data-reveal>
          <p className="eyebrow">{studio.englishName}</p>
          <h1 id="hero-title">{studio.name}</h1>
          <p className="tagline">{studio.motto}</p>
          <p className="hero-text">
            一个安静推进想法的工作室入口，集中展示项目、方向与公开协作位置。
          </p>
          <div className="hero-actions">
            <a className="primary-link" href={studio.githubUrl} target="_blank" rel="noreferrer">
              前往 GitHub <ArrowIcon />
            </a>
            <a className="secondary-link" href="#navigate">
              浏览导航
            </a>
          </div>
        </div>
        <div className="hero-mark" data-reveal>
          <LogoFrame size="large" alt="雾启工作室标志" />
        </div>
      </div>
    </section>
  );
}
