import { Skeleton } from "@/components/ui/Skeleton";

export default function MissionaryLoading() {
  return (
    <div className="min-h-screen bg-[var(--bg)] py-12 px-5 flex items-center justify-center">
      <div className="max-w-md w-full bg-[var(--card)] p-8 rounded-3xl border border-[var(--terra)]/20 shadow-xl space-y-5">
        <Skeleton className="h-7 w-2/3 mx-auto" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-11 rounded-xl" />
        <Skeleton className="h-11 rounded-xl" />
        <Skeleton className="h-12 rounded-full" />
      </div>
    </div>
  );
}
