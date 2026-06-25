"use client";

import { useEffect, useState, FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { formatDZD, formatDate, StatusBadge } from "./AdminUtils";
import AdminModal, { AdminField, ORDER_STATUSES } from "./AdminModal";

interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  email: string;
  city: string;
  notes: string | null;
  status: string;
  locale: string;
  total: number;
  createdAt: string;
  items: OrderItem[];
}

interface ProductOption {
  id: string;
  nameFr: string;
  price: number;
  stockQuantity: number;
}

const emptyCustomer = {
  customerName: "",
  phone: "",
  email: "",
  city: "",
  notes: "",
  locale: "fr",
  status: "pending",
};

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Order | null>(null);
  const [form, setForm] = useState(emptyCustomer);
  const [orderItems, setOrderItems] = useState<
    { productId: string; quantity: number }[]
  >([{ productId: "", quantity: 1 }]);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);

  const load = () => {
    const url = filter
      ? `/api/admin/orders?status=${filter}`
      : "/api/admin/orders";
    fetch(url)
      .then((r) => r.json())
      .then((res) => {
        if (res.success) setOrders(res.data);
        setLoading(false);
      });
  };

  useEffect(() => {
    setLoading(true);
    load();
    fetch("/api/admin/products")
      .then((r) => r.json())
      .then((res) => {
        if (res.success) setProducts(res.data);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyCustomer);
    setOrderItems([{ productId: "", quantity: 1 }]);
    setModalOpen(true);
  };

  const openEdit = (order: Order) => {
    setEditing(order);
    setForm({
      customerName: order.customerName,
      phone: order.phone,
      email: order.email,
      city: order.city,
      notes: order.notes ?? "",
      locale: order.locale,
      status: order.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        const res = await fetch(`/api/admin/orders/${editing.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        if (data.success) {
          setModalOpen(false);
          load();
        } else {
          alert(data.error ?? "Erreur");
        }
      } else {
        const validItems = orderItems.filter((i) => i.productId && i.quantity > 0);
        if (validItems.length === 0) {
          alert("Ajoutez au moins un produit");
          return;
        }
        const res = await fetch("/api/admin/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, items: validItems }),
        });
        const data = await res.json();
        if (data.success) {
          setModalOpen(false);
          load();
        } else {
          alert(data.error ?? "Erreur");
        }
      }
    } catch {
      alert("Erreur réseau pendant l'enregistrement");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, orderNumber: string) => {
    if (
      !confirm(
        `Supprimer la commande ${orderNumber} ? Le stock sera restauré.`
      )
    )
      return;
    const res = await fetch(`/api/admin/orders/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (data.success) {
      load();
    } else {
      alert(data.error ?? "Erreur lors de la suppression");
    }
  };

  const addLineItem = () => {
    setOrderItems([...orderItems, { productId: "", quantity: 1 }]);
  };

  const updateLineItem = (
    index: number,
    field: "productId" | "quantity",
    value: string | number
  ) => {
    const updated = [...orderItems];
    updated[index] = { ...updated[index], [field]: value };
    setOrderItems(updated);
  };

  const removeLineItem = (index: number) => {
    setOrderItems(orderItems.filter((_, i) => i !== index));
  };

  if (loading) return <p className="text-slate-500">Chargement...</p>;

  const visibleOrders = orders.filter((order) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      order.orderNumber.toLowerCase().includes(q) ||
      order.customerName.toLowerCase().includes(q) ||
      order.city.toLowerCase().includes(q) ||
      order.phone.toLowerCase().includes(q)
    );
  });

  const activeOrder =
    visibleOrders.find((o) => o.id === activeOrderId) ?? visibleOrders[0] ?? null;

  return (
    <div className="space-y-4">
      <div className="admin-toolbar">
        <div>
          <h1 className="admin-toolbar-title">Commandes</h1>
          <p className="text-sm text-slate-500 mt-1">
            Interface rapide type WooCommerce pour traiter les ventes.
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <input
            className="admin-input w-64"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher #, client, ville, tel..."
          />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="admin-input w-auto"
          >
            <option value="">Tous les statuts</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
          <button
            onClick={openCreate}
            className="admin-btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Nouvelle commande
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-4">
        <div className="admin-surface overflow-hidden">
          <div className="admin-list-head grid-cols-[1.2fr_1fr_.7fr_.8fr_.8fr_.7fr]">
            <span>Commande</span>
            <span>Client</span>
            <span>Articles</span>
            <span>Total</span>
            <span>Date</span>
            <span className="text-right">Actions</span>
          </div>
          {visibleOrders.length === 0 && (
            <p className="px-4 py-6 text-slate-500">Aucune commande</p>
          )}
          {visibleOrders.map((order) => (
            <div
              key={order.id}
              className={`admin-list-row grid-cols-[1.2fr_1fr_.7fr_.8fr_.8fr_.7fr] cursor-pointer ${
                activeOrder?.id === order.id ? "bg-blue-50/60" : ""
              }`}
              onClick={() => setActiveOrderId(order.id)}
            >
              <div>
                <p className="font-mono text-sm font-semibold text-slate-900">
                  {order.orderNumber}
                </p>
                <div className="mt-1">
                  <StatusBadge status={order.status} />
                </div>
              </div>
              <div>
                <p className="font-medium text-slate-800">{order.customerName}</p>
                <p className="admin-meta">{order.city}</p>
              </div>
              <div className="text-slate-700">{order.items.length}</div>
              <div className="font-semibold text-slate-900">{formatDZD(order.total)}</div>
              <div className="admin-meta">{formatDate(order.createdAt)}</div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    openEdit(order);
                  }}
                  className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                  title="Modifier"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(order.id, order.orderNumber);
                  }}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                  title="Supprimer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="admin-surface p-4">
          <h2 className="font-semibold text-slate-900 mb-3">Details commande</h2>
          {!activeOrder ? (
            <p className="text-sm text-slate-500">Selectionnez une commande.</p>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="font-mono font-semibold text-slate-900">
                  {activeOrder.orderNumber}
                </p>
                <p className="admin-meta mt-1">
                  {activeOrder.customerName} - {activeOrder.phone}
                </p>
                <p className="admin-meta">{activeOrder.email}</p>
                {activeOrder.notes && (
                  <p className="text-xs text-slate-600 italic mt-2">
                    "{activeOrder.notes}"
                  </p>
                )}
              </div>

              <div className="space-y-2">
                {activeOrder.items.map((item, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-slate-200 p-2.5 text-sm"
                  >
                    <p className="font-medium text-slate-800">{item.productName}</p>
                    <p className="admin-meta mt-1">
                      {item.quantity} x {formatDZD(item.unitPrice)}
                    </p>
                    <p className="font-semibold text-slate-900 mt-1">
                      {formatDZD(item.subtotal)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t pt-3">
                <p className="text-sm text-slate-500">Total commande</p>
                <p className="text-lg font-bold text-slate-900">
                  {formatDZD(activeOrder.total)}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Modifier ${editing.orderNumber}` : "Nouvelle commande"}
        wide
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AdminField label="Nom client">
              <input
                className="admin-input"
                value={form.customerName}
                onChange={(e) =>
                  setForm({ ...form, customerName: e.target.value })
                }
                required
              />
            </AdminField>
            <AdminField label="Téléphone">
              <input
                className="admin-input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
            </AdminField>
            <AdminField label="Email">
              <input
                type="email"
                className="admin-input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </AdminField>
            <AdminField label="Ville">
              <input
                className="admin-input"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                required
              />
            </AdminField>
            <AdminField label="Statut">
              <select
                className="admin-input"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {ORDER_STATUSES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </AdminField>
            <AdminField label="Langue">
              <select
                className="admin-input"
                value={form.locale}
                onChange={(e) => setForm({ ...form, locale: e.target.value })}
              >
                <option value="fr">Français</option>
                <option value="ar">Arabe</option>
              </select>
            </AdminField>
          </div>
          <AdminField label="Notes">
            <textarea
              className="admin-input h-16 py-2"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </AdminField>

          {!editing && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-slate-600">
                  Produits
                </label>
                <button
                  type="button"
                  onClick={addLineItem}
                  className="text-xs text-blue-600 hover:underline"
                >
                  + Ajouter une ligne
                </button>
              </div>
              <div className="space-y-2">
                {orderItems.map((item, i) => (
                  <div key={i} className="flex gap-2 items-center">
                    <select
                      className="admin-input flex-1"
                      value={item.productId}
                      onChange={(e) =>
                        updateLineItem(i, "productId", e.target.value)
                      }
                      required
                    >
                      <option value="">Choisir un produit</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.nameFr} — {formatDZD(p.price)} (stock:{" "}
                          {p.stockQuantity})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      className="admin-input w-20"
                      value={item.quantity}
                      min={1}
                      onChange={(e) =>
                        updateLineItem(
                          i,
                          "quantity",
                          parseInt(e.target.value) || 1
                        )
                      }
                    />
                    {orderItems.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeLineItem(i)}
                        className="text-red-500 p-2"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button type="submit" className="admin-btn-primary" disabled={saving}>
              {saving ? "Enregistrement..." : editing ? "Mettre à jour" : "Créer la commande"}
            </button>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="admin-btn-secondary"
            >
              Annuler
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
