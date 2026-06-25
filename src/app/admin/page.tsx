import { redirect } from "next/navigation";
import { getAdminFromSession } from "@/lib/api/auth";
import AdminDashboard from "@/components/admin/AdminDashboard";

export default async function AdminPage() {
  const admin = await getAdminFromSession();
  if (!admin) redirect("/admin/login");

  return <AdminDashboard />;
}
