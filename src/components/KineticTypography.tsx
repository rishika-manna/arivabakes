import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';

interface WordStaggerHeadingProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  italicWord?: string;
  delay?: number;
}

/**
 * Editorial display heading whose words rise with calibrated depth and smooth deceleration.
 */
export function WordStaggerHeading({
  text,
  as = 'h2',
  className = '',
  italicWord,
  delay = 0,
}: WordStaggerHeadingProps) {
  const words = text.split(' ');
  const Tag = as;

  return (
    <Tag className={className}>
      {words.map((word, index) => {
        const clean = word.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
        const isItalic = italicWord && clean === italicWord.toLowerCase();

        return (
          <span key={`${word}-${index}`} className="inline-block overflow-hidden align-bottom">
            <motion.span
              initial={{ opacity: 0, y: '68%', rotateZ: 1.2 }}
              whileInView={{ opacity: 1, y: '0%', rotateZ: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{
                duration: 0.62,
                delay: delay + index * 0.045,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`inline-block ${isItalic ? 'italic font-normal' : ''}`}
            >
              {word}
            </motion.span>
            {index < words.length - 1 ? '\u00A0' : ''}
          </span>
        );
      })}
    </Tag>
  );
}

const DEFAULT_PHRASES = [
  '100% Eggless',
  'A Little More Indulgence',
  'Made for the Sweet Moments',
  'Gift a Little Happiness',
  'The World of Ariva',
  'Mumbai · Delivery Across India',
];

interface LivingMarqueeProps {
  phrases?: string[];
  tone?: 'dark' | 'light' | 'blush';
  compact?: boolean;
  className?: string;
}

/**
 * Experience 08 — The Living Marquee:
 * Multi-layer kinetic typography ribbon reacting continuously to scroll velocity and pointer tilt.
 */
export function LivingMarquee({
  phrases = DEFAULT_PHRASES,
  tone = 'dark',
  compact = false,
  className = '',
}: LivingMarqueeProps) {
  const rowOneRef = useRef<HTMLDivElement>(null);
  const rowTwoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduced) return;

    let rafId = 0;
    let lastTime = performance.now();
    let offsetOne = 0;
    let offsetTwo = 0;
    let lastScrollY = window.scrollY;
    let scrollBoost = 0;
    let pointerBias = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (window.innerWidth > 0) {
        pointerBias = (e.clientX / window.innerWidth - 0.5) * 4;
      }
    };

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const currentY = window.scrollY;
      const deltaY = currentY - lastScrollY;
      lastScrollY = currentY;

      scrollBoost += (Math.max(-45, Math.min(45, deltaY * 1.4)) - scrollBoost) * Math.min(1, dt * 6);

      const speedOne = 2.4 + scrollBoost * 0.045 + pointerBias * 0.08;
      const speedTwo = -1.9 - scrollBoost * 0.035 + pointerBias * 0.06;

      offsetOne = (offsetOne + speedOne * dt) % 50;
      offsetTwo = (offsetTwo + speedTwo * dt) % 50;

      if (offsetOne < 0) offsetOne += 50;
      if (offsetTwo < 0) offsetTwo += 50;

      if (rowOneRef.current) {
        rowOneRef.current.style.transform = `translate3d(${-offsetOne}%, 0, 0)`;
      }
      if (rowTwoRef.current) {
        rowTwoRef.current.style.transform = `translate3d(${-offsetTwo}%, 0, 0)`;
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const palette =
    tone === 'dark'
      ? {
          wrap: 'border-y border-[#F4DADB]/18 bg-[#241210]/70 text-[#FFF8F0]',
          muted: 'text-[#F4DADB]/70',
          dot: 'bg-[#E9D6C8]/65',
        }
      : tone === 'blush'
        ? {
            wrap: 'border-y border-[#E9D6C8] bg-[#F4DADB]/75 text-[#6E2938]',
            muted: 'text-[#684239]/80',
            dot: 'bg-[#6E2938]/50',
          }
        : {
            wrap: 'border-y border-[#E9D6C8] bg-[#FFF8F0]/90 text-[#321D1A]',
            muted: 'text-[#6E2938]/80',
            dot: 'bg-[#6E2938]/45',
          };

  const track = [...phrases, ...phrases];

  return (
    <div
      aria-label="Ariva Bakes brand highlights"
      className={`relative overflow-hidden select-none ${palette.wrap} ${compact ? 'py-2.5' : 'py-4'} ${className}`}
    >
      <div className="flex w-max will-change-transform" ref={rowOneRef}>
        {track.map((phrase, idx) => (
          <div key={`r1-${idx}`} className="flex shrink-0 items-center">
            <span
              className={`px-6 font-editorial tracking-wide whitespace-nowrap ${
                compact ? 'text-base sm:text-lg' : 'text-xl sm:text-2xl lg:text-3xl'
              } ${idx % 2 === 1 ? 'italic font-normal' : 'font-semibold'}`}
            >
              {phrase}
            </span>
            <span className={`h-1.5 w-1.5 rounded-full ${palette.dot}`} aria-hidden="true" />
          </div>
        ))}
      </div>

      {!compact && (
        <div
          className={`mt-1.5 flex w-max will-change-transform ${palette.muted}`}
          ref={rowTwoRef}
          aria-hidden="true"
        >
          {[...track].reverse().map((phrase, idx) => (
            <div key={`r2-${idx}`} className="flex shrink-0 items-center">
              <span className="px-6 text-xs font-medium tracking-[0.22em] uppercase whitespace-nowrap sm:text-sm">
                {phrase}
              </span>
              <span className={`h-1 w-1 rounded-full ${palette.dot}`} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
