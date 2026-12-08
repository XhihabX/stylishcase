"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function ProductRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/products");
  }, [router]);

  return (
    <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-[#0E3A2F]" />
    </div>
  );
}
