import { NextResponse } from "next/server";
import { SupabaseStoreRepository } from "@/modules/store/infrastructure/SupabaseStoreRepository";
import { ProductReview } from "@/modules/store/domain/entities/ProductReview";
import { StoreOrder } from "@/modules/store/domain/entities/StoreOrder";
import { Email } from "@/modules/enrollment/domain/value-objects/Email";
import { BrazilianPhone } from "@/modules/enrollment/domain/value-objects/BrazilianPhone";
import { ShirtSize } from "@/modules/enrollment/domain/value-objects/ShirtSize";
import { Money } from "@/modules/mission-catalog/domain/value-objects/Money";
import { PixPayload } from "@/modules/billing/domain/value-objects/PixPayload";
import { publicEnv } from "@/shared/config/env";

const storeRepo = new SupabaseStoreRepository();

export async function GET() {
  try {
    const [products, allReviews] = await Promise.all([
      storeRepo.listProducts(true),
      storeRepo.listReviews(),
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

    return NextResponse.json({ products: payload });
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

      await storeRepo.saveReview(reviewResult.value);
      const r = reviewResult.value;
      return NextResponse.json(
        {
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
