import React, { Suspense } from "react";
import { CatalogView } from "@/components/CatalogView";

export default function CarsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Loading cars...</div>}>
      <CatalogView defaultType="CAR" />
    </Suspense>
  );
}
