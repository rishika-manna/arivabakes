import { PointerEvent, useMemo, useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import { BRAND } from '../data/brand';
import { CATALOGUE_ITEMS, DessertFormat, FORMAT_FILTERS, ProductItem } from '../data/catalogue';
import { filterCatalogueItems } from '../utils/catalogueFilter';
import { ArivaWorldCanvas } from '../webgl/ArivaWorldCanvas';
import { TransitionLink } from '../webgl/RouteTransitionContext';
import { RevealBlock } from '../components/MotionPrimitives';
import { SafeImage } from '../components/SafeImage';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { LivingMarquee, WordStaggerHeading } from '../components/KineticTypography';

function handleCardTiltMove(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse') return;
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  const x = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
  const y = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
  el.style.transform = `perspective(950px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateY(-4px)`;
}

function handleCardTiltLeave(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.transform = 'perspective(950px) rotateX(0deg) rotateY(0deg) translateY(0px)';
}

export function TheMenuPage() {
  const [activeFormat, setActiveFormat] = useState<DessertFormat>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);

  const filteredItems = useMemo(
    () => filterCatalogueItems(CATALOGUE_ITEMS, activeFormat, searchQuery),
    [activeFormat, searchQuery]
  );

  const openProduct = (item: ProductItem) => {
    setSelectedProduct(item);
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <ArivaWorldCanvas mode="menu" className="fixed inset-0 z-0 h-full w-full" />

      <div className="relative z-10">
        {/* Catalogue Header */}
        <section className="py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-6 sm:px-8">
            <div className="rounded-[2.25rem] border border-[#E9D6C8] bg-[#FFF8F0]/90 p-7 shadow-lg sm:p-10">
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold tracking-widest uppercase text-[#6E2938]">
                    Dimensional Dessert Catalogue · {BRAND.dietaryIdentity}
                  </p>
                  <WordStaggerHeading
                    as="h1"
                    text="The Menu"
                    italicWord="Menu"
                    className="mt-3 font-editorial text-5xl font-semibold text-[#321D1A] sm:text-6xl"
                  />
                  <p className="mt-4 text-base leading-relaxed text-[#684239]">
                    Every photograph showcases verified Ariva Bakes desserts. Click any creation to inspect its
                    presentation or request pricing and current batch availability on Instagram DM.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <a
                    href={BRAND.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#6E2938] px-6 py-3.5 text-sm font-medium text-[#FFF8F0] transition-colors hover:bg-[#531D29]"
                  >
                    <span>Order via Instagram DM</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <TransitionLink
                    to="/bulk-orders"
                    className="inline-flex items-center rounded-full border border-[#6E2938]/30 bg-[#FFF8F0] px-6 py-3.5 text-sm font-medium text-[#6E2938] transition-colors hover:bg-[#F4DADB]"
                  >
                    Bulk Orders Enquiry
                  </TransitionLink>
                </div>
              </div>

              {/* Interactive Filter Bar & Search */}
              <div className="mt-8 flex flex-col gap-4 border-t border-[#E9D6C8] pt-6 lg:flex-row lg:items-center lg:justify-between">
                <div
                  className="flex flex-wrap items-center gap-2"
                  role="group"
                  aria-label="Filter desserts by format"
                >
                  {FORMAT_FILTERS.map((filter) => {
                    const isActive = activeFormat === filter.id;
                    return (
                      <button
                        key={filter.id}
                        type="button"
                        onClick={() => setActiveFormat(filter.id)}
                        aria-pressed={isActive}
                        className={`rounded-full px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                          isActive
                            ? 'bg-[#6E2938] text-[#FFF8F0]'
                            : 'border border-[#E9D6C8] bg-[#F9EEEE] text-[#684239] hover:bg-[#F4DADB] hover:text-[#321D1A]'
                        }`}
                      >
                        {filter.label}
                      </button>
                    );
                  })}
                </div>

                <div className="relative w-full lg:max-w-xs">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#684239]"
                    aria-hidden="true"
                  />
                  <label htmlFor="menu-search" className="sr-only">
                    Search desserts
                  </label>
                  <input
                    id="menu-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search tubs, tins, Ferrero..."
                    className="w-full rounded-full border border-[#E9D6C8] bg-[#FFF8F0] py-2.5 pl-10 pr-4 text-sm text-[#321D1A] placeholder:text-[#684239]/60 focus:border-[#6E2938] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <LivingMarquee tone="dark" compact className="mb-10" />

        {/* Asymmetrical Dimensional Floating Product Gallery */}
        <section className="pb-20 pt-2 sm:pb-24">
          <div className="mx-auto max-w-7xl px-6 sm:px-8">
            {filteredItems.length === 0 ? (
              <div className="rounded-3xl border border-[#E9D6C8] bg-[#FFF8F0]/92 p-12 text-center shadow-lg">
                <p className="font-editorial text-2xl font-semibold text-[#321D1A]">
                  No desserts match &ldquo;{searchQuery}&rdquo;.
                </p>
                <p className="mt-2 text-sm text-[#684239]">
                  Clear your filter or reach out on Instagram DM for the complete current menu.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveFormat('all');
                    setSearchQuery('');
                  }}
                  className="mt-5 rounded-full bg-[#6E2938] px-6 py-2.5 text-sm font-medium text-[#FFF8F0] transition-colors hover:bg-[#531D29]"
                >
                  Reset Menu Filters
                </button>
              </div>
            ) : (
              <div className="grid items-start gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {filteredItems.map((item, idx) => (
                  <RevealBlock
                    key={item.id}
                    delay={(idx % 3) * 0.05}
                    className={idx % 3 === 1 ? 'lg:mt-8' : idx % 3 === 2 ? 'lg:mt-3' : ''}
                  >
                    <article
                      data-cursor="product"
                      onPointerMove={handleCardTiltMove}
                      onPointerLeave={handleCardTiltLeave}
                      className="flex flex-col overflow-hidden rounded-[2rem] border border-[#E9D6C8] bg-[#FFF8F0]/95 p-3 shadow-lg transition-transform duration-200 will-change-transform"
                    >
                      <button
                        type="button"
                        onClick={() => openProduct(item)}
                        aria-label={`View details for ${item.name}`}
                        className="group block w-full overflow-hidden rounded-[1.5rem] text-left"
                      >
                        <SafeImage
                          src={item.image}
                          alt={item.imageAlt}
                          fallbackTitle={item.name}
                          className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </button>

                      <div className="flex flex-1 flex-col justify-between px-3 pb-3 pt-5">
                        <div>
                          <p className="text-xs text-[#684239]">
                            {item.formatLabel} · {item.isPlaceholderName ? 'Working Title' : 'Featured Item'}
                          </p>
                          <h2 className="mt-1.5 font-editorial text-2xl font-semibold text-[#321D1A]">
                            {item.name}
                          </h2>
                          <p className="mt-2 text-sm leading-relaxed text-[#684239]">
                            {item.shortDescription}
                          </p>
                        </div>

                        <div className="mt-5 space-y-3 border-t border-[#E9D6C8] pt-4">
                          <div className="flex items-center justify-between text-xs text-[#684239]">
                            <span>Price & Sizes</span>
                            <span className="font-medium text-[#321D1A]">
                              {item.price ?? 'Enquire via Instagram DM'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => openProduct(item)}
                              aria-label={`Product details for ${item.name}`}
                              className="rounded-full border border-[#6E2938]/30 bg-[#F9EEEE] px-4 py-2 text-xs font-medium text-[#6E2938] transition-colors hover:bg-[#F4DADB]"
                            >
                              Inspect Details
                            </button>
                            <a
                              href={BRAND.instagramUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Order enquiry for ${item.name} via Instagram DM`}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#6E2938] hover:underline underline-offset-4"
                            >
                              <span>Order Enquiry</span>
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          </div>
                        </div>
                      </div>
                    </article>
                  </RevealBlock>
                ))}
              </div>
            )}

            {/* Owner Editable Catalogue Note */}
            <div className="mt-14 rounded-3xl border border-dashed border-[#6E2938]/30 bg-[#FFF8F0]/90 p-6 sm:p-8">
              <h2 className="font-editorial text-2xl font-semibold text-[#321D1A]">
                Menu & Pricing Transparency
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#684239]">
                This catalogue showcases verified product photography from {BRAND.instagramHandle} without invented
                prices, weights, or ingredient claims. Working titles and owner-confirmed pricing can be edited in{' '}
                <code className="rounded bg-[#F9EEEE] px-1.5 py-0.5 text-xs text-[#6E2938]">
                  src/data/catalogue.ts
                </code>
                . Message {BRAND.instagramHandle} on Instagram for full menu availability.
              </p>
            </div>
          </div>
        </section>
      </div>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        products={filteredItems.length > 0 ? filteredItems : CATALOGUE_ITEMS}
        onSelectProduct={setSelectedProduct}
      />
    </div>
  );
}
