import { useEffect, useRef } from "react";
import logoSvg from "../../sources/lw-logo.svg?raw";

type Drawable = {
  ids: string[];
  shadowIds?: string[];
  start: number;
  duration: number;
  strokeWidth: number;
  rise?: number;
  shapeReveal?: boolean;
};

type PopTarget = {
  id: string;
  shadowId?: string;
  start: number;
  duration: number;
  rise?: number;
};

type WipeTarget = {
  ids: string[];
  shadowIds?: string[];
  start: number;
  duration: number;
};

const drawables: Drawable[] = [
  { ids: ["path14436"], shadowIds: ["path14461"], start: 80, duration: 340, strokeWidth: 1.7, rise: 8 },
  { ids: ["path14438"], shadowIds: ["path14465"], start: 190, duration: 360, strokeWidth: 1.7, rise: 8 },
  { ids: ["path14437"], shadowIds: ["path14462"], start: 310, duration: 350, strokeWidth: 1.7, rise: 8 },
  {
    ids: ["path14434"],
    shadowIds: ["path14466"],
    start: 560,
    duration: 430,
    strokeWidth: 1.55,
    shapeReveal: true,
  },
  {
    ids: ["path14435"],
    shadowIds: ["path14464"],
    start: 780,
    duration: 300,
    strokeWidth: 1.45,
    shapeReveal: true,
  },
];

const wipeTargets: WipeTarget[] = [
  { ids: ["path14440", "path14441"], shadowIds: ["path14472", "path14473"], start: 1020, duration: 320 },
];

const popTargets: PopTarget[] = [
  { id: "path14439", start: 1260, duration: 220, rise: 5 },
  { id: "path14442", shadowId: "path14474", start: 1320, duration: 240, rise: 6 },
];

const allAnimatedIds = [
  ...drawables.flatMap((item) => [...item.ids, ...(item.shadowIds ?? [])]),
  ...wipeTargets.flatMap((item) => [...item.ids, ...(item.shadowIds ?? [])]),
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

function getCenter(path: SVGGraphicsElement) {
  const box = path.getBBox();

  return {
    x: box.x + box.width / 2,
    y: box.y + box.height / 2,
  };
}

function setScaleFromCenter(path: SVGGraphicsElement, scale: number, rise = 0) {
  const center = getCenter(path);

  path.setAttribute(
    "transform",
    `translate(${center.x} ${center.y + rise}) scale(${scale}) translate(${-center.x} ${-center.y})`,
  );
}

function getCombinedBox(paths: SVGGraphicsElement[]) {
  const boxes = paths.map((path) => path.getBBox());
  const minX = Math.min(...boxes.map((box) => box.x));
  const minY = Math.min(...boxes.map((box) => box.y));
  const maxX = Math.max(...boxes.map((box) => box.x + box.width));
  const maxY = Math.max(...boxes.map((box) => box.y + box.height));

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  };
}

function createWipeMask(svg: SVGSVGElement, target: WipeTarget, index: number) {
  const paths = [...target.ids, ...(target.shadowIds ?? [])]
    .map((id) => getPath(svg, id))
    .filter(Boolean) as SVGPathElement[];

  if (paths.length === 0) return undefined;

  let defs = svg.querySelector("defs");
  if (!defs) {
    defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
    svg.prepend(defs);
  }

  const box = getCombinedBox(paths);
  const padding = 8;
  const maskId = `hero-logo-wipe-${index}`;
  const mask = document.createElementNS("http://www.w3.org/2000/svg", "mask");
  const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");

  mask.setAttribute("id", maskId);
  mask.setAttribute("maskUnits", "userSpaceOnUse");
  mask.setAttribute("x", `${box.x - padding}`);
  mask.setAttribute("y", `${box.y - padding}`);
  mask.setAttribute("width", `${box.width + padding * 2}`);
  mask.setAttribute("height", `${box.height + padding * 2}`);
  rect.setAttribute("x", `${box.x - padding}`);
  rect.setAttribute("y", `${box.y - padding}`);
  rect.setAttribute("width", "0");
  rect.setAttribute("height", `${box.height + padding * 2}`);
  rect.setAttribute("fill", "white");
  mask.appendChild(rect);
  defs.appendChild(mask);

  for (const path of paths) {
    path.setAttribute("mask", `url(#${maskId})`);
  }

  return {
    rect,
    x: box.x - padding,
    width: box.width + padding * 2,
  };
}

function copyPathForMask(source: SVGPathElement) {
  const clone = source.cloneNode(false) as SVGPathElement;

  clone.removeAttribute("id");
  clone.removeAttribute("class");
  clone.removeAttribute("style");
  clone.removeAttribute("filter");
  clone.removeAttribute("opacity");
  clone.removeAttribute("fill-opacity");
  clone.removeAttribute("stroke");
  clone.removeAttribute("stroke-width");
  clone.removeAttribute("stroke-opacity");
  clone.removeAttribute("stroke-dasharray");
  clone.removeAttribute("stroke-dashoffset");
  clone.removeAttribute("mask");
  clone.setAttribute("fill", "white");

  return clone;
}

function createShapeRevealMask(svg: SVGSVGElement, item: Drawable, index: number) {
  if (!item.shapeReveal) return undefined;

  const paths = [...item.ids, ...(item.shadowIds ?? [])]
    .map((id) => getPath(svg, id))
    .filter(Boolean) as SVGPathElement[];

  if (paths.length === 0) return undefined;

  let defs = svg.querySelector("defs");
  if (!defs) {
    defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
    svg.prepend(defs);
  }

  const box = getCombinedBox(paths);
  const padding = 12;
  const maskId = `hero-logo-shape-reveal-${index}`;
  const clipId = `hero-logo-shape-clip-${index}`;
  const clipPath = document.createElementNS("http://www.w3.org/2000/svg", "clipPath");
  const clipRect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  const mask = document.createElementNS("http://www.w3.org/2000/svg", "mask");

  clipPath.setAttribute("id", clipId);
  clipPath.setAttribute("clipPathUnits", "userSpaceOnUse");
  clipRect.setAttribute("x", `${box.x - padding}`);
  clipRect.setAttribute("y", `${box.y - padding}`);
  clipRect.setAttribute("width", "0");
  clipRect.setAttribute("height", `${box.height + padding * 2}`);
  clipPath.appendChild(clipRect);
  defs.appendChild(clipPath);
  mask.setAttribute("id", maskId);
  mask.setAttribute("maskUnits", "userSpaceOnUse");
  mask.setAttribute("x", `${box.x - padding}`);
  mask.setAttribute("y", `${box.y - padding}`);
  mask.setAttribute("width", `${box.width + padding * 2}`);
  mask.setAttribute("height", `${box.height + padding * 2}`);
  mask.setAttribute("clip-path", `url(#${clipId})`);

  for (const path of paths) {
    mask.appendChild(copyPathForMask(path));
  }

  defs.appendChild(mask);

  for (const path of paths) {
    path.setAttribute("mask", `url(#${maskId})`);
  }

  return {
    rect: clipRect,
    width: box.width + padding * 2,
  };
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
    path.removeAttribute("mask");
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

    const shapeRevealMasks = drawables.map((item, index) =>
      createShapeRevealMask(svg, item, index),
    );

    const wipeMasks = wipeTargets.map((item, index) => {
      for (const id of [...item.ids, ...(item.shadowIds ?? [])]) {
        const path = getPath(svg, id);
        if (!path) continue;

        path.style.opacity = "0";
        path.style.fillOpacity = path.dataset.targetFillOpacity ?? "1";
      }

      return createWipeMask(svg, item, index);
    });

    for (const item of popTargets) {
      for (const id of [item.id, item.shadowId].filter(Boolean) as string[]) {
        const path = getPath(svg, id);
        if (!path) continue;

        path.style.opacity = "0";
        path.style.fillOpacity = path.dataset.targetFillOpacity ?? "1";
        setScaleFromCenter(path, 0.18, item.rise ?? 0);
      }
    }

    let frameId = 0;
    const startedAt = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startedAt;

      for (const [index, item] of drawables.entries()) {
        const shapeReveal = shapeRevealMasks[index];
        const p = easeInOut((elapsed - item.start) / item.duration);
        const fillP = p;
        const lineP = p < 0.72 ? easeInOut(p / 0.72) : 1 - easeInOut((p - 0.72) / 0.28);
        const offsetP = 1 - p;

        if (shapeReveal) {
          shapeReveal.rect.setAttribute("width", `${shapeReveal.width * p}`);
        }

        for (const id of item.ids) {
          const path = getPath(svg, id);
          if (!path) continue;

          const length = numberFromStyle(path.dataset.length ?? "", 0);
          const targetFillOpacity = numberFromStyle(path.dataset.targetFillOpacity ?? "", 1);
          path.style.strokeDashoffset = `${length * offsetP}`;
          path.style.strokeOpacity = `${shapeReveal ? 0 : lineP}`;
          path.style.fillOpacity = `${targetFillOpacity * (shapeReveal ? 1 : fillP)}`;

          if (item.rise) {
            const rise = item.rise * (1 - p);
            path.setAttribute("transform", rise > 0.01 ? `translate(0 ${rise})` : "");
          }
        }

        for (const id of item.shadowIds ?? []) {
          const path = getPath(svg, id);
          if (!path) continue;

          const targetOpacity = numberFromStyle(path.dataset.targetOpacity ?? "", 1);
          path.style.opacity = `${targetOpacity * (shapeReveal ? 1 : fillP)}`;

          if (item.rise) {
            const rise = item.rise * (1 - p);
            path.setAttribute("transform", rise > 0.01 ? `translate(0 ${rise})` : "");
          }
        }
      }

      for (const [index, item] of wipeTargets.entries()) {
        const p = easeInOut((elapsed - item.start) / item.duration);
        const mask = wipeMasks[index];

        if (mask) {
          mask.rect.setAttribute("width", `${mask.width * p}`);
        }

        for (const id of [...item.ids, ...(item.shadowIds ?? [])]) {
          const path = getPath(svg, id);
          if (!path) continue;

          const targetOpacity = numberFromStyle(path.dataset.targetOpacity ?? "", 1);
          path.style.opacity = `${targetOpacity * p}`;
        }
      }

      for (const item of popTargets) {
        const p = easeInOut((elapsed - item.start) / item.duration);
        const scale = 0.18 + 0.82 * popEase(p);
        const rise = (item.rise ?? 0) * (1 - p);

        for (const id of [item.shadowId, item.id].filter(Boolean) as string[]) {
          const path = getPath(svg, id);
          if (!path) continue;

          const targetOpacity = numberFromStyle(path.dataset.targetOpacity ?? "", 1);
          path.style.opacity = `${targetOpacity * p}`;
          setScaleFromCenter(path, scale, rise);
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
