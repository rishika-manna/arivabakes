import { DessertFormat, ProductItem } from '../data/catalogue';

export function filterCatalogueItems(
  items: ProductItem[],
  format: DessertFormat,
  query: string
): ProductItem[] {
  const normalizedQuery = query.trim().toLowerCase();

  return items.filter((item) => {
    const matchesFormat = format === 'all' || item.format === format;
    if (!matchesFormat) return false;
    if (!normalizedQuery) return true;

    return (
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.formatLabel.toLowerCase().includes(normalizedQuery) ||
      item.shortDescription.toLowerCase().includes(normalizedQuery) ||
      item.visualNotes.toLowerCase().includes(normalizedQuery)
    );
  });
}

export function findProductBySlug(items: ProductItem[], slug: string | null): ProductItem | null {
  if (!slug) return null;
  return items.find((item) => item.slug === slug) ?? null;
}
