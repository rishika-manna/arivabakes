import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, RotateCcw, RotateCw, Sparkles } from 'lucide-react';
import { BRAND } from '../data/brand';
import { CATALOGUE_ITEMS, ProductItem } from '../data/catalogue';
import { computeWorldState, WorldSnapshot } from '../motion/worldTimeline';
import { ArivaWorldCanvas } from '../webgl/ArivaWorldCanvas';
import { prefersReducedMotion } from '../webgl/webglUtils';
import { TransitionLink } from '../webgl/RouteTransitionContext';
import { SafeImage } from '../components/SafeImage';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { LivingMarquee } from '../components/KineticTypography';

gsap.registerPlugin(ScrollTrigger);

const STAGE_TITLES = [
  'Chocolate Ribbon',
  'Cream Swirl Tunnel',
  'Macro Indulgence',
  'Dessert Orbit',
  'Gifting Ribbons',
  'Order & Indulge',
] as const;

export function HomePage() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const worldStateRef = useRef<WorldSnapshot>(computeWorldState(0));
  const scrollVelocityRef = useRef<number>(0);
  const orbitOffsetRef = useRef<{ yaw: number; pitch: number }>({ yaw: 0, pitch: 0 });
  const dragStateRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  const [activeStage, setActiveStage] = useState(0);
  const [isDarkEnv, setIsDarkEnv] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [reduced] = useState(() => prefersReducedMotion());

  const galleryProducts = useMemo(() => {
    const slugs = [
      'kinder-bueno-brownie',
      'ultra-x-kinder-bueno',
      'ferrero-rocher-cream-cake',
      'crunchy-nutella-brownie-tub',
    ];
    return slugs
      .map((slug) => CATALOGUE_ITEMS.find((p) => p.slug === slug))
      .filter((p): p is ProductItem => Boolean(p));
  }, []);

  useEffect(() => {
    if (reduced || !trackRef.current) return;

    const applySnapshotToDom = (snap: WorldSnapshot, velocity = 0) => {
      worldStateRef.current = snap;
      const clampedVel = Math.max(-1, Math.min(1, velocity / 2400));
      scrollVelocityRef.current = scrollVelocityRef.current * 0.72 + clampedVel * 0.28;

      const weightValues = [
        snap.weights.stage1,
        snap.weights.stage2,
        snap.weights.stage3,
        snap.weights.stage4,
        snap.weights.stage5,
        snap.weights.stage6,
      ];

      weightValues.forEach((w, idx) => {
        const el = stageRefs.current[idx];
        if (!el) return;
        const yOffset = (1 - w) * 32;
        const scale = 0.94 + w * 0.06;
        const skew = scrollVelocityRef.current * (1 - w * 0.65) * 1.4;
        el.style.opacity = w.toFixed(3);
        el.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0) scale(${scale.toFixed(3)}) skewY(${skew.toFixed(2)}deg)`;
        el.style.pointerEvents = w > 0.35 ? 'auto' : 'none';
        el.setAttribute('aria-hidden', w <= 0.08 ? 'true' : 'false');
      });

      setActiveStage((prev) => (prev === snap.activeStageIndex ? prev : snap.activeStageIndex));
      setIsDarkEnv((prev) =>
        prev === snap.colors.isDarkBackground ? prev : snap.colors.isDarkBackground
      );
    };

    applySnapshotToDom(computeWorldState(0), 0);

    // Gentle decay for scroll velocity when user stops scrolling
    let decayTimer = 0;
    const scheduleDecay = () => {
      window.clearTimeout(decayTimer);
      decayTimer = window.setTimeout(() => {
        scrollVelocityRef.current *= 0.25;
      }, 120);
    };

    const st = ScrollTrigger.create({
      trigger: trackRef.current,
      start: 'top 68px',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        applySnapshotToDom(computeWorldState(self.progress), self.getVelocity());
        scheduleDecay();
      },
    });

    return () => {
      window.clearTimeout(decayTimer);
      st.kill();
    };
  }, [reduced]);

  const jumpToStage = (stageIdx: number) => {
    if (!trackRef.current) return;
    const progressTargets = [0.02, 0.25, 0.43, 0.62, 0.8, 0.96];
    const targetProgress = progressTargets[stageIdx] ?? 0;
    const rect = trackRef.current.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const maxTravel = Math.max(trackRef.current.scrollHeight - window.innerHeight, 1);
    window.scrollTo({
      top: docTop + maxTravel * targetProgress,
      behavior: reduced ? 'auto' : 'smooth',
    });
  };

  const nudgeOrbit = (delta: number) => {
    orbitOffsetRef.current.yaw += delta;
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('a, button, input, textarea, select')) return;
    dragStateRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    const dx = e.clientX - dragStateRef.current.lastX;
    const dy = e.clientY - dragStateRef.current.lastY;
    dragStateRef.current.lastX = e.clientX;
    dragStateRef.current.lastY = e.clientY;
    orbitOffsetRef.current.yaw += dx * 0.0065;
    orbitOffsetRef.current.pitch = Math.max(
      -0.45,
      Math.min(0.45, orbitOffsetRef.current.pitch + dy * 0.004)
    );
  };

  const handleStagePointerUp = () => {
    dragStateRef.current.active = false;
  };

  const openProduct = (item: ProductItem) => {
    setSelectedProduct(item);
  };

  if (reduced) {
    // Accessible reduced-motion experience keeping every stage cleanly readable
    return (
      <div className="bg-[#FFF8F0] text-[#321D1A]">
        <section className="relative overflow-hidden bg-gradient-to-b from-[#F4DADB] to-[#FFF8F0] py-20 sm:py-28">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 sm:px-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium tracking-widest uppercase text-[#6E2938]">
                {BRAND.dietaryIdentity} · {BRAND.city}
              </p>
              <h1 className="mt-4 font-editorial text-6xl font-semibold leading-[0.98] text-[#321D1A] sm:text-8xl">
                Ariva <span className="italic font-normal text-[#6E2938]">Bakes</span>
              </h1>
              <p className="mt-3 font-editorial text-lg italic tracking-wide text-[#6E2938] sm:text-xl">
                A little world of chocolate
              </p>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#684239] sm:text-lg">
                Founded by Vruti and Monika in Mumbai—crafted 100% eggless in brownie tubs, keepsake dessert tins,
                and gifting collections delivered across India.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#6E2938] px-7 py-3.5 text-sm font-medium text-[#FFF8F0]"
                >
                  <span>ORDER VIA INSTAGRAM</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <TransitionLink
                  to="/menu"
                  className="inline-flex items-center gap-2 rounded-full border border-[#6E2938]/30 bg-[#FFF8F0] px-7 py-3.5 text-sm font-medium text-[#6E2938]"
                >
                  <span>Explore The Menu</span>
                </TransitionLink>
              </div>
            </div>
            <div className="lg:col-span-5">
              <SafeImage
                src="/assets/products/ultra-kinder-bueno-tin.webp"
                alt="Ultra x Kinder Bueno keepsake tin by Ariva Bakes"
                loading="eager"
                className="aspect-square w-full rounded-[2.2rem] object-cover ariva-curve-shadow"
              />
            </div>
          </div>
        </section>

        <LivingMarquee tone="blush" compact />

        <section className="mx-auto max-w-7xl px-6 py-20 sm:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {galleryProducts.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openProduct(item)}
                className="group rounded-3xl border border-[#E9D6C8] bg-[#F9EEEE]/70 p-4 text-left"
              >
                <SafeImage
                  src={item.image}
                  alt={item.imageAlt}
                  className="aspect-square w-full rounded-2xl object-cover"
                />
                <h2 className="mt-4 font-editorial text-2xl font-semibold text-[#321D1A]">{item.name}</h2>
                <p className="mt-1 text-xs text-[#684239]">{item.formatLabel}</p>
              </button>
            ))}
          </div>
        </section>

        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          products={CATALOGUE_ITEMS}
          onSelectProduct={setSelectedProduct}
        />
      </div>
    );
  }

  return (
    <div
      ref={trackRef}
      data-testid="home-world-track"
      className="relative h-[620vh] w-full"
    >
      {/* Persistent Sticky Viewport below Navbar: Single living 3D cinema universe */}
      <div
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={handleStagePointerUp}
        onPointerCancel={handleStagePointerUp}
        className="sticky top-[68px] h-[calc(100dvh-68px)] w-full overflow-hidden"
      >
        {/* Three.js + Custom GLSL Liquid World with Chocolate Ribbon, Cream Swirl Tunnel, Ingredient Storm & Orbit */}
        <ArivaWorldCanvas
          mode="journey"
          worldStateRef={worldStateRef}
          scrollVelocityRef={scrollVelocityRef}
          orbitOffsetRef={orbitOffsetRef}
          className="absolute inset-0 h-full w-full"
        />

        {/* Subtle adaptive contrast veil for foreground editorial typography */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-colors duration-500 ${
            isDarkEnv
              ? 'bg-gradient-to-r from-[#261411]/88 via-[#261411]/46 to-transparent'
              : 'bg-gradient-to-r from-[#FFF8F0]/72 via-[#FFF8F0]/22 to-transparent'
          }`}
        />

        {/* STAGE 1: Arrival — Blush Universe & The Chocolate Ribbon */}
        <div
          ref={(el) => {
            stageRefs.current[0] = el;
          }}
          data-stage="1"
          className="absolute inset-0 z-10 flex items-end pb-20 sm:items-center sm:pb-10"
        >
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-10">
            <div className="max-w-xl rounded-[1.8rem] border border-[#E9D6C8]/75 bg-[#FFF8F0]/86 p-5 shadow-lg sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6E2938]">
                {BRAND.dietaryIdentity} · {BRAND.city}
              </p>
              <h1 className="mt-3.5 font-editorial text-6xl font-semibold leading-[0.98] tracking-tight text-[#321D1A] sm:text-8xl">
                Ariva <span className="italic font-normal text-[#6E2938]">Bakes</span>
              </h1>
              <p className="mt-3 font-editorial text-lg italic tracking-wide text-[#6E2938] sm:text-xl">
                A little world of chocolate
              </p>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#684239] sm:text-base">
                Crafted 100% eggless by founders Vruti and Monika—rich chocolate brownie tubs and keepsake tins
                delivered across India.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#6E2938] px-7 py-3.5 text-xs font-semibold tracking-wider text-[#FFF8F0] shadow-lg transition-colors hover:bg-[#531D29]"
                >
                  <span>ORDER VIA INSTAGRAM</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <TransitionLink
                  to="/menu"
                  className="inline-flex items-center gap-2 rounded-full border border-[#6E2938]/35 bg-[#FFF8F0]/90 px-6 py-3.5 text-xs font-semibold tracking-wider text-[#6E2938] transition-colors hover:bg-[#F4DADB]"
                >
                  <span>EXPLORE THE MENU</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </TransitionLink>
              </div>
            </div>
          </div>
        </div>

        {/* STAGE 2: Experience 02 — The Cream Swirl Tunnel */}
        <div
          ref={(el) => {
            stageRefs.current[1] = el;
          }}
          data-stage="2"
          style={{ opacity: 0, pointerEvents: 'none' }}
          className="absolute inset-0 z-10 flex items-center pb-10"
        >
          <div className="mx-auto flex w-full max-w-7xl justify-end px-6 sm:px-10 md:pr-24">
            <div className="max-w-lg rounded-[2rem] border border-[#E9D6C8] bg-[#FFF8F0]/92 p-7 shadow-xl sm:p-9">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E2938]">
                02 · The Cream Swirl
              </p>
              <h2 className="mt-3 font-editorial text-4xl font-semibold leading-[1.06] text-[#321D1A] sm:text-5xl">
                Marbled cream meets crisp chocolate wafer.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#684239] sm:text-base">
                Fly through ribbons of white and milk chocolate cream—each{' '}
                <strong className="font-semibold text-[#321D1A]">Kinder Bueno Brownie</strong> and{' '}
                <strong className="font-semibold text-[#321D1A]">Kinder Bueno Tin</strong> ripples with swirled
                frosting and cocoa-wafer crunch, always 100% eggless.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <TransitionLink
                  to="/our-story"
                  className="inline-flex items-center gap-2 rounded-full border border-[#6E2938]/30 bg-[#F9EEEE] px-5 py-2.5 text-xs font-semibold text-[#6E2938] transition-colors hover:bg-[#F4DADB]"
                >
                  <span>Meet Vruti & Monika</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </TransitionLink>
              </div>
            </div>
          </div>
        </div>

        {/* STAGE 3: Experience 05 & 10 — Scene Collision & Macro Dessert Close-Up */}
        <div
          ref={(el) => {
            stageRefs.current[2] = el;
          }}
          data-stage="3"
          style={{ opacity: 0, pointerEvents: 'none' }}
          className="absolute inset-0 z-10 flex items-center pb-10"
        >
          <div className="mx-auto w-full max-w-7xl px-6 sm:px-10 md:pr-24">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#F4DADB]">
                  03 · Macro Chocolate Landscape
                </p>
                <h2 className="mt-3 font-editorial text-4xl font-semibold leading-[1.05] text-[#FFF8F0] sm:text-6xl">
                  Velvety ganache, roasted hazelnut, deep cocoa warmth.
                </h2>
                <p className="mt-5 max-w-lg text-sm leading-relaxed text-[#E9D6C8] sm:text-base">
                  Blush rose collides with molten dark chocolate. From layered{' '}
                  <span className="text-[#FFF8F0]">Ferrero Rocher Cream Cake</span> containers to{' '}
                  <span className="text-[#FFF8F0]">Crunchy Nutella Brownie Tubs</span> crowned with white chocolate
                  hearts—every spoonful is unhurried indulgence.
                </p>
                <div className="mt-7">
                  <TransitionLink
                    to="/menu"
                    className="inline-flex items-center gap-2 rounded-full bg-[#F4DADB] px-6 py-3 text-xs font-semibold tracking-wider text-[#321D1A] transition-colors hover:bg-[#FFF8F0]"
                  >
                    <span>DISCOVER ALL TEXTURES</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </TransitionLink>
                </div>
              </div>

              <div className="hidden gap-4 sm:grid sm:grid-cols-2 lg:col-span-6">
                <button
                  type="button"
                  data-cursor="product"
                  onClick={() => {
                    const ferrero = CATALOGUE_ITEMS.find((p) => p.slug === 'ferrero-rocher-cream-cake');
                    if (ferrero) openProduct(ferrero);
                  }}
                  className="group overflow-hidden rounded-[1.8rem] border border-[#F4DADB]/25 bg-[#321D1A]/85 p-3 text-left transition-transform duration-300 hover:-translate-y-1.5"
                >
                  <SafeImage
                    src="/assets/products/ferrero-rocher-cream-cake.webp"
                    alt="Ferrero Rocher Cream Cake by Ariva Bakes"
                    className="aspect-square w-full rounded-[1.3rem] object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <p className="mt-3 px-1 font-editorial text-xl text-[#FFF8F0]">Ferrero Rocher Cream Cake</p>
                </button>
                <button
                  type="button"
                  data-cursor="product"
                  onClick={() => {
                    const heart = CATALOGUE_ITEMS.find((p) => p.slug === 'chocolate-heart-dessert-tub');
                    if (heart) openProduct(heart);
                  }}
                  className="group mt-8 overflow-hidden rounded-[1.8rem] border border-[#F4DADB]/25 bg-[#321D1A]/85 p-3 text-left transition-transform duration-300 hover:-translate-y-1.5"
                >
                  <SafeImage
                    src="/assets/products/chocolate-heart-spoon.webp"
                    alt="Chocolate Heart Dessert Tub by Ariva Bakes"
                    className="aspect-square w-full rounded-[1.3rem] object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <p className="mt-3 px-1 font-editorial text-xl text-[#FFF8F0]">Chocolate Heart Tub</p>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* STAGE 4: Experience 03 & 06 — The Dessert Orbit & Floating Product Stage */}
        <div
          ref={(el) => {
            stageRefs.current[3] = el;
          }}
          data-stage="4"
          style={{ opacity: 0, pointerEvents: 'none' }}
          className="absolute inset-0 z-10 flex items-center pb-10"
        >
          <div className="mx-auto w-full max-w-6xl px-6 sm:px-10 md:pr-28">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p
                  className={`text-xs font-semibold uppercase tracking-[0.2em] ${
                    isDarkEnv ? 'text-[#F4DADB]' : 'text-[#6E2938]'
                  }`}
                >
                  04 · Dessert Orbit & Floating Stage
                </p>
                <h2
                  className={`mt-2 font-editorial text-4xl font-semibold sm:text-5xl ${
                    isDarkEnv ? 'text-[#FFF8F0]' : 'text-[#321D1A]'
                  }`}
                >
                  Suspended in chocolate & cream.
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-end">
                <button
                  type="button"
                  onClick={() => nudgeOrbit(-0.75)}
                  aria-label="Orbit 3D stage counter-clockwise"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F4DADB]/35 bg-[#321D1A]/75 text-[#FFF8F0] transition-colors hover:bg-[#6E2938]"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => nudgeOrbit(0.75)}
                  aria-label="Orbit 3D stage clockwise"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F4DADB]/35 bg-[#321D1A]/75 text-[#FFF8F0] transition-colors hover:bg-[#6E2938]"
                >
                  <RotateCw className="h-4 w-4" aria-hidden="true" />
                </button>
                <TransitionLink
                  to="/menu"
                  className="inline-flex items-center gap-2 rounded-full bg-[#6E2938] px-6 py-2.5 text-xs font-semibold tracking-wider text-[#FFF8F0] transition-colors hover:bg-[#531D29]"
                >
                  <span>VIEW FULL CATALOGUE</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </TransitionLink>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 items-start gap-4 lg:grid-cols-4 lg:gap-6">
              {galleryProducts.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  data-cursor="product"
                  onClick={() => openProduct(item)}
                  aria-label={`Inspect ${item.name}`}
                  className={`group overflow-hidden rounded-[1.75rem] border border-[#E9D6C8]/85 bg-[#FFF8F0]/95 p-3 text-left shadow-xl transition-transform duration-300 hover:-translate-y-2 ${
                    idx % 2 === 1 ? 'sm:mt-6' : ''
                  }`}
                >
                  <div className="overflow-hidden rounded-[1.25rem]">
                    <SafeImage
                      src={item.image}
                      alt={item.imageAlt}
                      className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="px-1 pb-1 pt-3">
                    <p className="text-[11px] font-medium text-[#684239]">{item.formatLabel}</p>
                    <h3 className="mt-0.5 font-editorial text-lg font-semibold leading-tight text-[#321D1A] sm:text-xl">
                      {item.name}
                    </h3>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* STAGE 5: Experience 07 — The Infinite Gifting Ribbon */}
        <div
          ref={(el) => {
            stageRefs.current[4] = el;
          }}
          data-stage="5"
          style={{ opacity: 0, pointerEvents: 'none' }}
          className="absolute inset-0 z-10 flex items-center pb-10"
        >
          <div className="mx-auto grid w-full max-w-7xl items-center gap-8 px-6 sm:px-10 md:pr-24 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="rounded-[2rem] border border-[#E9D6C8] bg-[#FFF8F0]/92 p-7 shadow-xl sm:p-10">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#6E2938]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>05 · Infinite Gifting Ribbons</span>
                </p>
                <h2 className="mt-3 font-editorial text-4xl font-semibold leading-[1.06] text-[#321D1A] sm:text-5xl">
                  Wrapped for gifting boxes, corporate favours & events.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#684239] sm:text-base">
                  Each round tub and metallic keepsake tin carries the blush Ariva Bakes emblem. Enquire with Vruti &
                  Monika for bespoke gifting boxes, corporate gifting, party favours, and bulk orders—all 100% eggless.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <TransitionLink
                    to="/gifting"
                    className="inline-flex items-center gap-2 rounded-full bg-[#6E2938] px-6 py-3 text-xs font-semibold tracking-wider text-[#FFF8F0] transition-colors hover:bg-[#531D29]"
                  >
                    <span>EXPLORE GIFTING</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </TransitionLink>
                  <TransitionLink
                    to="/bulk-orders"
                    className="inline-flex items-center gap-2 rounded-full border border-[#6E2938]/35 bg-[#F9EEEE] px-6 py-3 text-xs font-semibold tracking-wider text-[#6E2938] transition-colors hover:bg-[#F4DADB]"
                  >
                    <span>BULK ORDERS</span>
                  </TransitionLink>
                </div>
              </div>
            </div>

            <div className="hidden grid-cols-2 items-start gap-4 sm:grid lg:col-span-6">
              <div className="overflow-hidden rounded-[1.8rem] border border-[#E9D6C8] bg-[#FFF8F0]/95 p-2.5 shadow-xl">
                <SafeImage
                  src="/assets/products/gift-note-tin.webp"
                  alt="Ariva Bakes keepsake dessert tin with pink gift note card"
                  className="aspect-square w-full rounded-[1.35rem] object-cover"
                />
              </div>
              <div className="mt-8 overflow-hidden rounded-[1.8rem] border border-[#E9D6C8] bg-[#FFF8F0]/95 p-2.5 shadow-xl">
                <SafeImage
                  src="/assets/products/ariva-sticker-chunks-tub.webp"
                  alt="Ariva Bakes branded circular sticker seal over clear-lidded dessert tub"
                  className="aspect-square w-full rounded-[1.35rem] object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* STAGE 6: Final Arrival — Luminous Cream Sanctuary */}
        <div
          ref={(el) => {
            stageRefs.current[5] = el;
          }}
          data-stage="6"
          style={{ opacity: 0, pointerEvents: 'none' }}
          className="absolute inset-0 z-10 flex items-center justify-center pb-10 text-center"
        >
          <div className="mx-auto max-w-3xl rounded-[2.5rem] border border-[#E9D6C8]/85 bg-[#FFF8F0]/90 px-7 py-10 shadow-xl sm:px-12 sm:py-12">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#6E2938]">
              {BRAND.dietaryIdentity} · {BRAND.city} · {BRAND.deliveryStatement}
            </p>
            <h2 className="mt-4 font-editorial text-5xl font-semibold leading-[1.03] text-[#321D1A] sm:text-7xl">
              Your next favourite dessert is{' '}
              <span className="italic font-normal text-[#6E2938]">waiting.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[#684239] sm:text-base">
              Place regular orders, enquire about gifting boxes, corporate gifting, party favours, or bulk orders
              directly with Vruti & Monika via Instagram DM at {BRAND.instagramHandle}.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#6E2938] px-8 py-4 text-xs font-semibold tracking-wider text-[#FFF8F0] shadow-lg transition-colors hover:bg-[#531D29]"
              >
                <span>ORDER VIA INSTAGRAM</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <TransitionLink
                to="/bulk-orders"
                className="inline-flex items-center gap-2 rounded-full border border-[#6E2938]/35 bg-[#FFF8F0]/90 px-7 py-4 text-xs font-semibold tracking-wider text-[#6E2938] transition-colors hover:bg-[#F4DADB]"
              >
                <span>ENQUIRE ABOUT BULK ORDERS</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </TransitionLink>
            </div>
          </div>
        </div>

        {/* Experience 08 — Continuous Living Marquee Horizon */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20">
          <LivingMarquee compact tone={isDarkEnv ? 'dark' : 'blush'} />
        </div>

        {/* Minimal Stage Progress Rail (Interactive chapter jump + visual pacing) */}
        <aside
          aria-label="Scroll journey chapters"
          className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 md:flex"
        >
          {STAGE_TITLES.map((title, idx) => {
            const isCurrent = activeStage === idx;
            return (
              <button
                key={title}
                type="button"
                onClick={() => jumpToStage(idx)}
                aria-label={`Jump to chapter ${idx + 1}: ${title}`}
                aria-current={isCurrent ? 'step' : undefined}
                className="group flex items-center gap-2.5 py-0.5"
              >
                <span
                  className={`text-[11px] font-medium tracking-wide transition-opacity duration-200 ${
                    isCurrent ? 'opacity-100' : 'opacity-0 group-hover:opacity-85'
                  } ${isDarkEnv ? 'text-[#FFF8F0]' : 'text-[#321D1A]'}`}
                >
                  {title}
                </span>
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    isCurrent
                      ? isDarkEnv
                        ? 'h-2.5 w-7 bg-[#F4DADB]'
                        : 'h-2.5 w-7 bg-[#6E2938]'
                      : isDarkEnv
                        ? 'h-2 w-2 bg-[#FFF8F0]/40 group-hover:bg-[#FFF8F0]/80'
                        : 'h-2 w-2 bg-[#6E2938]/30 group-hover:bg-[#6E2938]/75'
                  }`}
                />
              </button>
            );
          })}
        </aside>
      </div>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        products={CATALOGUE_ITEMS}
        onSelectProduct={setSelectedProduct}
      />
    </div>
  );
}
