import { Entity } from "@/shared/domain/Entity";
import { Result } from "@/shared/domain/Result";

export interface ProductReviewProps {
  productId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: Date;
}

export class ProductReview extends Entity<ProductReviewProps> {
  private constructor(props: ProductReviewProps, id?: string) {
    super(props, id);
  }

  get productId(): string {
    return this.props.productId;
  }

  get authorName(): string {
    return this.props.authorName;
  }

  get rating(): number {
    return this.props.rating;
  }

  get comment(): string {
    return this.props.comment;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  public static create(
    params: {
      productId: string;
      authorName: string;
      rating: number;
      comment: string;
      createdAt?: Date;
    },
    id?: string
  ): Result<ProductReview, Error> {
    if (!params.productId) {
      return Result.fail(new Error("Produto é obrigatório para avaliação."));
    }

    const authorName = (params.authorName || "").trim();
    if (authorName.length < 2) {
      return Result.fail(new Error("Informe seu nome (mínimo 2 caracteres)."));
    }

    const rating = Math.round(Number(params.rating));
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return Result.fail(new Error("A avaliação deve ser entre 1 e 5 estrelas."));
    }

    const comment = (params.comment || "").trim();
    if (comment.length < 3) {
      return Result.fail(
        new Error("O comentário deve ter pelo menos 3 caracteres.")
      );
    }

    return Result.ok(
      new ProductReview(
        {
          productId: params.productId,
          authorName,
          rating,
          comment,
          createdAt: params.createdAt || new Date(),
        },
        id
      )
    );
  }
}
