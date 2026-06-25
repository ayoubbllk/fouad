import { jsonOk, jsonError, handleApiError, zodFirstError } from "@/lib/api/response";
import { requireAdmin } from "@/lib/api/auth";
import { productCreateSchema } from "@/lib/api/validators";
import {
  getAllProductsAdmin,
  createProduct,
} from "@/server/services/products.service";

export async function GET() {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const products = await getAllProductsAdmin();
    return jsonOk(products);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const body = await req.json();
    const parsed = productCreateSchema.safeParse(body);

    if (!parsed.success) {
      return jsonError(zodFirstError(parsed.error));
    }

    const product = await createProduct(parsed.data);
    return jsonOk(product, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
