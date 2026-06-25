import { redirect } from "next/navigation";
import { getAdminFromSession } from "@/lib/api/auth";
import AdminAccounting from "@/components/admin/AdminAccounting";

export default async function AdminAccountingPage() {
  const admin = await getAdminFromSession();
  if (!admin) redirect("/admin/login");
  return <AdminAccounting />;
}
