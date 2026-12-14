import { IPaymentGateway, CheckoutResult } from "../../domain/ports/IPaymentGateway";
import { PixPayload } from "../../domain/value-objects/PixPayload";
import { PixInstallmentCalculator } from "../../domain/services/PixInstallmentCalculator";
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
      return (
        registration.pixInstallmentPlanLabel ||
        "Garantia de Vaga Missao Amazonas (R$ 180 + Pix parcelado ate 10/06)"
      );
    }
    if (registration.pixInstallments > 1 && registration.pixInstallmentPlanLabel) {
      return registration.pixInstallmentPlanLabel;
    }
    switch (registration.modality.type) {
      case "SCHOOL":
        return registration.isSchoolWaitlist && registration.schoolCohort
          ? `Oferta Escola de Missoes (${registration.schoolCohort})`
          : "Oferta de 100% para Escola de Missões";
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
    const isInstallment =
      !this.isSlotGuarantee(registration) && registration.pixInstallments > 1;
    const pixChargeCents = isInstallment
      ? PixInstallmentCalculator.resolveFirstChargeCents(
          registration.amount.amountCents,
          registration.pixInstallments
        )
      : registration.amount.amountCents;

    const pixChargeFormatted = (pixChargeCents / 100).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

    const payload = !isFree
      ? PixPayload.create({
          pixKey,
          amountCents: pixChargeCents,
          description: offerMessage,
          txId: "***",
        })
      : null;

    const params = new URLSearchParams({
      pix: "true",
      order_id: registration.id,
      amount: pixChargeFormatted,
      amount_cents: String(pixChargeCents),
      total_amount: registration.amount.formatted,
      modality: offering.title,
      name: registration.fullName,
      pix_message: offerMessage,
      pix_code: payload ? payload.copyPasteCode : "",
      guarantee: this.isSlotGuarantee(registration) ? "true" : "false",
    });

    if (registration.schoolCohort) {
      params.set("school_cohort", registration.schoolCohort);
    }
    if (registration.isSchoolWaitlist) {
      params.set("school_waitlist", "true");
    }
    if (registration.pixInstallments > 1) {
      params.set("pix_installments", String(registration.pixInstallments));
    }
    if (registration.pixInstallmentPlanLabel) {
      params.set("pix_plan_label", registration.pixInstallmentPlanLabel);
    }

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
