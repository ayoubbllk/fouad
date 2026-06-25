"use client";

import { cn } from "@/lib/utils";
import { Star } from "lucide-react";

interface StarRatingProps {
  rating: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  interactive?: boolean;
  onChange?: (rating: number) => void;
  className?: string;
  label?: string;
}

const sizeMap = {
  sm: "w-3.5 h-3.5",
  md: "w-5 h-5",
  lg: "w-6 h-6",
};

export default function StarRating({
  rating,
  max = 5,
  size = "md",
  interactive = false,
  onChange,
  className,
  label,
}: StarRatingProps) {
  const iconSize = sizeMap[size];

  return (
    <div
      className={cn("inline-flex items-center gap-0.5", className)}
      role={interactive ? "radiogroup" : "img"}
      aria-label={label ?? `${rating} sur ${max}`}
    >
      {Array.from({ length: max }, (_, i) => {
        const value = i + 1;
        const filled = value <= Math.round(rating);

        if (interactive) {
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={rating === value}
              onClick={() => onChange?.(value)}
              className="p-0.5 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
            >
              <Star
                className={cn(
                  iconSize,
                  value <= rating
                    ? "fill-amber-400 text-amber-400"
                    : "text-line"
                )}
              />
            </button>
          );
        }

        return (
          <Star
            key={value}
            className={cn(
              iconSize,
              filled ? "fill-amber-400 text-amber-400" : "text-line"
            )}
          />
        );
      })}
    </div>
  );
}
