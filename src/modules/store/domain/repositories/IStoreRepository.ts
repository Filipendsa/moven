import { StoreProduct } from "../entities/StoreProduct";
import { ProductReview } from "../entities/ProductReview";
import { StoreOrder, StoreOrderStatus } from "../entities/StoreOrder";

export interface IStoreRepository {
  listProducts(onlyActive?: boolean): Promise<StoreProduct[]>;
  findProductById(id: string): Promise<StoreProduct | null>;
  saveProduct(product: StoreProduct): Promise<void>;
  deleteProduct(id: string): Promise<void>;
  incrementProductLike(id: string): Promise<number>;

  listReviews(productId?: string): Promise<ProductReview[]>;
  saveReview(review: ProductReview): Promise<void>;
  deleteReview(id: string): Promise<void>;

  listOrders(): Promise<StoreOrder[]>;
  saveOrder(order: StoreOrder): Promise<void>;
  updateOrderStatus(id: string, status: StoreOrderStatus): Promise<void>;
}
