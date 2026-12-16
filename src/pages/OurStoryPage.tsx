import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { BRAND } from '../data/brand';
import { ArivaWorldCanvas } from '../webgl/ArivaWorldCanvas';
import { TransitionLink } from '../webgl/RouteTransitionContext';
import { ImageRevealMask, RevealBlock } from '../components/MotionPrimitives';
import { SafeImage } from '../components/SafeImage';
import { LivingMarquee, WordStaggerHeading } from '../components/KineticTypography';

export function OurStoryPage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <ArivaWorldCanvas mode="our-story" className="fixed inset-0 z-0 h-full w-full" />

      <div className="relative z-10">
        {/* Editorial Hero */}
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-6 sm:px-8">
            <div className="grid items-center gap-12 rounded-[2.5rem] border border-[#E9D6C8] bg-[#FFF8F0]/90 p-8 shadow-xl sm:p-12 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="text-xs font-semibold tracking-widest uppercase text-[#6E2938]">
                  Our Story · {BRAND.dietaryIdentity}
                </p>
                <WordStaggerHeading
                  as="h1"
                  text="Founded by Vruti & Monika in Mumbai."
                  italicWord="Monika"
                  className="mt-4 font-editorial text-5xl font-semibold leading-[1.06] text-[#321D1A] sm:text-6xl"
                />
                <p className="mt-6 max-w-xl text-base leading-relaxed text-[#684239] sm:text-lg">
                  Ariva Bakes is a 100% eggless bakery in Mumbai, India, built around indulgent chocolate brownie
                  tubs, keepsake dessert tins, and thoughtful gifting—shared with dessert lovers across India.
                </p>
              </div>

              <div className="flex justify-center lg:col-span-5">
                <div className="overflow-hidden rounded-full border-4 border-[#FFF8F0] bg-[#F4DADB] p-2 ariva-curve-shadow">
                  <SafeImage
                    src={BRAND.logoPath}
                    alt="Ariva Bakes circular blush emblem"
                    loading="eager"
                    className="h-60 w-60 rounded-full object-cover sm:h-72 sm:w-72"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <LivingMarquee tone="blush" className="mb-12" />

        {/* Editorial Story Chapters */}
        <section className="pb-20 pt-2 sm:pb-24">
          <div className="mx-auto max-w-6xl space-y-12 px-6 sm:px-8">
            <RevealBlock className="grid items-center gap-10 rounded-[2.25rem] border border-[#E9D6C8] bg-[#FFF8F0]/92 p-8 shadow-lg sm:p-10 md:grid-cols-12">
              <div className="md:col-span-5">
                <ImageRevealMask className="overflow-hidden rounded-3xl border border-[#E9D6C8] bg-[#F9EEEE] p-2 ariva-curve-shadow">
                  <SafeImage
                    src="/assets/aistudio/image_18df2653.png"
                    alt="Monika, co-founder of Ariva Bakes, smiling while holding a bouquet of flowers"
                    loading="eager"
                    className="aspect-[4/5] w-full rounded-2xl object-cover object-top"
                  />
                  <p className="px-2 pb-1.5 pt-3 text-center font-editorial text-base italic text-[#6E2938]">
                    Monika — Co-founder, Ariva Bakes
                  </p>
                </ImageRevealMask>
              </div>
              <div className="space-y-4 md:col-span-7">
                <p className="font-editorial text-2xl italic text-[#6E2938]">01. The Founders</p>
                <h2 className="font-editorial text-3xl font-semibold text-[#321D1A]">
                  Vruti & Monika
                </h2>
                <p className="text-base leading-relaxed text-[#684239]">
                  Ariva Bakes is led by co-founders Vruti ({BRAND.founderHandle}) and Monika from Mumbai. Every tub
                  and keepsake tin is stamped with their personal care—right down to the blush circular sticker on
                  each lid.
                </p>
                <div className="rounded-2xl border border-dashed border-[#6E2938]/35 bg-[#F9EEEE]/85 p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#6E2938]">
                    Founder Story Block — Editable Placeholder
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#684239]">
                    Space reserved for Vruti and Monika to share in their own words how they met, what sparked
                    their first chocolate brownie tub, and the milestone moments that shaped Ariva Bakes.
                  </p>
                </div>
              </div>
            </RevealBlock>

            <RevealBlock className="grid items-center gap-10 rounded-[2.25rem] border border-[#E9D6C8] bg-[#FFF8F0]/92 p-8 shadow-lg sm:p-10 md:grid-cols-12">
              <div className="md:col-span-6">
                <ImageRevealMask className="overflow-hidden rounded-3xl border border-[#E9D6C8] ariva-curve-shadow">
                  <SafeImage
                    src="/assets/products/ariva-branded-tub.webp"
                    alt="Ariva Bakes branded round brownie tub held in hands"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </ImageRevealMask>
              </div>

              <div className="space-y-4 md:col-span-6">
                <p className="font-editorial text-2xl italic text-[#6E2938]">02. 100% Eggless Craft</p>
                <h2 className="font-editorial text-3xl font-semibold text-[#321D1A]">
                  Uncompromising chocolate indulgence, always eggless
                </h2>
                <p className="text-base leading-relaxed text-[#684239]">
                  Every creation at Ariva Bakes is 100% eggless—crafted so celebrations, family tables, corporate
                  hampers, and spontaneous dessert cravings can be shared without hesitation.
                </p>
                <div className="rounded-2xl border border-dashed border-[#6E2938]/35 bg-[#F9EEEE]/85 p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#6E2938]">
                    Kitchen Philosophy — Editable Placeholder
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#684239]">
                    Space reserved for the founders to add their verified kitchen philosophy, baking rituals, or
                    ingredient sourcing notes when ready.
                  </p>
                </div>
              </div>
            </RevealBlock>

            <RevealBlock className="grid items-center gap-10 rounded-[2.25rem] border border-[#E9D6C8] bg-[#FFF8F0]/92 p-8 shadow-lg sm:p-10 md:grid-cols-12">
              <div className="space-y-4 md:col-span-6">
                <p className="font-editorial text-2xl italic text-[#6E2938]">03. From Mumbai to Across India</p>
                <h2 className="font-editorial text-3xl font-semibold text-[#321D1A]">
                  Gifting, celebrations & everyday treats
                </h2>
                <p className="text-base leading-relaxed text-[#684239]">
                  From individual dessert tubs to gifting boxes, corporate gifting, party favours, and bulk orders,
                  orders are coordinated personally via Instagram DM so every enquiry gets direct attention.
                </p>
                <div className="flex flex-wrap gap-4 pt-3">
                  <TransitionLink
                    to="/menu"
                    className="inline-flex items-center gap-2 rounded-full bg-[#6E2938] px-6 py-3 text-sm font-medium text-[#FFF8F0] transition-colors hover:bg-[#531D29]"
                  >
                    <span>Explore The Menu</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </TransitionLink>
                  <a
                    href={BRAND.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#6E2938]/30 bg-[#F9EEEE] px-6 py-3 text-sm font-medium text-[#6E2938] transition-colors hover:bg-[#F4DADB]"
                  >
                    <span>Follow {BRAND.instagramHandle}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="md:col-span-6">
                <ImageRevealMask className="overflow-hidden rounded-3xl border border-[#E9D6C8] ariva-curve-shadow">
                  <SafeImage
                    src="/assets/products/gift-note-tin.webp"
                    alt="Ariva Bakes metallic dessert tin with handwritten style greeting card"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </ImageRevealMask>
              </div>
            </RevealBlock>
          </div>
        </section>
      </div>
    </div>
  );
}
