"use client";

import { useLocale, useT } from "@/context/LocaleContext";
import { t } from "@/i18n/get-dictionary";
import { submitProductReview } from "@/lib/api/client";
import { useToastStore } from "@/store/toastStore";
import type { ProductReviewSummary } from "@/types/review";
import { MessageSquare } from "lucide-react";
import { FormEvent, useState } from "react";
import StarRating from "./StarRating";

interface ProductReviewsProps {
  productId: string;
  initialSummary: ProductReviewSummary;
}

const inputClass =
  "w-full h-11 px-4 bg-paper border border-line rounded-lg text-ink font-sans text-sm outline-none focus:border-accent focus:shadow-glow-blue transition-all duration-300";

const labelClass =
  "block text-xs font-sans text-muted mb-1.5 uppercase tracking-wider";

function formatReviewDate(dateStr: string, locale: "fr" | "ar") {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-DZ" : "fr-DZ", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(dateStr));
}

export default function ProductReviews({
  productId,
  initialSummary,
}: ProductReviewsProps) {
  const dict = useT();
  const { locale } = useLocale();
  const addToast = useToastStore((s) => s.addToast);
  const [loading, setLoading] = useState(false);
  const summary = initialSummary;
  const [form, setForm] = useState({
    name: "",
    rating: 0,
    comment: "",
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.rating < 1) {
      addToast(dict.productDetail.reviews.ratingRequired, "error");
      return;
    }

    setLoading(true);
    const res = await submitProductReview(productId, {
      customerName: form.name,
      rating: form.rating,
      comment: form.comment || undefined,
      locale,
    });
    setLoading(false);

    if (res.success) {
      addToast(dict.productDetail.reviews.submitSuccess, "success");
      setForm({ name: "", rating: 0, comment: "" });
    } else {
      addToast(res.error ?? dict.productDetail.reviews.submitError, "error");
    }
  };

  return (
    <section className="px-4 md:px-0" id="reviews">
      <div className="mb-6">
        <p className="tech-label text-accent mb-2">
          {dict.productDetail.reviews.label}
        </p>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display font-bold text-xl md:text-2xl text-ink">
            {dict.productDetail.reviews.title}
          </h2>
          {summary.totalCount > 0 && (
            <div className="flex items-center gap-2 bg-paper border border-line rounded-xl px-4 py-2">
              <StarRating rating={summary.averageRating} size="sm" />
              <span className="font-display font-bold text-ink text-lg">
                {summary.averageRating.toFixed(1)}
              </span>
              <span className="text-sm text-muted">
                ({t(dict.productDetail.reviews.count, { count: summary.totalCount })})
              </span>
            </div>
          )}
        </div>
        <p className="text-sm font-sans text-muted mt-2">
          {dict.productDetail.reviews.subtitle}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 lg:gap-10">
        <div className="space-y-4">
          {summary.reviews.length === 0 ? (
            <div className="bg-paper border border-line border-dashed rounded-2xl p-8 text-center">
              <MessageSquare className="w-8 h-8 text-muted mx-auto mb-3" />
              <p className="text-sm text-muted">
                {dict.productDetail.reviews.empty}
              </p>
            </div>
          ) : (
            summary.reviews.map((review) => (
              <article
                key={review.id}
                className="bg-card border border-line rounded-2xl p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display font-semibold text-ink text-sm">
                      {review.customerName}
                    </p>
                    <p className="text-xs text-muted mt-0.5">
                      {formatReviewDate(review.createdAt, locale)}
                    </p>
                  </div>
                  <StarRating rating={review.rating} size="sm" />
                </div>
                {review.comment && (
                  <p className="text-sm font-sans text-muted mt-3 leading-relaxed">
                    {review.comment}
                  </p>
                )}
              </article>
            ))
          )}
        </div>

        <div className="bg-card border border-line rounded-2xl p-5 md:p-6 h-fit md:sticky md:top-24">
          <h3 className="font-display font-semibold text-ink text-lg mb-1">
            {dict.productDetail.reviews.formTitle}
          </h3>
          <p className="text-sm text-muted mb-5">
            {dict.productDetail.reviews.formDesc}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="review-name" className={labelClass}>
                {dict.productDetail.reviews.nameLabel}
              </label>
              <input
                id="review-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
                placeholder={dict.productDetail.reviews.namePlaceholder}
              />
            </div>

            <div>
              <p className={labelClass}>{dict.productDetail.reviews.ratingLabel}</p>
              <StarRating
                rating={form.rating}
                interactive
                size="lg"
                onChange={(rating) => setForm({ ...form, rating })}
              />
            </div>

            <div>
              <label htmlFor="review-comment" className={labelClass}>
                {dict.productDetail.reviews.commentLabel}
              </label>
              <textarea
                id="review-comment"
                rows={4}
                value={form.comment}
                onChange={(e) => setForm({ ...form, comment: e.target.value })}
                className={`${inputClass} h-auto py-3 resize-none`}
                placeholder={dict.productDetail.reviews.commentPlaceholder}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-accent text-white font-display font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading ? "..." : dict.productDetail.reviews.submit}
            </button>

            <p className="text-xs text-muted text-center">
              {dict.productDetail.reviews.moderationNote}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
