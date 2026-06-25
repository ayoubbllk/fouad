export interface Kit {
  id: string;
  name: string;
  badge: string;
  price: number;
  items: string[];
  image: string;
}

export interface KitAdmin {
  id: string;
  nameFr: string;
  nameAr: string | null;
  badgeFr: string;
  badgeAr: string | null;
  price: number;
  items: string[];
  image: string;
  createdAt: string;
  updatedAt: string;
}
