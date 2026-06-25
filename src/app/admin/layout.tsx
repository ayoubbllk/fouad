import type { Metadata } from "next";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { getAdminFromSession } from "@/lib/api/auth";
import "./admin.css";

export const metadata: Metadata = {
  title: "Admin — Hi Tech & Accessories",
  robots: "noindex",
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getAdminFromSession();

  if (!admin) {
    return <div className="min-h-screen bg-slate-50">{children}</div>;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />
      <main className="flex-1 p-6 lg:p-8 overflow-auto">{children}</main>
    </div>
  );
}
