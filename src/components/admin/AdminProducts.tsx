"use client";

import { useEffect, useState, FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { formatDZD } from "./AdminUtils";
import AdminModal, { AdminField } from "./AdminModal";
import AdminMediaField from "./AdminMediaField";
import { parseYoutubeId } from "@/lib/youtube";

interface Product {
  id: string;
  nameFr: string;
  nameAr: string | null;
  price: number;
  category: string;
  frequency: string | null;
  hasRfidSelector: boolean;
  images: string[];
  videos: string[];
  tutorialYoutubeUrl: string | null;
  stockQuantity: number;
  isInStock: boolean;
  descriptionFr: string;
  descriptionAr: string | null;
  specs: Record<string, string>;
  compatibility: string[];
  isNew: boolean;
}

const emptyForm = {
  id: "",
  nameFr: "",
  nameAr: "",
  price: 0,
  category: "serrures",
  frequency: "",
  hasRfidSelector: false,
  imageUrls: [] as string[],
  videoUrls: [] as string[],
  tutorialYoutubeUrl: "",
  stockQuantity: 0,
  descriptionFr: "",
  descriptionAr: "",
  specs: "",
  compatibility: "",
  isNew: false,
};

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [productCategories, setProductCategories] = useState<
    { id: string; labelFr: string }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [stockFilter, setStockFilter] = useState<"all" | "instock" | "out">(
    "all"
  );

  const load = () => {
    Promise.all([
      fetch("/api/admin/products"),
      fetch("/api/admin/product-categories"),
    ])
      .then(async ([productsRes, categoriesRes]) => {
        const productsData = await productsRes.json();
        const categoriesData = await categoriesRes.json();
        if (productsData.success) setProducts(productsData.data);
        if (categoriesData.success) {
          setProductCategories(
            categoriesData.data.map((c: { id: string; labelFr: string }) => ({
              id: c.id,
              labelFr: c.labelFr,
            }))
          );
        }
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

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      id: p.id,
      nameFr: p.nameFr,
      nameAr: p.nameAr ?? "",
      price: p.price,
      category: p.category,
      frequency: p.frequency ?? "",
      hasRfidSelector: p.hasRfidSelector,
      imageUrls: p.images,
      videoUrls: p.videos ?? [],
      tutorialYoutubeUrl: p.tutorialYoutubeUrl ?? "",
      stockQuantity: p.stockQuantity,
      descriptionFr: p.descriptionFr,
      descriptionAr: p.descriptionAr ?? "",
      specs: Object.entries(p.specs)
        .map(([k, v]) => `${k}: ${v}`)
        .join("\n"),
      compatibility: p.compatibility.join(", "),
      isNew: p.isNew,
    });
    setModalOpen(true);
  };

  const parseSpecs = (text: string) => {
    const specs: Record<string, string> = {};
    text.split("\n").forEach((line) => {
      const [key, ...rest] = line.split(":");
      if (key?.trim() && rest.length) specs[key.trim()] = rest.join(":").trim();
    });
    return specs;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (form.imageUrls.length === 0) {
        alert("Ajoutez au moins une photo");
        return;
      }

      const payload = {
        id: form.id,
        nameFr: form.nameFr,
        nameAr: form.nameAr || undefined,
        price: form.price,
        category: form.category,
        frequency: form.frequency || undefined,
        hasRfidSelector: form.hasRfidSelector,
        images: form.imageUrls,
        videos: form.videoUrls,
        tutorialYoutubeUrl: form.tutorialYoutubeUrl.trim() || undefined,
        stockQuantity: form.stockQuantity,
        descriptionFr: form.descriptionFr,
        descriptionAr: form.descriptionAr || undefined,
        specs: parseSpecs(form.specs),
        compatibility: form.compatibility
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        isNew: form.isNew,
      };

      const url = editing
        ? `/api/admin/products/${editing.id}`
        : "/api/admin/products";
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
    if (!confirm("Supprimer ce produit définitivement ?")) return;
    await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    load();
  };

  if (loading) return <p className="text-slate-500">Chargement...</p>;

  const filteredProducts = products.filter((p) => {
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.nameFr.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q);

    const matchesStock =
      stockFilter === "all" ||
      (stockFilter === "instock" && p.isInStock) ||
      (stockFilter === "out" && !p.isInStock);

    return matchesQuery && matchesStock;
  });

  return (
    <div className="space-y-4">
      <div className="admin-toolbar">
        <div>
          <h1 className="admin-toolbar-title">Produits</h1>
          <p className="text-sm text-slate-500 mt-1">
            Liste style WooCommerce, optimisee pour edition rapide.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <input
            className="admin-input w-64"
            placeholder="Rechercher nom, ID, categorie..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            className="admin-input w-auto"
            value={stockFilter}
            onChange={(e) =>
              setStockFilter(e.target.value as "all" | "instock" | "out")
            }
          >
            <option value="all">Tous les stocks</option>
            <option value="instock">En stock</option>
            <option value="out">Rupture</option>
          </select>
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
              <th>Visuel</th>
              <th>Catégorie</th>
              <th>Prix</th>
              <th>Stock</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((p) => (
              <tr key={p.id}>
                <td>
                  <p className="font-medium text-slate-900">{p.nameFr}</p>
                  <p className="text-xs text-slate-500 font-mono">{p.id}</p>
                </td>
                <td>
                  <div className="w-11 h-11 rounded-md border border-slate-200 overflow-hidden bg-slate-100">
                    {p.images?.[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.images[0]}
                        alt={p.nameFr}
                        className="w-full h-full object-cover"
                      />
                    ) : null}
                  </div>
                </td>
                <td>
                  <span className="admin-chip">{p.category}</span>
                </td>
                <td>{formatDZD(p.price)}</td>
                <td>
                  <p className="font-semibold">{p.stockQuantity}</p>
                  {p.stockQuantity <= 5 && p.stockQuantity > 0 && (
                    <p className="text-xs text-amber-600">Stock faible</p>
                  )}
                </td>
                <td>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      p.isInStock
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {p.isInStock ? "En stock" : "Rupture"}
                  </span>
                </td>
                <td>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEdit(p)}
                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                      title="Modifier"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                      title="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredProducts.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center text-slate-500 py-6">
                  Aucun produit pour ce filtre.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Modifier le produit" : "Nouveau produit"}
        wide
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {!editing && (
            <AdminField label="ID unique (slug)">
              <input
                className="admin-input"
                value={form.id}
                onChange={(e) => setForm({ ...form, id: e.target.value })}
                placeholder="ex: serrure-12v-pro"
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
            <AdminField label="Prix (DZD)">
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
            <AdminField label="Stock">
              <input
                type="number"
                className="admin-input"
                value={form.stockQuantity}
                onChange={(e) =>
                  setForm({
                    ...form,
                    stockQuantity: parseInt(e.target.value) || 0,
                  })
                }
                min={0}
                required
              />
            </AdminField>
            <AdminField label="Catégorie">
              <select
                className="admin-input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {productCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.labelFr}
                  </option>
                ))}
              </select>
            </AdminField>
            <AdminField label="Fréquence RFID">
              <input
                className="admin-input"
                value={form.frequency}
                onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                placeholder="125kHz ou 13.56MHz"
              />
            </AdminField>
          </div>
          <AdminField label="Description (FR)">
            <textarea
              className="admin-input h-24 py-2"
              value={form.descriptionFr}
              onChange={(e) =>
                setForm({ ...form, descriptionFr: e.target.value })
              }
              required
            />
          </AdminField>
          <AdminField label="Description (AR)">
            <textarea
              className="admin-input h-24 py-2"
              value={form.descriptionAr}
              onChange={(e) =>
                setForm({ ...form, descriptionAr: e.target.value })
              }
              dir="rtl"
            />
          </AdminField>
          <AdminMediaField
            label="Photos du produit"
            urls={form.imageUrls}
            onChange={(urls) => setForm({ ...form, imageUrls: urls })}
            folder="products"
            acceptImages
            hint="Uploadez ou collez des URLs d'images (JPG, PNG, WebP)"
          />

          <AdminMediaField
            label="Vidéos du produit (optionnel)"
            urls={form.videoUrls}
            onChange={(urls) => setForm({ ...form, videoUrls: urls })}
            folder="products"
            acceptImages={false}
            acceptVideos
            hint="Vidéos MP4/WebM ou liens YouTube affichés dans la galerie"
          />

          <AdminField label="Vidéo tutoriel YouTube (section tuto produit)">
            <input
              className="admin-input font-mono text-sm"
              value={form.tutorialYoutubeUrl}
              onChange={(e) =>
                setForm({ ...form, tutorialYoutubeUrl: e.target.value })
              }
              placeholder="https://www.youtube.com/watch?v=..."
            />
            {form.tutorialYoutubeUrl && (
              <p
                className={`text-xs mt-1 ${
                  parseYoutubeId(form.tutorialYoutubeUrl)
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {parseYoutubeId(form.tutorialYoutubeUrl)
                  ? "✓ Section tutoriel activée sur la fiche produit"
                  : "✗ Lien YouTube invalide — la section ne s'affichera pas"}
              </p>
            )}
            {!form.tutorialYoutubeUrl && (
              <p className="text-xs text-slate-400 mt-1">
                Laissez vide pour masquer la section tutoriel
              </p>
            )}
          </AdminField>

          <AdminField label="Spécifications (clé: valeur, une par ligne)">
            <textarea
              className="admin-input h-20 py-2 font-mono text-xs"
              value={form.specs}
              onChange={(e) => setForm({ ...form, specs: e.target.value })}
              placeholder={"voltage: 12V DC\nipRating: IP65"}
            />
          </AdminField>
          <AdminField label="Compatibilité (séparée par virgules)">
            <input
              className="admin-input"
              value={form.compatibility}
              onChange={(e) =>
                setForm({ ...form, compatibility: e.target.value })
              }
              placeholder="12V, IP65, CE"
            />
          </AdminField>
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.hasRfidSelector}
                onChange={(e) =>
                  setForm({ ...form, hasRfidSelector: e.target.checked })
                }
              />
              Sélecteur RFID
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isNew}
                onChange={(e) => setForm({ ...form, isNew: e.target.checked })}
              />
              Nouveau produit
            </label>
          </div>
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
