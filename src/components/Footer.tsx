import { studio } from "../content";

const year = new Date().getFullYear();

export function Footer() {
  return (
    <footer>
      <span>@{year} {studio.englishName}</span>
      <span>{studio.motto}</span>
    </footer>
  );
}
