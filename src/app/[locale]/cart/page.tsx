"use client";

import { LocalizedLink, useLocale, useT } from "@/context/LocaleContext";
import Button from "@/components/ui/Button";
import CartCheckout from "@/components/forms/CartCheckout";
import { t } from "@/i18n/get-dictionary";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cartStore";
import { useToastStore } from "@/store/toastStore";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

export default function CartPage() {
  const { items, updateQuantity, removeItem, getTotal } = useCartStore();
  const addToast = useToastStore((s) => s.addToast);
  const dict = useT();
  const { locale } = useLocale();
  const [showCheckout, setShowCheckout] = useState(false);

  const kitItems = items.filter((i) => i.fromKit);
  const regularItems = items.filter((i) => !i.fromKit);
  const total = getTotal();
  const totalQty = items.reduce((s, i) => s + i.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center">
        <ShoppingBag className="w-16 h-16 text-muted mb-4" />
        <h1 className="font-display font-bold text-xl text-ink">{dict.cart.empty}</h1>
        <p className="text-sm font-sans text-muted mt-2">{dict.cart.emptyHint}</p>
        <LocalizedLink href="/products" className="mt-6 w-full max-w-xs">
          <Button variant="primary" fullWidth>
            {dict.cart.viewProducts}
          </Button>
        </LocalizedLink>
      </div>
    );
  }

  const renderItem = (item: (typeof items)[0], large = false) => (
    <div
      key={item.id}
      className={`flex gap-4 py-4 border-b border-line last:border-0 ${
        large ? "md:py-5" : ""
      }`}
    >
      <LocalizedLink
        href={`/products/${item.id}`}
        className={`relative rounded-xl overflow-hidden shrink-0 bg-line ${
          large ? "w-24 h-24 md:w-28 md:h-28" : "w-20 h-20"
        }`}
      >
        <Image
          src={item.image}
          alt={item.name}
          fill
          className="object-cover"
          sizes={large ? "112px" : "80px"}
        />
      </LocalizedLink>
      <div className="flex-1 min-w-0">
        <LocalizedLink href={`/products/${item.id}`}>
          <h3
            className={`font-display font-semibold text-ink truncate ${
              large ? "text-base md:text-lg" : "text-sm"
            }`}
          >
            {item.name}
          </h3>
        </LocalizedLink>
        <p
          className={`font-display font-bold text-ink mt-1 ${
            large ? "text-lg md:text-xl" : "text-base"
          }`}
        >
          {formatPrice(item.price, locale)}
        </p>
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-2 bg-paper rounded-lg border border-line">
            <button
              onClick={() => updateQuantity(item.id, item.quantity - 1)}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-accent btn-press"
              aria-label="-"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="font-sans text-ink text-sm w-8 text-center">
              {item.quantity}
            </span>
            <button
              onClick={() => updateQuantity(item.id, item.quantity + 1)}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-accent btn-press"
              aria-label="+"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden md:block font-display font-bold text-ink">
              {formatPrice(item.price * item.quantity, locale)}
            </span>
            <button
              onClick={() => {
                removeItem(item.id);
                addToast(t(dict.cart.removeFromCart, { name: item.name }), "info");
              }}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-danger btn-press"
              aria-label={dict.common.remove}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const itemsList = (
    <>
      {kitItems.length > 0 && (
        <div className="mb-2">
          <h2 className="font-display font-semibold text-accent text-sm mb-3 uppercase tracking-wider">
            {dict.cart.kitSection}
          </h2>
          <div className="bg-card border border-line rounded-2xl px-4 md:px-6">
            {kitItems.map((item) => renderItem(item, true))}
          </div>
        </div>
      )}
      {regularItems.length > 0 && (
        <div>
          {kitItems.length > 0 && (
            <h2 className="font-display font-semibold text-ink text-sm mb-3 mt-6">
              {dict.cart.otherItems}
            </h2>
          )}
          <div className="bg-card border border-line rounded-2xl px-4 md:px-6">
            {regularItems.map((item) => renderItem(item, true))}
          </div>
        </div>
      )}
    </>
  );

  const summary = (
    <div className="space-y-4">
      <div className="flex justify-between items-center text-sm font-sans text-muted">
        <span>
          {totalQty} {totalQty > 1 ? dict.common.items : dict.common.item}
        </span>
      </div>
      <div className="flex justify-between items-center pt-4 border-t border-line">
        <span className="font-sans text-muted">{dict.common.totalTtc}</span>
        <span className="font-display font-bold text-2xl md:text-3xl text-ink">
          {formatPrice(total, locale)}
        </span>
      </div>
      <Button
        variant="green"
        fullWidth
        size="lg"
        onClick={() => setShowCheckout(true)}
      >
        {dict.cart.checkout}
      </Button>
    </div>
  );

  return (
    <>
      {showCheckout && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end md:items-center justify-center p-4">
          <div className="bg-card rounded-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto shadow-lift">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-display font-bold text-lg text-ink">
                {dict.cart.checkout}
              </h2>
              <button
                onClick={() => setShowCheckout(false)}
                className="text-muted hover:text-ink text-xl leading-none"
              >
                ×
              </button>
            </div>
            <CartCheckout onClose={() => setShowCheckout(false)} />
          </div>
        </div>
      )}

      {/* Mobile */}
      <div className="md:hidden pb-36">
        <div className="px-4 py-4">
          <h1 className="font-display font-bold text-xl text-ink">{dict.cart.title}</h1>
          <p className="text-xs font-sans text-muted mt-1">
            {totalQty} {totalQty > 1 ? dict.common.items : dict.common.item}
          </p>
        </div>
        <div className="px-4">{itemsList}</div>
        <div className="fixed bottom-16 left-0 right-0 z-30 bg-card/95 backdrop-blur-md border-t border-line px-4 py-4 pb-[calc(16px+env(safe-area-inset-bottom))]">
          <div className="flex justify-between items-center mb-3">
            <span className="font-sans text-muted text-sm">{dict.common.totalTtc}</span>
            <span className="font-display font-bold text-2xl text-ink">
              {formatPrice(total, locale)}
            </span>
          </div>
          <Button
            variant="green"
            fullWidth
            size="lg"
            onClick={() => setShowCheckout(true)}
          >
            {dict.cart.checkout}
          </Button>
        </div>
      </div>

      {/* Desktop */}
      <div className="hidden md:block max-w-7xl mx-auto px-6 lg:px-8 py-8 lg:py-12">
        <div className="mb-8">
          <h1 className="font-display font-bold text-3xl text-ink">{dict.cart.title}</h1>
          <p className="text-sm font-sans text-muted mt-2">
            {totalQty} {totalQty > 1 ? dict.common.items : dict.common.item}
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 lg:gap-12 items-start">
          <div>{itemsList}</div>
          <aside className="lg:sticky lg:top-24 bg-card border border-line rounded-2xl p-6 shadow-lift">
            <h2 className="font-display font-semibold text-ink text-lg mb-4">
              {dict.common.totalTtc}
            </h2>
            {summary}
          </aside>
        </div>
      </div>
    </>
  );
}
