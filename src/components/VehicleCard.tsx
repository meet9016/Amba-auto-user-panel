"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bike,
  Car,
  Fuel,
  Gauge,
  Heart,
  MapPin,
  Settings2,
} from "lucide-react";
import { Vehicle } from "@/types";
import { formatKm, formatPrice, resolveMediaUrl, statusBadgeMeta } from "@/lib/format";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

interface VehicleCardProps {
  vehicle: Vehicle;
  onWishlistChange?: (vehicleId: string, wishlisted: boolean) => void;
}

export function VehicleCard({ vehicle, onWishlistChange }: VehicleCardProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [wishlisted, setWishlisted] = useState(Boolean(vehicle.isWishlisted));
  const [toggling, setToggling] = useState(false);

  const primaryImage =
    vehicle.images?.find((img) => img.isPrimary)?.url || vehicle.images?.[0]?.url;
  const badge = statusBadgeMeta(vehicle.status);

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      router.push("/login");
      return;
    }
    if (toggling) return;
    setToggling(true);
    try {
      const res = await apiFetch<{ wishlisted: boolean }>("/customer/wishlist/toggle", {
        method: "POST",
        body: JSON.stringify({ vehicleId: vehicle.id }),
      });
      setWishlisted(res.wishlisted);
      onWishlistChange?.(vehicle.id, res.wishlisted);
    } catch {
      // Ignore transient error
    } finally {
      setToggling(false);
    }
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <Link href={`/vehicles/${vehicle.id}`} className="relative block aspect-[16/10] overflow-hidden bg-slate-100">
        <img
          src={resolveMediaUrl(primaryImage)}
          alt={vehicle.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold shadow-sm backdrop-blur-sm ${badge.className}`}
          >
            {badge.label}
          </span>
          <button
            onClick={handleToggleWishlist}
            aria-label="Toggle wishlist"
            className={`flex h-9 w-9 items-center justify-center rounded-full border shadow-sm backdrop-blur-md transition ${
              wishlisted
                ? "border-rose-200 bg-rose-500 text-white"
                : "border-white/40 bg-white/90 text-slate-700 hover:text-rose-500"
            }`}
          >
            <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
          </button>
        </div>
        <div className="absolute bottom-3 left-3">
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-950/75 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
            {vehicle.type === "CAR" ? (
              <Car className="h-3.5 w-3.5 text-blue-400" />
            ) : (
              <Bike className="h-3.5 w-3.5 text-amber-400" />
            )}
            {vehicle.year} • {vehicle.brand}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/vehicles/${vehicle.id}`} className="flex-1">
            <h3 className="line-clamp-1 text-base font-semibold text-slate-900 transition group-hover:text-blue-600">
              {vehicle.title}
            </h3>
          </Link>
        </div>

        <p className="mt-1 text-xs text-slate-500 line-clamp-1">
          {vehicle.variant || `${vehicle.model} • ${vehicle.color}`}
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-xs text-slate-600">
          <div className="flex items-center gap-1.5 truncate">
            <Gauge className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">{formatKm(vehicle.mileageKm)}</span>
          </div>
          <div className="flex items-center gap-1.5 truncate">
            <Fuel className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">{vehicle.fuelType}</span>
          </div>
          <div className="flex items-center gap-1.5 truncate">
            <Settings2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">{vehicle.transmission}</span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
          <div>
            <p className="text-lg font-bold text-slate-900">
              {formatPrice(vehicle.price)}
            </p>
            <p className="flex items-center gap-1 text-[11px] text-slate-500">
              <MapPin className="h-3 w-3" />
              {vehicle.registrationCity}
            </p>
          </div>
          <Link
            href={`/vehicles/${vehicle.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-600"
          >
            Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
