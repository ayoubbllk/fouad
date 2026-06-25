import { redirect } from "next/navigation";
import { getAdminFromSession } from "@/lib/api/auth";
import AdminKits from "@/components/admin/AdminKits";

export default async function AdminKitsPage() {
  const admin = await getAdminFromSession();
  if (!admin) redirect("/admin/login");
  return <AdminKits />;
}
