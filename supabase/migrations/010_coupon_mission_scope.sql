-- ==============================================================================
-- MOVEN · Migration 010: Allow 'MISSION' scope on discount_coupons
-- ==============================================================================

ALTER TABLE public.discount_coupons
  DROP CONSTRAINT IF EXISTS discount_coupons_applicable_scope_check;

ALTER TABLE public.discount_coupons
  ADD CONSTRAINT discount_coupons_applicable_scope_check
  CHECK (applicable_scope IN ('SCHOOL', 'SCHOOL_AND_COMBO', 'MISSION', 'ALL'));
