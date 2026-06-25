"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Layers,
  ShoppingCart,
  Warehouse,
  FileText,
  Calculator,
  MessageSquare,
  LogOut,
  LayoutGrid,
  Tags,
  Star,
} from "lucide-react";

const nav = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/admin/products", label: "Produits", icon: Package },
  { href: "/admin/product-categories", label: "Catégories produits", icon: Tags },
  { href: "/admin/categories", label: "Catégories accueil", icon: LayoutGrid },
  { href: "/admin/kits", label: "Kits prêts", icon: Layers },
  { href: "/admin/orders", label: "Commandes", icon: ShoppingCart },
  { href: "/admin/stock", label: "Stock", icon: Warehouse },
  { href: "/admin/reviews", label: "Avis clients", icon: Star },
  { href: "/admin/blog", label: "Blog", icon: FileText },
  { href: "/admin/accounting", label: "Comptabilité", icon: Calculator },
  { href: "/admin/contacts", label: "Messages", icon: MessageSquare },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  const handleLogout = async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    window.location.href = "/admin/login";
  };

  return (
    <aside className="w-64 bg-slate-900 text-white min-h-screen flex flex-col shrink-0">
      <div className="p-6 border-b border-slate-700">
        <h1 className="font-bold text-lg">Hi Tech Admin</h1>
        <p className="text-xs text-slate-400 mt-1">Gestion e-commerce</p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {nav.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                active
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-slate-700">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-300 hover:bg-slate-800 hover:text-white w-full transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Déconnexion
        </button>
      </div>
    </aside>
  );
}
