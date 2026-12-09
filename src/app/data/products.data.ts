import { Product } from './product.model';
/** Catalogue transcribed from the supplied design. Prices and batch details are confirmed on enquiry. */
export const products: Product[] = [
  {
    id: 'makhana',
    slug: 'makhana',
    name: 'Makhana',
    hindi: 'मखाना',
    category: 'makhana',
    shortDescription:
      'Puffed fox nuts, light and crunchy. A favourite for fasting days, evening snacks and kheer.',
    description:
      'Puffed fox nuts, light and crunchy. A favourite for fasting days, evening snacks and kheer.',
    images: [
      {
        src: '/assets/images/makhana.webp',
        alt: 'Makhana',
      },
    ],
    features: [],
    specifications: {
      'How to use': 'Roast on low flame with ghee and salt, or simmer in milk for kheer.',
      'How to store': 'Keep in a cool, dry place. Follow the storage instructions on the pack.',
      'Product details':
        'Ask us for the current grade, source, ingredients, allergens and best-before date before ordering.',
    },
    variants: ['250 g', '500 g', '1 kg', 'Bulk'],
    featured: true,
    tags: ['मखाना', 'Makhana', 'makhana'],
  },
  {
    id: 'coconut-oil',
    slug: 'coconut-oil',
    name: 'Coconut Oil',
    hindi: 'नारियल तेल',
    category: 'coconut',
    shortDescription:
      'Coconut oil for everyday use. Ask us about the available grade and pack sizes.',
    description: 'Coconut oil for everyday use. Ask us about the available grade and pack sizes.',
    images: [
      {
        src: '/assets/images/coconut-oil.webp',
        alt: 'Coconut Oil',
      },
    ],
    features: [],
    specifications: {
      'How to use':
        'Follow the product label for intended use. Confirm food grade before using for cooking.',
      'How to store': 'Keep in a cool, dry place. Follow the storage instructions on the pack.',
      'Product details':
        'Ask us for the current grade, source, ingredients, allergens and best-before date before ordering.',
    },
    variants: ['250 ml', '500 ml', '1 litre', 'Bulk'],
    featured: true,
    tags: ['नारियल तेल', 'Coconut Oil', 'coconut'],
  },
  {
    id: 'coconut-powder',
    slug: 'coconut-powder',
    name: 'Coconut Powder',
    hindi: 'नारियल पाउडर',
    category: 'coconut',
    shortDescription: 'Fine desiccated coconut for sweets, laddoo, chutney and baking.',
    description: 'Fine desiccated coconut for sweets, laddoo, chutney and baking.',
    images: [
      {
        src: '/assets/images/coconut-powder.webp',
        alt: 'Coconut Powder',
      },
    ],
    features: [],
    specifications: {
      'How to use': 'Add to sweets, laddoo, chutney or your favourite baking recipes.',
      'How to store': 'Keep in a cool, dry place. Follow the storage instructions on the pack.',
      'Product details':
        'Ask us for the current grade, source, ingredients, allergens and best-before date before ordering.',
    },
    variants: ['250 g', '500 g', '1 kg', 'Bulk'],
    featured: true,
    tags: ['नारियल पाउडर', 'Coconut Powder', 'coconut'],
  },
  {
    id: 'khopra',
    slug: 'khopra',
    name: 'Khopra',
    hindi: 'खोपरा',
    category: 'coconut',
    shortDescription: 'Whole dried coconut for cooking, sweets and puja.',
    description: 'Whole dried coconut for cooking, sweets and puja.',
    images: [
      {
        src: '/assets/images/khopra.webp',
        alt: 'Khopra',
      },
    ],
    features: [],
    specifications: {
      'How to use': 'Grate or slice for cooking, traditional sweets and chutneys.',
      'How to store': 'Keep in a cool, dry place. Follow the storage instructions on the pack.',
      'Product details':
        'Ask us for the current grade, source, ingredients, allergens and best-before date before ordering.',
    },
    variants: ['250 g', '500 g', '1 kg', 'Bulk'],
    featured: true,
    tags: ['खोपरा', 'Khopra', 'coconut'],
  },
];
