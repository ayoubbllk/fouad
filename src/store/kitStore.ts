import { create } from "zustand";

export interface KitStateItem {
  id: string;
  name: string;
  price: number;
  image: string;
  shortDescription: string;
  added: boolean;
  isCurrentProduct?: boolean;
}

interface KitStore {
  productId: string | null;
  kitItems: KitStateItem[];
  initKit: (
    productId: string,
    currentProduct: Omit<KitStateItem, "added" | "isCurrentProduct">,
    compatibleItems: Omit<KitStateItem, "added" | "isCurrentProduct">[]
  ) => void;
  toggleKitItem: (id: string) => void;
  addKitItem: (id: string) => void;
  removeKitItem: (id: string) => void;
  getAddedCount: () => number;
  resetKit: () => void;
}

export const useKitStore = create<KitStore>((set, get) => ({
  productId: null,
  kitItems: [],

  initKit: (productId, currentProduct, compatibleItems) => {
    set({
      productId,
      kitItems: [
        { ...currentProduct, added: true, isCurrentProduct: true },
        ...compatibleItems.map((item) => ({ ...item, added: false })),
      ],
    });
  },

  toggleKitItem: (id) => {
    const item = get().kitItems.find((i) => i.id === id);
    if (!item || item.isCurrentProduct) return;
    if (item.added) {
      get().removeKitItem(id);
    }
  },

  addKitItem: (id) => {
    set((state) => ({
      kitItems: state.kitItems.map((item) =>
        item.id === id ? { ...item, added: true } : item
      ),
    }));
  },

  removeKitItem: (id) => {
    set((state) => ({
      kitItems: state.kitItems.map((item) =>
        item.id === id ? { ...item, added: false } : item
      ),
    }));
  },

  getAddedCount: () => {
    return get().kitItems.filter((i) => i.added).length;
  },

  resetKit: () => set({ productId: null, kitItems: [] }),
}));
