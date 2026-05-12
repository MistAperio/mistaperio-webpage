import { useEffect, useRef } from "react";
import logoSvg from "../../sources/lw-logo.svg?raw";

type Drawable = {
  ids: string[];
  shadowIds?: string[];
  start: number;
  duration: number;
  strokeWidth: number;
  rise?: number;
};

type PopTarget = {
  id: string;
  shadowId?: string;
  start: number;
  duration: number;
};

const drawables: Drawable[] = [
  { ids: ["path14436"], shadowIds: ["path14461"], start: 80, duration: 340, strokeWidth: 1.7, rise: 8 },
  { ids: ["path14438"], shadowIds: ["path14465"], start: 190, duration: 360, strokeWidth: 1.7, rise: 8 },
  { ids: ["path14437"], shadowIds: ["path14462"], start: 310, duration: 350, strokeWidth: 1.7, rise: 8 },
  { ids: ["path14434"], shadowIds: ["path14466"], start: 560, duration: 430, strokeWidth: 1.55 },
  { ids: ["path14435"], shadowIds: ["path14464"], start: 780, duration: 300, strokeWidth: 1.45 },
  { ids: ["path14440", "path14441"], shadowIds: ["path14472", "path14473"], start: 1020, duration: 320, strokeWidth: 1.35 },
];

const popTargets: PopTarget[] = [
  { id: "path14439", start: 1260, duration: 220 },
  { id: "path14442", shadowId: "path14474", start: 1320, duration: 240 },
];

const allAnimatedIds = [
  ...drawables.flatMap((item) => [...item.ids, ...(item.shadowIds ?? [])]),
  ...popTargets.flatMap((item) => [item.id, item.shadowId].filter(Boolean) as string[]),
];

const totalDuration = 1620;

function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}

function easeInOut(value: number) {
  const t = clamp(value);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function popEase(value: number) {
  const t = clamp(value);
  const c1 = 1.65;
  const c3 = c1 + 1;

  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function numberFromStyle(value: string, fallback: number) {
  const parsed = Number.parseFloat(value);

  return Number.isFinite(parsed) ? parsed : fallback;
}

function getPath(svg: SVGSVGElement, id: string) {
  return svg.querySelector<SVGPathElement>(`#${id}`);
}

function getTargetFill(path: SVGPathElement) {
  return path.style.fill || path.getAttribute("fill") || "currentColor";
}

function setScaleFromCenter(path: SVGGraphicsElement, scale: number) {
  const box = path.getBBox();
  const centerX = box.x + box.width / 2;
  const centerY = box.y + box.height / 2;

  path.setAttribute(
    "transform",
    `translate(${centerX} ${centerY}) scale(${scale}) translate(${-centerX} ${-centerY})`,
  );
}

function finishLogo(svg: SVGSVGElement) {
  for (const id of allAnimatedIds) {
    const path = getPath(svg, id);
    if (!path) continue;

    const targetOpacity = path.dataset.targetOpacity ?? "1";
    const targetFillOpacity = path.dataset.targetFillOpacity ?? "1";

    path.style.opacity = targetOpacity;
    path.style.fillOpacity = targetFillOpacity;
    path.style.strokeOpacity = "0";
    path.style.strokeDashoffset = "0";
    path.style.strokeDasharray = "none";
    path.removeAttribute("transform");
  }
}

export function HeroLogoPlayer() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const parser = new DOMParser();
    const parsed = parser.parseFromString(logoSvg, "image/svg+xml");
    const svg = document.importNode(parsed.documentElement, true) as unknown as SVGSVGElement;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    container.replaceChildren(svg);

    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "雾启工作室图标");
    svg.style.width = "100%";
    svg.style.height = "100%";
    svg.style.display = "block";
    svg.style.overflow = "visible";

    for (const id of allAnimatedIds) {
      const path = getPath(svg, id);
      if (!path) continue;

      path.dataset.targetOpacity = path.style.opacity || path.getAttribute("opacity") || "1";
      path.dataset.targetFillOpacity =
        path.style.fillOpacity || path.getAttribute("fill-opacity") || "1";
    }

    if (prefersReducedMotion) {
      finishLogo(svg);
      return;
    }

    for (const item of drawables) {
      for (const id of item.ids) {
        const path = getPath(svg, id);
        if (!path) continue;

        const length = path.getTotalLength();
        path.dataset.length = `${length}`;
        path.style.fillOpacity = "0";
        path.style.stroke = getTargetFill(path);
        path.style.strokeWidth = `${item.strokeWidth}`;
        path.style.strokeLinecap = "round";
        path.style.strokeLinejoin = "round";
        path.style.strokeDasharray = `${length}`;
        path.style.strokeDashoffset = `${length}`;
        path.style.strokeOpacity = "0";
        path.style.vectorEffect = "non-scaling-stroke";

        if (item.rise) {
          path.setAttribute("transform", `translate(0 ${item.rise})`);
        }
      }

      for (const id of item.shadowIds ?? []) {
        const path = getPath(svg, id);
        if (!path) continue;

        path.style.opacity = "0";

        if (item.rise) {
          path.setAttribute("transform", `translate(0 ${item.rise})`);
        }
      }
    }

    for (const item of popTargets) {
      for (const id of [item.id, item.shadowId].filter(Boolean) as string[]) {
        const path = getPath(svg, id);
        if (!path) continue;

        path.style.opacity = "0";
        path.style.fillOpacity = path.dataset.targetFillOpacity ?? "1";
        setScaleFromCenter(path, 0.18);
      }
    }

    let frameId = 0;
    const startedAt = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startedAt;

      for (const item of drawables) {
        const p = easeInOut((elapsed - item.start) / item.duration);
        const fillP = easeInOut((elapsed - item.start - item.duration * 0.58) / (item.duration * 0.42));
        const lineP = p < 0.72 ? easeInOut(p / 0.72) : 1 - easeInOut((p - 0.72) / 0.28);
        const offsetP = 1 - p;

        for (const id of item.ids) {
          const path = getPath(svg, id);
          if (!path) continue;

          const length = numberFromStyle(path.dataset.length ?? "", 0);
          const targetFillOpacity = numberFromStyle(path.dataset.targetFillOpacity ?? "", 1);
          path.style.strokeDashoffset = `${length * offsetP}`;
          path.style.strokeOpacity = `${lineP}`;
          path.style.fillOpacity = `${targetFillOpacity * fillP}`;

          if (item.rise) {
            const rise = item.rise * (1 - p);
            path.setAttribute("transform", rise > 0.01 ? `translate(0 ${rise})` : "");
          }
        }

        for (const id of item.shadowIds ?? []) {
          const path = getPath(svg, id);
          if (!path) continue;

          const targetOpacity = numberFromStyle(path.dataset.targetOpacity ?? "", 1);
          path.style.opacity = `${targetOpacity * easeInOut((elapsed - item.start - 80) / (item.duration * 0.7))}`;

          if (item.rise) {
            const rise = item.rise * (1 - p);
            path.setAttribute("transform", rise > 0.01 ? `translate(0 ${rise})` : "");
          }
        }
      }

      for (const item of popTargets) {
        const p = easeInOut((elapsed - item.start) / item.duration);
        const scale = 0.18 + 0.82 * popEase(p);

        for (const id of [item.shadowId, item.id].filter(Boolean) as string[]) {
          const path = getPath(svg, id);
          if (!path) continue;

          const targetOpacity = numberFromStyle(path.dataset.targetOpacity ?? "", 1);
          path.style.opacity = `${targetOpacity * p}`;
          setScaleFromCenter(path, scale);
        }
      }

      if (elapsed < totalDuration) {
        frameId = requestAnimationFrame(tick);
        return;
      }

      finishLogo(svg);
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, []);

  return <div ref={containerRef} className="hero-logo-player" />;
}
