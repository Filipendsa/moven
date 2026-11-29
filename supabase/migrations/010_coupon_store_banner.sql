-- Migration 010: Allow admin to choose which coupons appear in the Store highlights carousel
ALTER TABLE discount_coupons
ADD COLUMN IF NOT EXISTS show_in_store BOOLEAN NOT NULL DEFAULT FALSE;
