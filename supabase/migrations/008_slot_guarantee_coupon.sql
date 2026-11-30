-- Migration 008: Support SLOT_GUARANTEE campaign coupon (Pix Parcelado Mato Grosso: R$ 180 entry + 6x R$ 380, non-refundable)

ALTER TABLE discount_coupons
  DROP CONSTRAINT IF EXISTS discount_coupons_discount_type_check;

ALTER TABLE discount_coupons
  ADD CONSTRAINT discount_coupons_discount_type_check
  CHECK (discount_type IN ('FIXED_AMOUNT', 'PERCENTAGE', 'SLOT_GUARANTEE'));
