import { redirect } from "next/navigation";
import { getAdminFromSession } from "@/lib/api/auth";
import AdminProductCategories from "@/components/admin/AdminProductCategories";

export default async function AdminProductCategoriesPage() {
  const admin = await getAdminFromSession();
  if (!admin) redirect("/admin/login");
  return <AdminProductCategories />;
}
