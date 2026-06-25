import type { Locale } from "@/i18n/config";

type PageKey =
  | "home"
  | "products"
  | "categories"
  | "about"
  | "contact"
  | "services"
  | "blog"
  | "cart"
  | "account";

const copy: Record<Locale, Record<PageKey, { title: string; description: string }>> = {
  fr: {
    home: {
      title: "Hi Tech & Accessories — Serrures, Digicodes & RFID | Commander en ligne",
      description:
        "Achetez serrures électriques, digicodes IP65, lecteurs RFID 125 kHz / 13,56 MHz et alimentations. Stock disponible, devis gratuit, livraison rapide. Commandez en 2 clics.",
    },
    products: {
      title: "Catalogue Contrôle d'Accès — Acheter en Ligne | Hi Tech",
      description:
        "Parcourez notre catalogue complet : serrures, digicodes, lecteurs RFID, alimentations et accessoires. Prix TTC, stock en temps réel, commande directe.",
    },
    categories: {
      title: "Catégories Produits — Serrures, Digicodes, Lecteurs RFID | Hi Tech",
      description:
        "Trouvez rapidement le bon équipement par catégorie : serrures électriques, digicodes, lecteurs 125 kHz / MIFARE, alimentations et accessoires.",
    },
    about: {
      title: "À Propos — Expert Contrôle d'Accès depuis 2010 | Hi Tech",
      description:
        "Spécialiste contrôle d'accès et haute sécurité. Showroom technique, 500+ installateurs partenaires, support expert pour vos projets.",
    },
    contact: {
      title: "Contact & Devis Gratuit — Support Expert | Hi Tech",
      description:
        "Demandez un devis personnalisé ou contactez nos experts contrôle d'accès. Réponse rapide, conseils techniques, accompagnement installation.",
    },
    services: {
      title: "Services Pro — Installation & Maintenance Contrôle d'Accès | Hi Tech",
      description:
        "Installation, configuration, maintenance et formation pour vos systèmes de contrôle d'accès. Devis sur mesure pour professionnels et particuliers.",
    },
    blog: {
      title: "Blog & Guides Techniques RFID, Digicodes, Serrures | Hi Tech",
      description:
        "Guides pratiques, comparatifs RFID 125 kHz vs MIFARE, conseils d'installation et actualités contrôle d'accès par nos experts.",
    },
    cart: {
      title: "Mon Panier | Hi Tech & Accessories",
      description: "Finalisez votre commande de produits contrôle d'accès.",
    },
    account: {
      title: "Mon Compte | Hi Tech & Accessories",
      description: "Gérez votre compte client Hi Tech & Accessories.",
    },
  },
  ar: {
    home: {
      title: "هاي تك وإكسسوارات — أقفال، لوحات أرقام وRFID | اطلب أونلاين",
      description:
        "تسوق الأقفال الكهربائية، لوحات الأرقام IP65، قارئات RFID 125 كيلوهرتز / 13.56 ميجاهرتز ومصادر الطاقة. مخزون متوفر، عرض سعر مجاني، توصيل سريع.",
    },
    products: {
      title: "كتالوج التحكم بالدخول — شراء أونلاين | هاي تك",
      description:
        "تصفح كتالوجنا الكامل: أقفال، لوحات أرقام، قارئات RFID، مصادر طاقة وملحقات. أسعار شاملة، مخزون فوري، طلب مباشر.",
    },
    categories: {
      title: "فئات المنتجات — أقفال، لوحات أرقام، قارئات RFID | هاي تك",
      description:
        "اعثر بسرعة على المعدات المناسبة حسب الفئة: أقفال كهربائية، لوحات أرقام، قارئات 125 كيلوهرتز / MIFARE، مصادر طاقة وملحقات.",
    },
    about: {
      title: "من نحن — خبراء التحكم بالدخول منذ 2010 | هاي تك",
      description:
        "متخصصون في التحكم بالدخول والأمن العالي. صالة عرض تقنية، +500 شريك تركيب، دعم خبير لمشاريعكم.",
    },
    contact: {
      title: "اتصل بنا وعرض سعر مجاني — دعم خبير | هاي تك",
      description:
        "اطلب عرض سعر مخصص أو تواصل مع خبرائنا. رد سريع، نصائح تقنية، مرافقة في التركيب.",
    },
    services: {
      title: "خدمات احترافية — تركيب وصيانة التحكم بالدخول | هاي تك",
      description:
        "تركيب، إعداد، صيانة وتدريب لأنظمة التحكم بالدخول. عروض أسعار مخصصة للمحترفين والأفراد.",
    },
    blog: {
      title: "مدونة وأدلة تقنية RFID ولوحات الأرقام | هاي تك",
      description:
        "أدلة عملية، مقارنات RFID 125 كيلوهرتز مقابل MIFARE، نصائح التركيب وأخبار التحكم بالدخول من خبرائنا.",
    },
    cart: {
      title: "سلة التسوق | هاي تك وإكسسوارات",
      description: "أكمل طلب منتجات التحكم بالدخول.",
    },
    account: {
      title: "حسابي | هاي تك وإكسسوارات",
      description: "إدارة حسابك في هاي تك وإكسسوارات.",
    },
  },
};

export function getPageSeo(locale: Locale, page: PageKey) {
  return copy[locale][page];
}

export function buildProductTitle(
  name: string,
  priceLabel: string,
  locale: Locale
): string {
  if (locale === "ar") {
    return `${name} — ${priceLabel} | اطلب الآن | هاي تك`;
  }
  return `${name} — ${priceLabel} | Commander | Hi Tech`;
}

export function buildProductDescription(
  description: string,
  locale: Locale,
  inStock: boolean
): string {
  const stock =
    locale === "ar"
      ? inStock
        ? "متوفر في المخزون."
        : "اطلب مسبقاً."
      : inStock
        ? "En stock."
        : "Précommande disponible.";

  const cta =
    locale === "ar"
      ? "اطلب أونلاين مع توصيل سريع ودعم فني متخصص."
      : "Commandez en ligne, livraison rapide et support technique expert.";

  const trimmed = description.length > 130 ? `${description.slice(0, 130)}…` : description;
  return `${trimmed} ${stock} ${cta}`;
}
