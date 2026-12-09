export interface ProductImage {
  src: string;
  alt: string;
}
export interface Product {
  hindi?: string;
  /** Publish supplier-verified food facts; demo records must remain visibly marked. */
  food?: {
    sample: boolean;
    ingredients: string[];
    allergens: string;
    netWeight: string;
    shelfLife: string;
    storage: string;
    servingSuggestion: string;
    dietaryLabels: string[];
    nutrition: { basis: string; values: Record<string, string> };
  };
  id: string;
  slug: string;
  name: string;
  category: string;
  shortDescription: string;
  description: string;
  images: ProductImage[];
  features: string[];
  specifications: Record<string, string>;
  price?: number;
  currency?: string;
  variants?: string[];
  inStock?: boolean;
  featured?: boolean;
  tags: string[];
  seo?: { title: string; description: string };
}
