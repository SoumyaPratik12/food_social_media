import { useEffect } from "react";
import { useLocation } from "react-router-dom";

function canUseScrollApi() {
  if (typeof window === "undefined" || typeof window.scrollTo !== "function") {
    return false;
  }

  if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent || "")) {
    return false;
  }

  return true;
}

export default function RouteScrollReset() {
  const location = useLocation();

  useEffect(() => {
    if (!canUseScrollApi()) {
      return;
    }

    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [location.pathname]);

  return null;
}
