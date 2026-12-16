export const BRAND = {
  name: 'Ariva Bakes',
  shortName: 'Ariva',
  wordmarkTop: 'Ariva',
  wordmarkBottom: 'Bakes',
  founders: ['Vruti', 'Monika'] as const,
  founderHandle: '@vrutipatel__10',
  dietaryIdentity: '100% Eggless Bakery',
  city: 'Mumbai, India',
  deliveryStatement: 'Delivery across India',
  instagramHandle: '@arivabakes',
  instagramUrl: 'https://www.instagram.com/arivabakes/',
  logoPath: '/assets/aistudio/image_32bea7a7.png',
  services: [
    {
      id: 'regular-orders',
      title: 'Regular Orders',
      summary: 'Individual dessert tubs and keepsake tins prepared to order via Instagram DM.',
    },
    {
      id: 'gifting-boxes',
      title: 'Gifting Boxes',
      summary: 'Thoughtful dessert gifting enquiries for birthdays, milestones, and personal gestures.',
    },
    {
      id: 'corporate-gifting',
      title: 'Corporate Gifting',
      summary: 'Enquiries welcome for client appreciation, team celebrations, and festive hampers.',
    },
    {
      id: 'party-favours',
      title: 'Party Favours',
      summary: 'Curated dessert tubs and tins for intimate gatherings, pre-wedding events, and celebrations.',
    },
    {
      id: 'bulk-orders',
      title: 'Bulk Orders',
      summary: 'Dedicated group and event quantities coordinated directly with Vruti and Monika.',
    },
  ] as const,
} as const;

export const ROUTE_META: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Ariva Bakes — A Little World of Chocolate | 100% Eggless Bakery in Mumbai',
    description:
      'Enter the 100% eggless dessert universe of Ariva Bakes in Mumbai, founded by Vruti and Monika. Experience chocolate brownie tubs, dessert tins, gifting boxes, and bulk orders across India.',
  },
  '/our-story': {
    title: 'Our Story — Ariva Bakes | Vruti & Monika',
    description:
      'Discover Ariva Bakes, a 100% eggless bakery in Mumbai founded by Vruti and Monika, crafting chocolate brownie tubs and keepsake dessert tins.',
  },
  '/menu': {
    title: 'The Menu — Ariva Bakes | 100% Eggless Desserts',
    description:
      'Explore the Ariva Bakes dimensional dessert catalogue featuring Kinder Bueno Brownie, Ultra x Kinder Bueno, Ferrero Rocher Cream Cake, and Crunchy Nutella Brownie Tub.',
  },
  '/gifting': {
    title: 'Gifting — Ariva Bakes | Gifting Boxes, Corporate Gifting & Party Favours',
    description:
      'Discover gifting boxes, corporate gifting, and party favours from Ariva Bakes in Mumbai, with enquiries coordinated directly via Instagram DM.',
  },
  '/bulk-orders': {
    title: 'Bulk Orders — Ariva Bakes | Celebrations & Events',
    description:
      'Enquire about bulk orders, celebrations, corporate gifting, and group orders from Ariva Bakes via Instagram DM.',
  },
  '/delivery': {
    title: 'Delivery Information — Ariva Bakes | Mumbai & Across India',
    description:
      'Ariva Bakes is based in Mumbai, India, with delivery available across India. Confirm location availability via Instagram DM.',
  },
  '/contact': {
    title: 'Contact & Orders — Ariva Bakes | Order via Instagram DM',
    description:
      'Place regular orders or submit gifting, party favour, and bulk-order enquiries with Ariva Bakes on Instagram.',
  },
};
