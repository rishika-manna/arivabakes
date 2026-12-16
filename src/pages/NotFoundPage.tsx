import { ArrowLeft } from 'lucide-react';
import { BRAND } from '../data/brand';
import { ArivaWorldCanvas } from '../webgl/ArivaWorldCanvas';
import { TransitionLink } from '../webgl/RouteTransitionContext';
import { SafeImage } from '../components/SafeImage';

export function NotFoundPage() {
  return (
    <div className="relative min-h-[82vh] overflow-hidden">
      <ArivaWorldCanvas mode="our-story" className="fixed inset-0 z-0 h-full w-full" />

      <section className="relative z-10 py-24 sm:py-32">
        <div className="mx-auto flex max-w-xl flex-col items-center rounded-[2.5rem] border border-[#E9D6C8] bg-[#FFF8F0]/92 px-8 py-12 text-center shadow-xl">
          <SafeImage
            src={BRAND.logoPath}
            alt="Ariva Bakes emblem"
            className="h-20 w-20 rounded-full object-cover ariva-curve-shadow"
          />
          <p className="mt-6 text-xs font-medium tracking-widest uppercase text-[#6E2938]">
            Page Not Found
          </p>
          <h1 className="mt-3 font-editorial text-5xl font-semibold text-[#321D1A] sm:text-6xl">
            This page isn&apos;t on the menu.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#684239]">
            The route you followed does not exist. Explore our dessert catalogue or return to the Ariva Bakes
            universe.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <TransitionLink
              to="/"
              className="inline-flex items-center gap-2 rounded-full bg-[#6E2938] px-7 py-3.5 text-sm font-medium text-[#FFF8F0] transition-colors hover:bg-[#531D29]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return Home</span>
            </TransitionLink>
            <TransitionLink
              to="/menu"
              className="inline-flex items-center rounded-full border border-[#6E2938]/30 bg-[#F9EEEE] px-7 py-3.5 text-sm font-medium text-[#6E2938] transition-colors hover:bg-[#F4DADB]"
            >
              Explore The Menu
            </TransitionLink>
          </div>
        </div>
      </section>
    </div>
  );
}
