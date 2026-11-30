import { IStoreRepository } from "../domain/repositories/IStoreRepository";
import { StoreProduct } from "../domain/entities/StoreProduct";
import { ProductReview } from "../domain/entities/ProductReview";
import { StoreOrder, StoreOrderStatus } from "../domain/entities/StoreOrder";
import { Money } from "@/modules/mission-catalog/domain/value-objects/Money";
import { Email } from "@/modules/enrollment/domain/value-objects/Email";
import { BrazilianPhone } from "@/modules/enrollment/domain/value-objects/BrazilianPhone";
import { ShirtSize } from "@/modules/enrollment/domain/value-objects/ShirtSize";
import { supabaseServer } from "@/shared/infrastructure/supabase/server";
import { publicEnv } from "@/shared/config/env";

interface ProductRow {
  id: string;
  slug: string;
  title: string;
  description: string;
  price_cents: number;
  images: string[];
  has_sizes: boolean;
  likes_count: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface ReviewRow {
  id: string;
  product_id: string;
  author_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export type StoreReviewEventStatus = "PENDING" | "PUBLISHED" | "FAILED";

export interface StoreReviewEventDto {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  comment: string;
  status: StoreReviewEventStatus;
  errorMessage: string | null;
  attempts: number;
  createdAt: string;
  publishedAt: string | null;
}

interface ReviewEventRow {
  id: string;
  product_id: string;
  author_name: string;
  rating: number;
  comment: string;
  status: StoreReviewEventStatus;
  error_message: string | null;
  attempts: number;
  created_at: string;
  published_at: string | null;
}

interface OrderRow {
  id: string;
  product_id: string;
  product_title: string;
  buyer_name: string;
  buyer_email: string;
  buyer_phone: string;
  shirt_size: string | null;
  quantity: number;
  amount_cents: number;
  payment_status: string;
  pix_copy_paste: string;
  created_at: string;
  updated_at: string;
}

const DEFAULT_SHIRT_ID = "00000000-0000-4000-b000-000000000001";

export class SupabaseStoreRepository implements IStoreRepository {
  private static productStore = new Map<string, ProductRow>([
    [
      DEFAULT_SHIRT_ID,
      {
        id: DEFAULT_SHIRT_ID,
        slug: "camisa-oficial-moven",
        title: "Camisa Oficial MOVEN",
        description:
          "Camisa oficial do MOVEN · Núcleo de Missões UNASP-HT. Tecido confortável, estampa exclusiva da primeira turma e acabamento premium para você vestir a missão no dia a dia.",
        price_cents: 7000,
        images: ["/images/moven-logo.jpg"],
        has_sizes: true,
        likes_count: 0,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ],
  ]);

  private static reviewStore = new Map<string, ReviewRow>();
  private static reviewEventStore = new Map<string, ReviewEventRow>();
  private static orderStore = new Map<string, OrderRow>();

  private productToDomain(row: ProductRow): StoreProduct {
    const priceRes = Money.fromCents(row.price_cents);
    const price = priceRes.success ? priceRes.value : Money.zero();
    return StoreProduct.reconstitute(
      {
        slug: row.slug,
        title: row.title,
        description: row.description,
        price,
        images: Array.isArray(row.images) && row.images.length > 0 ? row.images : ["/images/moven-logo.jpg"],
        hasSizes: Boolean(row.has_sizes),
        likesCount: Number(row.likes_count || 0),
        isActive: Boolean(row.is_active),
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      },
      row.id
    );
  }

  private productToRow(product: StoreProduct): ProductRow {
    return {
      id: product.id,
      slug: product.slug,
      title: product.title,
      description: product.description,
      price_cents: product.price.amountCents,
      images: product.images,
      has_sizes: product.hasSizes,
      likes_count: product.likesCount,
      is_active: product.isActive,
      created_at: product.createdAt.toISOString(),
      updated_at: product.updatedAt.toISOString(),
    };
  }

  private reviewToDomain(row: ReviewRow): ProductReview {
    const res = ProductReview.create(
      {
        productId: row.product_id,
        authorName: row.author_name,
        rating: row.rating,
        comment: row.comment,
        createdAt: new Date(row.created_at),
      },
      row.id
    );
    if (!res.success) throw res.error;
    return res.value;
  }

  private orderToDomain(row: OrderRow): StoreOrder {
    const emailRes = Email.create(row.buyer_email);
    const phoneRes = BrazilianPhone.create(row.buyer_phone);
    const amountRes = Money.fromCents(row.amount_cents);
    if (!emailRes.success || !phoneRes.success || !amountRes.success) {
      throw new Error(`Erro ao reconstituir StoreOrder id: ${row.id}`);
    }

    const shirtSize = row.shirt_size
      ? ShirtSize.createOrDefault(row.shirt_size, "M")
      : undefined;

    const orderRes = StoreOrder.create(
      {
        productId: row.product_id,
        productTitle: row.product_title,
        buyerName: row.buyer_name,
        buyerEmail: emailRes.value,
        buyerPhone: phoneRes.value,
        shirtSize,
        quantity: row.quantity,
        totalAmount: amountRes.value,
        paymentStatus: row.payment_status as StoreOrderStatus,
        pixCopyPaste: row.pix_copy_paste,
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      },
      row.id
    );
    if (!orderRes.success) throw orderRes.error;
    return orderRes.value;
  }

  async listProducts(onlyActive = true): Promise<StoreProduct[]> {
    let rows: ProductRow[] = [];

    if (publicEnv.isSupabaseConfigured) {
      try {
        let query = supabaseServer
          .from("store_products")
          .select("*")
          .order("created_at", { ascending: true });
        if (onlyActive) {
          query = query.eq("is_active", true);
        }
        const { data, error } = await query;
        if (!error && data && data.length > 0) {
          rows = data as ProductRow[];
        }
      } catch (err) {
        console.error("Supabase store listProducts error:", err);
      }
    }

    if (rows.length === 0) {
      rows = Array.from(SupabaseStoreRepository.productStore.values())
        .filter((p) => (onlyActive ? p.is_active : true))
        .sort(
          (a, b) =>
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
    }

    return rows.map((r) => this.productToDomain(r));
  }

  async findProductById(id: string): Promise<StoreProduct | null> {
    if (publicEnv.isSupabaseConfigured) {
      try {
        const { data, error } = await supabaseServer
          .from("store_products")
          .select("*")
          .eq("id", id)
          .single();
        if (data && !error) {
          return this.productToDomain(data as ProductRow);
        }
      } catch (err) {
        console.error("Supabase store findProductById error:", err);
      }
    }

    const mem = SupabaseStoreRepository.productStore.get(id);
    return mem ? this.productToDomain(mem) : null;
  }

  async saveProduct(product: StoreProduct): Promise<void> {
    const row = this.productToRow(product);
    SupabaseStoreRepository.productStore.set(row.id, row);

    if (publicEnv.isSupabaseConfigured) {
      try {
        const { error } = await supabaseServer
          .from("store_products")
          .upsert(row);
        if (error) console.error("Supabase saveProduct error:", error);
      } catch (err) {
        console.error("Supabase saveProduct error:", err);
      }
    }
  }

  async deleteProduct(id: string): Promise<void> {
    SupabaseStoreRepository.productStore.delete(id);

    if (publicEnv.isSupabaseConfigured) {
      try {
        await supabaseServer.from("store_products").delete().eq("id", id);
      } catch (err) {
        console.error("Supabase deleteProduct error:", err);
      }
    }
  }

  async incrementProductLike(id: string): Promise<number> {
    const product = await this.findProductById(id);
    if (!product) {
      throw new Error("Produto não encontrado.");
    }
    product.incrementLike();
    await this.saveProduct(product);
    return product.likesCount;
  }

  async listReviews(productId?: string): Promise<ProductReview[]> {
    let rows: ReviewRow[] = [];

    if (publicEnv.isSupabaseConfigured) {
      try {
        let query = supabaseServer
          .from("store_product_reviews")
          .select("*")
          .order("created_at", { ascending: false });
        if (productId) {
          query = query.eq("product_id", productId);
        }
        const { data, error } = await query;
        if (!error && data) {
          rows = data as ReviewRow[];
        }
      } catch (err) {
        console.error("Supabase listReviews error:", err);
      }
    }

    if (rows.length === 0 && SupabaseStoreRepository.reviewStore.size > 0) {
      rows = Array.from(SupabaseStoreRepository.reviewStore.values())
        .filter((r) => (productId ? r.product_id === productId : true))
        .sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
    }

    return rows.map((r) => this.reviewToDomain(r));
  }

  async saveReview(review: ProductReview): Promise<void> {
    const row: ReviewRow = {
      id: review.id,
      product_id: review.productId,
      author_name: review.authorName,
      rating: review.rating,
      comment: review.comment,
      created_at: review.createdAt.toISOString(),
    };
    SupabaseStoreRepository.reviewStore.set(row.id, row);

    if (publicEnv.isSupabaseConfigured) {
      const { error } = await supabaseServer
        .from("store_product_reviews")
        .insert(row);
      if (error) {
        throw new Error(error.message || "Erro ao gravar avaliação.");
      }
    }
  }

  private reviewEventToDto(row: ReviewEventRow): StoreReviewEventDto {
    return {
      id: row.id,
      productId: row.product_id,
      authorName: row.author_name,
      rating: row.rating,
      comment: row.comment,
      status: row.status,
      errorMessage: row.error_message,
      attempts: row.attempts,
      createdAt: row.created_at,
      publishedAt: row.published_at,
    };
  }

  async saveReviewEvent(params: {
    id?: string;
    productId: string;
    authorName: string;
    rating: number;
    comment: string;
  }): Promise<StoreReviewEventDto> {
    const id = params.id || crypto.randomUUID();
    const row: ReviewEventRow = {
      id,
      product_id: params.productId,
      author_name: params.authorName,
      rating: params.rating,
      comment: params.comment,
      status: "PENDING",
      error_message: null,
      attempts: 1,
      created_at: new Date().toISOString(),
      published_at: null,
    };
    SupabaseStoreRepository.reviewEventStore.set(id, row);

    if (publicEnv.isSupabaseConfigured) {
      try {
        await supabaseServer.from("store_review_events").upsert(row);
      } catch (err) {
        console.warn("Supabase saveReviewEvent fallback:", err);
      }
    }

    return this.reviewEventToDto(row);
  }

  async markReviewEventPublished(eventId: string): Promise<void> {
    const publishedAt = new Date().toISOString();
    const mem = SupabaseStoreRepository.reviewEventStore.get(eventId);
    if (mem) {
      mem.status = "PUBLISHED";
      mem.error_message = null;
      mem.published_at = publishedAt;
      SupabaseStoreRepository.reviewEventStore.set(eventId, mem);
    }

    if (publicEnv.isSupabaseConfigured) {
      try {
        await supabaseServer
          .from("store_review_events")
          .update({
            status: "PUBLISHED",
            error_message: null,
            published_at: publishedAt,
          })
          .eq("id", eventId);
      } catch (err) {
        console.warn("Supabase markReviewEventPublished fallback:", err);
      }
    }
  }

  async markReviewEventFailed(
    eventId: string,
    errorMessage: string
  ): Promise<void> {
    const mem = SupabaseStoreRepository.reviewEventStore.get(eventId);
    if (mem) {
      mem.status = "FAILED";
      mem.error_message = errorMessage;
      SupabaseStoreRepository.reviewEventStore.set(eventId, mem);
    }

    if (publicEnv.isSupabaseConfigured) {
      try {
        await supabaseServer
          .from("store_review_events")
          .update({
            status: "FAILED",
            error_message: errorMessage,
          })
          .eq("id", eventId);
      } catch (err) {
        console.warn("Supabase markReviewEventFailed fallback:", err);
      }
    }
  }

  async listReviewEvents(): Promise<StoreReviewEventDto[]> {
    let rows: ReviewEventRow[] = [];

    if (publicEnv.isSupabaseConfigured) {
      try {
        const { data, error } = await supabaseServer
          .from("store_review_events")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(50);
        if (!error && data) {
          rows = data as ReviewEventRow[];
        }
      } catch (err) {
        console.warn("Supabase listReviewEvents fallback:", err);
      }
    }

    if (rows.length === 0 && SupabaseStoreRepository.reviewEventStore.size > 0) {
      rows = Array.from(SupabaseStoreRepository.reviewEventStore.values()).sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    }

    return rows.map((r) => this.reviewEventToDto(r));
  }

  async republishReviewEvent(eventId: string): Promise<StoreReviewEventDto | null> {
    let row: ReviewEventRow | undefined =
      SupabaseStoreRepository.reviewEventStore.get(eventId);

    if (!row && publicEnv.isSupabaseConfigured) {
      try {
        const { data } = await supabaseServer
          .from("store_review_events")
          .select("*")
          .eq("id", eventId)
          .maybeSingle();
        if (data) row = data as ReviewEventRow;
      } catch (err) {
        console.warn("Supabase republishReviewEvent fetch error:", err);
      }
    }

    if (!row) return null;

    const nextAttempts = (row.attempts || 1) + 1;
    row.attempts = nextAttempts;
    SupabaseStoreRepository.reviewEventStore.set(eventId, row);

    const reviewResult = ProductReview.create({
      productId: row.product_id,
      authorName: row.author_name,
      rating: row.rating,
      comment: row.comment,
    });

    if (!reviewResult.success) {
      await this.markReviewEventFailed(eventId, reviewResult.error.message);
      return this.reviewEventToDto({
        ...row,
        status: "FAILED",
        error_message: reviewResult.error.message,
      });
    }

    try {
      await this.saveReview(reviewResult.value);
      const publishedAt = new Date().toISOString();
      row.status = "PUBLISHED";
      row.error_message = null;
      row.published_at = publishedAt;
      SupabaseStoreRepository.reviewEventStore.set(eventId, row);

      if (publicEnv.isSupabaseConfigured) {
        await supabaseServer
          .from("store_review_events")
          .update({
            status: "PUBLISHED",
            error_message: null,
            attempts: nextAttempts,
            published_at: publishedAt,
          })
          .eq("id", eventId);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao republicar.";
      await this.markReviewEventFailed(eventId, msg);
      row.status = "FAILED";
      row.error_message = msg;
    }

    return this.reviewEventToDto(row);
  }

  async deleteReview(id: string): Promise<void> {
    SupabaseStoreRepository.reviewStore.delete(id);

    if (publicEnv.isSupabaseConfigured) {
      try {
        await supabaseServer
          .from("store_product_reviews")
          .delete()
          .eq("id", id);
      } catch (err) {
        console.error("Supabase deleteReview error:", err);
      }
    }
  }

  async listOrders(): Promise<StoreOrder[]> {
    let rows: OrderRow[] = [];

    if (publicEnv.isSupabaseConfigured) {
      try {
        const { data, error } = await supabaseServer
          .from("store_orders")
          .select("*")
          .order("created_at", { ascending: false });
        if (!error && data) {
          rows = data as OrderRow[];
        }
      } catch (err) {
        console.error("Supabase listOrders error:", err);
      }
    }

    if (rows.length === 0 && SupabaseStoreRepository.orderStore.size > 0) {
      rows = Array.from(SupabaseStoreRepository.orderStore.values()).sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    }

    return rows.map((r) => this.orderToDomain(r));
  }

  async saveOrder(order: StoreOrder): Promise<void> {
    const row: OrderRow = {
      id: order.id,
      product_id: order.productId,
      product_title: order.productTitle,
      buyer_name: order.buyerName,
      buyer_email: order.buyerEmail.value,
      buyer_phone: order.buyerPhone.digits,
      shirt_size: order.shirtSize ? order.shirtSize.value : null,
      quantity: order.quantity,
      amount_cents: order.totalAmount.amountCents,
      payment_status: order.paymentStatus,
      pix_copy_paste: order.pixCopyPaste,
      created_at: order.createdAt.toISOString(),
      updated_at: order.updatedAt.toISOString(),
    };
    SupabaseStoreRepository.orderStore.set(row.id, row);

    if (publicEnv.isSupabaseConfigured) {
      try {
        const { error } = await supabaseServer.from("store_orders").upsert(row);
        if (error) console.error("Supabase saveOrder error:", error);
      } catch (err) {
        console.error("Supabase saveOrder error:", err);
      }
    }
  }

  async updateOrderStatus(id: string, status: StoreOrderStatus): Promise<void> {
    const updatedAt = new Date().toISOString();
    const mem = SupabaseStoreRepository.orderStore.get(id);
    if (mem) {
      mem.payment_status = status;
      mem.updated_at = updatedAt;
      SupabaseStoreRepository.orderStore.set(id, mem);
    }

    if (publicEnv.isSupabaseConfigured) {
      try {
        await supabaseServer
          .from("store_orders")
          .update({ payment_status: status, updated_at: updatedAt })
          .eq("id", id);
      } catch (err) {
        console.error("Supabase updateOrderStatus error:", err);
      }
    }
  }
}
