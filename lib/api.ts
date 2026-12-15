const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4100";
const TOKEN_KEY = "runnermkt_vendor_token";

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// The token lives in this browser tab only; closing the tab signs the seller out.
export const getToken = () => (typeof window === "undefined" ? null : sessionStorage.getItem(TOKEN_KEY));
export const saveToken = (t: string) => sessionStorage.setItem(TOKEN_KEY, t);
export function signOut() {
  sessionStorage.removeItem(TOKEN_KEY);
  window.location.replace("/login");
}

async function request<T = any>(path: string, options: RequestInit = {}, base = "/api/vendor"): Promise<T> {
  const token = getToken();
  let response: Response;
  try {
    response = await fetch(`${API_URL}${base}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError("Can't reach the server. Check your connection and try again.", 0);
  }
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && token && !path.startsWith("/login")) signOut();
    throw new ApiError(data.message || "Something went wrong. Please try again.", response.status, data.code);
  }
  return data as T;
}
const send = (method: string, body?: unknown): RequestInit => ({ method, body: body === undefined ? undefined : JSON.stringify(body) });

// ---- types
export type SellerStatus = "pending" | "approved" | "suspended" | "rejected";
export type Seller = {
  id: string; slug: string; name: string; description: string | null; logoUrl: string | null;
  contactName: string; contactEmail: string; contactPhone: string | null; country: string | null; city: string | null; address: string | null;
  websiteUrl: string | null; payoutDetails: string | null; status: SellerStatus; commissionPercent: number; reviewNote: string | null;
  approvedAt: string | null; createdAt: string; isVerified?: boolean;
};
export type VerifyDoc = { kind: "business_certificate" | "kra_pin"; label: string; status: "missing" | "submitted" | "accepted" | "rejected"; filename?: string; note?: string | null; submittedAt?: string };
export type Verification = { verified: boolean; verifiedAt: string | null; documents: VerifyDoc[] };
export type User = { id: string; email: string; name: string; role: "vendor"; emailVerified: boolean };
export type CustomJobStatus = "with_seller" | "quoted" | "confirmed" | "in_progress" | "ready" | "completed";
export type CustomJob = { id: string; number: string; status: CustomJobStatus; itemType: string; itemLabel: string; quantity: number; brief: string; briefIsTranslated: boolean; imageUrl: string | null; estimatedDays: number; quote: { priceCents: number; days: number } | null; note: string | null; assignedAt: string | null; createdAt: string };
export type Summary = { seller: Seller; emailVerified: boolean; products: Partial<Record<ProductStatus, number>>; lowStock: number; imageStorage: boolean; orders: Partial<Record<OrderStatus, number>>; openReturns?: number };
export type OrderStatus = "pending" | "confirmed" | "received" | "packed" | "out_for_delivery" | "delivered" | "cancelled";
export type OrderRow = { id: string; number: string; status: OrderStatus; createdAt: string; totalCents: number; subtotalCents: number; shippingCents: number; currency: string; itemCount: number; customerName: string; paymentMethod: "cod" | "mpesa" | "paystack" | "invoice"; paymentStatus: "paid" | "unpaid" };
export type OrderItem = { id: string; name: string; label: string; sku: string | null; imageUrl: string | null; unitPriceCents: number; quantity: number; lineTotalCents: number };
export type OrderDetail = OrderRow & { discountCents: number; couponCode: string | null; note: string | null; cancelledBy: string | null; cancelReason: string | null; timeline: { status: OrderStatus; by: string | null; note: string | null; at: string }[]; receivedAt?: string | null; dropOff: { name: string; description: string | null } | null; commissionBps: number; commissionCents: number | null; items: OrderItem[] };
export type ProductStatus = "draft" | "pending_review" | "published" | "archived";
export type Variant = {
  id: string; productId: string; sku: string | null; label: string; priceCents: number; compareAtCents: number | null; stock: number; trackStock: boolean;
  lowStockThreshold: number; active: boolean; sortOrder: number; lowStock: boolean;
};
export type VariantInput = { label: string; sku: string | null; priceCents: number; compareAtCents: number | null; stock: number; trackStock: boolean; lowStockThreshold: number; active: boolean };
export type ProductImage = { id: string; url: string; alt: string | null; sortOrder: number };
export type Product = {
  id: string; slug: string; name: string; categoryId: string | null; categoryName: string | null; summary: string | null; description: string | null; brand: string | null;
  currency: string; tags: string[]; featured: boolean; status: ProductStatus; reviewNote: string | null; publishedAt: string | null; createdAt: string; updatedAt: string;
  variants: Variant[]; images: ProductImage[]; priceFromCents: number | null;
};
export type ProductRow = Omit<Product, "variants" | "images"> & { imageUrl: string | null; variantCount: number; stockTotal: number };
export type ProductInput = { name: string; categoryId: string | null; summary: string | null; description: string | null; brand: string | null; currency: string; tags: string[] };
export type Category = { id: string; name: string };
export type StockRow = Variant & { productName: string; productStatus: ProductStatus };
export type Application = {
  businessName: string; contactName: string; email: string; password: string; phone?: string | null; description?: string | null;
  country?: string | null; city?: string | null; address?: string | null; websiteUrl?: string | null; agreeTerms: true;
};
export type ProfileUpdate = Partial<{
  name: string; contactName: string; contactPhone: string | null; description: string | null; country: string | null; city: string | null;
  address: string | null; websiteUrl: string | null; payoutDetails: string | null; logoDataUrl: string; removeLogo: boolean;
}>;

export type OrderAction = { action: "confirm" | "cancel"; reason?: string | null };
export type LedgerEntry = { id: number; kind: "commission" | "payment_in" | "payment_out" | "adjustment" | "coupon" | "return" | "sale"; amountCents: number; note: string | null; reference: string | null; orderNumber: string | null; createdAt: string };
export type EarningsSummary = { deliveredOrders: number; salesCents: number; commissionCents: number; netCents: number; openOrders: number; openValueCents: number; balanceCents: number };
export type Earnings = { summary: EarningsSummary; entries: LedgerEntry[]; total: number; page: number; pages: number; commissionPercent: number };

export type ReturnStatus = "requested" | "approved" | "rejected" | "received" | "refunded";
export type ReturnRow = {
  id: string; status: ReturnStatus; reason: string; reasonLabel: string; details: string | null; refundCents: number; responseNote: string | null; createdAt: string; updatedAt: string;
  items: { orderItemId: string; name: string; label: string; quantity: number; unitPriceCents: number }[]; orderNumber: string; currency: string; customerName: string; sellerOrderId: string;
};
export type ReviewRow = { id: string; productName: string; author: string; rating: number; title: string | null; body: string | null; status: "published" | "hidden"; reply: string | null; repliedAt: string | null; createdAt: string };
export type ReturnAction = { action: "approve" | "reject" | "receive" | "refund"; note?: string | null; restock?: boolean };

export const vendorApi = {
  returns: (status = "", page = 1) => request<{ data: ReturnRow[]; total: number; page: number; pages: number }>(`/returns?page=${page}${status ? `&status=${status}` : ""}`),
  returnItem: async (id: string) => (await request<{ data: ReturnRow }>(`/returns/${id}`)).data,
  returnAction: (id: string, b: ReturnAction) => request<{ ok: boolean; status: ReturnStatus }>(`/returns/${id}/transition`, send("POST", b)),
  reviews: (page = 1) => request<{ data: ReviewRow[]; total: number; page: number; pages: number }>(`/reviews?page=${page}`),
  replyReview: (id: string, reply: string) => request(`/reviews/${id}/reply`, send("POST", { reply })),
  orderAction: async (id: string, b: OrderAction) => (await request<{ data: OrderDetail }>(`/orders/${id}/transition`, send("POST", b))).data,
  earnings: (page = 1) => request<Earnings>(`/earnings?page=${page}`),
  verification: async () => (await request<{ data: Verification }>("/verification")).data,
  uploadDocument: async (kind: string, filename: string, dataUrl: string) => (await request<{ data: Verification }>(`/verification/${kind}`, send("PUT", { filename, dataUrl }))).data,
  customRequests: async () => (await request<{ data: CustomJob[] }>("/custom-requests")).data,
  customRequest: async (id: string) => (await request<{ data: CustomJob }>(`/custom-requests/${id}`)).data,
  customRequestAct: async (id: string, b: { action: "quote" | "start" | "ready" | "decline"; note?: string; priceCents?: number; days?: number }) => (await request<{ data: CustomJob | null }>(`/custom-requests/${id}/action`, send("POST", b))).data,
  orders: (p: { status?: string; q?: string; page?: number } = {}) => {
    const u = new URLSearchParams(); Object.entries(p).forEach(([k, v]) => v && u.set(k, String(v)));
    return request<{ data: OrderRow[]; total: number; page: number; pages: number }>(`/orders${u.toString() ? `?${u}` : ""}`);
  },
  order: async (id: string) => (await request<{ data: OrderDetail }>(`/orders/${id}`)).data,
  register: (b: Application) => request<{ token: string; user: User; seller: Seller }>("/register", send("POST", b)),
  login: (email: string, password: string) => request<{ token: string; user: User }>("/login", send("POST", { email, password, audience: "vendor" }), "/api/auth"),
  me: () => request<{ user: User; seller: Seller }>("/me"),
  summary: async () => (await request<{ data: Summary }>("/summary")).data,
  updateProfile: async (b: ProfileUpdate) => (await request<{ seller: Seller }>("/profile", send("PATCH", b))).seller,
  categories: async () => (await request<{ data: Category[] }>("/categories")).data,
  products: (p: { status?: string; q?: string } = {}) => {
    const u = new URLSearchParams(); Object.entries(p).forEach(([k, v]) => v && u.set(k, v));
    return request<{ data: ProductRow[]; counts: Partial<Record<ProductStatus, number>> }>(`/products${u.toString() ? `?${u}` : ""}`);
  },
  product: async (id: string) => (await request<{ data: Product }>(`/products/${id}`)).data,
  createProduct: async (b: Partial<ProductInput>) => (await request<{ data: Product }>("/products", send("POST", b))).data,
  updateProduct: async (id: string, b: Partial<ProductInput>) => (await request<{ data: Product }>(`/products/${id}`, send("PATCH", b))).data,
  deleteProduct: (id: string) => request(`/products/${id}`, send("DELETE")),
  transition: async (id: string, action: "submit" | "withdraw" | "hide" | "restore") => (await request<{ data: Product }>(`/products/${id}/transition`, send("POST", { action }))).data,
  addVariant: async (id: string, b: VariantInput) => (await request<{ data: Product }>(`/products/${id}/variants`, send("POST", b))).data,
  updateVariant: async (id: string, vid: string, b: Partial<VariantInput>) => (await request<{ data: Product }>(`/products/${id}/variants/${vid}`, send("PATCH", b))).data,
  deleteVariant: async (id: string, vid: string) => (await request<{ data: Product }>(`/products/${id}/variants/${vid}`, send("DELETE"))).data,
  adjustStock: async (id: string, vid: string, b: { mode: "set" | "add"; quantity: number; note?: string }) => (await request<{ data: Product }>(`/products/${id}/variants/${vid}/stock`, send("POST", b))).data,
  addImage: async (id: string, dataUrl: string) => (await request<{ data: Product }>(`/products/${id}/images`, send("POST", { dataUrl }))).data,
  deleteImage: async (id: string, iid: string) => (await request<{ data: Product }>(`/products/${id}/images/${iid}`, send("DELETE"))).data,
  coverImage: async (id: string, iid: string) => (await request<{ data: Product }>(`/products/${id}/images/${iid}/cover`, send("POST", {}))).data,
  stock: async (low = false) => (await request<{ data: StockRow[] }>(`/stock${low ? "?low=1" : ""}`)).data,
  changePassword: (currentPassword: string, newPassword: string) => request<{ token: string }>("/password", send("POST", { currentPassword, newPassword }), "/api/auth"),
  forgotPassword: (email: string) => request<{ message: string }>("/password/forgot", send("POST", { email, audience: "vendor" }), "/api/auth"),
  resetPassword: (token: string, newPassword: string) => request("/password/reset", send("POST", { token, newPassword }), "/api/auth"),
  verifyEmail: (token: string) => request<{ verified: boolean }>("/email/verify", send("POST", { token }), "/api/auth"),
  resendVerification: () => request<{ sent?: boolean; alreadyVerified?: boolean }>("/email/resend", send("POST"), "/api/auth"),
};
