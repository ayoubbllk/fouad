"use client";

import ProductOrderForm from "@/components/forms/ProductOrderForm";
import ProductWhatsAppButton from "@/components/product/ProductWhatsAppButton";
import { useLocale, useT } from "@/context/LocaleContext";
import Button from "@/components/ui/Button";
import { t } from "@/i18n/get-dictionary";
import { vibrate } from "@/lib/haptics";
import { cn, formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cartStore";
import { useToastStore } from "@/store/toastStore";
import { Product } from "@/types/product";
import { Banknote, ShoppingCart } from "lucide-react";

interface ProductPriceCTAProps {
  product: Product;
  variant?: "sticky" | "inline";
  className?: string;
}

export default function ProductPriceCTA({
  product,
  variant = "sticky",
  className,
}: ProductPriceCTAProps) {
  const addItem = useCartStore((s) => s.addItem);
  const addToast = useToastStore((s) => s.addToast);
  const dict = useT();
  const { locale } = useLocale();

  const handleAddToCart = () => {
    if (!product.stock) {
      addToast(dict.productDetail.stockError, "error");
      return;
    }
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.images[0],
    });
    vibrate();
    addToast(t(dict.cart.addedToCart, { name: product.name }));
  };

  const scrollToOrder = () => {
    document.getElementById("order-form")?.scrollIntoView({ behavior: "smooth" });
  };

  const isInline = variant === "inline";

  return (
    <div
      className={cn(
        isInline
          ? "space-y-5 bg-card border border-line rounded-2xl p-6"
          : "fixed bottom-0 left-0 right-0 z-30 bg-card/95 backdrop-blur-md border-t border-line px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] md:hidden",
        className
      )}
    >
      <div
        className={cn(
          "flex items-center justify-between",
          isInline && "pb-4 border-b border-line"
        )}
      >
        <div>
          <p className="tech-label text-muted mb-1">{dict.common.priceTtc}</p>
          <span
            className={cn(
              "font-display font-bold text-ink",
              isInline ? "text-4xl lg:text-5xl" : "text-[28px]"
            )}
          >
            {formatPrice(product.price, locale)}
          </span>
        </div>
        <span
          className={`text-xs font-sans font-medium px-3 py-1.5 rounded-full ${
            product.stock
              ? "bg-success/10 text-success border border-success/20"
              : "bg-danger/15 text-danger border border-danger/25"
          }`}
        >
          {product.stock ? dict.common.inStock : dict.common.outOfStock}
        </span>
      </div>

      {isInline && (
        <div className="flex items-center gap-2 text-xs font-sans text-success bg-success/5 border border-success/15 rounded-lg px-3 py-2">
          <Banknote className="w-4 h-4 shrink-0" />
          {dict.productDetail.codBanner}
        </div>
      )}

      <div className="space-y-2.5">
        {isInline ? (
          <ProductOrderForm product={product} />
        ) : (
          <>
            <Button
              variant="primary"
              fullWidth
              size="lg"
              onClick={scrollToOrder}
              disabled={!product.stock}
            >
              {dict.productDetail.buyNow}
            </Button>
            <ProductWhatsAppButton product={product} size="compact" />
            <Button
              variant="ghost"
              fullWidth
              size="md"
              onClick={handleAddToCart}
              disabled={!product.stock}
              className="border border-line"
            >
              <ShoppingCart className="w-4 h-4 me-2" />
              {dict.cart.addToCart}
            </Button>
          </>
        )}
      </div>

      {isInline && (
        <>
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-line" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-card px-3 text-muted font-sans">
                {locale === "ar" ? "أو" : "ou"}
              </span>
            </div>
          </div>
          <ProductWhatsAppButton product={product} />
          <Button
            variant="ghost"
            fullWidth
            size="md"
            onClick={handleAddToCart}
            disabled={!product.stock}
            className="border border-line"
          >
            <ShoppingCart className="w-4 h-4 me-2" />
            {dict.cart.addToCart}
          </Button>
          <p className="text-xs font-sans text-muted text-center">
            {dict.productDetail.deliveryNote}
          </p>
        </>
      )}
    </div>
  );
}
