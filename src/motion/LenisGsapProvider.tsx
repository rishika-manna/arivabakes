import { createContext, ReactNode, useContext, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../webgl/webglUtils';

gsap.registerPlugin(ScrollTrigger);

interface LenisContextValue {
  scrollToTop: (immediate?: boolean) => void;
}

const LenisContext = createContext<LenisContextValue>({
  scrollToTop: () => window.scrollTo({ top: 0, behavior: 'auto' }),
});

export function useLenisScroll() {
  return useContext(LenisContext);
}

export function LenisGsapProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (prefersReducedMotion()) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!hash) {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    }

    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 60);

    return () => window.clearTimeout(timer);
  }, [pathname, hash]);

  const scrollToTop = (immediate = false) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate });
    } else {
      window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' });
    }
  };

  return <LenisContext.Provider value={{ scrollToTop }}>{children}</LenisContext.Provider>;
}
