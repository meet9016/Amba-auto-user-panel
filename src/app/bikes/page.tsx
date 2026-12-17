import React, { Suspense } from "react";
import { CatalogView } from "@/components/CatalogView";

export default function BikesPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Loading bikes...</div>}>
      <CatalogView defaultType="BIKE" />
    </Suspense>
  );
}
