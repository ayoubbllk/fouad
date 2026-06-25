"use client";

import { useT } from "@/context/LocaleContext";
import { t } from "@/i18n/get-dictionary";
import type { ProductReviewSummary } from "@/types/review";
import StarRating from "./StarRating";

interface ProductRatingSummaryProps {
  summary: ProductReviewSummary;
  onClick?: () => void;
}

export default function ProductRatingSummary({
  summary,
  onClick,
}: ProductRatingSummaryProps) {
  const dict = useT();

  if (summary.totalCount === 0) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="text-sm text-accent hover:underline font-sans"
      >
        {dict.productDetail.reviews.beFirst}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 group"
    >
      <StarRating rating={summary.averageRating} size="sm" />
      <span className="text-sm font-sans text-muted group-hover:text-ink transition-colors">
        <span className="font-semibold text-ink">
          {summary.averageRating.toFixed(1)}
        </span>
        {" · "}
        {t(dict.productDetail.reviews.count, { count: summary.totalCount })}
      </span>
    </button>
  );
}
