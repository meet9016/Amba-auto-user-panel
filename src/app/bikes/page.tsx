"use client";

import React, { Suspense } from "react";
import { CatalogView } from "@/components/CatalogView";
import { useLanguage } from "@/context/LanguageContext";

export default function BikesPage() {
  const { t } = useLanguage();
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-sm text-slate-500">
          {t.catalog.loadingBikes}
        </div>
      }
    >
      <CatalogView defaultType="BIKE" />
    </Suspense>
  );
}
