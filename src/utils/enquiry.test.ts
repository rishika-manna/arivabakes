import test from 'node:test';
import assert from 'node:assert/strict';
import { formatInstagramDmBrief, sanitizeText, validateEnquiry } from './enquiry';

test('sanitizeText strips angle brackets and control characters', () => {
  assert.equal(sanitizeText('  <script>alert(1)</script>Hello\nWorld  '), 'scriptalert(1)/scriptHello World');
});

test('validateEnquiry rejects empty required fields', () => {
  const result = validateEnquiry(
    {
      name: '',
      email: 'invalid-email',
      phone: '123',
      occasion: 'bulk-order',
      quantity: '',
      preferredDate: '',
      cityOrLocation: '',
      message: 'hi',
    },
    { requireBulkFields: true }
  );

  assert.equal(result.valid, false);
  assert.ok(result.errors.name);
  assert.ok(result.errors.email);
  assert.ok(result.errors.phone);
  assert.ok(result.errors.quantity);
  assert.ok(result.errors.preferredDate);
  assert.ok(result.errors.message);
});

test('validateEnquiry accepts valid bulk order enquiry and formats Instagram DM brief', () => {
  const result = validateEnquiry(
    {
      name: 'Rhea Kapoor',
      email: 'rhea@example.com',
      phone: '+91 98200 12345',
      occasion: 'corporate-gifting',
      quantity: '45 tubs',
      preferredDate: '2027-01-15',
      cityOrLocation: 'Bandra, Mumbai',
      message: 'Enquiring about corporate gifting boxes for a team celebration.',
      selectedProduct: 'Kinder Bueno Brownie',
    },
    { requireBulkFields: true }
  );

  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});

  const brief = formatInstagramDmBrief(result.sanitized);
  assert.match(brief, /Rhea Kapoor/);
  assert.match(brief, /Corporate Gifting/);
  assert.match(brief, /Kinder Bueno Brownie/);
  assert.match(brief, /45 tubs/);
  assert.match(brief, /Bandra, Mumbai/);
});
