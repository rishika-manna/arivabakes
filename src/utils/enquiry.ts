export type EnquiryOccasion =
  | 'regular-order'
  | 'gifting-boxes'
  | 'corporate-gifting'
  | 'party-favours'
  | 'bulk-order'
  | 'delivery-check';

export interface EnquiryInput {
  name: string;
  email: string;
  phone: string;
  occasion: EnquiryOccasion;
  quantity: string;
  preferredDate: string;
  cityOrLocation: string;
  message: string;
  selectedProduct?: string;
}

export interface ValidationErrors {
  name?: string;
  email?: string;
  phone?: string;
  occasion?: string;
  quantity?: string;
  preferredDate?: string;
  cityOrLocation?: string;
  message?: string;
}

export const OCCASION_LABELS: Record<EnquiryOccasion, string> = {
  'regular-order': 'Regular Order',
  'gifting-boxes': 'Gifting Boxes',
  'corporate-gifting': 'Corporate Gifting',
  'party-favours': 'Party Favours',
  'bulk-order': 'Bulk Order / Celebration',
  'delivery-check': 'Pan-India Delivery Enquiry',
};

export function sanitizeText(value: string, maxLength = 500): string {
  return value
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function validateEnquiry(
  input: EnquiryInput,
  options: { requireBulkFields?: boolean } = {}
): { valid: boolean; errors: ValidationErrors; sanitized: EnquiryInput } {
  const sanitized: EnquiryInput = {
    name: sanitizeText(input.name || '', 80),
    email: sanitizeText(input.email || '', 120),
    phone: sanitizeText(input.phone || '', 24),
    occasion: input.occasion,
    quantity: sanitizeText(input.quantity || '', 60),
    preferredDate: sanitizeText(input.preferredDate || '', 40),
    cityOrLocation: sanitizeText(input.cityOrLocation || '', 100),
    message: sanitizeText(input.message || '', 800),
    selectedProduct: input.selectedProduct ? sanitizeText(input.selectedProduct, 100) : undefined,
  };

  const errors: ValidationErrors = {};

  if (sanitized.name.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!sanitized.email) {
    errors.email = 'Please enter your email address.';
  } else if (!emailRegex.test(sanitized.email)) {
    errors.email = 'Please enter a valid email address.';
  }

  const digitsOnly = sanitized.phone.replace(/\D/g, '');
  if (!sanitized.phone) {
    errors.phone = 'Please enter a contact phone number.';
  } else if (digitsOnly.length < 10 || digitsOnly.length > 15) {
    errors.phone = 'Please enter a valid 10 to 15 digit phone number.';
  }

  if (!OCCASION_LABELS[sanitized.occasion]) {
    errors.occasion = 'Please select an enquiry type.';
  }

  if (options.requireBulkFields) {
    if (!sanitized.quantity) {
      errors.quantity = 'Please enter an approximate quantity.';
    }
    if (!sanitized.preferredDate) {
      errors.preferredDate = 'Please select a preferred date.';
    } else {
      const parsed = Date.parse(sanitized.preferredDate);
      if (Number.isNaN(parsed)) {
        errors.preferredDate = 'Please enter a valid date.';
      }
    }
  }

  if (sanitized.message.length < 5) {
    errors.message = 'Please include a short note about what you would like to enquire about.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized,
  };
}

export function formatInstagramDmBrief(sanitized: EnquiryInput): string {
  const lines: string[] = [
    'Hi Ariva Bakes! I would love to enquire about an order:',
    `Name: ${sanitized.name}`,
    `Enquiry Type: ${OCCASION_LABELS[sanitized.occasion]}`,
  ];

  if (sanitized.selectedProduct) {
    lines.push(`Dessert Reference: ${sanitized.selectedProduct}`);
  }
  if (sanitized.quantity) {
    lines.push(`Approximate Quantity: ${sanitized.quantity}`);
  }
  if (sanitized.preferredDate) {
    lines.push(`Preferred Date: ${sanitized.preferredDate}`);
  }
  if (sanitized.cityOrLocation) {
    lines.push(`Delivery Location: ${sanitized.cityOrLocation}`);
  }
  lines.push(`Contact: ${sanitized.phone} | ${sanitized.email}`);
  lines.push(`Notes: ${sanitized.message}`);

  return lines.join('\n');
}
