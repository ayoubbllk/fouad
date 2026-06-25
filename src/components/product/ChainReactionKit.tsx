"use client";

import { useLocale, useT } from "@/context/LocaleContext";
import BottomSheet from "@/components/ui/BottomSheet";
import Button from "@/components/ui/Button";
import { t } from "@/i18n/get-dictionary";
import { localizeHref } from "@/i18n/paths";
import { vibrate } from "@/lib/haptics";
import { cn, formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cartStore";
import { useKitStore } from "@/store/kitStore";
import { useToastStore } from "@/store/toastStore";
import { Product } from "@/types/product";
import { motion } from "framer-motion";
import { Check, Package } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

interface ChainReactionKitProps {
  product: Product;
}

function KitBubble({
  item,
  onTap,
}: {
  item: {
    id: string;
    name: string;
    image: string;
    added: boolean;
    isCurrentProduct?: boolean;
  };
  onTap: () => void;
}) {
  return (
    <button
      onClick={onTap}
      className="flex flex-col items-center gap-1.5 shrink-0 snap-center btn-press"
    >
      <div className={item.added ? "story-ring-complete" : "story-ring"}>
        <div className="relative w-[68px] h-[68px] md:w-[80px] md:h-[80px] rounded-full overflow-hidden bg-card">
          <Image
            src={item.image}
            alt={item.name}
            fill
            className="object-cover"
            sizes="80px"
          />
          {item.added && (
            <div className="absolute inset-0 bg-success/30 flex items-center justify-center">
              <Check className="w-6 h-6 text-success" />
            </div>
          )}
        </div>
      </div>
      <span className="text-[8px] md:text-[10px] font-sans text-muted text-center max-w-[80px] leading-tight line-clamp-2">
        {item.name}
      </span>
    </button>
  );
}

export default function ChainReactionKit({ product }: ChainReactionKitProps) {
  const dict = useT();
  const { locale } = useLocale();
  const { kitItems, initKit, addKitItem, removeKitItem, toggleKitItem } =
    useKitStore();
  const addItem = useCartStore((s) => s.addItem);
  const addToast = useToastStore((s) => s.addToast);
  const [selectedItem, setSelectedItem] = useState<
    (typeof kitItems)[0] | null
  >(null);
  const [showKitSummary, setShowKitSummary] = useState(false);

  useEffect(() => {
    initKit(
      product.id,
      {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.images[0],
        shortDescription: product.description.slice(0, 80) + "...",
      },
      product.kitCompatible
    );
    return () => useKitStore.getState().resetKit();
  }, [product, initKit]);

  const handleBubbleTap = (item: (typeof kitItems)[0]) => {
    if (item.isCurrentProduct) return;
    if (item.added) {
      removeKitItem(item.id);
      addToast(t(dict.kit.removedFromKit, { name: item.name }), "info");
      return;
    }
    setSelectedItem(item);
  };

  const handleAddToKit = () => {
    if (!selectedItem) return;
    addKitItem(selectedItem.id);
    addItem({
      id: selectedItem.id,
      name: selectedItem.name,
      price: selectedItem.price,
      image: selectedItem.image,
      fromKit: true,
    });
    vibrate();
    addToast(t(dict.kit.addedToKit, { name: selectedItem.name }));
    setSelectedItem(null);
  };

  const addedItems = kitItems.filter((i) => i.added);
  const totalKitPrice = addedItems.reduce((sum, i) => sum + i.price, 0);
  const isKitComplete = kitItems.every((i) => i.added);

  return (
    <section className="px-4 py-6 border-b border-line md:px-0 md:py-0 md:border-0">
      <div className="md:hidden">
        <h2 className="font-display font-semibold text-ink text-lg mb-1">
          {dict.kit.title}
        </h2>
        <p className="text-xs font-sans text-muted mb-5">{dict.kit.subtitle}</p>
      </div>

      {/* Mobile: Stories row */}
      <div className="md:hidden flex gap-4 overflow-x-auto snap-x-mandatory scrollbar-hide pb-2 -mx-1 px-1">
        {kitItems.map((item) => (
          <KitBubble
            key={item.id}
            item={item}
            onTap={() => handleBubbleTap(item)}
          />
        ))}
      </div>

      {/* Desktop: Timeline with glowing connectors */}
      <div className="hidden md:block bg-card border border-line rounded-2xl p-8 shadow-lift">
        <div className="flex items-center justify-between relative px-4">
          {/* Glowing connection line */}
          <div className="absolute top-10 left-[10%] right-[10%] h-0.5 bg-line" />
          <motion.div
            className="absolute top-10 left-[10%] h-0.5"
            initial={{ width: "0%" }}
            animate={{
              width: `${((addedItems.length - 1) / Math.max(kitItems.length - 1, 1)) * 80}%`,
              background: isKitComplete
                ? "linear-gradient(90deg, #00E676, #00A8FF)"
                : "linear-gradient(90deg, #00A8FF, #0066CC)",
            }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            style={{
              boxShadow: isKitComplete
                ? "0 0 12px rgba(0, 230, 118, 0.5)"
                : "0 0 12px rgba(0, 168, 255, 0.4)",
            }}
          />

          {kitItems.map((item, index) => (
            <div key={item.id} className="flex flex-col items-center z-10 flex-1">
              <button
                onClick={() => handleBubbleTap(item)}
                className="btn-press group"
              >
                <div
                  className={cn(
                    "rounded-full p-0.5 transition-all duration-300",
                    item.added
                      ? "bg-success shadow-glow-green"
                      : "bg-gradient-to-br from-accent to-accent-deep group-hover:shadow-lift"
                  )}
                >
                  <div className="relative w-20 h-20 rounded-full overflow-hidden bg-card border-2 border-paper">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                    {item.added && (
                      <div className="absolute inset-0 bg-success/25 flex items-center justify-center">
                        <Check className="w-7 h-7 text-success" />
                      </div>
                    )}
                  </div>
                </div>
              </button>
              <span className="text-[10px] font-sans text-muted text-center mt-2 max-w-[100px] leading-tight">
                {item.name}
              </span>
              <span className="text-[9px] font-display text-accent mt-1">
                {dict.common.step} {index + 1}
              </span>
            </div>
          ))}
        </div>

        {isKitComplete && (
          <motion.p
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center text-sm font-sans text-success mt-6 flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4" />
            {dict.kit.complete}
          </motion.p>
        )}
      </div>

      {addedItems.length > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-5"
        >
          <Button
            variant="outline"
            fullWidth
            onClick={() => setShowKitSummary(true)}
          >
            <Package className="w-4 h-4 mr-2" />
            {t(dict.kit.viewKit, { count: addedItems.length })}
          </Button>
        </motion.div>
      )}

      <BottomSheet
        isOpen={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        title={dict.kit.addToKit}
      >
        {selectedItem && (
          <div className="flex flex-col gap-4">
            <div className="relative w-full h-48 rounded-xl overflow-hidden bg-line">
              <Image
                src={selectedItem.image}
                alt={selectedItem.name}
                fill
                className="object-cover"
                sizes="100vw"
              />
            </div>
            <div>
              <h4 className="font-display font-bold text-ink text-lg">
                {selectedItem.name}
              </h4>
              <p className="font-display font-bold text-ink text-xl mt-1">
                {formatPrice(selectedItem.price, locale)}
              </p>
              <p className="text-sm font-sans text-muted mt-2">
                {selectedItem.shortDescription}
              </p>
            </div>
            <Button variant="green" fullWidth size="lg" onClick={handleAddToKit}>
              {dict.kit.addToKit}
            </Button>
          </div>
        )}
      </BottomSheet>

      <BottomSheet
        isOpen={showKitSummary}
        onClose={() => setShowKitSummary(false)}
        title={dict.kit.myKit}
      >
        <div className="flex flex-col gap-3">
          {addedItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-3 py-2 border-b border-line"
            >
              <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-cover"
                  sizes="48px"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-display font-semibold text-ink text-sm truncate">
                  {item.name}
                </p>
                <p className="text-accent text-sm font-sans">
                  {formatPrice(item.price, locale)}
                </p>
              </div>
              {!item.isCurrentProduct && (
                <button
                  onClick={() => toggleKitItem(item.id)}
                  className="text-xs text-muted btn-press min-w-[44px] min-h-[44px]"
                >
                  {dict.common.remove}
                </button>
              )}
            </div>
          ))}
          <div className="flex justify-between items-center pt-2">
            <span className="font-display font-semibold text-ink">
              {dict.kit.kitTotal}
            </span>
            <span className="font-display font-bold text-[24px] text-ink">
              {formatPrice(totalKitPrice, locale)}
            </span>
          </div>
          <Button
            variant="primary"
            fullWidth
            size="lg"
            onClick={() => {
              setShowKitSummary(false);
              window.location.href = localizeHref("/cart", locale);
            }}
          >
            {dict.cart.checkout}
          </Button>
        </div>
      </BottomSheet>
    </section>
  );
}
