import Nav from "@/components/Nav";
import Header from "@/components/Header";
import WorksSection from "@/components/Works/WorksSection";
import Wins from "@/components/Wins";
import Skills from "@/components/Skills";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function PortfolioPage() {
  return (
    <>
      <a
        href="#work"
        className="sr-only-focusable fixed left-4 top-1.5 z-50 inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-accent-ink"
      >
        Skip to work
      </a>
      <Nav />
      <main>
        <Header />
        <WorksSection />
        <Wins />
        <Skills />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
