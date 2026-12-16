import { ArrowUpRight } from 'lucide-react';
import { BRAND } from '../data/brand';
import { SafeImage } from './SafeImage';
import { TransitionLink } from '../webgl/RouteTransitionContext';

const FOOTER_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/our-story', label: 'Our Story' },
  { to: '/menu', label: 'The Menu' },
  { to: '/gifting', label: 'Gifting' },
  { to: '/bulk-orders', label: 'Bulk Orders' },
  { to: '/delivery', label: 'Delivery' },
  { to: '/contact', label: 'Contact & Orders' },
];

export function Footer() {
  return (
    <footer className="relative z-20 border-t border-[#E9D6C8]/30 bg-[#321D1A] text-[#FFF8F0]">
      <div className="mx-auto max-w-7xl px-6 py-14 sm:px-8 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-4">
              <SafeImage
                src={BRAND.logoPath}
                alt="Ariva Bakes circular blush emblem"
                className="h-14 w-14 rounded-full object-cover ring-1 ring-[#E9D6C8]/30"
                loading="lazy"
              />
              <div>
                <TransitionLink
                  to="/"
                  className="font-editorial text-3xl font-semibold tracking-tight text-[#FFF8F0]"
                >
                  Ariva <span className="italic font-normal text-[#F4DADB]">Bakes</span>
                </TransitionLink>
                <p className="mt-1 text-xs text-[#E9D6C8]">
                  {BRAND.dietaryIdentity} · {BRAND.city}
                </p>
              </div>
            </div>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-[#E9D6C8]">
              Founded by Vruti and Monika in Mumbai, Ariva Bakes crafts 100% eggless chocolate brownie tubs,
              keepsake dessert tins, gifting boxes, corporate gifting, party favours, and bulk orders with delivery across India.
            </p>

            <div className="mt-6">
              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#F4DADB]/40 bg-[#6E2938] px-5 py-2.5 text-sm font-medium text-[#FFF8F0] transition-colors hover:bg-[#531D29]"
              >
                <span>Instagram {BRAND.instagramHandle}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-4">
            <h2 className="font-editorial text-xl font-medium text-[#F4DADB]">Explore Pages</h2>
            <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {FOOTER_LINKS.map((link) => (
                <li key={link.to}>
                  <TransitionLink
                    to={link.to}
                    className="text-sm text-[#E9D6C8] transition-colors hover:text-[#FFF8F0] hover:underline underline-offset-4"
                  >
                    {link.label}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="font-editorial text-xl font-medium text-[#F4DADB]">Orders & Enquiries</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#E9D6C8]">
              <li>Regular Dessert Orders</li>
              <li>Gifting Boxes & Hampers</li>
              <li>Corporate Gifting</li>
              <li>Party Favours & Bulk Orders</li>
              <li className="pt-2 text-xs text-[#F4DADB]">
                Ordering currently via Instagram DM ({BRAND.instagramHandle})
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#E9D6C8]/20 pt-8 text-xs text-[#E9D6C8]/80 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Ariva Bakes. All rights reserved.</p>
          <p>100% Eggless Bakery · Mumbai, India · Delivery Across India</p>
        </div>
      </div>
    </footer>
  );
}
