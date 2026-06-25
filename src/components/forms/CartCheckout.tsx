"use client";

import { useLocale, useT } from "@/context/LocaleContext";
import Button from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils";
import { useToastStore } from "@/store/toastStore";
import { useCartStore } from "@/store/cartStore";
import { submitOrder } from "@/lib/api/client";
import { algeriaCommunes, algeriaWilayas } from "@/lib/algeria-locations";
import { FormEvent, useMemo, useState } from "react";

const inputClass =
  "w-full h-11 px-4 bg-paper border border-line rounded-lg text-ink font-sans text-sm outline-none focus:border-accent focus:shadow-glow-blue transition-all duration-300";

const labelClass =
  "block text-xs font-sans text-muted mb-1.5 uppercase tracking-wider";

const sectionClass = "rounded-xl border border-line bg-paper/70 p-4 sm:p-5 space-y-3";
const selectClass = `${inputClass} appearance-none`;

interface CartCheckoutProps {
  onClose?: () => void;
}

export default function CartCheckout({ onClose }: CartCheckoutProps) {
  const dict = useT();
  const { locale } = useLocale();
  const addToast = useToastStore((s) => s.addToast);
  const { items, getTotal, clearCart } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    wilayaCode: "",
    commune: "",
    notes: "",
  });

  const total = getTotal();
  const selectedWilaya = useMemo(
    () => algeriaWilayas.find((w) => String(w.code) === form.wilayaCode),
    [form.wilayaCode]
  );
  const communesForSelectedWilaya = useMemo(() => {
    if (!form.wilayaCode) {
      return [];
    }
    return algeriaCommunes
      .filter((c) => String(c.wilayaCode) === form.wilayaCode)
      .sort((a, b) =>
        locale === "ar"
          ? a.nameAr.localeCompare(b.nameAr)
          : a.nameFr.localeCompare(b.nameFr)
      );
  }, [form.wilayaCode, locale]);
  const cityValue = [selectedWilaya?.nameFr, form.commune].filter(Boolean).join(" - ");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const res = await submitOrder({
      customerName: form.name,
      phone: form.phone,
      email: form.email,
      city: cityValue,
      notes: form.notes || undefined,
      locale,
      items: items.map((i) => ({
        productId: i.id,
        quantity: i.quantity,
        fromKit: i.fromKit,
      })),
    });

    setLoading(false);

    if (res.success && res.data) {
      const order = res.data as { orderNumber: string };
      addToast(
        `${dict.cart.orderSuccess} (${order.orderNumber})`,
        "success"
      );
      clearCart();
      setForm({
        name: "",
        phone: "",
        email: "",
        wilayaCode: "",
        commune: "",
        notes: "",
      });
      onClose?.();
    } else {
      addToast(res.error ?? dict.productDetail.stockError, "error");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="font-display font-semibold text-ink text-lg">
        {dict.orderForm.submit}
      </h3>

      <div className={sectionClass}>
        <p className="text-xs font-semibold tracking-wide text-muted uppercase">
          {locale === "ar" ? "بيانات العميل" : "Informations client"}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className={labelClass}>{dict.orderForm.name}</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>{dict.orderForm.phone}</label>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>{dict.orderForm.email}</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div className={sectionClass}>
        <p className="text-xs font-semibold tracking-wide text-muted uppercase">
          {locale === "ar" ? "عنوان التسليم" : "Adresse de livraison"}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>{locale === "ar" ? "الولاية" : "Wilaya"}</label>
            <select
              required
              value={form.wilayaCode}
              onChange={(e) =>
                setForm({ ...form, wilayaCode: e.target.value, commune: "" })
              }
              className={selectClass}
            >
              <option value="">
                {locale === "ar" ? "اختر الولاية" : "Choisir une wilaya"}
              </option>
              {algeriaWilayas.map((wilaya) => (
                <option key={wilaya.code} value={wilaya.code}>
                  {String(wilaya.code).padStart(2, "0")} -{" "}
                  {locale === "ar" ? wilaya.nameAr : wilaya.nameFr}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>{locale === "ar" ? "البلدية" : "Commune"}</label>
            <select
              required
              value={form.commune}
              onChange={(e) => setForm({ ...form, commune: e.target.value })}
              className={selectClass}
              disabled={!form.wilayaCode}
            >
              <option value="">
                {form.wilayaCode
                  ? locale === "ar"
                    ? "اختر البلدية"
                    : "Choisir une commune"
                  : locale === "ar"
                    ? "اختر الولاية أولا"
                    : "Choisir une wilaya d'abord"}
              </option>
              {communesForSelectedWilaya.map((commune) => (
                <option key={`${commune.wilayaCode}-${commune.nameFr}`} value={commune.nameFr}>
                  {locale === "ar" ? commune.nameAr : commune.nameFr}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass}>{dict.orderForm.notes}</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className={`${inputClass} h-auto py-3 resize-none`}
              placeholder={dict.orderForm.notesPlaceholder}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center pt-2 border-t border-line">
        <span className="text-sm text-muted">{dict.common.totalTtc}</span>
        <span className="font-display font-bold text-xl">
          {formatPrice(total, locale)}
        </span>
      </div>

      <Button
        type="submit"
        variant="green"
        fullWidth
        size="lg"
        disabled={loading}
      >
        {loading ? "..." : dict.cart.checkout}
      </Button>
    </form>
  );
}
