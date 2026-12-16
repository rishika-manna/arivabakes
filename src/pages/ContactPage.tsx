import { useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Instagram, MapPin } from 'lucide-react';
import { BRAND } from '../data/brand';
import { EnquiryOccasion } from '../utils/enquiry';
import { ArivaWorldCanvas } from '../webgl/ArivaWorldCanvas';
import { TransitionLink } from '../webgl/RouteTransitionContext';
import { EnquiryForm } from '../components/EnquiryForm';
import { RevealBlock } from '../components/MotionPrimitives';
import { SafeImage } from '../components/SafeImage';
import { WordStaggerHeading } from '../components/KineticTypography';

export function ContactPage() {
  const [searchParams] = useSearchParams();
  const occasionParam = searchParams.get('occasion') as EnquiryOccasion | null;
  const defaultOccasion: EnquiryOccasion =
    occasionParam &&
    ['regular-order', 'gifting-boxes', 'corporate-gifting', 'party-favours', 'bulk-order', 'delivery-check'].includes(
      occasionParam
    )
      ? occasionParam
      : 'regular-order';

  return (
    <div className="relative min-h-screen overflow-hidden">
      <ArivaWorldCanvas mode="contact" className="fixed inset-0 z-0 h-full w-full" />

      <div className="relative z-10">
        {/* Primary Conversion Header */}
        <section className="py-16 sm:py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 sm:px-8 lg:grid-cols-12">
            <div className="rounded-[2.25rem] border border-[#E9D6C8] bg-[#FFF8F0]/90 p-8 shadow-xl sm:p-11 lg:col-span-7">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#6E2938]">
                Contact & Order · {BRAND.dietaryIdentity}
              </p>
              <WordStaggerHeading
                as="h1"
                text="Order directly with Ariva Bakes on Instagram."
                italicWord="Ariva"
                className="mt-4 font-editorial text-5xl font-semibold leading-[1.06] text-[#321D1A] sm:text-6xl"
              />
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#684239] sm:text-lg">
                All individual dessert orders, gifting boxes, corporate gifting, party favours, and bulk enquiries are
                coordinated directly through Instagram DM at {BRAND.instagramHandle}.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#6E2938] px-8 py-4 text-sm font-medium text-[#FFF8F0] transition-colors hover:bg-[#531D29]"
                >
                  <Instagram className="h-4 w-4" aria-hidden="true" />
                  <span>Order via Instagram DM</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <TransitionLink
                  to="/bulk-orders"
                  className="inline-flex items-center gap-2 rounded-full border border-[#6E2938]/30 bg-[#FFF8F0] px-6 py-4 text-sm font-medium text-[#6E2938] transition-colors hover:bg-[#F4DADB]"
                >
                  <span>Bulk Orders & Gifting</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </TransitionLink>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-[#E9D6C8] bg-[#FFF8F0]/95 p-7 ariva-curve-shadow">
                <div className="flex items-center gap-4">
                  <SafeImage
                    src={BRAND.logoPath}
                    alt="Ariva Bakes blush emblem"
                    loading="eager"
                    className="h-16 w-16 rounded-full object-cover"
                  />
                  <div>
                    <h2 className="font-editorial text-2xl font-semibold text-[#321D1A]">Ariva Bakes</h2>
                    <p className="text-xs text-[#684239]">
                      {BRAND.dietaryIdentity} · Founders: Vruti & Monika
                    </p>
                  </div>
                </div>

                <dl className="mt-6 space-y-3 border-t border-[#E9D6C8] pt-5 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-[#684239]">Ordering Channel</dt>
                    <dd className="font-medium text-[#6E2938]">
                      <a href={BRAND.instagramUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                        Instagram DM ({BRAND.instagramHandle})
                      </a>
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-[#684239]">Base Location</dt>
                    <dd className="inline-flex items-center gap-1 font-medium text-[#321D1A]">
                      <MapPin className="h-3.5 w-3.5 text-[#6E2938]" aria-hidden="true" />
                      <span>{BRAND.city}</span>
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-[#684239]">Delivery Scope</dt>
                    <dd className="font-medium text-[#321D1A]">{BRAND.deliveryStatement}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#684239]">Enquiries Welcome</dt>
                    <dd className="text-right font-medium text-[#321D1A]">
                      Regular, Gifting, Corporate, Party Favours
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* Validated Enquiry Brief Builder */}
        <section className="pb-20 pt-2 sm:pb-24">
          <div className="mx-auto grid max-w-7xl gap-12 px-6 sm:px-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-4">
              <RevealBlock className="rounded-3xl border border-[#E9D6C8] bg-[#FFF8F0]/92 p-6 shadow-md">
                <p className="text-xs font-medium tracking-wider uppercase text-[#6E2938]">
                  Two Ways to Enquire
                </p>
                <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#321D1A]">
                  Individual orders & bespoke gifting
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#684239]">
                  Use this helper to validate your message and generate a clean summary you can paste directly into
                  an Instagram DM to {BRAND.instagramHandle}.
                </p>
              </RevealBlock>

              <div className="overflow-hidden rounded-3xl border border-[#E9D6C8] bg-[#FFF8F0]/92 shadow-md">
                <SafeImage
                  src="/assets/products/kinder-bueno-brownie-tub.webp"
                  alt="Kinder Bueno Brownie tub by Ariva Bakes"
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="p-5">
                  <p className="font-editorial text-xl font-semibold text-[#321D1A]">
                    Planning a Bulk Order?
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#684239]">
                    Visit our dedicated Bulk Orders & Gifting pages for gifting boxes, corporate gifting, and party
                    favours.
                  </p>
                  <TransitionLink
                    to="/bulk-orders"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#6E2938] hover:underline"
                  >
                    <span>Go to Bulk Orders</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </TransitionLink>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8">
              <EnquiryForm
                defaultOccasion={defaultOccasion}
                requireBulkFields={false}
                heading="Custom Order & Contact Enquiry Helper"
                subheading="Fill out your contact details and enquiry message to generate a ready-to-send Instagram DM brief. Submitting here prepares your brief and does not confirm an order."
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
