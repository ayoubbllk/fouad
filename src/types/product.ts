export type ProductCategory = string;
export type RfidFrequency = "125kHz" | "13.56MHz";

export interface ProductSpecs {
  voltage?: string;
  power?: string;
  ipRating?: string;
  dimensions?: string;
  weight?: string;
  material?: string;
  frequency?: string;
  capacity?: string;
  certification?: string;
}

export interface KitItem {
  id: string;
  name: string;
  price: number;
  image: string;
  shortDescription: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  category: ProductCategory;
  frequency?: RfidFrequency;
  hasRfidSelector?: boolean;
  images: string[];
  stock: boolean;
  description: string;
  specs: ProductSpecs;
  compatibility: string[];
  kitCompatible: KitItem[];
  isNew?: boolean;
  videos?: string[];
  tutorialYoutubeUrl?: string;
}
