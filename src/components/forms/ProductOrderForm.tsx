"use client";

import { useLocale, useT } from "@/context/LocaleContext";
import Button from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils";
import { useToastStore } from "@/store/toastStore";
import { submitProductOrder } from "@/lib/api/client";
import { algeriaCommunes, algeriaWilayas } from "@/lib/algeria-locations";
import { Product } from "@/types/product";
import { FormEvent, useMemo, useState } from "react";

const inputClass =
  "w-full h-11 px-4 bg-paper border border-line rounded-lg text-ink font-sans text-sm outline-none focus:border-accent focus:shadow-glow-blue transition-all duration-300";

const labelClass =
  "block text-xs font-sans text-muted mb-1.5 uppercase tracking-wider";

const sectionClass =
  "rounded-xl border border-line bg-paper/70 p-4 sm:p-5 space-y-3";

const selectClass = `${inputClass} appearance-none`;

interface ProductOrderFormProps {
  product: Product;
  compact?: boolean;
}

export default function ProductOrderForm({
  product,
  compact = false,
}: ProductOrderFormProps) {
  const dict = useT();
  const { locale } = useLocale();
  const addToast = useToastStore((s) => s.addToast);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    wilayaCode: "",
    commune: "",
    notes: "",
  });

  const total = product.price * quantity;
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
    if (!product.stock) {
      addToast(dict.productDetail.stockError, "error");
      return;
    }

    setLoading(true);
    const res = await submitProductOrder({
      productId: product.id,
      quantity,
      customerName: form.name,
      phone: form.phone,
      email: form.email,
      city: cityValue,
      notes: form.notes || undefined,
      locale,
    });
    setLoading(false);

    if (res.success) {
      addToast(dict.orderForm.success, "success");
      setForm({
        name: "",
        phone: "",
        email: "",
        wilayaCode: "",
        commune: "",
        notes: "",
      });
      setQuantity(1);
    } else {
      addToast(res.error ?? dict.productDetail.stockError, "error");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={compact ? "space-y-3" : "space-y-4"}
      id="order-form"
    >
      {!compact && (
        <div>
          <h3 className="font-display font-semibold text-ink text-lg">
            {dict.productDetail.orderFormTitle}
          </h3>
          <p className="text-sm font-sans text-muted mt-1">
            {dict.productDetail.orderFormDesc}
          </p>
          <p className="text-xs font-sans text-success mt-2 flex items-center gap-1.5">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-success" />
            {dict.productDetail.codBanner}
          </p>
        </div>
      )}

      <div className={sectionClass}>
        <p className="text-xs font-semibold tracking-wide text-muted uppercase">
          {locale === "ar" ? "بيانات العميل" : "Informations client"}
        </p>
        <div className={compact ? "space-y-3" : "grid grid-cols-1 sm:grid-cols-2 gap-3"}>
          <div className={compact ? "" : "sm:col-span-2"}>
            <label htmlFor="order-name" className={labelClass}>
              {dict.orderForm.name}
            </label>
            <input
              id="order-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
              placeholder={dict.orderForm.namePlaceholder}
            />
          </div>
          <div>
            <label htmlFor="order-phone" className={labelClass}>
              {dict.orderForm.phone}
            </label>
            <input
              id="order-phone"
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className={inputClass}
              placeholder={dict.orderForm.phonePlaceholder}
            />
          </div>
          <div>
            <label htmlFor="order-email" className={labelClass}>
              {dict.orderForm.email}
            </label>
            <input
              id="order-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputClass}
              placeholder={dict.orderForm.emailPlaceholder}
            />
          </div>
        </div>
      </div>

      <div className={sectionClass}>
        <p className="text-xs font-semibold tracking-wide text-muted uppercase">
          {locale === "ar" ? "عنوان التسليم" : "Adresse de livraison"}
        </p>
        <div className={compact ? "space-y-3" : "grid grid-cols-1 sm:grid-cols-2 gap-3"}>
          <div>
            <label htmlFor="order-wilaya" className={labelClass}>
              {locale === "ar" ? "الولاية" : "Wilaya"}
            </label>
            <select
              id="order-wilaya"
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
            <label htmlFor="order-commune" className={labelClass}>
              {locale === "ar" ? "البلدية" : "Commune"}
            </label>
            <select
              id="order-commune"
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
          <div>
            <label htmlFor="order-qty" className={labelClass}>
              {dict.orderForm.quantity}
            </label>
            <input
              id="order-qty"
              type="number"
              min={1}
              max={99}
              value={quantity}
              onChange={(e) =>
                setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))
              }
              className={inputClass}
            />
          </div>
        </div>

        {!compact && (
          <div>
            <label htmlFor="order-notes" className={labelClass}>
              {dict.orderForm.notes}
            </label>
            <textarea
              id="order-notes"
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className={`${inputClass} h-auto py-3 resize-none`}
              placeholder={dict.orderForm.notesPlaceholder}
            />
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-1 border-t border-line">
        <span className="text-sm font-sans text-muted">
          {dict.orderForm.totalLabel}
        </span>
        <span className="font-display font-bold text-lg text-ink">
          {formatPrice(total, locale)}
        </span>
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        fullWidth
        disabled={!product.stock || loading}
      >
        {loading ? "..." : dict.orderForm.submit}
      </Button>
    </form>
  );
}
