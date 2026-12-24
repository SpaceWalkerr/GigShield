import { useEffect, useState, useSyncExternalStore } from "react";

const reduceQuery = "(prefers-reduced-motion: reduce)";

function subscribe(query) {
  return (callback) => {
    const media = window.matchMedia?.(query);
    media?.addEventListener?.("change", callback);
    return () => media?.removeEventListener?.("change", callback);
  };
}

const subscribeReduce = subscribe(reduceQuery);

export function prefersReducedMotion() {
  return Boolean(window.matchMedia?.(reduceQuery)?.matches);
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribeReduce, prefersReducedMotion, () => false);
}

/** True while the element is on screen. Stays true once seen when `once` is set. */
export function useOnScreen(ref, { margin = "0px", once = false, threshold = 0 } = {}) {
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setSeen(entry.isIntersecting);
        if (entry.isIntersecting && once) observer.disconnect();
      },
      { rootMargin: margin, threshold },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, margin, once, threshold]);

  return seen;
}
