"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function AttendancePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/adminportal/superadmin/workers/");
  }, [router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <p className="text-sm font-medium text-muted-foreground">Redirecting to Workers Directory & Daily Entry...</p>
    </div>
  );
}

