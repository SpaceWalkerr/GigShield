import { useContext, useLayoutEffect, useRef } from "react";
import { cn } from "../../lib/utils";
import { CoverContext } from "./coverContext";

/**
 * The part of a page printed on the tarp. It measures itself and the shell
 * stretches the shared tarp to fit, so moving between pages re-drapes one
 * sheet instead of swapping banners.
 */
export default function PageCover({ children, className, wrapClassName }) {
  const ref = useRef(null);
  const setHeight = useContext(CoverContext);

  useLayoutEffect(() => {
    const element = ref.current;
    const update = () => setHeight(element.offsetHeight);
    update();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [setHeight]);

  return (
    <header ref={ref} className={cn("page-cover on-tarp", className)}>
      <div className={cn("wrap page-cover-in", wrapClassName)}>{children}</div>
    </header>
  );
}

/** For pages that bring their own top (home, radar): roll the shared tarp away. */
export function NoCover() {
  const setHeight = useContext(CoverContext);
  useLayoutEffect(() => setHeight(0), [setHeight]);
  return null;
}
