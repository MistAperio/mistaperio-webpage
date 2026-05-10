import { focusItems } from "../content";

export function Focus() {
  return (
    <section id="focus" className="focus" aria-labelledby="focus-title">
      <div className="section-grid" data-reveal>
        <p className="section-kicker">Focus</p>
        <h2 id="focus-title">工作方向</h2>
        <p>少量主题，长期维护，保持可读、可用、可协作。</p>
      </div>
      <div className="focus-list">
        {focusItems.map((item, index) => (
          <article className="focus-row" data-reveal key={item.title}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
