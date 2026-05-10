import { ArrowIcon } from "../components/Icons";
import { studio } from "../content";

export function Contact() {
  return (
    <section id="contact" className="closing" aria-labelledby="contact-title" data-reveal>
      <p className="section-kicker">Contact</p>
      <h2 id="contact-title">公开项目与协作，从 GitHub 开始。</h2>
      <a className="primary-link" href={studio.githubUrl} target="_blank" rel="noreferrer">
        打开 MistAperio <ArrowIcon />
      </a>
    </section>
  );
}
