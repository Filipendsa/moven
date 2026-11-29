import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import StoreShowcase from "@/components/store/StoreShowcase";

export default function StorePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg)]">
          <Loader2 className="w-8 h-8 animate-spin text-[#8fa66a]" />
        </div>
      }
    >
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1">
          <StoreShowcase />
        </main>
        <Footer withMobileBottomNavOffset={true} />
      </div>
    </Suspense>
  );
}
