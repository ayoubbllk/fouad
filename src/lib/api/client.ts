export async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<{ success: boolean; data?: T; error?: string }> {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  return res.json();
}

export async function submitOrder(data: {
  customerName: string;
  phone: string;
  email: string;
  city: string;
  notes?: string;
  locale: string;
  items: { productId: string; quantity: number; fromKit?: boolean }[];
}) {
  return apiFetch("/api/orders", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function submitProductOrder(data: {
  productId: string;
  quantity: number;
  customerName: string;
  phone: string;
  email: string;
  city: string;
  notes?: string;
  locale: string;
  frequency?: string;
}) {
  return apiFetch("/api/orders", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function submitContact(data: {
  name: string;
  email: string;
  phone?: string;
  projectType: string;
  message: string;
}) {
  return apiFetch("/api/contact", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function submitQuote(data: {
  company: string;
  email: string;
  service: string;
  details: string;
}) {
  return apiFetch("/api/quotes", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function submitNewsletter(data: {
  email: string;
  locale?: string;
}) {
  return apiFetch("/api/newsletter", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function fetchProductReviews(productId: string) {
  return apiFetch<{
    averageRating: number;
    totalCount: number;
    reviews: Array<{
      id: string;
      productId: string;
      customerName: string;
      rating: number;
      comment: string | null;
      createdAt: string;
    }>;
  }>(`/api/products/${productId}/reviews`);
}

export async function submitProductReview(
  productId: string,
  data: {
    customerName: string;
    rating: number;
    comment?: string;
    locale: string;
  }
) {
  return apiFetch(`/api/products/${productId}/reviews`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}
