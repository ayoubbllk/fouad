"use client";

import { useEffect, useState, FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { formatDate } from "./AdminUtils";
import AdminModal, { AdminField } from "./AdminModal";
import AdminMediaField from "./AdminMediaField";
import { parseYoutubeId } from "@/lib/youtube";

interface BlogPost {
  id: string;
  slug: string;
  titleFr: string;
  titleAr: string | null;
  excerptFr: string;
  excerptAr: string | null;
  category: string;
  readTime: string;
  publishedAt: string;
  image: string;
  galleryImages: string[];
  videos: string[];
  youtubeUrl: string | null;
  contentFr: string[];
  contentAr: string[] | null;
  isPublished: boolean;
}

interface BlogListItem {
  id: string;
  slug: string;
  titleFr: string;
  category: string;
  publishedAt: string;
  isPublished: boolean;
}

const emptyForm = {
  slug: "",
  titleFr: "",
  titleAr: "",
  excerptFr: "",
  excerptAr: "",
  category: "",
  readTime: "5 min",
  publishedAt: new Date().toISOString().split("T")[0],
  coverImage: "",
  galleryImages: [] as string[],
  videoUrls: [] as string[],
  youtubeUrl: "",
  contentFr: "",
  contentAr: "",
  isPublished: true,
};

export default function AdminBlog() {
  const [posts, setPosts] = useState<BlogListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = () => {
    fetch("/api/admin/blog")
      .then((r) => r.json())
      .then((res) => {
        if (res.success) setPosts(res.data);
        setLoading(false);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = async (id: string) => {
    const res = await fetch(`/api/admin/blog/${id}`);
    const data = await res.json();
    if (!data.success) return;

    const post: BlogPost = data.data;
    setEditing(post);
    setForm({
      slug: post.slug,
      titleFr: post.titleFr,
      titleAr: post.titleAr ?? "",
      excerptFr: post.excerptFr,
      excerptAr: post.excerptAr ?? "",
      category: post.category,
      readTime: post.readTime,
      publishedAt: post.publishedAt,
      coverImage: post.image,
      galleryImages: post.galleryImages ?? [],
      videoUrls: post.videos ?? [],
      youtubeUrl: post.youtubeUrl ?? "",
      contentFr: post.contentFr.join("\n\n"),
      contentAr: post.contentAr?.join("\n\n") ?? "",
      isPublished: post.isPublished,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (!form.coverImage) {
        alert("Ajoutez une image de couverture");
        return;
      }

      const payload = {
        slug: form.slug,
        titleFr: form.titleFr,
        titleAr: form.titleAr || undefined,
        excerptFr: form.excerptFr,
        excerptAr: form.excerptAr || undefined,
        category: form.category,
        readTime: form.readTime,
        publishedAt: form.publishedAt,
        image: form.coverImage,
        galleryImages: form.galleryImages,
        videos: form.videoUrls,
        youtubeUrl: form.youtubeUrl.trim() || undefined,
        contentFr: form.contentFr.split("\n\n").filter(Boolean),
        contentAr: form.contentAr
          ? form.contentAr.split("\n\n").filter(Boolean)
          : undefined,
        isPublished: form.isPublished,
      };

      const url = editing
        ? `/api/admin/blog/${editing.id}`
        : "/api/admin/blog";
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
    if (!confirm("Supprimer cet article ?")) return;
    await fetch(`/api/admin/blog/${id}`, { method: "DELETE" });
    load();
  };

  const togglePublish = async (id: string, isPublished: boolean) => {
    await fetch(`/api/admin/blog/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !isPublished }),
    });
    load();
  };

  if (loading) return <p className="text-slate-500">Chargement...</p>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Blog</h1>
        <button onClick={openCreate} className="admin-btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouvel article
        </button>
      </div>

      <div className="admin-card overflow-x-auto">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Titre</th>
              <th>Slug</th>
              <th>Catégorie</th>
              <th>Date</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id}>
                <td className="font-medium max-w-xs truncate">
                  {post.titleFr}
                </td>
                <td className="font-mono text-xs">{post.slug}</td>
                <td>{post.category}</td>
                <td>{formatDate(post.publishedAt)}</td>
                <td>
                  <button
                    onClick={() => togglePublish(post.id, post.isPublished)}
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      post.isPublished
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {post.isPublished ? "Publié" : "Brouillon"}
                  </button>
                </td>
                <td>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEdit(post.id)}
                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(post.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Modifier l'article" : "Nouvel article"}
        wide
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AdminField label="Slug (URL)">
              <input
                className="admin-input font-mono text-sm"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                required
              />
            </AdminField>
            <AdminField label="Catégorie">
              <input
                className="admin-input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="RFID, Installation..."
                required
              />
            </AdminField>
            <AdminField label="Titre (FR)">
              <input
                className="admin-input"
                value={form.titleFr}
                onChange={(e) => setForm({ ...form, titleFr: e.target.value })}
                required
              />
            </AdminField>
            <AdminField label="Titre (AR)">
              <input
                className="admin-input"
                value={form.titleAr}
                onChange={(e) => setForm({ ...form, titleAr: e.target.value })}
                dir="rtl"
              />
            </AdminField>
            <AdminField label="Temps de lecture">
              <input
                className="admin-input"
                value={form.readTime}
                onChange={(e) => setForm({ ...form, readTime: e.target.value })}
                placeholder="6 min"
                required
              />
            </AdminField>
            <AdminField label="Date de publication">
              <input
                type="date"
                className="admin-input"
                value={form.publishedAt}
                onChange={(e) =>
                  setForm({ ...form, publishedAt: e.target.value })
                }
                required
              />
            </AdminField>
          </div>
          <AdminField label="Extrait (FR)">
            <textarea
              className="admin-input h-16 py-2"
              value={form.excerptFr}
              onChange={(e) => setForm({ ...form, excerptFr: e.target.value })}
              required
            />
          </AdminField>
          <AdminMediaField
            label="Image de couverture"
            urls={form.coverImage ? [form.coverImage] : []}
            onChange={(urls) =>
              setForm({ ...form, coverImage: urls[urls.length - 1] ?? "" })
            }
            folder="blog"
            acceptImages
          />

          <AdminMediaField
            label="Galerie photos (optionnel)"
            urls={form.galleryImages}
            onChange={(urls) => setForm({ ...form, galleryImages: urls })}
            folder="blog"
            acceptImages
          />

          <AdminMediaField
            label="Vidéos (optionnel)"
            urls={form.videoUrls}
            onChange={(urls) => setForm({ ...form, videoUrls: urls })}
            folder="blog"
            acceptImages={false}
            acceptVideos
          />

          <AdminField label="Vidéo YouTube intégrée (optionnel)">
            <input
              className="admin-input font-mono text-sm"
              value={form.youtubeUrl}
              onChange={(e) =>
                setForm({ ...form, youtubeUrl: e.target.value })
              }
              placeholder="https://www.youtube.com/watch?v=..."
            />
            {form.youtubeUrl && (
              <p
                className={`text-xs mt-1 ${
                  parseYoutubeId(form.youtubeUrl)
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {parseYoutubeId(form.youtubeUrl)
                  ? "✓ Vidéo affichée dans l'article"
                  : "✗ Lien invalide"}
              </p>
            )}
          </AdminField>

          <AdminField label="Contenu (FR) — paragraphes séparés par une ligne vide">
            <textarea
              className="admin-input h-40 py-2"
              value={form.contentFr}
              onChange={(e) => setForm({ ...form, contentFr: e.target.value })}
              required
            />
          </AdminField>
          <AdminField label="Contenu (AR)">
            <textarea
              className="admin-input h-40 py-2"
              value={form.contentAr}
              onChange={(e) => setForm({ ...form, contentAr: e.target.value })}
              dir="rtl"
            />
          </AdminField>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) =>
                setForm({ ...form, isPublished: e.target.checked })
              }
            />
            Publier immédiatement
          </label>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="admin-btn-primary" disabled={saving}>
              {saving ? "..." : editing ? "Mettre à jour" : "Créer"}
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
