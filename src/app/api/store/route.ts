import { NextResponse } from "next/server";
import { SupabaseStoreRepository } from "@/modules/store/infrastructure/SupabaseStoreRepository";
import { SupabaseCouponRepository } from "@/modules/coupons/infrastructure/persistence/SupabaseCouponRepository";
import { ProductReview } from "@/modules/store/domain/entities/ProductReview";
import { StoreOrder } from "@/modules/store/domain/entities/StoreOrder";
import { Email } from "@/modules/enrollment/domain/value-objects/Email";
import { BrazilianPhone } from "@/modules/enrollment/domain/value-objects/BrazilianPhone";
import { ShirtSize } from "@/modules/enrollment/domain/value-objects/ShirtSize";
import { Money } from "@/modules/mission-catalog/domain/value-objects/Money";
import { PixPayload } from "@/modules/billing/domain/value-objects/PixPayload";
import { publicEnv } from "@/shared/config/env";

const storeRepo = new SupabaseStoreRepository();
const couponRepo = new SupabaseCouponRepository();

export async function GET() {
  try {
    const [products, allReviews, allCoupons] = await Promise.all([
      storeRepo.listProducts(true),
      storeRepo.listReviews(),
      couponRepo.listAll(),
    ]);

    const payload = products.map((p) => {
      const reviews = allReviews
        .filter((r) => r.productId === p.id)
        .map((r) => ({
          id: r.id,
          authorName: r.authorName,
          rating: r.rating,
          comment: r.comment,
          createdAt: r.createdAt.toISOString(),
        }));

      const reviewCount = reviews.length;
      const averageRating =
        reviewCount > 0
          ? Number(
              (
                reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
              ).toFixed(1)
            )
          : 5;

      return {
        id: p.id,
        slug: p.slug,
        title: p.title,
        description: p.description,
        priceCents: p.price.amountCents,
        priceFormatted: p.price.formatted,
        images: p.images,
        hasSizes: p.hasSizes,
        likesCount: p.likesCount,
        averageRating,
        reviewCount,
        reviews,
      };
    });

    const now = new Date();
    const activeCampaignCoupons = allCoupons
      .filter(
        (c) =>
          c.showInStore &&
          c.isActive &&
          !c.isExpired(now) &&
          c.hasRemainingUses()
      )
      .map((c) => ({
        type: "COUPON" as const,
        id: `coupon-${c.id}`,
        code: c.code,
        title: c.description || c.code,
        subtitle:
          c.discountType === "SLOT_GUARANTEE"
            ? "R$ 180 + 6x R$ 380 (Pix)"
            : c.discountType === "FIXED_AMOUNT"
            ? `-${(c.discountValue / 100).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}`
            : `-${c.discountValue}%`,
        image: "/images/moven-logo.jpg",
      }));

    const productHighlights = payload.map((p) => ({
      type: "PRODUCT" as const,
      id: `product-${p.id}`,
      productId: p.id,
      title: p.title,
      subtitle: p.priceFormatted,
      image: p.images[0] || "/images/moven-logo.jpg",
    }));

    const highlights = [...productHighlights, ...activeCampaignCoupons];

    return NextResponse.json({ products: payload, highlights });
  } catch (err: unknown) {
    console.error("API GET /api/store error:", err);
    return NextResponse.json(
      { error: "Erro ao carregar produtos da lojinha." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = body.action;

    if (action === "LIKE") {
      if (!body.productId) {
        return NextResponse.json(
          { error: "ID do produto é obrigatório." },
          { status: 400 }
        );
      }
      const likesCount = await storeRepo.incrementProductLike(body.productId);
      return NextResponse.json({ likesCount });
    }

    if (action === "REVIEW") {
      const product = await storeRepo.findProductById(body.productId || "");
      if (!product) {
        return NextResponse.json(
          { error: "Produto não encontrado." },
          { status: 404 }
        );
      }

      const reviewResult = ProductReview.create({
        productId: product.id,
        authorName: body.authorName,
        rating: body.rating,
        comment: body.comment,
      });

      if (!reviewResult.success) {
        return NextResponse.json(
          { error: reviewResult.error.message },
          { status: 400 }
        );
      }

      const r = reviewResult.value;
      const reviewEvent = await storeRepo.saveReviewEvent({
        id: typeof body.eventId === "string" ? body.eventId : undefined,
        productId: product.id,
        authorName: r.authorName,
        rating: r.rating,
        comment: r.comment,
      });

      try {
        await storeRepo.saveReview(r);
        await storeRepo.markReviewEventPublished(reviewEvent.id);
        return NextResponse.json(
          {
            eventId: reviewEvent.id,
            status: "PUBLISHED",
            review: {
              id: r.id,
              authorName: r.authorName,
              rating: r.rating,
              comment: r.comment,
              createdAt: r.createdAt.toISOString(),
            },
          },
          { status: 201 }
        );
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : "Erro ao publicar avaliação.";
        await storeRepo.markReviewEventFailed(reviewEvent.id, msg);
        return NextResponse.json(
          {
            queued: true,
            eventId: reviewEvent.id,
            status: "FAILED",
            error: msg,
          },
          { status: 202 }
        );
      }
    }

    if (action === "CHECKOUT_PIX_CART") {
      const itemsInput: Array<{
        productId: string;
        shirtSize?: string;
        quantity: number;
      }> = Array.isArray(body.items) ? body.items : [];

      if (itemsInput.length === 0) {
        return NextResponse.json(
          { error: "O carrinho está vazio." },
          { status: 400 }
        );
      }

      const emailResult = Email.create(body.buyerEmail);
      if (!emailResult.success) {
        return NextResponse.json(
          { error: emailResult.error.message },
          { status: 400 }
        );
      }

      const phoneResult = BrazilianPhone.create(body.buyerPhone);
      if (!phoneResult.success) {
        return NextResponse.json(
          { error: phoneResult.error.message },
          { status: 400 }
        );
      }

      const resolvedItems: Array<{
        productId: string;
        productTitle: string;
        shirtSizeVo?: ShirtSize;
        quantity: number;
        lineTotalCents: number;
      }> = [];

      let grandTotalCents = 0;

      for (const item of itemsInput) {
        const product = await storeRepo.findProductById(item.productId || "");
        if (!product || !product.isActive) {
          return NextResponse.json(
            { error: "Um dos produtos do carrinho está indisponível." },
            { status: 404 }
          );
        }

        let shirtSizeVo: ShirtSize | undefined;
        if (product.hasSizes) {
          const sizeRes = ShirtSize.create(item.shirtSize);
          if (!sizeRes.success) {
            return NextResponse.json(
              { error: sizeRes.error.message },
              { status: 400 }
            );
          }
          shirtSizeVo = sizeRes.value;
        }

        const quantity = Math.max(1, Math.round(Number(item.quantity || 1)));
        const lineTotalCents = product.price.amountCents * quantity;
        grandTotalCents += lineTotalCents;

        resolvedItems.push({
          productId: product.id,
          productTitle: product.title,
          shirtSizeVo,
          quantity,
          lineTotalCents,
        });
      }

      const grandMoneyRes = Money.fromCents(grandTotalCents);
      if (!grandMoneyRes.success) {
        return NextResponse.json(
          { error: grandMoneyRes.error.message },
          { status: 400 }
        );
      }

      const batchId = crypto.randomUUID();
      const protocol = batchId.slice(0, 8);
      const itemsSummary = resolvedItems
        .map(
          (i) =>
            `${i.productTitle}${i.shirtSizeVo ? ` (${i.shirtSizeVo.value})` : ""} x${i.quantity}`
        )
        .join(", ");

      const offerMessage = `Lojinha MOVEN - ${itemsSummary}`.slice(0, 50);

      const pixPayload = PixPayload.create({
        pixKey: publicEnv.pixKey,
        amountCents: grandTotalCents,
        description: offerMessage,
        txId: `LOJA${protocol}`,
      });

      for (const item of resolvedItems) {
        const lineMoney = Money.fromCents(item.lineTotalCents);
        if (!lineMoney.success) continue;
        const orderRes = StoreOrder.create({
          productId: item.productId,
          productTitle: item.productTitle,
          buyerName: body.buyerName,
          buyerEmail: emailResult.value,
          buyerPhone: phoneResult.value,
          shirtSize: item.shirtSizeVo,
          quantity: item.quantity,
          totalAmount: lineMoney.value,
          pixCopyPaste: pixPayload.copyPasteCode,
        });
        if (!orderRes.success) {
          return NextResponse.json(
            { error: orderRes.error.message },
            { status: 400 }
          );
        }
        await storeRepo.saveOrder(orderRes.value);
      }

      return NextResponse.json(
        {
          orderId: batchId,
          protocol,
          itemsSummary,
          amountFormatted: grandMoneyRes.value.formatted,
          pixCode: pixPayload.copyPasteCode,
          offerMessage,
        },
        { status: 201 }
      );
    }

    if (action === "CHECKOUT_PIX") {
      const product = await storeRepo.findProductById(body.productId || "");
      if (!product || !product.isActive) {
        return NextResponse.json(
          { error: "Produto indisponível no momento." },
          { status: 404 }
        );
      }

      const emailResult = Email.create(body.buyerEmail);
      if (!emailResult.success) {
        return NextResponse.json(
          { error: emailResult.error.message },
          { status: 400 }
        );
      }

      const phoneResult = BrazilianPhone.create(body.buyerPhone);
      if (!phoneResult.success) {
        return NextResponse.json(
          { error: phoneResult.error.message },
          { status: 400 }
        );
      }

      let shirtSizeVo: ShirtSize | undefined;
      if (product.hasSizes) {
        const sizeRes = ShirtSize.create(body.shirtSize);
        if (!sizeRes.success) {
          return NextResponse.json(
            { error: sizeRes.error.message },
            { status: 400 }
          );
        }
        shirtSizeVo = sizeRes.value;
      }

      const quantity = Math.max(1, Math.round(Number(body.quantity || 1)));
      const totalCents = product.price.amountCents * quantity;
      const totalMoneyRes = Money.fromCents(totalCents);
      if (!totalMoneyRes.success) {
        return NextResponse.json(
          { error: totalMoneyRes.error.message },
          { status: 400 }
        );
      }

      const orderId = crypto.randomUUID();
      const offerMessage = `Lojinha MOVEN - ${product.title}${
        shirtSizeVo ? ` (${shirtSizeVo.value})` : ""
      } x${quantity}`;

      const pixPayload = PixPayload.create({
        pixKey: publicEnv.pixKey,
        amountCents: totalCents,
        description: offerMessage,
        txId: `LOJA${orderId.slice(0, 12)}`,
      });

      const orderResult = StoreOrder.create(
        {
          productId: product.id,
          productTitle: product.title,
          buyerName: body.buyerName,
          buyerEmail: emailResult.value,
          buyerPhone: phoneResult.value,
          shirtSize: shirtSizeVo,
          quantity,
          totalAmount: totalMoneyRes.value,
          pixCopyPaste: pixPayload.copyPasteCode,
        },
        orderId
      );

      if (!orderResult.success) {
        return NextResponse.json(
          { error: orderResult.error.message },
          { status: 400 }
        );
      }

      await storeRepo.saveOrder(orderResult.value);

      return NextResponse.json(
        {
          orderId: orderResult.value.id,
          protocol: orderResult.value.id.slice(0, 8),
          productTitle: product.title,
          shirtSize: shirtSizeVo?.value || null,
          quantity,
          amountFormatted: totalMoneyRes.value.formatted,
          pixCode: pixPayload.copyPasteCode,
          offerMessage,
        },
        { status: 201 }
      );
    }

    return NextResponse.json({ error: "Ação inválida." }, { status: 400 });
  } catch (err: unknown) {
    console.error("API POST /api/store error:", err);
    return NextResponse.json(
      { error: "Erro ao processar solicitação na lojinha." },
      { status: 500 }
    );
  }
}
