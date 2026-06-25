"use client";

import { useEffect, useState, FormEvent } from "react";
import Image from "next/image";
import { Pencil, Plus, Trash2, GripVertical } from "lucide-react";
import AdminModal, { AdminField } from "./AdminModal";
import AdminMediaField from "./AdminMediaField";
import { CATEGORY_ICON_OPTIONS, getHomeCategoryIcon } from "@/data/home-icons";

interface HomeCategory {
  id: string;
  labelFr: string;
  labelAr: string | null;
  subFr: string;
  subAr: string | null;
  href: string;
  image: string;
  icon: string;
  sortOrder: number;
  isActive: boolean;
}

const emptyForm = {
  id: "",
  labelFr: "",
  labelAr: "",
  subFr: "",
  subAr: "",
  href: "/products?category=",
  image: "",
  icon: "Grid3x3",
  sortOrder: 0,
  isActive: true,
};

const HREF_PRESETS = [
  { value: "/products?category=lecteurs", label: "Lecteurs" },
  { value: "/products?category=digicodes", label: "Digicodes" },
  { value: "/products?category=serrures", label: "Serrures" },
  { value: "/products?category=alimentations", label: "Alimentations" },
  { value: "/products?category=accessoires", label: "Accessoires" },
  { value: "/products", label: "Tous les produits" },
  { value: "/services", label: "Services" },
];

export default function AdminCategories() {
  const [categories, setCategories] = useState<HomeCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<HomeCategory | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = () => {
    fetch("/api/admin/categories")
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
    setForm({
      ...emptyForm,
      sortOrder: categories.length,
    });
    setModalOpen(true);
  };

  const openEdit = (cat: HomeCategory) => {
    setEditing(cat);
    setForm({
      id: cat.id,
      labelFr: cat.labelFr,
      labelAr: cat.labelAr ?? "",
      subFr: cat.subFr,
      subAr: cat.subAr ?? "",
      href: cat.href,
      image: cat.image,
      icon: cat.icon,
      sortOrder: cat.sortOrder,
      isActive: cat.isActive,
    });
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer cette catégorie ?")) return;

    const res = await fetch(`/api/admin/categories/${id}`, {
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
        subFr: form.subFr,
        subAr: form.subAr || undefined,
        href: form.href,
        image: form.image,
        icon: form.icon,
        sortOrder: form.sortOrder,
        isActive: form.isActive,
      };

      const res = await fetch(
        editing ? `/api/admin/categories/${editing.id}` : "/api/admin/categories",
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

  const IconPreview = getHomeCategoryIcon(form.icon);

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Catégories accueil
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Gérez les univers produits affichés sur la page d&apos;accueil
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
          <p className="text-slate-500 mb-4">Aucune catégorie configurée</p>
          <button onClick={openCreate} className="admin-btn-primary">
            Créer la première catégorie
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((cat) => {
            const Icon = getHomeCategoryIcon(cat.icon);
            return (
              <div
                key={cat.id}
                className={`bg-white rounded-xl border overflow-hidden ${
                  cat.isActive ? "border-slate-200" : "border-slate-200 opacity-60"
                }`}
              >
                <div className="relative h-36 bg-slate-100">
                  <Image
                    src={cat.image}
                    alt={cat.labelFr}
                    fill
                    className="object-cover"
                    unoptimized={cat.image.startsWith("/uploads/")}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 to-transparent" />
                  <div className="absolute bottom-3 left-3 flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-white font-semibold text-sm">
                        {cat.labelFr}
                      </p>
                      <p className="text-white/70 text-xs">{cat.subFr}</p>
                    </div>
                  </div>
                  {!cat.isActive && (
                    <span className="absolute top-2 right-2 text-xs bg-slate-800 text-white px-2 py-0.5 rounded">
                      Masquée
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                    <GripVertical className="w-3 h-3" />
                    Ordre : {cat.sortOrder}
                    <span className="mx-1">·</span>
                    <span className="truncate">{cat.href}</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEdit(cat)}
                      className="admin-btn-secondary flex-1 flex items-center justify-center gap-1 text-sm"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Modifier
                    </button>
                    <button
                      onClick={() => handleDelete(cat.id)}
                      className="admin-btn-secondary text-red-600 hover:bg-red-50 flex items-center justify-center px-3"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Modifier la catégorie" : "Nouvelle catégorie"}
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
                placeholder="ex: badges, digicodes..."
                required
                pattern="[a-z0-9-]+"
              />
            </AdminField>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <AdminField label="Titre (FR) *">
              <input
                className="admin-input"
                value={form.labelFr}
                onChange={(e) => setForm({ ...form, labelFr: e.target.value })}
                required
              />
            </AdminField>
            <AdminField label="Titre (AR)">
              <input
                className="admin-input"
                dir="rtl"
                value={form.labelAr}
                onChange={(e) => setForm({ ...form, labelAr: e.target.value })}
              />
            </AdminField>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <AdminField label="Sous-titre (FR) *">
              <input
                className="admin-input"
                value={form.subFr}
                onChange={(e) => setForm({ ...form, subFr: e.target.value })}
                placeholder="ex: 125 kHz · 13,56 MHz"
                required
              />
            </AdminField>
            <AdminField label="Sous-titre (AR)">
              <input
                className="admin-input"
                dir="rtl"
                value={form.subAr}
                onChange={(e) => setForm({ ...form, subAr: e.target.value })}
              />
            </AdminField>
          </div>

          <AdminField label="Lien de destination *">
            <select
              className="admin-input mb-2"
              value={
                HREF_PRESETS.some((p) => p.value === form.href)
                  ? form.href
                  : "__custom__"
              }
              onChange={(e) => {
                if (e.target.value !== "__custom__") {
                  setForm({ ...form, href: e.target.value });
                }
              }}
            >
              {HREF_PRESETS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
              <option value="__custom__">Lien personnalisé...</option>
            </select>
            <input
              className="admin-input"
              value={form.href}
              onChange={(e) => setForm({ ...form, href: e.target.value })}
              placeholder="/products?category=lecteurs"
              required
            />
          </AdminField>

          <div className="grid sm:grid-cols-2 gap-4">
            <AdminField label="Icône">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                  <IconPreview className="w-5 h-5 text-slate-600" />
                </div>
                <select
                  className="admin-input flex-1"
                  value={form.icon}
                  onChange={(e) => setForm({ ...form, icon: e.target.value })}
                >
                  {CATEGORY_ICON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </AdminField>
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
          </div>

          <AdminMediaField
            label="Photo de la catégorie *"
            urls={form.image ? [form.image] : []}
            onChange={(urls) => setForm({ ...form, image: urls[0] ?? "" })}
            folder="categories"
            hint="Cette image s'affiche en fond sur la page d'accueil"
          />

          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="rounded border-slate-300"
            />
            Visible sur la page d&apos;accueil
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
