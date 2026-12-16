import { useEffect, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CATALOGUE_ITEMS, ProductItem } from '../data/catalogue';
import { BRAND } from '../data/brand';
import { SafeImage } from './SafeImage';
import { TransitionLink } from '../webgl/RouteTransitionContext';

interface ProductDetailModalProps {
  product: ProductItem | null;
  onClose: () => void;
  products?: ProductItem[];
  onSelectProduct?: (product: ProductItem) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  products = CATALOGUE_ITEMS,
  onSelectProduct,
}: ProductDetailModalProps) {
  const [activeImage, setActiveImage] = useState<string>('');

  const currentIdx = product ? products.findIndex((p) => p.id === product.id) : -1;
  const canNavigate = Boolean(onSelectProduct && products.length > 1 && currentIdx >= 0);

  const goPrev = () => {
    if (!canNavigate || !onSelectProduct) return;
    const prevIdx = (currentIdx - 1 + products.length) % products.length;
    onSelectProduct(products[prevIdx]);
  };

  const goNext = () => {
    if (!canNavigate || !onSelectProduct) return;
    const nextIdx = (currentIdx + 1) % products.length;
    onSelectProduct(products[nextIdx]);
  };

  useEffect(() => {
    if (product) {
      setActiveImage(product.image);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && canNavigate) goPrev();
      if (e.key === 'ArrowRight' && canNavigate) goNext();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose, canNavigate, currentIdx, products]);

  return (
    <AnimatePresence>
      {product && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#321D1A]/75"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#E9D6C8] bg-[#FFF8F0] shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${product.name} details`}
              className="absolute right-4 top-4 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E9D6C8] bg-[#FFF8F0]/95 text-[#321D1A] transition-colors hover:bg-[#F4DADB]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="grid md:grid-cols-12">
              <div className="bg-[#F9EEEE] p-6 md:col-span-6 md:p-8">
                <div className="overflow-hidden rounded-2xl border border-[#E9D6C8] bg-[#FFF8F0]">
                  <SafeImage
                    src={activeImage || product.image}
                    alt={product.imageAlt}
                    loading="eager"
                    fallbackTitle={product.name}
                    className="aspect-square w-full object-cover"
                  />
                </div>

                {product.secondaryImage && (
                  <div className="mt-4 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveImage(product.image)}
                      aria-label={`View primary photo of ${product.name}`}
                      className={`overflow-hidden rounded-xl border-2 transition-all ${
                        activeImage === product.image ? 'border-[#6E2938]' : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <SafeImage
                        src={product.image}
                        alt={`${product.name} primary view`}
                        className="h-16 w-16 object-cover"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveImage(product.secondaryImage!)}
                      aria-label={`View alternate photo of ${product.name}`}
                      className={`overflow-hidden rounded-xl border-2 transition-all ${
                        activeImage === product.secondaryImage ? 'border-[#6E2938]' : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <SafeImage
                        src={product.secondaryImage}
                        alt={`${product.name} alternate view`}
                        className="h-16 w-16 object-cover"
                      />
                    </button>
                  </div>
                )}

                {canNavigate && (
                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#E9D6C8] pt-4">
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="View previous dessert"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#6E2938]/25 bg-[#FFF8F0] px-4 py-2 text-xs font-medium text-[#6E2938] transition-colors hover:bg-[#F4DADB]"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Previous</span>
                    </button>
                    <span className="text-xs font-medium text-[#684239]">
                      {currentIdx + 1} / {products.length}
                    </span>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="View next dessert"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#6E2938]/25 bg-[#FFF8F0] px-4 py-2 text-xs font-medium text-[#6E2938] transition-colors hover:bg-[#F4DADB]"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-between p-6 md:col-span-6 md:p-8">
                <div>
                  <p className="text-xs font-medium tracking-wide text-[#684239]">
                    {product.formatLabel} · 100% Eggless
                  </p>
                  <h2
                    id="product-modal-title"
                    className="mt-2 font-editorial text-3xl font-semibold text-[#321D1A] sm:text-4xl"
                  >
                    {product.name}
                  </h2>

                  {product.isPlaceholderName && (
                    <p className="mt-1.5 text-xs italic text-[#684239]">
                      Working catalogue title based on visual presentation (editable by owner).
                    </p>
                  )}

                  <p className="mt-4 text-sm leading-relaxed text-[#684239]">
                    {product.shortDescription}
                  </p>

                  <dl className="mt-6 space-y-3 border-t border-[#E9D6C8] pt-5 text-sm">
                    <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between">
                      <dt className="font-medium text-[#321D1A]">Visual Finish</dt>
                      <dd className="text-[#684239] sm:text-right sm:max-w-[60%]">{product.visualNotes}</dd>
                    </div>
                    <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between">
                      <dt className="font-medium text-[#321D1A]">Presentation</dt>
                      <dd className="text-[#684239] sm:text-right sm:max-w-[60%]">{product.packagingNote}</dd>
                    </div>
                    <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between">
                      <dt className="font-medium text-[#321D1A]">Pricing</dt>
                      <dd className="text-[#684239] sm:text-right">
                        {product.price ?? 'Available on Instagram DM enquiry'}
                      </dd>
                    </div>
                    <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between">
                      <dt className="font-medium text-[#321D1A]">Availability & Sizing</dt>
                      <dd className="text-[#684239] sm:text-right">
                        {product.availability ?? product.portionNote ?? 'Confirmed upon DM enquiry'}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-8 flex flex-col gap-3 border-t border-[#E9D6C8] pt-6">
                  <a
                    href={BRAND.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#6E2938] px-6 py-3.5 text-sm font-medium text-[#FFF8F0] transition-colors hover:bg-[#531D29]"
                  >
                    <span>Enquire & Order via Instagram DM</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <TransitionLink
                    to={`/bulk-orders?product=${encodeURIComponent(product.name)}`}
                    onClick={onClose}
                    className="inline-flex w-full items-center justify-center rounded-full border border-[#6E2938]/30 bg-[#F9EEEE] px-6 py-3 text-sm font-medium text-[#6E2938] transition-colors hover:bg-[#F4DADB]"
                  >
                    Enquire for Gifting or Bulk Quantities
                  </TransitionLink>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
