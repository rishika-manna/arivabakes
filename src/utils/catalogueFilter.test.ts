import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOGUE_ITEMS } from '../data/catalogue';
import { filterCatalogueItems, findProductBySlug } from './catalogueFilter';

test('filterCatalogueItems filters by format and search text', () => {
  const all = filterCatalogueItems(CATALOGUE_ITEMS, 'all', '');
  assert.equal(all.length, CATALOGUE_ITEMS.length);

  const tins = filterCatalogueItems(CATALOGUE_ITEMS, 'dessert-tins', '');
  assert.ok(tins.length >= 3);
  assert.ok(tins.every((item) => item.format === 'dessert-tins'));

  const ferrero = filterCatalogueItems(CATALOGUE_ITEMS, 'all', 'ferrero');
  assert.ok(ferrero.some((item) => item.slug === 'ferrero-rocher-cream-cake'));
});

test('findProductBySlug returns matching product or null', () => {
  const match = findProductBySlug(CATALOGUE_ITEMS, 'ultra-x-kinder-bueno');
  assert.equal(match?.name, 'Ultra x Kinder Bueno');
  assert.equal(findProductBySlug(CATALOGUE_ITEMS, 'does-not-exist'), null);
});
