import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

function canUseDomScroll() {
  return typeof window !== "undefined" && typeof document !== "undefined";
}

function scrollToTop() {
  if (!canUseDomScroll()) return;
  window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
}

function scrollToSection(sectionId) {
  if (!canUseDomScroll()) return;
  const section = document.getElementById(sectionId);
  if (!section) return;
  section.scrollIntoView({ behavior: "smooth", block: "start" });
}

export default function ScrollControls() {
  const location = useLocation();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    if (!canUseDomScroll()) return undefined;

    const onScroll = () => {
      setShowTop(window.scrollY > 420);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  if (!showTop) return null;

  const showLatestShortcut = location.pathname === "/";

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col gap-2">
      {showLatestShortcut && (
        <button
          type="button"
          onClick={() => scrollToSection("latest-recipes")}
          className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm"
          aria-label="Jump to latest recipes"
        >
          Latest
        </button>
      )}
      <button
        type="button"
        onClick={scrollToTop}
        className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm"
        aria-label="Back to top"
      >
        Top
      </button>
    </div>
  );
}
