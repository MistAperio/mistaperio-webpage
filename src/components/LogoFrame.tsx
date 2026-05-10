import logoUrl from "../../sources/logo.png";

export function LogoFrame({ size, alt }: { size: "small" | "large"; alt: string }) {
  return (
    <span className={`logo-frame logo-frame-${size}`}>
      <img src={logoUrl} alt={alt} />
    </span>
  );
}
