import { NextResponse } from "next/server";
import { isValidLocale } from "@/i18n/config";
import { EnrollParticipantUseCase } from "@/modules/enrollment/application/use-cases/EnrollParticipantUseCase";
import { DuplicateCpfEnrollmentError } from "@/modules/enrollment/domain/errors/DuplicateCpfEnrollmentError";
import { SupabaseRegistrationRepository } from "@/modules/enrollment/infrastructure/persistence/SupabaseRegistrationRepository";
import { SupabaseEventOfferingRepository } from "@/modules/mission-catalog/infrastructure/SupabaseEventOfferingRepository";
import { SupabaseMissionRepository } from "@/modules/mission-catalog/infrastructure/SupabaseMissionRepository";
import { SupabaseCouponRepository } from "@/modules/coupons/infrastructure/persistence/SupabaseCouponRepository";
import { reportObservatoryServerError } from "@/shared/infrastructure/observatory/observatoryServer";

const registrationRepo = new SupabaseRegistrationRepository();
const offeringRepo = new SupabaseEventOfferingRepository();
const missionRepo = new SupabaseMissionRepository();
const couponRepo = new SupabaseCouponRepository();

const enrollUseCase = new EnrollParticipantUseCase(
  registrationRepo,
  offeringRepo,
  missionRepo,
  undefined,
  couponRepo
);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const paymentMethod =
      body.paymentMethod === "PIX"
        ? "PIX"
        : body.paymentMethod === "CARD"
        ? "CARD"
        : undefined;

    const result = await enrollUseCase.execute({
      fullName: body.fullName,
      email: body.email,
      phone: body.phone,
      cpf: body.cpf,
      birthDate: body.birthDate ? String(body.birthDate) : "",
      modality: body.modality,
      missionId: body.missionId,
      shirtSize: body.shirtSize,
      paymentMethod,
      pixInstallments: body.pixInstallments
        ? Number(body.pixInstallments)
        : undefined,
      couponCode: body.couponCode ? String(body.couponCode) : undefined,
      termsAccepted: Boolean(body.termsAccepted),
      locale: isValidLocale(body.locale) ? body.locale : "pt",
    });

    if (!result.success) {
      if (
        result.error instanceof DuplicateCpfEnrollmentError ||
        (result.error as { code?: string }).code === "DUPLICATE_CPF"
      ) {
        return NextResponse.json(
          { error: result.error.message, code: "DUPLICATE_CPF" },
          { status: 409 }
        );
      }

      return NextResponse.json(
        { error: result.error.message, code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    return NextResponse.json(result.value, { status: 201 });
  } catch (err: unknown) {
    console.error("API /api/enrollments error:", err);
    await reportObservatoryServerError({
      errorName: err instanceof Error ? err.name : "EnrollmentApiError",
      message: err instanceof Error ? err.message : "Erro interno em /api/enrollments",
      stack: err instanceof Error ? err.stack || null : null,
      route: "/api/enrollments",
      severity: "critical",
    });
    return NextResponse.json(
      { error: "Erro interno ao processar inscrição." },
      { status: 500 }
    );
  }
}
