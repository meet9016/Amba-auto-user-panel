"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { Vehicle } from "@/types";
import { VehicleCard } from "@/components/VehicleCard";

export default function WishlistPage() {
  const { user, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const [items, setItems] = useState<{ id: string; vehicle: Vehicle }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }
    apiFetch<{ id: string; vehicle: Vehicle }[]>("/customer/wishlist")
      .then((res) =>
        setItems(
          res.map((w) => ({
            ...w,
            vehicle: { ...w.vehicle, isWishlisted: true },
          }))
        )
      )
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, authLoading]);

  if (!authLoading && !user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <Heart className="mx-auto h-12 w-12 text-rose-500" />
        <h1 className="mt-4 text-2xl font-bold text-slate-900">{t.wishlistPage.unauthTitle}</h1>
        <p className="mt-2 text-sm text-slate-600">
          {t.wishlistPage.unauthSub}
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white"
        >
          {t.wishlistPage.signInContinue}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-slate-900">{t.wishlistPage.title}</h1>
      <p className="mt-1 text-sm text-slate-500">
        {t.wishlistPage.subtitle}
      </p>

      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-72 animate-pulse rounded-xl bg-slate-100" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
          <p className="text-sm font-medium text-slate-700">{t.wishlistPage.emptyText}</p>
          <div className="mt-4 flex justify-center gap-3">
            <Link
              href="/cars"
              className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              {t.wishlistPage.browseCars}
            </Link>
            <Link
              href="/bikes"
              className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              {t.wishlistPage.browseBikes}
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((w) => (
            <VehicleCard
              key={w.id}
              vehicle={w.vehicle}
              onWishlistChange={(vehicleId, wishlisted) => {
                if (!wishlisted) {
                  setItems((prev) => prev.filter((x) => x.vehicle.id !== vehicleId));
                }
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
