"use client";

import { useEffect, useState } from "react";
import { formatDate } from "./AdminUtils";
import AdminModal, { AdminField } from "./AdminModal";

interface StockProduct {
  id: string;
  name: string;
  stockQuantity: number;
  isInStock: boolean;
  price: number;
}

interface StockMovement {
  id: string;
  productId: string;
  type: string;
  quantity: number;
  previousQty: number;
  newQty: number;
  notes: string | null;
  reference: string | null;
  createdAt: string;
}

interface StockOverview {
  totalProducts: number;
  inStock: number;
  outOfStock: number;
  lowStock: number;
  products: StockProduct[];
}

export default function AdminStock() {
  const [overview, setOverview] = useState<StockOverview | null>(null);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [movementType, setMovementType] = useState<"in" | "out" | "adjustment">("in");
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const load = () => {
    Promise.all([
      fetch("/api/admin/stock").then((r) => r.json()),
      fetch("/api/admin/stock?view=movements").then((r) => r.json()),
    ]).then(([overviewRes, movementsRes]) => {
      if (overviewRes.success) setOverview(overviewRes.data);
      if (movementsRes.success) setMovements(movementsRes.data);
      setLoading(false);
    });
  };

  useEffect(() => {
    load();
  }, []);

  const openMovement = (
    productId: string,
    type: "in" | "out" | "adjustment",
    currentQty?: number
  ) => {
    setSelectedProduct(productId);
    setMovementType(type);
    setQuantity(type === "adjustment" ? (currentQty ?? 0) : 1);
    setNotes("");
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!selectedProduct) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: selectedProduct,
          type: movementType,
          quantity,
          notes: notes || undefined,
        }),
      });
      const data = await res.json();

      if (data.success) {
        setModalOpen(false);
        load();
      } else {
        alert(data.error ?? "Erreur");
      }
    } catch {
      alert("Erreur réseau pendant l'enregistrement");
    } finally {
      setSaving(false);
    }
  };

  const typeLabels: Record<string, string> = {
    in: "Entrée",
    out: "Sortie",
    adjustment: "Ajustement",
    order: "Commande",
  };

  if (loading) return <p className="text-slate-500">Chargement...</p>;
  if (!overview) return <p className="text-red-600">Erreur</p>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Gestion du stock</h1>
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="admin-btn-secondary"
        >
          {showHistory ? "Masquer historique" : "Voir historique"}
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total produits", value: overview.totalProducts },
          { label: "En stock", value: overview.inStock },
          { label: "Rupture", value: overview.outOfStock },
          { label: "Stock faible (≤5)", value: overview.lowStock },
        ].map((s) => (
          <div key={s.label} className="admin-stat text-center">
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-xs text-slate-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="admin-card overflow-x-auto mb-6">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Produit</th>
              <th>Quantité</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {overview.products.map((p) => (
              <tr key={p.id}>
                <td className="font-medium">{p.name}</td>
                <td>
                  <span
                    className={
                      p.stockQuantity <= 5
                        ? "text-orange-600 font-semibold"
                        : ""
                    }
                  >
                    {p.stockQuantity}
                  </span>
                </td>
                <td>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      p.isInStock
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {p.isInStock ? "OK" : "Rupture"}
                  </span>
                </td>
                <td>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openMovement(p.id, "in")}
                      className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200"
                    >
                      + Entrée
                    </button>
                    <button
                      onClick={() => openMovement(p.id, "out")}
                      className="text-xs px-2 py-1 bg-orange-100 text-orange-700 rounded hover:bg-orange-200"
                    >
                      − Sortie
                    </button>
                    <button
                      onClick={() =>
                        openMovement(p.id, "adjustment", p.stockQuantity)
                      }
                      className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                    >
                      Ajuster
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showHistory && (
        <div className="admin-card overflow-x-auto">
          <h2 className="font-semibold text-slate-900 mb-4">
            Historique des mouvements
          </h2>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Qté</th>
                <th>Avant → Après</th>
                <th>Référence</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {movements.map((m) => (
                <tr key={m.id}>
                  <td className="text-xs">{formatDate(m.createdAt)}</td>
                  <td>{typeLabels[m.type] ?? m.type}</td>
                  <td
                    className={
                      m.quantity > 0 ? "text-green-600" : "text-red-600"
                    }
                  >
                    {m.quantity > 0 ? "+" : ""}
                    {m.quantity}
                  </td>
                  <td>
                    {m.previousQty} → {m.newQty}
                  </td>
                  <td className="text-xs font-mono">{m.reference ?? "—"}</td>
                  <td className="text-xs max-w-xs truncate">
                    {m.notes ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          movementType === "in"
            ? "Entrée de stock"
            : movementType === "out"
              ? "Sortie de stock"
              : "Ajustement de stock"
        }
      >
        <div className="space-y-4">
          <AdminField label="Produit">
            <select
              className="admin-input"
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
            >
              <option value="">Sélectionner</option>
              {overview.products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (actuel: {p.stockQuantity})
                </option>
              ))}
            </select>
          </AdminField>
          <AdminField
            label={
              movementType === "adjustment"
                ? "Nouvelle quantité"
                : "Quantité"
            }
          >
            <input
              type="number"
              className="admin-input"
              value={quantity}
              min={movementType === "adjustment" ? 0 : 1}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
            />
          </AdminField>
          <AdminField label="Notes (optionnel)">
            <input
              className="admin-input"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Raison du mouvement..."
            />
          </AdminField>
          <div className="flex gap-3">
            <button
              onClick={handleSubmit}
              className="admin-btn-primary"
              disabled={saving || !selectedProduct}
            >
              {saving ? "..." : "Confirmer"}
            </button>
            <button
              onClick={() => setModalOpen(false)}
              className="admin-btn-secondary"
            >
              Annuler
            </button>
          </div>
        </div>
      </AdminModal>
    </div>
  );
}
