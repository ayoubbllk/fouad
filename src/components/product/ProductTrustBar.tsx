"use client";

import { useT } from "@/context/LocaleContext";
import { Banknote, MapPin, MessageCircle, Truck } from "lucide-react";

export default function ProductTrustBar() {
  const dict = useT();
  const items = [
    { icon: Banknote, label: dict.productDetail.trust.cod },
    { icon: Truck, label: dict.productDetail.trust.delivery },
    { icon: MapPin, label: dict.productDetail.trust.wilayas },
    { icon: MessageCircle, label: dict.productDetail.trust.whatsapp },
  ];

  return (
    <div className="grid grid-cols-2 gap-2">
      {items.map(({ icon: Icon, label }) => (
        <div
          key={label}
          className="flex items-center gap-2.5 bg-success/5 border border-success/15 rounded-xl px-3 py-2.5"
        >
          <Icon className="w-4 h-4 text-success shrink-0" />
          <span className="text-xs font-sans font-medium text-ink leading-tight">
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}
