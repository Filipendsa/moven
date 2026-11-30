interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden rounded-xl bg-[#e9e1d0]/70 dark:bg-[#1a3c34]/70 ${className}`}
    >
      <div className="absolute inset-0 -translate-x-full animate-[movenShimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/45 dark:via-white/10 to-transparent" />
    </div>
  );
}
