"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { formatDate } from "./AdminUtils";

type Tab = "messages" | "quotes" | "newsletter";

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  projectType: string;
  message: string;
  status: string;
  createdAt: string;
}

interface QuoteRequest {
  id: string;
  company: string;
  email: string;
  service: string;
  details: string;
  status: string;
  createdAt: string;
}

interface Subscriber {
  id: string;
  email: string;
  locale: string | null;
  createdAt: string;
}

const tabs: { id: Tab; label: string }[] = [
  { id: "messages", label: "Messages contact" },
  { id: "quotes", label: "Demandes de devis" },
  { id: "newsletter", label: "Newsletter" },
];

export default function AdminContacts() {
  const [tab, setTab] = useState<Tab>("messages");
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [quotes, setQuotes] = useState<QuoteRequest[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetch(`/api/admin/contacts?type=${tab}`)
      .then((r) => r.json())
      .then((res) => {
        if (res.success) {
          if (tab === "messages") setMessages(res.data);
          else if (tab === "quotes") setQuotes(res.data);
          else setSubscribers(res.data);
        }
        setLoading(false);
      });
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer cet élément ?")) return;
    await fetch(`/api/admin/contacts?type=${tab}&id=${id}`, {
      method: "DELETE",
    });
    load();
  };

  const updateStatus = async (id: string, status: string) => {
    await fetch("/api/admin/contacts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, type: tab, status }),
    });
    load();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Messages & Contacts</h1>

      <div className="flex gap-2 mb-6">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === t.id
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-slate-500">Chargement...</p>
      ) : tab === "messages" ? (
        <div className="space-y-4">
          {messages.length === 0 && (
            <p className="text-slate-500">Aucun message</p>
          )}
          {messages.map((m) => (
            <div key={m.id} className="admin-card">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <p className="font-semibold">{m.name}</p>
                  <p className="text-sm text-slate-500">
                    {m.email} {m.phone && `· ${m.phone}`}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {m.projectType} — {formatDate(m.createdAt)}
                  </p>
                  <p className="text-sm mt-3 text-slate-700">{m.message}</p>
                </div>
                <div className="flex flex-col gap-2 items-end shrink-0">
                  <select
                    value={m.status}
                    onChange={(e) => updateStatus(m.id, e.target.value)}
                    className="admin-input text-xs w-auto"
                  >
                    <option value="new">Nouveau</option>
                    <option value="read">Lu</option>
                    <option value="replied">Répondu</option>
                    <option value="archived">Archivé</option>
                  </select>
                  <button
                    onClick={() => handleDelete(m.id)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : tab === "quotes" ? (
        <div className="space-y-4">
          {quotes.length === 0 && (
            <p className="text-slate-500">Aucune demande</p>
          )}
          {quotes.map((q) => (
            <div key={q.id} className="admin-card">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <p className="font-semibold">{q.company}</p>
                  <p className="text-sm text-slate-500">{q.email}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Service: {q.service} — {formatDate(q.createdAt)}
                  </p>
                  <p className="text-sm mt-3 text-slate-700">{q.details}</p>
                </div>
                <div className="flex flex-col gap-2 items-end shrink-0">
                  <select
                    value={q.status}
                    onChange={(e) => updateStatus(q.id, e.target.value)}
                    className="admin-input text-xs w-auto"
                  >
                    <option value="new">Nouveau</option>
                    <option value="processing">En cours</option>
                    <option value="sent">Devis envoyé</option>
                    <option value="closed">Clôturé</option>
                  </select>
                  <button
                    onClick={() => handleDelete(q.id)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="admin-card overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Langue</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {subscribers.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-slate-500">
                    Aucun abonné
                  </td>
                </tr>
              )}
              {subscribers.map((s) => (
                <tr key={s.id}>
                  <td>{s.email}</td>
                  <td>{s.locale ?? "fr"}</td>
                  <td>{formatDate(s.createdAt)}</td>
                  <td>
                    <button
                      onClick={() => handleDelete(s.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
