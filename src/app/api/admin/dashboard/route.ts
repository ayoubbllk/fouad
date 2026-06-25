import { jsonOk, handleApiError } from "@/lib/api/response";
import { requireAdmin } from "@/lib/api/auth";
import { getOrderStats } from "@/server/services/orders.service";
import { getStockOverview } from "@/server/services/stock.service";
import { getAccountingSummary } from "@/server/services/accounting.service";
import { getAllProductsAdmin } from "@/server/services/products.service";
import { getAllArticlesAdmin } from "@/server/services/blog.service";

export async function GET() {
  try {
    const { admin, error } = await requireAdmin();
    if (error) return error;

    const [orders, stock, accounting, products, blog] = await Promise.all([
      getOrderStats(),
      getStockOverview(),
      getAccountingSummary(),
      getAllProductsAdmin(),
      getAllArticlesAdmin(),
    ]);

    return jsonOk({
      admin,
      orders,
      stock,
      accounting,
      counts: {
        products: products.length,
        blogPosts: blog.length,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
