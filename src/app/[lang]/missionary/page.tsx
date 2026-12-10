import { Suspense } from "react";
import type { Metadata } from "next";
import { Loader2 } from "lucide-react";
import ParticipantPanel from "@/components/enrollment/ParticipantPanel";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function MissionaryAreaPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-canvas">
          <Loader2 className="w-8 h-8 animate-spin text-moven-primary dark:text-moven-olive" />
        </div>
      }
    >
      <ParticipantPanel />
    </Suspense>
  );
}
