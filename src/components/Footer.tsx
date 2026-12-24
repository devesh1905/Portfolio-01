import { personal } from "@/lib/portfolio";
import LocalTime from "./LocalTime";

export default function Footer() {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1 px-4 pb-6 text-base text-muted sm:px-8">
      <p>© 2026 {personal.name}</p>
      <LocalTime />
      <a href="#top" className="flex min-h-11 items-center text-ink underline underline-offset-4">
        Back to the surface
      </a>
    </footer>
  );
}
