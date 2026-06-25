export const HOME_MEDIA = {
  carousel: [
    "/uploads/products/serrure-digilock-x5-1.jpg",
    "/uploads/products/robisan-crypto-1.jpg",
    "/uploads/products/digicode-zkteco-noir-1.jpg",
    "/uploads/products/electroaimant-robisan-ve320-1.jpg",
  ],
  categories: {
    badges: "/uploads/products/portecles-rfid-125khz-1.jpg",
    digicodes: "/uploads/products/digicode-zkteco-argent-1.jpg",
    locks: "/uploads/products/serrure-robisan-558-ms-1.jpg",
    access: "/uploads/products/lecteur-rfid-circulaire-1.jpg",
    power: "/uploads/products/alim-mactech-hwp-lck5-1.jpg",
    controls: "/uploads/products/module-rfid-an505-1.jpg",
  },
  whyUs: {
    background: "/uploads/products/electroaimant-zkteco-1.jpg",
    compat: "/uploads/why-us/compat.png",
    robust: "/uploads/why-us/robust.png",
    support: "/uploads/why-us/support.png",
  },
} as const;

export type HomeCategoryId = keyof typeof HOME_MEDIA.categories;
export type HomeWhyUsId = keyof Omit<typeof HOME_MEDIA.whyUs, "background">;
