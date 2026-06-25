"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatDZD } from "./AdminUtils";
import {
  Package,
  ShoppingCart,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";

interface DashboardData {
  orders: {
    total: number;
    pending: number;
    delivered: number;
    revenue: number;
  };
  stock: {
    totalProducts: number;
    inStock: number;
    outOfStock: number;
    lowStock: number;
  };
  accounting: {
    revenue: number;
    expenses: number;
    profit: number;
    netRevenue: number;
  };
  counts: { products: number; blogPosts: number };
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then((r) => r.json())
      .then((res) => {
        if (res.success) setData(res.data);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <p className="text-slate-500">Chargement...</p>;
  }

  if (!data) {
    return <p className="text-red-600">Erreur de chargement</p>;
  }

  const stats = [
    {
      label: "Chiffre d'affaires",
      value: formatDZD(data.accounting.netRevenue),
      icon: TrendingUp,
      color: "text-green-600 bg-green-50",
    },
    {
      label: "Commandes",
      value: data.orders.total.toString(),
      sub: `${data.orders.pending} en attente`,
      icon: ShoppingCart,
      color: "text-blue-600 bg-blue-50",
    },
    {
      label: "Produits",
      value: data.counts.products.toString(),
      sub: `${data.stock.outOfStock} en rupture`,
      icon: Package,
      color: "text-purple-600 bg-purple-50",
    },
    {
      label: "Stock faible",
      value: data.stock.lowStock.toString(),
      sub: "≤ 5 unités",
      icon: AlertTriangle,
      color: "text-orange-600 bg-orange-50",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="admin-toolbar">
        <div>
          <h1 className="admin-toolbar-title">Tableau de bord</h1>
          <p className="text-sm text-slate-500 mt-1">
            Vue globale de la boutique et raccourcis de gestion.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/orders" className="admin-btn-primary">
            Voir les commandes
          </Link>
          <Link href="/admin/products" className="admin-btn-secondary">
            Gérer les produits
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="admin-kpi">
            <div className="flex items-center gap-3 mb-3">
              <div className={`p-2 rounded-lg ${s.color}`}>
                <s.icon className="w-5 h-5" />
              </div>
              <span className="admin-kpi-label">{s.label}</span>
            </div>
            <p className="admin-kpi-value">{s.value}</p>
            {s.sub && (
              <p className="admin-kpi-sub">{s.sub}</p>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="admin-surface p-5">
          <h2 className="font-semibold text-slate-900 mb-4">
            Comptabilité
          </h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">Revenus</dt>
              <dd className="font-medium text-green-600">
                {formatDZD(data.accounting.revenue)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Dépenses</dt>
              <dd className="font-medium text-red-600">
                {formatDZD(data.accounting.expenses)}
              </dd>
            </div>
            <div className="flex justify-between border-t pt-3">
              <dt className="font-semibold text-slate-900">Bénéfice net</dt>
              <dd className="font-bold text-slate-900">
                {formatDZD(data.accounting.profit)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="admin-surface p-5">
          <h2 className="font-semibold text-slate-900 mb-4">
            Inventaire
          </h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">En stock</dt>
              <dd className="font-medium">{data.stock.inStock}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Rupture</dt>
              <dd className="font-medium text-red-600">
                {data.stock.outOfStock}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Articles blog</dt>
              <dd className="font-medium">{data.counts.blogPosts}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Commandes livrées</dt>
              <dd className="font-medium">{data.orders.delivered}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="admin-surface p-5">
        <h2 className="font-semibold text-slate-900 mb-3">Acces rapides</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
          <Link
            href="/admin/orders?status=pending"
            className="rounded-lg border border-slate-200 p-3 hover:bg-slate-50 flex items-center justify-between"
          >
            <span>{data.orders.pending} commandes en attente</span>
            <ArrowRight className="w-4 h-4 text-slate-500" />
          </Link>
          <Link
            href="/admin/stock"
            className="rounded-lg border border-slate-200 p-3 hover:bg-slate-50 flex items-center justify-between"
          >
            <span>{data.stock.lowStock} produits en stock faible</span>
            <ArrowRight className="w-4 h-4 text-slate-500" />
          </Link>
          <Link
            href="/admin/products"
            className="rounded-lg border border-slate-200 p-3 hover:bg-slate-50 flex items-center justify-between"
          >
            <span>{data.counts.products} produits a verifier</span>
            <ArrowRight className="w-4 h-4 text-slate-500" />
          </Link>
        </div>
      </div>
    </div>
  );
}
