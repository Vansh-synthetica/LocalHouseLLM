import { useEffect } from 'react';

/** Makes the page black to its edges, including the scrollbar and overscroll area. */
export const useBlackPage = () => {
  useEffect(() => {
    const { style } = document.documentElement;
    const before = [style.backgroundColor, style.colorScheme];
    style.backgroundColor = '#000';
    style.colorScheme = 'dark';
    return () => {
      [style.backgroundColor, style.colorScheme] = before;
    };
  }, []);
};
