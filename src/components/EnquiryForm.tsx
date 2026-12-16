import { FormEvent, useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { BRAND } from '../data/brand';
import {
  EnquiryInput,
  EnquiryOccasion,
  OCCASION_LABELS,
  ValidationErrors,
  validateEnquiry,
} from '../utils/enquiry';

interface EnquiryFormProps {
  defaultOccasion?: EnquiryOccasion;
  defaultProduct?: string;
  requireBulkFields?: boolean;
  heading?: string;
  subheading?: string;
}

export function EnquiryForm({
  defaultOccasion = 'bulk-order',
  defaultProduct = '',
  requireBulkFields = true,
  heading = 'Prepare Your Enquiry Brief',
  subheading = 'Validate your details below to generate a clear enquiry brief ready to send via Instagram DM. Submitting does not confirm an order until Ariva Bakes replies.',
}: EnquiryFormProps) {
  const [form, setForm] = useState<EnquiryInput>({
    name: '',
    email: '',
    phone: '',
    occasion: defaultOccasion,
    quantity: '',
    preferredDate: '',
    cityOrLocation: '',
    message: '',
    selectedProduct: defaultProduct,
  });

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [preparedBrief, setPreparedBrief] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setPreparedBrief(null);

    const clientCheck = validateEnquiry(form, { requireBulkFields });
    if (!clientCheck.valid) {
      setErrors(clientCheck.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/enquiry/prepare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...clientCheck.sanitized,
          requireBulkFields,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        if (data.errors) {
          setErrors(data.errors);
        } else {
          setServerError(data.error || 'Could not validate your enquiry. Please message @arivabakes on Instagram.');
        }
        return;
      }

      setPreparedBrief(data.dmBrief);
    } catch {
      setServerError('Unable to reach the enquiry helper right now. Please message @arivabakes directly on Instagram.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!preparedBrief) return;
    try {
      await navigator.clipboard.writeText(preparedBrief);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="rounded-3xl border border-[#E9D6C8] bg-[#FFF8F0] p-6 sm:p-8 lg:p-10 ariva-curve-shadow">
      <h2 className="font-editorial text-3xl font-semibold text-[#321D1A]">{heading}</h2>
      <p className="mt-2 text-sm leading-relaxed text-[#684239]">{subheading}</p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="enquiry-name" className="block text-sm font-medium text-[#321D1A]">
              Full Name <span className="text-[#6E2938]">*</span>
            </label>
            <input
              id="enquiry-name"
              name="name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your name"
              className="mt-1.5 w-full rounded-xl border border-[#E9D6C8] bg-[#F9EEEE]/60 px-4 py-3 text-sm text-[#321D1A] placeholder:text-[#684239]/60 focus:border-[#6E2938] focus:bg-[#FFF8F0] focus:outline-none"
            />
            {errors.name && <p className="mt-1.5 text-xs font-medium text-[#6E2938]">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="enquiry-email" className="block text-sm font-medium text-[#321D1A]">
              Email Address <span className="text-[#6E2938]">*</span>
            </label>
            <input
              id="enquiry-email"
              name="email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-xl border border-[#E9D6C8] bg-[#F9EEEE]/60 px-4 py-3 text-sm text-[#321D1A] placeholder:text-[#684239]/60 focus:border-[#6E2938] focus:bg-[#FFF8F0] focus:outline-none"
            />
            {errors.email && <p className="mt-1.5 text-xs font-medium text-[#6E2938]">{errors.email}</p>}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="enquiry-phone" className="block text-sm font-medium text-[#321D1A]">
              Phone Number <span className="text-[#6E2938]">*</span>
            </label>
            <input
              id="enquiry-phone"
              name="phone"
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98XXX XXXXX"
              className="mt-1.5 w-full rounded-xl border border-[#E9D6C8] bg-[#F9EEEE]/60 px-4 py-3 text-sm text-[#321D1A] placeholder:text-[#684239]/60 focus:border-[#6E2938] focus:bg-[#FFF8F0] focus:outline-none"
            />
            {errors.phone && <p className="mt-1.5 text-xs font-medium text-[#6E2938]">{errors.phone}</p>}
          </div>

          <div>
            <label htmlFor="enquiry-occasion" className="block text-sm font-medium text-[#321D1A]">
              Occasion / Enquiry Type <span className="text-[#6E2938]">*</span>
            </label>
            <select
              id="enquiry-occasion"
              name="occasion"
              value={form.occasion}
              onChange={(e) => setForm({ ...form, occasion: e.target.value as EnquiryOccasion })}
              className="mt-1.5 w-full rounded-xl border border-[#E9D6C8] bg-[#F9EEEE]/60 px-4 py-3 text-sm text-[#321D1A] focus:border-[#6E2938] focus:bg-[#FFF8F0] focus:outline-none"
            >
              {Object.entries(OCCASION_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            {errors.occasion && <p className="mt-1.5 text-xs font-medium text-[#6E2938]">{errors.occasion}</p>}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="enquiry-quantity" className="block text-sm font-medium text-[#321D1A]">
              Approximate Quantity {requireBulkFields && <span className="text-[#6E2938]">*</span>}
            </label>
            <input
              id="enquiry-quantity"
              name="quantity"
              type="text"
              required={requireBulkFields}
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              placeholder="e.g., 25 tubs or 40 tins"
              className="mt-1.5 w-full rounded-xl border border-[#E9D6C8] bg-[#F9EEEE]/60 px-4 py-3 text-sm text-[#321D1A] placeholder:text-[#684239]/60 focus:border-[#6E2938] focus:bg-[#FFF8F0] focus:outline-none"
            />
            {errors.quantity && <p className="mt-1.5 text-xs font-medium text-[#6E2938]">{errors.quantity}</p>}
          </div>

          <div>
            <label htmlFor="enquiry-date" className="block text-sm font-medium text-[#321D1A]">
              Preferred Date {requireBulkFields && <span className="text-[#6E2938]">*</span>}
            </label>
            <input
              id="enquiry-date"
              name="preferredDate"
              type="date"
              required={requireBulkFields}
              value={form.preferredDate}
              onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#E9D6C8] bg-[#F9EEEE]/60 px-4 py-3 text-sm text-[#321D1A] focus:border-[#6E2938] focus:bg-[#FFF8F0] focus:outline-none"
            />
            {errors.preferredDate && <p className="mt-1.5 text-xs font-medium text-[#6E2938]">{errors.preferredDate}</p>}
          </div>

          <div>
            <label htmlFor="enquiry-city" className="block text-sm font-medium text-[#321D1A]">
              City / Delivery Pin Code
            </label>
            <input
              id="enquiry-city"
              name="cityOrLocation"
              type="text"
              value={form.cityOrLocation}
              onChange={(e) => setForm({ ...form, cityOrLocation: e.target.value })}
              placeholder="e.g., Mumbai 400050"
              className="mt-1.5 w-full rounded-xl border border-[#E9D6C8] bg-[#F9EEEE]/60 px-4 py-3 text-sm text-[#321D1A] placeholder:text-[#684239]/60 focus:border-[#6E2938] focus:bg-[#FFF8F0] focus:outline-none"
            />
          </div>
        </div>

        {form.selectedProduct !== undefined && (
          <div>
            <label htmlFor="enquiry-product" className="block text-sm font-medium text-[#321D1A]">
              Dessert Reference (Optional)
            </label>
            <input
              id="enquiry-product"
              name="selectedProduct"
              type="text"
              value={form.selectedProduct}
              onChange={(e) => setForm({ ...form, selectedProduct: e.target.value })}
              placeholder="e.g., Kinder Bueno Brownie, Ferrero Rocher Cream Cake"
              className="mt-1.5 w-full rounded-xl border border-[#E9D6C8] bg-[#F9EEEE]/60 px-4 py-3 text-sm text-[#321D1A] placeholder:text-[#684239]/60 focus:border-[#6E2938] focus:bg-[#FFF8F0] focus:outline-none"
            />
          </div>
        )}

        <div>
          <label htmlFor="enquiry-message" className="block text-sm font-medium text-[#321D1A]">
            Message <span className="text-[#6E2938]">*</span>
          </label>
          <textarea
            id="enquiry-message"
            name="message"
            rows={4}
            required
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Share your occasion, preferred desserts, or delivery location question."
            className="mt-1.5 w-full rounded-xl border border-[#E9D6C8] bg-[#F9EEEE]/60 px-4 py-3 text-sm text-[#321D1A] placeholder:text-[#684239]/60 focus:border-[#6E2938] focus:bg-[#FFF8F0] focus:outline-none"
          />
          {errors.message && <p className="mt-1.5 text-xs font-medium text-[#6E2938]">{errors.message}</p>}
        </div>

        {serverError && (
          <div role="alert" className="rounded-xl border border-[#6E2938]/30 bg-[#F4DADB]/60 px-4 py-3 text-sm text-[#6E2938]">
            {serverError}
          </div>
        )}

        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center rounded-full bg-[#6E2938] px-7 py-3.5 text-sm font-medium text-[#FFF8F0] transition-colors hover:bg-[#531D29] disabled:opacity-60"
          >
            {submitting ? 'Preparing Brief...' : 'Prepare Instagram DM Enquiry'}
          </button>

          <a
            href={BRAND.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#6E2938]/30 bg-[#F9EEEE] px-6 py-3.5 text-sm font-medium text-[#6E2938] transition-colors hover:bg-[#F4DADB]"
          >
            <span>Open {BRAND.instagramHandle} Directly</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </form>

      {preparedBrief && (
        <div
          aria-live="polite"
          className="mt-8 rounded-2xl border border-[#6E2938]/25 bg-[#F9EEEE] p-6"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6E2938]">
            Enquiry Brief Ready — Not Yet Confirmed
          </p>
          <p className="mt-1 text-sm text-[#684239]">
            Orders are only confirmed directly by Ariva Bakes on Instagram DM. Copy your validated enquiry brief below
            and paste it into a direct message to {BRAND.instagramHandle}.
          </p>

          <pre className="mt-4 whitespace-pre-wrap rounded-xl border border-[#E9D6C8] bg-[#FFF8F0] p-4 font-sans text-xs leading-relaxed text-[#321D1A]">
            {preparedBrief}
          </pre>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-full border border-[#6E2938]/30 bg-[#FFF8F0] px-5 py-2.5 text-sm font-medium text-[#321D1A] transition-colors hover:bg-[#F4DADB]"
            >
              {copied ? <Check className="h-4 w-4 text-[#6E2938]" /> : <Copy className="h-4 w-4 text-[#6E2938]" />}
              <span>{copied ? 'Copied Enquiry Brief' : 'Copy Enquiry Brief'}</span>
            </button>

            <a
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#6E2938] px-6 py-2.5 text-sm font-medium text-[#FFF8F0] transition-colors hover:bg-[#531D29]"
            >
              <span>Send via Instagram DM</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
