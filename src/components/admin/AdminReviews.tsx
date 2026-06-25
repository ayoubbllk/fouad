"use client";

import { useEffect, useState } from "react";
import { Check, Trash2, X } from "lucide-react";
import { formatDate } from "./AdminUtils";
import StarRating from "@/components/product/StarRating";

interface Review {
  id: string;
  productId: string;
  customerName: string;
  rating: number;
  comment: string | null;
  status: string;
  locale: string;
  createdAt: string;
}

const statusFilters = [
  { id: "", label: "Tous" },
  { id: "pending", label: "En attente" },
  { id: "approved", label: "Approuvés" },
  { id: "rejected", label: "Rejetés" },
];

export default function AdminReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    const qs = filter ? `?status=${filter}` : "";
    fetch(`/api/admin/reviews${qs}`)
      .then((r) => r.json())
      .then((res) => {
        if (res.success) setReviews(res.data);
        setLoading(false);
      });
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const updateStatus = async (id: string, status: string) => {
    await fetch(`/api/admin/reviews/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer cet avis ?")) return;
    await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
    load();
  };

  const pendingCount = reviews.filter((r) => r.status === "pending").length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Avis clients</h1>
          <p className="text-sm text-slate-500 mt-1">
            Modérez les avis avant publication sur les fiches produit.
          </p>
        </div>
        {pendingCount > 0 && (
          <span className="bg-amber-100 text-amber-800 text-sm font-medium px-3 py-1 rounded-full">
            {pendingCount} en attente
          </span>
        )}
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        {statusFilters.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === f.id
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-slate-500">Chargement...</p>
      ) : reviews.length === 0 ? (
        <p className="text-slate-500">Aucun avis pour le moment.</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="bg-white border border-slate-200 rounded-xl p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <p className="font-semibold text-slate-900">
                      {review.customerName}
                    </p>
                    <StarRating rating={review.rating} size="sm" />
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        review.status === "approved"
                          ? "bg-green-100 text-green-700"
                          : review.status === "pending"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-red-100 text-red-700"
                      }`}
                    >
                      {review.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Produit: <code className="text-slate-600">{review.productId}</code>
                    {" · "}
                    {formatDate(review.createdAt)}
                    {" · "}
                    {review.locale.toUpperCase()}
                  </p>
                  {review.comment && (
                    <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                      {review.comment}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {review.status !== "approved" && (
                    <button
                      onClick={() => updateStatus(review.id, "approved")}
                      title="Approuver"
                      className="p-2 rounded-lg text-green-600 hover:bg-green-50 transition-colors"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                  {review.status !== "rejected" && (
                    <button
                      onClick={() => updateStatus(review.id, "rejected")}
                      title="Rejeter"
                      className="p-2 rounded-lg text-amber-600 hover:bg-amber-50 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(review.id)}
                    title="Supprimer"
                    className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
