import { Skeleton } from "@/components/ui/Skeleton";

export default function StoreLoading() {
  return (
    <div className="min-h-screen bg-[#faf8f3] pt-5 pb-24 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Skeleton className="w-10 h-10 rounded-full" />
            <div className="space-y-1.5">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-3 w-48" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="w-10 h-10 rounded-full" />
            <Skeleton className="w-10 h-10 rounded-full hidden sm:block" />
          </div>
        </div>

        {/* Search Pill */}
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-11 flex-1 rounded-full" />
          <Skeleton className="w-11 h-11 rounded-full" />
        </div>

        {/* Category Chips */}
        <div className="flex gap-2">
          <Skeleton className="h-8 w-20 rounded-full" />
          <Skeleton className="h-8 w-24 rounded-full" />
          <Skeleton className="h-8 w-20 rounded-full" />
        </div>

        {/* Hero Banner */}
        <Skeleton className="h-48 sm:h-56 max-w-3xl mx-auto rounded-[28px]" />

        {/* Product Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 pt-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-[24px] border border-[#e9e1d0] p-2.5 sm:p-3 space-y-3"
            >
              <Skeleton className="aspect-square rounded-[18px]" />
              <div className="space-y-2 px-1">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
                <div className="flex items-center justify-between pt-1">
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="w-8 h-8 rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
