"use client";

import { useEffect, useState, FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { formatDZD, formatDate } from "./AdminUtils";
import AdminModal, { AdminField } from "./AdminModal";

interface Entry {
  id: string;
  type: string;
  category: string;
  description: string;
  amount: number;
  entryDate: string;
  reference: string | null;
}

interface Summary {
  revenue: number;
  expenses: number;
  refunds: number;
  netRevenue: number;
  profit: number;
}

const emptyForm = {
  type: "expense" as "revenue" | "expense" | "refund",
  category: "",
  description: "",
  amount: 0,
  entryDate: new Date().toISOString().split("T")[0],
  reference: "",
};

export default function AdminAccounting() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Entry | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = () => {
    Promise.all([
      fetch("/api/admin/accounting").then((r) => r.json()),
      fetch("/api/admin/accounting?view=summary").then((r) => r.json()),
    ]).then(([entriesRes, summaryRes]) => {
      if (entriesRes.success) setEntries(entriesRes.data);
      if (summaryRes.success) setSummary(summaryRes.data);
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

  const openEdit = (entry: Entry) => {
    setEditing(entry);
    setForm({
      type: entry.type as "revenue" | "expense" | "refund",
      category: entry.category,
      description: entry.description,
      amount: entry.amount,
      entryDate: entry.entryDate,
      reference: entry.reference ?? "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        reference: form.reference || undefined,
      };

      const url = editing
        ? `/api/admin/accounting/${editing.id}`
        : "/api/admin/accounting";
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
    if (!confirm("Supprimer cette écriture ?")) return;
    await fetch(`/api/admin/accounting/${id}`, { method: "DELETE" });
    load();
  };

  const typeColors: Record<string, string> = {
    revenue: "text-green-600",
    expense: "text-red-600",
    refund: "text-orange-600",
  };

  const typeLabels: Record<string, string> = {
    revenue: "Revenu",
    expense: "Dépense",
    refund: "Remboursement",
  };

  if (loading) return <p className="text-slate-500">Chargement...</p>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Comptabilité</h1>
        <button onClick={openCreate} className="admin-btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouvelle écriture
        </button>
      </div>

      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Revenus", value: summary.revenue, color: "text-green-600" },
            { label: "Dépenses", value: summary.expenses, color: "text-red-600" },
            { label: "Remboursements", value: summary.refunds, color: "text-orange-600" },
            { label: "Bénéfice net", value: summary.profit, color: "text-blue-600" },
          ].map((s) => (
            <div key={s.label} className="admin-stat">
              <p className="text-xs text-slate-500">{s.label}</p>
              <p className={`text-xl font-bold mt-1 ${s.color}`}>
                {formatDZD(s.value)}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="admin-card overflow-x-auto">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Catégorie</th>
              <th>Description</th>
              <th>Montant</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.id}>
                <td>{formatDate(entry.entryDate)}</td>
                <td className={typeColors[entry.type] ?? ""}>
                  {typeLabels[entry.type] ?? entry.type}
                </td>
                <td>{entry.category}</td>
                <td className="max-w-xs truncate">{entry.description}</td>
                <td className="font-medium">{formatDZD(entry.amount)}</td>
                <td>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEdit(entry)}
                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(entry.id)}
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
        title={editing ? "Modifier l'écriture" : "Nouvelle écriture"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AdminField label="Type">
              <select
                className="admin-input"
                value={form.type}
                onChange={(e) =>
                  setForm({
                    ...form,
                    type: e.target.value as "revenue" | "expense" | "refund",
                  })
                }
              >
                <option value="revenue">Revenu</option>
                <option value="expense">Dépense</option>
                <option value="refund">Remboursement</option>
              </select>
            </AdminField>
            <AdminField label="Catégorie">
              <input
                className="admin-input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                required
              />
            </AdminField>
            <AdminField label="Montant (DZD)">
              <input
                type="number"
                className="admin-input"
                value={form.amount}
                onChange={(e) =>
                  setForm({ ...form, amount: parseInt(e.target.value) || 0 })
                }
                min={1}
                required
              />
            </AdminField>
            <AdminField label="Date">
              <input
                type="date"
                className="admin-input"
                value={form.entryDate}
                onChange={(e) =>
                  setForm({ ...form, entryDate: e.target.value })
                }
                required
              />
            </AdminField>
          </div>
          <AdminField label="Description">
            <input
              className="admin-input"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              required
            />
          </AdminField>
          <AdminField label="Référence (optionnel)">
            <input
              className="admin-input"
              value={form.reference}
              onChange={(e) => setForm({ ...form, reference: e.target.value })}
            />
          </AdminField>
          <div className="flex gap-3">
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
