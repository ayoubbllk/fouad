import { redirect } from "next/navigation";
import { getAdminFromSession } from "@/lib/api/auth";
import AdminOrders from "@/components/admin/AdminOrders";

export default async function AdminOrdersPage() {
  const admin = await getAdminFromSession();
  if (!admin) redirect("/admin/login");
  return <AdminOrders />;
}
