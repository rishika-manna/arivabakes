import { ArrowRight, ArrowUpRight, Gift } from 'lucide-react';
import { BRAND } from '../data/brand';
import { ArivaWorldCanvas } from '../webgl/ArivaWorldCanvas';
import { TransitionLink } from '../webgl/RouteTransitionContext';
import { ImageRevealMask, RevealBlock } from '../components/MotionPrimitives';
import { SafeImage } from '../components/SafeImage';
import { LivingMarquee, WordStaggerHeading } from '../components/KineticTypography';

const GIFTING_PILLARS = [
  {
    number: '01.',
    title: 'Gifting Boxes',
    description:
      'Curated chocolate brownie tubs and keepsake round tins finished with the blush Ariva Bakes seal for birthdays, milestones, and thoughtful personal notes.',
    image: '/assets/products/gift-note-tin.webp',
    alt: 'Metallic keepsake dessert tin topped with pink floral gift card',
  },
  {
    number: '02.',
    title: 'Corporate Gifting',
    description:
      '100% eggless dessert gifting for client appreciation, team milestones, and festive hampers coordinated directly with Vruti and Monika.',
    image: '/assets/products/ariva-sticker-chunks-tub.webp',
    alt: 'Clear-lidded brownie tub sealed with circular Ariva Bakes sticker',
  },
  {
    number: '03.',
    title: 'Party Favours',
    description:
      'Individual dessert tubs and keepsake tins prepared for intimate gatherings, family celebrations, and celebratory favours across India.',
    image: '/assets/products/ferrero-red-tin.webp',
    alt: 'Red keepsake tin packed with halved chocolate-hazelnut pralines',
  },
];

export function GiftingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Ambient Living WebGL World with Experience 07 Infinite Gifting Ribbons */}
      <ArivaWorldCanvas mode="gifting" className="fixed inset-0 z-0 h-full w-full" />

      <div className="relative z-10">
        {/* Hero */}
        <section className="py-16 sm:py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 sm:px-8 lg:grid-cols-12">
            <div className="rounded-[2.25rem] border border-[#E9D6C8] bg-[#FFF8F0]/90 p-8 shadow-xl sm:p-11 lg:col-span-6">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#6E2938]">
                <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Gifting · {BRAND.dietaryIdentity}</span>
              </p>
              <WordStaggerHeading
                as="h1"
                text="Keepsake tins & eggless gifting made to linger."
                italicWord="gifting"
                className="mt-4 font-editorial text-5xl font-semibold leading-[1.05] text-[#321D1A] sm:text-6xl"
              />
              <p className="mt-5 text-base leading-relaxed text-[#684239] sm:text-lg">
                Whether sending a heartfelt note across cities or planning corporate hampers and party favours, every
                Ariva Bakes creation arrives 100% eggless and thoughtfully sealed.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#6E2938] px-7 py-3.5 text-sm font-medium text-[#FFF8F0] transition-colors hover:bg-[#531D29]"
                >
                  <span>Enquire via Instagram DM</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <TransitionLink
                  to="/bulk-orders"
                  className="inline-flex items-center gap-2 rounded-full border border-[#6E2938]/30 bg-[#F9EEEE] px-6 py-3.5 text-sm font-medium text-[#6E2938] transition-colors hover:bg-[#F4DADB]"
                >
                  <span>Bulk & Event Brief</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </TransitionLink>
              </div>
            </div>

            <div className="grid grid-cols-2 items-start gap-5 lg:col-span-6">
              <ImageRevealMask className="overflow-hidden rounded-[2rem] border border-[#E9D6C8] bg-[#FFF8F0] p-2 ariva-curve-shadow">
                <SafeImage
                  src="/assets/products/gift-note-tin.webp"
                  alt="Ariva Bakes dessert tin accompanied by gift card"
                  loading="eager"
                  className="aspect-square w-full rounded-[1.5rem] object-cover"
                />
              </ImageRevealMask>
              <ImageRevealMask
                delay={0.08}
                className="mt-10 overflow-hidden rounded-[2rem] border border-[#E9D6C8] bg-[#FFF8F0] p-2 ariva-curve-shadow"
              >
                <SafeImage
                  src="/assets/products/ultra-kinder-bueno-tin.webp"
                  alt="Ultra x Kinder Bueno pink keepsake tin"
                  loading="eager"
                  className="aspect-square w-full rounded-[1.5rem] object-cover"
                />
              </ImageRevealMask>
            </div>
          </div>
        </section>

        <LivingMarquee
          tone="light"
          phrases={[
            'Gift a Little Happiness',
            'Keepsake Dessert Tins',
            '100% Eggless Gifting',
            'Corporate Hampers & Party Favours',
            'Wrapped by Ariva Bakes',
          ]}
          className="mb-12"
        />

        {/* Gifting Pillars */}
        <section className="pb-20 pt-4 sm:pb-24">
          <div className="mx-auto max-w-7xl px-6 sm:px-8">
            <div className="grid gap-8 md:grid-cols-3">
              {GIFTING_PILLARS.map((pillar, idx) => (
                <RevealBlock key={pillar.title} delay={idx * 0.06}>
                  <article className="flex h-full flex-col overflow-hidden rounded-[2rem] border border-[#E9D6C8] bg-[#FFF8F0]/92 shadow-lg">
                    <div className="overflow-hidden p-3 pb-0">
                      <SafeImage
                        src={pillar.image}
                        alt={pillar.alt}
                        className="aspect-[4/3] w-full rounded-[1.5rem] object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                      <div>
                        <span className="font-editorial text-2xl italic text-[#6E2938]">
                          {pillar.number}
                        </span>
                        <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#321D1A]">
                          {pillar.title}
                        </h2>
                        <p className="mt-3 text-sm leading-relaxed text-[#684239]">
                          {pillar.description}
                        </p>
                      </div>
                      <div className="mt-6 border-t border-[#E9D6C8] pt-4">
                        <TransitionLink
                          to={`/contact?occasion=${
                            idx === 0
                              ? 'gifting-boxes'
                              : idx === 1
                                ? 'corporate-gifting'
                                : 'party-favours'
                          }`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#6E2938] hover:underline underline-offset-4"
                        >
                          <span>Prepare Enquiry Brief</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </TransitionLink>
                      </div>
                    </div>
                  </article>
                </RevealBlock>
              ))}
            </div>

            <div className="mt-12 rounded-[2rem] border border-dashed border-[#6E2938]/30 bg-[#FFF8F0]/90 p-7 sm:p-9">
              <h2 className="font-editorial text-2xl font-semibold text-[#321D1A]">
                Customisation & Packaging Notes
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#684239]">
                Packaging finishes, curated assortments, and batch pricing are confirmed personally by Vruti and
                Monika on Instagram DM ({BRAND.instagramHandle}) based on destination, date, and quantity—no automated
                assumptions or unverified pricing.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
