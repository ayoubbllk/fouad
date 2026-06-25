"use client";

import { ReactNode } from "react";
import { X } from "lucide-react";

interface AdminModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}

export default function AdminModal({
  open,
  onClose,
  title,
  children,
  wide,
}: AdminModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div
        className={`bg-white rounded-xl shadow-xl w-full max-h-[90vh] overflow-y-auto ${
          wide ? "max-w-3xl" : "max-w-xl"
        }`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 sticky top-0 bg-white z-10">
          <h2 className="font-semibold text-slate-900">{title}</h2>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function AdminField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-600 mb-1">
        {label}
      </label>
      {children}
    </div>
  );
}

export const CATEGORIES = [
  { id: "serrures", label: "Serrures" },
  { id: "digicodes", label: "Digicodes" },
  { id: "lecteurs", label: "Lecteurs" },
  { id: "alimentations", label: "Alimentations" },
  { id: "accessoires", label: "Accessoires" },
];

export const ORDER_STATUSES = [
  { id: "pending", label: "En attente" },
  { id: "confirmed", label: "Confirmée" },
  { id: "processing", label: "En traitement" },
  { id: "shipped", label: "Expédiée" },
  { id: "delivered", label: "Livrée" },
  { id: "cancelled", label: "Annulée" },
];
