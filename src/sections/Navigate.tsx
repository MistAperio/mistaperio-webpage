import { ArrowIcon } from "../components/Icons";
import { navItems } from "../content";

export function Navigate() {
  return (
    <section id="navigate" className="navigate" aria-labelledby="navigate-title">
      <div className="section-grid" data-reveal>
        <p className="section-kicker">Navigate</p>
        <h2 id="navigate-title">快速导航</h2>
        <p>把主页当作索引使用，直接进入你需要的位置。</p>
      </div>
      <div className="nav-list">
        {navItems.map((item) => (
          <a
            className="nav-row"
            href={item.href}
            target={item.href.startsWith("http") ? "_blank" : undefined}
            rel={item.href.startsWith("http") ? "noreferrer" : undefined}
            data-reveal
            key={item.label}
          >
            <span>
              <strong>{item.label}</strong>
              <small>{item.detail}</small>
            </span>
            <ArrowIcon />
          </a>
        ))}
      </div>
    </section>
  );
}
