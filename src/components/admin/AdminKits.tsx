"use client";

import { useEffect, useMemo, useState, FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { formatDZD } from "./AdminUtils";
import AdminModal, { AdminField } from "./AdminModal";
import AdminMediaField from "./AdminMediaField";

interface Kit {
  id: string;
  nameFr: string;
  nameAr: string | null;
  badgeFr: string;
  badgeAr: string | null;
  price: number;
  items: string[];
  image: string;
  createdAt: string;
  updatedAt: string;
}

interface ProductOption {
  id: string;
  nameFr: string;
  category: string;
  price: number;
}

const emptyForm = {
  id: "",
  nameFr: "",
  nameAr: "",
  badgeFr: "",
  badgeAr: "",
  price: 0,
  imageUrl: "",
  items: [] as string[],
};

export default function AdminKits() {
  const [kits, setKits] = useState<Kit[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Kit | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");

  const load = () => {
    setLoading(true);
    Promise.all([fetch("/api/admin/kits"), fetch("/api/admin/products")])
      .then(async ([kitsRes, productsRes]) => {
        const kitsData = await kitsRes.json();
        const productsData = await productsRes.json();
        if (kitsData.success) setKits(kitsData.data);
        if (productsData.success) setProducts(productsData.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (kit: Kit) => {
    setEditing(kit);
    setForm({
      id: kit.id,
      nameFr: kit.nameFr,
      nameAr: kit.nameAr ?? "",
      badgeFr: kit.badgeFr,
      badgeAr: kit.badgeAr ?? "",
      price: kit.price,
      imageUrl: kit.image,
      items: kit.items ?? [],
    });
    setModalOpen(true);
  };

  const toggleItem = (id: string) => {
    setForm((current) => {
      const exists = current.items.includes(id);
      return {
        ...current,
        items: exists
          ? current.items.filter((item) => item !== id)
          : [...current.items, id],
      };
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (!form.imageUrl) {
        alert("Ajoutez une image pour le kit");
        return;
      }
      if (form.items.length === 0) {
        alert("Ajoutez au moins un produit");
        return;
      }

      const payload = {
        id: form.id,
        nameFr: form.nameFr,
        nameAr: form.nameAr || undefined,
        badgeFr: form.badgeFr,
        badgeAr: form.badgeAr || undefined,
        price: form.price,
        image: form.imageUrl,
        items: form.items,
      };

      const url = editing ? `/api/admin/kits/${editing.id}` : "/api/admin/kits";
      const method = editing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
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

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer ce kit définitivement ?")) return;
    await fetch(`/api/admin/kits/${id}`, { method: "DELETE" });
    load();
  };

  const filteredKits = kits.filter((kit) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      kit.nameFr.toLowerCase().includes(q) ||
      kit.id.toLowerCase().includes(q) ||
      kit.badgeFr.toLowerCase().includes(q)
    );
  });

  const sortedProducts = useMemo(() => {
    return [...products].sort((a, b) => a.nameFr.localeCompare(b.nameFr));
  }, [products]);

  if (loading) return <p className="text-slate-500">Chargement...</p>;

  return (
    <div className="space-y-4">
      <div className="admin-toolbar">
        <div>
          <h1 className="admin-toolbar-title">Kits prêts à l'emploi</h1>
          <p className="text-sm text-slate-500 mt-1">
            Composez des packs complets à partir de vos produits.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <input
            className="admin-input w-64"
            placeholder="Rechercher nom, ID, badge..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            onClick={openCreate}
            className="admin-btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Ajouter
          </button>
        </div>
      </div>

      <div className="admin-surface overflow-x-auto">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Badge</th>
              <th>Articles</th>
              <th>Prix</th>
              <th>Visuel</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredKits.map((kit) => (
              <tr key={kit.id}>
                <td>
                  <p className="font-medium text-slate-900">{kit.nameFr}</p>
                  <p className="text-xs text-slate-500 font-mono">{kit.id}</p>
                </td>
                <td>
                  <span className="admin-chip">{kit.badgeFr}</span>
                </td>
                <td>
                  <span className="text-sm font-semibold">{kit.items.length}</span>
                </td>
                <td>{formatDZD(kit.price)}</td>
                <td>
                  <div className="w-11 h-11 rounded-md border border-slate-200 overflow-hidden bg-slate-100">
                    {kit.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={kit.image}
                        alt={kit.nameFr}
                        className="w-full h-full object-cover"
                      />
                    ) : null}
                  </div>
                </td>
                <td>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEdit(kit)}
                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                      title="Modifier"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(kit.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                      title="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredKits.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center text-slate-500 py-6">
                  Aucun kit pour ce filtre.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Modifier le kit" : "Nouveau kit"}
        wide
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {!editing && (
            <AdminField label="ID unique (slug)">
              <input
                className="admin-input"
                value={form.id}
                onChange={(e) => setForm({ ...form, id: e.target.value })}
                placeholder="ex: kit-porte-bureau"
                required
              />
            </AdminField>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AdminField label="Nom (FR)">
              <input
                className="admin-input"
                value={form.nameFr}
                onChange={(e) => setForm({ ...form, nameFr: e.target.value })}
                required
              />
            </AdminField>
            <AdminField label="Nom (AR)">
              <input
                className="admin-input"
                value={form.nameAr}
                onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
                dir="rtl"
              />
            </AdminField>
            <AdminField label="Badge (FR)">
              <input
                className="admin-input"
                value={form.badgeFr}
                onChange={(e) => setForm({ ...form, badgeFr: e.target.value })}
                placeholder="Populaire"
                required
              />
            </AdminField>
            <AdminField label="Badge (AR)">
              <input
                className="admin-input"
                value={form.badgeAr}
                onChange={(e) => setForm({ ...form, badgeAr: e.target.value })}
                dir="rtl"
              />
            </AdminField>
            <AdminField label="Prix pack (DZD)">
              <input
                type="number"
                className="admin-input"
                value={form.price}
                onChange={(e) =>
                  setForm({ ...form, price: parseInt(e.target.value) || 0 })
                }
                min={1}
                required
              />
            </AdminField>
          </div>

          <AdminMediaField
            label="Image du kit"
            urls={form.imageUrl ? [form.imageUrl] : []}
            onChange={(urls) =>
              setForm({
                ...form,
                imageUrl: urls.length ? urls[urls.length - 1] : "",
              })
            }
            folder="products"
            acceptImages
            hint="Une seule image (la dernière ajoutée sera utilisée)."
          />

          <AdminField label={`Produits du kit (${form.items.length})`}>
            <div className="border border-slate-200 rounded-lg p-3 max-h-60 overflow-y-auto">
              {sortedProducts.length === 0 && (
                <p className="text-xs text-slate-500">Aucun produit disponible.</p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {sortedProducts.map((product) => {
                  const checked = form.items.includes(product.id);
                  return (
                    <label
                      key={product.id}
                      className={`flex items-center gap-2 text-sm px-2 py-1.5 rounded ${
                        checked ? "bg-blue-50 text-blue-700" : "hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleItem(product.id)}
                      />
                      <span className="flex-1">{product.nameFr}</span>
                      <span className="text-xs text-slate-400 font-mono">
                        {product.id}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </AdminField>

          <div className="flex gap-3 pt-2">
            <button type="submit" className="admin-btn-primary" disabled={saving}>
              {saving ? "Enregistrement..." : editing ? "Mettre à jour" : "Créer"}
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
