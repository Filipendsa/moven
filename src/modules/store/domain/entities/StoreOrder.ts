import { Entity } from "@/shared/domain/Entity";
import { Result } from "@/shared/domain/Result";
import { Email } from "@/modules/enrollment/domain/value-objects/Email";
import { BrazilianPhone } from "@/modules/enrollment/domain/value-objects/BrazilianPhone";
import { ShirtSize } from "@/modules/enrollment/domain/value-objects/ShirtSize";
import { Money } from "@/modules/mission-catalog/domain/value-objects/Money";

export type StoreOrderStatus = "PENDING" | "PAID" | "CANCELED";

export interface StoreOrderProps {
  productId: string;
  productTitle: string;
  buyerName: string;
  buyerEmail: Email;
  buyerPhone: BrazilianPhone;
  shirtSize?: ShirtSize;
  quantity: number;
  totalAmount: Money;
  paymentStatus: StoreOrderStatus;
  pixCopyPaste: string;
  createdAt: Date;
  updatedAt: Date;
}

export class StoreOrder extends Entity<StoreOrderProps> {
  private constructor(props: StoreOrderProps, id?: string) {
    super(props, id);
  }

  get productId(): string {
    return this.props.productId;
  }

  get productTitle(): string {
    return this.props.productTitle;
  }

  get buyerName(): string {
    return this.props.buyerName;
  }

  get buyerEmail(): Email {
    return this.props.buyerEmail;
  }

  get buyerPhone(): BrazilianPhone {
    return this.props.buyerPhone;
  }

  get shirtSize(): ShirtSize | undefined {
    return this.props.shirtSize;
  }

  get quantity(): number {
    return this.props.quantity;
  }

  get totalAmount(): Money {
    return this.props.totalAmount;
  }

  get paymentStatus(): StoreOrderStatus {
    return this.props.paymentStatus;
  }

  get pixCopyPaste(): string {
    return this.props.pixCopyPaste;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  public static create(
    params: {
      productId: string;
      productTitle: string;
      buyerName: string;
      buyerEmail: Email;
      buyerPhone: BrazilianPhone;
      shirtSize?: ShirtSize;
      quantity: number;
      totalAmount: Money;
      paymentStatus?: StoreOrderStatus;
      pixCopyPaste: string;
      createdAt?: Date;
      updatedAt?: Date;
    },
    id?: string
  ): Result<StoreOrder, Error> {
    const buyerName = (params.buyerName || "").trim();
    if (buyerName.length < 3) {
      return Result.fail(
        new Error("Nome completo deve ter pelo menos 3 caracteres.")
      );
    }

    const quantity = Math.round(Number(params.quantity));
    if (!Number.isFinite(quantity) || quantity < 1) {
      return Result.fail(new Error("Quantidade deve ser pelo menos 1."));
    }

    const now = new Date();
    return Result.ok(
      new StoreOrder(
        {
          productId: params.productId,
          productTitle: params.productTitle,
          buyerName,
          buyerEmail: params.buyerEmail,
          buyerPhone: params.buyerPhone,
          shirtSize: params.shirtSize,
          quantity,
          totalAmount: params.totalAmount,
          paymentStatus: params.paymentStatus || "PENDING",
          pixCopyPaste: params.pixCopyPaste,
          createdAt: params.createdAt || now,
          updatedAt: params.updatedAt || now,
        },
        id
      )
    );
  }
}
