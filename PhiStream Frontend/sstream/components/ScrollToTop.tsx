"use client";

import { useEffect } from "react";

/**
 * A link clicked far down one page leaves the loading screen scrolled to its
 * footer, and the browser then stays pinned there when the content arrives.
 */
export function ScrollToTop() {
  // Braces matter: Chrome returns a promise here, which React would call as a cleanup.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);
  return null;
}
