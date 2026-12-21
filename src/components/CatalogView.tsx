"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Bike,
  Car,
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Vehicle, VehicleType } from "@/types";
import { useLanguage } from "@/context/LanguageContext";
import { TranslatedText } from "./TranslatedText";
import { VehicleCard } from "./VehicleCard";

interface CatalogResponse {
  items: Vehicle[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  facets: {
    brands: string[];
  };
}

export function CatalogView({ defaultType }: { defaultType: VehicleType }) {
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [brand, setBrand] = useState(searchParams.get("brand") || "");
  const [fuelType, setFuelType] = useState("");
  const [transmission, setTransmission] = useState("");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [minYear, setMinYear] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [data, setData] = useState<CatalogResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileFilters, setMobileFilters] = useState(false);

  const loadVehicles = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("type", defaultType);
      params.set("page", String(page));
      params.set("limit", "9");
      params.set("sort", sort);
      if (q.trim()) params.set("q", q.trim());
      if (brand) params.set("brand", brand);
      if (fuelType) params.set("fuelType", fuelType);
      if (transmission) params.set("transmission", transmission);
      if (maxPrice) params.set("maxPrice", maxPrice);
      if (minYear) params.set("minYear", minYear);
      if (status) params.set("status", status);

      const res = await apiFetch<CatalogResponse>(
        `/public/vehicles?${params.toString()}`
      );
      setData(res);
    } catch {
      setData({
        items: [],
        pagination: { total: 0, page: 1, limit: 9, totalPages: 1 },
        facets: { brands: [] },
      });
    } finally {
      setLoading(false);
    }
  }, [defaultType, page, sort, q, brand, fuelType, transmission, maxPrice, minYear, status]);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  const resetFilters = () => {
    setQ("");
    setBrand("");
    setFuelType("");
    setTransmission("");
    setMaxPrice("");
    setMinYear("");
    setStatus("");
    setSort("newest");
    setPage(1);
  };

  const filterPanel = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
          <Filter className="h-4 w-4 text-blue-600" />
          {defaultType === "CAR" ? t.catalog.filterCars : t.catalog.filterBikes}
        </h3>
        <button
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {t.catalog.reset}
        </button>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          {t.catalog.brand}
        </label>
        <select
          value={brand}
          onChange={(e) => {
            setBrand(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500"
        >
          <option value="">{t.catalog.allBrands}</option>
          {(data?.facets.brands ?? []).map((b) => (
            <option key={b} value={b}>
              <TranslatedText text={b} />
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          {t.catalog.fuelType}
        </label>
        <select
          value={fuelType}
          onChange={(e) => {
            setFuelType(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500"
        >
          <option value="">{t.catalog.anyFuel}</option>
          <option value="PETROL">{t.enums.fuelType.PETROL}</option>
          <option value="DIESEL">{t.enums.fuelType.DIESEL}</option>
          <option value="ELECTRIC">{t.enums.fuelType.ELECTRIC}</option>
          <option value="CNG">{t.enums.fuelType.CNG}</option>
          <option value="HYBRID">{t.enums.fuelType.HYBRID}</option>
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          {t.catalog.transmission}
        </label>
        <select
          value={transmission}
          onChange={(e) => {
            setTransmission(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500"
        >
          <option value="">{t.catalog.anyTransmission}</option>
          <option value="MANUAL">{t.enums.transmission.MANUAL}</option>
          <option value="AUTOMATIC">{t.enums.transmission.AUTOMATIC}</option>
          <option value="CVT">{t.enums.transmission.CVT}</option>
          <option value="DCT">{t.enums.transmission.DCT}</option>
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          {t.catalog.maxBudget}
        </label>
        <select
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500"
        >
          <option value="">{t.catalog.noBudgetCap}</option>
          {defaultType === "CAR" ? (
            <>
              <option value="700000">{t.catalog.under7L}</option>
              <option value="1200000">{t.catalog.under12L}</option>
              <option value="1600000">{t.catalog.under16L}</option>
              <option value="2500000">{t.catalog.under25L}</option>
            </>
          ) : (
            <>
              <option value="150000">{t.catalog.under1_5L}</option>
              <option value="220000">{t.catalog.under2_2L}</option>
              <option value="350000">{t.catalog.under3_5L}</option>
            </>
          )}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          {t.catalog.minimumYear}
        </label>
        <select
          value={minYear}
          onChange={(e) => {
            setMinYear(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500"
        >
          <option value="">{t.catalog.anyYear}</option>
          <option value="2023">{t.catalog.newer2023}</option>
          <option value="2022">{t.catalog.newer2022}</option>
          <option value="2020">{t.catalog.newer2020}</option>
          <option value="2018">{t.catalog.newer2018}</option>
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          {t.catalog.availability}
        </label>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500"
        >
          <option value="">{t.catalog.allStatuses}</option>
          <option value="AVAILABLE">{t.catalog.availableForBooking}</option>
          <option value="BOOKED">{t.catalog.booked}</option>
          <option value="IN_AUCTION">{t.catalog.inDealerAuction}</option>
        </select>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="mb-8 flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900 p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <div className="inline-flex items-center gap-2 rounded-md border border-slate-700 bg-slate-800 px-3 py-1 text-xs font-medium text-blue-300">
            {defaultType === "CAR" ? (
              <Car className="h-3.5 w-3.5" />
            ) : (
              <Bike className="h-3.5 w-3.5" />
            )}
            {t.catalog.badgeText}
          </div>
          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
            {defaultType === "CAR" ? t.catalog.titleCars : t.catalog.titleBikes}
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            {t.catalog.subtitle}
          </p>
          <div className="mt-4 inline-flex rounded-xl border border-slate-700 bg-slate-800/80 p-1">
            <Link
              href="/cars"
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                defaultType === "CAR"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Car className="h-3.5 w-3.5" />
              {t.catalog.switchToCars}
            </Link>
            <Link
              href="/bikes"
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                defaultType === "BIKE"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Bike className="h-3.5 w-3.5" />
              {t.catalog.switchToBikes}
            </Link>
          </div>
        </div>

        {/* Search Input */}
        <div className="flex w-full items-center gap-2 sm:w-80">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder={t.catalog.searchPlaceholder}
              className="w-full rounded-xl border border-slate-700 bg-slate-800 py-2.5 pl-10 pr-9 text-sm text-white placeholder:text-slate-400 outline-none focus:border-blue-500"
            />
            {q && (
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  setPage(1);
                }}
                aria-label={t.common.clearSearch}
                title={t.common.clearSearch}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-700 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <button
            onClick={() => setMobileFilters(true)}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white lg:hidden"
            aria-label={t.catalog.openFilters}
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-4">
        {/* Desktop Sidebar */}
        <aside className="hidden h-fit rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:block">
          {filterPanel}
        </aside>

        {/* Mobile Filter Modal */}
        {mobileFilters && (
          <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs lg:hidden">
            <div className="h-full w-80 overflow-y-auto bg-white p-5 shadow-2xl">
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="font-semibold text-slate-900">{t.catalog.filters}</span>
                <button
                  onClick={() => setMobileFilters(false)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {filterPanel}
            </div>
          </div>
        )}

        {/* Main Grid */}
        <div className="lg:col-span-3">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600">
              {t.catalog.showingCount(data?.pagination.total ?? 0, defaultType)}
            </p>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-500"
            >
              <option value="newest">{t.catalog.sortNewest}</option>
              <option value="price_asc">{t.catalog.sortPriceAsc}</option>
              <option value="price_desc">{t.catalog.sortPriceDesc}</option>
              <option value="year_desc">{t.catalog.sortYearDesc}</option>
              <option value="km_asc">{t.catalog.sortKmAsc}</option>
            </select>
          </div>

          {(brand || fuelType || transmission || maxPrice || minYear || status || q.trim()) && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {q.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    setQ("");
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  &ldquo;{q.trim()}&rdquo;
                  <X className="h-3 w-3 text-slate-400" />
                </button>
              )}
              {brand && (
                <button
                  type="button"
                  onClick={() => {
                    setBrand("");
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <TranslatedText text={brand} />
                  <X className="h-3 w-3 text-slate-400" />
                </button>
              )}
              {fuelType && (
                <button
                  type="button"
                  onClick={() => {
                    setFuelType("");
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  {(t.enums.fuelType as Record<string, string>)[fuelType] ?? fuelType}
                  <X className="h-3 w-3 text-slate-400" />
                </button>
              )}
              {transmission && (
                <button
                  type="button"
                  onClick={() => {
                    setTransmission("");
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  {(t.enums.transmission as Record<string, string>)[transmission] ??
                    transmission}
                  <X className="h-3 w-3 text-slate-400" />
                </button>
              )}
              {maxPrice && (
                <button
                  type="button"
                  onClick={() => {
                    setMaxPrice("");
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  ≤ ₹{Number(maxPrice).toLocaleString("en-IN")}
                  <X className="h-3 w-3 text-slate-400" />
                </button>
              )}
              {minYear && (
                <button
                  type="button"
                  onClick={() => {
                    setMinYear("");
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  {minYear}+
                  <X className="h-3 w-3 text-slate-400" />
                </button>
              )}
              {status && (
                <button
                  type="button"
                  onClick={() => {
                    setStatus("");
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  {(t.enums.vehicleStatus as Record<string, string>)[status] ?? status}
                  <X className="h-3 w-3 text-slate-400" />
                </button>
              )}
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                {t.catalog.reset}
              </button>
            </div>
          )}

          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-80 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
                />
              ))}
            </div>
          ) : data && data.items.length > 0 ? (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {data.items.map((vehicle) => (
                  <VehicleCard key={vehicle.id} vehicle={vehicle} />
                ))}
              </div>

              {data.pagination.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <button
                    disabled={page <= 1}
                    onClick={() => {
                      setPage((p) => p - 1);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-40"
                  >
                    {t.catalog.previous}
                  </button>
                  <span className="px-3 text-sm text-slate-600">
                    {t.catalog.pageOf(data.pagination.page, data.pagination.totalPages)}
                  </span>
                  <button
                    disabled={page >= data.pagination.totalPages}
                    onClick={() => {
                      setPage((p) => p + 1);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-40"
                  >
                    {t.catalog.next}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
              <p className="text-base font-semibold text-slate-800">
                {t.catalog.emptyTitle}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {t.catalog.emptySubtitle}
              </p>
              <button
                onClick={resetFilters}
                className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white"
              >
                {t.catalog.clearAllFilters}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
