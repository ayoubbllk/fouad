import { redirect } from "next/navigation";
import { getAdminFromSession } from "@/lib/api/auth";
import AdminProducts from "@/components/admin/AdminProducts";

export default async function AdminProductsPage() {
  const admin = await getAdminFromSession();
  if (!admin) redirect("/admin/login");
  return <AdminProducts />;
}
