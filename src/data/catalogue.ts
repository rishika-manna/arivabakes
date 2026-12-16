export type DessertFormat = 'all' | 'brownie-tubs' | 'dessert-tins' | 'cream-cakes' | 'gifting';

export interface ProductItem {
  id: string;
  slug: string;
  name: string;
  isPlaceholderName: boolean;
  format: Exclude<DessertFormat, 'all'>;
  formatLabel: string;
  image: string;
  secondaryImage?: string;
  imageAlt: string;
  shortDescription: string;
  visualNotes: string;
  packagingNote: string;
  /** Optional owner-editable pricing field. Leave null until verified by Ariva Bakes. */
  price: string | null;
  /** Optional owner-editable availability note. Leave null until verified by Ariva Bakes. */
  availability: string | null;
  /** Optional owner-editable portion/size note. Leave null until verified by Ariva Bakes. */
  portionNote: string | null;
  featured: boolean;
}

/**
 * Editable Dessert Catalogue
 * Business owners can update product names, prices, availability, and image paths here.
 * Names marked with `isPlaceholderName: true` represent descriptive working titles for visual items
 * whose official menu title has not yet been confirmed.
 */
export const CATALOGUE_ITEMS: ProductItem[] = [
  {
    id: 'kinder-bueno-brownie',
    slug: 'kinder-bueno-brownie',
    name: 'Kinder Bueno Brownie',
    isPlaceholderName: false,
    format: 'brownie-tubs',
    formatLabel: 'Round Brownie Tub',
    image: '/assets/products/kinder-bueno-brownie-tub.webp',
    imageAlt: 'Kinder Bueno Brownie in a round kraft tub with swirled cream and crispy chocolate-coated wafer bites',
    shortDescription:
      'A round kraft tub finished with marbled cream-and-chocolate swirls and topped with crisp chocolate-coated wafer bites.',
    visualNotes: 'Marbled white and milk chocolate cream surface crowned with textured chocolate-wafer pieces.',
    packagingNote: 'Served in Ariva Bakes round kraft tub packaging.',
    price: null,
    availability: null,
    portionNote: null,
    featured: true,
  },
  {
    id: 'ultra-x-kinder-bueno',
    slug: 'ultra-x-kinder-bueno',
    name: 'Ultra x Kinder Bueno',
    isPlaceholderName: false,
    format: 'dessert-tins',
    formatLabel: 'Signature Dessert Tin',
    image: '/assets/products/ultra-kinder-bueno-tin.webp',
    imageAlt: 'Ultra x Kinder Bueno round pink tin combining chocolate chunks with marbled cream and wafer bites',
    shortDescription:
      'A dual-finish keepsake tin pairing glossy chocolate chunks and crisp spheres on one side with swirled cream and Kinder-style pieces on the other.',
    visualNotes: 'Half rich chocolate chunk finish, half creamy hazelnut-chocolate swirl.',
    packagingNote: 'Presented in a round pink keepsake dessert tin.',
    price: null,
    availability: null,
    portionNote: null,
    featured: true,
  },
  {
    id: 'kinder-bueno-tin',
    slug: 'kinder-bueno-tin',
    name: 'Kinder Bueno Tin',
    isPlaceholderName: false,
    format: 'dessert-tins',
    formatLabel: 'Signature Dessert Tin',
    image: '/assets/products/kinder-bueno-tin-closeup.webp',
    secondaryImage: '/assets/products/kinder-bueno-drizzle-tin.webp',
    imageAlt: 'Kinder Bueno Tin with velvety white and milk chocolate swirl topped with chocolate wafer pieces',
    shortDescription:
      'Creamy marbled ganache finished with generous chocolate-wafer bites inside a keepsake round tin.',
    visualNotes: 'Velvety white-to-caramel swirl surface with crisp wafer-coated centres.',
    packagingNote: 'Presented in a mint-toned round dessert tin.',
    price: null,
    availability: null,
    portionNote: null,
    featured: true,
  },
  {
    id: 'ferrero-rocher-cream-cake',
    slug: 'ferrero-rocher-cream-cake',
    name: 'Ferrero Rocher Cream Cake',
    isPlaceholderName: false,
    format: 'cream-cakes',
    formatLabel: 'Cream Cake Container',
    image: '/assets/products/ferrero-rocher-cream-cake.webp',
    imageAlt: 'Ferrero Rocher Cream Cake in a clear container with feathered chocolate ganache lines and hazelnut praline',
    shortDescription:
      'Silky chocolate-hazelnut cream layered in a clear dessert container with feathered ganache lines and a hazelnut-wafer crown.',
    visualNotes: 'Smooth whipped chocolate cream with piped dark chocolate feathering.',
    packagingNote: 'Served in a clear dessert container.',
    price: null,
    availability: null,
    portionNote: null,
    featured: true,
  },
  {
    id: 'crunchy-nutella-brownie-tub',
    slug: 'crunchy-nutella-brownie-tub',
    name: 'Crunchy Nutella Brownie Tub',
    isPlaceholderName: false,
    format: 'brownie-tubs',
    formatLabel: 'Round Brownie Tub',
    image: '/assets/products/crunchy-nutella-hearts-tub.webp',
    imageAlt: 'Crunchy Nutella Brownie Tub topped with crisp chocolate flakes, drizzle, and twin white chocolate hearts',
    shortDescription:
      'Deep chocolate brownie base blanketed in crisp cocoa wafer flakes, chocolate drizzle, and twin white chocolate hearts.',
    visualNotes: 'Abundant flaky chocolate crunch paired with delicate white chocolate heart accents.',
    packagingNote: 'Served in a round kraft brownie tub.',
    price: null,
    availability: null,
    portionNote: null,
    featured: true,
  },
  {
    id: 'chocolate-heart-dessert-tub',
    slug: 'chocolate-heart-dessert-tub',
    name: 'Chocolate Heart Dessert Tub',
    isPlaceholderName: true,
    format: 'cream-cakes',
    formatLabel: 'Square Dessert Tub',
    image: '/assets/products/chocolate-heart-spoon.webp',
    secondaryImage: '/assets/products/chocolate-heart-square-tub.webp',
    imageAlt: 'Clear square chocolate dessert tub with dark brownie, pale cream layer, glossy chocolate glaze, and a white chocolate heart',
    shortDescription:
      'Clear square dessert container revealing distinct brownie, pale cream, and glossy chocolate layers finished with a white chocolate heart.',
    visualNotes: 'Visible three-layer cross-section with a spoonable glossy chocolate topping.',
    packagingNote: 'Served in a clear square dessert tub.',
    price: null,
    availability: null,
    portionNote: null,
    featured: true,
  },
  {
    id: 'hazelnut-halves-tin',
    slug: 'hazelnut-halves-tin',
    name: 'Roasted Hazelnut Chocolate Tin',
    isPlaceholderName: true,
    format: 'dessert-tins',
    formatLabel: 'Keepsake Tin',
    image: '/assets/products/ferrero-red-tin.webp',
    secondaryImage: '/assets/products/ferrero-tin-overhead.webp',
    imageAlt: 'Red keepsake tin packed with halved chocolate-hazelnut pralines set in glossy melted chocolate',
    shortDescription:
      'Keepsake tin generously layered with glossy milk chocolate and halved roasted-hazelnut wafer pralines.',
    visualNotes: 'Whole hazelnut centres nestled across rich melted chocolate.',
    packagingNote: 'Presented in a round red or gold-rimmed keepsake tin.',
    price: null,
    availability: null,
    portionNote: null,
    featured: false,
  },
  {
    id: 'signature-branded-chunks-tub',
    slug: 'signature-branded-chunks-tub',
    name: 'Signature Chunks & Hazelnut Tub',
    isPlaceholderName: true,
    format: 'gifting',
    formatLabel: 'Branded Gift Tub',
    image: '/assets/products/ariva-sticker-chunks-tub.webp',
    secondaryImage: '/assets/products/ariva-branded-tub.webp',
    imageAlt: 'Clear-lidded brownie tub sealed with the blush Ariva Bakes circular sticker over chocolate chunks',
    shortDescription:
      'Clear-lidded brownie tub sealed with the signature blush Ariva Bakes label, filled with chocolate chunks and roasted hazelnut pieces.',
    visualNotes: 'Finished with the signature Ariva Bakes seal for gifting and personal orders.',
    packagingNote: 'Clear lid over round kraft tub with Ariva Bakes seal.',
    price: null,
    availability: null,
    portionNote: null,
    featured: false,
  },
  {
    id: 'crispy-wafer-hazelnut-tub',
    slug: 'crispy-wafer-hazelnut-tub',
    name: 'Crispy Wafer & Hazelnut Tub',
    isPlaceholderName: true,
    format: 'brownie-tubs',
    formatLabel: 'Round Brownie Tub',
    image: '/assets/products/wafer-crunch-tub.webp',
    secondaryImage: '/assets/products/hazelnut-gloss-tub.webp',
    imageAlt: 'Round kraft tub topped with golden crisp wafer shards, chocolate drizzle, and hazelnut confections',
    shortDescription:
      'Golden crisp biscuit-wafer shards drizzled with chocolate and paired with roasted hazelnut confections in a round kraft tub.',
    visualNotes: 'High-contrast golden wafer crunch against rich chocolate drizzle.',
    packagingNote: 'Served in a round kraft brownie tub.',
    price: null,
    availability: null,
    portionNote: null,
    featured: false,
  },
  {
    id: 'square-crumble-truffle-tub',
    slug: 'square-crumble-truffle-tub',
    name: 'Square Crunch & Cream Tub',
    isPlaceholderName: true,
    format: 'gifting',
    formatLabel: 'Square Dessert Tub',
    image: '/assets/products/crunchy-square-tub.webp',
    secondaryImage: '/assets/products/gift-note-tin.webp',
    imageAlt: 'Clear square tub layered with dark brownie, pale cream, crunchy chocolate crumble, and a round cocoa piece',
    shortDescription:
      'Layered square dessert tub combining dark brownie, cream, and crisp chocolate crumble topped with a cocoa-coated bite.',
    visualNotes: 'Textured chocolate crumble crown over distinct cream and brownie layers.',
    packagingNote: 'Clear square container; gift-note tins also available on enquiry.',
    price: null,
    availability: null,
    portionNote: null,
    featured: false,
  },
];

export const FORMAT_FILTERS: { id: DessertFormat; label: string }[] = [
  { id: 'all', label: 'All Desserts' },
  { id: 'brownie-tubs', label: 'Brownie Tubs' },
  { id: 'dessert-tins', label: 'Dessert Tins' },
  { id: 'cream-cakes', label: 'Cream Cakes & Square Tubs' },
  { id: 'gifting', label: 'Gifting Editions' },
];
