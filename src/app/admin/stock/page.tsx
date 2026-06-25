import { redirect } from "next/navigation";
import { getAdminFromSession } from "@/lib/api/auth";
import AdminStock from "@/components/admin/AdminStock";

export default async function AdminStockPage() {
  const admin = await getAdminFromSession();
  if (!admin) redirect("/admin/login");
  return <AdminStock />;
}
