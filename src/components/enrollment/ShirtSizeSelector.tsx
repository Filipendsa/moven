"use client";

import {
  ALLOWED_SHIRT_SIZES,
  ShirtSizeType,
} from "@/modules/enrollment/domain/value-objects/ShirtSize";

interface ShirtSizeSelectorProps {
  value: ShirtSizeType | "";
  onChange: (size: ShirtSizeType) => void;
  disabled?: boolean;
}

export default function ShirtSizeSelector({
  value,
  onChange,
  disabled = false,
}: ShirtSizeSelectorProps) {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
      {ALLOWED_SHIRT_SIZES.map((size) => {
        const isSelected = value === size;
        return (
          <button
            key={size}
            type="button"
            disabled={disabled}
            onClick={() => onChange(size)}
            aria-pressed={isSelected}
            className={`min-h-[44px] py-2.5 px-3 rounded-xl border-2 font-heading font-bold text-sm transition-all cursor-pointer ${
              isSelected
                ? "border-moven-primary bg-moven-primary text-moven-light dark:border-moven-olive dark:bg-moven-olive dark:text-[#0B2422] shadow-sm"
                : "border-line bg-surface text-ink hover:border-moven-primary/60 dark:hover:border-moven-olive/60"
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {size}
          </button>
        );
      })}
    </div>
  );
}
