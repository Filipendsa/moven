import { Entity } from "@/shared/domain/Entity";
import { Result } from "@/shared/domain/Result";
import { Cpf } from "../value-objects/Cpf";
import { Email } from "../value-objects/Email";
import { BrazilianPhone } from "../value-objects/BrazilianPhone";
import { EnrollmentModality } from "../value-objects/EnrollmentModality";
import { LgpdConsent } from "../value-objects/LgpdConsent";
import { ShirtSize } from "../value-objects/ShirtSize";
import { BirthDate } from "../value-objects/BirthDate";
import { Money } from "@/modules/mission-catalog/domain/value-objects/Money";

export type PaymentStatus = "PENDING" | "PAID" | "WAITLIST" | "CANCELED";
export type PaymentProvider = "EVEN3" | "INFINITEPAY" | "PIX";

export interface RegistrationProps {
  fullName: string;
  email: Email;
  phone: BrazilianPhone;
  cpf: Cpf;
  birthDate?: BirthDate;
  modality: EnrollmentModality;
  missionId?: string;
  schoolCohortId?: string;
  schoolCohort?: string;
  isSchoolWaitlist?: boolean;
  pixInstallments?: number;
  pixInstallmentPlanLabel?: string;
  shirtSize: ShirtSize;
  amount: Money;
  originalAmount?: Money;
  discountCents?: number;
  couponId?: string;
  couponCode?: string;
  paymentProvider: PaymentProvider;
  paymentStatus: PaymentStatus;
  externalTxId?: string;
  lgpdConsent: LgpdConsent;
  welcomeSentAt?: Date;
  paymentReminderSentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class Registration extends Entity<RegistrationProps> {
  private constructor(props: RegistrationProps, id?: string) {
    super(props, id);
  }

  get fullName(): string {
    return this.props.fullName;
  }

  get email(): Email {
    return this.props.email;
  }

  get phone(): BrazilianPhone {
    return this.props.phone;
  }

  get cpf(): Cpf {
    return this.props.cpf;
  }

  get birthDate(): BirthDate | undefined {
    return this.props.birthDate;
  }

  get modality(): EnrollmentModality {
    return this.props.modality;
  }

  get missionId(): string | undefined {
    return this.props.missionId;
  }

  get schoolCohortId(): string | undefined {
    return this.props.schoolCohortId;
  }

  get schoolCohort(): string | undefined {
    return this.props.schoolCohort;
  }

  get isSchoolWaitlist(): boolean {
    return Boolean(this.props.isSchoolWaitlist);
  }

  get pixInstallments(): number {
    return this.props.pixInstallments ?? 1;
  }

  get pixInstallmentPlanLabel(): string | undefined {
    return this.props.pixInstallmentPlanLabel;
  }

  get shirtSize(): ShirtSize {
    return this.props.shirtSize;
  }

  get amount(): Money {
    return this.props.amount;
  }

  get originalAmount(): Money | undefined {
    return this.props.originalAmount;
  }

  get discountCents(): number {
    return this.props.discountCents ?? 0;
  }

  get couponId(): string | undefined {
    return this.props.couponId;
  }

  get couponCode(): string | undefined {
    return this.props.couponCode;
  }

  get paymentProvider(): PaymentProvider {
    return this.props.paymentProvider;
  }

  get paymentStatus(): PaymentStatus {
    return this.props.paymentStatus;
  }

  get externalTxId(): string | undefined {
    return this.props.externalTxId;
  }

  get lgpdConsent(): LgpdConsent {
    return this.props.lgpdConsent;
  }

  get welcomeSentAt(): Date | undefined {
    return this.props.welcomeSentAt;
  }

  get paymentReminderSentAt(): Date | undefined {
    return this.props.paymentReminderSentAt;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  get isPaid(): boolean {
    return this.props.paymentStatus === "PAID";
  }

  get isPending(): boolean {
    return this.props.paymentStatus === "PENDING";
  }

  get isWaitlist(): boolean {
    return this.props.paymentStatus === "WAITLIST";
  }

  public confirmPayment(externalTxId?: string): Result<void, Error> {
    if (this.props.paymentStatus === "CANCELED") {
      return Result.fail(
        new Error("Não é possível confirmar pagamento de uma inscrição cancelada.")
      );
    }

    this.props.paymentStatus = "PAID";
    if (externalTxId) {
      this.props.externalTxId = externalTxId;
    }
    this.props.updatedAt = new Date();
    return Result.ok(undefined);
  }

  public promoteFromWaitlist(): Result<void, Error> {
    if (this.props.paymentStatus !== "WAITLIST") {
      return Result.fail(
        new Error("Apenas inscrições na lista de espera podem ser promovidas.")
      );
    }
    this.props.paymentStatus = "PENDING";
    this.props.updatedAt = new Date();
    return Result.ok(undefined);
  }

  public markAsPending(): Result<void, Error> {
    this.props.paymentStatus = "PENDING";
    this.props.updatedAt = new Date();
    return Result.ok(undefined);
  }

  public cancel(): Result<void, Error> {
    this.props.paymentStatus = "CANCELED";
    this.props.updatedAt = new Date();
    return Result.ok(undefined);
  }

  public cancelByParticipant(): Result<void, Error> {
    if (this.props.paymentStatus === "PAID") {
      return Result.fail(
        new Error(
          "Inscrição já paga só pode ser cancelada através do sistema administrativo."
        )
      );
    }
    if (this.props.paymentStatus === "CANCELED") {
      return Result.fail(new Error("Esta inscrição já está cancelada."));
    }
    this.props.paymentStatus = "CANCELED";
    this.props.updatedAt = new Date();
    return Result.ok(undefined);
  }

  public changeEnrollmentSelection(params: {
    modality: EnrollmentModality;
    missionId?: string;
    amount: Money;
    nextStatus: "PENDING" | "WAITLIST";
  }): Result<void, Error> {
    if (this.props.paymentStatus === "PAID") {
      return Result.fail(
        new Error(
          "Inscrição já paga só pode ser alterada ou cancelada através do sistema administrativo."
        )
      );
    }
    if (this.props.paymentStatus === "CANCELED") {
      return Result.fail(
        new Error("Não é possível alterar uma inscrição cancelada.")
      );
    }

    this.props.modality = params.modality;
    this.props.missionId = params.modality.includesAmazonasMission
      ? params.missionId
      : undefined;
    this.props.amount = params.amount;
    this.props.paymentStatus = params.nextStatus;
    this.props.updatedAt = new Date();
    return Result.ok(undefined);
  }

  public adminUpdateEnrollment(params: {
    modality?: EnrollmentModality;
    missionId?: string;
    amount?: Money;
    shirtSize?: ShirtSize;
    birthDate?: BirthDate;
    status?: PaymentStatus;
  }): Result<void, Error> {
    if (params.modality) {
      this.props.modality = params.modality;
      this.props.missionId = params.modality.includesAmazonasMission
        ? params.missionId
        : undefined;
    } else if (params.missionId !== undefined && this.props.modality.includesAmazonasMission) {
      this.props.missionId = params.missionId || undefined;
    }

    if (params.amount) {
      this.props.amount = params.amount;
    }

    if (params.shirtSize) {
      this.props.shirtSize = params.shirtSize;
    }

    if (params.birthDate) {
      this.props.birthDate = params.birthDate;
    }

    if (params.status) {
      this.props.paymentStatus = params.status;
    }

    this.props.updatedAt = new Date();
    return Result.ok(undefined);
  }

  public changeBirthDate(birthDate: BirthDate): Result<void, Error> {
    if (this.props.paymentStatus === "CANCELED") {
      return Result.fail(
        new Error("Não é possível atualizar uma inscrição cancelada.")
      );
    }
    this.props.birthDate = birthDate;
    this.props.updatedAt = new Date();
    return Result.ok(undefined);
  }

  public markWelcomeSent(sentAt = new Date()): void {
    this.props.welcomeSentAt = sentAt;
    this.props.updatedAt = new Date();
  }

  public markPaymentReminderSent(sentAt = new Date()): void {
    this.props.paymentReminderSentAt = sentAt;
    this.props.updatedAt = new Date();
  }

  public isEligibleForPaymentReminder(now = new Date()): boolean {
    if (this.props.paymentStatus !== "PENDING") return false;
    if (this.props.paymentReminderSentAt) return false;
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    return now.getTime() - this.props.createdAt.getTime() >= sevenDaysMs;
  }

  public changeShirtSize(newSize: ShirtSize): Result<void, Error> {
    if (this.props.paymentStatus === "CANCELED") {
      return Result.fail(
        new Error("Não é possível alterar a camisa de uma inscrição cancelada.")
      );
    }
    this.props.shirtSize = newSize;
    this.props.updatedAt = new Date();
    return Result.ok(undefined);
  }

  public static enroll(params: {
    fullName: string;
    email: Email;
    phone: BrazilianPhone;
    cpf: Cpf;
    birthDate?: BirthDate;
    modality: EnrollmentModality;
    missionId?: string;
    schoolCohortId?: string;
    schoolCohort?: string;
    isSchoolWaitlist?: boolean;
    pixInstallments?: number;
    pixInstallmentPlanLabel?: string;
    shirtSize: ShirtSize;
    amount: Money;
    originalAmount?: Money;
    discountCents?: number;
    couponId?: string;
    couponCode?: string;
    paymentProvider: PaymentProvider;
    lgpdConsent: LgpdConsent;
    initialStatus?: "PENDING" | "WAITLIST";
    id?: string;
  }): Result<Registration, Error> {
    if (!params.fullName || params.fullName.trim().length < 3) {
      return Result.fail(
        new Error("Nome completo deve ter pelo menos 3 caracteres.")
      );
    }

    const now = new Date();

    return Result.ok(
      new Registration(
        {
          fullName: params.fullName.trim(),
          email: params.email,
          phone: params.phone,
          cpf: params.cpf,
          birthDate: params.birthDate,
          modality: params.modality,
          missionId: params.missionId,
          schoolCohortId: params.schoolCohortId,
          schoolCohort: params.schoolCohort,
          isSchoolWaitlist: params.isSchoolWaitlist ?? false,
          pixInstallments: params.pixInstallments ?? 1,
          pixInstallmentPlanLabel: params.pixInstallmentPlanLabel,
          shirtSize: params.shirtSize,
          amount: params.amount,
          originalAmount: params.originalAmount,
          discountCents: params.discountCents ?? 0,
          couponId: params.couponId,
          couponCode: params.couponCode,
          paymentProvider: params.paymentProvider,
          paymentStatus: params.initialStatus || "PENDING",
          lgpdConsent: params.lgpdConsent,
          createdAt: now,
          updatedAt: now,
        },
        params.id
      )
    );
  }

  public static reconstitute(
    props: RegistrationProps,
    id: string
  ): Registration {
    return new Registration(props, id);
  }
}
