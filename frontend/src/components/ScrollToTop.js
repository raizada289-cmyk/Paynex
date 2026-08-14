import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// ============================================================
// Global navigation scroll reset.
// Whenever the ROUTE (pathname) changes, the new destination page
// opens from the top. It does NOT fire while the user stays on the
// same page, does NOT force scroll while scrolling, and does NOT
// reload the page or touch auth/session state.
// ============================================================
export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    // Run after the destination page has rendered.
    const id = window.requestAnimationFrame(() => {
      try {
        window.scrollTo(0, 0);
        if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
        if (document.body) document.body.scrollTop = 0;
      } catch (e) {
        /* noop */
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, [pathname]);

  return null;
}
