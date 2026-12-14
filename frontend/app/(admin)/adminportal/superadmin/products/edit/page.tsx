"use client";

import { Suspense } from "react";
import ProductDetailClientPage from "../[id]/client-page";

export default function ProductEditPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading product editor...</div>}>
      <ProductDetailClientPage />
    </Suspense>
  );
}
