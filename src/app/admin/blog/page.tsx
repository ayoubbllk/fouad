import { redirect } from "next/navigation";
import { getAdminFromSession } from "@/lib/api/auth";
import AdminBlog from "@/components/admin/AdminBlog";

export default async function AdminBlogPage() {
  const admin = await getAdminFromSession();
  if (!admin) redirect("/admin/login");
  return <AdminBlog />;
}
