import { useEffect, useState } from "react";

/**
 * The width at which the interface switches to the phone arrangement: the
 * sidebar becomes a bottom tab bar and lists open their item full screen.
 * It sits just below the desktop window's minimum width, so a desktop window
 * keeps the sidebar layout. Touch devices get a wider allowance so a foldable
 * still gets the phone interface, but only while they are taller than they are
 * wide: a phone held sideways has a laptop-shaped screen, so it gets the laptop
 * layout instead.
 */
export const NARROW_SCREEN_QUERY =
  "(max-width: 840px), (pointer: coarse) and (max-width: 1100px) and (max-aspect-ratio: 1/1)";

export function useNarrowScreen(): boolean {
  const [narrow, setNarrow] = useState(() =>
    typeof window === "undefined"
      ? false
      : window.matchMedia(NARROW_SCREEN_QUERY).matches,
  );

  useEffect(() => {
    const query = window.matchMedia(NARROW_SCREEN_QUERY);
    const update = () => setNarrow(query.matches);
    update();
    query.addEventListener("change", update);
    // Some window managers and embedded browsers resize the viewport without
    // firing the media query listener, so also check on a resize.
    window.addEventListener("resize", update);
    return () => {
      query.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return narrow;
}
