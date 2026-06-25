"use client";

import { useEffect, useState, FormEvent } from "react";
import Image from "next/image";
import { Pencil, Plus, Trash2, Package } from "lucide-react";
import AdminModal, { AdminField } from "./AdminModal";
import AdminMediaField from "./AdminMediaField";

interface ProductCategory {
  id: string;
  labelFr: string;
  labelAr: string | null;
  image: string;
  sortOrder: number;
  isActive: boolean;
  productCount: number;
}

const emptyForm = {
  id: "",
  labelFr: "",
  labelAr: "",
  image: "",
  sortOrder: 0,
  isActive: true,
};

export default function AdminProductCategories() {
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProductCategory | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = () => {
    fetch("/api/admin/product-categories")
      .then((r) => r.json())
      .then((res) => {
        if (res.success) setCategories(res.data);
        setLoading(false);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, sortOrder: categories.length });
    setModalOpen(true);
  };

  const openEdit = (cat: ProductCategory) => {
    setEditing(cat);
    setForm({
      id: cat.id,
      labelFr: cat.labelFr,
      labelAr: cat.labelAr ?? "",
      image: cat.image,
      sortOrder: cat.sortOrder,
      isActive: cat.isActive,
    });
    setModalOpen(true);
  };

  const handleDelete = async (cat: ProductCategory) => {
    if (cat.productCount > 0) {
      alert(
        `Impossible de supprimer : ${cat.productCount} produit(s) sont dans cette catégorie. Réassignez-les d'abord.`
      );
      return;
    }
    if (!confirm("Supprimer cette catégorie produit ?")) return;

    const res = await fetch(`/api/admin/product-categories/${cat.id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (data.success) {
      load();
    } else {
      alert(data.error ?? "Erreur lors de la suppression");
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (!form.image) {
        alert("Ajoutez une photo pour la catégorie");
        return;
      }

      const payload = {
        ...(editing ? {} : { id: form.id }),
        labelFr: form.labelFr,
        labelAr: form.labelAr || undefined,
        image: form.image,
        sortOrder: form.sortOrder,
        isActive: form.isActive,
      };

      const res = await fetch(
        editing
          ? `/api/admin/product-categories/${editing.id}`
          : "/api/admin/product-categories",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();
      if (data.success) {
        setModalOpen(false);
        load();
      } else {
        alert(data.error ?? "Erreur lors de l'enregistrement");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Catégories produits
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Gérez les catégories du catalogue (filtres, navigation, fiches
            produit)
          </p>
        </div>
        <button onClick={openCreate} className="admin-btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Nouvelle catégorie
        </button>
      </div>

      {loading ? (
        <p className="text-slate-500">Chargement...</p>
      ) : categories.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
          <p className="text-slate-500 mb-4">Aucune catégorie produit</p>
          <button onClick={openCreate} className="admin-btn-primary">
            Créer la première catégorie
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className={`bg-white rounded-xl border overflow-hidden ${
                cat.isActive ? "border-slate-200" : "border-slate-200 opacity-60"
              }`}
            >
              <div className="relative h-32 bg-slate-100">
                <Image
                  src={cat.image}
                  alt={cat.labelFr}
                  fill
                  className="object-cover"
                  unoptimized={cat.image.startsWith("/uploads/")}
                />
                {!cat.isActive && (
                  <span className="absolute top-2 right-2 text-xs bg-slate-800 text-white px-2 py-0.5 rounded">
                    Masquée
                  </span>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-slate-900">{cat.labelFr}</h3>
                {cat.labelAr && (
                  <p className="text-sm text-slate-500 mt-0.5" dir="rtl">
                    {cat.labelAr}
                  </p>
                )}
                <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                  <Package className="w-3.5 h-3.5" />
                  {cat.productCount} produit{cat.productCount > 1 ? "s" : ""}
                  <span className="mx-1">·</span>
                  Ordre : {cat.sortOrder}
                </div>
                <p className="text-xs text-slate-400 mt-1 font-mono">{cat.id}</p>
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => openEdit(cat)}
                    className="admin-btn-secondary flex-1 flex items-center justify-center gap-1 text-sm"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Modifier
                  </button>
                  <button
                    onClick={() => handleDelete(cat)}
                    className="admin-btn-secondary text-red-600 hover:bg-red-50 flex items-center justify-center px-3"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Modifier la catégorie" : "Nouvelle catégorie produit"}
        wide
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {!editing && (
            <AdminField label="Identifiant (slug) *">
              <input
                className="admin-input"
                value={form.id}
                onChange={(e) =>
                  setForm({ ...form, id: e.target.value.toLowerCase() })
                }
                placeholder="ex: serrures, lecteurs..."
                required
                pattern="[a-z0-9-]+"
              />
              <p className="text-xs text-slate-400 mt-1">
                Utilisé dans les URLs : /products?category=
                {form.id || "slug"}
              </p>
            </AdminField>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <AdminField label="Nom (FR) *">
              <input
                className="admin-input"
                value={form.labelFr}
                onChange={(e) => setForm({ ...form, labelFr: e.target.value })}
                required
              />
            </AdminField>
            <AdminField label="Nom (AR)">
              <input
                className="admin-input"
                dir="rtl"
                value={form.labelAr}
                onChange={(e) => setForm({ ...form, labelAr: e.target.value })}
              />
            </AdminField>
          </div>

          <AdminField label="Ordre d'affichage">
            <input
              type="number"
              min={0}
              className="admin-input"
              value={form.sortOrder}
              onChange={(e) =>
                setForm({ ...form, sortOrder: Number(e.target.value) })
              }
            />
          </AdminField>

          <AdminMediaField
            label="Photo de la catégorie *"
            urls={form.image ? [form.image] : []}
            onChange={(urls) => setForm({ ...form, image: urls[0] ?? "" })}
            folder="categories"
            hint="Affichée sur la page Catégories et dans le catalogue"
          />

          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="rounded border-slate-300"
            />
            Visible dans le catalogue
          </label>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="admin-btn-secondary"
            >
              Annuler
            </button>
            <button type="submit" disabled={saving} className="admin-btn-primary">
              {saving ? "Enregistrement..." : editing ? "Mettre à jour" : "Créer"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
