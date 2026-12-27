import { useEffect, useState } from 'react';

/**
 * Scroll animations without risk to the content. Elements marked data-reveal inside
 * `root` get data-seen once when they come into view. The hook returns true only after
 * it is running, so put the class that hides starting states behind it: the page is then
 * complete without JavaScript and for people who prefer reduced motion.
 */
export const useReveal = (root: string) => {
  const [animated, setAnimated] = useState(false);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setAnimated(true);
    const seen = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          target.setAttribute('data-seen', '');
          seen.unobserve(target);
        }),
      { rootMargin: '0px 0px -14% 0px', threshold: 0.12 },
    );
    document.querySelectorAll(`${root} [data-reveal]`).forEach((el) => seen.observe(el));
    return () => seen.disconnect();
  }, [root]);
  return animated;
};
