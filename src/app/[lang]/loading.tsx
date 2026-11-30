import { Skeleton } from "@/components/ui/Skeleton";

export default function HomeLoading() {
  return (
    <div className="min-h-screen bg-[var(--bg)]">
      {/* Navbar Skeleton */}
      <div className="h-[58px] bg-[#072119] border-b border-[#8fa66a]/20 px-5 flex items-center justify-between">
        <Skeleton className="h-6 w-28 bg-white/15" />
        <div className="hidden md:flex items-center gap-4">
          <Skeleton className="h-4 w-16 bg-white/15" />
          <Skeleton className="h-4 w-16 bg-white/15" />
          <Skeleton className="h-4 w-16 bg-white/15" />
          <Skeleton className="h-8 w-28 rounded-full bg-[#8fa66a]/40" />
        </div>
      </div>

      {/* Hero Skeleton */}
      <div className="bg-[#072119] py-14 px-5 flex flex-col items-center space-y-5">
        <Skeleton className="h-36 w-64 rounded-2xl bg-white/10" />
        <Skeleton className="h-10 w-full max-w-xl bg-white/10" />
        <Skeleton className="h-5 w-full max-w-md bg-white/10" />
        <div className="flex gap-3 pt-2">
          <Skeleton className="h-12 w-40 rounded-full bg-[#8fa66a]/40" />
          <Skeleton className="h-12 w-40 rounded-full bg-white/15" />
        </div>
      </div>

      {/* Content Cards Skeleton */}
      <div className="max-w-5xl mx-auto px-5 py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <Skeleton className="h-48 rounded-3xl" />
        <Skeleton className="h-48 rounded-3xl" />
        <Skeleton className="h-48 rounded-3xl" />
      </div>
    </div>
  );
}
