import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BRAND } from '../data/brand';
import { TransitionLink, TransitionNavLink } from '../webgl/RouteTransitionContext';

const DESKTOP_NAV_ITEMS = [
  { to: '/our-story', label: 'Our Story' },
  { to: '/menu', label: 'The Menu' },
  { to: '/gifting', label: 'Gifting' },
  { to: '/bulk-orders', label: 'Bulk Orders' },
  { to: '/delivery', label: 'Delivery' },
];

const MOBILE_NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/our-story', label: 'Our Story' },
  { to: '/menu', label: 'The Menu' },
  { to: '/gifting', label: 'Gifting' },
  { to: '/bulk-orders', label: 'Bulk Orders' },
  { to: '/delivery', label: 'Delivery' },
  { to: '/contact', label: 'Contact & Order' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
        scrolled
          ? 'border-[#E9D6C8] bg-[#FFF8F0]/96 shadow-sm'
          : 'border-[#E9D6C8]/70 bg-[#FFF8F0]/92'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-3.5 sm:px-8">
        {/* Zone 1: Single-line Brand Wordmark & Profile Logo */}
        <TransitionLink
          to="/"
          className="inline-flex items-center gap-2.5 font-editorial text-2xl font-semibold tracking-tight text-[#6E2938] whitespace-nowrap shrink-0"
        >
          <img
            src={BRAND.logoPath}
            alt=""
            aria-hidden="true"
            className="h-9 w-9 rounded-full object-cover ring-1 ring-[#6E2938]/20"
          />
          <span>
            Ariva <span className="italic font-normal">Bakes</span>
          </span>
        </TransitionLink>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
          {DESKTOP_NAV_ITEMS.map((item) => (
            <TransitionNavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  isActive
                    ? 'text-[#6E2938]'
                    : 'text-[#684239] hover:text-[#321D1A]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#6E2938] transition-transform duration-200 origin-left ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </>
              )}
            </TransitionNavLink>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <TransitionLink
            to="/contact"
            className="hidden lg:inline-flex items-center justify-center rounded-full bg-[#6E2938] px-5 py-2.5 text-sm font-medium text-[#FFF8F0] whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#531D29]"
          >
            Order Now
          </TransitionLink>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E9D6C8] bg-[#F9EEEE] text-[#321D1A] transition-colors hover:bg-[#F4DADB] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-navigation-drawer"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="border-t border-[#E9D6C8] bg-[#FFF8F0] px-6 pb-8 pt-4 lg:hidden"
          >
            <div className="flex flex-col divide-y divide-[#E9D6C8]/70">
              {MOBILE_NAV_ITEMS.map((item) => (
                <TransitionNavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `py-3.5 font-editorial text-2xl transition-colors ${
                      isActive ? 'font-semibold text-[#6E2938]' : 'text-[#321D1A] hover:text-[#6E2938]'
                    }`
                  }
                >
                  {item.label}
                </TransitionNavLink>
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-3">
              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center rounded-full bg-[#6E2938] px-6 py-3.5 text-sm font-medium text-[#FFF8F0] transition-colors hover:bg-[#531D29]"
              >
                Order via Instagram DM
              </a>
              <p className="text-center text-xs text-[#684239]">
                {BRAND.dietaryIdentity} · {BRAND.city}
              </p>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
