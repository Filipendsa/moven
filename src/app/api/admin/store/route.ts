import { NextResponse } from "next/server";
import { requireAdminAuth } from "@/shared/infrastructure/auth/adminGuard";
import { SupabaseStoreRepository } from "@/modules/store/infrastructure/SupabaseStoreRepository";
import { StoreProduct } from "@/modules/store/domain/entities/StoreProduct";
import { StoreOrderStatus } from "@/modules/store/domain/entities/StoreOrder";
import { Money } from "@/modules/mission-catalog/domain/value-objects/Money";

const storeRepo = new SupabaseStoreRepository();

export async function GET(request: Request) {
  const auth = await requireAdminAuth(request);
  if (!auth.ok) return auth.response;

  try {
    const [products, reviews, orders, reviewEvents] = await Promise.all([
      storeRepo.listProducts(false),
      storeRepo.listReviews(),
      storeRepo.listOrders(),
      storeRepo.listReviewEvents(),
    ]);

    return NextResponse.json({
      products: products.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        description: p.description,
        priceCents: p.price.amountCents,
        priceFormatted: p.price.formatted,
        images: p.images,
        hasSizes: p.hasSizes,
        likesCount: p.likesCount,
        isActive: p.isActive,
      })),
      reviews: reviews.map((r) => ({
        id: r.id,
        productId: r.productId,
        authorName: r.authorName,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt.toISOString(),
      })),
      orders: orders.map((o) => ({
        id: o.id,
        protocol: o.id.slice(0, 8),
        productId: o.productId,
        productTitle: o.productTitle,
        buyerName: o.buyerName,
        buyerEmail: o.buyerEmail.value,
        buyerPhoneFormatted: o.buyerPhone.formatted,
        whatsAppUrl: o.buyerPhone.toWhatsAppUrl(
          `Olá ${o.buyerName.split(" ")[0]}! Falamos da Lojinha MOVEN sobre seu pedido #${o.id.slice(0, 8)} (${o.productTitle}).`
        ),
        shirtSize: o.shirtSize?.value || null,
        quantity: o.quantity,
        amountFormatted: o.totalAmount.formatted,
        paymentStatus: o.paymentStatus,
        createdAt: o.createdAt.toISOString(),
      })),
      reviewEvents,
    });
  } catch (err: unknown) {
    console.error("API GET /api/admin/store error:", err);
    return NextResponse.json(
      { error: "Erro ao carregar dados da lojinha." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminAuth(request);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();

    if (body.action === "REPUBLISH_REVIEW_EVENT") {
      const eventId = String(body.eventId || "");
      if (!eventId) {
        return NextResponse.json(
          { error: "eventId é obrigatório." },
          { status: 400 }
        );
      }
      const event = await storeRepo.republishReviewEvent(eventId);
      if (!event) {
        return NextResponse.json(
          { error: "Evento de avaliação não encontrado." },
          { status: 404 }
        );
      }
      return NextResponse.json({ event });
    }

    const priceCents = Number(body.priceCents);
    const moneyRes = Money.fromCents(priceCents);
    if (!moneyRes.success) {
      return NextResponse.json(
        { error: moneyRes.error.message },
        { status: 400 }
      );
    }

    const existing = body.id ? await storeRepo.findProductById(body.id) : null;

    const productResult = StoreProduct.create(
      {
        title: body.title,
        description: body.description,
        price: moneyRes.value,
        images: Array.isArray(body.images) ? body.images : [],
        hasSizes: body.hasSizes !== undefined ? Boolean(body.hasSizes) : true,
        likesCount: existing ? existing.likesCount : 0,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
        createdAt: existing ? existing.createdAt : undefined,
      },
      existing ? existing.id : undefined
    );

    if (!productResult.success) {
      return NextResponse.json(
        { error: productResult.error.message },
        { status: 400 }
      );
    }

    await storeRepo.saveProduct(productResult.value);
    return NextResponse.json({ success: true, id: productResult.value.id });
  } catch (err: unknown) {
    console.error("API POST /api/admin/store error:", err);
    return NextResponse.json(
      { error: "Erro ao salvar produto da lojinha." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdminAuth(request);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    if (body.orderId && body.status) {
      await storeRepo.updateOrderStatus(
        body.orderId,
        body.status as StoreOrderStatus
      );
      return NextResponse.json({ success: true });
    }

    if (body.productId && body.isActive !== undefined) {
      const existing = await storeRepo.findProductById(body.productId);
      if (!existing) {
        return NextResponse.json(
          { error: "Produto não encontrado." },
          { status: 404 }
        );
      }
      const updated = StoreProduct.reconstitute(
        {
          slug: existing.slug,
          title: existing.title,
          description: existing.description,
          price: existing.price,
          images: existing.images,
          hasSizes: existing.hasSizes,
          likesCount: existing.likesCount,
          isActive: Boolean(body.isActive),
          createdAt: existing.createdAt,
          updatedAt: new Date(),
        },
        existing.id
      );
      await storeRepo.saveProduct(updated);
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Parâmetros inválidos." }, { status: 400 });
  } catch (err: unknown) {
    console.error("API PATCH /api/admin/store error:", err);
    return NextResponse.json(
      { error: "Erro ao atualizar registro da lojinha." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminAuth(request);
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });
    }

    if (type === "review") {
      await storeRepo.deleteReview(id);
    } else {
      await storeRepo.deleteProduct(id);
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error("API DELETE /api/admin/store error:", err);
    return NextResponse.json(
      { error: "Erro ao remover item." },
      { status: 500 }
    );
  }
}
