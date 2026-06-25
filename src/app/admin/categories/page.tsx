import { redirect } from "next/navigation";
import { getAdminFromSession } from "@/lib/api/auth";
import AdminCategories from "@/components/admin/AdminCategories";

export default async function AdminCategoriesPage() {
  const admin = await getAdminFromSession();
  if (!admin) redirect("/admin/login");
  return <AdminCategories />;
}
