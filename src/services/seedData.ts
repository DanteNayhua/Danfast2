import type { MenuItem } from '../types/domain';

const NOW = '2026-12-14T12:00:00.000Z';

export const SEED_MENU_ITEMS: MenuItem[] = [
  {
    id: 'combo-danfast-pro',
    name: 'Combo Danfast Doble',
    description: 'Doble carne smash, queso cheddar fundido, tocino crocante, papas medianas y bebida 400 ml.',
    price: 11.9,
    category: 'combos',
    imageUrl:
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="%23FFE4E6"/><circle cx="160" cy="100" r="64" fill="%23E11D48"/><rect x="106" y="88" width="108" height="24" rx="12" fill="%23F59E0B"/><text x="160" y="105" font-family="sans-serif" font-size="16" font-weight="bold" fill="%2318181B" text-anchor="middle">COMBO PRO</text></svg>',
    available: true,
    featured: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'burger-turbo-smash',
    name: 'Turbo Smash Burger',
    description: 'Pan brioche tostado, carne smash sellada a la plancha, salsa Danfast y pepinillos.',
    price: 7.5,
    category: 'burgers',
    imageUrl:
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="%23FEF3C7"/><circle cx="160" cy="100" r="60" fill="%23F59E0B"/><text x="160" y="106" font-family="sans-serif" font-size="16" font-weight="bold" fill="%2318181B" text-anchor="middle">SMASH</text></svg>',
    available: true,
    featured: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'burger-crispy-bbq',
    name: 'Crispy BBQ Melt',
    description: 'Carne a la parrilla, aros de cebolla crujientes, queso monterrey y salsa BBQ ahumada.',
    price: 8.9,
    category: 'burgers',
    imageUrl:
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="%23FEE2E2"/><circle cx="160" cy="100" r="60" fill="%23BE123C"/><text x="160" y="106" font-family="sans-serif" font-size="16" font-weight="bold" fill="%23FFFBF7" text-anchor="middle">BBQ MELT</text></svg>',
    available: true,
    featured: false,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'pollo-tenders-6',
    name: 'Crispy Tenders x6',
    description: 'Seis tiras de pechuga extra crujientes acompañadas de salsa honey mustard o ranch.',
    price: 7.2,
    category: 'pollo',
    imageUrl:
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="%23FFEDD5"/><circle cx="160" cy="100" r="60" fill="%23D97706"/><text x="160" y="106" font-family="sans-serif" font-size="15" font-weight="bold" fill="%23FFFBF7" text-anchor="middle">TENDERS x6</text></svg>',
    available: true,
    featured: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'snacks-papas-cheddar',
    name: 'Papas Danfast Cheddar',
    description: 'Papas rústicas crujientes bañadas en salsa de queso cheddar tibio y cebollín.',
    price: 4.5,
    category: 'snacks',
    imageUrl:
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="%23FEF9C3"/><circle cx="160" cy="100" r="56" fill="%23F59E0B"/><text x="160" y="106" font-family="sans-serif" font-size="15" font-weight="bold" fill="%2318181B" text-anchor="middle">PAPAS</text></svg>',
    available: true,
    featured: false,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'bebida-limonada-berry',
    name: 'Limonada Berry Fría',
    description: 'Refrescante limonada natural con frutos rojos y hielo frappé (450 ml).',
    price: 3.2,
    category: 'bebidas',
    imageUrl:
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="%23FCE7F3"/><circle cx="160" cy="100" r="56" fill="%23E11D48"/><text x="160" y="106" font-family="sans-serif" font-size="15" font-weight="bold" fill="%23FFFBF7" text-anchor="middle">LIMONADA</text></svg>',
    available: true,
    featured: false,
    createdAt: NOW,
    updatedAt: NOW,
  },
];
