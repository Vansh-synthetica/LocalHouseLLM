import Navbar from './Navbar';
import Footer from './Footer';
import { useScrollToSection } from '@/hooks/useScrollToSection';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';

interface CleanLayoutProps {
  children: React.ReactNode;
  /** Extra class on the page root, e.g. to re-theme the whole page including navbar and footer. */
  className?: string;
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const isCoarsePointer = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(pointer: coarse)').matches;

/**
 * Shared layout for all pages — Navbar, Footer, and Lenis smooth scroll.
 */
const CleanLayout = ({ children, className = '' }: CleanLayoutProps) => {
  // Lenis smooth scroll — global, present on every page
  useSmoothScroll(!prefersReducedMotion() && !isCoarsePointer(), {
    duration: 2.2,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.75,
    touchMultiplier: 1,
    lerp: 0.055,
    anchors: { offset: -84 },
  });

  useScrollToSection();

  return (
    <div className={`relative flex flex-col min-h-screen bg-background text-foreground ${className}`}>
      <div className="pointer-events-none fixed inset-0 z-0 bg-background" aria-hidden="true" />
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main id="main" className="flex-grow pt-[4.25rem]">
          {children}
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default CleanLayout;
