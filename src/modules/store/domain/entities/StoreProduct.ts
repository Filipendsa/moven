import { Entity } from "@/shared/domain/Entity";
import { Result } from "@/shared/domain/Result";
import { Money } from "@/modules/mission-catalog/domain/value-objects/Money";

export interface StoreProductProps {
  slug: string;
  title: string;
  description: string;
  price: Money;
  images: string[];
  hasSizes: boolean;
  likesCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class StoreProduct extends Entity<StoreProductProps> {
  private constructor(props: StoreProductProps, id?: string) {
    super(props, id);
  }

  get slug(): string {
    return this.props.slug;
  }

  get title(): string {
    return this.props.title;
  }

  get description(): string {
    return this.props.description;
  }

  get price(): Money {
    return this.props.price;
  }

  get images(): string[] {
    return this.props.images;
  }

  get hasSizes(): boolean {
    return this.props.hasSizes;
  }

  get likesCount(): number {
    return this.props.likesCount;
  }

  get isActive(): boolean {
    return this.props.isActive;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  public incrementLike(): void {
    this.props.likesCount += 1;
    this.props.updatedAt = new Date();
  }

  public static create(
    params: Omit<StoreProductProps, "createdAt" | "updatedAt" | "slug"> & {
      slug?: string;
      createdAt?: Date;
      updatedAt?: Date;
    },
    id?: string
  ): Result<StoreProduct, Error> {
    const title = (params.title || "").trim();
    if (title.length < 3) {
      return Result.fail(
        new Error("O nome do produto deve ter pelo menos 3 caracteres.")
      );
    }

    const description = (params.description || "").trim();
    if (description.length < 5) {
      return Result.fail(
        new Error("A descrição do produto deve ter pelo menos 5 caracteres.")
      );
    }

    if (params.price.amountCents <= 0) {
      return Result.fail(
        new Error("O valor do produto deve ser maior que zero.")
      );
    }

    const cleanImages = (params.images || [])
      .map((img) => img.trim())
      .filter(Boolean);

    const slugSource = params.slug?.trim() || title;
    const slug = slugSource
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const now = new Date();
    return Result.ok(
      new StoreProduct(
        {
          slug: slug || `produto-${Date.now()}`,
          title,
          description,
          price: params.price,
          images: cleanImages.length > 0 ? cleanImages : ["/images/moven-logo.jpg"],
          hasSizes: Boolean(params.hasSizes),
          likesCount: Math.max(0, params.likesCount || 0),
          isActive: params.isActive ?? true,
          createdAt: params.createdAt || now,
          updatedAt: params.updatedAt || now,
        },
        id
      )
    );
  }

  public static reconstitute(props: StoreProductProps, id: string): StoreProduct {
    return new StoreProduct(props, id);
  }
}
