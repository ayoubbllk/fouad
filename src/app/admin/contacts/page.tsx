import { redirect } from "next/navigation";
import { getAdminFromSession } from "@/lib/api/auth";
import AdminContacts from "@/components/admin/AdminContacts";

export default async function AdminContactsPage() {
  const admin = await getAdminFromSession();
  if (!admin) redirect("/admin/login");
  return <AdminContacts />;
}
