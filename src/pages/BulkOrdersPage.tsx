import { useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { BRAND } from '../data/brand';
import { ArivaWorldCanvas } from '../webgl/ArivaWorldCanvas';
import { TransitionLink } from '../webgl/RouteTransitionContext';
import { EnquiryForm } from '../components/EnquiryForm';
import { ImageRevealMask, RevealBlock } from '../components/MotionPrimitives';
import { SafeImage } from '../components/SafeImage';
import { WordStaggerHeading } from '../components/KineticTypography';

const GIFTING_OPPORTUNITIES = [
  {
    number: '01.',
    title: 'Gifting Boxes',
    description:
      'Enquire about curated dessert tubs and keepsake tins for birthdays, anniversaries, festive gestures, and thoughtful personal gifting.',
  },
  {
    number: '02.',
    title: 'Corporate Gifting',
    description:
      'Enquire for team celebrations, client milestones, festive hampers, and office events—all 100% eggless.',
  },
  {
    number: '03.',
    title: 'Party Favours',
    description:
      'Enquire about individual dessert tubs or square containers prepared for intimate gatherings, showers, and celebratory favours.',
  },
  {
    number: '04.',
    title: 'Bulk & Event Orders',
    description:
      'Planning a group gathering or celebration? Share your preferred date, approximate quantity, and city so Ariva Bakes can confirm feasibility.',
  },
];

export function BulkOrdersPage() {
  const [searchParams] = useSearchParams();
  const productParam = searchParams.get('product') || '';

  return (
    <div className="relative min-h-screen overflow-hidden">
      <ArivaWorldCanvas mode="bulk-orders" className="fixed inset-0 z-0 h-full w-full" />

      <div className="relative z-10">
        {/* Hero */}
        <section className="py-16 sm:py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 sm:px-8 lg:grid-cols-12">
            <div className="rounded-[2.25rem] border border-[#E9D6C8] bg-[#FFF8F0]/90 p-8 shadow-xl sm:p-10 lg:col-span-6">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#6E2938]">
                Bulk Orders · {BRAND.dietaryIdentity}
              </p>
              <WordStaggerHeading
                as="h1"
                text="Celebrations, Events & Bulk Orders"
                italicWord="Orders"
                className="mt-4 font-editorial text-5xl font-semibold leading-[1.06] text-[#321D1A] sm:text-6xl"
              />
              <p className="mt-5 text-base leading-relaxed text-[#684239] sm:text-lg">
                Ariva Bakes welcomes bulk enquiries through Instagram DM for gifting boxes, corporate gifting,
                party favours, and group celebrations—all crafted 100% eggless in Mumbai.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  href="#bulk-enquiry-form"
                  className="inline-flex items-center rounded-full bg-[#6E2938] px-7 py-3.5 text-sm font-medium text-[#FFF8F0] transition-colors hover:bg-[#531D29]"
                >
                  Prepare Enquiry Brief
                </a>
                <TransitionLink
                  to="/gifting"
                  className="inline-flex items-center gap-2 rounded-full border border-[#6E2938]/30 bg-[#FFF8F0] px-6 py-3.5 text-sm font-medium text-[#6E2938] transition-colors hover:bg-[#F4DADB]"
                >
                  <span>Explore Gifting</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </TransitionLink>
              </div>
            </div>

            <div className="grid grid-cols-2 items-start gap-5 lg:col-span-6">
              <ImageRevealMask className="overflow-hidden rounded-3xl border border-[#E9D6C8] bg-[#FFF8F0] p-2 ariva-curve-shadow">
                <SafeImage
                  src="/assets/products/gift-note-tin.webp"
                  alt="Metallic keepsake dessert tin topped with pink floral gift card"
                  loading="eager"
                  className="aspect-square w-full rounded-2xl object-cover"
                />
              </ImageRevealMask>
              <ImageRevealMask
                delay={0.08}
                className="mt-8 overflow-hidden rounded-3xl border border-[#E9D6C8] bg-[#FFF8F0] p-2 ariva-curve-shadow"
              >
                <SafeImage
                  src="/assets/products/ariva-sticker-chunks-tub.webp"
                  alt="Clear-lidded brownie tub sealed with Ariva Bakes circular sticker"
                  loading="eager"
                  className="aspect-square w-full rounded-2xl object-cover"
                />
              </ImageRevealMask>
            </div>
          </div>
        </section>

        {/* Enquiry Opportunities Grid */}
        <section className="pb-16 pt-2">
          <div className="mx-auto max-w-7xl px-6 sm:px-8">
            <RevealBlock className="max-w-2xl rounded-3xl border border-[#E9D6C8] bg-[#FFF8F0]/90 p-7">
              <p className="text-xs font-medium tracking-wider uppercase text-[#6E2938]">
                Enquiry Opportunities
              </p>
              <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#321D1A]">
                How we can celebrate together
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#684239]">
                Every gifting box, party favour, and bulk order is discussed directly with Ariva Bakes so
                quantities, available desserts, and dates are confirmed accurately for your event.
              </p>
            </RevealBlock>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {GIFTING_OPPORTUNITIES.map((item, idx) => (
                <RevealBlock key={item.title} delay={idx * 0.06}>
                  <div className="flex h-full flex-col rounded-3xl border border-[#E9D6C8] bg-[#FFF8F0]/92 p-6 shadow-md">
                    <span className="font-editorial text-2xl italic text-[#6E2938]">{item.number}</span>
                    <h3 className="mt-3 font-editorial text-2xl font-semibold text-[#321D1A]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#684239]">{item.description}</p>
                  </div>
                </RevealBlock>
              ))}
            </div>
          </div>
        </section>

        {/* Validated Bulk & Gifting Enquiry Form */}
        <section id="bulk-enquiry-form" className="pb-20 pt-4 sm:pb-24">
          <div className="mx-auto grid max-w-7xl gap-12 px-6 sm:px-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <RevealBlock className="rounded-3xl border border-[#E9D6C8] bg-[#FFF8F0]/92 p-6 shadow-md">
                <p className="text-xs font-medium tracking-wider uppercase text-[#6E2938]">
                  Enquiry Guidelines
                </p>
                <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#321D1A]">
                  Share your occasion details
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#684239]">
                  Because minimum quantities, custom packaging options, and pricing vary by dessert and schedule,
                  this form prepares a structured enquiry brief for you to send directly via Instagram DM to{' '}
                  {BRAND.instagramHandle}.
                </p>

                <div className="mt-6 overflow-hidden rounded-2xl border border-[#E9D6C8] bg-[#F9EEEE]">
                  <SafeImage
                    src="/assets/products/ultra-kinder-bueno-tin.webp"
                    alt="Ultra x Kinder Bueno keepsake tin"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <div className="p-4">
                    <p className="font-editorial text-xl font-semibold text-[#321D1A]">
                      100% Eggless Guarantee
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#684239]">
                      Suitable for vegetarian celebrations, corporate teams, and family gifting across India.
                    </p>
                  </div>
                </div>

                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E2938] hover:underline"
                >
                  <span>Message {BRAND.instagramHandle} directly</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </RevealBlock>
            </div>

            <div className="lg:col-span-8">
              <EnquiryForm
                defaultOccasion="bulk-order"
                defaultProduct={productParam}
                requireBulkFields={true}
                heading="Bulk & Event Enquiry Form"
                subheading="Complete the fields below to validate your enquiry and prepare a clean Instagram DM brief. Submitting does not confirm an order until Ariva Bakes replies on Instagram."
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
