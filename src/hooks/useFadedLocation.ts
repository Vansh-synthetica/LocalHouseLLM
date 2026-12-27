import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { preloadPage } from '@/pages';

/** Pages that are black from edge to edge. */
const isBlack = (path: string) => /^\/(stack|north-star)(\/|$)/.test(path);

type FadingDocument = Document & { startViewTransition?: (update: () => void) => { finished: Promise<void> } };

const canFade = () =>
  typeof document !== 'undefined' &&
  'startViewTransition' in document &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The location the routes should show. Moving between a light page and a black one holds
 * the old page until the next one is loaded, then fades: the old page dims away, the
 * background changes, the new page comes up (index.css, ::view-transition). Every other move, reduced motion and browsers without
 * view transitions switch straight away.
 */
export const useFadedLocation = () => {
  const location = useLocation();
  const [shown, setShown] = useState(location);
  const fades = isBlack(location.pathname) !== isBlack(shown.pathname) && canFade();

  useEffect(() => {
    if (location === shown) return;
    if (!fades) {
      setShown(location);
      return;
    }
    let cancelled = false;
    preloadPage(location.pathname)
      .catch(() => undefined)
      .then(() => {
        if (cancelled) return;
        const { dataset } = document.documentElement;
        const to = isBlack(location.pathname) ? 'black' : 'light';
        dataset.fadeTo = to;
        const fade = (document as FadingDocument).startViewTransition!(() => flushSync(() => setShown(location)));
        fade.finished
          .catch(() => undefined)
          .then(() => {
            if (dataset.fadeTo === to) delete dataset.fadeTo;
          });
      });
    return () => {
      cancelled = true;
    };
  }, [location, shown, fades]);

  return fades ? shown : location;
};
