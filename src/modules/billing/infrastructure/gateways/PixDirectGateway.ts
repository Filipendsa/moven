import { IPaymentGateway, CheckoutResult } from "../../domain/ports/IPaymentGateway";
import { PixPayload } from "../../domain/value-objects/PixPayload";
import { Registration } from "@/modules/enrollment/domain/entities/Registration";
import { EventOffering } from "@/modules/mission-catalog/domain/entities/EventOffering";
import { publicEnv } from "@/shared/config/env";

export class PixDirectGateway implements IPaymentGateway {
  readonly providerName = "PIX" as const;

  private isSlotGuarantee(registration: Registration): boolean {
    if (!registration.couponCode) return false;
    return (
      (registration.modality.type === "MISSION" &&
        registration.amount.amountCents === 18000) ||
      (registration.modality.type === "BOTH" &&
        registration.amount.amountCents === 35000)
    );
  }

  private buildOfferMessage(registration: Registration): string {
    if (this.isSlotGuarantee(registration)) {
      return "Garantia de Vaga Missao Amazonas (R$ 180 + 6x R$ 380 Pix)";
    }
    switch (registration.modality.type) {
      case "SCHOOL":
        return "Oferta de 100% para Escola de Missões";
      case "MISSION":
        return "Oferta de 100% para Missão Amazonas";
      case "BOTH":
        return "Oferta de 100% para Escola e Missão Amazonas";
    }
  }

  async createCheckoutSession(
    registration: Registration,
    offering: EventOffering
  ): Promise<CheckoutResult> {
    const pixKey = publicEnv.pixKey;
    const offerMessage = this.buildOfferMessage(registration);

    const isFree = registration.amount.amountCents === 0;
    const payload = !isFree
      ? PixPayload.create({
          pixKey,
          amountCents: registration.amount.amountCents,
          description: offerMessage,
          txId: `MOVEN${registration.id.slice(0, 12)}`,
        })
      : null;

    const params = new URLSearchParams({
      pix: "true",
      order_id: registration.id,
      amount: registration.amount.formatted,
      amount_cents: String(registration.amount.amountCents),
      modality: offering.title,
      name: registration.fullName,
      pix_message: offerMessage,
      pix_code: payload ? payload.copyPasteCode : "",
      guarantee: this.isSlotGuarantee(registration) ? "true" : "false",
    });

    if (registration.couponCode && registration.discountCents > 0) {
      params.set("coupon_code", registration.couponCode);
      params.set(
        "original_amount",
        registration.originalAmount?.formatted || registration.amount.formatted
      );
      params.set(
        "discount_amount",
        (registration.discountCents / 100).toLocaleString("pt-BR", {
          style: "currency",
          currency: "BRL",
        })
      );
    }

    return {
      checkoutUrl: `/enrollment/success?${params.toString()}`,
      provider: this.providerName,
      orderId: registration.id,
      isMultipleStep: false,
    };
  }
}
