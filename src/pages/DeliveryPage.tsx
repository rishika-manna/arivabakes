import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';
import { BRAND } from '../data/brand';
import { ArivaWorldCanvas } from '../webgl/ArivaWorldCanvas';
import { TransitionLink } from '../webgl/RouteTransitionContext';
import { ImageRevealMask, RevealBlock } from '../components/MotionPrimitives';
import { SafeImage } from '../components/SafeImage';
import { WordStaggerHeading } from '../components/KineticTypography';

const EDITABLE_DELIVERY_FIELDS = [
  {
    title: 'Dispatch & Preparation Lead Times',
    status: 'Owner Editable — Pending Confirmation',
    detail:
      'Placeholder for verified preparation timelines for regular orders, Mumbai dispatches, and bulk gifting quantities.',
  },
  {
    title: 'Serviceable Cities & Pin Codes',
    status: 'Owner Editable — Pending Confirmation',
    detail:
      'The Ariva Bakes Instagram profile states delivery across India from Mumbai. Confirm exact pin-code serviceability via DM.',
  },
  {
    title: 'Delivery Charges & Logistics Partners',
    status: 'Owner Editable — Pending Confirmation',
    detail:
      'Placeholder for verified shipping fees, local Mumbai courier details, and pan-India courier partners.',
  },
  {
    title: 'Packaging Care & Storage Notes',
    status: 'Owner Editable — Pending Confirmation',
    detail:
      'Placeholder for verified storage instructions, refrigeration notes, and shelf-life guidance once supplied by the founders.',
  },
];

export function DeliveryPage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <ArivaWorldCanvas mode="delivery" className="fixed inset-0 z-0 h-full w-full" />

      <div className="relative z-10">
        {/* Header */}
        <section className="py-16 sm:py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 sm:px-8 lg:grid-cols-12">
            <div className="rounded-[2.25rem] border border-[#E9D6C8] bg-[#FFF8F0]/90 p-8 shadow-xl sm:p-11 lg:col-span-7">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#6E2938]">
                Delivery Information · {BRAND.city}
              </p>
              <WordStaggerHeading
                as="h1"
                text="Baked in Mumbai. Delivered across India."
                italicWord="India."
                className="mt-4 font-editorial text-5xl font-semibold leading-[1.06] text-[#321D1A] sm:text-6xl"
              />
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#684239] sm:text-lg">
                Ariva Bakes is based in Mumbai, India, and its official profile notes delivery across India.
                Because delivery feasibility depends on destination and dessert format, please confirm your pin code
                directly before ordering.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#6E2938] px-7 py-3.5 text-sm font-medium text-[#FFF8F0] transition-colors hover:bg-[#531D29]"
                >
                  <span>Confirm Delivery via Instagram DM</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <TransitionLink
                  to="/contact?occasion=delivery-check"
                  className="inline-flex items-center gap-2 rounded-full border border-[#6E2938]/30 bg-[#FFF8F0] px-6 py-3.5 text-sm font-medium text-[#6E2938] transition-colors hover:bg-[#F4DADB]"
                >
                  <span>Prepare Location Enquiry</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </TransitionLink>
              </div>
            </div>

            <div className="lg:col-span-5">
              <ImageRevealMask className="overflow-hidden rounded-[2rem] border border-[#E9D6C8] bg-[#FFF8F0] p-2 ariva-curve-shadow">
                <SafeImage
                  src="/assets/products/ariva-sticker-chunks-tub.webp"
                  alt="Sealed Ariva Bakes clear-lidded dessert tub ready for dispatch"
                  loading="eager"
                  className="aspect-square w-full rounded-[1.5rem] object-cover"
                />
              </ImageRevealMask>
            </div>
          </div>
        </section>

        {/* Verified Summary + Editable Owner Sections */}
        <section className="pb-20 pt-2 sm:pb-24">
          <div className="mx-auto max-w-6xl px-6 sm:px-8">
            <div className="rounded-3xl border border-[#E9D6C8] bg-[#FFF8F0]/92 p-8 shadow-lg sm:p-10">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3 text-[#6E2938]">
                  <MapPin className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <h2 className="font-editorial text-3xl font-semibold text-[#321D1A]">
                    Verified Location & Coverage
                  </h2>
                </div>
                <span className="text-xs font-medium text-[#684239]">
                  Mumbai, India · Across India
                </span>
              </div>
              <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#684239]">
                Ariva Bakes operates from Mumbai, India, and accepts delivery enquiries across India via{' '}
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#6E2938] underline underline-offset-4"
                >
                  {BRAND.instagramHandle}
                </a>
                . Specific courier charges, transit windows, and packaging guarantees are intentionally left editable
                below until verified by the founders.
              </p>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {EDITABLE_DELIVERY_FIELDS.map((field, idx) => (
                <RevealBlock key={field.title} delay={idx * 0.05}>
                  <div className="flex h-full flex-col justify-between rounded-3xl border border-dashed border-[#6E2938]/30 bg-[#FFF8F0]/92 p-6 shadow-md sm:p-7">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#6E2938]">
                        {field.status}
                      </p>
                      <h3 className="mt-2 font-editorial text-2xl font-semibold text-[#321D1A]">
                        {field.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-[#684239]">{field.detail}</p>
                    </div>
                    <div className="mt-6 border-t border-[#E9D6C8] pt-4 text-xs text-[#684239]">
                      Currently confirmed directly on Instagram DM prior to dispatch.
                    </div>
                  </div>
                </RevealBlock>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
