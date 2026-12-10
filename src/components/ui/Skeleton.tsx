interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden rounded-xl bg-surface-sunken ${className}`}
    >
      <div className="absolute inset-0 -translate-x-full animate-[movenShimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/45 dark:via-white/10 to-transparent" />
    </div>
  );
}
